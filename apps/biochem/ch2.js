"use strict";

// 분자 모형의 구슬과 사슬
SIZE.biochem2Bead=[80,80,80];
ART.biochem2Bead=(w,d,h,o)=>{
  if(o.column) return cyl(w/2,d/2,0,w/2,h,mat(o));
  const m=mat(o), r=Math.min(w,h)*.48;
  return '<g transform="translate('+P(w/2,d/2,h/2).join(" ")+')">'+
    '<circle r="'+r+'" style="fill:'+m[2]+'"/><circle class="n" cy="'+(-r*.1)+'" r="'+r*.88+'" style="fill:'+m[1]+'"/>'+
    '<ellipse class="n" cx="'+(-r*.28)+'" cy="'+(-r*.57)+'" rx="'+r*.33+'" ry="'+r*.15+'" style="fill:'+m[0]+'"/>'+
    word(o.text||"","S",0,0,-r*.06,Math.min(r*.85,3*r/(o.text?.length||1)),o.m==="sun"?"#342919":"white")+'</g>';
};
SIZE.biochem2Chain=[200,100,180];
ART.biochem2Chain=(w,d,h,o)=>{
  const n=o.count||16, mode=o.mode, m=mat(o);
  const path=seq(n,i=>{
    const t=i/(n-1), a=i*Math.PI*2/3.6, b=t*Math.PI*5;
    if(mode==="coil") return [w*(.5+.32*Math.cos(a)),d*(.5+.34*Math.sin(a)),h*(.12+.76*t)];
    if(mode==="sheet") return [w*(.1+.8*(i< n/2?2*t:2-2*t)),d*(i<n/2?.15:.85),h*(.5+.1*(i%2))];
    if(mode==="open") return [w*(.07+.86*t),d*(.5+.24*Math.cos(b)),h*(.5+.22*Math.sin(b))];
    if(mode==="knot") return [w*(.5+.38*Math.sin(2*b)),d*(.5+.35*Math.cos(b)),h*(.5+.32*Math.sin(1.4*b))];
    if(o.core&&i%4===1) return [w*(.5+.13*Math.cos(b)),d*(.5+.12*Math.sin(b)),h*(.5+.14*Math.sin(1.6*b))];
    return [w*(.5+.37*Math.cos(b)),d*(.5+.36*Math.sin(b)),h*(.5+.35*Math.sin(1.6*b))];
  });
  let svg="";
  for(let i=0;i<(o.bonds||0);i++) svg+=line([path[i],path[i+4]],MAT.bad[1],3,'stroke-dasharray="4 5"');
  path.forEach((q,i)=>{
    if(i) svg+=line([path[i-1],q],m[2],15)+line([path[i-1],q],m[1],10);
    svg+=disc(...q,9,o.core&&i%4===1?MAT.sun[1]:m[0]);
  });
  if(o.core) path.forEach((q,i)=>{if(i%4===1)svg+=disc(...q,11,MAT.sun[1]);});
  return svg;
};
SIZE.biochem2Plot=[440,60,245];
ART.biochem2Plot=(w,d,h,o)=>{
  const q=(t,v)=>[w*t,d/2,h*v], path=o.values.map((v,i)=>q(i/(o.values.length-1),v));
  let g=line([q(0,1),q(0,0),q(1,0)],MAT.navy[1],3);
  if(o.half) g+=line([q(0,.5),q(1,.5)],MAT.steel[2],2,'stroke-dasharray="6 4"')+word("50%","S",0,d/2,h*.5+18,18,MAT.navy[1]);
  if(o.alt) g+=line(o.alt.map((v,i)=>q(i/(o.alt.length-1),v)),MAT.steel[2],5);
  return g+line(path,MAT.acc[1],6)+disc(...path[o.idx],12,MAT.sun[1])+word(o.left,"S",0,d/2,-22,19,MAT.navy[1])+word(o.right,"S",w,d/2,-22,19,MAT.navy[1]);
};

const [AMINO,PEPTIDE,FOLDLEVELS,FOLDENERGY,MISFOLD]=(()=>{
  const bead=(id,x,text,m="acc",w=80,y=0)=>part("biochem2Bead",id,x,y,{text,m,w,d:w,h:w});
  const chain=(id,x,mode,m="teal",opt={})=>part("biochem2Chain",id,x,0,{mode,m,...opt});
  const join=(a,b)=>({p:[a,b].map(t=>[t.x+t.w/2,t.y+t.d/2,t.z+t.h/2]),tone:"solid thick"});
  const strand=(str,mark=-1)=>{
    const B=[...str].map((t,i)=>bead("aa"+i,(i-(str.length-1)/2)*Math.min(135,520/(str.length-1)),t,i===mark?"sun":t==="A"?"teal":"acc",Math.min(86,480/str.length)));
    return {B,W:B.slice(1).map((b,i)=>join(B[i],b)),L:[above(B[0],"N 끝"),under(B.at(-1),"C 끝")]};
  };
  const view=(b,t)=>({B:[b],L:[above(b,t)]});
  const paragraph=t=>"<p>"+t+"</p>";
  const choose=(s,label,opts,key="v")=>picks(label,key,opts,s[key]);
  const slider=(s,label,min,max,out,inc=1)=>range(label,"v",s.v,min,max,inc,out,String(min),String(max));
  const panel=(ui,t)=>ctl(ui)+paragraph(t);
  const stage=(n,h,b,c,scene,metric,r="",start=0)=>({n,h,b:paragraph(b),k:c?"직접 해보기":"개념",c,scene,metric,r,start});
  const lesson=(id,title,sub,key,legend,steps,acts={})=>{
    const enter=s=>Object.assign(s,{v:steps[s.step].start,a:id==="misfold-chaperone"&&s.step===2?0:-1,blue:0,gold:0});
    return {id,title,sub,key,legend,steps,acts,enter,init:()=>enter({step:0}),
      goals:[0,2,4,steps.length-1].map(i=>[steps[i].h,i]),
      hud:s=>[[steps[s.step].n,steps[s.step].metric(s),1]]};
  };
  const test=(s,label,opts,correct,why)=>panel(choose(s,label,opts,"a"),s.a<0?"보기를 눌러 확인해 보세요.":(s.a===correct?"맞아요! ":"다시 살펴봐요. ")+why);
  const result=(s,i)=>s.a<0?"steel":s.a===i?"green":"bad";
  const names="글리신 알라닌 발린 류신 이소류신 메티오닌 프롤린 페닐알라닌 트립토판 세린 트레오닌 시스테인 티로신 아스파라긴 글루타민 아스파트산 글루탐산 라이신 아르기닌 히스티딘".split(" ");
  const codes="GAVLIMPFWSTCYNQDEKRH", essential="HILKMFTWV";
  const groups=["비극성","극성 · 중성","산성","염기성"];
  const group=i=>i<9?0:i<15?1:i<17?2:3;
  const colors=["sun","teal","bad","acc"];
  const pair=(a,b,t,u)=>({B:[a,b],L:[above(a,t),under(b,u)],W:[join(a,b)]});
  const amino=lesson("amino-acid","아미노산 스무 가지","같은 뼈대에 어떤 곁가지를 붙일까요?","곁가지 소수성 친수성 필수 아미노산 전하",EX,[
    stage("뼈대","곁가지를 바꿔 붙여요","옷걸이에 옷을 갈아 걸듯 중심 탄소에 붙은 <b>곁가지</b>가 바뀌면 아미노산 이름도 달라져요. 나머지 세 자리를 살펴보세요.",
      s=>panel(choose(s,"곁가지",["H","CH₃","CH₂OH"]),["수소 하나면 글리신이에요.","탄소가 하나 더 붙은 알라닌이에요.","끝에 OH가 달린 세린이에요."][s.v]),
      s=>{const c=bead("c",0,"C","navy"), B=[bead("n",-158,"NH₃⁺"),bead("o",158,"COO⁻","bad"),bead("h",0,"H","steel",60,154),bead("side",0,["H","CH₃","CH₂OH"][s.v],"sun",105,-154)];
        return {B:[c,...B],L:[above(B[3],"곁가지"),under(B[0],"아미노기"),under(B[1],"카복실기")],W:B.map(b=>join(c,b))};},s=>names[[0,1,9][s.v]],"중성에 가까운 물속 모습이에요. 프롤린은 곁가지가 뼈대의 질소까지 이어져 고리를 이뤄요."),
    stage("물과 사이","물과 잘 어울리는 쪽은요?","기름방울처럼 물과 섞이기 어려우면 <b>소수성</b>, 물과 잘 어울리면 <b>친수성</b>이에요. 류신과 세린을 나눠 보세요.",
      s=>panel(choose(s,"류신 / 세린",["소수 / 친수","친수 / 소수","둘 다 친수"],"a"),s.a<0?"세린의 OH에 주목해요.":s.a===0?"맞아요. 세린은 물과 수소 결합을 해요.":"류신의 탄화수소 곁가지는 물과 잘 섞이지 않아요."),
      s=>{const B=[bead("l",-190,"L","sun"),bead("w",0,"H₂O","acc",100),bead("s",190,"S","teal")];return {B,L:[above(B[0],"류신"),under(B[2],"세린")],W:B.filter((_,i)=>i===0?s.a>0:i===2&&(s.a===0||s.a===2)).map(b=>join(b,B[1]))};},s=>s.a<0?"분류 전":s.a===0?"정답":"다시 도전"),
    stage("전하","어느 쪽이 양전하일까요?","pH 7에서 산성 곁가지는 보통 수소 이온을 내놓아 음전하를 띠어요. 염기성인 라이신은 수소 이온을 받아요.",
      s=>test(s,"글루탐산 / 라이신",["＋ / −","− / ＋","0 / 0"],1,"글루탐산은 −1, 라이신은 +1에 가까워요."),
      s=>pair(bead("e",-130,["?","＋","−","0"][s.a+1],result(s,1)),bead("k",130,["?","−","＋","0"][s.a+1],result(s,1)),"글루탐산","라이신"),()=>"pH 7","히스티딘도 염기성이지만 pH 7의 물에서는 곁가지 대부분이 중성이에요."),
    stage("크기","좁은 틈에 들어갈까요?","가방 속에 큰 공을 넣으면 옆 물건이 밀려나요. 곁가지도 커질수록 더 넓은 자리가 필요해요.",
      s=>panel(slider(s,"곁가지 크기",0,3,names[[0,1,2,8][s.v]]),["수소 하나라 빈틈이 넉넉해요.","메틸기 하나가 들어가요.","두 갈래로 갈라져 틈을 채워요.","고리 두 개가 이어져 이웃을 밀어냈어요."][s.v]),
      s=>{const w=[42,82,138,204][s.v], gap=Math.max(135,w/2+66);return {B:[bead("left",-gap,"","navy",120),bead("side",0,"GAVW"[s.v],"sun",w),bead("right",gap,"","navy",120)],V:[[-260,0,0],[260,0,200]]};},s=>"GAVW"[s.v],"구슬 크기는 상대적인 크기를 보여 주는 예시예요."),
    stage("한 글자","라이신의 기호를 찾아요","긴 이름을 줄이면 사슬을 한 줄에 적기 쉬워요. <b>한 글자 기호</b>가 영어 이름의 첫 글자와 다를 때도 있어요.",
      s=>test(s,"라이신은 어느 글자일까요?",["L","R","K"],2,"L은 류신, R은 아르기닌, K는 라이신이에요."),
      s=>{const B=[..."LRK"].map((t,i)=>bead("code"+i,180*(i-1),t,s.a===i?result(s,2):"navy"));return {B,L:s.a<0?[]:[above(B[s.a],["류신","아르기닌","라이신"][s.a])]};},s=>"LRK"[s.a]||"?"),
    stage("필수 재료","음식으로 얻을 것을 골라요","몸이 필요한 만큼 만들지 못해 음식에서 얻어야 하는 것을 <b>필수 아미노산</b>이라고 해요. 건강한 성인에게는 아홉 가지예요.",
      s=>test(s,"셋 중 필수인 것은요?",["알라닌","발린","세린"],1,"발린은 음식으로 얻고 알라닌과 세린은 몸에서 만들 수 있어요."),
      s=>view(bead("food",0,["?","A","V","S"][s.a+1],result(s,1),140),["필수 재료","몸에서 합성","음식에서 얻기","몸에서 합성"][s.a+1]),()=>"9가지"),
    stage("스무 가지","성질과 필수 여부를 견줘요","책장에 책을 꽂듯 표준 아미노산을 곁가지 성질에 따라 네 칸에 놓았어요. 같은 칸에서도 필수 여부가 다를까요?",
      s=>panel(slider(s,"아미노산",0,19,names[s.v]),codes[s.v]+" · "+groups[group(s.v)]+" 곁가지예요. "+(essential.includes(codes[s.v])?"성인에게 필수예요.":"보통 몸에서 만들 수 있어요.")),
      s=>{const B=groups.map((t,i)=>part("bar","group"+i,(i-1.5)*165,0,{m:colors[i],h:group(s.v)===i?128:24}));const b=bead("code",(group(s.v)-1.5)*165,codes[s.v],"navy");b.z=130;return {B:[...B,b],L:B.map((b,i)=>under(b,groups[i]))};},s=>codes[s.v],"대표 성질로 나눈 예예요. 경계에 있는 곁가지의 분류는 교과서마다 달라요.")
  ]);
  // 곁가지가 이온화하지 않는 짧은 사슬
  const charge=(ph,c=3,n=8)=>[1/(1+10**(ph-n)),-1/(1+10**(c-ph))];
  const net=ph=>charge(ph).reduce((a,b)=>a+b);
  const signed=x=>Math.abs(x)<.005?"약 0":(x>0?"+":"")+x.toFixed(2);
  const mass=n=>75*n+89-18*n;
  const peptide=lesson("peptide-bond","아미노산이 이어지면","물 한 분자의 질량까지 챙겨 사슬을 계산해요.","펩타이드 결합 질량 pH 등전점 전기영동",SIM,[
    stage("이어 붙이기","두 조각을 이어 봐요","단추를 채우듯 한쪽 카복실기와 다른 쪽 아미노기가 이어져요. <b>펩타이드 결합</b> 하나가 생기면 질량 계산에서 물 하나가 빠져요.",
      s=>panel(choose(s,"글리신과 알라닌",["따로 놓기","잇기"]),s.v?"CO와 NH가 이어져 G–A가 됐어요.":"카복실기의 OH와 아미노기의 H를 찾아보세요."),
      s=>{const a=bead("aa0",s.v?-70:-180,s.v?"G·CO":"G·COOH","acc",115),b=bead("aa1",s.v?70:180,s.v?"NH·A":"H₂N·A","teal",115);return {B:s.v?[a,b,bead("water",220,"H₂O","sun",80,-70)]:[a,b],W:s.v?[join(a,b)]:[],L:[above(a,"글리신"),under(b,"알라닌")]};},s=>"결합 "+s.v+"개","polymer 앱의 축합 중합처럼 물을 빼서 세어요. 세포에서는 운반체에 붙은 아미노산을 써요."),
    stage("읽는 방향","어디서 읽기 시작할까요?","한쪽에 아미노기가 남은 <b>N 끝</b>, 반대쪽에 카복실기가 남은 <b>C 끝</b>이 있어요. 보통 N 끝부터 적어요.",
      s=>test(s,"G–A–S에서 처음 읽는 글자",["S","A","G"],2,"N 끝의 G부터 A, S 순서로 읽어요."),s=>strand("GAS",s.a<0?-1:2-s.a),()=>"N → C"),
    stage("질량","연결한 자리만큼 물을 빼요","알라닌 한 개에 글리신을 더해 한 줄로 이어요. 보통 값을 반올림해 알라닌 89, 글리신 75, 물 18 Da로 계산해요.",
      s=>panel(slider(s,"글리신 수",1,6,s.v+"개"),"합은 "+(89+75*s.v)+" Da예요. 물을 빼면 <b>"+(89+75*s.v)+" − "+18*s.v+" = "+mass(s.v)+" Da</b>예요."),
      s=>strand("G".repeat(s.v)+"A"),s=>mass(s.v)+" Da","Da는 분자 질량 단위예요. 고리가 없는 한 줄에서 결합 수는 아미노산 수보다 하나 적어요."),
    stage("전하 합","pH를 올려 수소 이온을 떼요","GA의 양 끝이 수소 이온을 잃는 정도는 달라요. 두 끝의 평균 전하를 더하면 <b>순전하</b>를 얻어요.",
      s=>panel(slider(s,"pH",1,12,s.v,.5),"N 끝 "+signed(charge(s.v)[0])+", C 끝 "+signed(charge(s.v)[1])+"이에요. 합은 <b>"+signed(net(s.v))+"</b>이에요."),
      s=>{const [a,b]=charge(s.v);return pair(bead("aa0",-135,signed(a),"acc",120),bead("aa1",135,signed(b),"bad",120),"N 끝","C 끝");},s=>signed(net(s.v)),"수소 이온이 절반 떨어지는 pH를 pKa라고 해요. 여기서는 C 끝 3, N 끝 8로 잡았어요.",3),
    stage("등전점","평균 전하가 0인 곳을 찾아요","두 끝만 전하가 바뀌면 두 pKa의 중간이 <b>등전점</b>이에요. 다른 사슬로 바꿔 중간값을 구해 보세요.",
      s=>panel(choose(s,"두 끝의 pKa 예",["3과 8","3과 9","4와 9"]),"("+[3,3,4][s.v]+" + "+[8,9,9][s.v]+") ÷ 2 = <b>"+(5.5+.5*s.v)+"</b>예요."),
      s=>{const B=[[3,3,4][s.v],5.5+.5*s.v,[8,9,9][s.v]].map((v,i)=>bead("ph"+i,(v-6)*72,String(v),i===1?"sun":"navy"));return {B,L:[above(B[1],"등전점")],W:[join(B[0],B[2])]};},s=>"pH "+(5.5+s.v*.5),"전하가 바뀌는 곁가지가 있으면 순전하 0인 상태를 사이에 둔 두 pKa를 찾아요."),
    stage("전기 이동","전극을 켜면 어디로 갈까요?","등전점이 5.5인 GA를 pH 9에 놓았어요. 전기장에서는 반대 부호의 전극 쪽으로 끌려가요.",
      s=>test(s,"GA가 갈 곳을 예측해요",["음극","제자리","양극"],2,"등전점보다 pH가 높아 순전하가 음수예요."),
      s=>{const B=[bead("minus",-240,"−","navy"),bead("ga",s.a<0?0:(s.a-1)*148,"GA",result(s,2)),bead("plus",240,"+","bad")];return {B,L:[above(B[1],s.a<0?"출발":"내 예측")]};},()=>signed(net(9))),
    stage("순서 비교","질량이 같으면 같은 물질일까요?","구슬 수가 같아도 순서를 뒤집으면 양 끝의 주인이 바뀌어요. <b>서열</b>은 아미노산을 이은 순서예요.",
      s=>panel(choose(s,"N 끝부터 읽어요",["GA","AG"]),s.v?"알라닌이 N 끝이에요. GA와 질량은 같아도 다른 펩타이드예요.":"글리신이 N 끝이에요. 순서를 뒤집어 보세요."),
      s=>strand(s.v?"AG":"GA",0),()=>mass(1)+" Da")
  ]);

  const helix=(n,bonds=0)=>chain("coil",0,"coil","violet",{count:n,bonds,h:90+12*n,w:150});
  const levels=lesson("protein-levels","접힘의 네 단계","한 줄에서 시작해 여러 사슬을 조립해요.","1차 2차 3차 4차 구조 알파 나선 베타 병풍 수소 결합",SIM,[
    stage("1차 서열","구슬을 한 줄로 꿰어요","목걸이의 구슬 순서처럼 아미노산의 순서가 <b>1차 구조</b>예요. 가운데 한 자리만 바꿔 보세요.",
      s=>panel(choose(s,"세 번째 자리",["류신 L","세린 S"]),"소수성 류신과 친수성 세린 중 지금은 "+(s.v?"세린":"류신")+"이 들어 있어요."),s=>strand(s.v?"GASVK":"GALVK",2),s=>s.v?"GASVK":"GALVK"),
    stage("2차 칠하기","나선과 병풍을 칠해요","짧은 구간의 규칙적인 모양이 <b>2차 구조</b>예요. 용수철 같은 α 나선은 보라색, 나란히 놓인 β 병풍은 노란색으로 칠해요.",
      s=>panel(act("coilPaint",s.blue?"나선 지우기":"나선 칠하기")+act("sheetPaint",s.gold?"병풍 지우기":"병풍 칠하기"),s.blue&&s.gold?"두 모양 다 뼈대 사이의 수소 결합이 잡아 줘요.":"감긴 부분과 지그재그로 나란히 뻗은 부분을 구별해요."),
      s=>{const a=chain("coil",-155,"coil",s.blue?"violet":"steel",{w:130,count:12,h:245}),b=chain("sheet",135,"sheet",s.gold?"sun":"steel",{w:246,d:150});return {B:[a,b],L:[under(a,"α 나선"),above(b,"β 병풍")]};},s=>(s.blue+s.gold)+" / 2"),
    stage("3차 모양","한 사슬이 통째로 접혀요","긴 리본을 말면 멀던 두 자리가 이웃이 돼요. 한 사슬이 공간에서 이룬 전체 모양이 <b>3차 구조</b>예요.",
      s=>panel(choose(s,"사슬 하나",["펼치기","접기"]),s.v?"멀리 있던 노란 구슬들이 한 덩어리 안에 모였어요.":"노란 구슬 사이에 다른 구슬이 끼어 있어요."),
      s=>view(chain("unit",0,s.v?"fold":"open","teal",{w:s.v?230:480,core:1}),"사슬 한 줄"),s=>s.v?"접힘":"펼침"),
    stage("4차 조립","각자 접힌 사슬을 모아요","퍼즐 조각처럼 여러 사슬이 만나 한 단백질을 이룰 때 그 배치를 <b>4차 구조</b>라고 해요.",
      s=>panel(choose(s,"두 조각",["떼기","조립하기"]),s.v?"두 색이 맞닿아도 사슬 수는 두 개예요.":"한 사슬로 일하는 단백질에는 4차 구조가 없어요."),
      s=>{const x=s.v?76:200,a=chain("unit",-x,"fold"),b=chain("unit2",x,"fold","violet");return {B:[a,b],L:[above(a,"사슬 A"),under(b,"사슬 B")]};},s=>s.v?"한 복합체":"두 조각"),
    stage("수소 결합","네 칸 뒤와 짝을 지어요","이상적인 α 나선에서 1번의 C=O는 5번의 N–H와 <b>수소 결합</b>을 해요. 2번과 6번도 이어요.",
      s=>panel(slider(s,"아미노산 수",5,12,s.v+"개"),"붉은 점선을 세어 봐요. "+s.v+" − 4 = "+(s.v-4)+"쌍을 만들 수 있어요."),
      s=>view(helix(s.v,s.v-4),"네 칸 간격"),s=>s.v-4+"쌍","끝이 흐트러지거나 중간에 프롤린이 있으면 실제 개수는 줄 수 있어요.",6),
    stage("붙잡는 힘","어떤 곁가지가 만났나요?","곁가지끼리도 사슬을 붙들어요. 전하가 서로 끌어당기거나 황 원자 둘이 단단한 다리를 놓기도 해요.",
      s=>panel(choose(s,"가까운 두 자리",["K와 E","S와 S","C와 C"]),["라이신과 글루탐산이 반대 전하로 끌어당겨요.","세린의 OH끼리 방향이 맞으면 수소 결합을 해요.","시스테인 둘이 산화되면 황 사이에 공유 결합이 생겨요."][s.v]),
      s=>pair(bead("r1",-105,["＋","OH","S"][s.v]),bead("r2",105,["−","OH","S"][s.v],"sun"),["라이신","세린","시스테인"][s.v],["글루탐산","세린","시스테인"][s.v]),s=>["이온 인력","수소 결합","이황화 결합"][s.v]),
    stage("바퀴 수","몇 바퀴를 감을 수 있을까요?","α 나선은 한 바퀴에 아미노산이 약 <b>3.6개</b>씩 들어가요. 나선 구간의 길이를 3.6으로 나눠요.",
      s=>panel(slider(s,"아미노산 수",6,24,s.v+"개"),s.v+" ÷ 3.6 ≈ "+(s.v/3.6).toFixed(1)+"바퀴 분량이에요."),
      s=>view(helix(s.v),"α 나선"),s=>(s.v/3.6).toFixed(1)+"바퀴", "",18),
    stage("나선 예측","어느 줄이 더 잘 감길까요?","알라닌 A는 나선을 잘 이루는 편이에요. 프롤린 P는 뼈대가 꺾이기 쉽고 나선 안에서 수소를 내줄 N–H가 없어요.",
      s=>test(s,"다른 조건이 같다면?",["AAPPA","AAAAA"],1,"가운데 P가 연달아 있으면 나선이 끊기기 쉬워요."),
      s=>strand(s.a===0?"AAPPA":"AAAAA",s.a<0?-1:2),s=>s.a<0?"예측 전":s.a?"나선에 유리":"꺾이기 쉬움","짧은 서열만으로 구조를 단정할 수 없어요. 주변 서열과 물의 영향도 받아요.")
  ],{coilPaint:s=>{s.blue^=1;},sheetPaint:s=>{s.gold^=1;}});
  // 두 상태의 평형. ΔH와 ΔS는 좁은 온도 구간에서 상수로 가정해요.
  const dg=(T,H=-330)=>H+T;
  const folded=T=>1/(1+Math.exp(dg(T)/(.008314*T)));
  const energyText=g=>g<0?"접힌 쪽이 유리해요.":g>0?"풀린 쪽이 유리해요.":"두 쪽이 반반이에요.";
  const balance=(T,H=-330)=>{
    const B=chart([-H,T],{sp:220,w:100,unit:.72,tone:i=>i?"sun":"teal"});
    return {B,L:[above(B[0],"ΔH "+H),above(B[1],"−TΔS +"+T)],V:[[110,0,280]]};
  };
  const water=s=>{
    const b=chain("unit",0,s.v?"fold":"open","teal",{w:s.v?185:440,core:1});
    const B=seq(8,i=>{const a=i*Math.PI/4;return bead("wat"+i,s.v?260*Math.cos(a):(i%4-1.5)*100,"","acc",35,s.v?172*Math.sin(a):i<4?-75:75);});
    const W=s.step===1?B.map((drop,i)=>{
      const x=drop.x+drop.w/2,y=drop.y+drop.d/2,r=s.v?58:20,a=i*2.4;
      return {p:[[x,y,17],[x+r*Math.cos(a),y+r*Math.sin(a),17+r]],tone:"acc",arrow:1};
    }):[];
    return {B:[b,...B],W,L:[above(b,s.v?"접힌 사슬":"펼친 사슬",{dy:-70})]};
  };
  const temp=s=>slider(s,"절대온도",290,370,s.v+" K");
  const energy=lesson("fold-energy","접히는 건 에너지가 내려가는 일이에요","온도를 바꾸며 접힌 쪽과 풀린 쪽을 견줘요.","자유 에너지 ΔG ΔH 엔트로피 ΔS 온도 평형",SIM,[
    stage("물 피하기","노란 곁가지를 모아 봐요","물 위의 기름방울이 뭉치듯 물에 녹는 단백질의 <b>소수성 곁가지</b>는 안쪽에 모이는 경향이 있어요. 파란 구슬은 물이에요.",
      s=>panel(choose(s,"사슬",["펼치기","접기"]),s.v?"물이 닿는 소수성 표면이 줄어요.":"소수성 부분이 여기저기 물에 드러나요."),water,s=>s.v?"안쪽에 모임":"물에 노출","cell 앱에서 본 단백질 접기를 이번에는 물과 에너지로 설명해요."),
    stage("물의 자유","물과 사슬의 사정이 달라요","화살표는 물이 움직일 여유를 나타내요. 물 분자가 놓일 방법이 늘면 물의 <b>엔트로피</b>가 커져요.",
      s=>panel(choose(s,"소수성 표면 주변의 물",["접기 전","접은 뒤"]),s.v?"주변 물은 더 자유로워질 수 있지만 사슬은 가능한 모양이 줄어요.":"드러난 소수성 표면 근처에서 물의 배열이 제한돼요."),water,s=>s.v?"사슬 자유 감소":"물 배열 제한","물과 사슬의 변화를 합쳐야 전체 엔트로피 변화 ΔS를 알아요."),
    stage("ΔG 계산","두 항을 부호까지 더해요","접힌 상태에서 풀린 상태의 값을 빼요. <b>자유 에너지 변화</b> ΔG = ΔH − TΔS예요. ΔH는 열과 관련된 엔탈피 변화예요.",
      s=>panel(temp(s),"−330 − "+s.v+" × (−1) = <b>"+dg(s.v)+" kJ/mol</b>이에요. "+energyText(dg(s.v))),
      s=>balance(s.v),s=>dg(s.v)+" kJ/mol","예시로 ΔH는 −330 kJ/mol, ΔS는 −1 kJ/(mol·K)로 고정했어요. T는 켈빈으로 넣어요.",300),
    stage("작은 차이","큰 두 값이 서로 지워져요","300 K에서 −TΔS는 +300 kJ/mol이에요. ΔH를 바꿔 두 막대의 크기 차이를 살펴보세요.",
      s=>panel(slider(s,"ΔH",-350,-290,s.v+" kJ/mol",5),s.v+" + 300 = "+dg(300,s.v)+" kJ/mol이에요. "+energyText(dg(300,s.v))),
      s=>balance(300,s.v),s=>dg(300,s.v)+" kJ/mol","작은 단백질의 접힘 ΔG는 보통 수십 kJ/mol 크기예요. 보통 값도 단백질과 조건, 교과서마다 달라요.",-325),
    stage("열 올리기","어디서 유리한 쪽이 바뀌나요?","이 모형에서는 온도가 오르면 양수인 −TΔS가 커져요. ΔG가 0을 지나는 온도를 찾아보세요.",
      s=>panel(temp(s),"ΔG는 "+dg(s.v)+" kJ/mol이에요. "+energyText(dg(s.v))),
      s=>{const a=chain("unit",-155,"fold",s.v<=330?"teal":"steel"),b=chain("loose",145,"open",s.v>=330?"violet":"steel",{w:265});return {B:[a,b],L:[under(a,"접힘"),above(b,"풀림")]};},s=>s.v+" K","여기서는 접힘과 풀림이 되돌아갈 수 있다고 봐요. 실제로는 온도에 따라 ΔH와 ΔS도 변해요.",320),
    stage("비율 곡선","절반이 접힌 점을 읽어요","가로는 온도, 세로는 평형에서 접힌 비율이에요. 노란 점을 옮겨 50% 점선과 만나는 곳을 찾아요.",
      s=>panel(temp(s),"접힌 비율은 <b>"+pct(folded(s.v))+"</b>예요. "+(s.v===330?"두 상태의 자유 에너지가 같아요.":s.v<330?"절반보다 높아요.":"절반보다 낮아요.")),
      s=>view(part("biochem2Plot","plot",0,0,{values:seq(81,i=>folded(290+i)),idx:s.v-290,half:1,left:"290 K",right:"370 K"}),"접힌 비율"),s=>pct(folded(s.v)),"두 상태만 있을 때 접힌 비율은 1 ÷ (1 + exp(ΔG/RT))예요. R은 기체 상수예요.",330),
    stage("물속 조건","전하 사이의 힘도 바뀌어요","접힌 모양을 잡아 주는 양전하와 음전하 한 쌍을 보세요. 주변 이온이 끼거나 한쪽 전하가 사라지면 어떻게 될까요?",
      s=>panel(choose(s,"조건",["중성","염 증가","강한 산성"]),["반대 전하가 끌어당겨요.","주변 이온이 두 전하의 인력을 약하게 해요.","글루탐산 곁가지가 수소 이온을 받아 중성에 가까워져요."][s.v]),
      s=>{const a=bead("k",-155,"+"),b=bead("e",155,s.v===2?"0":"−","bad"),v=pair(a,b,"라이신","글루탐산");if(s.v)v.W=[];if(s.v===1)v.B.push(bead("ion1",-45,"−","violet",52),bead("ion2",45,"+","violet",52));return v;},s=>s.v?"인력 약화":"인력 유지","염은 같은 전하가 밀어내는 힘도 줄여요. 단백질 전체가 더 안정해질지는 구조에 달려요.")
  ]);

  const routes=[[.96,.75,.59,.64,.39,.26,.1],[.96,.6,.41,.38,.68,.32,.1]];
  const misfold=lesson("misfold-chaperone","잘못 접히면","풀린 사슬이 다시 접히거나 엉키는 길을 따라가요.","변성 응집 샤페론 열 쇼크 에너지 지형",EX,[
    stage("변성","모양을 흐트러뜨리는 조건","뜨개질이 풀리듯 단백질의 입체 구조가 흐트러지는 일을 <b>변성</b>이라고 해요. 원래 하던 일을 못 할 수 있어요.",
      s=>panel(choose(s,"환경",["원래","열","강한 산","알코올"]),["접힌 모양을 유지해요.","열운동이 커지면 약한 연결이 흔들려요.","전하가 바뀌면 이온 사이 연결이 풀릴 수 있어요.","주변 용매가 달라져 소수성 부분이 모이는 힘도 바뀌어요."][s.v]),
      s=>view(chain("unit",0,s.v?"open":"fold",["teal","bad","violet","sun"][s.v],{w:s.v?380:210}),s.v?"변성된 예":"원래 모양"),s=>["접힘","가열","산성","용매 변화"][s.v],"조건의 세기와 단백질에 따라 달라요. 변성만으로 펩타이드 결합이 끊어지는 건 아니에요."),
    stage("달걀흰자","식혀도 투명해지지 않아요","달걀흰자를 익히면 풀린 단백질끼리 엉켜 그물처럼 굳어요. 이 덩어리가 빛을 흩뜨려 하얗게 보여요.",
      s=>panel(choose(s,"흰자의 변화",["날것","익히기","다시 식히기"]),["물속에 단백질이 흩어져 있어요.","드러난 부분끼리 달라붙어요.","식혀도 얽힌 그물이 쉽게 풀리지 않아요."][s.v]),
      s=>{const B=seq(3,i=>chain("u"+i,(i-1)*(s.v?90:205),s.v?"knot":"fold",s.v?"white":"teal"));return {B,L:[above(B[1],["따로따로","엉긴 그물","식어도 그대로"][s.v])]};},s=>s.v?"응집":"분산"),
    stage("여러 길","골짜기를 따라 내려가요","산길처럼 접히는 길에도 골짜기와 고개가 있어요. 세로는 자유 에너지예요. 낮은 곳에 잠시 갇히면 다음 고개를 넘어야 해요.",
      s=>panel(choose(s,"접힘 경로",["작은 고개","깊은 웅덩이"],"a")+slider(s,"진행",0,6,s.v),s.v===6?"두 길이 같은 낮은 곳에 닿았어요.":routes[s.a][s.v+1]>routes[s.a][s.v]?"다음 구간은 오르막이에요.":"다음 구간은 내리막이에요."),
      s=>view(part("biochem2Plot","plot",0,0,{values:routes[s.a],alt:routes[1-s.a],idx:s.v,left:"출발",right:"접힘"}),"자유 에너지"),s=>s.v+" / 6"),
    stage("도우미","혼자 접힐 자리를 내줘요","옷이 서로 엉키지 않게 칸을 나누듯 <b>샤페론</b>이라는 도우미 단백질은 사슬끼리 달라붙는 일을 줄여요.",
      s=>panel(choose(s,"통 모양 샤페론",["다가가기","보호하기","놓아주기"]),["풀린 부분이 밖에 드러나 있어요.","통 안에서 다른 사슬과 떨어져 접힐 기회를 얻어요.","잘 접혀 나온 예예요. 한 번 더 도움이 필요할 수도 있어요."][s.v]),
      s=>{const b=chain("unit",(s.v-1)*216,s.v===2?"fold":"open","teal",{w:150,h:140});b.z=45;const B=seq(9,i=>{const a=(i+2)*Math.PI*2/11+Math.PI/4;return part("biochem2Bead","wall"+i,108*Math.cos(a),108*Math.sin(a),{w:56,d:56,h:135,m:"violet",column:1});});return {B:[...B,b],L:[above(b,["풀린 사슬","보호 중","접힌 사슬"][s.v])]};},s=>["밖","통 안","방출"][s.v],"일부 샤페론은 ATP를 쓰며 열리고 닫혀요. 사슬의 아미노산 순서는 그대로예요."),
    stage("엉킨 덩어리","쌓이면 세포가 힘들어져요","잘못 접힌 단백질이 서로 붙어 쌓이는 일을 <b>응집</b>이라고 해요. 일부 덩어리는 세포의 일을 방해하고 질병과 관련돼요.",
      null,()=>{const B=seq(4,i=>chain("u"+i,70*i-105,"knot",i%2?"bad":"violet"));return {B,L:[under(B[2],"응집체")]};},()=>"사슬끼리 결합","세포는 손상된 단백질을 분해하기도 해요. 응집체가 생겼다고 곧 병이 생기는 것은 아니에요."),
    stage("열 쇼크","더워지면 도움 요청이 늘어요","갑자기 더워지면 풀린 단백질이 늘 수 있어요. 세포가 샤페론 등을 더 만드는 반응을 <b>열 쇼크 반응</b>이라고 해요.",
      s=>panel(slider(s,"열 스트레스 예시",0,3,["평소","약함","중간","강함"][s.v]),"시간이 지난 뒤 보라색 도우미가 "+(s.v+1)+"개인 예예요. 실제 증가량은 세포마다 달라요."),
      s=>({B:[chain("unit",0,s.v?"open":"fold",s.v?"bad":"teal",{w:300}),...seq(s.v+1,i=>chain("help"+i,(i-s.v/2)*130,"fold","violet",{w:108,d:76,h:96})).map(b=>({...b,y:115}))]}),s=>"도우미 "+(s.v+1)+"개"),
    stage("장 되짚기","관찰과 개념을 짝지어요","구슬의 순서, 접힘의 유리함, 사슬끼리 엉키는 일은 각각 무엇으로 설명할까요?",
      s=>panel(choose(s,"관찰",["서열 변화","ΔG < 0","덩어리"])+GAP+choose(s,"어울리는 말",["응집","1차 변화","접힘 유리"],"a"),s.a<0?"관찰 하나와 알맞은 말 하나를 골라요.":s.a===(s.v+1)%3?"맞아요! 다른 관찰도 연결해 보세요.":["서열은 1차 구조예요.","접힐 때 자유 에너지가 낮아져요.","여러 사슬이 엉겨 붙었어요."][s.v]),
      s=>s.v===0?strand("GSV",s.a===1?1:-1):s.v===1?view(chain("unit",0,"fold",result(s,2)),"ΔG < 0"):{B:[chain("u0",-40,"knot","bad"),chain("u1",50,"knot",result(s,0))]},s=>s.a<0?"선택 전":s.a===(s.v+1)%3?"정답":"다시 도전")
  ]);
  return [amino,peptide,levels,energy,misfold];
})();
