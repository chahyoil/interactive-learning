"use strict";
// 눈금이 있는 시료 통. 빛나는 점은 형광 표지를 나타내요.
SIZE.analysis2Cell=[72,72,138];
ART.analysis2Cell=(w,d,h,o)=>{
  const m=o.colors||MAT[o.m||"teal"], u=h*.74;
  return cube(0,0,0,w,d,7,MAT.steel)+cube(0,0,7,w,d,u-7,m)
    +'<g opacity=".38">'+cube(0,0,u,w,d,h-u,MAT.white)+'</g>'
    +onT(4,4,w-8,d-8,h,m[0])+onF(6,12,5,u-14,d,"#ffffff88")
    +seq(5,i=>onF(w-18,20+i*16,i%2?8:14,2,d,"#fff")).join("")
    +seq(o.dots||0,i=>ico("star","F",22+i%2*21,d,23+Math.floor(i/2)*21,13,"#ffef86",2,"#ffef86")).join("");
};

const [CALIB,UVVIS,FLUOR,NMR_]=(()=>{
  const f=v=>+v.toFixed(2), cell=(x,m,dots=0,id="cell")=>part("analysis2Cell",id,x,0,{m,dots});
  const live=(control,t)=>ctl(control)+"<p>"+t+"</p>";
  const choose=(S,label,opts,t)=>live(picks(label,"v",opts,S.v),t);
  const slide=(S,label,a,b,d,unit,t)=>live(range(label,"v",S.v,a,b,d,S.v+unit,a+unit,b+unit),t);
  const step=(n,h,b,v,c,hud,scene,r)=>({n,h,k:"직접 해보기",b:"<p>"+b+"</p>",v,c,hud,scene,r});
  function lesson(id,title,sub,key,goals,steps,legend=EX){
    return {id,title,sub,key,legend,goals,steps,init:()=>({step:0}),acts:{},
      enter:S=>{S.v=steps[S.step].v;},hud:S=>steps[S.step].hud(S)};
  }
  // 가로축을 정면에서 보도록 투영해요. 좌표는 0~1로 맞춰요.
  const pt=(u,v)=>[300*u-150,150-300*u,220*v];
  function plot(left,right,vertical,ticks=10){
    const L=[[0,0,left,39],[1,0,right,39],[0,1,vertical,-32]].map(([u,v,text,dy],i)=>{
      const [x,y,z]=pt(u,v); return {id:"axis"+i,x,y,z,text,dy};
    });
    return {B:[],L,W:[{p:[pt(0,1),pt(0,0),pt(1,0)],tone:"solid"},
      ...seq(ticks-1,i=>({p:[pt((i+1)/ticks,0),pt((i+1)/ticks,.025)],tone:"mute"}))]};
  }
  function dot(g,id,u,v,tone="sun"){
    const [x,y,z]=pt(u,v);
    g.B.push({id,...WHEEL,x:x-9,y:y-2,z:z-9,w:18,d:4,h:18,tone});
  }
  const trace=(g,fn,tone="acc")=>g.W.push({p:seq(401,i=>pt(i/400,fn(i/400))),tone});
  const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
  function barsView(vals,names,unit=1){
    const B=chart(vals,{unit,sp:180,w:80,d:72,tone:i=>["acc","sun","teal"][i]});
    return {B,L:B.flatMap((b,i)=>[above(b,String(f(vals[i]))),under(b,names[i])]),V:[[0,0,210]]};
  }

  const absorb=t=>f(Math.log10(100/t));
  more(KEEP["beer"],{init:{trans:25,layers:2},goals:[["투과율을 흡광도로 바꾸기",0],["통을 겹쳐 보기",1]],steps:[
    {n:"투과율",k:"직접 해보기",h:"남은 빛에서 거꾸로 계산해요",legend:SIM,
     b:"<p>처음 빛 중 통과한 몫을 <b>투과율</b>이라고 해요. 100%에서 10%, 다시 1%로 줄이면 흡광도는 어떻게 바뀔까요?</p>",
     c:S=>live(range("투과율","trans",S.trans,1,100,1,S.trans+"%","1%","100%"),"A = log₁₀(100 ÷ "+S.trans+") ≈ <b>"+absorb(S.trans)+"</b>"),
     hud:S=>[["통과",S.trans+"%"],["흡광도",absorb(S.trans),1]],
     scene:S=>barsView([100,S.trans],["처음 빛","남은 빛"],2)},
    {n:"통 겹치기",k:"직접 해보기",h:"절반씩 통과하면 얼마나 남죠?",legend:"통 하나가 빛의 절반을 통과시키는 가상 예시예요.",
     b:"<p>같은 용액을 담은 통을 연달아 놓아요. 다음 통에는 앞 통을 빠져나온 빛만 들어가요. 통 벽에서 반사되는 빛은 무시해요.</p>",
     c:S=>live(pickN("통 개수","layers",[1,2,3],S.layers,"개"),"통과한 비율은 곱하고 흡광도는 더해요. A ≈ 0.301 × "+S.layers+" ≈ <b>"+absorb(100/2**S.layers)+"</b>"),
     hud:S=>[["남은 빛",100/2**S.layers+"%",1]],
     scene:S=>{
       const B=seq(S.layers,i=>cell((i-(S.layers-1)/2)*160,"teal",0,"tube"+i));
       return {B,L:B.map((b,i)=>under(b,100/2**(i+1)+"%")),W:B.slice(1).map((b,i)=>link(B[i],b,{z:60,flow:go2()}))};
     }}
  ]});

  // 표준 용액과 눈금
  const slope=S=>S.step===2?S.v:.2;
  function calibration(S){
    const s=S.step,v=S.v,k=slope(S),limit=s===4?6:4,base=s===5&&!v? 0.1:0;
    const g=plot("0",limit+" mmol/L","A",limit);
    for(let i=1;i<5;i++) g.W.push({p:[pt(0,i/5),pt(.02,i/5)],tone:"solid"});
    const Y=i=>k*i+base;
    for(let i=0;i<=4;i++){
      if(s===1&&i>v) break;
      dot(g,"std"+i,i/limit,s===6&&i===3? 0.85:Y(i),s===6&&i===v?"sun":"acc");
    }
    if(s!==1||v===4) g.W.push({p:[pt(0,base),pt(4/limit,Y(4))],tone:"acc"});
    if(s===3){
      g.W.push({p:[pt(0,v),pt(v/.8,v),pt(v/.8,0)],tone:"sun",arrow:1});
      dot(g,"read",v/.8,v);
    }
    if(s===4){
      const curve=i=>i<=4? 0.2*i:.8+.12*(1-Math.exp(4-i));
      trace(g,u=>curve(u*6)); dot(g,"read",v/6,curve(v),v>4?"bad":"sun");
    }
    if(s===5) dot(g,"read",.625,.5+base);
    return g;
  }
  const cal=lesson("calibration","눈금 곡선 그리기","색소 농도를 아는 용액으로 나만의 자를 만들어요.","표준 용액 검량선 검정선 기울기 바탕",
    [["표준점으로 선 긋기",1],["기울기로 농도 읽기",3],["눈금이 맞는지 확인하기",6]],[
    step("아는 농도","자의 눈금부터 만들어요","길이를 재려면 자가 필요하죠. 농도가 정확히 알려진 <b>표준 용액</b>을 같은 통과 파장으로 재서 눈금을 만들어요.",1,
      S=>slide(S,"농도",0,4,1," mmol/L",S.v?"이 용액의 흡광도 A는 "+f(.2*S.v)+"예요.":"색소가 없는 바탕이에요."),
      S=>[["흡광도",f(.2*S.v),1]],S=>{
        const B=seq(5,i=>cell((i-2)*136,["white","steel","teal","acc","navy"][i],0,"tube"+i));
        return {B,L:B.map((b,i)=>i===S.v?above(b,"A "+f(i*.2),{tone:"sun"}):under(b,i+" mmol/L"))};
      }),
    step("점 찍기","점을 찍고 선을 그어요","가로는 농도, 세로는 흡광도예요. 둘의 관계를 그린 <b>검량선</b>을 앞에서 검정선이라고도 불렀어요.",0,
      S=>slide(S,"마지막으로 찍을 농도",0,4,1," mmol/L",S.v===4?"다섯 점을 지나는 직선을 그었어요.":"4까지 옮겨 직선을 완성해 보세요."),
      S=>[["점",S.v+1+"개"],["마지막 A",f(.2*S.v),1]],calibration),
    step("기울기","더 가파르면 무엇이 달라질까요?","농도가 1 mmol/L 늘 때 A가 늘어나는 양이 이 직선의 <b>기울기</b>예요. 파장을 바꾸면 기울기도 달라질 수 있어요.",.15,
      S=>slide(S,"기울기",.1,.25,.05,"","농도 4에서 A = "+slope(S)+" × 4 = "+f(4*slope(S))+"예요."),
      S=>[["기울기",slope(S),1]],calibration),
    step("거꾸로 읽기","두 눈금 사이도 읽어 봐요","바탕을 뺀 직선이 원점을 지나고 기울기는 0.2예요. 미지 시료의 A에서 선까지 간 뒤 아래로 내려가요.",.5,
      S=>slide(S,"시료의 A",.1,.8,.05,"",S.v+" ÷ 0.2 = <b>"+f(S.v/.2)+" mmol/L</b>"),
      S=>[["농도",f(S.v/.2)+" mmol/L",1]],calibration),
    step("범위 밖","직선은 어디까지 맞을까요?","진한 쪽에서 곡선이 휘는 시료예요. 직선을 그대로 늘여 쓰면 같은 농도에서 예상한 A보다 작게 나와요.",5,
      S=>slide(S,"농도",1,6,1," mmol/L",S.v>4?"묽혀서 직선 구간에서 잰 뒤 묽힌 배수를 곱해요.":"표준점으로 확인한 구간 안이에요."),
      S=>[["직선 범위","0~4"],["판정",S.v>4?"범위 밖":"범위 안",1]],calibration),
    step("바탕 빼기","색소 없이도 빛이 줄어요","용매와 통만으로 A가 0.1이에요. 표준 용액과 미지 시료에서 같은 <b>바탕값</b>을 한 번씩 빼 보세요.",0,
      S=>choose(S,"바탕 처리",["빼기 전","뺀 뒤"],S.v?"(0.6 − 0.1) ÷ 0.2 = 2.5 mmol/L예요.":"직선이 0.1에서 시작해요. 바로 0.2로 나누면 농도를 높게 잡아요."),
      S=>[["시료 A",S.v? 0.5:.6,1],["시작점",S.v?0:.1]],calibration),
    step("튀는 점","어느 용액을 다시 잴까요?","다른 날에 같은 눈금을 확인했어요. 지난번 직선에서 멀리 떨어진 점을 골라 보세요.",2,
      S=>choose(S,"농도 (mmol/L)",["0","1","2","3","4"],S.v===3?"예상은 0.6인데 0.85예요. 용액을 만든 기록과 통을 확인하고 다시 재요.":"이 점은 직선 위에 있어요."),
      S=>[["선택한 A",S.v===3? 0.85:f(.2*S.v),1]],calibration)
  ],EX+" 그래프의 세로 한 칸은 흡광도 0.2예요.");

  const colors=["파랑","초록","빨강"],seen=["노랑","자홍","청록"],wave=[450,530,650];
  const peak=S=>S.step===3?410+40*S.v:S.step===4?[450,610][S.v]:530;
  const nm=S=>S.step===1?S.v:S.step===2?wave[S.v]:peak(S);
  const absorption=(S,n)=>.05+.85*bell(n,peak(S),48);
  function spectrum(S){
    const g=plot("400","700 nm","A",6),u=(nm(S)-400)/300,a=absorption(S,nm(S));
    trace(g,t=>absorption(S,400+t*300));
    g.W.push({p:[pt(u,0),pt(u,a)],tone:"sun"}); dot(g,"probe",u,a);
    if(S.step===4){
      const b=cell(0,["sun","acc"][S.v]);
      b.z=-205; g.B.push(b);
    }
    return g;
  }
  const read=S=>[["파장",nm(S)+" nm"],["흡광도",f(absorption(S,nm(S))),1]];
  const uv=lesson("uvvis","색깔이 어디서 사라질까","백색광에서 사라진 색을 찾아 흡수 곡선을 읽어요.","자외선 가시광선 보색 공액 지시약 DNA 단색화 장치",
    [["흡수한 색과 보이는 색",0],["봉우리 파장 찾기",2],["시료에 맞는 빛 고르기",6]],[
    step("남은 색","흰빛에서 한 색을 빼 봐요","무대 조명 세 개가 합쳐져 흰빛이 된다고 해 봐요. 한 색을 흡수하면 남은 두 빛이 합쳐져 <b>보색</b>으로 보여요.",0,
      S=>choose(S,"흡수할 빛",colors,colors.filter((_,i)=>i!==S.v).join(" + ")+" → <b>"+seen[S.v]+"</b>"),
      S=>[["흡수",colors[S.v]],["통과한 빛",seen[S.v],1]],S=>{
        const b=cell(110,"white"),B=[b],W=[];
        b.colors=[["#fff59a","#f6d528","#dbae13"],["#ffa1ec","#e842bb","#b92895"],["#84f7f3","#21c7cb","#138e9c"]][S.v];
        ["acc","green","bad"].forEach((m,i)=>{
          const lamp=part("bar","lamp"+i,-190,(i-1)*130,{m,w:60,d:45,h:80});
          B.push(lamp); W.push(link(lamp,b,{turn:"m",z:42,flow:go2(1.6,["acc","ok","bad"][i])}));
        });
        const out=part("pad","out",300,0,{w:75,d:85}); B.push(out);
        ["acc","green","bad"].filter((m,i)=>i!==S.v).forEach((m,i)=>{
          B.push(part("bar","beam"+i,222,0,{w:150,d:15,h:12,m,z:40+i*24}));
        });
        return {B,W,L:[above(b,"용액"),under(out,seen[S.v])]};
      },"실제 색은 여러 파장이 섞여 정해져요. 그림의 색은 가까운 색으로 표시했어요."),
    step("흡수 곡선","빛의 파장을 훑어 봐요","파장마다 흡광도 A를 재서 이으면 <b>흡수 곡선</b>이 돼요. 노란 점을 옮겨 빛이 가장 많이 줄어드는 곳을 찾아요.",450,
      S=>slide(S,"파장",400,700,10," nm",S.v===530?"봉우리 꼭대기예요.":S.v<530?"더 긴 파장 쪽에 꼭대기가 있어요.":"더 짧은 파장 쪽에 꼭대기가 있어요."),read,spectrum),
    step("파장 선택","작은 농도 차이를 보려면?","다른 물질이 방해하지 않는 묽은 용액이에요. 같은 농도 변화에 A가 가장 크게 변할 파장을 골라요.",2,
      S=>choose(S,"비출 빛",wave.map(n=>n+" nm"),S.v===1?"530 nm에서 흡수가 가장 커서 작은 차이도 잘 드러나요.":"곡선에서 더 높은 곳을 찾아보세요."),read,spectrum),
    step("전자 계단","이중 결합이 이어지면요?","단일 결합과 이중 결합이 번갈아 있는 <b>공액</b> 구조예요. 이 예에선 길어질수록 전자의 에너지 계단 간격이 좁아져요.",2,
      S=>slide(S,"공액 사슬 모형",1,6,1,"칸","간격이 좁을수록 에너지가 작은 긴 파장의 빛을 흡수해요."),
      S=>[["봉우리",peak(S)+" nm",1]],spectrum,"빛의 에너지와 전자 계단의 관계는 quantum 앱에서 살펴봐요."),
    step("지시약","같은 색소가 색을 바꿔요","산성인지 염기성인지에 따라 분자 모습이 달라지는 <b>지시약</b>이에요. 빛을 흡수하는 자리도 옮겨 가요.",0,
      S=>choose(S,"용액",["산성","염기성"],S.v?"주황빛 부근을 흡수해 파랗게 보여요.":"파란빛 부근을 흡수해 노랗게 보여요."),
      S=>[["봉우리",peak(S)+" nm",1]],spectrum),
    step("자외선","눈에 안 보이는 빛도 써요","DNA의 염기는 260 nm 부근에서, 단백질의 일부 아미노산은 280 nm 부근에서 자외선을 잘 흡수해요.",0,
      S=>choose(S,"따로 준비한 시료",["DNA","단백질"],"두 막대의 높이는 파장별 A예요. 한 파장만으로 물질의 정체를 확정하긴 어려워요."),
      S=>[["주로 재는 파장",S.v?"280 nm":"260 nm",1]],S=>barsView(S.v?[.4,.8]:[.9,.5],["260 nm","280 nm"],220)),
    step("빛 고르기","좁은 틈으로 한 띠만 보내요","빛을 여러 파장으로 펼치고 좁은 틈으로 원하는 부분만 보내는 <b>단색화 장치</b>예요. 틈을 넓혀 보세요.",0,
      S=>choose(S,"출구 틈",["좁게","넓게"],S.v?"빛은 많이 오지만 이웃 파장도 섞여요.":"좁은 파장 띠만 남고 빛의 양은 줄어요."),
      S=>[["통과하는 띠",S.v?"넓음":"좁음",1]],S=>{
        const gap=S.v?100:24,B=[cell(240,"violet")];
        for(const j of [-1,1]) B.push(part("bar","slit"+j,30,j*(gap/2+58),{w:14,d:116,h:150,m:"navy"}));
        ["violet","acc","green","sun","bad"].forEach((m,i)=>{
          const y=(i-2)*36;
          B.push(part("bar","ray"+i,-110,y,{w:260,d:12,h:10,m,z:72}));
          if(Math.abs(y)<gap/2) B.push(part("bar","pass"+i,122,y,{w:164,d:12,h:10,m,z:72}));
        });
        return {B,L:[above(B[0],"시료"),under(B[2],"출구 틈")]};
      })
  ],EX+" 파장별 A와 곡선은 단순화한 가상 값이에요.");

  const prints=[[.13,.38,.65,.78],[.13,.31,.48,.78],[.18,.38,.65,.91]];
  more(KEEP["spectra"],{init:{finger:1,fire:0},goals:[["지문 영역 대조하기",0],["불꽃의 혼합선 읽기",1]],steps:[
    {n:"지문 영역",k:"직접 해보기",h:"작은 봉우리까지 맞춰 봐요",legend:"1500~500 cm⁻¹ 구간을 단순화한 가상 무늬예요.",
     b:"<p>적외선에서 여러 떨림이 복잡하게 얽힌 곳을 <b>지문 영역</b>이라고 해요. 위 시료와 아래 후보의 봉우리 자리를 견줘요.</p>",
     c:S=>live(picks("비교할 후보","finger",["가","나","다"],S.finger),S.finger===0?"네 자리가 다 맞아요. 다른 구간도 확인해요.":"일부만 맞아요. 양 끝과 가운데를 따로 살펴보세요."),
     hud:S=>[["일치",prints[S.finger].filter(x=>prints[0].includes(x)).length+" / 4",1]],
     scene:S=>{
       const g=plot("1500","500 cm⁻¹","흡수");
       [S.finger,0].forEach((j,i)=>trace(g,t=>.5*i+prints[j].reduce((a,x,k)=>a+(.25+.12*(k%2))*bell(t,x,.018),0),i?"acc":"sun"));
       return g;
     }},
    {n:"섞인 불꽃",k:"직접 해보기",h:"불꽃에 두 선이 보여요",legend:"가시광선 중 대표선만 그렸어요. 가까운 선은 합쳤어요.",
     b:"<p>위는 불꽃에서 나온 빛, 아래는 고른 원소의 빛이에요. 불꽃 색 하나로 판단하지 말고 밝은 선을 빠짐없이 설명해 보세요.</p>",
     c:S=>live(picks("불꽃 속 원소","fire",["나트륨","리튬","둘 다"],S.fire),["671 nm 선이 남아요.","589 nm 선이 남아요.","두 원소의 선이 한 자리씩 맞아요."][S.fire]),
     hud:()=>[["불꽃","589 · 671 nm"]],
     scene:S=>{
       const B=[];
       [[589,671],[[589],[671],[589,671]][S.fire]].forEach((a,i)=>{
         const z=140-i*140; B.push({id:"band"+i,x:-220,y:-10,z,w:440,d:10,h:70,tone:"dark"});
         a.forEach(n=>B.push({id:"line"+i+n,x:-220+(n-400)*1.45,y:0,z,w:7,d:4,h:70,tone:n===589?"sun":"bad"}));
       });
       return {B,L:[above(B[0],"불꽃"),under(B[3],"비교선")]};
     }}
  ]});

  // 형광 세기는 상대 눈금이에요.
  const intensity=S=>[0,0,S.v,S.v*8,S.v*80,80/(1+S.v),[0,80,0][S.v]][S.step];
  function glow(S){
    const I=intensity(S),on=S.step===2?S.v>0:S.step!==6||S.v!==2;
    const lamp=part("bar","lamp",-210,0,{h:105,m:on?"acc":"off"});
    const emitted=S.step===6&&S.v===0?80:I;
    const sample=cell(0,emitted?"green":"navy",Math.ceil(emitted/13));
    const detector=part("bar","det",0,205,{h:18+I*1.6,m:I?"sun":"steel"});
    const B=[lamp,sample,detector],W=[],L=[above(lamp,on?"비추는 빛":"불 꺼짐"),under(detector,"검출기")];
    if(on) W.push(link(lamp,sample,{z:55,flow:go2(1.2,"acc")}));
    if(S.step===6){
      const filter=part("bar","filter",0,105,{w:78,d:9,h:85,m:S.v?"green":"acc"});
      B.push(filter);
      if(emitted) W.push(link(sample,filter,{z:40,flow:go2()}));
      if(I) W.push(link(filter,detector,{z:40,flow:go2()}));
    }else if(I) W.push(link(sample,detector,{turn:"y",z:15,flow:go2(2,"sun",Math.ceil(I/20))}));
    if(S.step===5){
      const q=part("bar","heat",205,0,{h:8+(80-I)*2,m:"bad"});
      B.push(q); L.push(under(q,"줄어든 몫"));
    }
    if(S.step===4){
      const target=cell(200,"steel",0,"ref"); B.push(target); L.push(under(target,"표지 없음"));
    }
    return {B,L,W,V:[[0,205,190]]};
  }
  const signal=S=>[["형광 세기",f(intensity(S)),1]];
  const fluor=lesson("fluorescence","빛을 받아 다시 내놓기","어두운 곳에서 빛나는 표지를 따라가 봐요.","형광 들뜸 방출 소광 표지",
    [["흡수와 방출 구별하기",1],["작은 신호 읽기",3],["형광이 줄어드는 까닭",5],["측정 조건 맞추기",6]],[
    step("빛 한 번","전자 계단을 오르내려요","공을 들어 올리듯 빛이 전자를 높은 에너지 상태로 올려요. 잠시 뒤 낮은 상태로 돌아오며 내는 빛이 <b>형광</b>이에요.",0,
      S=>choose(S,"순서대로 눌러 보세요",["흡수","일부 손실","방출"],["빛을 받아 위 계단에 올라갔어요.","에너지 일부가 주변의 열로 흩어져요.","남은 차이만큼 빛을 내고 내려왔어요."][S.v]),
      S=>[["전자 상태",["높음","중간","처음 위치"][S.v],1]],S=>{
        const g={B:[],W:[],L:[]},levels=[0,155,230];
        levels.forEach(z=>g.W.push({p:[[-120,120,z],[120,-120,z]],tone:"solid"}));
        const z=[230,155,0][S.v];
        g.B.push({id:"electron",...CYL,x:-16,y:-16,z,w:32,d:32,h:15,tone:"sun"});
        g.W.push({p:[[60,-60,[0,230,155][S.v]],[60,-60,z]],tone:S.v===1?"bad":"acc",arrow:1});
        return g;
      }),
    step("긴 파장","어느 빛이 더 길까요?","빛 한 알의 에너지가 작을수록 파장이 길어요. 450 nm 빛을 받고 에너지를 조금 잃은 뒤 나올 빛을 골라요.",1,
      S=>choose(S,"나오는 빛",["400 nm","450 nm","520 nm"],["들어간 빛보다 에너지가 커요.","에너지 손실이 없는 경우예요.","맞아요. 보통 형광은 받은 빛보다 파장이 길어요."][S.v]),
      S=>[["선택", [400,450,520][S.v]+" nm",1]],S=>{
        const g={B:[],L:[],W:[]};
        [450,[400,450,520][S.v]].forEach((n,i)=>{
          const z=180-i*180;
          g.W.push({p:seq(241,j=>{const x=j*1.2-144;return [x,-x,z+42*Math.sin(j/240*2*Math.PI*2400/n)];}),tone:i?"sun":"acc"});
          g.L.push({id:"wave"+i,x:0,y:0,z,dy:-77,text:(i?"선택 ":"흡수 ")+n+" nm"});
        });return g;
      }),
    step("불 켜기","빛을 끄면 어떻게 되나요?","푸른빛을 비추고 옆에서 형광을 받아요. 묽은 시료에서 비추는 빛의 세기만 바꿔 보세요.",60,
      S=>slide(S,"비추는 세기",0,100,10,"%",S.v?"이 범위에선 비추는 빛이 두 배면 형광도 두 배예요.":"빛을 끄면 형광은 아주 빠르게 사라져요."),signal,glow),
    step("작은 양","어두운 밤에 반딧불을 찾아요","옆에서 보면 곧장 지나가는 빛을 피할 수 있어요. 바탕의 흔들림이 3눈금 정도일 때 표지의 양을 바꿔 봐요.",1,
      S=>slide(S,"표지의 양",0,10,1,"칸",S.v?"형광 "+intensity(S)+"눈금은 바탕의 흔들림보다 커요.":"표지가 없어서 형광도 없어요."),signal,
      S=>barsView([3,intensity(S)],["바탕 흔들림","형광"],2.5)),
    step("표지 붙이기","찾을 곳에 작은 등을 달아요","찾고 싶은 단백질에만 붙는 분자에 형광 색소를 달아요. 이런 꼬리표가 <b>형광 표지</b>예요.",0,
      S=>choose(S,"같은 단백질에",["표지 없이","표지 붙이기"],S.v?"붙지 않은 표지를 씻어 낸 뒤 남은 빛을 봐요.":"이 예에서는 단백질만으로는 측정하는 색의 빛이 안 나와요."),signal,glow),
    step("빛이 줄 때","양은 같은데 덜 빛나요","빛을 내기 전에 다른 분자와 부딪쳐 에너지를 넘기기도 해요. 이렇게 형광이 약해지는 현상을 <b>소광</b>이라고 해요.",1,
      S=>slide(S,"방해 분자의 농도",0,4,1,"칸","형광 = 80 ÷ (1 + "+S.v+") = "+f(intensity(S))+"눈금이에요."),signal,glow,"충돌로 소광이 일어나는 한 가지 경우를 단순화했어요."),
    step("조건 맞추기","어느 빛을 받아야 할까요?","450 nm로 비추면 520 nm에서 강하게 빛나는 표지예요. 검출기 앞에 원하는 빛만 통과시키는 필터를 놓아요.",0,
      S=>choose(S,"비추기 / 받기 (nm)",["450 / 450","450 / 520","끔 / 520"],["비춘 빛이 흩어져 들어올 수 있어요.","형광을 골라 받았어요. 비교할 때도 같은 설정을 써요.","먼저 표지가 빛을 받아야 해요."][S.v]),signal,glow)
  ],EX+" 형광 세기는 가상 눈금이고 점은 밝기를 나타내요.");

  // 수소 핵자기 공명
  function magnetic(S){
    const pulse=S.step===1,field=pulse||S.v,tilt=pulse&&S.v;
    const B=[part("pad","base",0,0,{w:420,d:130})],W=[];
    for(let i=0;i<7;i++){
      const x=(i-3)*54,dir=field?(i%2?-1:1):Math.cos(i*2);
      const angle=field?(tilt?Math.PI/2:0):i*2;
      const dx=field?(tilt?dir*34:0):34*Math.sin(angle),dz=tilt?0:dir*44;
      B.push({id:"nuc"+i,...CYL,x:x-13,y:-13,z:79,w:26,d:26,h:22,tone:i%2?"dark":"sun"});
      W.push({p:[[x-dx,0,90-dz],[x+dx,0,90+dz]],tone:"acc",arrow:1,over:1});
    }
    if(field) W.push({p:[[-250,0,20],[-250,0,190]],tone:"bad",arrow:1});
    return {B,W,V:[[190,0,180],[-260,0,190]]};
  }
  const areas=[2,4,6];
  function resonance(S){
    const g=plot("5","0 ppm","신호",5),s=S.step;
    const group=(ppm,weights,amp,tone)=>{
      const x=1-ppm/5;
      const width=.034*(weights.length-1)/2+.04;
      g.W.push({tone,p:seq(101,j=>{
        const t=x+width*(j/50-1);
        return pt(t,weights.reduce((a,w,i)=>a+amp*w*bell(t,x+(i-(weights.length-1)/2)*.034,.009),0));
      })});
    };
    if(s===2) group(S.v,[1],.84,"acc");
    if(s===3){group(3.6,[1],.3,"acc");group(1.2,[1],areas[S.v]*.15,"sun");}
    if(s===4) group(2.5,[[1],[1,1],[1,2,1],[1,3,3,1]][S.v],.9/[1,1,2,3][S.v],"acc");
    if(s===5){
      group(3.6,[1,3,3,1],.15,S.v===1?"sun":"acc");
      group(1.2,[1,2,1],.45,S.v===0?"sun":"acc");
    }
    return g;
  }
  const nmr=lesson("nmr","자석 속에서 원자핵이 내는 신호","수소 원자핵이 보내는 신호로 분자의 이웃을 찾아요.","핵자기 공명 수소 화학적 이동 적분 다중선 MRI",
    [["자기장과 전파",1],["신호 위치와 넓이",3],["이웃 수로 분자 찾기",5],["MRI와 연결하기",6]],[
    step("작은 자석","자기장을 걸어 봐요","수소 원자핵은 작은 나침반처럼 자기장에 반응해요. 자기장을 걸면 두 에너지 상태 중 낮은 쪽이 조금 더 많아요.",0,
      S=>choose(S,"자기장",["끄기","켜기"],S.v?"빨간 화살표 방향으로 작은 차이가 남아요.":"제각각이라 전체로 보면 한쪽으로 치우치지 않아요."),
      S=>[["자기장",S.v?"있음":"없음"]],magnetic,"화살표는 방향을 설명하는 그림이에요. 실제 두 상태의 수 차이는 그림보다 훨씬 작아요."),
    step("전파","그네처럼 박자를 맞춰요","알맞은 진동수의 전파로 핵의 전체 자화 방향을 기울여요. 이런 반응을 이용하는 방법이 <b>핵자기 공명</b>이에요.",0,
      S=>choose(S,"전파의 진동수",["멀리 벗어남","공명에 맞춤"],S.v?"옆으로 기운 자화가 돌면서 코일에 전기 신호를 만들어요.":"박자가 달라 거의 기울지 않아요."),
      S=>[["반응",S.v?"큼":"작음",1]],magnetic),
    step("신호 위치","전자가 자기장을 가려요","주변 전자가 자기장을 가려 주는 정도에 따라 신호 자리가 달라져요. 기준과의 차이를 <b>화학적 이동</b>이라고 해요.",1.2,
      S=>live(range("화학적 이동","v",S.v,.5,4.5,.1,S.v+" ppm","0.5","4.5")+pickN("위치 바로 고르기","v",[1.2,3.6],S.v," ppm"),S.v>=3?"이 예에서 덜 가려진 수소는 왼쪽에 있어요.":"그래프 눈금은 왼쪽으로 갈수록 커져요. 3.6 ppm을 골라 보세요."),
      S=>[["위치",S.v+" ppm",1]],resonance),
    step("넓이","수소 수는 넓이에 비례해요","왼쪽 넓이 2가 수소 1개에 해당해요. 오른쪽 노란 봉우리의 넓이를 바꿔 수소 수를 구해요.",1,
      S=>choose(S,"오른쪽 넓이",areas,areas[S.v]+" ÷ 2 = 수소 <b>"+areas[S.v]/2+"개</b>에 해당해요."),
      S=>[["수소 수의 비","1 : "+areas[S.v]/2,1]],resonance,"두 봉우리의 폭은 같게 그렸어요. 실제로는 높이만 보지 않고 신호 아래 넓이를 구해요."),
    step("이웃 수소","한 봉우리가 갈라져요","옆 탄소에 붙은 동등한 수소 n개와 약하게 영향을 주고받으면 한 신호가 <b>n + 1</b>개 선으로 갈라질 수 있어요.",2,
      S=>slide(S,"이웃 수소",0,3,1,"개",S.v+" + 1 = "+(S.v+1)+"개 선이에요. 선이 갈라져도 같은 무리의 신호예요."),
      S=>[["선의 수",S.v+1,1]],resonance),
    step("분자 추리","세 줄과 네 줄을 짝지어요","오른쪽은 세 줄에 넓이 3, 왼쪽은 네 줄에 넓이 2예요. 이 두 수소 무리만 있는 분자를 골라요.",0,
      S=>choose(S,"후보",["CH₃Cl","CH₃CH₂Cl","CH₃CH₃"],["수소가 한 무리뿐이에요.","CH₃ 옆에 수소 2개, CH₂ 옆에 3개라서 맞아요.","양쪽 수소가 동등해 한 무리로 보여요."][S.v]),
      S=>[["왼쪽 : 오른쪽","2 : 3"],["판정",S.v===1?"일치":"다시 비교",1]],resonance),
    step("병원 MRI","어디서 온 신호일까요?","MRI는 주로 몸속 물과 지방의 수소 신호를 받아요. 위치에 따라 자기장을 조금씩 달리하면 신호에 위치 정보가 실려요.",0,
      S=>choose(S,"위치에 따른 자기장",["같게","조금씩 다르게"],S.v?"같은 종류의 수소도 위치에 따라 다른 진동수로 반응해요.":"이 조건만으로는 같은 종류의 수소가 있는 위치를 가리기 어려워요."),
      S=>[["위치별 진동수",S.v?"다름":"같음",1]],S=>barsView(S.v?[90,100,110]:[100,100,100],["왼쪽","가운데","오른쪽"],1.7),
      "막대는 위치별 진동수를 가상 눈금으로 나타내요. MRI 기기의 구조는 medical 앱에서 살펴봐요.")
  ],EX+" 수소 신호의 위치와 갈라진 간격은 설명용이에요.");
  return [cal,uv,fluor,nmr];
})();
