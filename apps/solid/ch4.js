"use strict";
const [PNJUNC,LEDPHYS,WHITELED,SOLARPHYS,SOLARIV,SOLARLIM]=(()=>{
  const ink="#233957", blue="#2164cd", red="#d04458", gold="#ed9a18", green="#168765";
  const txt=(x,y,t,c=ink,s=16)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="750" style="fill:${c};stroke:none;dominant-baseline:alphabetic">${esc(String(t))}</text>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" style="fill:${c};stroke:none"/>`;
  const path=(q,c,w=3,f="none")=>`<path d="${q}" style="fill:${f};stroke:${c};stroke-width:${w};stroke-linejoin:round;stroke-linecap:round"/>`;
  const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" style="fill:${c};stroke:none"/>`;
  const arrow=(x,y,u,v,c)=>`<g transform="translate(${x} ${y}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})">${path("M0 0H"+Math.hypot(u-x,v-y)+"l-9 -5m9 5l-9 5",c)}</g>`;
  const group=(w,d,s)=>`<g transform="translate(${P(w/2,d/2).join(" ")})">${s}</g>`;
  const many=(n,f)=>seq(n,f).join("");
  SIZE.solid4Junction=[400,60,220];
  ART.solid4Junction=(w,d,h,o)=>{
    const {bend=50,spread=55,gap=84,move=0,light="",mode="",stage=0,apart=0}=o;
    const charge=(x,y,e)=>dot(x,y,14,"#fff")+dot(x,y,12,e?blue:red)+txt(x,y+6,e?"−":"+","#fff",18);
    let s=cube(0,0,0,w/2-apart,d,35,MAT.violet)+cube(w/2+apart,0,0,w/2-apart,d,35,MAT.acc);
    s+=word("p","F",82,d,18,24)+word("n","F",320,d,18,24);
    let g=txt(-159,-301,"p형",red,20)+txt(159,-301,"n형",blue,20);
    if(mode==="ions"){
      for(const sign of [-1,1]){
        const e=sign>0;
        g+=box(e?apart:-200,-240,200-apart,152,e?"#d2e6ff":"#ffe1df");
        for(let i=0;i<5;i++){
          const x=sign*(apart+19+i*(200-apart)/5);
          for(let j=0;j<3;j++){
            const y=-217+j*51;
            g+=txt(x,y+6,e?"+":"−",ink,20);
            if(Math.abs(x)>spread) g+=charge(x+sign*14,y+16,e);
          }
        }
      }
      if(spread) g+=box(-spread,-241,2*spread,155,"#ffc43244")+txt(0,-60,o.force||"공핍층");
      if(stage) g+=arrow(spread,-260,-spread,-260,gold)+txt(0,-278,"전기장");
    }else{
      const level=x=>-168+bend/2*Math.sin(Math.max(-1,Math.min(1,x/Math.max(1,spread)))*Math.PI/2);
      g+=box(-spread,-248,spread*2,188,"#ffd65c40");
      for(const j of [-1,1]){
        const c=j<0?blue:red;
        const q=seq(81,i=>[i*5-200,level(i*5-200)+j*gap/2]);
        g+=path("M"+q.join(" L")+" l0 "+j*23+" L"+q.reverse().map(([x,y])=>[x,y+j*23]).join(" L")+"Z",c,1,c);
        g+=txt(-155,level(-155)+j*(gap/2+11)+6,j<0?"전도대":"가전자대","#fff",18);
      }
      if(mode==="emit"||mode==="absorb"){
        const up=mode==="absorb", a=gap/2-13;
        if(stage&&!move) g+=arrow(0,-168+(up?a:-a),0,-168+(up?-a:a),green);
        if(up&&move) g+=arrow(12,-168-gap/2,move,-168-gap/2+bend/2,blue)+arrow(-12,-168+gap/2,-move,-168+gap/2-bend/2,red);if(!stage||up){
          if(!up||stage){
            g+=charge(move,level(move)-gap/2,true)+charge(-move,level(-move)+gap/2,false);
          }
        }else g+=charge(0,-168+gap/2,true);
        if(light){
          const q=seq(49,i=>[22+i*2.25,-169-i*2+6*Math.sin(i*Math.PI/6)]);
          g+=path("M"+q.join(" L"),light,4)+arrow(...q[up?8:40],...q[up?0:48],light);
        }
      }else{
        g+=charge(130,level(130)-gap/2,true)+charge(-91,level(-91)+gap/2,false);
        if(stage) g+=arrow(80,-165,-80,-165,gold);
      }
      g+=txt(0,-32,o.caption||"전자 에너지 ↑");
    }
    return s+`<g transform="translate(0 -103)">${group(w,d,g)}</g>`;
  };
  SIZE.solid4Lamp=[116,116,180];
  ART.solid4Lamp=(w,d,h,o)=>{
    const {light,coat=0,fins=0,shine=1}=o, x=w/2,y=d/2;
    let s=cyl(x,y,0,24,44,MAT.navy);
    for(let i=0;i<4;i++) s+=cyl(x,y,8+i*8,27,4,MAT.steel);
    s+=cyl(x,y,43,39,32,MAT.white);
    if(fins) s+=many(5,i=>cyl(x,y,43+7*i,46,4,MAT.steel));
    s+=cyl(x,y,76,49,10,MAT.navy)+cyl(x,y,86,38,10,MAT.white)+cube(x-12,y-12,96,24,24,7,MAT.acc);
    if(coat) s+=cyl(x,y,104,24,coat,MAT.sun);
    let g=dot(0,-137,43,light||"#a7b5c5")+dot(-15,-152,10,"#ffffff99");
    if(light) g+=many(9,i=>{const t=(i+1)*Math.PI/10;return path(`M${52*Math.cos(t)} ${-137-52*Math.sin(t)}l${shine*24*Math.cos(t)} ${-shine*24*Math.sin(t)}`,light,5)});
    return s+group(w,d,g);
  };
  SIZE.solid4Cell=[116,100,20];
  ART.solid4Cell=(w,d,h,o)=>{
    if(o.plot){
      const {curve,u,v}=o;
      let g=box(-215,-271,430,275,"#ffffff")+box(-171,-32-200*v,350*u,200*v,"#ffda807f");
      for(let i=0;i<=4;i++) g+=path("M-171 "+(-32-50*i)+"h350","#dce6f0",1);
      g+=path("M-171 -242V-32H187",ink,2)+txt(-147,-250,o.vertical||"전류 (A)")+txt(65,-8,o.horizontal||"전압 (V)");
      g+=path("M"+curve.map((k,i)=>[-171+350*i/(curve.length-1),-32-200*k]).join(" L"),blue,4);
      g+=dot(-171+350*u,-32-200*v,8,red)+txt(-186,-13,"0");
      g+=txt(-194,-226,o.topTick||"4",ink,14)+txt(178,-10,o.endTick||"0.65",ink,14);return group(w,d,g);
    }
    let s=cube(0,0,0,w,d,h,MAT.steel);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      const a=4+i*(w-8)/4,b=4+j*(d-8)/3;
      s+=cube(a,b,h,(w-8)/4-2,(d-8)/3-2,2,o.shade?MAT.off:MAT.navy);
      s+=line([[a+9,b+2,h+2],[a+9,b+(d-8)/3-4,h+2]],"#afcfff",1);
    }
    return s;
  };
  const junction=(o,label)=>{
    const a=part("solid4Junction","pn",0,0,o);
    return {B:[a],L:[under(a,label,{dy:144})],V:[[-155,155,430],[155,-155,430]]};
  };
  const lamp=(light,label,opts={},value=0,name="")=>{
    const a=part("solid4Lamp","lamp",value?-115:0,0,{light,...opts}),B=[a],L=[under(a,label)];
    if(value){
      const b=part("bar","power",125,0,{h:value,m:"sun",grow:1});
      B.push(b);L.push(above(b,name));
    }
    return {B,L,V:[[-150,0,240],[160,0,225]]};
  };
  const graph=(curve,u,v,label,opts={})=>{
    const a=part("solid4Cell","plot",0,0,{w:110,d:24,h:205,plot:1,curve,u,v,...opts});
    return {B:[a],L:[under(a,label)],V:[[-145,145,285],[145,-145,285]]};
  };
  const barsView=(vals,names,unit=1,sel=-1)=>{
    const B=chart(vals,{unit,sp:155,w:82,d:80,tone:i=>sel===i?"sun":["acc","violet","green","navy"][i]});
    return {B,L:B.map((b,i)=>under(b,names[i])),V:[[0,0,240]]};
  };
  const choice=(key,label,opts)=>S=>picks(label,key,opts,S[key]);
  const slider=(key,label,min,max,step,unit,format=x=>x)=>S=>range(label,key,S[key],min,max,step,format(S[key])+unit,format(min)+unit,format(max)+unit);
  const step=(n,h,b,scene,hud,input,ans,r)=>({n,h,b:"<p>"+b+"</p>",k:input?"직접 해보기":"개념",scene,hud,
    c:input?S=>ctl(input(S))+"<p>"+ans(S)+"</p>":undefined,r});
  const lesson=(id,title,sub,key,init,steps,goals)=>({id,title,sub,key,legend:SIM,init:()=>({step:0,...init}),acts:{},
    goals:goals.map(i=>[steps[i].h,i]),steps,hud:S=>steps[S.step].hud(S).map(([t,v],i)=>[t,String(v),i])});
  const volts=x=>x.toFixed(2)+" V", watts=x=>+x.toFixed(2)+" W", ev=x=>+x.toFixed(2)+" eV";
  const ions=(spread,stage=0,apart=0,force="")=>junction({mode:"ions",spread,stage,apart,force},apart?"떨어진 두 조각":"큰 원은 움직이는 전하");
  const bias=v=>junction({bend:80*(.65-v),spread:62*Math.sqrt((.65-v)/.65),caption:"문턱 "+ev(.65-v)},v>0?"p 쪽 +  ·  n 쪽 −":v<0?"p 쪽 −  ·  n 쪽 +":"외부 전압 0 V");
  const pn=lesson("pn-junction","p-n 접합 안쪽","두 조각을 붙이면 왜 한쪽으로 잘 흐를까요?","공핍층 내장 전위 다이오드 정방향 역방향",{join:0,time:1,field:1,bent:1,fwd:30,rev:40,dir:0},[
    step("맞붙이기","두 방 사이에 문을 열어요","한쪽에는 빈자리인 양공이 많고 다른 쪽에는 전자가 많아요. p형과 n형을 붙인 경계를 <b>p-n 접합</b>이라고 해요.",
      S=>ions(0,0,S.join?0:32),S=>[["p형","양공 +"],["n형","전자 −"]],choice("join","두 조각",["떼기","붙이기"]),S=>S.join?"붙인 순간이에요. 전자는 왼쪽으로, 양공은 오른쪽으로 퍼지기 시작해요.":"틈이 있어 서로 건너갈 수 없어요."),
    step("빈 구간","경계에 고정된 이온이 남아요","건너간 전자가 양공을 채워요. 움직일 전하가 드문 이 구간을 <b>공핍층</b>이라고 해요.",
      S=>ions(S.time*40),S=>[["남는 이온","p 쪽 − / n 쪽 +"]],choice("time","시간을 따라가요",["처음","조금 뒤","평형"]),S=>["작은 부호는 자리에 묶인 이온이에요.","경계부터 큰 원들이 사라져요.","양쪽에 반대 부호의 이온이 드러났어요."][S.time]),
    step("안쪽 전기장","더 퍼지려는 전하를 밀어내요","드러난 이온 사이에는 n 쪽에서 p 쪽으로 <b>전기장</b>이 생겨요. 양공은 화살표대로, 전자는 거꾸로 힘을 받아요.",
      S=>ions(80,1,0,S.field?"전자 →":"← 양공"),S=>[["내장 전위","약 0.65 V"]],choice("field","힘을 받는 입자",["양공","전자"]),S=>S.field?"전자에 작용하는 힘은 오른쪽이에요. 왼쪽으로 퍼지기 어려워요.":"양공에 작용하는 힘은 왼쪽이에요. 오른쪽으로 퍼지기 어려워요.","규소 접합의 내장 전위는 약 0.6~0.7 V인 예가 있어요. 온도와 도핑에 따라 달라요."),
    step("띠의 높이","전자가 넘어야 할 언덕을 봐요","위로 갈수록 전자의 에너지가 커요. 접합에서는 두 띠가 함께 휘어요. 같은 재료라면 두 띠 사이 간격은 그대로예요.",
      S=>junction({bend:S.bent*52,stage:S.bent,spread:S.bent*62},"오른쪽에서 왼쪽으로 보는 문턱"),S=>[["높이 차",ev(.65*S.bent)]],choice("bent","전기장의 효과",["빼고 보기","넣어 보기"]),S=>S.bent?"n 쪽 전자가 p 쪽으로 가려면 약 0.65 eV를 더 얻어야 해요.":"전기장 효과를 뺀 비교 그림이라 띠가 평평해요."),
    step("정방향","p 쪽에 +를 걸어 봐요","바깥 전압으로 안쪽 전기장을 약하게 만들어요. 이 <b>정방향</b>에서는 전하가 경계를 건너기 쉬워져요.",
      S=>bias(S.fwd/100),S=>[["문턱",ev(.65-S.fwd/100)]],slider("fwd","정방향 전압",0,60,5," V",x=>(x/100).toFixed(2)),S=>"전자 한 개의 문턱은 0.65 − "+(S.fwd/100).toFixed(2)+" = <b>"+ev(.65-S.fwd/100)+"</b>예요."),
    step("역방향","반대로 걸면 빈 구간이 넓어져요","p 쪽에 −를 걸면 전하가 경계에서 멀어져요. <b>역방향</b> 전압을 높이며 노란 폭을 살펴보세요.",
      S=>bias(-S.rev/100),S=>[["문턱",ev(.65+S.rev/100)]],slider("rev","역방향 전압의 크기",0,80,5," V",x=>(x/100).toFixed(2)),S=>"전압이 없을 때와 비교한 공핍층 폭은 약 "+Math.sqrt(1+S.rev/65).toFixed(2)+"배예요.","도핑이 경계에서 갑자기 바뀌는 접합에서 폭은 문턱 높이의 제곱근에 비례해요."),
    step("한쪽 길","같은 전압도 방향에 따라 달라요","전류가 한쪽으로 훨씬 잘 흐르는 부품이 <b>다이오드</b>예요. 양쪽에 거는 전압의 크기를 같게 두고 비교해요.",
      S=>bias(S.dir?-.55:.55),S=>[["외부 전압",volts(S.dir?-.55:.55)]],choice("dir","연결 방향",["정방향","역방향"]),S=>S.dir?"문턱이 높아져 작은 누설 전류만 흘러요.":"문턱이 낮아져 전자와 양공이 서로 건너가요.","circuit 앱에서는 다이오드를 회로에 어느 방향으로 놓는지 살펴봐요.")
  ],[0,2,4,5]);

  const colors=["#ec4451","#29bb74","#3984ff"], names=["빨강","녹색","파랑"], gaps=[1.9,2.3,2.7];
  const wave=g=>Math.round(1240/g)+" nm", spectrum=g=>g<2?red:g<2.1?"#ff7834":g<2.2?gold:g<2.5?green:g<2.75?blue:"#6443cb";
  const emit=(g,stage=1,move=0,heat=false)=>junction({mode:"emit",stage,move,bend:move?42:8,gap:g*40,light:stage&&!heat?spectrum(g):"",caption:heat?"격자 진동으로 전달":stage?"빛이 나가요 ↗":"전자 −  ·  양공 +"},heat?"열로 가는 길":ev(g)+" 접합");
  const colorHud=i=>[["띠틈",ev(gaps[i])],["파장",wave(gaps[i])]];
  const led=lesson("led-physics","LED 색은 띠틈이 정해요","전자가 한 계단 내려가면 어떤 빛이 나올까요?","재결합 광자 파장 발광 다이오드 청색",{drive:0,fall:1,g:23,col:0,si:0,goal:2,mat:0},[
    step("불 켜기","양쪽에서 가운데로 모여요","높은 곳의 공이 빈 홈으로 굴러가듯 전자가 양공을 채워요. 이 <b>재결합</b>으로 빛을 내는 다이오드가 LED예요.",
      S=>emit(1.9,S.drive,91*(1-S.drive)),S=>[["연결",S.drive?"정방향":"전원 꺼짐"]],choice("drive","전류를 제한한 전원",["끄기","정방향으로 켜기"]),S=>S.drive?"문턱이 낮아져 주입된 전자와 양공이 만나고 빨간빛이 나요.":"전하가 계속 공급되지 않아 불이 꺼져 있어요."),
    step("빛 한 알","내려온 높이만큼 빛에 실려요","전도대 전자가 가전자대의 빈자리를 채울 때 빛 알갱이인 <b>광자</b> 하나가 나올 수 있어요.",
      S=>emit(2.3,S.fall),S=>[["띠틈","2.3 eV"],["나온 광자",S.fall+"개"]],choice("fall","한 쌍을 따라가요",["만나기 전","재결합 뒤"]),S=>S.fall?"빛 한 알의 에너지가 띠틈에 가까운 2.3 eV예요.":"위의 전자와 아래의 빈자리 사이가 띠틈이에요.","quantum 앱에서 배운 에너지 차이와 광자의 관계가 여기에도 쓰여요."),
    step("파장 계산","띠틈이 커지면 파장은 짧아져요","물결의 마루 사이 거리처럼 빛에도 <b>파장</b>이 있어요. 띠틈을 eV로 넣으면 파장(nm)은 약 1240 ÷ 띠틈이에요.",
      S=>emit(S.g/10),S=>[["파장",wave(S.g/10)]],slider("g","띠틈",18,28,1," eV",x=>x/10),S=>"1240 ÷ "+S.g/10+" ≈ <b>"+wave(S.g/10)+"</b>예요. 색은 화면에 가깝게 나타냈어요."),
    step("세 가지 색","빛을 내는 층의 재료를 바꿔요","반도체를 이루는 원자와 섞는 비율에 따라 띠틈이 달라져요. 빨강과 파랑 중 어느 쪽이 한 알에 더 많은 에너지를 담을까요?",
      S=>lamp(colors[S.col],names[S.col],{},gaps[S.col]*80,ev(gaps[S.col])),S=>colorHud(S.col),choice("col","대표 색",names),S=>["알루미늄·갈륨·인듐·인을 섞은 층으로 빨강을 낼 수 있어요.","인듐과 갈륨이 든 질화물로 녹색을 낼 수 있어요.","파란빛 한 알은 이 빨간빛보다 약 0.8 eV 더 담아요."][S.col]),
    step("열로 가는 길","규소로는 왜 불을 잘 못 켤까요?","규소에서는 전자가 내려갈 때 결정의 진동까지 거들어야 빛이 나기 쉬워요. 이런 구조를 <b>간접 띠틈</b>이라고 해요.",
      S=>emit(S.si?1.12:1.9,1,0,S.si),S=>[["구조",S.si?"간접 띠틈":"직접 띠틈"]],choice("si","재료",["빨강 LED용","규소"]),S=>S.si?"빛을 잘 못 내고 에너지가 주로 열로 가요. 빛이 나도 주로 적외선이에요.":"결정 진동의 도움 없이도 빛을 낼 수 있어요."),
    step("파란빛","큰 띠틈에 양공도 넣어야 했어요","파란빛에는 큰 띠틈이 필요해요. 질화 갈륨 결정을 깨끗이 키우고 p형으로 만드는 일이 어려웠어요. 두 고비를 넘으면서 밝은 파란 LED가 나왔어요.",
      ()=>lamp(colors[2],"질화물 LED",{shine:1.5}),()=>[["노벨 물리학상","2014년"]],null,null,"효율 좋은 파란 LED를 만든 세 과학자가 상을 받았어요. 덕분에 흰빛 조명도 널리 쓰이게 됐어요."),
    step("재료 맞히기","원하는 색의 신호등을 만들어요","목표 색을 먼저 고르세요. 그 색에 맞는 발광층을 파장으로 찾아보세요.",
      S=>lamp(colors[S.mat],"나온 빛 · "+names[S.mat],{},gaps[S.goal]*70,"목표 "+wave(gaps[S.goal])),S=>colorHud(S.mat),
      S=>picks("목표","goal",names,S.goal)+picks("발광층","mat",gaps.map(ev),S.mat),S=>S.goal===S.mat?"맞았어요. 목표 파장과 나오는 파장이 같아요.":S.mat<S.goal?"파장이 너무 길어요. 띠틈을 키워 보세요.":"파장이 너무 짧아요. 띠틈을 줄여 보세요.")
  ],[0,2,4,6]);
  const mix=["#408aff","#acd6ff","#fff6cb","#ffca72"], whiteNames=["파랑","찬 흰빛","흰빛","따뜻한 흰빛"];
  const lamps=["백열등","형광등","LED"], efficacy=[15,80,150];
  const white=lesson("white-led","흰빛과 효율","파란 불빛 위에 노란 가루를 얹으면 어떻게 될까요?","형광체 색온도 광효율 루멘 방열판 수명",{coat:2,temp:0,type:2,power:10,eff:150,sink:0,age:0},[
    step("색 섞기","파란빛 일부를 노란빛으로 바꿔요","두 색 물감을 섞을 때와 달리 빛은 더할수록 밝아져요. <b>형광체</b>는 파란빛을 흡수해 더 긴 파장의 빛을 내요.",
      S=>lamp(mix[S.coat],whiteNames[S.coat],{coat:S.coat*5}),S=>[["빛깔",whiteNames[S.coat]]],slider("coat","노란빛으로 바꾸는 정도",0,3,1,"단계"),S=>S.coat?"남은 파란빛과 노란빛이 눈에 함께 들어와요.":"형광체가 없어서 파란빛만 나와요.","실제 형광체는 노랑 주변의 여러 파장을 넓게 내요. 그림은 섞이는 느낌을 보여 줘요."),
    step("색온도","따뜻한 빛일수록 숫자는 작아요","뜨거운 물체가 내는 빛과 색을 견준 값이 <b>색온도</b>예요. 단위는 켈빈(K)이에요. 형광체의 양과 종류로 색을 맞춰요.",
      S=>lamp(mix[3-S.temp],whiteNames[3-S.temp],{coat:15-S.temp*5}),S=>[["색온도",[2700,4000,6500][S.temp]+" K"]],choice("temp","조명 고르기",["2700 K","4000 K","6500 K"]),S=>["노란 기운이 짙어요.","따뜻한 빛과 찬 빛 사이예요.","푸른 기운이 돌아요."][S.temp]+" 전구 자체의 온도와는 달라요."),
    step("빛의 양","같은 1 W로 얼마나 밝힐까요?","눈이 느끼는 빛의 총량을 루멘(lm)으로 재요. 1 W당 나오는 루멘 수가 <b>광효율</b>이에요.",
      S=>barsView(efficacy,lamps,1.4,S.type),S=>[["광효율",efficacy[S.type]+" lm/W"]],choice("type","막대 고르기",lamps),S=>"대표값으로 보면 백열등의 "+num1(efficacy[S.type]/15)+"배만큼 빛을 내요.","백열등은 약 15, 형광등은 60~100, LED는 100~200 lm/W 정도예요. 제품에 따라 달라요."),
    step("밝기 계산","전력에 광효율을 곱해요","책상을 밝힐 LED를 골라 봐요. 광효율이 150 lm/W일 때 900 lm을 내려면 몇 W가 필요할까요?",
      S=>lamp("#ffcf59","LED",{shine:S.power/10,coat:8},S.power*11,S.power*150+" lm"),S=>[["빛의 양",num(S.power*150)+" lm"]],slider("power","소비 전력",1,20,1," W"),S=>S.power+" × 150 = "+S.power*150+" lm이에요. "+(S.power===6?"딱 맞아요.":S.power>6?"전력을 줄여 보세요.":"전력을 늘려 보세요.")),
    step("전구 교체","같은 밝기로 전력을 아껴요","10 W 백열등이 내는 빛은 약 150 lm이에요. 이만큼 빛을 내는 LED의 전력은 150을 광효율로 나누면 돼요.",
      S=>barsView([10,150/S.eff],["백열등 10 W","LED "+watts(150/S.eff)],21,1),S=>[["절약",watts(10-150/S.eff)]],slider("eff","LED 광효율",100,200,10," lm/W"),S=>"LED에 약 "+watts(150/S.eff)+"가 들어서 약 <b>"+watts(10-150/S.eff)+"</b>를 아껴요."),
    step("열 빼기","금속 날개로 열을 퍼뜨려요","빛 없이 재결합하거나 형광체가 빛의 에너지를 낮추면 열이 나요. <b>방열판</b>은 공기에 닿는 면을 넓혀 열을 빼내요.",
      S=>lamp("#ffc966",S.sink?"금속 날개":"매끈한 몸통",{fins:S.sink,coat:8}),S=>[["방열판",S.sink?"있음":"없음"]],choice("sink","같은 열이 날 때",["몸통만","날개 달기"]),S=>S.sink?"공기가 잘 통하면 칩의 온도를 낮추는 데 도움이 돼요.":"열이 잘 빠지지 않으면 칩이 뜨거워져요."),
    step("오래 쓰기","달궈서 빛내는 실이 없어요","백열등은 뜨거운 금속 실이 조금씩 가늘어지다 끊겨요. LED는 전자와 양공이 만나 빛을 내서 이런 마모가 없어요.",
      S=>lamp("#ffd16b",S.age?"빛이 약해진 예":"새 조명",{shine:S.age?.3:1.4,fins:1,coat:8}),S=>[["빛의 세기",S.age?"줄어듦":"처음"]],choice("age","사용 기간",["처음","오래 쓴 뒤"]),S=>S.age?"칩과 형광체가 열에 시달리면 빛이 약해질 수 있어요.":"열을 잘 빼고 알맞은 전류로 쓰면 오래 가요.","circuit 앱에서는 LED에 흐르는 전류를 저항으로 제한해요.")
  ],[0,2,4,5]);

  const beam=["파랑","녹색","빨강","적외선"], nm=[450,530,650,1300], energy=i=>1240/nm[i], rays=[blue,green,red,"#844cbc"];
  const absorb=(i,stage=1,move=0)=>junction({mode:"absorb",stage,move,light:rays[i],caption:stage?"빛 흡수 · 전자 상승":i===3?"쌍을 만들지 못해요":"흡수 전"},nm[i]+" nm · 규소");
  const cell=(id,x,y,o)=>part("solid4Cell",id,x,y,o);
  const supply=(on,back=false)=>{
    const a=cell("pv",-145,0,{w:170,d:135,shade:!on}),b=part(back?"pack":"solid4Lamp","load",135,0,back?{m:"sun"}:{light:on?"#ffc543":""});
    return {B:[a,b],L:[under(a,"태양전지판"),under(b,back?"끊어진 길":"작은 조명")],W:back?[]:[link(a,b,{off:24,flow:on?go2():null}),link(a,b,{off:-24,back:1,flow:on?go2():null})]};
  };
  const solar=lesson("solar-physics","태양전지는 빛을 전기로 바꿔요","빛이 전자를 들어 올린 뒤에는 무슨 일이 일어날까요?","광전 효과 광자 전자 양공 태양광",{on:0,dist:1,closed:0,ray:2,hot:0,rev:1,day:1},[
    step("빛 쏘기","빛 한 알이 전자를 들어 올려요","공을 선반 위로 올리려면 힘을 써야 하듯 전자가 띠틈을 넘으려면 에너지가 필요해요. 빛을 흡수하면 <b>전자·양공 쌍</b>이 생길 수 있어요.",
      S=>absorb(2,S.on),S=>[["띠틈","1.12 eV"],["생긴 쌍",S.on+"쌍"]],choice("on","빨간빛 한 알",["쏘기 전","흡수시키기"]),S=>S.on?"전자가 전도대로 올라가고 가전자대에 양공이 남았어요.":"아직 전자가 가전자대에 있어요."),
    step("갈라 보내기","한 쌍이 서로 멀어져요","접합 안에서 생긴 한 쌍을 따라가요. 전기장은 n 쪽에서 p 쪽을 향해요. 부호가 다른 두 전하는 반대 방향으로 힘을 받아요.",
      S=>junction({mode:"absorb",stage:1,move:45*S.dist,caption:"← 전기장"},S.dist?"p 쪽 양공 · n 쪽 전자":"접합에서 생긴 한 쌍"),S=>[["전자","오른쪽"],["양공","왼쪽"]],slider("dist","생긴 뒤",0,2,1,"단계"),S=>["다시 만나기 전에 갈라져야 해요.","전자는 오른쪽으로, 양공은 왼쪽으로 움직여요.","각자 가까운 전극에서 모을 수 있어요."][S.dist]),
    step("전압과 전류","바깥길을 이으면 전류가 흘러요","빛을 받아 전하가 갈라지면 p 쪽이 +, n 쪽이 −인 전압이 생겨요. 바깥 도선에서 전자는 n 쪽에서 p 쪽으로 가요.",
      S=>supply(true,!S.closed),S=>[["외부 전류",S.closed?"흘러요":"0 A"]],choice("closed","도선",["끊기","조명 잇기"]),S=>S.closed?"여러 셀을 이은 판이 조명에 전력을 보내요.":"전압이 있어도 돌아올 길이 없어 조명에 전력을 못 보내요."),
    step("빛 고르기","어떤 빛이 규소의 턱을 넘을까요?","광자 한 개의 에너지를 1240 ÷ 파장(nm)으로 구해요. 규소의 띠틈 약 1.12 eV보다 작은지 확인해 보세요.",
      S=>absorb(S.ray,+(energy(S.ray)>=1.12)),S=>[["광자",ev(energy(S.ray))]],choice("ray","빛의 종류",beam),S=>"1240 ÷ "+nm[S.ray]+" ≈ "+ev(energy(S.ray))+". "+(S.ray===3?"이 적외선은 한 쌍을 만들기에 부족해요.":"흡수되면 한 쌍을 만들 수 있어요."),"규소가 쓸 수 있는 가장 긴 파장은 약 1110 nm예요. 그보다 짧은 적외선도 있어요."),
    step("남는 에너지","높이 뛰어도 가장자리로 내려와요","띠틈을 훌쩍 넘은 전자는 결정에 에너지를 나눠 줘요. 보통 한 알에서 한 쌍만 생기고 초과분은 열이 돼요.",
      S=>barsView([energy(S.hot),1.12,energy(S.hot)-1.12],["광자","띠틈","남는 열"],78,2),S=>[["열로",ev(energy(S.hot)-1.12)]],choice("hot","흡수한 빛",beam.slice(0,3)),S=>ev(energy(S.hot))+" − 1.12 eV ≈ <b>"+ev(energy(S.hot)-1.12)+"</b>가 열로 가요."),
    step("두 방향","같은 접합에서 화살표가 뒤집혀요","띠 사이를 잇는 초록 화살표를 보세요. LED는 전기를 써서 빛을 내고 태양전지는 빛을 받아 전기를 내요.",
      S=>S.rev?absorb(0):emit(2.7),S=>[["입력",S.rev?"빛":"전기"],["출력",S.rev?"전기":"빛"]],choice("rev","장치",["LED","태양전지"]),S=>S.rev?"전자와 양공이 생겨요. 전기장이 둘을 갈라 보내요.":"정방향으로 밀어 넣은 전자와 양공이 만나 사라져요."),
    step("빛과 부하","빛을 가리면 어디서 멈출까요?","전력을 받아 쓰는 장치를 <b>부하</b>라고 해요. 전기를 저장하는 장치 없이 조명을 판에 바로 이었다고 해요.",
      S=>supply(S.day),S=>[["빛 공급",S.day?"있음":"없음"]],choice("day","판에 닿는 빛",["가리기","비추기"]),S=>S.day?"빛이 계속 새 쌍을 만들어 전류를 유지해요.":"쌍이 더 생기지 않아 시간이 지나면 불이 꺼져요.","power 앱에서는 태양광 발전소가 이 전기를 어떻게 보내는지 살펴봐요.")
  ],[0,1,3,5]);
  // 전압을 개방 전압의 1% 간격으로 훑는 예시 곡선
  const iv=(k=14,sun=100)=>{
    const voc=.65+.03*Math.log(sun/100),isc=4*sun/100;
    const curve=seq(101,i=>1-(i/100)**k),p=curve.map((v,i)=>v*i/100*isc*voc),best=argmax(p);
    return {voc,isc,curve,p,best,ff:p[best]/(voc*isc)};
  };
  const plot=(a,i)=>graph(a.curve,i/100,a.curve[i],"전력 "+watts(a.p[i]));
  const read=(a,i)=>[["전압",volts(a.voc*i/100)],["전류",(a.curve[i]*a.isc).toFixed(2)+" A"],["전력",watts(a.p[i])]];
  const base=iv(), idx=S=>[0,base.best,100][S.load];
  const array=(n,m,shade=false)=>{
    const B=[],W=[];
    for(let j=0;j<m;j++){
      let prev;
      for(let i=0;i<n;i++){
        const a=cell("c"+i+"_"+j,(i-(n-1)/2)*148,(j-(m-1)/2)*145,{shade:shade&&i===1,w:106,d:90});
        B.push(a);
        if(prev) W.push(link(prev,a,{flow:go2(shade?3:1)}));
        prev=a;
      }
    }
    const end=(n-1)*74+75, edge=(m-1)*72.5;
    for(const sign of [-1,1]){
      if(m>1) W.push({p:[[sign*end,-edge,4],[sign*end,edge,4]],tone:"solid"});
      for(let j=0;j<m;j++) W.push({p:[[sign*(end-22),j*145-edge,4],[sign*end,j*145-edge,4]],tone:"solid"});
    }
    return {B,W,L:[{id:"array",x:0,y:0,z:0,dy:(end+edge)/2+52,text:n+"개 직렬 × "+m+"줄"}]};
  };
  const ivLesson=lesson("solar-iv","태양전지의 전류-전압 곡선","같은 햇빛에서 가장 많은 전력을 꺼내 봐요.","단락 개방 최대 전력 채움 비 직렬 병렬 그림자",{load:1,count:1,pos:55,k:14,sun:80,series:2,parallel:1,shade:1},[
    step("양 끝점","길을 막거나 지름길을 내 봐요","부하에 따라 빨간 점이 움직여요. 두 단자를 바로 이으면 <b>단락</b>, 길을 끊으면 <b>개방</b>이에요.",
      S=>plot(base,idx(S)),S=>read(base,idx(S)),choice("load","부하",["단락","알맞은 부하","개방"]),S=>["단락 전류는 4 A지만 전압이 0이라 전력은 0이에요.","전압과 전류가 함께 있어 전력을 내요.","개방 전압은 0.65 V지만 전류가 0이라 전력은 0이에요."][S.load]),
    step("한 칸 전압","셀 하나로는 전압이 작아요","태양전지의 한 칸을 <b>셀</b>이라고 해요. 햇빛을 잘 받는 규소 셀의 개방 전압은 보통 약 0.6~0.7 V예요.",
      S=>array(S.count,1),S=>[["개방 전압",volts(.65*S.count)]],slider("count","직렬 셀",1,4,1,"개"),S=>"0.65 V × "+S.count+" = "+volts(.65*S.count)+"예요. 전류를 꺼내 쓰면 전압은 이보다 낮아져요."),
    step("무릎 찾기","노란 넓이를 가장 크게 만들어요","가로가 전압 V, 세로가 전류 I예요. 직사각형의 넓이가 <b>전력 P = IV</b>예요. 곡선이 꺾이는 무릎 근처를 찾아보세요.",
      S=>plot(base,S.pos),S=>read(base,S.pos),slider("pos","개방 전압에 대한 비율",0,100,1,"%"),S=>S.pos===base.best?"찾았어요! 이 눈금의 최대 전력은 "+watts(base.p[base.best])+"예요.":S.pos<base.best?"전압을 조금씩 올려 보세요.":"전류가 많이 줄었어요. 전압을 내려 보세요."),
    step("채움 비","큰 사각형을 얼마나 채울까요?","단락 전류와 개방 전압을 곱한 2.6 W는 두 끝값으로 그린 사각형이에요. 최대 전력을 이 값으로 나눈 비율이 <b>채움 비 FF</b>예요.",
      S=>{const a=iv(S.k);return plot(a,a.best)},S=>[["FF",pct(iv(S.k).ff)]],slider("k","무릎의 뚜렷한 정도 k",4,24,2,""),S=>"최대 "+watts(iv(S.k).p[iv(S.k).best])+" ÷ 2.6 W ≈ "+pct(iv(S.k).ff)+"예요. 곡선이 네모에 가까울수록 커져요.","모양을 비교하려고 전류 비율을 1 − (전압 비율)ᵏ으로 둔 예시예요."),
    step("약한 햇빛","햇빛을 반으로 줄여 봐요","빛이 약해지면 초마다 생기는 쌍이 줄어요. 단락 전류는 빛의 세기에 거의 비례하고 개방 전압은 조금만 줄어요.",
      S=>{const a=iv(14,S.sun);return graph(a.curve.map(v=>v*S.sun/100),a.best/100,a.curve[a.best]*S.sun/100,"최대 "+watts(a.p[a.best]),{horizontal:"전압 비율",endTick:"1"})},
      S=>[["단락 전류",+(S.sun*.04).toFixed(2)+" A"],["개방 전압",volts(iv(14,S.sun).voc)]],slider("sun","햇빛 세기",10,100,10,"%"),S=>"단락 전류는 4 A × "+S.sun+"% = "+ +(S.sun*.04).toFixed(2)+" A예요. 가로축은 각 조건의 개방 전압을 기준으로 해요."),
    step("셀 연결","2 V와 6 A를 함께 맞춰요","같은 셀이 일할 때 하나에 0.5 V, 3 A라고 해요. 한 줄에 직렬로 이으면 전압이, 같은 줄을 병렬로 늘리면 전류가 더해져요.",
      S=>array(S.series,S.parallel),S=>[["전압",S.series*.5+" V"],["전류",S.parallel*3+" A"],["전력",watts(S.series*S.parallel*1.5)]],
      S=>pickN("한 줄에","series",[1,2,3,4],S.series,"개")+pickN("나란히","parallel",[1,2,3],S.parallel,"줄"),S=>S.series===4&&S.parallel===2?"8칸으로 2 V × 6 A = 12 W를 만들었어요.":"전압은 0.5 × "+S.series+" V, 전류는 3 × "+S.parallel+" A예요."),
    step("한 칸 그늘","직렬 줄은 같은 전류가 흘러요","직렬에서는 각 칸을 지나는 전류가 같아요. 한 칸이 낼 수 있는 전류가 줄면 나머지 칸도 제 실력을 내기 어려워요.",
      S=>array(4,1,S.shade),S=>[["줄 전류 예시",S.shade?"1 A":"3 A"]],choice("shade","둘째 칸",["햇빛","그늘"]),S=>S.shade?"둘째 칸이 1 A까지만 내면 줄 전체도 약 1 A로 제한돼요.":"네 칸이 각각 3 A를 내도 한 줄의 전류는 3 A예요.","우회로와 역방향 전류를 뺀 모형이에요. 실제 판에는 그늘진 구간을 돌아가는 다이오드를 달기도 해요.")
  ],[0,2,3,5,6]);

  // 0.50~2.50 eV 사이에 광자가 고르게 분포하는 가상 광원
  const toy=g=>({current:(2.5-g)/2,voltage:g-.3,eff:(2.5-g)*(g-.3)/3});
  const review=["구리","도핑한 규소","차가운 납","철"], facts=["부분 채운 띠","전자 수 조절","초전도","자구 정렬"];
  const limit=lesson("solar-limit","효율에는 한계가 있어요","햇빛의 에너지는 어디에서 얼마나 줄어들까요?","손실 쇼클리 콰이저 다중 접합 효율",{loss:0,small:8,gap:18,ideal:0,area:2,layers:0,material:0,answer:1},[
    step("손실 칠하기","들어온 100칸을 나눠 봐요","체로 모래를 거르듯 띠틈으로 빛이 갈려요. 통과한 빛, 초과 에너지의 열, 재결합 등으로 잃는 몫을 차례로 칠해 보세요.",
      S=>{const vals=[20,30,25,25],B=[],L=[];let at=-200;
        vals.forEach((v,i)=>{const b=part("bar","loss"+i,at+2*v,0,{w:4*v-2,d:85,h:65,m:i<S.loss?["navy","sun","violet"][i]:i===3&&S.loss===3?"green":"off"});
          B.push(b);L.push((i%2?under:above)(b,i<S.loss||S.loss===3?["통과 20","열 30","기타 25","전기 25"][i]:"?"));at+=4*v});
        return {B,L}},
      S=>[["남은 몫",[100,80,50,25][S.loss]+"칸"]],choice("loss","손실을 더해요",["시작","통과","+ 열","+ 기타"]),S=>["빛 100칸으로 시작해요.","작은 에너지의 빛 20칸을 못 써요.","턱을 넘고 남은 30칸도 열로 가요.","다른 손실 25칸을 더 빼면 전기는 25칸이에요."][S.loss],"손실을 나눠 보는 예시예요. 실제 비율은 재료와 햇빛에 따라 달라요."),
    step("낮은 턱","많이 받으면 전압도 클까요?","에너지가 0.5~2.5 eV에 고르게 퍼진 가상 광원을 써요. 턱을 낮추면 더 많은 광자가 쌍을 만들지만 한 쌍에서 꺼낼 에너지는 줄어요.",
      S=>barsView([toy(S.small/10).current,toy(S.small/10).voltage],["전류 비율","전압 (V)"],170),S=>[["쓸 광자",pct(toy(S.small/10).current)],["전압",volts(toy(S.small/10).voltage)]],slider("small","띠틈",6,15,1," eV",x=>x/10),S=>"전압을 띠틈 수치보다 0.3만큼 낮게 잡으면 "+volts(toy(S.small/10).voltage)+"예요.","광자 하나가 한 쌍을 만들고 쌍을 빠짐없이 모은다고 가정해요."),
    step("균형 찾기","높은 턱에서는 전류가 줄어요","같은 광원에서 전압과 전류의 곱을 키워 보세요. 들어온 빛의 전력 중 전기로 나온 비율이 <b>효율</b>이에요.",
      S=>{const a=toy(S.gap/10);return graph(seq(101,i=>Math.max(0,Math.min(1,(2.2-2.2*i/100)/2))),a.voltage/2.2,a.current,"가상 광원 · "+pct(a.eff),{vertical:"전류 비율",topTick:"1",endTick:"2.2"})},
      S=>[["전압",volts(toy(S.gap/10).voltage)],["전류 비율",pct(toy(S.gap/10).current)],["효율",(100*toy(S.gap/10).eff).toFixed(1)+"%"]],slider("gap","띠틈",6,24,1," eV",x=>x/10),S=>(S.gap===14?"이 모형의 최고점이에요.":S.gap>14?"전류가 아쉬워요. 턱을 낮춰 보세요.":"전압이 아쉬워요. 턱을 높여 보세요.")+" 평균 광자 에너지는 1.5 eV예요.","점마다 재료가 달라요. 가상 광원의 결과라 실제 햇빛에서의 한계와 달라요."),
    step("한 접합 한계","햇빛 아래서는 약 3분의 1이에요","햇빛을 모으지 않고 한 접합으로 받을 때 이상적인 효율의 상한을 <b>쇼클리·콰이저 한계</b>라고 해요. 빛을 다시 내는 재결합도 셈에 넣어요.",
      S=>barsView([33,32],["최적 부근","규소"],6,S.ideal),S=>[["이론 한계",S.ideal?"약 32%":"약 33%"]],choice("ideal","띠틈 비교",["약 1.34 eV","규소 1.12 eV"]),S=>S.ideal?"규소의 띠틈으로 계산한 상한도 최고값과 가까워요.":"표준 햇빛에서 가장 유리한 띠틈 부근이에요.","온도와 햇빛의 파장 분포에 따라 값이 조금씩 달라져요."),
    step("실제 판","넓이로 출력 전력을 어림해요","실제 판은 빛을 반사하고 전선에서도 열을 내요. 효율을 보통 20% 안팎으로 보고 1 m²에 1000 W가 들어오는 예를 계산해요.",
      S=>array(S.area,1),S=>[["입력",watts(S.area*1000)],["출력",watts(S.area*200)]],slider("area","판 넓이",1,4,1," m²"),S=>S.area+" × 1000 W × 0.2 = <b>"+watts(S.area*200)+"</b>예요. 그림 한 칸은 1 m²예요."),
    step("층 쌓기","빛의 에너지에 맞춰 나눠 받아요","그물코가 다른 체를 포개듯 띠틈이 다른 접합을 쌓아요. 이런 <b>다중 접합</b>은 한 접합의 한계를 넘을 수 있어요.",
      S=>{const a=cell("bottom",0,0,{w:205,d:152}),B=[a],L=[under(a,"작은 띠틈")];
        if(S.layers){const b={...cell("top",0,0,{w:205,d:152}),z:165};B.push(b);L.push(above(b,"큰 띠틈",{dy:-105}))}
        return {B,L,V:[[0,0,310]]}},
      S=>[["접합",S.layers+1+"층"]],choice("layers","빛이 위에서 와요",["한 층","두 층"]),S=>S.layers?"위층이 에너지가 큰 빛을 쓰고, 통과한 빛 중 일부를 아래층이 써요.":"작은 띠틈 한 층만 쓰면 파란빛의 에너지가 열로 많이 빠져요."),
    step("재료 맞히기","결정에서 장치까지 되짚어 봐요","원자 배열은 띠를 만들고 띠를 채운 전자는 전류를 만들어요. 전자들이 짝을 이루거나 작은 자석처럼 행동하는 일도 떠올려 보세요.",
      S=>{const a=part("chip","sample",0,0,{m:["card","acc","steel","navy"][S.material]});return {B:[a],L:[under(a,review[S.material]),above(a,facts[S.answer],{dy:-74,tone:S.material===S.answer?"ok":"bad"})]}},
      S=>[["판정",S.answer===S.material?"맞았어요":"다시 도전"]],S=>picks("재료","material",review,S.material)+picks("특징","answer",facts,S.answer),S=>S.material===S.answer?["구리는 전자가 옮겨 갈 가까운 빈자리가 있어요.","인을 넣으면 움직이는 전자가 늘어요.","약 7.2 K 아래의 납은 자기장과 전류가 작으면 저항이 사라져요.","철은 자구가 한쪽을 향할수록 자석이 돼요."][S.material]:"고른 특징은 "+review[S.answer]+"에 더 잘 맞아요.")
  ],[0,2,3,5,6]);
  limit.steps[0].legend=EX;
  return [pn,led,white,solar,ivLesson,limit];
})();
