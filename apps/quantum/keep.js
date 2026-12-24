/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

// 공통 도형과 단위
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const rad=a=>a*Math.PI/180, cosD=a=>Math.cos(rad(a));
const fix=(x,n=2)=>Number(x.toFixed(n)).toString(), percent=x=>fix(100*x,2)+"%";
const disk=(id,x,y,z,r,tone="acc",d=6)=>({id,x:x-r,y,z:z-r,w:2*r,d,h:2*r,tone,...WHEEL});
const tag=(id,x,y,z,text,dy=-38)=>({id,x,y,z,text,dy});
const trace=(p,tone="acc",arrow=0)=>({p,tone,over:1,arrow});
const speck=([x,y,z],tone)=>trace([[x,y,z],[x,y,z+1]],tone);
const wave=(x,y,z,w,cycles,amp,tone="sun",phase=0)=>trace(seq(161,i=>[x+w*i/160,y,z+amp*Math.sin(Math.PI*2*cycles*i/160+phase)]),tone);
const lessonStep=(n,h,b,scene,c,legend)=>({n,h,b:"<p>"+b+"</p>",scene,c,legend,k:c?"직접 해보기":"원리"});
const resetTo=defaults=>S=>Object.assign(S,defaults(S.step));
// 처음 보이는 표본만 같은 난수열로 재현하고, 추가 측정은 새로 뽑아요.
function previewRandom(){
  let seed=731;
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const slider=(label,key,val,min,max,step,unit)=>range(label,key,val,min,max,step,fix(val)+unit,min+unit,max+unit);
const gauge=(id,x,v,tone)=>({id,x:x-36,y:-28,z:0,w:72,d:56,h:2+v*180,tone,grow:1});

const L1=(()=>{
  const defaults=i=>({nm:[650,500,500,650,400][i],count:i===0?1:4,work:2.5});
  const energy=S=>1240/S.nm, excess=S=>energy(S)-S.work;
  const color=n=>n<450?"보라":n<490?"파랑":n<565?"초록":n<590?"노랑":n<625?"주황":"빨강";
  function plate(S){
    const B=[{id:"metal",x:-205,y:-65,z:0,w:410,d:130,h:38,tone:"dark",face:"금속판"}],W=[];
    for(let i=0;i<S.count;i++){
      const x=(i-(S.count-1)/2)*48, out=excess(S)>0;
      // 투영한 두 화살표가 광자 간격의 절반만큼 엇갈려요.
      B.push(disk("p"+i,x,-15,200,10,"sun"),disk("e"+i,x,9,48+(out?45+75*excess(S):0),9));
      W.push(trace([[x,-12,184],[x,-12,42]],"sun",1));
      if(out) W.push(trace([[x,12,44],[x,12,78+75*excess(S)]],"acc",1));
    }
    return {B,W,L:[tag("light",0,-12,246,color(S.nm)+"빛")],V:[[-205,-65,250],[205,65,0]]};
  }
  const tune=S=>slider("파장","nm",S.nm,400,700,5," nm");
  return {id:"photo",title:"빛은 알갱이이기도 해요",sub:"금속판에 빛을 비춰 전자가 튀어나오는 조건을 찾아봐요.",
    legend:"노랑은 광자예요. 문턱을 넘으면 모두 방출시키는 예시예요.",
    init:()=>({step:0,...defaults(0)}),enter:resetTo(defaults),acts:{},
    goals:[["광자 한 개의 에너지",1],["금속마다 다른 문턱",2],["세기와 전자 수의 관계",4]],
    hud:S=>[["광자 한 개",fix(energy(S))+" eV"],["방출",excess(S)>0?S.count+"개":"0개",1],["최대 운동 에너지",excess(S)>0?fix(excess(S))+" eV":"—"]],
    steps:[
      lessonStep("광전 효과","빨간빛을 비췄는데 조용해요","빛을 받으면 금속에서 전자가 튀어나올 수 있어요. 이를 <b>광전 효과</b>라고 해요. 이 금속에서는 빨간빛 한 알이 전자를 꺼내기에 에너지가 모자라요.",plate),
      lessonStep("빛 한 알","파장이 짧을수록 더 많이 담아요","빛 한 알을 <b>광자</b>라고 해요. 에너지는 E = hf예요. h는 플랑크 상수, f는 초당 진동수예요. 파장이 짧으면 f가 커져요.",plate,
        S=>ctl(tune(S))+"<p>1240 ÷ "+S.nm+" ≈ <b>"+fix(energy(S))+" eV</b>예요. eV는 에너지 단위예요.</p>"),
      lessonStep("일함수","전자 하나를 꺼내는 데 얼마가 들까요?","필요한 최소 에너지가 <b>일함수</b>예요. 광자 에너지가 이보다 크면 남은 만큼이 전자의 최대 운동 에너지가 돼요. 모자라면 전자는 나오지 않아요.",plate,
        S=>ctl(slider("일함수","work",S.work,2,3,.1," eV"))+"<p>2.48 − "+fix(S.work)+" = "+fix(excess(S))+" eV예요."+(excess(S)>0?"":" 모자라서 안 나와요.")+"</p>"),
      lessonStep("세기","빨간빛을 더 밝게 하면 될까요?","같은 시간에 오는 광자를 늘려 보세요. 전자 하나가 광자 하나를 흡수할 때는 광자가 여럿 와도 한 알의 에너지는 그대로예요.",plate,
        S=>ctl(slider("광자 수","count",S.count,1,9,1,"개"))+"<p>일함수 2.5 eV를 넘지 못해요.</p>"),
      lessonStep("비교","이번에는 보라색으로 바꿔 봐요","일함수는 2.5 eV예요. 496 nm보다 짧은 빛에서 세기를 올리면 전자 수만 늘고 최대 운동 에너지는 그대로예요.",plate,
        S=>ctl(picks("파장","nmIndex",["400 nm","650 nm"],S.nm===400?0:1)+slider("광자 수","count",S.count,1,9,1,"개")))
    ],changed:(S,k)=>{if(k==="nmIndex") S.nm=[400,650][S.nmIndex];}};
})();

const L2=(()=>{
  // 먼 스크린. 틈 너비 20 nm, 중심 간격 100 nm, 거리 1 m, x는 mm.
  const defaults=i=>({v:i===4?1:2,which:i===3?1:0,dots:[]});
  const lambda=S=>6.62607015e-34/(9.1093837e-31*S.v*1e6)*1e9;
  function weight(S,x){
    const u=Math.PI*100*x/1000/lambda(S), a=u/5;
    return (a?Math.sin(a)/a:1)**2*(S.which?1:Math.cos(u)**2);
  }
  function send(S,n,random=Math.random){
    for(let i=0;i<n&&S.dots.length<1600;i++){
      let x;
      do{x=32*random()-16;}while(random()>=weight(S,x));
      S.dots.push([14*x,1,12+135*random()]);
    }
    return S.dots.length<1600;
  }
  function screen(S){
    const B=[{id:"screen",x:-235,y:-10,z:0,w:470,d:10,h:160}];
    const W=S.dots.map(p=>speck(p,"acc"));
    if(S.step>1) W.push(trace(seq(321,i=>[14*(i/10-16),0,168+100*weight(S,i/10-16)]),"sun"));
    if(!S.step){
      [[-150,84],[-34,68],[66,84]].forEach(([x,w],i)=>B.push({id:"mask"+i,x,y:124,z:0,w,d:8,h:104,tone:"dark"}));
      B.push(disk("source",0,250,82,13),disk("hit",0,1,82,8,"sun"));
      for(const x of [-50,50]) W.push(trace([[0,250,82],[x,128,82],[0,1,82]],""));
    }
    return {B,W,V:[[-235,0,270],[235,0,0]]};
  }
  const clear=S=>{S.dots=[];};
  function preview(S){
    clear(S);
    if(S.step>=2) send(S,400,previewRandom());
  }
  const batch=S=>S.dots.length===1600?act("clear","화면 지우기"):act("many","400개씩 더 보내기");
  return {id:"slits",title:"전자의 물결",sub:"한 번에 전자 하나만 날아가도 간섭이 생기는지 살펴봐요.",
    legend:"예시 장치의 먼 화면이에요. 노란 선은 상대 확률 밀도예요.",
    init:()=>({step:0,...defaults(0)}),enter:S=>{resetTo(defaults)(S);preview(S);},changed:preview,
    acts:{one:S=>send(S,1),many:S=>send(S,400),stream:S=>send(S,8),clear},
    goals:[["한 번에 점 하나",1],["두 경로의 간섭",2],["경로 기록의 효과",3],["속도와 드브로이 파장",4]],
    hud:S=>[["검출",(S.step?S.dots.length:1)+"개",1],["경로 기록",S.which?"있음":"없음"],["파장",fix(lambda(S),3)+" nm"]],
    steps:[
      lessonStep("두 틈","전자 한 개를 두 틈 쪽으로 쏴요","가운데 판에 가느다란 틈 두 개를 냈어요. 뒤쪽 화면에 전자가 닿으면 딱 한 곳이 빛나요. 점선은 같은 곳에 닿을 수 있는 두 경로예요.",screen,null,"장치의 크기와 거리는 설명을 위해 바꿨어요."),
      lessonStep("점 하나","다음 점은 어디에 찍힐까요?","한 개씩 보내다가 연속으로 보내 보세요. 앞 전자가 화면에 닿은 뒤에 다음 전자를 보내도 점이 몰리는 자리가 생겨요.",screen,
        S=>ctl(S.dots.length<1600?act("one","한 개 보내기")+playBtn("stream","연속으로 보내기",90,1):act("clear","지우기")),"점 하나가 전자 한 개예요. 최대 1,600개까지 쌓여요."),
      lessonStep("간섭","빈 줄이 생기는 곳을 찾아봐요","두 틈에서 온 물결이 마주쳐 서로 키우거나 지워요. 이게 <b>간섭</b>이에요. 한 틈의 분포에 cos²(π × 경로 차 ÷ 파장)을 곱한 뒤 확률 합을 1로 맞춰요.",screen,S=>ctl(batch(S))),
      lessonStep("경로 기록","어느 틈인지 기록하면 달라져요","두 경로를 완전히 구별할 수 있게 기록하면 각 틈의 확률을 더해요. 사람이 기록을 읽지 않아도 간섭 줄무늬가 사라져요.",screen,
        S=>ctl(picks("경로 기록","which",["끄기","켜기"],S.which)+"<br>"+batch(S))),
      lessonStep("파장","빠른 전자일수록 줄이 촘촘해요","전자의 물결 길이를 <b>드브로이 파장</b>이라고 해요. 느린 전자는 λ = h ÷ (질량 × 속력)이에요. 속력을 두 배로 올려 보세요.",screen,
        S=>ctl(slider("속력","v",S.v,1,3,.25," × 10⁶ m/s")+batch(S))+"<p>밝은 줄 간격은 약 "+fix(10*lambda(S))+" mm예요.</p>","틈 간격 100 nm, 화면까지 1 m인 예시예요.")
    ]};
})();
const L3=(()=>{
  const defaults=i=>({level:i<2?0:2,spin:0,cloud:[]});
  const E=n=>-13.6/n**2, gap=S=>E(S.level+1)-E(2), nm=S=>Math.round(1239.84/gap(S));
  const colors=["빨강","청록","보라"];
  function levels(S){
    const n=S.level+1, light=S.step===2, z=k=>20+22*(13.6+E(k));
    // 같은 에너지의 양 끝은 화면에서도 수평이에요. 가까운 준위는 끝을 엇갈려요.
    const end=k=>-28+24*k, at=(x,k)=>[x,-x,z(k)];
    const W=seq(5,i=>({p:[at(-90,i+1),at(end(i+1),i+1)],tone:i+1===n?"sun":"solid"}));
    const k=light?2:n, x=end(k);
    const B=[disk("electron",x,-x-3,z(k),8)];
    if(light) W.push(trace([at(-30,n),at(-30,2)],"acc",1),wave(52,-52,z(2),185,1968/nm(S),18));
    return {B,W,L:[tag("pick",-126,126,z(n),"n = "+n,light?-12:0),
      ...(light?[tag("to",-126,126,z(2),"n = 2",24),tag("color",148,-52,z(2)-48,colors[n-3],52)]:[])],
      V:[at(-150,5),at(150,1)]};
  }
  function cloud(S){
    return {B:[disk("nucleus",0,0,150,14,"sun")],W:S.cloud.map(p=>speck(p,"acc")),V:[[-160,0,320],[160,0,-20]]};
  }
  // 1s 반지름 분포 r² exp(−2r/a₀) = Gamma(3,a₀/2)
  function locate(S,random=Math.random){
    for(let i=0;i<250;i++){
      const r=-25*Math.log(1-random())-25*Math.log(1-random())-25*Math.log(1-random());
      const u=2*random()-1,a=2*Math.PI*random(),s=r*Math.sqrt(1-u*u);
      S.cloud.push([s*Math.cos(a),s*Math.sin(a),150+r*u]);
    }
    S.cloud=S.cloud.slice(-1000);
  }
  return {id:"atom",title:"원자 속 계단",sub:"수소가 내는 빛에서 전자의 에너지 차이를 읽어 봐요.",
    legend:"가로선 높이는 에너지예요. 노란 선은 선택한 준위예요.",
    init:()=>({step:0,...defaults(0)}),enter:S=>{
      resetTo(defaults)(S);
      if(S.step===3) locate(S,previewRandom());
    },acts:{locate:S=>locate(S),clear:S=>{S.cloud=[];}},
    goals:[["허용된 에너지",1],["빛의 색을 정하는 차이",2],["전자구름의 뜻",3],["파울리 배타 원리",4]],
    hud:S=>S.step===4?[["같은 공간 상태",S.spin?"같은 스핀 불가":"두 전자 가능",1]]:S.step===3?[["표시한 위치",S.cloud.length+"개"],["상태","수소 1s"]]:S.step===2?[["에너지 차",fix(gap(S),3)+" eV"],["빛",nm(S)+" nm · "+colors[S.level-2],1]]:[["준위",S.level+1],["에너지",fix(E(S.level+1),3)+" eV",1]],
    steps:[
      lessonStep("바닥","전자 에너지에는 층이 있어요","수소에 묶인 전자의 에너지를 재면 정해진 값만 나와요. 이 값을 <b>에너지 준위</b>라고 해요. 멀리 떨어져 멈춘 전자를 0으로 잡아서 묶여 있을 때는 음수예요.",levels),
      lessonStep("준위","위로 갈수록 간격이 좁아져요","수소의 n번째 에너지는 약 <b>−13.6 ÷ n² eV</b>예요. 1층에서 2층으로 갈 때와 2층에서 3층으로 갈 때 필요한 에너지를 비교해 봐요.",levels,
        S=>ctl(picks("층 번호 n","level",["1","2","3","4","5"],S.level))),
      lessonStep("빛의 색","2층으로 내려오면 무슨 색일까요?","출발층과 2층의 에너지 차를 광자 하나가 가져가요. 차이가 클수록 파장이 짧아져요.",levels,
        S=>ctl(picks("출발층","levelPick",["3","4","5"],S.level-2))+"<p>1239.84 ÷ "+fix(gap(S),4)+" ≈ <b>"+nm(S)+" nm</b></p><div style='height:8px;border-radius:4px;background:"+["#ea3434","#00b7c9","#8454ee"][S.level-2]+"'></div>","노란 선은 출발층, 물결은 방출된 빛이에요."),
      lessonStep("전자구름","전자가 도는 길을 그릴 수 있을까요?","같은 바닥 상태를 다시 준비해 위치를 한 번씩 재요. 점이 빽빽한 곳일수록 같은 부피에서 발견할 확률이 커요. 이 <b>전자구름</b>은 행성처럼 도는 궤적을 보여 주지 않아요.",cloud,
        S=>ctl(S.cloud.length<1000?act("locate","위치 250번 재기"):act("clear","지우기")),"노랑은 핵, 점은 수소 1s 위치 표본을 투영한 거예요."),
      lessonStep("배타 원리","한 자리에 둘이 들어가려면요?","전자가 여럿인 원자로 가 봐요. 두 전자가 모든 양자 상태를 똑같이 가질 수 없다는 게 <b>파울리 배타 원리</b>예요. 같은 공간 상태라면 스핀 방향이 서로 달라야 해요.",
        S=>({B:[{id:"seat",x:-160,y:-60,z:0,w:320,d:120,h:42,face:"같은 공간 상태",tone:"dark"},...[-75,75].map((x,i)=>disk("s"+i,x,0,i&&S.spin?185:94,43,i&&S.spin?"ghost":"acc"))],
          W:[-75,75].map((x,i)=>{const z=i&&S.spin?185:94,d=i&&!S.spin?-28:28;return trace([[x,8,z-d],[x,8,z+d]],"solid",1);})}),
        S=>ctl(picks("두 번째 전자의 스핀","spin",["반대","같게"],S.spin)),"화살표는 한 축에서 잰 스핀의 두 값이에요.")
    ],changed:(S,k)=>{if(k==="levelPick") S.level=S.levelPick+2;}};
})();

const L4=(()=>{
  const defaults=i=>({mode:0,width:i===3?.5:.3,phase:0});
  // 전자, E = 1 eV, V = 3 eV, 양쪽의 퍼텐셜은 0
  const k=Math.sqrt(2*9.1093837e-31*1.602176634e-19)/1.054571817e-34*1e-9;
  const decay=Math.SQRT2*k;
  const transmission=S=>1/(1+9*Math.sinh(decay*S.width)**2/8);
  function box(S){
    const B=[-220,200].map((x,i)=>({id:"wall"+i,x,y:-25,z:0,w:20,d:50,h:200,tone:"dark"}));
    const n=S.mode+1;
    return {B,W:[trace([[-200,0,100],[200,0,100]],"mute"),wave(-200,0,100,400,n/2,82*Math.cos(S.phase),"acc"),
      ...seq(n+1,i=>speck([-200+400*i/n,0,100],"sun thick"))]};
  }
  function barrier(S){
    // 출구에서 위상이 0인 순간의 실수부. 경계에서 값과 기울기를 이어 줘요.
    const w=100*S.width,a=40*Math.sqrt(transmission(S)),u=decay*S.width;
    const line=(x0,x1,f,tone)=>trace(seq(161,i=>{
      const x=x0+(x1-x0)*i/160;
      return [x,0,95+a*f(x)];
    }),tone);
    return {B:[{id:"wall1",x:-w/2,y:-32,z:0,w,d:32,h:210,tone:"dark"}],
      W:[trace([[-245,0,95],[245,0,95]],"mute"),
        line(-245,-w/2,x=>{
          const p=k*(x+w/2)/100;
          return Math.cosh(u)*Math.cos(p)-Math.SQRT2*Math.sinh(u)*Math.sin(p);
        },"acc"),
        line(-w/2,w/2,x=>Math.cosh(decay*(w/2-x)/100),"sun"),
        line(w/2,245,x=>Math.cos(k*(x-w/2)/100),"sun")],
      L:[tag("wall",16,-16,210,"3 eV",-50),tag("out",175,0,160,"통과")],V:[[-245,0,210],[245,0,0]]};
  }
  function tip(S){
    const h=120*S.width;
    return {B:[prism("tip",[[-60,235],[60,235],[0,40+h]],{y:-15,t:30,tone:"dark"}),
      ...seq(7,i=>disk("atom"+i,40*(i-3),-15,20,20,"acc",30))],
      W:[trace([[0,0,40],[0,0,40+h]],"sun thick")],L:[tag("tip",0,0,240,"탐침")]};
  }
  const width=S=>ctl(slider(S.step===3?"틈":"벽 두께","width",S.width,.1,.9,.05," nm"));
  return {id:"tunnel",title:"벽을 뚫는 전자",sub:"벽에서 물결이 어떻게 달라지는지 살펴봐요.",
    legend:"전자 1 eV, 벽 3 eV예요. 왼쪽은 입사파와 반사파의 합이고 실수부만 그렸어요.",
    init:()=>({step:0,...defaults(0)}),enter:resetTo(defaults),acts:{pulse:(S,dt)=>{S.phase+=dt*3;}},
    goals:[["상자에 맞는 물결",0],["두께에 따른 통과 확률",2],["현미경과 태양 속 터널링",4]],
    hud:S=>S.step===0?[["반파장",S.mode+1+"개"],["바닥 에너지의",(S.mode+1)**2+"배",1]]:S.step===4?[["장벽","전기적 반발"],["결과","핵융합 가능"]]:[["두께",fix(S.width)+" nm"],["통과 확률",fix(transmission(S)*100,5)+"%",1]],
    steps:[
      lessonStep("상자","양 끝에서 늘 0인 물결을 맞춰요","무한히 높은 두 벽 사이에 반파장이 n개 들어가요. 에너지는 n²에 비례해요. 재생해도 노란 점에서는 전자를 발견할 확률 밀도가 0이에요.",box,
        S=>ctl(picks("반파장 수","mode",["1","2","3","4"],S.mode)+"<br>"+playBtn("pulse","물결 보기",16)),"파동함수의 실수 부분이에요. 재생 속도는 예시예요."),
      lessonStep("유한한 벽","낮은 에너지로도 건너가요","벽을 유한한 높이로 낮추면 전자의 물결이 벽 속에서 급격히 줄어들면서 반대편까지 이어질 수 있어요. 건너편에서 검출될 확률이 남는 현상이 <b>터널링</b>이에요.",barrier),
      lessonStep("두께","벽을 두 배로 두껍게 해 봐요","들어오는 전자의 에너지는 그대로예요. 두께를 0.3 nm에서 0.6 nm로 바꿔 보세요. 통과 확률은 절반보다 훨씬 작아져요.",barrier,
        S=>width(S)+"<p>100만 개 중 평균 약 "+Math.round(1e6*transmission(S)).toLocaleString("ko-KR")+"개가 건너가요.</p>"),
      lessonStep("현미경","표면을 따라 바늘을 움직여요","<b>주사 터널 현미경</b>은 뾰족한 바늘과 표면 사이에 전압을 걸어요. 틈에 민감한 터널 전류를 일정하게 유지하며 바늘 높이를 기록하면 원자 크기의 구조가 보여요.",tip,width,"진공 틈을 같은 직사각형 벽으로 본 예시예요."),
      lessonStep("태양","태양 속 양성자도 벽을 만나요","양성자 둘은 같은 전하라 서로 밀어내요. 태양 중심에서도 대부분 이 장벽을 넘기엔 에너지가 작아요. 터널링으로 아주 가까워지면 드물게 핵융합이 일어날 수 있어요.",
        ()=>{
          const B=[-195,180].map((x,i)=>disk("proton"+i,x,0,50,29,"sun"));
          const W=B.flatMap(({x,w})=>{
            const c=x+w/2;
            return [trace([[c-14,6,50],[c+14,6,50]],"solid"),trace([[c,6,36],[c,6,64]],"solid")];
          });
          W.push(trace(seq(101,i=>[i*3-150,0,2400/(10+Math.abs(i*3-110))]),"bad"),trace([[-155,0,50],[135,0,50]],"acc",1));
          return {B,W,L:[tag("repel",-40,0,245,"전기적 반발")]};
        },null,"두 양성자 사이의 반발 장벽을 단순하게 그렸어요.")
    ]};
})();
const L5=(()=>{
  const defaults=i=>({angle:i===0?90:45,axis:1,up:0,total:0,last:0,dx:1});
  const pass=S=>cosD(S.angle)**2*(S.step?cosD(90-S.angle)**2:1);
  function filters(S){
    const B=[],W=[];
    const angles=S.step?[0,S.angle,90]:[0,S.angle];
    angles.forEach((a,i)=>{
      const y=-185+i*(S.step?165:330);
      B.push(disk("lens"+(i===angles.length-1?2:i),0,y,100,78,i===1&&S.step?"sun":"",12));
      B.push({...rod("axis"+(i===angles.length-1?2:i),[0,35],[0,165],{y:y+13,t:5,width:9,tone:"dark"}),rot:-rad(a)});
      B.push({id:"base"+i,x:-45,y:y-10,z:0,w:90,d:32,h:21,tone:"dark"});
    });
    const t=pass(S);
    if(t>1e-12) B.push(disk("spot",0,245,100,55*Math.sqrt(t),"sun"));
    W.push(trace([[0,-165,100],[0,S.step?-22:145,100]],"sun"));
    if(S.step&&S.angle<90) W.push(trace([[0,0,100],[0,145,100]],"sun"));
    return {B,W,V:[[0,250,0],[-90,-185,200]]};
  }
  const angle=S=>ctl(slider(S.step?"가운데 축":"두 번째 축","angle",S.angle,0,90,1,"°"));
  const spin=S=>{
    const B=[disk("magnet",-125,0,105,78,"",12),{...rod("axis",[ -125,40],[-125,170],{y:14,t:6,width:10,tone:"dark"}),rot:-S.axis*Math.PI/2}];
    for(const j of [-1,1]) B.push(disk("det"+j,135,0,110+j*65,40,S.last===j?"sun":"ghost"));
    return {B,W:[-1,1].map(j=>trace([[-40,0,105],[85,0,110+j*65]],S.last===j?"acc":"mute",1)),L:[tag("pos",135,0,215,"+"),tag("neg",135,0,5,"−",35)]};
  };
  function measure(S,n){
    for(let i=0;i<n;i++){
      S.last=!S.axis||Math.random()<.5?1:-1;
      S.total++; if(S.last>0) S.up++;
    }
  }
  function widths(S){
    const W=[S.dx,.5/S.dx].map((v,i)=>trace(seq(121,j=>{const x=(j-60)/15;return [x*50,0,180-i*180+90*Math.exp(-.5*(x/v)**2)];}),i?"sun":"acc"));
    return {B:[0,1].map(i=>({id:"line"+i,x:-205,y:-5,z:170-i*180,w:410,d:10,h:8,tone:"dark"})),W};
  }
  function cat(){
    const B=[disk("atom",0,0,318,22,"sun")],W=[],L=[tag("atomName",0,0,343,"원자")];
    for(const [i,x] of [-118,118].entries()){
      const outline=[[-50,94],[-48,150],[-23,131],[23,131],[48,150],[50,94],[34,70],[-34,70]];
      B.push(prism("cat"+i,outline.map(([u,z])=>[x+u,z]),{y:-12,t:24,tone:i?"":"sun"}),
        {id:"case"+i,x:x-75,y:-41,z:0,w:150,d:82,h:70,face:i?"죽음":"생존",tone:i?"dark":"acc"},
        {id:"rim"+i,x:x-79,y:31,z:70,w:158,d:14,h:10,tone:"dark"});
      for(const side of [-1,1]){
        const u=x+side*21;
        if(i) W.push(trace([[u-6,12,113],[u+6,12,101]],"solid"),trace([[u-6,12,101],[u+6,12,113]],"solid"));
        else B.push(disk("eye"+side,u,12,107,5,"dark",2));
        W.push(trace([[x+side*32,12,95],[x+side*61,12,100]],"solid"),
          trace([[x+side*32,12,90],[x+side*61,12,85]],"solid"));
      }
      W.push(trace([[x-5,12,96],[x,12,91],[x+5,12,96]],"solid"),
        trace([[x*.18,0,297],[x,0,244]],"solid",1));
      L.push(tag("branch"+i,x,0,205,i?"붕괴":"미붕괴",0));
    }
    return {B,W,L};
  }
  return {id:"measure",title:"재는 방향이 확률을 바꿔요",sub:"어느 방향으로 재는지에 따라 확률이 어떻게 달라질까요?",
    legend:"첫 판을 지난 빛이 100%예요. 노란 점의 넓이가 통과율이에요.",
    init:()=>({step:0,...defaults(0)}),enter:resetTo(defaults),changed:S=>{S.up=S.total=S.last=0;},
    acts:{once:S=>measure(S,1),many:S=>measure(S,100)},
    goals:[["편광판의 통과 확률",1],["중첩과 스핀 측정",2],["두 분포의 폭",3],["고양이 사고실험",4]],
    hud:S=>S.step<2?[["두 번째까지",percent(cosD(S.angle)**2)],["최종 통과",percent(pass(S)),1]]:S.step===2?[["+ 확률",S.axis?"50%":"100%"],["+ 횟수",S.up],["− 횟수",S.total-S.up]]:S.step===3?[["Δx",fix(S.dx)+" nm"],["Δp",fix(.5/S.dx,3)+" ħ/nm"],["곱","0.5 ħ",1]]:[["붕괴","50%"],["미붕괴","50%"]],
    steps:[
      lessonStep("두 장","직각으로 놓으면 빛이 막혀요","편광판은 특정 방향으로 진동하는 빛을 통과시켜요. 첫 판을 지난 광자가 다음 판도 지날 확률은 두 축 사이 각도 θ에 대해 <b>cos²θ</b>예요.",filters,angle),
      lessonStep("세 장","사이에 한 장 끼우면 밝아져요","마지막 판은 첫 판과 직각이에요. 가운데 판을 지난 빛은 그 축에 맞춰져요. 45°로 놓으면 절반의 절반이 끝까지 가요.",filters,
        S=>angle(S)+"<p>cos² "+S.angle+"° × cos² "+fix(90-S.angle)+"° = "+percent(pass(S))+"</p>"),
      lessonStep("스핀","가로로 재면 두 값이 반반이에요","스핀은 전자의 고유한 각운동량이에요. 매번 세로 +로 준비해요. 이 상태는 가로 +와 −의 <b>중첩</b>이라 가로로 재면 각각 50%예요.",spin,
        S=>ctl(picks("재는 축","axis",["세로","가로"],S.axis)+"<br>"+act("once","한 번 재기")+act("many","100번 재기",1)),"노란 검출기가 마지막 결과예요. ±는 ±ħ/2예요."),
      lessonStep("불확정성","위치를 좁히면 운동량이 퍼져요","같은 상태에서 따로 잰 위치와 운동량의 폭은 <b>Δx Δp ≥ ħ/2</b>를 만족해요. 폭은 표준편차이고 ħ는 h를 2π로 나눈 값이에요.",widths,
        S=>ctl(slider("위치 폭","dx",S.dx,.25,2.25,.05," nm")),"위는 위치, 아래는 운동량이에요. 최소 폭 곱을 갖는 예시예요."),
      lessonStep("고양이","결과 하나는 언제 나타날까요?","슈뢰딩거는 원자 붕괴에 고양이의 생사가 달린 상자를 상상했어요. 양자 법칙을 상자 전체에 적용하면 두 결과가 중첩돼요. 우리가 왜 한 결과만 보는지 묻는 사고실험이에요.",
        cat,null,"반감기 동안 한 상자에 가능한 두 결과를 나눠 그렸어요.")
    ]};
})();

const L6=(()=>{
  const defaults=i=>({a:i===0?0:45,left:0,right:0,total:0,sum:0,plus:0,n:0,q:[0,0,0,0],local:[0,0,0,0],gate:0});
  const corr=a=>-cosD(a);
  function pair(S,n){
    for(let i=0;i<n;i++){
      S.left=Math.random()<.5?1:-1;
      S.right=Math.random()<(1+corr(S.a))/2?S.left:-S.left;
      S.sum+=S.left*S.right; S.total++; if(S.left===1) S.plus++;
    }
  }
  const sign=v=>v===1?"+":v===-1?"−":"?";
  function detectors(S){
    const B=[disk("pair",0,0,95,24,"sun")],L=[];
    [-155,155].forEach((x,i)=>{
      const v=i?S.right:S.left;
      B.push(disk("det"+i,x,0,95,72,v===1?"sun":"acc",15),
        {...rod("dial"+i,[x,35],[x,155],{y:17,t:6,width:10,tone:"dark"}),rot:i?-rad(S.a):0});
      L.push(tag("lab"+i,x,0,175,(i?"오른쪽 ":"왼쪽 ")+sign(v)));
    });
    const W=[-1,1].map(j=>trace([[30*j,0,95],[77*j,0,95]],"solid",1));
    // 막대만으로는 0°와 180°가 같아 보여서 + 방향에 화살표를 달아요.
    [-155,155].forEach((x,i)=>{
      const a=i?rad(S.a):0, at=r=>[x+r*Math.sin(a),24,95+r*Math.cos(a)];
      W.push(trace([at(58),at(88)],"sun",1));
    });
    return {B,L,W};
  }
  // (A,B), (A,B′), (A′,B), (A′,B′). 매 시행마다 독립적인 새 쌍.
  const angles=[45,-45,-45,-135];
  const score=(v,n)=>Math.abs(v[0]+v[1]+v[2]-v[3])/n;
  function bell(S){
    for(let j=0;j<1000;j++){
      angles.forEach((a,i)=>{
        const l=Math.random()<.5?1:-1, r=Math.random()<(1+corr(a))/2?l:-l;
        S.q[i]+=l*r;
        // 공유한 방향에 대한 투영 부호만 각자 읽는 국소 모형
        const phi=Math.random()*360;
        S.local[i]-=Math.sign(cosD(phi-(i<2?0:90)))*Math.sign(cosD(phi-(i%2?-45:45)));
      });
    }
    S.n+=1000;
  }
  function chart(S){
    const B=[S.local,S.q].map((v,i)=>gauge("score"+i,260*i-130,S.n?score(v,S.n)/3:0,i?"acc":"sun"));
    const W=B.flatMap(b=>[
      trace([[b.x-15,30,2],[b.x-15,30,182]],"mute"),
      trace([[b.x-15,30,122],[b.x+87,30,122]],"bad")
    ]);
    return {B,W,L:B.map((b,i)=>tag("model"+i,b.x+36,0,0,i?"양자":"고전",65)),
      V:[[-160,0,220],[160,0,220]]};
  }
  const choose=S=>slider("두 축의 각도","a",S.a,0,180,5,"°");
  const circuits=["","H","HH","HZH"];
  function prob(S){
    let a=1,b=0;
    for(const gate of circuits[S.gate]){
      if(gate==="Z") b=-b;
      else [a,b]=[(a+b)/Math.SQRT2,(a-b)/Math.SQRT2];
    }
    return a*a;
  }
  return {id:"bell",title:"얽힌 두 입자",sub:"멀리 떨어진 두 사람이 결과를 맞춰 보면 어떤 규칙이 보일까요?",
    legend:"전체 스핀이 0인 쌍을 매번 새로 준비해요. 화살표는 재는 축의 + 방향이에요.",
    init:()=>({step:0,...defaults(0)}),enter:resetTo(defaults),
    changed:(S,k)=>{if(k==="a") Object.assign(S,{left:0,right:0,sum:0,plus:0,total:0});},
    acts:{one:S=>pair(S,1),many:S=>pair(S,1000),bell},
    goals:[["얽힌 쌍의 상관",1],["벨 부등식의 한계",3],["통신이 안 되는 이유",4],["큐비트와 간섭",5]],
    hud:S=>S.step===5?[["0 확률",percent(prob(S))],["1 확률",percent(1-prob(S))]]:S.step===2?[["국소 고전 한계","2"],["양자 최대",fix(score(angles.map(corr),1),3),1]]:
      S.step===3?[["조합당",S.n+"쌍"],["고전",S.n?fix(score(S.local,S.n),3):"—"],["양자",S.n?fix(score(S.q,S.n),3):"—",1]]:
      S.step===4?[["왼쪽 + 이론","50%"],["왼쪽 + 표본",S.total?percent(S.plus/S.total):"—",1]]:
      [["측정",S.total+"쌍"],["이론 상관",fix(corr(S.a),3)],["표본 상관",S.total?fix(S.sum/S.total,3):"—",1]],
    steps:[
      lessonStep("한 쌍","같은 축으로 재면 늘 반대예요","두 스핀이 하나의 상태로 묶인 <b>얽힘</b>을 볼게요. 왼쪽은 +와 −가 반반이에요. 이 쌍은 같은 축으로 재면 왼쪽이 +일 때 오른쪽은 꼭 −예요.",detectors,()=>ctl(act("one","새 쌍 재기"))),
      lessonStep("상관","두 부호를 곱해 평균을 내요","같으면 +1, 다르면 −1이에요. 평균인 상관 E는 <b>−cos θ</b>예요. 같은 부호가 나올 확률은 (1 + E) ÷ 2예요.",detectors,
        S=>ctl(choose(S)+act("many","1,000쌍 재기"))),
      lessonStep("벨 부등식","각자 답을 미리 적어 두면요?","각자 두 축 중 하나를 자유롭게 골라요. 먼 쪽 선택과 무관한 답 A, A′, B, B′가 ±1이면 B+B′와 B−B′ 중 하나는 0, 다른 하나는 ±2예요.</p><p>그래서 A(B+B′)+A′(B−B′)의 평균도 절댓값이 2 이하여야 해요.",
        ()=>{
          const B=[];
          ["A","A′","B","B′"].forEach((face,i)=>{
            const x=[-180,-80,80,180][i];
            B.push({id:"answer"+i,x:x-42,y:-9,z:0,w:84,d:18,h:85,face:i===3?"−1":"+1",fs:29},
              {id:"axis"+i,x:x-42,y:-9,z:85,w:84,d:18,h:43,face,tone:i<2?"sun":"acc"});
          });
          return {B,L:[tag("a",-130,0,128,"왼쪽",-68),tag("b",130,0,128,"오른쪽",-68)]};
        },null,"미리 적은 답의 예예요. B+B′는 0, B−B′는 2예요."),
      lessonStep("CHSH","네 상관을 합쳐 2를 넘겨 봐요","왼쪽은 0°, 90°, 오른쪽은 45°, −45°예요. 네 조합의 상관 중 마지막만 빼서 절댓값을 구해요. 양자 예측은 2√2 ≈ 2.83이에요.",chart,
        S=>ctl(act("bell","조합마다 1,000쌍 추가"))+"<p>고전 쌍은 임의의 반대 방향을 공유해요. 표본값은 한계 주위에서 흔들려요.</p>","빨간 선은 고전 한계 2예요. 두 모형의 무작위 표본이에요."),
      lessonStep("통신","왼쪽만 보고 신호를 읽을까요?","오른쪽 축을 바꿔도 왼쪽만 보면 +와 −가 여전히 반반이에요. 상관을 알려면 양쪽 기록을 따로 보내 맞춰야 해서 빛보다 빠르게 소식을 전할 수 없어요.",detectors,
        S=>ctl(choose(S)+act("many","1,000쌍 재기"))),
      lessonStep("큐비트","같은 반반도 다르게 합쳐져요","양자 컴퓨터의 정보 단위가 <b>큐비트</b>예요. 0에서 H 연산을 하면 반반인 중첩이 돼요. 1 쪽의 부호를 바꾼 뒤 H를 다시 하면 간섭으로 결과가 뒤집혀요.",
        S=>{const B=[prob(S),1-prob(S)].map((v,i)=>gauge("bit"+i,240*i-120,v,i?"acc":"sun"));return {B,L:B.map((b,i)=>above(b,String(i),{dy:-45}))};},
        S=>ctl(picks("측정 전 연산","gate",["없음","H","HH","HZH"],S.gate))+"<p>Z가 1 쪽의 부호를 바꿔요. 여러 큐비트는 서로 얽힐 수도 있어요.</p>","연산 사이에 측정하지 않은 이상적인 큐비트예요.")
    ]};
})();

startApp("quantum",[L1,L2,L3,L4,L5,L6]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
