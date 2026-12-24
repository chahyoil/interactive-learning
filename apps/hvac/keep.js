/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const demo="설명을 위해 만든 예시예요.";
const block=(id,x,y,z,w,d,h,tone="",extra={})=>({id,x,y,z,w,d,h,tone,...extra});
const tag=(id,x,y,z,text,dy=-35,tone="")=>({id,x,y,z,text,dy,tone});
const flow=(a,b,tone="sun")=>({p:[a,b],tone:tone+" thick",arrow:1,over:1});
const deg=t=>t.toFixed(1)+"℃";
const gap='<div style="height:8px"></div>';
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const wheel=(id,x,y,z,r,tone,rot)=>block(id,x-r,y,z-r,2*r,10,2*r,tone,{...WHEEL,p:many(5,i=>[[.13,0],[.4,-.13],[.49,.03],[.42,.19],[.12,.07]].map(([a,b])=>{
  const t=i*2*Math.PI/5;
  return [a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)];
})).flat(),rot});

// x와 y를 반대로 움직이면 시간축이 화면에서 수평이에요.
function plot(values,now,base,scale,z,end){
  const pt=(i,t)=>{const x=-144+288*i/(values.length-1); return [x,-x,z+(t-base)*scale];};
  const line=values.map((t,i)=>pt(i,t)), [x,y,h]=line[now];
  return {B:[block("dot",x-8,y-8,h-8,16,16,16,"sun",CYL)],
    W:[{p:[pt(0,base),pt(values.length-1,base)],tone:"mute"},{p:line,tone:"acc thick"},[pt(now,base),line[now]]],
    L:[tag("origin",-144,144,z,base+"℃",34),tag("end",144,-144,z,end,34)]};
}

const L1=(()=>{
  const temp=(S,t)=>20+60*Math.exp(-Math.LN2*t/S.half);
  function cups(S){
    const B=[],L=[],W=[];
    [S.left,40].forEach((t,i)=>{
      const x=i?152:-152, tone=t===40?"":t>40?"sun":"acc";
      B.push(block("saucer"+i,x-65,-65,0,130,130,9,"dark",CYL),
        block("cup"+i,x-52,-52,9,104,104,90,tone,CYL),
        block("tea"+i,x-45,-45,99,90,90,3,"dark",CYL));
      // 손잡이 안쪽은 비워 두고 잔 바깥쪽으로 휘어요.
      const arc=r=>many(17,j=>{
        const a=(j-8)*Math.PI/16;
        return [(i?x:0)+51+1.35*r*Math.cos(a),54+r*Math.sin(a)];
      });
      const grip=prism("grip"+i,[...arc(32),...arc(21).reverse()],{y:-6,t:12,tone});
      // 왼쪽 잔은 손잡이를 앞쪽으로 돌려 두 잔 모두 바깥에 고리가 보여요.
      if(!i) Object.assign(grip,{axis:"x",x:x-6,y:grip.x,w:12,d:grip.w});
      B.push(grip);
      L.push(tag("t"+i,x,0,102,t+"℃",-66));
    });
    if(S.step===1) B.push(block("metal",-100,-12,47,200,24,18,"dark"));
    if(S.step===2){
      W.push(flow([-152,0,111],[-152,0,218]),flow([-140,0,218],[8,0,218]),flow([8,0,206],[8,0,105],"acc"),flow([8,0,95],[-85,0,95],"acc"));
      L[0].x=-223; L[0].y=50;
    }else if(S.step===3){
      for(let j=0;j<3;j++){
        const back=j===1;
        W.push({p:many(65,i=>[(back?-1:1)*(-78+i*156/64),0,38+j*31+6*Math.sin(i*Math.PI/8)]),
          tone:back?"acc":"sun",arrow:1,over:1});
      }
    }else if(S.left!==40){
      const a=S.left>40?85:-85;
      W.push(flow([-a,0,78],[a,0,78]));
    }
    return {B,L,W};
  }
  function cooling(S){
    const g=plot(many(61,i=>temp(S,i)),S.min,20,3,0,"60분");
    g.V=[[0,0,210]];
    g.L.push(tag("start",-144,144,180,"80℃"));
    return g;
  }
  const time=S=>range("지난 시간","min",S.min,0,60,1,S.min+"분","처음","1시간");
  return {id:"transfer",title:"열은 어디로 흐를까",sub:"찻잔 두 개로 열이 가는 길을 찾아봐요.",legend:demo,
    goals:[["열이 흐르는 방향",0],["전도와 대류와 복사",3],["식는 속도가 줄어드는 이유",5]],
    init:()=>({step:0}),enter:S=>Object.assign(S,{left:80,min:10,half:10,halfIndex:1}),acts:{},
    hud:S=>S.step<4?[["온도 차",Math.abs(S.left-40)+"℃"],["열의 흐름",S.left===40?"없음":S.left>40?"왼쪽 → 오른쪽":"오른쪽 → 왼쪽",1]]:
      [["실온","20℃"],["차 온도",deg(temp(S,S.min)),1],["식는 속도",((temp(S,S.min)-20)*Math.LN2/S.half).toFixed(2)+"℃/분"]],
    steps:[
      {n:"방향",k:"직접 해보기",h:"어느 잔이 열을 잃을까요?",
       b:"<p>두 잔 사이에서 열은 저절로 <b>뜨거운 쪽에서 찬 쪽으로만</b> 흘러요. 두 온도를 같게 맞추면 주고받는 양이 같아져요.</p>",
       c:S=>ctl(range("왼쪽 차","left",S.left,0,80,5,S.left+"℃","차갑게","뜨겁게")),scene:cups},
      {n:"전도",k:"원리",h:"쇠막대를 따라 열이 건너가요",
       b:"<p>두 잔을 쇠막대로 이었어요. 쇠 자체가 옮겨 가지 않아도 이웃한 입자들이 에너지를 전해요. 이렇게 물질을 따라 열이 전달되는 게 <b>전도</b>예요.</p>",scene:cups},
      {n:"대류",k:"원리",h:"공기가 움직이며 열을 날라요",
       b:"<p>차 위에서 데워진 공기는 가벼워져 올라가요. 서늘한 공기가 그 자리를 채워요. 공기나 물이 움직이며 열을 옮기는 걸 <b>대류</b>라고 해요.</p>",scene:cups,
       legend:"화살표는 공기의 움직임이에요. "+demo},
      {n:"복사",k:"개념",h:"빈 공간도 건너갈 수 있어요",
       b:"<p>두 잔 모두 눈에 안 보이는 적외선을 내보내요. 뜨거운 잔이 더 많이 보내요. 빛으로 에너지를 전하는 <b>복사</b>는 공기가 없어도 돼요.</p>",scene:cups},
      {n:"냉각 곡선",k:"직접 해보기",h:"처음 10분과 다음 10분은 달라요",
       b:"<p>80℃ 차를 20℃ 방에 뒀어요. 여기서는 10분마다 <b>실온과의 차이</b>가 절반이 돼요. 10분과 20분에 점을 놓아 보세요.</p>",
       c:S=>ctl(time(S)),scene:cooling,legend:"가로는 시간, 높이는 온도예요. "+demo},
      {n:"식는 속도",k:"직접 해보기",h:"실온에 가까워질수록 천천히 식어요",
       b:"<p><b>뉴턴의 냉각 법칙</b>에서는 식는 속도가 실온과의 차이에 비례해요. 잔을 감싸 열이 덜 빠지면 차이가 반으로 줄기까지 더 오래 걸려요.</p>",
       c:S=>ctl(picks("온도 차가 반이 되는 시간","halfIndex",["5분","10분","20분"],S.halfIndex)+gap+time(S))+
         `<p>20 + 60 × ½<sup>(${S.min}/${S.half})</sup> = <b>${deg(temp(S,S.min))}</b></p>`,scene:cooling}
    ],changed:(S,k)=>{if(k==="halfIndex") S.half=[5,10,20][S.halfIndex];}};
})();

// 열교환기의 얇은 금속판과 위아래 관
function coil(id,x,y,z,tone){
  return [...many(6,i=>block(id+i,x-44+i*16,y-23,z+10,8,46,54,tone+" thin")),
    ...[0,64].map((h,i)=>block(id+"pipe"+i,x-48,y-16,z+h,96,32,10,"dark"))];
}

const L2=(()=>{
  const names=["증발기","압축기","응축기","팽창밸브"], states=["기체","기체","액체","액체와 기체"];
  const pos=[[-140,140],[-140,-140],[140,-140],[140,140]];
  const index=S=>Math.floor(S.phase)%4;
  function loop(S){
    const i=index(S),f=S.phase%1,[x,y]=pos[i],[u,v]=pos[(i+1)%4];
    const B=[...coil("cold",-140,140,0,"acc"),...coil("hot",140,-140,0,"sun"),
      block("shell",-182,-182,0,84,84,82,"dark",CYL),
      block("cap",-173,-173,82,66,66,9,"",CYL),
      block("drive",-167,-167,91,54,54,9,"sun",{...CYL,p:gearP(9),rot:S.phase*9}),
      prism("valveL",[[90,10],[130,41],[90,72]],{y:126,t:28,tone:"acc"}),
      prism("valveR",[[190,10],[150,41],[190,72]],{y:126,t:28,tone:"sun"}),
      block("seat",130,126,30,20,28,22,"dark"),
      rod("stem",[140,52],[140,92],{y:134,t:12,width:10,tone:"dark"}),
      ...[90,180].map((a,k)=>block("foot"+k,a,126,0,10,28,10,"dark")),
      block("handle",112,124,92,56,32,8,"dark"),
      ...pos.map(([a,b],j)=>{
        const z=j===0||j===2?74:100;
        return block("joint"+j,a-9,b-9,z,18,18,120-z,"dark",CYL);
      }),
      block("parcel",x+(u-x)*f-13,y+(v-y)*f-13,120,26,26,22,i===1||i===2?"sun":"acc",CYL)];
    const W=pos.map(([a,b],j)=>{
      const [c,d]=pos[(j+1)%4],point=t=>[a+(c-a)*t,b+(d-b)*t,120];
      const tone=j===1||j===2?"sun":"acc";
      // 관은 양 끝의 연결구까지만 잇고, 흐름은 관 윗면에 표시해요.
      const dx=Math.abs(c-a),dy=Math.abs(d-b);
      B.push(block("line"+j,Math.min(a,c)+(dx?8:-6),Math.min(b,d)+(dy?8:-6),110,
        dx?dx-16:12,dy?dy-16:12,10,"thin"));
      return flow(point(.24),point(.68),tone);
    });
    return {B,W,L:pos.map(([a,b],j)=>tag("unit"+j,a,b,j===3?0:135,names[j],j===3?65:-50,i===j?"sun":"mute")),
      V:pos.flatMap(([a,b])=>[[a-14,b+14,142],[a+14,b-14,142]])};
  }
  const power=S=>S.work*3;
  function door(S){
    const q=power(S),out=q+S.work;
    const B=[block("body",-220,-60,0,126,10,200),
      ...[-220,-104].map((x,i)=>block("jamb"+i,x,-50,0,10,99,200)),
      ...[0,190].map((z,i)=>block("panel"+i,-210,-50,z,106,99,10)),
      block("door",S.open?-234:-220,49,0,S.open?14:126,S.open?126:14,200,"acc"),
      block("fridgeGrip",S.open?-243:-123,S.open?146:63,76,S.open?9:12,S.open?12:9,70,"dark"),
      ...coil("hot",145,-20,0,"sun"),
      block("release",118,-47,74,54,54,out*.36,"sun",CYL)];
    if(!S.open) B.push(block("seam",-220,63,150,126,2,3,"dark"));
    if(S.open) B.push(...[58,122].map((z,i)=>block("shelf"+i,-210,-50,z,106,96,6,"dark")),
      ...[-187,-155].map((x,i)=>block("jar"+i,x,16,64,24,24,30,"sun",CYL)));
    const W=[flow([-94,0,90],[85,0,90])];
    if(S.open) W.push(flow([0,180,98],[-128,49,98],"acc"));
    return {B,L:[tag("in",-157,0,200,"흡수 "+q+" W",-100),tag("out",145,-20,74+out*.36,"방출 "+out+" W",-54,"sun")],W};
  }
  return {id:"fridge",title:"냉장고가 차가워지는 법",sub:"냉장고 안에서 꺼낸 열이 어디로 가는지 따라가요.",legend:"냉매의 출구 온도와 절대압력은 설명용 예시예요.",
    goals:[["냉매가 열을 얻고 내놓는 곳",2],["압력을 바꾸는 이유",3],["방에 남는 열",5]],
    init:()=>({step:0}),enter:S=>Object.assign(S,{phase:S.step%4,work:80,open:0}),
    acts:{run:(S,dt)=>{S.phase=(S.phase+dt/3)%4;}},
    hud:S=>{const i=index(S);return S.step===5?[["전력",S.work+" W"],["방에서 흡수",(S.open?power(S):0)+" W"],["방에 남음","+"+(S.open?S.work:4*S.work)+" W",1]]:
      [["출구",names[i],1],["온도",[-5,70,35,-10][i]+"℃"],["압력",[2,10,10,2][i]+" bar"]];},
    steps:[
      {n:"증발기",k:"개념",h:"냉장고 안에서 열을 가져와요",
       b:"<p>관 안을 도는 물질이 <b>냉매</b>예요. 냉장고 속 공기보다 차가운 냉매가 열을 받아 끓으며 기체가 돼요. 이 관이 증발기예요.</p>",scene:loop},
      {n:"압축기",k:"원리",h:"전기를 써서 기체를 눌러요",
       b:"<p>차가운 냉매는 따뜻한 방에 열을 저절로 내놓을 수 없어요. <b>압축기</b>가 기체를 꽉 누르면 압력과 온도가 올라가 방보다 뜨거워져요.</p>",scene:loop},
      {n:"응축기",k:"원리",h:"냉장고 뒤가 따뜻한 까닭이에요",
       b:"<p>뜨거운 기체가 방에 열을 내주며 액체로 돌아와요. 이걸 <b>응축</b>이라고 해요. 온도가 내려가도 압력은 아직 높아요.</p>",scene:loop},
      {n:"팽창밸브",k:"원리",h:"좁은 틈을 지나며 압력이 뚝 떨어져요",
       b:"<p>압력이 낮아지면 끓는 온도도 낮아져요. 액체 일부가 바로 증발하면서 나머지 냉매도 차가워져요. 이제 다시 열을 받을 수 있어요.</p>",scene:loop},
      {n:"한 바퀴",k:"직접 해보기",h:"냉매 한 덩이를 따라가 봐요",
       b:"<p>표식이 떠난 장치의 출구 값을 보여 줘요. 온도가 내려가면서도 압력이 높은 곳을 찾아보세요.</p>",
       c:S=>ctl(playBtn("run","순환 재생",16))+`<p>지금은 <b>${states[index(S)]}</b> 상태로 ${names[(index(S)+1)%4]} 쪽으로 가요.</p>`,scene:loop},
      {n:"열린 문",k:"직접 해보기",h:"문을 열면 방이 더워져요",
       b:"<p>문을 열면 방에서 빼낸 열이 뒤로 다시 나와요. 여기에 <b>쓴 전력만큼</b> 열이 더해져요. W는 초당 에너지의 양을 나타내요.</p>",
       c:S=>ctl(picks("냉장고 문","open",["닫기","열기"],S.open)+gap+range("전력","work",S.work,40,120,10,S.work+" W","작게","크게"))+
         `<p>${S.open?4*S.work+" − "+power(S)+" = "+S.work+" W가 남아요.":"지금은 냉장고 속 음식에서 열을 빼요."}</p>`,
       legend:"작동 중인 한순간이에요. 흡수량은 전력의 3배로 가정했어요.",scene:door}
    ]};
})();

const L3=(()=>{
  // 두 열원의 온도를 고정한 가역 히트펌프의 상한
  const limit=S=>(S.inside+273.15)/Math.abs(S.inside-S.outside);
  const mode=S=>picks("운전 방식","heat",["냉방","난방"],S.heat);
  // 포화 수증기압 근사식(hPa), 전체 압력 1013.25 hPa
  const sat=t=>6.112*Math.exp(17.62*t/(243.12+t));
  const ratio=p=>622*p/(1013.25-p);
  const water=S=>Math.max(0,ratio(sat(26)*S.rh/100)-ratio(sat(S.surface)));
  function units(S){
    const B=[],L=[],W=[],heat=S.heat;
    for(let i=0;i<2;i++){
      const x=i?160:-160,hot=i!==heat,tone=hot?"sun":"acc";
      B.push(block("base"+i,x-66,-48,0,132,96,16,"dark"),...coil("fin"+i,x,-23,16,tone),
        wheel("fan"+i,x,0,62,43,tone,S.heat*Math.PI/5),
        block("hub"+i,x-10,10,52,20,8,20,"dark",WHEEL));
      if(!i) B.push(block("vent",x-58,22,16,116,15,14,""),
        block("slot",x-51,37,20,102,3,5,"dark"));
      L.push(tag("side"+i,x,0,105,(i?"실외 ":"실내 ")+(hot?"방출":"흡수"),-60,hot?"sun":""));
    }
    const a=heat?78:-78;
    W.push(flow([a,0,66],[-a,0,66]));
    if(S.step>=2){
      const h=limit(S)*6;
      B.push(block("output",143,143,0,46,46,h,heat?"sun":"acc",CYL));
      L.push(tag("cop",166,166,0,"COP "+limit(S).toFixed(2),62));
    }
    return {B,L,W};
  }
  function dry(S){
    const m=water(S),B=[...coil("fin0",-110,0,130,"acc"),
      block("tray",-180,-50,0,140,100,12,"dark"),
      ...[-154,-74].map((x,i)=>block("post"+i,x,-32,12,8,16,118,"dark")),
      block("lip",-180,40,12,140,10,14,""),
      block("drain",-40,14,4,76,12,12,"dark")];
    if(m>0){
      B.push(block("water",-174,-15,12,128,54,m,"acc"));
      for(let i=0;i<3;i++){
        const x=[-143,-92,-64][i],z=[72,93,61][i];
        const bulb=many(17,j=>{
          const a=Math.PI*(.8+1.4*j/16);
          return [x+10*Math.cos(a),z+10*Math.sin(a)];
        });
        B.push(prism("drop"+i,[[x,z+22],...bulb],{y:15,t:5,tone:"acc"}));
      }
    }
    const count=Math.round(S.rh/15);
    const W=many(count,i=>{
      const z=168+18*(i-(count-1)/2);
      return flow([195,0,z],[-18,0,z],"acc");
    });
    return {B,L:[tag("side0",-110,0,204,S.surface+"℃",-52),tag("air",125,0,225,"습도 "+S.rh+"%",-42)],W};
  }
  return {id:"pump",title:"에어컨과 히트펌프",sub:"같은 기계로 여름엔 열을 내보내고 겨울엔 들여와요.",legend:"열의 방향과 에너지 양을 보여 주는 예시예요.",
    goals:[["냉방과 난방의 차이",0],["전기보다 큰 난방열",1],["성능계수의 한계",3],["물방울이 맺히는 조건",5]],
    init:()=>({step:0}),enter:S=>Object.assign(S,{heat:S.step>0&&S.step<4?1:0,inside:20,outside:0,surface:12,rh:60}),
    changed:(S,k)=>{if(k==="heat"){S.inside=S.heat?20:26; S.outside=S.heat?0:36;}},
    acts:{},
    hud:S=>S.step>=4?[["공기","26℃"],["표면",S.surface+"℃"],["맺힌 물",water(S).toFixed(2)+" g",1]]:
      S.step<2?[["전기","1 kWh"],["실내",S.heat?"+4 kWh":"−3 kWh",1],["실외",S.heat?"−3 kWh":"+4 kWh"]]:
      [["실내",S.inside+"℃"],["온도 차",Math.abs(S.inside-S.outside)+"℃"],["이론 한계",limit(S).toFixed(2),1]],
    steps:[
      {n:"방향 전환",k:"직접 해보기",h:"실내기와 실외기가 역할을 바꿔요",
       b:"<p>냉방 때는 실내에서 냉매가 증발해요. 밸브로 냉매의 길을 바꾸면 실내에서 응축해 열을 내놔요. 이렇게 열을 퍼 나르는 장치가 <b>히트펌프</b>예요.</p>",
       c:S=>ctl(mode(S)),scene:units},
      {n:"성능계수",k:"개념",h:"전기 1로 열 4를 줄 수 있어요",
       b:"<p>밖에서 얻은 열 3에 전기 1이 더해져 방에 열 4가 들어와요. kWh는 에너지 단위예요.</p><p>쓸모 있는 열을 쓴 전기로 나눈 값이 <b>성능계수(COP)</b>예요. 여기서 난방 COP는 4 ÷ 1 = 4예요.</p>",scene:units},
      {n:"이론 한계",k:"직접 해보기",h:"온도 차가 작을수록 한계가 높아요",
       b:"<p>이상적인 난방 COP의 한계는 <b>실내 절대온도 ÷ 안팎 온도 차</b>예요. 섭씨에 273.15를 더하면 절대온도(K)가 돼요.</p>",
       c:S=>ctl(range("바깥 온도","outside",S.outside,-20,10,1,S.outside+"℃","추운 날","포근한 날"))+
         `<p>293.15 ÷ ${20-S.outside} = <b>${limit(S).toFixed(2)}</b></p>`,scene:units,legend:"기둥은 이상적인 난방 COP예요. 실제 기기의 값은 더 낮아요."},
      {n:"설정 온도",k:"직접 해보기",h:"냉방은 찬 쪽 온도를 써요",
       b:"<p>냉방은 빼낸 열이 기준이라 분자에 찬 쪽의 절대온도를 써요. 냉방과 난방에서 설정 온도를 바꿔 보세요.</p>",
       c:S=>ctl(mode(S)+gap+range("실내 온도","inside",S.inside,18,26,1,S.inside+"℃","18℃","26℃"))+
         `<p>밖은 ${S.outside}℃예요. ${(S.inside+273.15).toFixed(2)} ÷ ${Math.abs(S.inside-S.outside)} = <b>${limit(S).toFixed(2)}</b></p>`,scene:units,
       legend:"기둥은 이상적인 COP예요. 열을 주고받을 때 생기는 손실은 뺐어요."},
      {n:"이슬점",k:"직접 해보기",h:"찬 관에 물방울이 맺혀요",
       b:"<p>공기를 식히다 물방울이 생기기 시작하는 온도가 <b>이슬점</b>이에요. 실내기 관의 표면을 이슬점 아래로 낮춰 보세요.</p>",
       c:S=>ctl(range("표면 온도","surface",S.surface,6,26,1,S.surface+"℃","차갑게","따뜻하게"))+
          `<p>${water(S)>0?"수증기가 물로 변해 받침에 모여요.":"아직 수증기가 물로 변하지 않아요."}</p>`,scene:dry,
       legend:"습도 60%, 건조 공기 1 kg을 표면 온도까지 식힌 근삿값이에요."},
      {n:"제습",k:"직접 해보기",h:"같은 온도라도 습하면 물이 더 나와요",
       b:"<p>관에서 떨어진 물을 호스로 빼내면 공기 중 수증기가 줄어요. 관을 12℃로 두고 들어오는 공기의 상대습도를 바꿔 보세요.</p>",
       c:S=>ctl(range("상대습도","rh",S.rh,30,90,5,S.rh+"%","건조","눅눅")),scene:dry,
       legend:"1기압에서 건조 공기 1 kg과 섞인 수증기로 계산한 근삿값이에요."}
    ]};
})();

const L4=(()=>{
  // 방 전체 열용량 600 kJ/K. 매분 출력을 정한 뒤 그 60초의 열수지식을 적분해요.
  function room(S){
    const wall=S.insulated?30:90,air=S.leak?50:10,H=wall+air;
    const gain=S.sun+100*S.people,history=[];
    let t=26,on=false,q=0,starts=0;
    for(let i=0;i<=120;i++){
      const load=H*(32-t)+gain;
      if(S.mode===1){
        if(t>=S.target+.5) on=true;
        if(t<=S.target-.5) on=false;
      }
      const next=S.mode===2?Math.min(2600,Math.max(0,load+1200*(t-S.target))):on?2600:0;
      if(!q&&next) starts++;
      q=next;
      history.push({t,q,starts,load,wall:wall*(32-t),air:air*(32-t)});
      t+=(load-q)/H*(1-Math.exp(-H/10000));
    }
    return history;
  }
  const at=S=>room(S)[Math.floor(S.minute)];
  const watts=x=>Math.round(x)+" W";
  function house(S){
    const history=room(S),now=Math.floor(S.minute),{q,t}=history[now];
    const controlled=S.step>=4;
    const chartZ=-300;
    const g=plot(history.map(r=>r.t),now,controlled?22:24,controlled?15:9,chartZ,"2시간");
    const {B,W,L}=g;
    // 같은 투영 위치에서 그래프 점이 방 바닥에 그림자를 만들지 않게 해요.
    const dot=B[0];
    dot.x+=360; dot.y+=360; dot.z+=360;
    B.push(block("floor",-160,-104,0,320,208,10,""),
      block("wall",-160,-118,10,320,14,112,""),
      block("side",-174,-118,10,14,222,112,"dark"),
      block("glass",-143,-103,35,106,7,76,S.sun?"sun":"acc"),
      block("frame",-94,-96,35,8,6,76,"dark"),
      block("rail",-143,-96,69,49,6,6,"dark"),
      block("railRight",-86,-96,69,49,6,6,"dark"),
      block("stand",116,-87,10,42,36,6,"dark",CYL),
      block("scale",122,-76,16,30,12,101),
      ...many(5,i=>block("tick"+i,124,-64,48+i*14,8,3,2,"dark thin")),
      block("therm",136,-64,40,8,5,5+(t-20)*5,t>26?"sun":"acc"),
      block("bulb",130,-64,20,20,5,20,t>26?"sun":"acc",WHEEL));
    if(S.insulated) B.push(block("lining",-160,-144,10,320,26,112,"acc"));
    if(S.step>=1){
      for(let i=0;i<(S.leak?3:1);i++) W.push(flow([-143,-94,40+i*23],[-132,7,24+i*23],"bad"));
    }
    if(S.sun){
      B.push(block("sun",-132,-148,165,64,12,64,"sun",WHEEL));
      for(let i=0;i<8;i++){
        const ray=r=>[-100+r*Math.cos(i*Math.PI/4),197+r*Math.sin(i*Math.PI/4)];
        B.push(rod("ray"+i,ray(40),ray(53),{y:-146,t:7,width:6,tone:"sun"}));
      }
      for(let i=0;i<S.sun/200;i++) W.push(flow([-121+23*i,-89,95],[-112+23*i,-10,14]));
    }
    for(let i=0;i<S.people;i++){
      const x=28+i*39;
      B.push(block("person"+i,x-12,67,31,24,20,28,"sun",CYL),
        block("head"+i,x-11,71,59,22,13,22,"",WHEEL));
      for(const side of [-1,1]){
        B.push(block("leg"+i+"_"+side,x+side*6-4,72,10,8,10,21,"dark"),
          rod("arm"+i+"_"+side,[x+side*10,54],[x+side*16,36],{y:75,t:7,width:6,tone:"sun"}));
      }
    }
    if(controlled){
      B.push(block("ac",-12,-104,55,84,27,55,q?"acc":""),
        ...many(3,i=>block("vent"+i,46,-77,67+i*12,20,3,4,"dark thin")),
        wheel("fan",20,-77,82,22,"dark",S.angle),
        block("hub",15,-67,77,10,4,10,"",WHEEL));
      if(q) W.push(flow([20,-54,75],[20,-15,75-q/60],"acc"));
      const level=chartZ+15*(S.target-22);
      W.unshift({p:[[-144,144,level],[144,-144,level]],tone:"sun"});
    }
    L.push(tag("temp",145,-65,170,deg(t),-42));
    g.V=[[-180,-150,230],[170,-150,150],[-170,120,-210]];
    return g;
  }
  const clock=S=>range("지난 시간","minute",Math.floor(S.minute),0,120,1,Math.floor(S.minute)+"분","시작","2시간");
  const run=S=>playBtn("advance",S.minute>=120?"다시 재생":"시간 보내기",16);
  const wall=S=>picks("벽 단열","insulated",["얇게","두껍게"],S.insulated);
  const target=S=>range("희망 온도","target",S.target,24,26,.5,S.target+"℃","24℃","26℃");
  return {id:"room",title:"집 안의 온도 지키기",sub:"바깥 32℃, 실내 26℃에서 시작해 두 시간을 계산해요.",
    legend:"아래 선은 실내 온도예요. 방을 1℃ 데우는 데 600 kJ이 드는 예시예요.",
    goals:[["벽과 틈으로 들어오는 열",1],["햇빛과 사람의 영향",3],["온도조절기가 켜지는 때",4],["인버터의 출력 조절",5]],
    init:()=>({step:0}),enter:S=>Object.assign(S,{insulated:1,leak:0,sun:S.step>=2?400:0,people:S.step>=3?2:0,
      target:25,mode:S.step<4?0:S.step-3,minute:S.step<4?60:0,angle:0}),
    acts:{advance:(S,dt)=>{
      if(S.minute>=120){S.minute=0;S.angle=0;}
      S.angle+=dt*6*at(S).q/2600;
      S.minute=Math.min(120,S.minute+dt*8);
      return S.minute<120;
    }},
    hud:S=>{const r=at(S);return [["시간",Math.floor(S.minute)+"분"],["실내",deg(r.t),1],
      S.step<4?["순유입",watts(r.load)]:["냉방",watts(r.q),1]];},
    steps:[
      {n:"단열",k:"직접 해보기",h:"벽을 두껍게 감싸면 천천히 더워져요",
       b:"<p>안팎 온도 차가 1℃일 때 벽을 통해 들어오는 열을 90 W에서 30 W로 줄여 봐요. 아래 곡선의 왼쪽이 시작이에요.</p>",
       c:S=>ctl(wall(S)+gap+clock(S))+`<p>지금 벽을 통해 ${watts(at(S).wall)}가 들어와요.</p>`,scene:house},
      {n:"틈새바람",k:"직접 해보기",h:"벽을 감싸도 공기가 새요",
       b:"<p>더운 바깥 공기가 창틀 틈으로 들어와요. 단열은 그대로 두고 공기가 드나드는 양만 바꿔 보세요.</p>",
       c:S=>ctl(picks("창틀 틈","leak",["작게","크게"],S.leak)+gap+clock(S))+
        `<p>벽 ${watts(at(S).wall)}에 틈새바람 ${watts(at(S).air)}가 더해져요.</p>`,scene:house},
      {n:"햇빛",k:"직접 해보기",h:"안팎 온도가 같아도 햇빛은 들어와요",
       b:"<p>창을 지난 햇빛이 바닥을 데워요. 햇빛이 강하면 방이 바깥보다 더 뜨거워져 벽으로 열이 빠져나갈 수도 있어요.</p>",
       c:S=>ctl(range("햇빛으로 얻는 열","sun",S.sun,0,800,200,S.sun+" W","가림","활짝")+gap+clock(S)),scene:house},
      {n:"사람",k:"직접 해보기",h:"사람이 모이면 더 빨리 더워져요",
       b:"<p>한 사람이 방에 100 W씩 열을 보탠다고 해 봐요. 들어온 열에서 나간 열을 빼고, 남은 에너지로 온도가 얼마나 오를지 계산해요.</p>",
       c:S=>ctl(range("방 안 사람","people",S.people,0,4,1,S.people+"명","빈방","4명")+gap+clock(S)),scene:house},
      {n:"온도조절기",k:"직접 해보기",h:"조금 더워지면 켜고 시원해지면 꺼요",
       b:"<p>희망 온도보다 0.5℃ 높으면 켜고 0.5℃ 낮으면 꺼요. 그 사이에서는 그대로 둬요. 재생하며 곡선이 꺾이는 곳을 보세요.</p>",
       c:S=>ctl(target(S)+gap+run(S))+`<p>지금까지 ${at(S).starts}번 켰어요.</p>`,scene:house,
       legend:"노란 선은 희망 온도예요. 1분마다 켤지 정하는 예시예요."},
      {n:"인버터",k:"직접 해보기",h:"필요한 만큼만 열을 빼요",
       b:"<p><b>인버터</b>로 압축기 속도를 바꿔요. 희망 온도에 가까워지면 들어오는 열만큼만 빼도록 출력을 줄여 봐요.</p>",
       c:S=>ctl(picks("같은 방에서 비교해요","control",["켜고 끄기","인버터"],S.mode-1)+gap+clock(S)+gap+run(S)),
       scene:house,legend:"노란 선은 25℃예요. 최대 냉방 능력은 두 방식 모두 2,600 W인 예시예요."}
    ],changed:(S,k)=>{if(k==="control") S.mode=S.control+1;}};
})();

startApp("hvac",[L1,L2,L3,L4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
