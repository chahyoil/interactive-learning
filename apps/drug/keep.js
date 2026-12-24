/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const DRUG_NOTE="원리를 배우는 단순한 모델이에요. 약을 고르거나 양을 정하는 데 쓸 수 없어요. 약은 의사·약사와 상의하세요.";
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const numDrug=v=>String(+v.toFixed(2));
const tagDrug=(id,x,z,text,tone="")=>({id,x,y:-x,z,dy:0,text,tone});
const roundDrug=(id,x,y,z,size,h,tone)=>({id,...CYL,x:x-size/2,y:y-size/2,z,w:size,d:size,h,tone});
const labStep=(n,k,h,b,scene,c)=>({n,k,h,b:"<p>"+b+"</p>",scene,c});

const L1=(()=>{
  const names=["위","작은창자","간","온몸의 피"];
  const initial=()=>({a:80,m:25,pos:0});
  const left=S=>S.a*(100-S.m)/100;
  const X=i=>112*i-168;
  // 앞에서 본 윤곽이 기울지 않도록 x에 따른 높이 차를 보정해요.
  const organs=[
    [[-18,84],[-6,84],[-6,70],[1,65],[8,72],[18,74],[27,70],[33,61],[34,49],[30,36],[22,26],[12,21],[0,20],[-12,25],[-20,26],[-24,22],[-24,14],[-35,14],[-35,26],[-30,35],[-21,39],[-11,37],[-4,40],[-3,48],[-9,55],[-17,62]],
    [[-32,78],[21,78],[30,75],[34,68],[34,60],[30,54],[22,51],[-19,51],[-21,48],[-19,45],[21,45],[30,42],[34,35],[34,27],[30,20],[22,17],[-30,17],[-30,29],[19,29],[21,31],[19,33],[-21,33],[-30,36],[-34,43],[-34,53],[-30,60],[-21,63],[19,63],[21,65],[19,67],[-32,67]],
    [[-39,31],[-39,49],[-35,60],[-25,68],[-11,71],[7,69],[23,64],[39,57],[39,51],[31,45],[14,41],[5,42],[0,50],[1,39],[-11,30],[-27,22],[-35,22]]
  ];
  function path(S){
    const B=[],L=[],W=[],s=S.step,values=[100,100,S.a,left(S)];
    names.forEach((name,i)=>{
      const x=X(i),y=-x;
      B.push(roundDrug("base"+i,x,y,0,92,14,i===Math.round(S.pos)?"sun":"dark"));
      L.push(tagDrug("name"+i,x,-78,name));
      if(i<3) W.push({p:[[x+35,y-35,6],[x+75,y-75,6]],tone:"solid",arrow:1});
      if(i<3){
        // 가장 낮은 점을 받침에 붙이고, 창자의 굽은 틈은 얇게 남겨요.
        const depth=i===1?4:10;
        const floor=Math.min(...organs[i].map(([u,z])=>z+u/(2*C)));
        const shift=Math.round(-floor);
        B.push(prism(["stomach","gut","liver"][i],organs[i].map(([u,z])=>
          [x+shift+u/C,14+z+u/(2*C)-floor]),{y:y+shift-depth/2,t:depth,tone:"acc"}));
      }else for(const [j,u,v] of [[0,-18,-18],[1,19,-8],[2,-7,18]]){
        B.push(roundDrug("blood"+j,x+u,y+v,14,30,10,"acc"));
      }
      if(s>=2 && (i<3 || s>=3)){
        const v=values[i];
        B.push(roundDrug("foot"+i,x,y,138,44,5,"dark"));
        if(v) B.push({...roundDrug("amt"+i,x,y,143,36,1.22*v,i===3?"sun":"acc"),grow:1});
        if(i>=2) L.push(tagDrug("val"+i,x,310,numDrug(v)+"%"));
      }
    });
    if(s===1){
      // 장벽을 확대한 그림에서 일부만 혈관 쪽으로 건너가요.
      L.push(tagDrug("inside",-104,244,"장 안"),tagDrug("outside",104,244,"핏속"));
      for(const side of [-1,1]){
        for(let j=0;j<3;j++) B.push(roundDrug("wall"+side+"_"+j,0,0,side<0?126+22*j:222+22*j,30,22,"dark"));
      }
      for(const [j,x,z] of [[0,-98,171],[1,-73,200],[2,-49,148],[3,0,204],[4,69,204],[5,95,174]]){
        B.push(roundDrug("part"+j,x,-x,z,16,9,"sun"));
      }
      W.push({p:[[-54,54,205],[50,-50,205]],tone:"solid",arrow:1});
    }else if(s===0){
      const x=X(S.pos);
      B.push({...roundDrug("pill",x,-x,150,38,16,"sun"),p:circleP(12),rot:S.pos*4});
      W.push({p:[[x,-x,150],[x,-x,103]],tone:"solid",arrow:1});
    }else{
      W.push({p:[[-190,190,139],[X(s===2?2:3)+22,-X(s===2?2:3)-22,139]],tone:"solid"});
    }
    return {B,L,W,V:[[-220,220,296],[220,-220,-145]]};
  }
  const absorb=S=>range("장벽을 넘는 비율","a",S.a,0,100,5,S.a+"%","0%","100%");
  const liver=S=>range("간에서 바뀌는 비율","m",S.m,0,100,5,S.m+"%","0%","100%");
  return {id:"route",title:"약이 지나가는 길",sub:"가상의 약이 처음 모습 그대로 얼마나 도착할까요?",legend:DRUG_NOTE,
    init:()=>({step:0,...initial()}),enter:S=>Object.assign(S,initial(),{pos:Math.min(3,S.step)}),
    acts:{travel(S,dt){ if(S.pos>=3) S.pos=0; S.pos=Math.min(3,S.pos+dt*.7); if(S.pos===3)return false; }},
    goals:[["위에서 온몸까지 가는 길",0],["장벽을 넘는 흡수",2],["간을 지난 뒤 남는 비율",4]],
    hud:S=>S.step<2?[["따라가는 곳",names[Math.round(S.pos)],1]]:[["흡수 안 됨",100-S.a+"%"],["간에서 변화",S.step>2?numDrug(S.a-left(S))+"%":"–"],["온몸에 도착",S.step>2?numDrug(left(S))+"%":"–",1]],
    steps:[
      labStep("경로","개념","삼킨 약을 따라가 봐요","위에서 작은창자로 간 약 성분이 장벽을 넘으면 피를 타고 간으로 가요. 간을 지난 피는 온몸을 돌아요. 노란 조각은 성분의 위치를 표시해요.",path,()=>ctl(playBtn("travel","길 따라가기",16))),
      labStep("장벽","원리","장 안과 핏속은 달라요","위에서 풀어진 약이 작은창자로 내려와요. 노란 점처럼 녹은 성분이 장벽을 지나 피로 들어가는 걸 <b>흡수</b>라고 해요. 장 안에 남은 몫은 간에 도착하지 못해요.",path),
      labStep("흡수","직접 해보기","장벽을 얼마나 넘을까요?","처음 양을 100%로 놓아요. 기둥은 각 지점에 도착한 양이에요. 여기서는 장벽을 넘은 성분이 모두 간에 닿아요.",path,S=>ctl(absorb(S))+"<p>처음의 <b>"+S.a+"%</b>가 간에 닿아요.</p>"),
      labStep("간","직접 해보기","간에서 일부가 바뀌어요","간은 성분 일부를 다른 물질로 바꿔요. 처음 간을 지날 때 바뀌는 비율은 <b>간에 도착한 몫</b>에 곱해요.",path,S=>ctl(liver(S))+"<p>그대로 남는 몫은 80% × "+(100-S.m)+"% = <b>"+numDrug(left(S))+"%</b>예요.</p>"),
      labStep("도착","직접 해보기","두 관문을 함께 바꿔 봐요","처음의 절반이 도착하는 조합을 찾아보세요. 두 관문에서 각각 절반씩 남으면 어떻게 될까요?",path,S=>ctl(absorb(S)+liver(S))+"<p>"+S.a+"% × "+(100-S.m)+"% = <b>"+numDrug(left(S))+"%</b></p>")
    ]};
})();

// 가로축은 x와 y를 반대로 움직여 화면에서 수평으로 그려요.
function drugPlot(end,max,xName,yName){
  const at=(t,v)=>{const x=-150+300*t/end; return [x,-x,200*v/max];};
  const sc={B:[],L:[tagDrug("x",0,-54,xName),tagDrug("y",-150,251,yName),tagDrug("zero",-150,-36,"0"),tagDrug("end",150,-36,String(end))],
    W:[{p:[at(0,max*1.05),at(0,0),at(end,0)],tone:"solid",arrow:1}],V:[[0,0,-122],[210,-210,275],[-210,210,275]]};
  const line=(points,tone)=>sc.W.push({p:points.map(p=>at(...p)),tone});
  const dot=(id,t,v,tone)=>{
    const [x,y,z]=at(t,v);
    sc.B.push(roundDrug(id,x,y,z-6,16,12,tone));
  };
  return {sc,line,dot};
}

const L2=(()=>{
  const initial=()=>({mode:0,c:4,k:4,block:0});
  const bound=(S,c=S.c)=>c/(c+S.k*(1+S.block));
  const effect=p=>p*p;
  function locks(S){
    const B=[],L=[],W=[];
    ["빈자리","작용제","길항제"].forEach((name,i)=>{
      const x=(i-1)*120,y=-x,active=S.mode===i,lit=i===1&&active;
      const socket={y:y-16,d:32,tone:active?"dark":"",hit:["mode",i]};
      B.push({id:"socket"+i,x:x-57,z:48,w:114,h:36,...socket});
      for(const side of [-1,1]) B.push({id:"arm"+i+"_"+side,x:x+(side<0?-57:28),z:84,w:29,h:44,...socket});
      if(i){
        B.push({id:"key"+i,...(i===1?WHEEL:{}),x:x-24,y:y-14,z:active?84:189,w:48,d:28,h:48,tone:i===1?"sun":"acc",hit:["mode",i]});
        if(!active) W.push({p:[[x,y,184],[x,y,133]],tone:"solid",arrow:1});
      }
      B.push(roundDrug("stem"+i,x,y,14,22,34,"dark"),
        roundDrug("lamp"+i,x,y,-20,46,34,lit?"sun":""),
        roundDrug("rim"+i,x,y,-28,50,8,"dark"));
      if(lit) for(const d of [-1,1]) W.push({p:[[x+d*20,y-d*20,0],[x+d*32,y-d*32,0]],tone:"sun"});
      L.push(tagDrug("n"+i,x,289,name,active?"sun":"mute"));
    });
    return {B,L,W,V:[[0,0,-88]]};
  }
  function chart(S){
    const {sc,line,dot}=drugPlot(16,1,"농도","비율 100%");
    const curve=series(81,i=>[i/5,bound(S,i/5)]);
    line([[0,.5],[16,.5]],"mute");
    line([[S.c,0],[S.c,bound(S)]],"mute");
    line(curve,"acc");
    if(S.step>=3){
      line(curve.map(([x,p])=>[x,effect(p)]),"sun");
      sc.L.push(tagDrug("key",75,251,"노랑 · 효과","sun"));
    }
    dot("bound",S.c,bound(S),"acc");
    return sc;
  }
  const conc=S=>range("작용제 농도 C","c",S.c,0,16,1,S.c,"0","16");
  return {id:"receptors",title:"열쇠와 자물쇠",sub:"가상의 약이 세포의 신호를 바꾸는 과정을 살펴봐요.",legend:DRUG_NOTE,
    init:()=>({step:0,...initial()}),enter:S=>Object.assign(S,initial(),{mode:S.step===1?1:0}),acts:{},
    goals:[["작용제와 길항제 구별",1],["수용체에 붙는 비율 계산",2],["결합과 효과의 관계",3]],
    hud:S=>S.step<2?[["붙은 물질",["없음","작용제","길항제"][S.mode]],["신호",S.mode===1?"켜짐":"꺼짐",1]]:
      [["농도",S.c],["작용제 결합",pct(bound(S)),1],["효과",S.step>=3?pct(effect(bound(S))):"–",1]],
    steps:[
      labStep("수용체","개념","세포에 신호를 받는 자리가 있어요","홈처럼 생긴 부분은 세포의 <b>수용체</b>예요. 모양이 맞는 물질이 붙을 수 있어요. 아래 등은 세포 안으로 신호가 전해지는지 보여 줘요.",locks),
      labStep("신호","직접 해보기","붙어도 불이 안 켜질 수 있어요","둥근 <b>작용제</b>는 붙으면 신호를 켜요. 네모난 <b>길항제</b>는 같은 자리를 차지해 작용제가 붙지 못하게 해요.",locks,S=>ctl(picks("어느 자리를 볼까요?","mode",["빈자리","작용제","길항제"],S.mode))),
      labStep("결합","직접 해보기","농도 4에서 절반이 차요","붙고 떨어지는 흐름이 균형을 이루면 결합 비율은 <b>C ÷ (C + 4)</b>예요. 가운데 가로선이 50%예요.",chart,S=>ctl(conc(S))+"<p>"+S.c+" ÷ ("+S.c+" + 4) ≈ <b>"+pct(bound(S))+"</b></p>"),
      labStep("효과","직접 해보기","절반이 붙으면 효과도 절반일까요?","이 예시에서는 결합 비율을 두 번 곱한 값이 최대 효과에 대한 비율이에요. 위쪽 결합 곡선과 노란 효과 곡선을 비교해 보세요.",chart,S=>ctl(conc(S))+"<p>효과는 약 <b>"+pct(effect(bound(S)))+"</b>예요.</p>"),
      labStep("경쟁","직접 해보기","같은 자리를 두고 경쟁해요","작용제 농도는 4로 고정해요. 길항제가 많아지면 절반이 붙는 데 필요한 작용제 농도 K가 커져요.",chart,S=>ctl(range("길항제 상대 농도","block",S.block,0,4,1,S.block,"없음","많음"))+"<p>K = 4 × (1 + "+S.block+")<br>결합은 4 ÷ (4 + "+4*(1+S.block)+") ≈ <b>"+pct(bound(S))+"</b>예요.</p>")
    ]};
})();

const L3=(()=>{
  const initial=()=>({half:2,time:2,n:3,gap:2});
  const decay=(S,t)=>2**(-t/S.half);
  const ratio=S=>decay(S,S.gap);
  const peak=S=>(1-ratio(S)**S.n)/(1-ratio(S));
  const zone=v=>v<.6?"너무 낮아요":v>2.2?"너무 높아요":"두 선 사이예요";
  function graph(S){
    const once=S.step<2,end=once?8:32,max=once?1:3.6;
    const {sc,line,dot}=drugPlot(end,max,"시간 눈금","농도 "+max);
    if(once){
      line([[0,.5],[8,.5]],"mute");
      line(series(81,i=>[i/10,decay(S,i/10)]),"acc");
      line([[S.time,0],[S.time,decay(S,S.time)]],"mute");
      dot("now",S.time,decay(S,S.time),"sun");
    }else{
      if(S.step>=4){
        for(const v of [.6,2.2]) line([[0,v],[end,v]],"sun");
        sc.L.push(tagDrug("band",80,251,"경계 0.6 · 2.2","sun"));
      }
      const points=[[0,0]],tops=[];
      let v=0;
      for(let i=0;i<S.n;i++){
        v++;
        tops.push([i*S.gap,v]);
        for(let j=0;j<=16;j++) points.push([(i+j/16)*S.gap,v*decay(S,j*S.gap/16)]);
        v*=ratio(S);
      }
      line(points,"acc");
      if(S.step>=3) line(tops,"solid");
      dot("now",...tops.at(-1),"sun");
    }
    return sc;
  }
  const gap=S=>ctl(picks("시간 간격","gapIndex",["1칸","2칸","4칸"],S.gapIndex));
  return {id:"decay",title:"줄어드는 약의 양",sub:"가상의 약이 줄어드는 속도와 쌓이는 과정을 시간 눈금으로 봐요.",legend:DRUG_NOTE,
    init:()=>({step:0,...initial(),gapIndex:1}),enter:S=>Object.assign(S,initial(),{gapIndex:1,n:S.step>=3?8:3}),
    changed:(S,key)=>{if(key==="gapIndex") S.gap=[1,2,4][S.gapIndex];},acts:{},
    goals:[["반감기와 1차 소실",1],["반복할 때 쌓이는 이유",2],["간격과 농도의 변화",4]],
    hud:S=>S.step<2?[["시간",S.time+"칸"],["반감기",S.half+"칸"],["남은 비율",pct(decay(S,S.time)),1]]:
      [["간격",S.gap+"칸"],["마지막 직후",numDrug(peak(S)),1],["한 간격 뒤",numDrug(peak(S)*ratio(S)),1]],
    steps:[
      labStep("반감기","직접 해보기","두 칸마다 절반이 남아요","핏속 농도가 절반으로 줄어드는 시간을 <b>반감기</b>라고 해요. 농도 1에서 출발한 점을 두 칸씩 옮겨 보세요.",graph,S=>ctl(range("지난 시간","time",S.time,0,8,1,S.time+"칸","처음","8칸"))+"<p>1 × (½)<sup>"+S.time+"/2</sup> ≈ "+numDrug(decay(S,S.time))+"</p>"),
      labStep("소실","직접 해보기","같은 시간에 같은 비율이 줄어요","이렇게 줄어드는 걸 <b>1차 소실</b>이라고 해요. 반감기를 바꿔서 같은 두 칸 뒤에 남은 농도를 비교해 보세요.",graph,S=>ctl(range("반감기","half",S.half,1,5,1,S.half+"칸","짧게","길게"))+"<p>남은 농도 ≈ "+numDrug(decay(S,2))+"</p>"),
      labStep("쌓임","직접 해보기","남은 농도에 새 몫을 더해요","반감기는 다시 두 칸이에요. 같은 간격으로 먹을 때마다 농도가 곧바로 1씩 오른다고 해 봐요. 두 번 먹으면 두 번째 꼭대기는 0.5 + 1 = 1.5예요.",graph,S=>ctl(range("반복 횟수","n",S.n,1,8,1,S.n+"번","한 번","여덟 번"))),
      labStep("균형","원리","꼭대기를 이은 선이 평평해져요","꼭대기는 1, 1.5, 1.75로 오르다 2에 가까워져요. 한 간격 동안 줄어드는 몫이 새로 더하는 1에 가까워지거든요.</p><p>균형을 이뤄도 매번 농도는 오르내려요.",graph),
      labStep("간격","직접 해보기","다음 몫이 오기까지 얼마나 남을까요?","간격은 한 번 먹고 다음에 먹기까지의 시간이에요. 노란 선 밖은 이 예시에서만 정한 너무 낮거나 높은 구간이에요.",graph,S=>gap(S)+"<p>마지막 꼭대기는 <b>"+zone(peak(S))+".</b><br>한 간격 뒤에는 <b>"+zone(peak(S)*ratio(S))+".</b></p>"),
      labStep("비교","직접 해보기","간격과 반감기를 비교해 봐요","반감기는 두 칸이에요. 간격을 반감기보다 짧거나 길게 바꾸면 농도가 어느 쪽 경계를 넘을까요?",graph,S=>gap(S)+"<p>간격은 반감기의 "+numDrug(S.gap/S.half)+"배예요. 한 간격 뒤에는 직전 농도의 <b>"+pct(ratio(S))+"</b>가 남아요.</p>")
    ]};
})();

const L4=(()=>{
  const stages=["후보","동물","1상","2상","3상"], counts=[48,20,8,4,1];
  const initial=()=>({size:20,phase:0,group:null,open:false,round:0});
  function funnel(S){
    const at=S.step===2?2+S.phase:S.step;
    const B=[],L=[];
    stages.forEach((name,i)=>{
      const x=(i-2)*90;
      L.push(tagDrug("stage"+i,x,-67,name,i===at?"sun":"mute"));
      B.push(roundDrug("tray"+i,x,-x,0,82,12,i===at?"sun":"dark"));
      if(i<=at) for(let j=0;j<counts[i];j++){
        const u=(j%2-.5)*25,v=(Math.floor(j/2)%2-.5)*25;
        B.push(roundDrug("sample"+i+"_"+j,x+u,-x+v,12+Math.floor(j/4)*18,21,15,i===at?"acc thin":"thin"));
      }
    });
    return {B,L,V:[[0,0,270],[0,0,-142]]};
  }
  // 40명을 섞어 반씩 배정하고, 어느 쪽이 시험약인지도 무작위로 정해요.
  function run(S){
    const ids=series(40,i=>i);
    for(let i=39;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [ids[i],ids[j]]=[ids[j],ids[i]];
    }
    const drug=Math.floor(Math.random()*2);
    S.group=[0,1].map(i=>{
      const people=ids.slice(i*20,i*20+20).map(id=>({
        id,better:Math.random()<(i===drug ? .65:.4),event:Math.random()<(i===drug ? .2:.1)
      }));
      return {drug:i===drug,people,better:people.filter(p=>p.better).length,event:people.filter(p=>p.event).length};
    });
    S.round++;
    S.open=false;
  }
  const metric=S=>S.step===5?"event":"better";
  const label=(S,i)=>S.open?(S.group[i].drug?"시험약":"가짜약"):["A조","B조"][i];
  function trial(S){
    const B=[],L=[];
    for(let i=0;i<2;i++){
      const x=i?107:-107,g=S.group?.[i];
      const people=g?g.people:series(20,j=>({id:i*20+j}));
      people.forEach((p,j)=>{
        // 다섯 명씩 네 줄로 놓고 앞줄이 솟아도 뒷줄을 가리지 않게 해요.
        const col=(j%5-2)*27,row=(Math.floor(j/5)-1.5)*64;
        const u=x+col+row,v=-x-col+row;
        const on=p[metric(S)],tone=on?(S.step===5?"acc":"sun"):"";
        const h=on?31:18;
        B.push(roundDrug("person"+p.id,u,v,0,22,h,tone),
          roundDrug("head"+p.id,u,v,h,15,12,tone));
      });
      L.push(tagDrug("group"+i,x,182,label(S,i)+(g?" "+g[metric(S)]+"/20":" 20명")));
    }
    return {B,L,V:[[0,0,-160]]};
  }
  function buttons(S){
    const action=S.group&&!S.open?act("reveal","배정 공개하기"):act("run",S.group?"다시 무작위 배정":"무작위로 실험하기");
    if(!S.open)return ctl(action)+"<p>"+(S.group?"두 조의 결과를 먼저 비교해 보세요.":"한 조에 20명씩 나눠요.")+"</p>";
    const diff=S.group.find(g=>g.drug)[metric(S)]-S.group.find(g=>!g.drug)[metric(S)];
    return ctl(action)+"<p>시험약 쪽이 "+(diff?Math.abs(diff)*5+"%p "+(diff>0?"높아요.":"낮아요."):"가짜약 쪽과 같아요.")+"</p>";
  }
  return {id:"trials",title:"새 약을 찾는 과정",sub:"가상의 약 후보를 추리고 모의 실험에서 두 조를 비교해요.",legend:DRUG_NOTE,
    init:()=>({step:0,...initial()}),enter:S=>Object.assign(S,initial()),
    acts:{run,reveal:S=>{if(S.group)S.open=true;}},
    goals:[["후보가 줄어드는 이유",1],["사람을 대상으로 한 세 단계",2],["무작위 배정과 눈가림",4],["부작용 살피기",5]],
    hud:S=>{
      if(S.step===6)return [["관찰 인원",S.size+"명"],["한 번도 못 볼 확률",pct(.99**S.size),1]];
      if(S.step<3){
        const i=S.step===2?2+S.phase:S.step;
        return [["단계",stages[i]],["남은 후보",counts[i]+"개",1],["처음부터 탈락",48-counts[i]+"개"]];
      }
      return [["실험",S.round+"회"],["살펴볼 결과",S.step===5?"이상 증상":"호전"],["배정",S.open?"공개":"눈가림",1]];
    },
    steps:[
      labStep("후보","개념","어떤 물질이 신호를 바꿀까요?","질병과 관련된 수용체 같은 표적을 찾고, 그 표적에 작용하는 물질을 골라요. 그림의 작은 원통 하나가 후보 하나예요. 후보 수는 예시예요.",funnel),
      labStep("동물","원리","사람에게 가기 전에 살펴봐요","세포와 동물에서 어떤 효과가 나는지, 몸에 해로운 작용은 없는지 살펴요. 효과가 약하거나 위험이 크면 후보에서 빠져요.</p><p>동물과 사람의 반응은 다를 수 있어요.",funnel),
      labStep("임상","직접 해보기","사람에게는 단계별로 확인해요","참여자에게 약이나 치료를 계획대로 배정하고 결과를 확인하는 연구를 임상 시험이라고 해요. 참여자를 모으고 변화를 오래 지켜봐야 해서 시간이 걸려요.",funnel,S=>ctl(picks("임상 시험","phase",stages.slice(2),S.phase))+"<p>"+["소수의 참여자에게서 안전성과 몸속 변화를 주로 봐요.","환자에게 기대한 효과가 보이는지와 부작용을 살펴요.","더 많은 환자에게서 비교 치료와 견줘 효과와 안전성을 확인해요."][S.phase]+"</p>"),
      labStep("눈가림","직접 해보기","어느 조가 시험약을 받았을까요?","가짜약은 겉모습은 같고 시험 성분은 없어요. 참여자와 평가자 모두 배정을 모르게 하는 <b>눈가림</b>으로 기대가 평가에 끼치는 영향을 줄여요. 노란 사람은 호전됐어요.",trial,buttons),
      labStep("우연","직접 해보기","다시 뽑으면 차이가 달라져요","무작위로 나누면 한쪽에만 유리한 조건이 몰릴 가능성을 줄여요. 호전 확률은 시험약 65%, 가짜약 40%로 정했어요. 한 번의 결과는 뒤집힐 수도 있어요.",trial,buttons),
      labStep("부작용","직접 해보기","새로 생긴 증상도 비교해요","이번에는 이상 증상이 나타난 사람이 높이 솟아요. 약 때문인지 알아보려면 두 조의 빈도와 증상이 나타난 시점 등을 살펴야 해요.",trial,buttons),
      labStep("추적","직접 해보기","드문 부작용은 늦게 보일 수 있어요","각자 독립적으로 1% 확률로 겪는 증상을 가정해요. 놓칠 수 있어서 시판 뒤에도 보고를 모아 살펴요.",S=>{
        const {sc,line,dot}=drugPlot(400,1,"관찰 인원","놓칠 확률 100%");
        line(series(101,i=>[4*i,.99**(4*i)]),"acc");
        dot("miss",S.size,.99**S.size,"sun");
        return sc;
      },S=>ctl(range("관찰 인원","size",S.size,0,400,10,S.size+"명","0명","400명"))+"<p>놓칠 확률은 0.99<sup>"+S.size+"</sup> ≈ "+pct(.99**S.size)+"예요.</p>")
    ]};
})();
// 긴 안내문이 다시 보기 단추 앞에서 줄을 바꾸도록 해요.
document.head?.append(Object.assign(document.createElement("style"),{
  textContent:".stage .legend{right:118px;line-height:1.4;word-break:keep-all}"
}));
startApp("drug",[L1,L2,L3,L4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
