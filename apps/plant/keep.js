/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const sample="수치는 설명을 위해 만든 예시예요.";
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const disk=(id,x,y,z,w,h,tone="acc",d=10,rot=0)=>({id,...WHEEL,x:x-w/2,y,z:z-h/2,w,h,d,tone,rot});
const blade=(id,x,y,z,w,r=1)=>prism(id,[[0,0],[.24,.26],[.56,.4],[1,.4],[.76,.1],[.42,-.04]].map(([a,b])=>[x+r*w*a,z+w*b]),{y,t:10,tone:"acc"});
const arrow=(a,b,tone="acc")=>({p:[a,b],tone,arrow:1,over:1});
const resetPlant=(defaults,overrides=()=>({}))=>({
  init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults,overrides(S))
});
const slider=(S,key,label,max,unit="",min=0,step=1)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);

// 같은 높이에서 출발하도록 x와 y를 반대 방향으로 벌려요.
function columns(names,values,scale,focus=[],prefix="bar"){
  const B=values.map((v,i)=>{
    const x=(i-(values.length-1)/2)*(values.length===4?85:110);
    return {id:prefix+i,x:x-38,y:-x-32,z:0,w:76,d:64,h:6+v*scale,tone:focus.includes(i)?"sun":"acc",grow:1};
  });
  return {B,L:B.map((b,i)=>above(b,names[i]+" "+values[i],{dy:-50}))};
}

/* 1. 잎 속에서 */
const L1=(()=>{
  const names=["빛","CO₂","온도"];
  function rate(S){
    const caps=[S.light,S.gas,100-4*Math.abs(S.temp-25)], speed=Math.min(...caps);
    const low=[0,1,2].filter(i=>caps[i]===speed);
    return {caps,speed,low};
  }
  function limits(S){
    const {caps,low,speed}=rate(S), sc=columns(names,caps,2,low);
    const z=6+2*speed;
    sc.W=[{p:[[-117,158,z],[158,-117,z]],tone:"solid",over:1}];
    return sc;
  }
  function leaf(S){
    const gap=S.open*.6,B=[
      {id:"skin",x:-185,y:-60,z:180,w:370,d:92,h:22},
      ...series(8,i=>({id:"cell"+i,...CYL,x:-180+i*45,y:-38,z:99,w:41,d:60,h:78,tone:"acc"})),
      ...series(8,i=>disk("green"+i,-160+45*i,24,133,23,40,"dark",5,.3)),
      ...series(5,i=>disk("air"+i,-150+75*i,-25,65,58,41,"acc",40)),
      ...[-1,1].map(r=>disk("guard"+r,r*(56+gap/4),16,12,112-gap/2,38,"sun",16)),
      ...[-1,1].map(r=>({id:"base"+r,x:r<0?-185:112,y:-60,z:0,w:73,d:92,h:22}))
    ];
    const W=S.step===0?series(3,i=>arrow([-130+i*120,0,310],[-130+i*120,0,215],"sun")):
      S.open?[arrow([0,24,-76],[0,24,47])] : [];
    if(!S.step || !S.open)W.push({p:[[0,24,-76],[0,24,8]],tone:"mute",over:1});
    return {B,W,L:[{id:"pore",x:0,y:24,z:-76,dy:34,text:"기공"}],V:[[0,45,-135]]};
  }
  return {id:"photo",title:"햇빛으로 밥 짓기",sub:"잎 한 장을 잘라 보고 광합성 속도를 바꿔 봐요.",legend:sample,
    ...resetPlant({light:35,gas:65,temp:25,open:60,batch:1},S=>S.step===4?{light:80}:{}),acts:{},
    goals:[["표피와 엽록체의 자리",0],["기공이 하는 일",1],["광합성 식 읽기",2],["속도를 정하는 제한 요인",4]],
    hud:S=>{
      if(S.step===0)return [["맨 위","표피"],["짙은 알갱이","엽록체",1]];
      if(S.step===1)return [["열린 정도",S.open+"%"],["기공을 통한 물 손실",S.open+"%",1]];
      if(S.step===2)return [["포도당",S.batch+"개"],["산소",6*S.batch+"개",1]];
      const {speed,low}=rate(S);
      return [["제한 요인",low.map(i=>names[i]).join("·")],["상대 속도",speed+"%",1]];
    },
    steps:[
      {n:"잎 단면",k:"개념",h:"잎의 윗면 아래를 들여다봐요",legend:"노란 화살표는 햇빛이에요.",
       b:"<p>맨 위의 얇은 <b>표피</b>는 잎을 보호해요. 그 아래 길쭉한 세포에는 빛을 받는 알갱이인 <b>엽록체</b>가 많아요.</p><p>아래쪽 둥근 세포 사이로는 공기가 통해요.</p>",scene:leaf},
      {n:"기공",k:"직접 해보기",h:"공기가 드나드는 문을 열어요",
       b:"<p>노란 두 세포 사이의 틈이 <b>기공</b>이에요. 열면 이산화탄소가 들어오기 쉽지만 수증기도 더 많이 빠져나가요.</p>",
       c:S=>ctl(slider(S,"open","기공 열기",100,"%"))+"<p>공기 습도가 같을 때 물 손실이 틈의 너비에 비례한다고 봤어요.</p>",scene:leaf},
      {n:"광합성 식",k:"직접 해보기",h:"탄소 여섯 개가 어디로 갈까요?",
       b:"<p>엽록체는 빛 에너지로 이산화탄소와 물에서 당을 만들어요. 이 과정을 <b>광합성</b>이라고 해요.</p><p><b>6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</b></p>",
       legend:"윗줄은 재료, 아랫줄은 만들어진 분자예요.",
       c:S=>ctl(slider(S,"batch","포도당",5,"개",1))+`<p>이산화탄소에 있던 탄소 ${6*S.batch}개가 모두 포도당에 들어가요.</p>`,
       scene:S=>{const n=S.batch;
         return {B:[...row([6*n+"CO₂",6*n+"H₂O"],{gap:55,y:-135,id:"in"}),
           ...row([{t:(n===1?"":n)+"C₆H₁₂O₆",tone:"sun",w:160},{t:6*n+"O₂",tone:"acc"}],{gap:55,y:85,id:"out"})],
           W:[arrow([0,-70,18],[0,72,18])]};}},
      {n:"빛",k:"직접 해보기",h:"빛을 더 줘도 그대로예요",
       b:"<p>세 기둥은 각 조건에서 낼 수 있는 최고 속도예요. <b>가장 낮은 기둥</b>이 전체 속도를 정해요. 이 조건이 제한 요인이에요.</p>",
       c:S=>ctl(slider(S,"light","빛의 세기",100,"%"))+`<p>${S.light>65?"이산화탄소가 모자라서 65%에서 멈춰요.":"빛을 65% 너머로 올려 보세요."}</p>`,
       scene:limits},
      {n:"제한 요인",k:"직접 해보기",h:"이번엔 무엇이 모자랄까요?",
       b:"<p>빛은 80%로 맞췄어요. 온도만 보면 이 식물은 25℃에서 가장 빨라요. 하지만 빛이나 이산화탄소가 모자라면 온도를 바꿔도 전체 속도가 그대로일 수 있어요.</p>",
       c:S=>ctl(slider(S,"gas","이산화탄소 공급",100,"%")+slider(S,"temp","온도",45,"℃",5))+`<p>${rate(S).caps.join(", ")} 중 최솟값: <b>${rate(S).speed}</b></p>`,
       scene:limits}
    ]};
})();

/* 2. 뿌리부터 잎까지 */
const L2=(()=>{
  const flow=S=>(100-S.humidity)*S.open/100;
  function tree(S){
    const tall=S.step===4,h=S.height*2+48;
    const B=[
      ...[-1,1].map(r=>({id:"wall"+r,x:r*19-6,y:-14,z:0,w:12,d:26,h,tone:"dark"})),
      {id:"water",x:-13,y:-10,z:0,w:26,d:20,h,tone:"acc"}];
    for(const r of [-1,1]){
      B.push(prism("root"+r,[[0,0],[18*r,0],[64*r,-34],[124*r,-67],[64*r,-48],[8*r,-22]],{y:-10,t:18,tone:"dark"}),
        rod("fine"+r,[r*57,-38],[r*77,-85],{y:8,width:5,t:5,tone:"dark"}));
    }
    if(tall){
      for(const r of [-1,1])B.push(rod("fork"+r,[0,h],[r*64,h+55+r*32],{y:-8,width:12,t:12,tone:"dark"}));
      for(const [i,x,z,w] of [[0,-72,h+8,152],[1,76,h+82,152],[2,12,h+119,170]])
        B.push(disk("crown"+i,x,4+i*10,z,w,123,"acc",10));
    }else{
      B.push(blade("leaf",12,-8,h-6,124),blade("left",-12,-8,h-50,100,-1));
      for(let i=0;i<6;i++){
        const u=(i/6+S.time)%1;
        B.push(disk("dot"+i,0,10,6+(h-12)*u,10,12,"sun",3));
      }
      for(let i=0;i<Math.ceil(flow(S)/10);i++){
        const u=(Math.floor(i/4)/3+S.time)%1;
        B.push(disk("mist"+i,56+i%4*24+6*Math.sin(u*6),0,h+62+u*105,9,13,"",4));
      }
    }
    const x=tall?211:54;
    return {B,W:flow(S)>0?[arrow([x,0,x/2],[x,0,h+x/2-(tall?28:60)])]:[],
      V:[[-140,0,-85],[160,0,h+170],[40,0,h+178]],
      L:[{id:"tip",x:tall?x:-16,y:0,z:h+(tall?x/2:0),dy:-48,text:tall?S.height+" m":"물관"}]};
  }
  const play=()=>playBtn("rise","물의 길 보기",16);
  return {id:"water",title:"물을 끌어 올리는 힘",sub:"잎에서 물 한 방울이 사라지면 뿌리에서는 무슨 일이 생길까요?",legend:sample,
    ...resetPlant({height:80,humidity:40,open:100,time:0,salt:20}),
    acts:{rise:(S,dt)=>{S.time=(S.time+dt*flow(S)/200)%1;}},
    goals:[["뿌리에서 일어나는 삼투",0],["증산과 물기둥의 연결",2],["습도와 물 손실",3],["높이와 필요한 압력 차",4]],
    hud:S=>S.step===0?[["뿌리 안 농도",60],["물의 순이동",S.salt===60?"없음":S.salt<60?"뿌리로":"흙으로",1]]:
      S.step===4?[["높이",S.height+" m"],["압력 차",(S.height*.0098).toFixed(3)+" MPa",1]]:
      [["습도",S.humidity+"%"],["상대 증산량",flow(S)+"%",1]],
    steps:[
      {n:"삼투",k:"직접 해보기",h:"짠 흙에선 물이 거꾸로 가요",
       b:"<p>물만 통하는 막 양쪽의 압력이 같으면 물은 녹은 물질의 농도가 높은 쪽으로 더 많이 옮겨 가요. 이를 <b>삼투</b>라고 해요.</p>",
       c:S=>ctl(slider(S,"salt","흙 속 물의 농도",100,"",0,5))+"<p>가운데 막을 사이에 두고 노란 알갱이 수를 비교해 보세요.</p>",
       scene:S=>{
         const B=[{id:"mem",x:-5,y:-62,z:0,w:10,d:124,h:66,tone:"acc"}];
         [S.salt,60].forEach((v,j)=>{
           const x=j?105:-105;
           B.push({id:"pool"+j,x:x-100,y:-62,z:0,w:200,d:124,h:36,face:j?"뿌리 안":"흙 속 물"});
           for(let i=0;i<v/5;i++)B.push({id:"salt"+j+"_"+i,...CYL,x:x-78+i%5*35,y:-50+Math.floor(i/5)*27,z:36,w:16,d:16,h:10,tone:"sun"});
         });
         const d=Math.sign(60-S.salt)*(42+Math.abs(60-S.salt));
         return {B,W:d?[arrow([-d,0,150],[d,0,150])]:[],V:[[-110,0,150]]};}},
      {n:"증산",k:"원리",h:"잎에서 물이 공기로 나가요",
       b:"<p>잎 안의 젖은 세포벽에서 물이 증발해요. 수증기가 주로 기공을 통해 밖으로 빠져나가는 일을 <b>증산</b>이라고 해요.</p><p>물이 빠진 자리로 잎맥 속 물이 따라와요.</p>",
       c:S=>ctl(play(S)),scene:tree},
      {n:"물기둥",k:"직접 해보기",h:"맨 위에서 당기면 아래도 따라와요",
       b:"<p>줄기의 가는 통로인 <b>물관</b> 안에서는 물 분자끼리 서로 잡아당겨요. 물기둥이 이어져 있어 잎에서 당기는 힘이 뿌리까지 전해져요.</p>",
       c:S=>ctl(slider(S,"open","기공 열기",100,"%",0,5)+play(S)),scene:tree},
      {n:"습도",k:"직접 해보기",h:"비 온 뒤엔 왜 느려질까요?",
       b:"<p>잎 세포 사이 공기는 상대습도가 거의 100%예요. 안팎 온도가 같다면 바깥 공기가 축축할수록 수증기 농도 차가 작아져요.</p>",
       c:S=>ctl(slider(S,"humidity","바깥 습도",100,"%")+play(S))+`<p>습도 차가 100 − ${S.humidity} = ${100-S.humidity}만큼 남아요.</p>`,scene:tree},
      {n:"키 큰 나무",k:"직접 해보기",h:"100 m 위까지 물을 당겨요",
       b:"<p>잎에서 물이 증발하면 세포벽 틈의 물 표면이 더 오목해져요. 표면이 팽팽하게 당기는 힘이 물관 속 압력을 낮춰요.</p><p>이 힘으로 물기둥의 무게를 이기면 100 m도 넘길 수 있어요.</p>",
       legend:"물기둥의 무게만 계산했어요. 흐를 때는 마찰도 이겨야 해요.",
       c:S=>ctl(slider(S,"height","나무 높이",130," m",10,5))+`<p>1 m마다 압력 차가 0.0098 MPa씩 필요해요. 여기선 <b>${(S.height*.0098).toFixed(3)} MPa</b>만큼 필요해요.</p>`,scene:tree}
    ]};
})();

/* 3. 꽃에서 다음 세대로 */
const L3=(()=>{
  function flowers(S){
    const B=[], u=S.travel/100;
    for(const x of [-145,145]){
      B.push(rod("stem"+x,[x,0],[x,108],{y:-18,tone:"acc"}),
        blade("leaf"+x,x,3,37,66,x<0?-1:1));
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        B.push(disk("petal"+x+"_"+i,x+52*Math.cos(a),4,153+52*Math.sin(a),61,42,"",9,a));
      }
      B.push(disk("heart"+x,x,14,153,54,54,"sun"),
        rod("style"+x,[x,153],[x,211],{y:25,t:9,width:9,tone:"acc"}),
        disk("tip"+x,x,25,215,32,12,"acc"));
      for(const r of [-1,1])B.push(
        rod("filament"+x+r,[x+12*r,161],[x+34*r,196],{width:4,y:24,t:3,tone:"acc"}),
        disk("anther"+x+r,x+34*r,27,196,18,21,"sun",7));
    }
    // 출발점의 수술과 도착점의 암술머리 위로 벌의 배가 지나가요.
    const x=-111+256*u,z=256+90*Math.sin(u*Math.PI)+16*u;
    B.push(disk("bee",x,28,z,80,44,"sun",10),
      disk("head",x+46,28,z+13,32,35,"dark",10),
      disk("eye",x+53,38,z+19,8,9,"",2),
      rod("antenna",[x+51,z+28],[x+63,z+49],{width:3,t:3,y:30,tone:"dark"}),
      disk("wingBack",x+12,19,z+42,26,55,"",6,-.55),
      disk("wing",x-13,29,z+37,32,54,"",7,.65+.3*Math.sin(48*u)),
      ...series(2,i=>rod("stripe"+i,[x-17+21*i,z-19],[x-17+21*i,z+19],{y:38,width:9,t:3,tone:"dark"})));
    const drop=Math.max(0,1-u*14)*22+Math.max(0,u*14-13)*21;
    for(const r of [-1,1])B.push(rod("leg"+r,[x+7*r,z-18],[x+12*r,z-25-drop],{y:29,t:3,width:3,tone:"dark"}));
    for(let i=0;i<3;i++){
      B.push(disk("pollen"+i,x+(i-1)*11,32,z-25-drop,10,10,"sun",4));
    }
    return {B,V:[[-240,0,0],[252,0,0],[-110,0,385]]};
  }
  const ready=S=>S.water&&S.air&&S.warm;
  const days=S=>ready(S)?S.day:0;
  return {id:"seed",title:"꽃과 씨앗",sub:"벌에 붙은 꽃가루 한 알에서 새싹까지 따라가요.",legend:sample,
    ...resetPlant({travel:0,tube:0,wind:3,fall:1,water:1,air:1,warm:1,day:4}),
    acts:{fly:(S,dt)=>{if(S.travel>=100)S.travel=0; S.travel=Math.min(100,S.travel+dt*32);return S.travel<100;}},
    goals:[["벌과 꽃이 주고받는 것",0],["꽃가루받이와 수정의 차이",2],["씨앗이 멀리 가는 방법",4],["싹이 트는 조건",5]],
    hud:S=>S.step<2?[["꽃가루",S.travel===100?"암술머리":"벌의 몸",1],["이동",Math.round(S.travel)+"%"]]:
      S.step===2?[["자란 정도",S.tube+"%"],["꽃가루관",S.tube===100?"밑씨에 도착":"자라는 중",1]]:
      S.step===3?[["밑씨","씨앗"],["씨방","열매",1]]:
      S.step===4?[["떠 있는 시간",2+2*S.fall+"초"],["이동 거리",S.wind*(2+2*S.fall)+" m",1]]:
      [["갖춘 조건",S.water+S.air+S.warm+" / 3"],["뿌리 길이",days(S)*3+" mm",1]],
    steps:[
      {n:"벌과 꽃",k:"개념",h:"벌이 꿀을 먹는 동안",
       b:"<p>벌은 꽃에서 꿀을 얻어요. 꽃 안으로 파고들 때 수술 끝의 노란 꽃가루가 몸의 털에 묻어요.</p><p>이 벌이 같은 종류의 다른 꽃을 찾아가면 어떤 일이 생길까요?</p>",scene:flowers},
      {n:"꽃가루받이",k:"직접 해보기",h:"꽃가루를 옆 꽃에 옮겨요",
       b:"<p>꽃 한가운데 초록색 기둥이 암술이에요. 꽃가루가 그 끝인 <b>암술머리</b>에 닿는 일이 꽃가루받이예요.</p>",
       c:S=>ctl(playBtn("fly",S.travel===100?"다시 날기":"옆 꽃으로",16))+(S.travel===100?"<p>꽃가루가 도착했어요. 밑씨가 씨앗으로 자라려면 아직 수정이 필요해요.</p>":""),scene:flowers},
      {n:"수정",k:"직접 해보기",h:"암술 안으로 관이 자라요",
       b:"<p>꽃가루에서 가느다란 관이 자라요. 이 관으로 정세포가 내려가 밑씨 속 난세포와 합쳐지는 일이 <b>수정</b>이에요.</p>",
       c:S=>ctl(slider(S,"tube","꽃가루관 자라기",100,"%"))+`<p>${S.tube===100?"관에서 나온 정세포가 난세포와 합쳐지면 수정란이 돼요. 수정란은 어린 식물인 배로 자라요.":"아래의 둥근 밑씨까지 내려가 보세요."}</p>`,
       scene:S=>({B:[disk("fruit",0,-25,64,160,128,"acc",25),
         rod("style145",[0,126],[0,285],{width:44,y:-22,t:22,tone:"acc"}),disk("tip145",0,-24,295,92,20,"acc",24),
         disk("pollen1",0,0,315,24,24,"sun",4),disk("seed",0,0,64,93,80,"",3),
         disk("egg",0,3,64,32,32,S.tube===100?"sun":"dark",3),
         ...S.tube?[{id:"tube",x:-4,y:4,z:80+224*(1-S.tube/100),w:8,d:2,h:224*S.tube/100,tone:"sun"}]:[]],
         L:[{id:"ovule",x:0,y:0,z:0,dy:45,text:"밑씨"}]})},
      {n:"열매",k:"원리",h:"밑씨를 싸던 부분도 자라요",
       b:"<p>수정 뒤 밑씨는 <b>씨앗</b>이 돼요. 밑씨를 품고 있던 암술 아래쪽의 씨방은 자라서 열매가 돼요.</p><p>새가 열매를 먹고 멀리 날아가 씨앗을 배설하기도 해요.</p>",
       scene:()=>({B:[disk("fruit",0,-38,124,249,240,"sun",60),disk("seed",0,23,124,87,116,"dark",16),
         rod("stalk",[0,242],[-10,286],{y:-8,width:10,t:12,tone:"dark"}),blade("cap",-6,4,266,90),disk("egg",0,40,124,40,62,"acc")],
         L:[{id:"ovule",x:0,y:0,z:0,dy:48,text:"씨앗과 열매"}]})},
      {n:"퍼지기",k:"직접 해보기",h:"천천히 떨어지면 더 멀리 가요",
       b:"<p>민들레는 솜털 덕에 오래 떠 있고 도꼬마리는 갈고리로 동물 털에 붙어요. 바람을 탄 민들레는 얼마나 멀리 갈까요?</p>",
       c:S=>ctl(slider(S,"wind","바람의 속력",8," m/s")+picks("솜털","fall",["없음","있음"],S.fall))+`<p>${S.wind} m/s × ${2+2*S.fall}초 = <b>${S.wind*(2+2*S.fall)} m</b></p>`,
       scene:S=>{const x=-180+S.wind*(2+2*S.fall)*11;
         const B=[prism("seed",[[x,0],[x-10,13],[x-8,35],[x,47],[x+8,35],[x+10,13]],{y:-4,t:8,tone:"dark"}),
           rod("hair",[x,45],[x,101],{width:4,t:4,y:-2})];
         if(S.fall)for(let i=-6;i<=6;i++){
           const a=i*Math.PI/15,dx=74*Math.sin(a);
           B.push(rod("tuft"+i,[x,101],[x+dx,101+dx/2+66*Math.cos(a)],{width:3,t:2,y:0}));
         }
         const W=[{p:series(21,i=>[-180+(x+180)*i/20,0,(S.fall?174:108)+130*(1-(i/20)**2)]),tone:"mute"},
           [[-215,0,0],[221,0,0]]];
         if(S.wind)W.push(arrow([-85,0,333],[-85+22*S.wind,0,333+11*S.wind]));
         return {B,W,V:[[-260,0,0],[252,0,0],[-180,0,285]]};}},
      {n:"싹트기",k:"직접 해보기",h:"젖은 씨앗에도 공기가 필요해요",
       b:"<p>이 콩은 물을 흡수하고 산소로 호흡해 저장한 양분에서 에너지를 얻어요. 온도까지 알맞으면 뿌리부터 나와요.</p>",
       c:S=>ctl(picks("물","water",["부족","충분"],S.water)+picks("산소","air",["부족","충분"],S.air)+picks("온도","warm",["너무 추움","알맞음"],S.warm)),
       legend:"나흘 뒤를 가정한 예시예요. 씨앗마다 필요한 조건이 달라요.",
       scene:S=>{const d=days(S),B=[disk("seed",0,0,105,S.water?100:70,S.water?64:46,"sun",23),
         {id:"soil",x:-145,y:-110,z:-38,w:290,d:110,h:140,tone:"dark"}];
         if(d)B.push(prism("root",[[-6,82],[7,82],[10,50],[24,3],[11,26],[1,50]],{y:0,t:6}),rod("sideRoot",[8,41],[-17,22],{y:6,width:3,t:3}),rod("stem",[0,133],[0,216],{width:12,tone:"acc"}),
           blade("l",0,21,210,100),blade("r",0,21,210,88,-1));
         return {B,V:[[0,0,265]]};}}
    ]};
})();

/* 4. 먹이그물 */
const L4=(()=>{
  // 로트카–볼테라 식. 0.02달마다 4차 룽게–쿠타 방법으로 두 수를 함께 적분해요.
  const slope=([r,f])=>[r*(.6-.04*f),f*(.01*r-.4)];
  const shift=(p,k,h)=>p.map((v,i)=>v+k[i]*h);
  function path(fox){
    const h=.02, points=[[50,fox]];
    for(let i=0;i<1200;i++){
      const p=points.at(-1),a=slope(p),b=slope(shift(p,a,h/2)),c=slope(shift(p,b,h/2)),d=slope(shift(p,c,h));
      points.push(p.map((v,j)=>v+h*(a[j]+2*b[j]+2*c[j]+d[j])/6));
    }
    return points;
  }
  const paths=[6,12,20].map(path), index=S=>Math.round(S.month*50);
  function graph(S){
    const data=paths[S.start],n=index(S),B=[],W=[];
    // 가로축을 화면에서 수평으로 놓아요.
    const pt=(i,v)=>[i*.4-240,0,i*.2-120+v*2.6];
    W.push({p:[pt(0,100),pt(0,0),pt(1200,0)],tone:"solid"});
    for(const j of [0,1]){
      const tone=j?"sun":"acc",p=series(121,i=>pt(i*10,data[i*10][j]));
      W.push({p,tone});
      const [x,y,z]=pt(n,data[n][j]);
      B.push(disk("now"+j,x+j*7,y+j*7,z+j*7,16,16,tone,6));
    }
    W.push({p:[pt(n,0),pt(n,100)],tone:"mute"});
    return {B,W,V:[pt(0,110),pt(1200,110),pt(0,-10),pt(1200,-10)],
      L:[{id:"scale",x:-240,y:0,z:140,dy:-38,text:"100마리"},{id:"zero",x:-240,y:0,z:-120,dy:42,text:"0달"},{id:"end",x:240,y:0,z:120,dy:42,text:"24달"}]};
  }
  function web(S){
    const B=[["풀",0,0],["토끼",0,155],["쥐",155,0],["여우",155,155],["매",155,-155]].map(([top,x,y],i)=>
      ({id:"animal"+i,x:x-128,y:y-32,z:0,w:96,d:64,h:12,top,tone:i===0?"acc":i>2?"sun":""}));
    const links=[[0,1],[0,2],[1,3],[2,3],[2,4]];
    const W=links.map(([i,j])=>{const a=B[i],b=B[j],u=(b.x-a.x)/155,v=(b.y-a.y)/155;
      return arrow([a.x+48+u*50,a.y+32+v*35,13],[b.x+48-u*54,b.y+32-v*40,13]);});
    B.push(...[-1,0,1].map(i=>rod("grass"+i,[-80+i*10,12],[-80+i*26,55],{y:-32,t:5,width:7,tone:"acc"})));
    return {B,W};
  }
  const energy=S=>[10000,100*S.share,S.share*S.share];
  const cascade=S=>{const rabbits=80-4*S.fox;return [200-2*rabbits,rabbits,S.fox];};
  return {id:"web",title:"먹고 먹히는 사이",sub:"풀에 저장된 에너지와 그 풀을 먹고 사는 동물의 수를 살펴봐요.",legend:sample,
    ...resetPlant({share:10,month:0,start:0,fox:10}),
    acts:{run:(S,dt)=>{if(S.month>=24)S.month=0;S.month=Math.min(24,S.month+dt*2);return S.month<24;}},
    goals:[["먹이그물의 화살표",0],["다음 단계로 넘어가는 에너지",1],["토끼와 여우 수의 주기",3],["포식자가 풀에 미치는 영향",4]],
    hud:S=>{
      if(!S.step)return [["여우의 먹이","토끼·쥐"],["쥐의 천적","여우·매"]];
      if(S.step===1)return [["풀","10,000 kJ"],["토끼",energy(S)[1]+" kJ"],["여우",energy(S)[2]+" kJ",1]];
      if(S.step===4){const [g,r,f]=cascade(S);return [["풀",g+"포기",1],["토끼",r+"마리"],["여우",f+"마리"]];}
      const [r,f]=paths[S.start][index(S)];
      return [["시간",S.month.toFixed(1)+"달"],["토끼",r.toFixed(2),1],["여우",f.toFixed(2)]];
    },
    steps:[
      {n:"먹이그물",k:"개념",h:"쥐 한 마리를 두고 길이 갈려요",legend:"화살표는 먹이에서 먹는 쪽으로 향해요.",
       b:"<p>풀을 토끼도 쥐도 먹어요. 쥐를 먹는 동물도 여우와 매 둘이에요. 이렇게 여러 먹이 사슬이 얽힌 것이 <b>먹이그물</b>이에요.</p>",scene:web},
      {n:"에너지",k:"직접 해보기",h:"두 번 건너면 얼마나 남을까요?",
       b:"<p>먹히지 않거나 소화되지 않는 부분이 있고 호흡으로 열도 나가요. 다음 단계의 몸에 새로 저장되는 에너지는 흔히 <b>10%쯤</b>이에요.</p>",
       c:S=>ctl(slider(S,"share","단계마다 넘어가는 비율",25,"%",5))+`<p>처음의 ${(S.share*S.share/100).toFixed(2)}%가 여우 몸에 남아요.</p>`,
       legend:"예시예요. 원판의 넓이가 에너지에 비례해요.",
       scene:S=>{const B=energy(S).map((v,i)=>{const w=3*Math.sqrt(v);return {id:"animal"+[0,1,3][i],...CYL,x:-w/2,y:-w/2,z:i*132,w,d:w,h:15,tone:["acc","","sun"][i]};});
         return {B,W:B.map((b,i)=>[[b.w*.36,-b.w*.36,b.z+8],[126,-126,b.z+8]]),L:["풀","토끼","여우"].map((text,i)=>({id:"en"+i,x:155,y:-155,z:i*132,dy:0,text}))};}},
      {n:"두 동물",k:"직접 해보기",h:"토끼가 늘면 여우도 곧 늘까요?",
       b:"<p>토끼가 많아지면 여우가 먹이를 구하기 쉬워져요. 뒤이어 여우가 늘면 토끼가 더 많이 잡혀요. 두 선의 꼭대기 사이를 보세요.</p>",
       legend:"초록은 토끼, 노랑은 여우예요. 두 종만 넣은 예시예요.",
       c:S=>ctl(playBtn("run","두 해 지켜보기",16)),scene:graph},
      {n:"변화율",k:"직접 해보기",h:"여우가 몇 마리면 토끼가 줄까요?",
       b:"<p>토끼 수를 R, 여우 수를 F라고 해요. 로트카–볼테라 식으로 한 달당 변화율을 구해 조금씩 더했어요.</p><p>토끼 R(0.6 − 0.04F)<br>여우 F(0.01R − 0.4)</p>",
       legend:"초록은 토끼, 노랑은 여우예요. 계수는 예시예요.",
       c:S=>ctl(picks("처음 여우 수","start",["6마리","12마리","20마리"],S.start)+slider(S,"month","시간",24,"달",0,.1))+
         `<p>지금 토끼는 한 달에 ${slope(paths[S.start][index(S)])[0].toFixed(2)}마리꼴로 변해요.</p>`,scene:graph},
      {n:"연쇄 효과",k:"직접 해보기",h:"여우가 사라지면 풀도 줄어요",
       b:"<p>큰 포식자가 여우를 잡는 곳에선 여우가 <b>중간 포식자</b>예요. 여우가 줄면 살아남은 토끼가 풀을 더 먹을 수 있어요.</p>",
       c:S=>ctl(slider(S,"fox","여우 수",20,"마리"))+"<p>토끼 80마리 중 여우 한 마리당 4마리를 잡고, 남은 토끼마다 풀 두 포기를 먹는다고 봤어요.</p>",
       legend:"한 번의 먹이 활동을 가정한 예시예요.",
       scene:S=>columns(["풀","토끼","여우"],cascade(S),1.2,[2],"pop")}
    ]};
})();

/* 5. 물질의 이동 */
const L5=(()=>{
  const names=["대기","나무","낙엽","연료"];
  function carbon(S){
    const take=S.step===1?S.take:S.step?20:0;
    const litter=S.step>=2?15:0, back=S.step===2?S.decay:S.step>=3?10:0;
    const burn=S.step===3?S.burn:0;
    return [80-take+back+burn,40+take-litter,20+litter-back,60-burn];
  }
  function stores(S){
    const pair=[[],[0,1],[2,0],[3,0]][S.step],sc=columns(names,carbon(S),1.6,pair,"stock");
    if(pair.length)sc.A=[{id:"move",from:"stock"+pair[0],to:"stock"+pair[1],w:[0,S.take/40,S.decay/35,S.burn/60][S.step]}].filter(a=>a.w>0);
    return sc;
  }
  function nodules(S){
    const B=[rod("stem",[0,120],[0,250],{y:-14,t:14,tone:"acc"}),
      blade("bean",0,0,244,120),blade("other",0,0,218,98,-1),
      rod("main",[0,120],[0,-65],{width:18,y:-14,t:14,tone:"dark"})];
    for(const r of [-1,1])for(let j=0;j<2;j++){
      const z=105-77*j;
      B.push(rod("branch"+r+j,[0,z],[r*119,z-72+r*40],{width:10,y:1,t:9}));
      for(let k=0;k<3;k++){
        const i=k*4+2*j+(r+1)/2;
        if(i<S.count)B.push(disk("node"+i,r*(35+32*k),10,z-(72-r*40)*(35+32*k)/119,20,21,"sun",6));
      }
    }
    return {B,V:[[-150,0,-85],[150,0,290]],L:[{id:"n",x:0,y:0,z:-84,dy:40,text:"뿌리혹 "+S.count+"개"}]};
  }
  return {id:"cycle",title:"돌고 도는 탄소와 질소",sub:"나무가 자라고 낙엽이 썩을 때 원자가 어디로 가는지 세어 봐요.",legend:"탄소량을 같은 단위로 센 예시예요. 곡선은 탄소의 이동을 보여 줘요.",
    ...resetPlant({take:20,decay:10,burn:20,count:6}),acts:{},
    goals:[["탄소가 머무는 곳",0],["광합성과 분해로 옮겨 가는 탄소",2],["화석 연료와 대기 탄소",3],["세균이 질소를 붙잡는 방법",4]],
    hud:S=>S.step<4?[["대기 탄소",carbon(S)[0],1],["네 곳의 합",carbon(S).reduce((a,b)=>a+b)],...(S.step===3?[["연소로 증가","+"+S.burn]]:[])]:
      S.step===4?[["고정한 N₂",S.count*2+"개"],["질소 원자",S.count*4+"개",1]]:
      [["탄소의 출발점","CO₂"],["질소의 출발점","N₂"]],
    steps:[
      {n:"저장량",k:"개념",h:"같은 탄소가 다른 곳에 있어요",
       b:"<p>대기의 이산화탄소, 줄기를 이루는 물질, 낙엽과 땅속 화석 연료에는 모두 <b>탄소</b>가 들어 있어요.</p><p>네 곳만 골라 상자에 담았어요. 높이는 각 자리의 탄소량이에요.</p>",scene:stores},
      {n:"흡수",k:"직접 해보기",h:"줄기 속 탄소는 공기에서 와요",
       b:"<p>나무가 광합성으로 만든 당을 써서 줄기를 키워요. 나무도 호흡하며 이산화탄소를 내보내니 그만큼은 빼고 세요.</p>",
       c:S=>ctl(slider(S,"take","나무에 더 쌓인 탄소",40))+`<p>대기 80 − ${S.take}, 나무 40 + ${S.take}<br>두 수의 합은 그대로예요.</p>`,scene:stores},
      {n:"분해",k:"직접 해보기",h:"낙엽 속 탄소가 공기로 돌아가요",
       b:"<p>나무에 탄소 20이 쌓인 뒤 잎이 떨어져 15가 낙엽으로 갔어요. 균류와 세균 같은 <b>분해자</b>가 낙엽을 분해하고 호흡하며 이산화탄소를 내놔요.</p>",
       c:S=>ctl(slider(S,"decay","호흡으로 돌아간 탄소",35))+`<p>낙엽과 그 안의 분해자에 남은 탄소: 35 − ${S.decay} = ${35-S.decay}</p>`,scene:stores},
      {n:"연소",k:"직접 해보기",h:"땅속 탄소가 대기로 옮겨 가요",
       b:"<p>분해자가 탄소 10을 돌려보내 대기에 70이 있어요. 이제 오랫동안 땅속에 있던 석탄이나 석유를 태워 봐요.</p>",
       c:S=>ctl(slider(S,"burn","태운 연료 속 탄소",60))+`<p>다른 이동이 없다면 대기 탄소는 70 + ${S.burn} = <b>${70+S.burn}</b>만큼 돼요. 네 곳을 더하면 여전히 200이에요.</p>`,scene:stores},
      {n:"질소 고정",k:"직접 해보기",h:"콩 뿌리에 세균이 살아요",
       b:"<p>대부분의 식물은 공기 중 질소 기체를 바로 쓰지 못해요. 콩의 뿌리혹 속 세균은 질소 기체를 암모니아로 바꿔요. 이게 <b>질소 고정</b>이에요.</p>",
       legend:"뿌리혹 하나에서 질소 분자 두 개씩을 바꾼 예시예요.",
       c:S=>ctl(slider(S,"count","뿌리혹 수",12,"개"))+`<p>N₂ 하나에 질소 원자가 두 개예요. 모두 ${S.count*2} × 2 = ${S.count*4}개예요.</p>`,scene:nodules},
      {n:"다시 흙으로",k:"원리",h:"낙엽 속 질소도 돌아와요",
       b:"<p>식물은 흡수한 질소로 단백질을 만들어요. 잎이 떨어지면 분해자가 단백질을 분해해 질소를 암모늄 형태로 흙에 돌려줘요.</p><p>뿌리는 암모늄을 다시 흡수할 수 있어요.</p>",
       legend:"화살표를 따라 질소 한 바퀴를 돌아보세요.",
       scene:S=>{const sc=nodules(S);
         sc.B.push(prism("fallen",[[130,3],[164,34],[208,40],[244,29],[218,-4],[179,-12]],{y:8,t:6,tone:"sun"}),
           rod("vein",[131,3],[225,24],{y:14,t:3,width:3,tone:"dark"}),
           rod("fungus",[203,12],[203,57],{width:12,y:22,t:8}),
           prism("cap",[[170,44],[177,60],[189,72],[204,78],[220,79],[233,75],[236,67],[210,51]],{y:20,t:12,tone:"acc"}));
         sc.W=[arrow([130,4,275],[194,4,110],"sun"),arrow([168,10,-55],[42,10,-55]),
           arrow([0,0,-14],[0,0,161],"sun")];
         sc.L=[{id:"soil",x:110,y:10,z:-76,dy:43,text:"암모늄"}];return sc;}}
    ]};
})();

startApp("plant",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
