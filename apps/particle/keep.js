/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

// 화면에서 가로·세로 눈금이 같은 단면. 깊이가 다른 물체도 같은 눈금에 맞춰요.
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const xy=(u,v)=>[u/(2*C),-u/(2*C),170+v];
const tag=(id,u,v,text,tone="")=>{const [x,y,z]=xy(u,v);return {id,x,y,z,dy:0,text,tone};};
const path2=(points,tone="solid",arrow=0)=>({p:points.map(p=>xy(...p)),tone,arrow});
const ring2=(u,v,r)=>seq(65,i=>[u+r*Math.cos(i*Math.PI/32),v+r*Math.sin(i*Math.PI/32)]);
// 단면은 투영 후에도 원이 되도록 기울기를 보정해요.
function disc(id,u,v,r,tone,depth=0){
  return prism(id,ring2(u,v,r).slice(0,-1).map(([a,b])=>[a/C+depth,170+b+a/(2*C)+depth]),
    {y:depth-2,t:2,tone});
}
function bead(id,u,v,r,tone="",face="",rot=0){
  const [x,y,z]=xy(u,v),d=Math.min(12,r*.42);
  return {...WHEEL,id,x:x-r,y:y-d,z:z-r,w:2*r,d,h:2*r,tone,face,fs:Math.min(22,r*.82),rot};
}
const frame=(w=245,h=145)=>[xy(-w,-h),xy(w,h)];
const initial=f=>({init:()=>({step:0,...f()}),enter:S=>{Object.assign(S,f());}});
const fmt=n=>Math.round(n).toLocaleString("ko-KR");
const tryIt="직접 해보기";
const scaleNote="입자 크기와 거리는 알아보기 쉽게 바꿨어요.";

/* 1. 금박을 통과하는 알파 입자 */
const L1=(()=>{
  // 무차원 쿨롱 반발 a = 8r/|r|³. 속도 베를레 적분, 초기 속력 1.
  function trace(b,scale=1,zoom=1){
    let x=-220,y=b,vx=1,vy=0;
    const p=[],times=[],dt=.5*scale,half=()=>{const k=4*scale*dt/Math.hypot(x,y)**3;vx+=k*x;vy+=k*y;};
    for(let i=1;i<=1200/scale;i++){
      half(); x+=vx*dt; y+=vy*dt; half();
      if(Math.abs(x*zoom)<=220&&Math.abs(y*zoom)<=170&&(i%Math.round(6/scale)===0||Math.hypot(x,y)<25*scale)){
        p.push([x*zoom,y*zoom]);times.push(i*dt);
      }
      if(Math.abs(x)>220||Math.abs(y)>156)break;
    }
    return {p,times:times.map(t=>t-times[0]),angle:Math.atan2(Math.abs(vy),vx)*180/Math.PI};
  }
  // 전체 그림은 같은 산란 길이를 1/8 크기로 표시해 먼 경로도 담아요.
  const rays=[-140,-112,-84,-56,-28,.45,28,56,84,112,140].map(b=>trace(b,1/8));
  function beam(S){
    const many=S.step===0, tracks=many?rays:[trace(S.b,1,1.8)];
    const B=[],W=[];
    if(many)B.push({id:"foil",x:-17,y:-37,z:0,w:4,d:44,h:310,tone:"sun thin"});
    else B.push(bead("core",0,0,12,"sun","+"));
    const duration=Math.max(...tracks.map(a=>a.times.at(-1)));
    tracks.forEach(({p,times,angle},i)=>{
      const j=times.findLastIndex(t=>t<=S.t*duration),[x,y]=p[j],tone=angle>90?"acc":"dark";
      B.push(many?disc("alpha"+i,x,y,5,tone,70):bead("alpha"+i,x,y,7,tone,"",S.t*6));
      const line=path2(p,angle>90?"acc":"solid");
      W.push({...line,over:+many});
      const k=Math.max(1,p.length-10);
      W.push({...path2([p[k-1],p[k]],line.tone,1),over:1});
    });
    return {B,W,V:frame(240,175),L:many?[tag("gold",0,202,"금박","sun"),tag("back",-184,202,"되돌아옴"),tag("pass",210,202,"통과")]:
      [tag("gold",0,-56,"금 원자핵","sun"),tag("beam",-178,1.8*S.b-42,"알파 입자")]};
  }
  function atom(S){
    const n=S.step===4?6+S.iso:6, B=[],W=[];
    const sites=[[-1,1.5],[0,1.5],[1,1.5],[-1.5,.5],[-.5,.5],[.5,.5],[1.5,.5],
      [-1.5,-.5],[-.5,-.5],[.5,-.5],[1.5,-.5],[0,-1.5],[-1,-1.5],[1,-1.5]];
    sites.forEach(([x,y],i)=>{
      if(i>=6+n)return;
      B.push(bead("nuc"+i,31*x,34*y,12,[0,2,4,6,7,9].includes(i)?"acc":"dark"));
    });
    for(let i=0;i<6;i++){
      const a=(i+.5)*Math.PI/3;
      B.push(bead("electron"+i,156*Math.cos(a),132*Math.sin(a),10,"sun"));
    }
    W.push(path2(seq(65,i=>[156*Math.cos(i*Math.PI/32),132*Math.sin(i*Math.PI/32)]),"mute"));
    return {B,W,L:[tag("name",0,181,"탄소-"+(6+n))]};
  }
  return {id:"atom",title:"원자 속은 텅 비어 있어요",sub:"금박에서 되돌아온 입자 한 개가 원자의 속을 알려 줘요.",legend:scaleNote,
    ...initial(()=>({b:8,t:1,iso:0})),
    acts:{fly:(S,dt)=>{S.t=Math.min(1,(S.t>=1?0:S.t)+dt*.36);if(S.t===1)return false;}},
    goals:[["금박에서 튕긴 까닭",1],["원자와 핵의 크기 차이",2],["원자를 이루는 입자",3],["동위원소 구별하기",4]],
    hud:S=>[
      [["통과",rays.filter(a=>a.angle<90).length+"개"],["되돌아옴",rays.filter(a=>a.angle>90).length+"개",1]],
      [["꺾인 각도",trace(S.b).angle.toFixed(1)+"°",1]],
      [["핵 지름","1 mm"],["원자 지름","약 100 m",1]],
      [["양성자","6개"],["중성자","6개"],["전자","6개"]],
      [["양성자","6개"],["중성자",6+S.iso+"개",1],["질량수",12+S.iso,1]]
    ][S.step],
    steps:[
      {n:"금박",k:"관찰",h:"거의 다 지나갔는데 왜 튕겼을까요?",
       b:"<p>러더퍼드 연구팀은 얇은 금박에 양전하를 띤 <b>알파 입자</b>를 쏘았어요. 대부분 거의 곧장 지나갔지만 아주 드물게 뒤로 돌아온 것도 있었어요.</p>",
       legend:"드문 경로를 섞은 예시예요. 실제로 튕기는 비율은 훨씬 작아요.",
       c:()=>ctl(playBtn("fly","한꺼번에 쏘기",16)),scene:beam},
      {n:"궤적",k:tryIt,h:"핵을 정면으로 겨눠 보세요",
       b:"<p>알파 입자와 금 원자핵은 둘 다 양전하를 띠어 밀어내요. 이 <b>쿨롱 힘</b>은 거리가 절반이면 네 배가 돼요.</p>",
       legend:"금 핵 하나를 고정하고 전기력으로 경로를 계산했어요. 거리는 상대값이에요. 꺾인 각도는 그림 밖까지 계산한 값이에요.",
       c:S=>ctl(range("중심에서 벗어난 거리","b",S.b,0,80,1,S.b,"정면","멀리")+playBtn("fly","쏘기",16)),
       scene:beam},
      {n:"크기",k:"비유",h:"핵이 1 mm라면 원자는 얼마나 클까요?",
       b:"<p>큰 힘이 좁은 곳에 몰려 있었어요. 양전하와 질량 대부분이 모인 곳이 <b>원자핵</b>이에요. 원자 지름은 핵 지름의 약 10만 배예요.</p><p>핵을 모래알만 하게 키우면 원자는 축구장 길이만 해요.</p>",
       legend:"가운데 점은 보이도록 크게 그렸어요. 크기 비율은 원소마다 달라요.",
       scene:()=>({B:[bead("core",0,0,5,"sun")],W:[path2(ring2(0,0,147)),path2([[-147,0],[147,0]],"acc",1)],L:[tag("diam",0,186,"약 100 m"),tag("tiny",0,-50,"핵 1 mm","sun")]})},
      {n:"세 입자",k:"개념",h:"탄소 원자 속을 들여다봐요",
       b:"<p>핵에는 <b>양성자</b>(+)와 <b>중성자</b>(전하 0)가 있어요. 주변에는 <b>전자</b>(−)가 퍼져 있어요.</p><p>양성자와 전자가 여섯 개씩이라 전하를 더하면 0이에요.</p>",
       legend:"붉은 점은 양성자, 검은 점은 중성자, 노란 점은 전자의 예시 위치예요.",scene:atom},
      {n:"동위원소",k:tryIt,h:"중성자만 더해도 탄소일까요?",
       b:"<p>양성자 수가 같으면 같은 원소예요. 그중 중성자 수가 다른 원자들을 <b>동위원소</b>라고 해요.</p>",
       c:S=>ctl(picks("중성자 수","iso",["6개","7개","8개"],S.iso))+`<p>질량수는 6 + ${6+S.iso} = <b>${12+S.iso}</b>예요. 탄소-${12+S.iso}${S.iso===2?"는 시간이 지나면 붕괴해요.":"는 안정해요."}</p>`,
       legend:"핵 아래쪽에 검은 중성자가 하나씩 늘어요.",scene:atom}
    ]};
})();

/* 2. 독립적인 붕괴 사건과 기댓값 */
const L2=(()=>{
  const fresh=()=>({alive:seq(100,()=>true),history:[100],ray:0,left:25});
  const remain=S=>S.history.at(-1),time=S=>S.history.length-1;
  const age=S=>5730*Math.log2(100/S.left);
  function lattice(S){
    return {B:S.alive.map((live,i)=>({...CYL,id:"a"+i,x:i%10*32-155,y:Math.floor(i/10)*32-155,z:0,w:23,d:23,h:live?22:4,tone:live?"acc":"ghost thin"}))};
  }
  function graph(S){
    const dating=S.step===4,x=t=>-200+80*t,y=n=>-110+2.2*n;
    const W=[path2([[-200,110],[-200,-110],[210,-110]],"solid",1),
      path2(seq(101,i=>[x(i/20),y(100*2**(-i/20))]),"acc thick")];
    const pts=dating?[[x(age(S)/5730),y(S.left)]]:S.history.map((n,i)=>[x(i),y(n)]);
    if(pts.length>1)W.push(path2(pts,"solid"));
    const [u,v]=pts.at(-1);
    W.push(path2([[-200,v],[u,v],[u,-110]],"mute"));
    return {B:pts.map(([a,b],i)=>bead("sample"+i,a,b,8,"sun")),W,L:[tag("start",-200,154,"100%"),tag("end",165,-151,"반감기 5번")],V:frame()};
  }
  const rays=["알파","베타−","감마"],materials=["종이","알루미늄","두꺼운 납"];
  function shield(S){
    const B=[bead("source",-220,0,23,"acc")],W=[],L=[];
    materials.forEach((text,i)=>{
      const u=-120+i*150,[x,y,z]=xy(u,0),w=[4,16,46][i];
      B.push({id:"wall"+i,x:x-w/2,y:y-22,z:z-79,w,d:44,h:158,tone:i===S.ray?"sun":i===2?"dark":""});
      L.push(tag("mat"+i,u,136,text));
    });
    const end=[-144,-2,245][S.ray];
    W.push({...path2([[-195,0],[end,0]],"acc",1),over:1});
    if(S.ray===2)for(let j of [-44,-22,22,44])W.push({...path2([[-195,j],[165,j]],"sun"),over:1});
    return {B,W,L};
  }
  const run=S=>ctl(time(S)<5?act("half","반감기 한 번 보내기")+act("reset","처음으로",1):act("reset","새로 실험하기"));
  return {id:"decay",title:"저절로 바뀌는 원자",sub:"하나의 운명은 몰라도 여럿이 남는 비율은 예측할 수 있어요.",legend:"붉은 원은 처음의 핵, 점선은 다른 핵으로 바뀐 자리예요.",
    ...initial(fresh),acts:{reset:S=>{Object.assign(S,fresh());},half:S=>{
      if(time(S)>=5)return false;
      S.alive=S.alive.map(live=>live&&Math.random()<.5);
      S.history.push(S.alive.filter(Boolean).length);
    }},
    goals:[["반감기의 뜻",0],["무작위 실험과 이론 비교",2],["방사선의 종류",3],["탄소로 연대 재기",4]],
    hud:S=>S.step===4?[["남은 비율",S.left+"%"],["지난 시간",fmt(age(S))+"년",1]]:S.step===3?[["방사선",rays[S.ray]],["막거나 줄이는 물질",materials[S.ray],1]]:
      [["반감기",time(S)+"번"],["남은 핵",remain(S)+"개",1],["이론 평균",100*2**(-time(S))+"개"]],
    steps:[
      {n:"반감기",k:"개념",h:"언제 절반이 남을까요?",
       b:"<p>불안정한 원자핵이 저절로 바뀌는 일을 <b>붕괴</b>라고 해요. 처음 핵이 평균적으로 절반 남는 시간이 반감기예요.</p><p>여기 같은 종류의 핵 100개가 있어요. 다음 단계에서 시간을 보내 봐요.</p>",scene:lattice},
      {n:"실험",k:tryIt,h:"정확히 50개가 남을까요?",
       b:"<p>반감기가 한 번 지날 때마다 남아 있는 핵마다 동전을 던져요. 앞면이면 남고 뒷면이면 붕괴해요.</p>",c:run,scene:lattice},
      {n:"곡선",k:tryIt,h:"남은 수를 선으로 이어요",
       b:"<p>100에서 50, 25로 줄어드는 붉은 선이 이론 곡선이에요. 새로 실험하면 노란 점은 어디에 찍힐까요?</p>",
       legend:"가로는 지난 반감기 수, 세로는 남은 비율이에요. 노란 점은 무작위 실험값이에요.",c:run,scene:graph},
      {n:"방사선",k:tryIt,h:"종이 한 장도 벽이 될까요?",
       b:"<p>붕괴할 때 나오는 입자나 빛을 방사선이라고 해요. 종류에 따라 물질을 뚫는 정도가 달라요.</p>",
       c:S=>ctl(picks("방사선","ray",rays,S.ray))+`<p>${["헬륨 원자핵이에요. 종이 한 장에도 멈춰요.","빠른 전자예요. 종이는 지나도 충분히 두꺼운 알루미늄에서 멈춰요.","에너지가 높은 빛이에요. 두꺼운 납을 지나면 세기가 줄어요."][S.ray]}</p>`,
       legend:"경로와 선의 수는 예시예요. 통과하는 양은 에너지와 두께에 따라 달라요.",scene:shield},
      {n:"탄소 시계",k:tryIt,h:"이 나이테는 얼마나 오래됐을까요?",
       b:"<p>나이테가 만들어져 탄소 교환이 멈추면 그 속의 탄소-14가 약 <b>5,730년</b>마다 절반씩 줄어요. 처음의 25%라면 두 번 반으로 줄었어요.</p>",
       c:S=>ctl(range("남은 탄소-14","left",S.left,4,100,1,S.left+"%","오래전","지금"))+`<p>5,730년 × ${(age(S)/5730).toFixed(3)} ≈ <b>${fmt(age(S))}년</b>이에요.</p>`,
       legend:"가로는 시간, 세로는 남은 비율이에요. 처음 비율을 안다고 가정한 계산이에요.",scene:graph}
    ]};
})();
/* 3. 핵자당 결합 에너지와 반응 전후의 질량 */
const L3=(()=>{
  // 질량수, 핵종, 핵자당 결합 에너지(MeV), 대표점
  const data=[[1,"H",0],[2,"D",1.112],[3,"T",2.827],[4,"He",7.074],[6,"Li",5.332],[12,"C",7.68],[16,"O",7.976],[28,"Si",8.448],[40,"Ca",8.551],[56,"Fe",8.79],[62,"Ni",8.795],[90,"Zr",8.71],[120,"Sn",8.504],[160,"Gd",8.183],[208,"Pb",7.867],[235,"U",7.591]];
  const options=[1,3,9,10,15],chosen=S=>S.step?options[S.sel]:9;
  function curveScene(S){
    const pts=data.map(([a,,e])=>[-224+1.92*a,-119+27*e]),j=chosen(S),[u,v]=pts[j];
    const W=[path2([[-224,130],[-224,-119],[242,-119]],"solid",1),path2(pts,"acc"),path2([[u,v],[u,-119]],"mute")];
    return {W,B:options.map(i=>({...disc("point"+i,...pts[i],i===j?4:2,i===j?"sun":"dark",80),hit:["sel",options.indexOf(i)]})),
      L:[tag("sel",u,v+48,data[j][1]+"-"+data[j][0],"sun"),tag("axis",172,-158,"질량수 →")],V:frame(245,180)};
  }
  // 중성 원자의 질량(u). 양쪽의 전자 수는 같아요.
  const reactions=[
    [["D",2.014102],["T",3.016049],["He-4",4.002603],["n",1.008665]],
    [["U-235",235.043928],["n",1.008665],["Ba-141",140.914404],["Kr-92",91.926173],["3n",3*1.008665]]
  ];
  function balance(S){
    const a=reactions[S.step-2],sum=list=>list.reduce((s,t)=>s+t[1],0);
    const before=sum(a.slice(0,2)),after=sum(a.slice(2)),diff=before-after;
    return {before,after,diff,q:diff*931.5};
  }
  function reaction(S){
    const a=reactions[S.step-2],B=[],W=[];
    for(const side of [0,1]){
      const list=side?a.slice(2):a.slice(0,2);
      list.forEach(([name,m],i)=>{
        const u=side?128:-128,v=52+(i-(list.length-1)/2)*-112;
        const r=name==="Ba-141"?46:Math.min(41,22+9*Math.cbrt(m));
        const b=bead("mass"+side+i,u,v,r,side?"sun":"acc",name);
        if(name==="Ba-141")b.fs=20;
        B.push(b);
      });
    }
    W.push(path2([[-60,52],[60,52]],"solid",1));
    const q=balance(S).q;
    // 기둥 밑면의 중심을 같은 투영 높이에 놓고 융합과 분열에 같은 눈금을 써요.
    for(let i=0;i<S.count;i++)B.push({...CYL,id:"energy"+i,x:i*29-22,y:72-i*29,z:0,w:30,d:30,h:q*.45,tone:"sun",grow:1});
    W.push(path2([[-110,-210],[150,-210]],"mute"));
    return {B,W,L:[tag("energy",-191,-191,"방출 에너지","sun")],V:frame(270,228)};
  }
  const calc=S=>{const {before,after,diff,q}=balance(S);
    return ctl(range("반응 횟수","count",S.count,1,5,1,S.count+"번","1번","5번"))+
      `<p>한 번에 줄어든 질량은<br>${before.toFixed(6)} − ${after.toFixed(6)}<br>= <b>${diff.toFixed(6)} u</b>예요.<br>931.5를 곱하면 약 ${q.toFixed(1)} MeV예요.</p>`;};
  const note="노란 기둥 하나가 한 번의 에너지예요. u는 질량 단위, MeV는 에너지 단위예요.";
  return {id:"binding",title:"쪼개고 합치기",sub:"반응 전과 후의 질량을 빼서 나온 에너지를 구해 봐요.",legend:"가로는 질량수, 세로는 핵자당 결합 에너지예요. 대표 핵종만 이었어요.",
    ...initial(()=>({sel:2,count:1})),
    goals:[["결합 에너지의 뜻",0],["철 부근의 봉우리",1],["질량으로 에너지 계산하기",2],["연쇄 반응과 임계",4]],
    hud:S=>{if(S.step<2){const [a,n,e]=data[chosen(S)];return [["핵종",n+"-"+a],["핵자당",e.toFixed(3)+" MeV",1]];}
      if(S.step===4)return [["임계일 때","평균 한 번씩 이어져요",1]];
      const q=balance(S).q;return [["한 번",q.toFixed(1)+" MeV"],["전체",(q*S.count).toFixed(1)+" MeV",1]];},
    steps:[
      {n:"결합",k:"개념",h:"뭉친 핵을 떼려면 힘이 들어요",
       b:"<p>양성자와 중성자를 통틀어 <b>핵자</b>라고 해요. 핵을 낱개 핵자로 완전히 떼는 데 드는 에너지가 결합 에너지예요.</p><p>핵자 수로 나누면 크기가 다른 핵도 비교할 수 있어요.</p>",scene:curveScene},
      {n:"봉우리",k:tryIt,h:"철과 니켈 근처가 높아요",
       b:"<p>높을수록 한 개당 더 단단히 묶여 있어요. 가벼운 핵은 합쳐지고 무거운 핵은 쪼개져 봉우리 쪽으로 가면 에너지를 내놓을 수 있어요.</p>",
       c:S=>ctl(picks("핵종 고르기","sel",["중수소","헬륨","철","니켈","우라늄"],S.sel)),scene:curveScene},
      {n:"융합",k:tryIt,h:"수소 두 종류가 합쳐져요",
       b:"<p>중수소(D)와 삼중수소(T)가 만나 헬륨-4와 중성자(n)가 나와요. 줄어든 질량만큼 <b>E = mc²</b>에 따라 에너지가 나와요.</p>",
       legend:note,c:calc,scene:reaction},
      {n:"분열",k:tryIt,h:"쪼개져도 질량이 줄어요",
       b:"<p>우라늄-235가 중성자를 흡수한 뒤 바륨-141과 크립톤-92, 중성자 세 개로 갈라지는 한 가지 경우예요.</p>",
       legend:"이 분열 경로만 계산했어요. 뒤이은 붕괴 에너지는 제외했어요.",c:calc,scene:reaction},
      {n:"연쇄",k:"개념",h:"다음 분열로 이어져요",
       b:"<p>분열에서 나온 중성자가 다른 핵의 분열을 일으키면 <b>연쇄 반응</b>이에요.</p><p>분열 한 번이 다음 분열을 평균 한 번씩 일으켜 반응이 일정하게 이어지는 상태를 <b>임계</b>라고 해요.</p>",
       legend:"노란 점은 다음 분열로 이어진 중성자예요. 흐름만 보여 주는 예시예요.",
       scene:()=>({B:seq(5,i=>({...bead("chain"+i,(i-2)*106,0,i%2?11:42,i%2?"sun":"acc",i%2?"":"분열"),delay:i*160})),W:[path2([[-173,0],[-52,0]],"solid",1),path2([[43,0],[157,0]],"solid",1)]})}
    ]};
})();

/* 4. 태양의 평형, 양성자-양성자 연쇄와 별의 진화 */
const L4=(()=>{
  const ends=["백색왜성","중성자별","블랙홀"],masses=[1,12,40];
  function star(S){
    const B=[],W=[],d=S.push-100;
    [101,72,35].forEach((r,i)=>B.push(disc("sun"+i,0,0,r,["sun","acc","sun"][i],20+i*3)));
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      W.push(path2([106,i%2?114:122].map(r=>[r*Math.cos(a),r*Math.sin(a)]),"sun"));
    }
    for(const sign of [-1,1]){
      W.push(path2([[sign*235,40],[sign*120,40]],"solid thick",1),
        path2([[sign*120,-40],[sign*(235+d*1.15),-40]],"acc thick",1));
    }
    return {B,W,L:[tag("in",0,156,"중력 · 안쪽"),tag("out",0,-156,"압력 차 · 바깥쪽","sun")],V:frame(290,175)};
  }
  const stages=[["p","p","D","e⁺","ν"],["D","p","He-3","γ"],["He-3","He-3","He-4","p","p"]];
  function pp(S){
    const B=[],W=[path2([[-50,0],[50,0]],"solid",1)];
    const names=stages[S.phase];
    names.forEach((name,i)=>{
      const v=i<2?60-120*i:105*((names.length-3)/2-i+2);
      const r=({p:29,D:34,"He-3":42,"He-4":47})[name]||23;
      B.push(bead("pp"+i,i<2?-135:135,v,r,i<2?"acc":"sun",name));
    });
    return {B,W};
  }
  function life(S){
    const i=S.mass,r=[23,15,46][i],B=[disc("birth",-200,0,30+7*i,"sun",55),disc("giant",0,0,67+10*i,"acc",12),disc("end",200,0,r,i===2?"dark":"")];
    const W=[path2([[-145,0],[-96,0]],"solid",1),path2([[96,0],[143,0]],"solid",1)];
    for(const [u,radius] of [[-200,30+7*i],[0,67+10*i]]){
      for(let k=0;k<16;k++){
        const a=(k+.5)*Math.PI/8;
        W.push(path2([radius+4,radius+10].map(s=>[u+s*Math.cos(a),s*Math.sin(a)]),"sun"));
      }
    }
    if(i===2)W.push(path2(ring2(200,0,57),"sun thick"));
    return {B,W,L:[tag("birthName",-200,133,"탄생"),tag("giantName",0,133,i?"초거성":"적색거성"),tag("endName",200,133,ends[i],"sun")],V:frame(270,150)};
  }
  const result=S=>S.push===100?"균형":S.push<100?"수축 쪽":"팽창 쪽";
  return {id:"stars",title:"별은 어떻게 빛날까",sub:"태양 한가운데에서 시작해 다음 세대의 별까지 따라가요.",legend:"별의 내부를 층으로 나누어 그린 모형이에요.",
    ...initial(()=>({push:100,phase:0,mass:0})),
    goals:[["별이 무너지지 않는 까닭",1],["수소에서 헬륨까지",2],["질량에 따른 별의 최후",4],["무거운 원소의 고향",5]],
    hud:S=>S.step<2?[["중력",100],["압력 차의 힘",S.push,1],["지금",result(S),1]]:
      S.step===2?[["반응",S.phase+1+" / 3",1],["생긴 핵",stages[S.phase][2],1]]:
      S.step===3?[["소모한 양성자","4개"],["생긴 헬륨","1개",1]]:
      S.step===4?[["처음 질량","태양의 "+masses[S.mass]+"배"],["남은 천체",ends[S.mass],1]]:[["우리 몸의 탄소","별 내부에서",1]],
    steps:[
      {n:"태양",k:"개념",h:"중력이 당겨도 왜 안 무너질까요?",
       b:"<p>태양의 중력은 물질을 중심으로 끌어당겨요. 안쪽이 더 뜨겁고 압력이 높아서 바깥쪽으로 미는 힘도 생겨요.</p><p>각 층에서 두 힘이 균형을 이뤄요.</p>",scene:star},
      {n:"균형",k:tryIt,h:"한 층을 미는 힘을 바꿔 봐요",
       b:"<p>검은 화살표가 중력, 붉은 화살표가 압력 차로 생긴 힘이에요. 어느 쪽으로 움직이기 시작할까요?</p>",
       c:S=>ctl(range("바깥으로 미는 힘","push",S.push,60,140,1,S.push,"약하게","강하게"))+`<p>바깥쪽을 +로 잡으면 두 힘의 합은 ${S.push} − 100 = <b>${S.push-100}</b>이에요.</p>`,
       legend:"한 층에 작용하는 힘을 상대값으로 나타낸 예시예요.",scene:star},
      {n:"수소",k:tryIt,h:"양성자끼리 만나면 어떻게 될까요?",
       b:"<p>태양 중심에서 수소 핵인 양성자(p)가 여러 단계를 거쳐 합쳐져요. <b>양성자-양성자 연쇄</b>의 한 경로예요.</p>",
       c:S=>ctl(picks("반응 순서","phase",["첫째","둘째","셋째"],S.phase))+`<p>${["한 양성자가 중성자로 바뀌며 중수소 핵(D)이 돼요. 양전자(e⁺)와 중성미자(ν)도 나와요.","중수소 핵이 양성자를 받아 헬륨-3이 되고 감마선(γ)을 내요.","앞의 두 단계를 두 번 거쳐 만든 헬륨-3 두 개가 만나 헬륨-4와 양성자 두 개가 나와요."][S.phase]}</p>`,
       legend:"왼쪽은 반응 전, 오른쪽은 반응 후예요. 입자 크기는 예시예요.",scene:pp},
      {n:"빛",k:"원리",h:"돌아온 양성자 두 개를 빼요",
       b:"<p>처음에 양성자 여섯 개가 들어가고 두 개가 돌아와요. 결국 <b>네 개</b>로 헬륨-4 핵 하나를 만들어요.</p><p>줄어든 질량에서 나온 에너지 대부분이 별을 덥혀요. 표면까지 전달된 에너지는 빛으로 나가요.</p>",
       legend:"핵만 세었어요. 점선은 다시 쓸 양성자 두 개예요.",
       scene:()=>({B:[...seq(6,i=>bead("fuel"+i,-205+68*(i%3),38-76*Math.floor(i/3),28,i%3===2?"ghost":"acc","p")),bead("pp2",144,0,54,"sun","He-4")],W:[path2([[-25,0],[69,0]],"solid",1)]})},
      {n:"일생",k:tryIt,h:"별이 남기고 가는 것은 달라요",
       b:"<p>태어날 때 질량이 큰 별일수록 연료를 빨리 써요. 중심의 연료가 줄면 별의 바깥층은 크게 부풀 수 있어요.</p>",
       c:S=>ctl(picks("처음 질량","mass",["태양","12배","40배"],S.mass))+`<p>${["겉층을 흘려보내고 뜨거운 중심이 백색왜성으로 남아요.","중심이 무너져 초신성으로 폭발한 뒤 작은 중성자별이 남는 예예요.","무거운 중심이 계속 무너져 빛도 빠져나올 수 없는 블랙홀이 되는 예예요."][S.mass]}</p>`,
       legend:"대표적인 예예요. 잃은 질량과 동반성에 따라서도 결말이 달라져요.",scene:life},
      {n:"원소",k:"개념",h:"우리 몸의 탄소도 별에서 왔어요",
       b:"<p>별 안에서 헬륨이 합쳐져 탄소가 돼요. 무거운 별은 철 부근까지 만들어요.</p><p>늙은 별 안에서 핵이 중성자를 천천히 붙잡으면 납 같은 원소가 생겨요. 중성자별이 충돌할 때는 빠르게 붙잡아 금도 만들어요.</p>",
       legend:"중성자별 충돌로 만들어진 원소들이 우주에 퍼지는 모습이에요.",
       scene:()=>({B:[bead("end",-33,0,26,""),bead("mate",33,0,26,""),...seq(24,i=>{const a=i*Math.PI/12,r=112+i%3*27;return {...bead("dust"+i,r*1.3*Math.cos(a),r*Math.sin(a),i%3?6:11,"sun"),delay:300+i*24};})],
         L:[tag("merger",0,212,"중성자별 충돌"),tag("gold",0,-210,"금 등 무거운 원소","sun")],
         W:seq(12,i=>{const a=i*Math.PI/6;return path2([[64*Math.cos(a),52*Math.sin(a)],[122*Math.cos(a),94*Math.sin(a)]],"acc",1);})})}
    ]};
})();
/* 5. 쿼크부터 충돌 실험까지 */
const L5=(()=>{
  const forces=["강한 힘","전자기력","약한 힘","중력"],carriers=["글루온","광자","W·Z 보손","미확인"];
  const groups=[
    ["u","c","t","g","H"],["d","s","b","γ"],["e","μ","τ","Z"],["νe","νμ","ντ","W"]
  ];
  function model(S){
    const B=[];
    groups.forEach((list,j)=>list.forEach((top,i)=>{
      const group=i===4?3:i===3?2:j<2?0:1;
      B.push({id:"cell"+j+i,x:-230+i*94,y:-172+j*88,z:0,w:82,d:76,h:group===S.group?16:6,top,ts:28,tone:group===S.group?"sun":group===0?"acc":group===1?"":"dark",hit:["group",group]});
    }));
    return {B};
  }
  function quarks(S){
    const B=seq(3,i=>{const up=i<2-S.n;
      return bead("q"+i,(i-1)*126,i===1?65:-35,51,up?"acc":"sun",up?"u":"d");});
    return {B,W:[path2([[-126,-35],[0,65],[126,-35],[-126,-35]],"solid thick")],
      L:B.map((b,i)=>tag("fraction"+i,(i-1)*126,i===1?158:-127,i<2-S.n?"+2/3":"−1/3"))};
  }
  function exchange(S){
    const known=S.force!==3;
    return {B:[bead("q0",-176,0,44,"acc"),bead("q2",176,0,44,"sun"),bead("carrier",0,0,36,known?"dark":"ghost",["g","γ","W/Z","?"][S.force])],
      W:[path2(seq(61,i=>[-130+260*i/60,known?13*Math.sin(i*Math.PI/5):0]),known?"acc":"mute")],L:[tag("boson",0,95,carriers[S.force])]};
  }
  function pair(S){
    const B=[],W=[];
    for(let i=0;i<S.pairs;i++){
      const v=(i-(S.pairs-1)/2)*78;
      if(S.after){
        for(const sign of [-1,1]){
          B.push(bead("light"+i+sign,sign*192,v,21,"sun","γ"));
          // 끝을 곧게 펴서 두 화살촉이 정반대를 가리켜요.
          W.push(path2([...seq(49,j=>[sign*(8+j*3.2),v+10*Math.sin(j*Math.PI/6)]),[sign*170,v]],"acc",1));
        }
      }else{
        B.push(bead("e"+i,-126,v,30,"acc","e⁻"),bead("pos"+i,126,v,30,"sun","e⁺"));
        for(const sign of [-1,1])W.push(path2([[sign*88,v],[sign*15,v]],"solid",1));
      }
    }
    return {B,W,V:frame()};
  }
  function collider(S){
    const a=S.t*Math.PI,B=[],W=[];
    // 자석 윗면의 원과 빔의 궤도에 같은 투영을 적용해요.
    const radius=180,height=30,u0=2*C*radius/Math.SQRT2,v0=height-170,ry=radius/Math.SQRT2;
    for(let i=1;i<24;i++){
      const arc=r=>seq(7,j=>{
        const t=(i+(j-3)*.15)*Math.PI/12-Math.PI/4;
        return [r*Math.cos(t),r*Math.sin(t)];
      });
      B.push(prism("mag"+i,[...arc(radius+19),...arc(radius-19).reverse()],{axis:"z",t:height,tone:i%6?"dark":"sun"}));
    }
    const track=(sign,t)=>[-u0*Math.cos(t),v0+sign*(ry*Math.sin(t)+15*Math.max(0,1-t/.55))];
    const L=[tag("detector",u0,v0+147,"검출기")];
    for(const r of [34,24])W.push({...path2(ring2(u0,v0,r),r===34?"solid thick":"mute"),over:1});
    for(const sign of [-1,1]){
      const tone=sign===1?"acc":"sun";
      const rail=(from,to)=>W.push({...path2(seq(81,i=>track(sign,from+(to-from)*i/80)),tone),over:1});
      if(S.t<1){
        const [u,v]=track(sign,a);
        B.push(disc("beam"+sign,u,v,10,tone,220));
        const gap=11/Math.hypot(u0*Math.sin(a),ry*Math.cos(a)-(a<.55?15/.55:0));
        if(a>gap)rail(0,a-gap);
        if(a+gap<Math.PI)rail(a+gap,Math.PI);
        if(!S.t)W.push({...path2([track(sign,1.11),track(sign,1.13)],tone,1),over:1});
      }else rail(0,Math.PI);
    }
    if(!S.t)L.push(tag("start",-u0,v0+147,"두 입자 빔"));
    if(S.t===1){
      for(let i=0;i<8;i++){
        const angle=(i+.5)*Math.PI/4;
        W.push({...path2(seq(13,j=>[u0+6*j*Math.cos(angle+j*.018),v0+6*j*Math.sin(angle+j*.018)]),i%2?"acc":"sun",1),over:1});
      }
    }
    return {B,W,L,V:[xy(-305,v0-180),xy(305,v0+180)]};
  }
  const charge=S=>(2*(2-S.n)-(1+S.n))/3;
  return {id:"particles",title:"가장 작은 조각들",sub:"양성자 안의 분수 전하를 더하고 입자들이 만나는 모습을 살펴봐요.",legend:scaleNote,
    ...initial(()=>({n:0,force:0,group:0,pairs:1,after:0,t:0})),
    acts:{flip:S=>{S.after=1-S.after;},race:(S,dt)=>{S.t=Math.min(1,(S.t===1?0:S.t)+dt/3);if(S.t===1)return false;}},
    goals:[["쿼크 전하 더하기",0],["네 가지 힘과 전달 입자",1],["표준 모형 표 읽기",2],["반물질과 쌍소멸",3],["가속기와 검출기",4]],
    hud:S=>[
      [["입자",S.n?"중성자":"양성자"],["전하",charge(S)?"+1":"0",1]],
      [["힘",forces[S.force]],["전달 입자",carriers[S.force],1]],
      [["고른 무리",["쿼크","렙톤","힘 전달","힉스"][S.group]],["표의 칸",[6,6,4,1][S.group]+"개",1]],
      [["광자",S.after?2*S.pairs+"개":"0개"],["총에너지",(S.pairs*2*.511).toFixed(3)+" MeV",1]],
      [["한 빔이 돈 각도",Math.round(S.t*180)+"°",1],["상태",S.t===1?"충돌":S.t?"이동 중":"출발 전"]]
    ][S.step],
    steps:[
      {n:"쿼크",k:tryIt,h:"분수를 더하면 전하가 보여요",
       b:"<p>양성자의 전하를 +1로 놓으면 업 쿼크(u)는 +2/3, 다운 쿼크(d)는 −1/3이에요. 가운데 쿼크를 바꿔 보세요.</p>",
       c:S=>ctl(picks("입자 고르기","n",["양성자","중성자"],S.n))+`<p>2/3 ${S.n?"− 1/3":"+ 2/3"} − 1/3 = <b>${charge(S)?"+1":"0"}</b></p>`,
       legend:"전하를 결정하는 세 쿼크만 그렸어요.",scene:quarks},
      {n:"네 힘",k:tryIt,h:"입자 사이에 어떤 힘이 작용할까요?",
       b:"<p>표준 모형은 세 가지 힘을 입자들이 전달 입자를 주고받는 것으로 설명해요. 중력도 살펴보세요.</p>",
       c:S=>ctl(picks("힘 고르기","force",forces,S.force))+`<p>${["글루온(g)이 쿼크를 단단히 묶어요.","광자(γ)가 전하를 띤 입자 사이에서 전자기력을 전달해요.","W와 Z 보손이 전달해요. 베타 마이너스 붕괴 때는 W를 통해 다운 쿼크가 업 쿼크로 바뀌어요.","별과 행성을 끌어당겨요. 가설 속 전달 입자인 중력자는 아직 발견되지 않았어요."][S.force]}</p>`,
       legend:"가운데는 전달 입자예요. 물음표는 아직 확인되지 않았다는 뜻이에요.",scene:exchange},
      {n:"표준 모형",k:tryIt,h:"기본 입자를 한 표에 모아요",
       b:"<p>왼쪽 세 열은 물질을 이루는 입자예요. 오른쪽에는 힘을 전달하는 입자들과 힉스 입자가 있어요.</p>",
       c:S=>ctl(picks("표에서 찾아보기","group",["쿼크","렙톤","힘 전달","힉스"],S.group))+`<p>${["윗줄은 업·참·톱, 아랫줄은 다운·스트레인지·바텀이에요.","전자·뮤온·타우와 그 아래 각각에 짝이 되는 중성미자예요.","위부터 글루온, 광자, Z, W예요. 중력은 이 표에 없어요.","H는 힉스 입자예요. 전자 같은 입자는 힉스장과 상호작용해서 질량을 얻어요."][S.group]}</p>`,
       legend:"노란 칸이 고른 무리예요. 반입자는 따로 표시하지 않았어요.",scene:model},
      {n:"반물질",k:tryIt,h:"전자와 양전자가 만나요",
       b:"<p>전자의 반입자인 양전자는 질량이 같고 전하가 반대예요. 둘이 거의 정지한 채 만나 광자 두 개로 바뀌는 <b>쌍소멸</b>을 봐요.</p>",
       c:S=>ctl(range("전자와 양전자","pairs",S.pairs,1,5,1,S.pairs+"쌍","1쌍","5쌍")+act("flip",S.after?"만나기 전":"쌍소멸 보기"))+`<p>한 쌍당 0.511 MeV씩 두 광자가 반대 방향으로 날아가요.</p>`,
       legend:"운동 에너지는 무시했어요. 쌍소멸 전후에 총에너지는 같아요.",scene:pair},
      {n:"가속기",k:tryIt,h:"충돌하고 남은 흔적을 읽어요",
       b:"<p>원형 가속기는 전기장으로 입자에 에너지를 주고 자기장으로 길을 휘어요. 두 입자 빔을 마주 달리게 해 보세요.</p><p>검출기는 충돌 뒤 생긴 입자들의 경로와 에너지를 재요. 그 기록으로 어떤 입자가 생겼는지 알아내요.</p>",
       c:()=>ctl(playBtn("race","충돌시키기",16)),
       legend:"반 바퀴씩 돌아 만나는 예시예요. 속도와 충돌 뒤의 경로는 단순화했어요.",scene:collider}
    ]};
})();

startApp("particle",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
