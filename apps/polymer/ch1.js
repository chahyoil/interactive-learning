"use strict";

// 공과 막대로 나타낸 분자 모형. 좌표는 부품 중심을 기준으로 잡아요.
SIZE.polymer1Chain=[420,80,120];
ART.polymer1Chain=(w,d,h,o)=>{
  const mid=[w/2,d/2,h/2], colors={A:"acc",B:"sun",C:"navy",O:"bad",H:"white",N:"teal"};
  let rods="",atoms="";
  function ball(q,t,r=20,m=colors[t]||"violet"){
    const [u,v]=P(...q), [light,base,dark]=MAT[m];
    atoms+='<g transform="translate('+u+' '+v+')"><circle r="'+r+'" style="fill:'+dark+'"/><circle class="n" cy="'+(-r*.12)+'" r="'+r*.88+'" style="fill:'+base+'"/><ellipse class="n" cx="'+(-r*.27)+'" cy="'+(-r*.55)+'" rx="'+r*.33+'" ry="'+r*.15+'" style="fill:'+light+'"/><text text-anchor="middle" y="'+r*.04+'" style="font:bold '+r*(t.length>=4?.55:t.length>2?.68:.85)+'px sans-serif;stroke:none;fill:'+(m==="white"||m==="sun"?"#24304a":"white")+'">'+t+'</text></g>';
  }
  function bond(a,b){rods+=line([a,b],MAT.navy[2],9)+line([a,b],MAT.steel[1],5);}
  const at=(x,z=0,y=0)=>[mid[0]+x,mid[1]+y,mid[2]+z];
  if(o.water){
    for(const sign of [-1,1]){
      const q=at(sign*24,-21,-sign*9);
      bond(mid,q); ball(q,"H",12);
    }
    ball(mid,"O",17);
  }else if(o.vinyl){
    for(const sign of [-1,1]){
      const q=at(sign*42);
      bond(at(-42,sign*6),at(42,sign*6)); ball(q,"C",24);
      for(const side of [-1,1]){
        const t=sign===1&&side===1?o.vinyl:"H", end=at(sign*84,side*52);
        bond(q,end); ball(end,t,t==="H"?16:27);
      }
    }
  }else{
    let last;
    const units=o.units, gap=w/units.length;
    for(let i=0;i<units.length;i++){
      const x=(i-(units.length-1)/2)*gap, q=at(x,i%2?-10:10);
      if(last&&i!==o.split) bond(last,q);
      const t=units[i];
      ball(q,t,o.rad||20,o.tint||colors[t]);
      if(o.branch&&i%3===1){
        const a=at(x,57), b=at(x,109);
        bond(q,a);bond(a,b);ball(a,"B");ball(b,"B");
      }
      last=q;
    }
  }
  return rods+atoms;
};

const [MONOMER,ADDPOLY,CONDPOLY,COPOLY,CHAINMASS]=(()=>{
  const names=["에틸렌","프로필렌","염화비닐","스타이렌"], groups=["H","CH₃","Cl","C₆H₅"];
  const poly=i=>"폴리"+names[i], repeat=(n,t="A")=>Array(n).fill(t);
  const chain=(units,x=0,y=0,id="chain",opts={})=>part("polymer1Chain",id,x,y,{units,w:units.length*61,h:100,...opts});
  const vinyl=(i,x=0,y=0)=>part("polymer1Chain","vinyl",x,y,{vinyl:groups[i],w:240,h:208});
  const single=(a,label)=>({B:[a],L:[under(a,label)]});
  const strand=(units,label,opts)=>single(chain(units,0,0,"chain",opts),label);
  const pair=(a,b,left,right,flow=false)=>({B:[a,b],L:[above(a,left),under(b,right)],W:flow?[link(a,b,{flow:go2()})]:[]});
  const barsView=(values,labels,scale)=>{
    const B=chart(values,{sp:235,w:90,d:80,unit:scale,tone:i=>i?"sun":"acc"});
    return {B,L:[above(B[0],labels[0]),under(B[1],labels[1])],V:[[120,0,200]]};
  };
  const choose=(s,label,opts,key="choice")=>picks(label,key,opts,s[key]);
  const slide=(s,label,key,min,max,step=1,unit="")=>range(label,key,s[key],min,max,step,num(s[key])+unit,min+unit,num(max)+unit);
  const result=(controls,answer)=>ctl(controls)+"<p>"+answer+"</p>";
  const check=(ok,info)=>(ok?"<b>맞아요.</b> ":"다시 살펴봐요. ")+info;
  const join=(s,max=6)=>act("join",s.count===max?"처음부터":"한 칸 붙이기");
  const step=(n,h,b,c,scene,stat,r,legend)=>({n,h,k:c?"직접 해보기":"개념",b:"<p>"+b+"</p>",c,scene,stat,r,legend});
  function lesson(id,title,sub,key,defaults,steps,acts={},changed){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,part:0,choice:-1,count:1,...defaults}),
      enter:s=>{s.choice=-1;s.count=1;},changed,acts:{join:s=>{s.count=s.count%6+1;},...acts},
      goals:[0,3,6].map(i=>[steps[i].h,i]),steps,hud:s=>[steps[s.step].stat(s).concat(1)]};
  }
  const pe=n=>repeat(n,"CH₂");
  const mono=lesson("monomer-chain","단위체와 사슬","구슬 한 알에서 긴 목걸이까지","중합도 반복 단위 천연 합성 에틸렌",{n:4,source:0,kind:0},[
    step("이어 보기","구슬을 하나씩 꿰어 봐요","목걸이의 구슬처럼 이어질 수 있는 작은 분자를 <b>단위체</b>라고 해요. 많이 이어져 큰 분자가 되면 <b>고분자</b>라고 해요.",
      s=>result(join(s),"구슬 "+s.count+"개 사이에 연결이 "+(s.count-1)+"곳 있어요."),
      s=>({...strand(repeat(s.count),"단위체 "+s.count+"개 분량"),V:[[-200,0,100],[200,0,0]]}),s=>["연결",s.count-1+"곳"],
      "lifechem에서 본 플라스틱의 긴 사슬도 작은 분자들이 이어져 생겨요."),
    step("탄소 두 개","에틸렌의 탄소를 따라가요","에틸렌 CH₂=CH₂에는 탄소(C)가 두 개 있어요. 사슬에서는 탄소마다 수소(H)가 두 개씩 붙은 CH₂로 묶어 그렸어요.",
      null,()=>pair(vinyl(0,-215),chain(pe(6),120),"에틸렌 한 분자","폴리에틸렌의 일부"),()=>["그림 속 사슬","탄소 6개"]),
    step("괄호 쓰기","한 분자 몫을 괄호에 넣어요","도장 하나를 여러 번 찍듯이 같은 무늬가 이어져요. 에틸렌 하나에서 온 <b>반복 단위</b>를 골라 보세요.",
      s=>result(choose(s,"괄호 안의 무늬",["CH₂=CH₂","–CH₂–CH₂–","–CH₂–"]),s.choice<0?"두 탄소 사이의 선도 보세요.":check(s.choice===1,"[–CH₂–CH₂–]ₙ에서 양쪽 선은 이웃까지 이어져요.")),
      s=>s.choice===0?single(vinyl(0),"아직 붙기 전"):strand(pe(s.choice===2?1:s.choice===1?2:6),"탄소 묶음"),()=>["한 분자 몫","탄소 2개"]),
    step("반복 횟수","작은 n이 몇 칸을 뜻할까요?","사슬 한 줄에 들어간 단위체 수를 <b>중합도</b> n으로 나타내요. 여기서는 두 탄소가 한 칸이에요.",
      s=>result(slide(s,"중합도","n",2,10),"[–CH₂–CH₂–]의 반복 횟수가 "+s.n+"이면 탄소는 2 × "+s.n+" = <b>"+2*s.n+"개</b>예요."),
      s=>({...strand(repeat(s.n),"구슬 하나가 탄소 두 개예요"),V:[[-310,0,100],[310,0,0]]}),s=>["중합도","n = "+s.n]),
    step("어디서 왔나","자연과 공장에서 짝을 찾아요","식물이 만드는 셀룰로스는 <b>천연 고분자</b>예요. 사람이 단위체를 골라 만든 폴리에틸렌은 <b>합성 고분자</b>예요.",
      s=>result(choose(s,"재료",["면실의 셀룰로스","봉지의 폴리에틸렌"],"source")+choose(s,"어느 쪽일까요?",["합성","천연"]),s.choice<0?"사슬을 누가 만들었을까요?":check(s.choice!==s.source,s.source?"에틸렌을 이어 만들어요.":"목화가 자라며 만들어요.")),
      s=>strand(repeat(6,""),s.source?"폴리에틸렌":"셀룰로스",{tint:s.source?"acc":"green"}),()=>["공통점","긴 사슬"]),
    step("이름 붙이기","앞에 폴리를 붙여 읽어요","‘폴리’에는 많다는 뜻이 있어요. 아래 단위체가 많이 이어진 사슬의 이름을 골라 보세요.",
      s=>result(choose(s,"단위체",names.slice(0,2),"kind")+choose(s,"사슬 이름",[poly(1),poly(0)]),s.choice<0?"단위체 이름이 어디에 남았나요?":check(s.kind!==s.choice,"폴리 + "+names[s.kind]+" → "+poly(s.kind))),
      s=>pair(vinyl(s.kind,-185),chain(repeat(4,s.kind?"B":"A"),130),names[s.kind],"사슬 일부",true),()=>["폴리","많이"]),
    step("성질 비교","봉지의 얇은 막은 어느 쪽일까요?","비슷한 원자로 이루어져도 크기가 달라지면 성질이 달라져요. 실온과 보통 기압에서 비교해 봐요.",
      s=>result(choose(s,"얇은 막을 만들 재료는?",["에틸렌","폴리에틸렌"]),s.choice<0?"분자 하나의 크기를 비교해요.":check(s.choice===1,"에틸렌은 기체이고 긴 폴리에틸렌 사슬이 모이면 고체예요.")),
      s=>s.choice===1?{B:seq(4,i=>chain(repeat(7),0,(i-1.5)*84,"row"+i))}:single(vinyl(0),"작은 에틸렌 분자"),()=>["비교 기준","실온"])
  ],{},(s,k)=>{if(["source","kind"].includes(k))s.choice=-1;});

  const phases=["시작","자라기","끝나기"];
  // 같은 난수열에서 끝날 확률만 바꿔요.
  const growth=memo((rate,stop)=>seq(12,i=>{
    const rand=rng(801+i);let n=1;
    for(let j=0;j<10;j++){if(rand()*100<stop)break;n+=rate;}
    return n;
  }));
  const lengths=v=>({B:chart(v,{unit:6,sp:47}),V:[[250,0,190]]});
  const add=lesson("addition-polymer","첨가 중합: 이중 결합이 열려요","두 줄이 한 줄이 되면 어디와 이어질까요?","개시제 이중 결합 폴리스타이렌 폴리염화비닐",{phase:0,miss:0,kind:0,mol:3,rate:2,stop:20,starts:2},[
    step("한 칸 더","두 줄 가운데 한 줄이 풀려요","두 손을 맞잡았다가 한 손씩 놓아 이웃과 잡는 셈이에요. 탄소 사이 이중 결합이 단일 결합으로 바뀌며 이어지는 <b>첨가 중합</b>이에요.",
      s=>result(join(s),"사슬에 들어간 에틸렌 "+s.count+"개가 탄소 "+2*s.count+"개를 이뤄요."),
      s=>pair(chain(pe(2*s.count),-137,0,"chain",{w:32*2*s.count,rad:14}),vinyl(0,205),"자라는 끝","다음 에틸렌"),s=>["붙은 칸",s.count+"개"],
      "organic에서 본 이중 결합의 두 줄 가운데 한 줄은 남아 탄소 둘을 이어 줘요."),
    step("세 걸음","사슬이 자라는 순서를 맞춰요","첫 단위체에 반응할 끝이 생겨요. 그 끝에 새 단위체가 붙다가 끝이 더 반응하지 않으면 멈춰요.",
      s=>result(s.phase===3?act("retry","다시 맞추기"):[1,2,0].map(i=>act("phase"+i,phases[i],true)).join(" "),s.miss?"다음은 "+phases[s.phase]+" 차례예요.":phases.slice(0,s.phase).join(" → ")||"첫 걸음을 골라요."),
      s=>strand(repeat([1,2,6,6][s.phase]),["준비","반응할 끝이 생겨요","새 칸이 붙어요","끝이 닫혔어요"][s.phase],{tint:s.phase===3?"teal":"acc"}),s=>["맞춘 순서",s.phase+" / 3"]),
    step("곁의 무늬","수소 하나 자리에 무엇이 있나요?","CH₂=CH₂의 수소 하나를 바꾸면 다른 단위체가 돼요. 그림을 보고 사슬 이름에 맞는 짝을 찾아요.",
      s=>result(choose(s,"목표 사슬",["PE","PP","PVC","PS"],"kind")+choose(s,poly(s.kind)+"의 단위체",names),s.choice<0?"그림 오른쪽 위를 보세요.":check(s.choice===s.kind,names[s.choice]+"의 해당 자리는 "+groups[s.choice]+"예요.")),
      s=>single(vinyl(s.kind),"CH₂=CH"+(s.kind?groups[s.kind]:"₂")),s=>["목표",poly(s.kind)]),
    step("질량 합치기","떨어져 나가는 원자가 없어요","에틸렌 1몰은 약 28 g이에요. 전부 이어지고 사슬 끝의 영향은 무시하면 넣은 만큼 폴리에틸렌을 얻어요.",
      s=>result(slide(s,"에틸렌","mol",1,10,1,"몰"),"28 × "+s.mol+" = <b>약 "+28*s.mol+" g</b>이에요. 물을 뺄 필요가 없어요."),
      s=>barsView([28*s.mol,28*s.mol],["넣은 질량","얻은 질량"],.67),s=>["생성물","약 "+28*s.mol+" g"]),
    step("자라는 속도","한 번에 몇 칸씩 늘까요?","한 칸에서 시작하는 사슬 12줄을 열 번씩 살펴봐요. 매번 20% 확률로 성장이 끝나고, 살아남은 줄만 자라요.",
      s=>result(slide(s,"한 번에 더할 칸","rate",1,3),"막대 하나가 사슬 한 줄이에요. 평균 "+num1(mean(growth(s.rate,20)))+"칸까지 자랐어요."),
      s=>lengths(growth(s.rate,20)),s=>["최장",Math.max(...growth(s.rate,20))+"칸"]),
    step("끝날 확률","일찍 멈추는 줄을 찾아요","이번에는 한 번에 두 칸씩 자라요. 끝날 확률을 높이면 열 번을 다 채우는 사슬이 얼마나 남을까요?",
      s=>result(slide(s,"매번 끝날 확률","stop",0,100,5,"%"),"21칸까지 자란 줄이 "+growth(2,s.stop).filter(n=>n===21).length+"개예요. 같은 뽑기 결과로 비교했어요."),
      s=>lengths(growth(2,s.stop)),s=>["평균 길이",num1(mean(growth(2,s.stop)))+"칸"]),
    step("시작점 수","같은 수의 구슬을 나눠 봐요","반응을 시작하게 돕는 물질을 <b>개시제</b>라고 해요. 개시제가 많아져 시작점이 늘면 24칸을 몇 줄이 나눌까요?",
      s=>result(pickN("시작점","starts",[1,2,3,4,6],s.starts,"개"),"24 ÷ "+s.starts+" = 한 줄에 "+24/s.starts+"칸씩 돌아가요."),
      s=>({B:seq(s.starts,i=>chain(repeat(24/s.starts),0,(i-(s.starts-1)/2)*72,"row"+i,{w:24/s.starts*25,rad:11}))}),s=>["한 줄",24/s.starts+"칸"],
      "라디칼 중합에서 나타나는 경향이에요. 실제로는 사슬마다 자라는 시간도 달라요.")
  ],{retry:s=>{s.phase=s.miss=0;},...Object.fromEntries(phases.map((_,i)=>["phase"+i,s=>{s.miss=i!==s.phase;if(!s.miss)s.phase++;}]))},(s,k)=>{if(k==="kind")s.choice=-1;});

  const waterScene=s=>{
    const n=s.count-1, a=chain(seq(s.count,i=>i%2?"B":"A"),0,85);
    const drops=seq(n,i=>part("polymer1Chain","drop"+i,(i-(n-1)/2)*94,-115,{water:true,w:84,h:80}));
    return {B:[a,...drops],L:[under(a,"연결 "+n+"곳"),...(n?[above(drops[n-1],"물 "+n+"개")]:[])],V:[[-240,90,0],[240,-120,130]]};
  };
  const longest=b=>Math.min(10+b,2*Math.min(10,b)+1);
  const cond=lesson("condensation-polymer","축합 중합: 물이 빠져나가며 이어져요","이어진 자리마다 물 한 분자를 세어 봐요.","작용기 에스터 아마이드 PET 나일론",{type:0,pairs:2,b:8},[
    step("두 끝의 짝","양쪽에 고리가 있어야 길어져요","다음 조각을 달려면 반대쪽 끝도 남아야 해요. 반응하는 부분을 <b>작용기</b>라고 해요. 양끝에 COOH가 있는 분자와 PET를 만들 짝을 찾아요.",
      s=>result(choose(s,"OH가 달린 곳",["한쪽 끝","양쪽 끝"]),s.choice<0?"한쪽만 있으면 붙은 다음은 어떨까요?":check(s.choice===1,s.choice?"남은 OH로 더 이어요.":"붙고 나면 더 이을 OH가 없어요.")),
      s=>pair(chain(["COOH","","COOH"],-154),chain([s.choice===0?"H":"OH","","OH"],154,0,"partner"),"산","짝이 될 분자"),()=>["목표","긴 사슬"]),
    step("물 세기","이을 때마다 물이 하나 나와요","산의 OH와 짝의 H가 만나 H₂O가 돼요. 이렇게 작은 분자가 떨어져 나가면서 이어지는 반응이 <b>축합 중합</b>이에요.",
      s=>result(join(s),"조각 "+s.count+"개를 한 줄로 이었어요. 물은 "+s.count+" − 1 = <b>"+(s.count-1)+"개</b>예요."),
      waterScene,s=>["빠진 물",s.count-1+"분자"]),
    step("두 결합","이어진 자리의 O와 NH를 봐요","산의 COOH에 알코올의 OH가 만나면 <b>에스터</b> 결합이, 아민의 NH₂가 만나면 <b>아마이드</b> 결합이 생길 수 있어요.",
      s=>result(choose(s,"만들 사슬",["PET","나일론 6,6"],"type")+" "+act("bond",s.count===1?"두 끝 잇기":"떼어 보기"),s.count===1?"COOH와 "+(s.type?"NH₂":"OH")+"를 이어요.":(s.type?"–CO–NH–":"–CO–O–")+"가 생기며 물 한 분자가 나왔어요."),
      s=>s.count===1?strand(["","COOH",s.type?"NH₂":"OH",""],"붙기 전",{split:2,w:380,rad:29}):pair(chain(["","CO",s.type?"NH":"O",""],-90),part("polymer1Chain","drop0",180,0,{water:true,w:84}),s.type?"아마이드":"에스터","물 한 분자"),s=>["빠진 물",s.count-1+"분자"]),
    step("물의 질량","처음 질량에서 물을 빼요","PET 원료인 테레프탈산과 에틸렌 글리콜은 각각 1몰씩 합쳐 약 228 g이에요. 생긴 결합 1몰마다 물 약 18 g을 빼요.",
      s=>result(slide(s,"생긴 결합","pairs",1,19,1,"몰"),"원료를 각각 10몰 썼어요. 남은 전체 질량은 2,280 − 18 × "+s.pairs+" = 약 "+num(2280-18*s.pairs)+" g이에요."),
      s=>barsView([2280,2280-18*s.pairs],["처음","물 제거 뒤"],.085),s=>["제거한 물","약 "+18*s.pairs+" g"],"물만 빠져나간다고 봤어요. 남은 질량에는 반응하지 않은 원료도 들어가요."),
    step("짝의 비율","한쪽이 모자라면 어디서 멈출까요?","A 10개와 B를 번갈아 한 줄로 이어요. 같은 글자끼리는 붙지 않아요. 전부 쓰면서 가장 길게 만들어 봐요.",
      s=>result(slide(s,"B 개수","b",3,17),"최장 "+longest(s.b)+"칸이고 "+(10+s.b-longest(s.b))+"개가 남아요. 양 끝은 같은 글자여도 돼요."),
      s=>strand(seq(longest(s.b),i=>(i+(s.b>10?1:0))%2?"B":"A"),"번갈아 이은 한 줄",{w:longest(s.b)*29,rad:13}),s=>["A 대 B","10 대 "+s.b]),
    step("물 빼기","거꾸로 가는 반응도 있어요","PET의 에스터 결합은 물과 반응해 다시 끊어질 수 있어요. 양쪽으로 갈 수 있는 반응에서 생긴 물을 덜어 내면 어떻게 될까요?",
      s=>result(choose(s,"생긴 물",["그대로 두기","덜어 내기"]),s.choice===1?"이어지는 쪽으로 평형이 옮겨가 더 긴 사슬을 얻기 쉬워요.":"물이 남아 있으면 결합이 다시 끊어질 수도 있어요."),
      s=>strand("ABABABAB",s.choice===1?"이어지는 쪽에 유리해요":"끊어질 수도 있어요",{split:s.choice===1?0:4}),()=>["반응 방향","양쪽"]),
    step("구별하기","붙을 때 무엇이 나왔나요?","에틸렌이 이어질 때와 산과 알코올로 PET를 만들 때를 비교해 봐요.",
      s=>result(choose(s,"관찰",["물 한 분자가 나와요","이중 결합이 열려 붙어요"],"type")+choose(s,"반응",["첨가 중합","축합 중합"]),s.choice<0?"위의 단서를 읽어 보세요.":check(s.choice!==s.type,s.type?"에틸렌의 원자가 그대로 남아요.":"PET를 만드는 이 과정에서는 물이 나와요.")),
      s=>s.type?single(vinyl(0),"에틸렌"):waterScene({count:2}),()=>["단서","결합의 변화"])
  ],{bond:s=>{s.count=3-s.count;}},(s,k)=>{if(k==="type"){s.choice=-1;s.count=1;}});

  const patterns=["번갈아","무작위","블록","가지"], order=["ABABABABAB","ABBBAABAAB","AAAAABBBBB","AAAAA"];
  const mix=b=>"A".repeat(10-b)+"B".repeat(b);
  const score=b=>2*(10-b)+8*b;
  const patternView=i=>strand(order[i],patterns[i],i===3?{branch:true,h:200,w:400}:{});
  const co=lesson("copolymer","두 가지를 섞어 이어요","같은 구슬도 순서를 바꾸면 달라져요.","공중합체 ABS 블록 가지 배열",{ratio:4,pattern:0,compare:0,amount:5,target:3},[
    step("두 색 섞기","한 줄에 두 종류를 넣어요","두 색 구슬을 한 줄에 꿰듯 다른 단위체를 함께 이어 만든 고분자를 <b>공중합체</b>라고 해요. A는 2점, B는 8점으로 두고 평균을 내 봐요.",
      s=>result(slide(s,"열 칸 중 B","ratio",1,9), "한 칸 평균은 "+score(s.ratio)+" ÷ 10 = "+score(s.ratio)/10+"점이에요."),
      s=>strand(mix(s.ratio),"A "+(10-s.ratio)+"개 · B "+s.ratio+"개"),s=>["B 비율",10*s.ratio+"%"],
      "어떤 성질은 두 재료의 중간쯤에 와요. 점수는 비율을 설명하기 위한 예이고 실제 성질은 배열에도 달려요.",EX),
    step("네 가지 배열","이웃을 바꿔 무늬를 만들어요","한 칸씩 번갈아 놓거나 무작위로 놓아요. 같은 종류를 길게 이은 덩어리는 <b>블록</b>이에요. 옆으로도 사슬을 달 수 있어요.",
      s=>result(choose(s,"배열 만들기",patterns,"pattern"),["이웃한 두 칸의 색이 달라요.","우연히 같은 색이 연달아 나올 수도 있어요.","A 덩어리 끝에 B 덩어리를 이었어요.","A 줄기 옆에 B 사슬이 가지처럼 달렸어요."][s.pattern]),
      s=>patternView(s.pattern),s=>["모양",patterns[s.pattern]]),
    step("이웃 세기","비율이 같아도 이웃은 달라요","A와 B를 다섯 개씩 써요. 같은 종류끼리 모이기 쉬운 사슬이라면 긴 덩어리가 있을 때 각 부분의 성질이 더 잘 드러날 수 있어요.",
      s=>result(choose(s,"두 줄 비교",["번갈아","블록"],"compare"),"아홉 연결 중 같은 색끼리 만난 곳이 "+(s.compare?8:0)+"곳이에요."),
      s=>patternView(s.compare*2),()=>["A 대 B","5 대 5"]),
    step("ABS","단단한 바탕에 충격을 받아 줘요","조립 블록이나 가전제품 겉면에 쓰는 <b>ABS</b>에는 세 종류의 단위체가 쓰여요. 단단한 바탕에 고무처럼 부드러운 부분이 퍼져 충격을 흡수해요.",
      null,()=>({B:seq(5,i=>chain(["AAAAAAAA","AABBAAAA","AAAAABBA","ABBAAAAA","AAAAAAAA"][i],0,(i-2)*78,"row"+i)),L:[{id:"soft",x:0,y:0,z:240,dy:-35,text:"노란 부분이 충격을 받아요"}]}),()=>["단위체 종류","3가지"],"A와 B는 여기서 두 가지 성질을 띠는 부분을 나타내요. ABS는 아크릴로나이트릴, 부타디엔, 스타이렌에서 이름을 땄어요."),
    step("질량 더하기","더 무거운 칸을 넣으면 어때요?","에틸렌(A)과 프로필렌(B)을 합쳐 10몰 이어 봐요. 1몰에 각각 약 28 g과 42 g이고, 전부 사슬에 들어간다고 봐요.",
      s=>result(slide(s,"프로필렌","amount",1,9,1,"몰"),"28 × "+(10-s.amount)+" + 42 × "+s.amount+" = <b>약 "+(280+14*s.amount)+" g</b>이에요."),
      s=>barsView([28*(10-s.amount),42*s.amount],["A "+28*(10-s.amount)+" g","B "+42*s.amount+" g"],.5),s=>["합계","약 "+(280+14*s.amount)+" g"]),
    step("비율 찾기","목표 점수에 꼭 맞춰 봐요","처음의 예로 돌아가요. A는 2점, B는 8점이에요. 열 칸의 평균을 5.6점으로 맞춰 보세요.",
      s=>result(slide(s,"B 개수","target",1,9),"지금은 "+score(s.target)/10+"점이에요. "+(s.target===6?"B가 60%일 때 딱 맞아요.":s.target<6?"B를 늘려 봐요.":"B를 줄여 봐요.")),
      s=>strand(mix(s.target),"목표 평균 5.6점"),s=>["평균",score(s.target)/10+"점"],undefined,EX),
    step("스스로 줄 서기","붙어 있어도 따로 모여요","서로 잘 섞이지 않는 두 블록은 같은 종류끼리 모이려 해요. 두 블록이 한 줄로 묶여 있어 멀리 떨어지는 대신 작은 줄무늬를 만들기도 해요.",
      s=>result(choose(s,"사슬 정렬",["방향 섞기","끼리끼리 모으기"]),"각 줄에서 A와 B가 만나는 연결은 한 곳씩 남아요."),
      s=>({B:seq(5,i=>chain(i%2&&s.choice!==1?"BBBBBAAAAA":"AAAAABBBBB",0,(i-2)*75,"row"+i))}),()=>["블록 수","한 줄에 2개"])
  ]);

  const mass=s=>28*s.n, product=s=>28*s.feed*s.yieldPct/100;
  const needed=s=>s.goal/(28*.8);
  const scaleChain=s=>({...strand(repeat(10),"구슬 하나에 "+s.n/10+"칸",{w:260+s.n*.17,rad:12}),V:[[-310,0,100],[310,0,0]]});
  const cm=lesson("polymer-mass","사슬 무게 계산하기","한 분자에서 생산량까지 계산해 봐요.","몰 질량 수율 중합도 나노미터 분자량",{unit:0,n:1000,feed:5,yieldPct:80,rows:3,goal:112},[
    step("한 칸의 몫","한 칸의 무게를 곱해요","같은 구슬을 꿴 목걸이처럼 계산해요. 사슬 끝을 무시하면 <b>분자량</b>은 반복 단위의 상대 질량에 중합도 n을 곱한 값이에요.",
      s=>result(choose(s,"100칸짜리 사슬",[poly(0),poly(1)],"unit"),"한 칸이 약 "+(s.unit?42:28)+"이므로 분자량은 약 "+num((s.unit?42:28)*100)+"이에요."),
      s=>strand(repeat(10,s.unit?"B":"A"),"구슬 하나가 열 칸이에요"),()=>["중합도","100"]),
    step("천 칸이라면","사슬 1몰은 몇 g일까요?","폴리에틸렌 한 칸의 몰 질량은 약 28 g/mol이에요. n이 1,000일 때 값을 보고 그 두 배로도 바꿔 보세요.",
      s=>result(slide(s,"중합도 n","n",100,2000,100),"분자량은 28 × "+num(s.n)+" ≈ <b>"+num(mass(s))+"</b>이에요. 사슬 1몰은 약 "+num(mass(s))+" g이에요."),
      scaleChain,s=>["몰 질량","약 "+num(mass(s))+" g/mol"]),
    step("원료의 몰","같은 원료를 긴 줄로 나누면요?","에틸렌이 전부 이어진다고 봐요. 중합도를 높이면 같은 양의 원료로 만드는 사슬 수는 줄어요.",
      s=>result(slide(s,"에틸렌","feed",1,10,1,"몰")+slide(s,"중합도","n",100,2000,100),"사슬은 "+s.feed+" ÷ "+num(s.n)+"몰이에요. 전체 질량은 약 "+28*s.feed+" g으로 n과 무관해요."),
      s=>barsView([28*s.feed,28*s.feed],["원료","사슬 "+num1(1000*s.feed/s.n)+" mmol"],.65),s=>["얻는 질량","약 "+28*s.feed+" g"],
      "react에서처럼 몰 수에 몰 질량을 곱하면 질량이 나와요. 1몰은 1,000 mmol이에요."),
    step("수율","손에 남은 양을 계산해요","계산대로 얻을 수 있는 양에 비해 실제로 얻은 양의 비율을 <b>수율</b>이라고 해요. 앞에서 정한 에틸렌 양을 써요.",
      s=>result(slide(s,"수율","yieldPct",0,100,5,"%"),"약 "+28*s.feed+" g의 "+s.yieldPct+"%를 얻으면 "+num1(product(s))+" g이에요."),
      s=>barsView([28*s.feed,product(s)],["이론상","실제로 얻은 양"],.65),s=>["생산량",num1(product(s))+" g"]),
    step("길이 어림","끝까지 펼치면 얼마나 길까요?","폴리에틸렌을 지그재그로 쭉 펼쳤을 때 한 칸이 사슬 방향으로 약 0.25 nm를 차지해요. <b>나노미터</b>는 1 m의 10억분의 1이에요.",
      s=>result(slide(s,"중합도","n",100,2000,100),"0.25 × "+num(s.n)+" ≈ "+s.n/4+" nm예요. 구부러지면 두 끝은 더 가까워져요."),
      scaleChain,s=>["펼친 길이","약 "+s.n/4+" nm"]),
    step("끝 세기","한 줄을 나누면 끝이 늘어요","구슬 12개를 가지 없는 열린 사슬로 나눠요. 양쪽 끝에만 노란색을 칠했어요. 한 번 끊을 때마다 끝은 몇 개 늘까요?",
      s=>result(pickN("사슬 수","rows",[1,2,3,4,6],s.rows,"줄"),"끝은 2 × "+s.rows+" = "+2*s.rows+"개예요. 한 번 끊으면 두 개 늘어요."),
      s=>({B:seq(s.rows,i=>chain("B"+"A".repeat(12/s.rows-2)+"B",0,(i-(s.rows-1)/2)*70,"row"+i,{w:12/s.rows*49,rad:17}))}),s=>["끝",2*s.rows+"개"]),
    step("거꾸로 계산","목표량에서 원료를 구해요","수율 80%로 폴리에틸렌을 만들어요. 에틸렌 1몰에서 약 28 × 0.8 = 22.4 g을 얻는다면 목표량에 몇 몰이 필요할까요?",
      s=>result(slide(s,"목표 생산량","goal",56,280,56," g"),s.goal+" ÷ 22.4 ≈ <b>"+num1(needed(s))+"몰</b>이에요. 원료 질량은 약 "+num(s.goal/.8)+" g이에요."),
      s=>barsView([s.goal/.8,s.goal],["원료 "+num(s.goal/.8)+" g","목표 "+s.goal+" g"],.55),s=>["필요한 양","약 "+num1(needed(s))+"몰"])
  ]);
  return [mono,add,cond,co,cm];
})();
