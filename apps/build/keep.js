/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const legend="원리를 배우는 단순한 모델이에요. 실제 설계에는 쓸 수 없어요.";
const block=(id,x,y,z,w,d,h,tone="",face="")=>({id,x,y,z,w,d,h,tone,face});
const arrow=(p,tone="acc")=>({p,tone,over:1,arrow:1});
const fmt=x=>+x.toFixed(2);
const resetTo=defaults=>S=>Object.assign(S,defaults);
const lessonStep=(scene,n,k,h,b,c)=>({scene,n,k,h,b:`<p>${b}</p>`,c});

const L1=(()=>{
  const defaults={depth:2,area:4,piles:3};
  function scene(S){
    const s=S.step, deep=s===4, w=60*Math.sqrt(S.area), B=[
      block("rock",-190,-90,0,380,180,55,"dark","단단한 층"),
      block("clay",-190,-90,55,380,deep?90:180,95,"",deep?"":"점토"),
      block("sand",-190,-90,150,380,deep?90:180,55,"sun",deep?"":"모래")], W=[];
    if(s===1){
      const z=205-30*S.depth;
      // 오른쪽 앞을 3 m 파내고 왼쪽에 지층 이름을 남겨요.
      B.splice(1,2,
        block("clay",-190,-90,55,190,180,95,"","점토"),
        block("sand",-190,-90,150,190,180,55,"sun","모래"),
        block("bottom",0,-90,55,190,180,60),
        block("backClay",0,-90,115,190,50,35),
        block("backSand",0,-90,150,190,50,55,"sun"),
        block("water",-40,90,z-3,230,4,3,"acc"));
      if(z>115) B.push(block("pool",0,-40,115,190,130,z-115,"acc"));
      W.push(arrow([[210,90,205],[210,90,z]]));
    }
    if(s>=2){
      const y=deep?44:0, d=deep?82:w;
      B.push(block("pad",-w/2,y-d/2,205,w,d,25,"acc"),block("post",-24,y-24,230,48,48,92,"dark"));
      W.push(arrow([[0,y,390],[0,y,325]],"sun"));
      if(deep) for(let i=0;i<S.piles;i++)
        B.push({...block("pile"+i,-60+(i+.5)*120/S.piles-10,34,55,20,20,150,"acc"),...CYL});
      if(s===3) for(const x of [-.37,0,.37]) W.push(arrow([[x*w,w/2,204],[x*w,w/2,204-120/S.area]]));
    }
    return {B,W};
  }
  const step=(...a)=>lessonStep(scene,...a);
  return {id:"ground",title:"땅 파기와 기초",sub:"땅을 잘라 보고 건물의 무게를 받아 줄 곳을 찾아요.",legend,
    init:()=>({step:0,...defaults}),enter:resetTo(defaults),acts:{},
    goals:[["흙의 층과 지하수",1],["기초 넓이와 압력",3],["말뚝으로 힘을 보내는 길",4]],
    hud:S=>S.step===0?[["지층","3개"]]:S.step===1?[["지하수 깊이",S.depth+" m"],["굴착 깊이","3 m"],["물에 잠긴 깊이",Math.max(0,3-S.depth)+" m",1]]:
      S.step===4?[["말뚝",S.piles+"개"],["한 개당 평균",fmt(600/S.piles)+" kN",1]]:
      [["무게","600 kN"],["넓이",S.area+" m²"],["평균 압력",fmt(600/S.area)+" kPa",1]],
    steps:[
      step("지층","개념","발밑에 어떤 흙이 있을까요?","공사할 땅에 구멍을 뚫어 흙을 꺼내 봐요. 여기선 모래 아래에 점토가 있고 더 깊은 곳에 단단한 층이 있어요."),
      step("지하수","직접 해보기","파낸 곳에 물이 차오를까요?","흙 사이가 물로 가득 차기 시작하는 높이에 선을 그었어요. 땅을 3 m 파고 물이 주변과 같은 높이까지 찬다고 해 봐요.",
        S=>ctl(range("지표에서 물까지","depth",S.depth,1,5,.5,S.depth+" m","얕게","깊게"))+`<p>${S.depth<3?"바닥보다 물이 높아요.":S.depth===3?"물 높이가 바닥과 같아요.":"물이 바닥보다 아래에 있어요."}</p>`),
      step("얕은 기초","원리","기둥 아래에 넓은 발을 달아요","지표 가까운 흙이 잘 받쳐 주면 넓은 판을 얹어 힘을 나눠요. 이게 <b>얕은 기초</b>예요. 기둥이 누르는 힘은 킬로뉴턴(kN)으로 나타내요."),
      step("압력","직접 해보기","같은 무게로 덜 누를 수 있어요","<b>평균 압력은 무게 ÷ 넓이</b>예요. 1 m²에 1 kN이 걸리면 1 kPa이에요. 판을 넓히면 아래 화살표가 얼마나 짧아질까요?",
        S=>ctl(range("판 넓이","area",S.area,1,9,1,S.area+" m²","좁게","넓게"))+`<p>600 ÷ ${S.area} ≈ <b>${fmt(600/S.area)} kPa</b></p>`),
      step("말뚝","직접 해보기","깊은 층까지 말뚝을 내려요","윗흙이 무르면 말뚝을 쓸 수 있어요. 앞쪽 흙을 걷어 내고 말뚝 끝이 단단한 층에 힘을 전하는 모습을 볼게요.",
        S=>ctl(range("말뚝 수","piles",S.piles,2,6,1,S.piles+"개","2개","6개"))+"<p>600 kN을 똑같이 나눴어요. 말뚝 옆면과 흙 사이의 마찰도 힘을 받을 수 있어요.</p>")
    ]};
})();

const L2=(()=>{
  const defaults={load:600,mask:15}, xs=[-180,-60,60,180];
  const active=S=>xs.filter((x,i)=>S.mask&(1<<i)).length;
  function scene(S){
    const B=[block("base",-225,-55,0,450,110,26,"dark","기초")], W=[], s=S.step;
    xs.forEach((x,i)=>{
      const on=S.mask&(1<<i);
      if(on){
        const post=block("post"+i,x-20,-20,26,40,40,144,s===4?"acc":"");
        if(s===4&&active(S)>1) post.hit=["mask",S.mask^(1<<i)];
        B.push(post);
        if(s>=3) W.push(arrow([[x,20,162],[x,20,162-S.load/active(S)/5]],"sun"));
      }else B.push({...block("slot"+i,x-22,-22,26,44,44,4,"sun"),hit:["mask",S.mask|(1<<i)]});
    });
    if(s>=1) B.push(block("beam",-212,-26,170,424,52,34,"acc","보"));
    if(s>=2) B.push(block("floor",-220,-72,204,440,98,28,"","바닥"));
    if(s>=3) xs.forEach((x,i)=>B.push({...block("load"+i,x-29,-52,232,58,58,S.load/10,"sun"),...CYL}));
    return {B,W};
  }
  const step=(...a)=>lessonStep(scene,...a);
  return {id:"frame",title:"기둥과 보",sub:"바닥에 올린 짐이 기초까지 어떻게 전달되는지 따라가요.",legend,
    init:()=>({step:0,...defaults}),enter:resetTo(defaults),acts:{restore:S=>S.mask=15},
    goals:[["기둥과 보의 역할",1],["바닥에서 기초까지",2],["기둥 수와 평균 부담",4]],
    hud:S=>[["기둥",active(S)+"개"],...(S.step<3?[["보",S.step?"1개":"없음"]]:[["짐",S.load+" kN"],["기둥당 평균",fmt(S.load/active(S))+" kN",1]])],
    steps:[
      step("기둥","개념","기초 위에 기둥을 세워요","기둥은 위에서 누르는 힘을 받아 아래로 전해요. 기둥의 위아래를 누르면 길이가 아주 조금 짧아져요. 이걸 <b>압축</b>이라고 해요."),
      step("보","원리","기둥 사이를 가로질러요","기둥 머리를 잇는 긴 부재가 <b>보</b>예요. 기둥 사이에 짐을 올리면 보가 휘면서 양쪽 기둥으로 힘을 보내요."),
      step("바닥","원리","바닥을 얹으면 길이 이어져요","바닥판이 사람이 서 있는 곳에서 힘을 받아 보로 넘겨요. 그림은 바닥을 받치는 여러 줄 가운데 한 줄을 잘라 본 모습이에요."),
      step("짐 싣기","직접 해보기","짐을 두 배로 늘려 볼까요?","노란 짐이 바닥과 보를 눌러요. 화살표 길이는 기둥 하나가 받는 평균 힘이에요. 골조 자체의 무게는 뺐어요.",
        S=>ctl(range("짐 전체","load",S.load,200,1000,50,S.load+" kN","가볍게","무겁게"))+`<p>${S.load} ÷ 4 = ${S.load/4} kN이에요.</p>`),
      step("기둥 빼기","직접 해보기","기둥을 눌러 빼 보세요","마지막 하나는 남겨 둬요. 노란 자리를 누르면 다시 세워져요. 실제 힘은 위치에 따라 다르고 구조가 무너질 수도 있어요.",
        S=>ctl(act("restore","모두 세우기"))+`<p>600 ÷ ${active(S)} = <b>${600/active(S)} kN</b>이에요. 처음의 ${fmt(4/active(S))}배예요.</p>`)
    ]};
})();
const L3=(()=>{
  const defaults={cm:8,glass:0,rh:60};
  // 면적당 열저항(m²·K/W), 실내 20도, 실외 0도
  function heat(S){
    const R=.5+S.cm/100/.04, U=[5,2,1][S.glass], window=S.step>=3;
    const loss=(window?8:10)*20/R+(window?2*20*U:0);
    const surface=20-.12*U*20, a=Math.log(S.rh/100)+17.62*20/263.12;
    return {R,loss,surface,dew:243.12*a/(17.62-a)};
  }
  function scene(S){
    const {loss,surface,dew}=heat(S), gap=S.step===0?65:0, d=S.cm*5;
    const B=[block("sill",-178,-125-gap,0,356,245+gap,20,"dark")], W=[];
    const layer=(id,y,depth,tone)=>{
      if(S.step<3) B.push(block(id,-160,y,20,320,depth,220,tone));
      else {
        B.push(block(id+"l",-160,y,20,96,depth,220,tone),block(id+"r",64,y,20,96,depth,220,tone),
          block(id+"b",-64,y,20,128,depth,54,tone),block(id+"t",-64,y,184,128,depth,56,tone));
      }
    };
    layer("outer",-95-gap,18,"dark");
    if(d) layer("ins",-77,d,"sun");
    layer("inner",-77+d+gap,48,"");
    const front=-29+d+gap;
    if(S.step>=3){
      B.push(block("frameB",-64,front-48,74,128,54,9,"dark"),
        block("frameT",-64,front-48,175,128,54,9,"dark"),
        block("frameL",-64,front-48,83,8,54,92,"dark"),
        block("frameR",56,front-48,83,8,54,92,"dark"),
        block("ledge",-72,front+6,74,144,15,9));
      for(let i=0;i<=S.glass;i++) B.push(block("glass"+i,-56,front-6-i*18,83,112,6,92,"acc"));
      for(const x of [-28,-12]) B.push(rod("shine"+x,[x,117],[x+32,159],{width:5,y:front,t:1}));
      if(S.step===4&&dew>=surface) for(let i=0;i<9;i++){
        const x=-42+(i%3)*36,z=97+Math.floor(i/3)*27;
        B.push(prism("drop"+i,[[x,z],[x+6,z+14],[x+12,z],[x+11,z-5],[x+6,z-7],[x+1,z-5]],{y:front+1,t:3,tone:"sun"}));
      }
    }
    if(S.step>0&&S.step<4) for(const x of [-110,0,110]) W.push(arrow([[x,-95,250],[x,-115-loss*.3,250]],"bad"));
    return {B,W,L:[{id:"in",x:-110,y:145,z:20,dy:28,text:"안 20°C"},{id:"out",x:110,y:-185,z:260,dy:-28,text:"밖 0°C"}]};
  }
  const step=(...a)=>lessonStep(scene,...a);
  return {id:"wall",title:"벽과 단열",sub:"겨울에 따뜻한 방에서 열이 빠져나가는 길을 살펴봐요.",legend,
    init:()=>({step:0,...defaults}),enter:resetTo(defaults),acts:{},
    goals:[["벽을 이루는 층",0],["열저항과 열손실",2],["창의 성능과 결로",4]],
    hud:S=>{const m=heat(S);return S.step===4?[["창 안쪽",fmt(m.surface)+"°C"],["이슬점",m.dew.toFixed(1)+"°C"],["결로",m.dew>=m.surface?"생겨요":"없어요",1]]:
      [[S.step<3?"벽 넓이":"벽과 창",S.step<3?"10 m²":"8 + 2 m²"],["벽 열저항",fmt(m.R)],["열손실",S.step?fmt(m.loss)+" W":"–",1]];},
    steps:[
      step("벽 단면","개념","벽을 한 겹씩 벌려 봐요","밖에서부터 비바람을 막는 외장재, 열이 잘 통하지 않는 노란 단열재, 안쪽 벽이 있어요. 위에서 각 층의 두께를 볼 수 있어요."),
      step("열저항","원리","열이 지나가기 어려울수록 커요","<b>열저항</b>은 두께(m)를 열전도율로 나눠요. 열전도율은 열이 잘 통하는 정도예요. 여기선 0.04 W/(m·K)예요.",
        ()=>"<p>8 cm는 0.08 m예요. 단열재의 0.08 ÷ 0.04 = 2에 나머지 0.5를 더하면 전체는 2.5 m²·K/W예요.</p>"),
      step("두께","직접 해보기","열이 얼마나 빠져나갈까요?","열손실은 <b>넓이 × 온도 차 ÷ 열저항</b>이에요. 화살표가 길수록 초마다 나가는 열이 많아요.",
        S=>ctl(range("단열재","cm",S.cm,0,16,1,S.cm+" cm","없음","두껍게"))+`<p>10 × 20 ÷ ${fmt(heat(S).R)} ≈ <b>${fmt(heat(S).loss)} W</b></p>`),
      step("창문","직접 해보기","벽 한가운데 창을 내요","창 2 m²와 남은 벽 8 m²의 손실을 더해요. 유리 사이에 갇힌 공기층은 열이 지나가는 걸 늦춰요.",
        S=>ctl(picks("유리","glass",["한 겹","두 겹","세 겹"],S.glass))+`<p>벽 64 W에 창 ${fmt(heat(S).loss-64)} W가 더해져요.</p>`),
      step("결로","직접 해보기","창에 물방울이 맺힐까요?","공기를 식힐 때 물방울이 생기기 시작하는 온도가 <b>이슬점</b>이에요. 한 겹 창의 안쪽 온도와 비교해 보세요.",
        S=>ctl(range("실내 상대 습도","rh",S.rh,20,80,1,S.rh+"%","건조","습함"))+`<p>${heat(S).dew>=heat(S).surface?"창이 이슬점 이하라 수증기가 물로 변해요. 이게 결로예요.":"창이 이슬점보다 따뜻해요."}</p>`)
    ]};
})();

const L4=(()=>{
  const defaults={slope:2,wet:1,count:2,flow:100,t:0};
  function scene(S){
    const B=[block("deck",-220,-92,0,440,184,18,"dark")],W=[],s=S.step;
    if(s<3){
      B.push({...block("feed",-204,-14,18,28,28,240,"acc"),...CYL},
        rod("tap",[-190,268],[-112,268],{width:20,t:20,y:-10,tone:"acc"}),
        prism("sink",[[-174,210],[-150,168],[-74,168],[-50,210]],{y:-42,t:84}),
        block("rim",-176,-48,210,134,96,4),
        block("back",-176,-48,214,134,10,13),
        block("lip",-176,38,214,134,10,13),
        block("left",-176,-38,214,10,76,13),
        block("right",-52,-38,214,10,76,13),
        {...block("plug",-124,-12,214,24,24,2,"dark"),...CYL},
        {...block("spout",-123,-11,246,22,22,12,"acc"),...CYL},
        block("support",-155,-42,18,85,14,150));
      W.push(arrow([[-190,14,48],[-190,14,268],[-112,14,268],[-112,14,222]],"sun"));
      if(s){
        const end=126-S.slope*10;
        B.push(rod("drain",[-32,126],[196,end],{y:-10,t:20,width:20,tone:"dark"}));
        if(s===1) B.push(prism("neck",[[-122,168],[-102,168],[-102,136],[-32,136],[-32,116],[-122,116]],{y:-10,t:20}));
        else {
          B.push(prism("trap",[[-122,168],[-102,168],[-102,78],[-62,78],[-62,136],[-32,136],[-32,116],[-42,116],[-42,58],[-122,58]],{y:-10,t:20}));
          if(S.wet) B.push(prism("seal",[[-120,116],[-104,116],[-104,76],[-60,76],[-60,116],[-44,116],[-44,60],[-120,60]],{y:11,t:3,tone:"acc"}));
          W.push(arrow([[190,15,end],[-50,15,126],...(S.wet?[]:[[-50,15,68],[-112,15,68],[-112,15,157]])],"bad"));
        }
        if(s===1&&S.slope) W.push(arrow(S.slope>0?[[-30,16,126],[190,16,end]]:[[190,16,end],[-30,16,126]],"sun"));
      }
    }else if(s<5){
      const off=S.count>3;
      B.push(block("power",-210,-32,18,90,64,126,"","전원"),block("switch",-76,-28,18,105,56,102,off?"bad":"acc","차단기"));
      for(const x of [-58,-3]) B.push({...block("pin"+x,x-8,-8,120,16,16,16,"dark"),...CYL});
      B.push(rod("lever",[-58,134],[-3,off?184:134],{width:12,y:8,t:8,tone:"sun"}));
      const wire=p=>W.push({p,tone:"solid",over:1});
      const top=50+65*(S.count-1);
      for(let i=0;i<S.count;i++){
        const z=50+65*i;
        B.push({...block("lamp"+i,104,-6,z-24,48,12,48,off?"":"sun"),...WHEEL});
        wire([[63,6,z],[104,6,z]]);
        wire([[152,6,z],[194,6,z]]);
        for(const sign of [-1,1]) wire([[115,6,z-13*sign],[141,6,z+13*sign]]);
      }
      wire([[-165,6,144],[-165,6,170],[-58,6,170],[-58,6,136]]);
      wire([[-3,6,134],[63,6,134]]);
      wire([[63,6,50],[63,6,Math.max(top,134)]]);
      const high=Math.max(222,top+55);
      wire([[194,6,50],[194,6,high],[-248,6,high],[-248,6,70],[-210,6,70]]);
    }else{
      B.push(block("wall",-220,-92,18,440,16,220),block("roof",-220,-92,238,440,28,14,"dark"),
        {...block("fan",64,-76,100,116,12,116,"dark"),...WHEEL},
        {...block("blades",72,-64,108,100,9,100,"sun"),axis:"y",p:gearP(6,.62),rot:S.t},
        {...block("hub",109,-55,145,26,8,26),...WHEEL});
      for(let i=0;i<3;i++) W.push(arrow([[-234,10,50+i*44],[-175+S.flow*.8,10,50+i*44]]));
      W.push(arrow([[182,-76,158],[182,-184,158]],"sun"));
    }
    return {B,W,V:s===5?[[-240,-92,260],[250,92,0]]:[]};
  }
  const step=(...a)=>lessonStep(scene,...a);
  return {id:"services",title:"물과 전기가 다니는 길",sub:"세면대가 있는 방에 물과 전기, 공기가 다닐 길을 내요.",legend,
    init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults,{count:S.step===3?1:2}),
    acts:{spin:(S,dt)=>{S.t+=dt*S.flow/30;}},
    goals:[["급수와 배수의 차이",1],["트랩에 물이 고이는 이유",2],["전기 회로와 차단기",4],["환기량과 방 크기",5]],
    hud:S=>S.step===0?[["급수","수압"]]:S.step===1?[["수평 거리","4 m"],["끝의 높이 변화",-4*S.slope+" cm",1]]:
      S.step===2?[["고인 물",S.wet?"있음":"없음"],["냄새 길",S.wet?"막힘":"열림"]]:
      S.step<5?[["필요 전류",S.count*3+" A"],["흐르는 전류",(S.count>3?0:S.count*3)+" A",1],["회로",S.count>3?"끊김":"연결"]]:
      [["방 부피","100 m³"],["시간당 환기",S.flow/100+"회",1]],
    steps:[
      step("급수","원리","물은 어떻게 위로 올라올까요?","수도관 속 물을 미는 힘이 <b>수압</b>이에요. 압력이 충분하면 물이 위층 수도꼭지까지 올라와요."),
      step("배수","직접 해보기","배수관 끝을 낮춰 보세요","사용한 물은 중력으로 흘러요. 기울기 1%면 수평으로 1 m 갈 때 1 cm 낮아져요. 그림은 높이 차를 키웠어요.",
        S=>ctl(range("내리막 기울기","slope",S.slope,-2,6,.5,S.slope+"%","오르막","내리막"))+`<p>${S.slope>0?"오른쪽 출구로 흘러요.":S.slope<0?"출구가 높아 물이 되돌아올 수 있어요.":"높이 차가 없어요."}</p>`),
      step("트랩","원리","구부러진 관에 물을 남겨요","배수관의 굽은 부분을 <b>트랩</b>이라고 해요. 고인 물이 하수관에서 올라오는 냄새를 막아요. 빨간 화살표를 따라가 보세요.",
        S=>ctl(picks("트랩 상태","wet",["말랐을 때","물이 있을 때"],S.wet))),
      step("회로","원리","전기가 돌 길을 이어요","전원에서 차단기를 거쳐 전등으로, 다시 전원으로 이어지는 길이 <b>회로</b>예요. 중간이 끊기면 불이 꺼져요."),
      step("차단기","직접 해보기","전등을 하나씩 더 켜 봐요","전등 한 개에 3 A가 필요해요. A는 전류의 단위예요. 여기서는 합이 10 A를 넘으면 차단기가 즉시 길을 끊는다고 해요.",
        S=>ctl(range("전등 수","count",S.count,1,5,1,S.count+"개","1개","5개"))+`<p>3 × ${S.count} = ${3*S.count} A라서 ${S.count>3?"전부 꺼져요.":"불이 켜져요."}</p>`),
      step("환기","직접 해보기","방 한 칸만큼 공기를 바꿔요","팬이 공기를 빼면 바깥 공기가 들어와요. 한 시간에 들어온 공기 부피를 방 부피로 나누면 환기 횟수가 돼요.",
        S=>ctl(range("시간당 공기량","flow",S.flow,50,250,10,S.flow+" m³","적게","많이")+playBtn("spin","팬 돌리기",16)))
    ]};
})();
const L5=(()=>{
  const defaults={t:0,period:1,drive:1,mode:0};
  // 지반 변위에 대한 1자유도계의 정상상태 절대변위 전달함수
  // H = (1 + 2iζr) / (1 - r² + 2iζr)
  function motion(S){
    const T=S.period*[1,.7,.5,2.5,1][S.mode], damping=[.08,.08,.08,.15,.32][S.mode];
    if(!S.step) return {T,g:0,x:32*Math.cos(2*Math.PI*S.t/T),amp:32};
    const r=T/S.drive, a=1-r*r,b=2*damping*r,den=a*a+b*b;
    const re=(a+b*b)/den,im=b*(a-1)/den,phase=2*Math.PI*S.t/S.drive;
    return {T,g:10*Math.sin(phase),x:10*(re*Math.sin(phase)+im*Math.cos(phase)),amp:10*Math.hypot(re,im)};
  }
  function scene(S){
    const {g,x}=motion(S),iso=S.mode===3,base=iso?x:g;
    const B=[block("earth",g-180,-70,0,360,140,26,"dark","지반"),
      block("pad",base-140,iso?-32:-54,56,280,iso?64:108,18,"acc")];
    for(const j of [-1,1]){
      const u=j*94;
      if(iso) for(let i=0;i<5;i++) B.push({...block("rubber"+j+"_"+i,u+g+(x-g)*(i+.5)/5-24,-24,26+6*i,48,48,6,i%2?"dark":"sun"),...CYL});
      else B.push(block("foot"+j,u+g-24,-24,26,48,48,30));
    }
    for(let i=0;i<3;i++){
      const z=74+i*90,l=base+(x-base)*i/3,h=base+(x-base)*(i+1)/3;
      for(const j of [-1,1]) B.push(prism("post"+i+j,[[l+j*100-10,z],[l+j*100+10,z],[h+j*100+10,z+74],[h+j*100-10,z+74]],{y:-14,t:28}));
      const front=S.mode===1||S.mode===4?25:47;
      B.push(block("floor"+i,h-132,-47,z+74,264,47+front,16,i===2?"sun":"dark"));
      if(S.mode===1||S.mode===4){
        const p=[l+100,z+5],q=[h-100,z+69];
        B.push(rod("brace"+i,p,q,{width:9,y:14,t:11,tone:"acc"}));
        if(S.mode===4) B.push(rod("damper"+i,[p[0]+(q[0]-p[0])*.3,z+24.2],[p[0]+(q[0]-p[0])*.7,z+49.8],{width:20,y:25,t:12,tone:"sun"}));
      }
      if(S.mode===2) B.push(prism("panel"+i,[[l-90,z],[l+90,z],[h+90,z+74],[h-90,z+74]],{y:-12,t:24,tone:"acc"}));
    }
    return {B,V:[[-214,-75,350],[214,75,0],[-214,75,0],[214,-75,350]],
      W:[[[0,55,74],[0,55,380]],arrow([[0,55,372],[x||.01,55,372]],"bad")]};
  }
  const step=(n,h,b,control)=>lessonStep(scene,n,"직접 해보기",h,b,S=>ctl(control(S)+playBtn("shake","흔들기",16)));
  const compare=name=>S=>picks("같은 지반에서 비교해요","mode",["기본",name],S.mode?1:0);
  return {id:"quake",title:"지진에 버티기",sub:"지반과 옥상의 움직임을 비교하며 흔들림을 줄이는 방법을 찾아요.",legend,
    init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults,{mode:Math.max(0,S.step-1)}),
    changed:(S,k)=>{if(k==="mode"&&S.mode) S.mode=S.step-1; S.t=0;},
    acts:{shake:(S,dt)=>{S.t+=dt;}},
    goals:[["한 번 왕복하는 시간",0],["주기가 맞을 때의 공진",1],["가새와 전단벽",3],["면진과 제진의 차이",5]],
    hud:S=>{const m=motion(S);return [["건물 주기",fmt(m.T)+"초"],...(S.step?[["지반 주기",S.drive+"초"],["옥상 진폭",fmt(m.amp/10)+"배",1]]:[["왕복 횟수",Math.floor(S.t/m.T)+"회",1]])];},
    steps:[
      step("주기","한 번 왕복하는 시간을 재요","옥상을 옆으로 당겼다 놓았어요. 제자리로 돌아와 같은 방향으로 다시 움직일 때까지 걸리는 시간이 <b>주기</b>예요. 여기선 마찰을 뺐어요.",
        S=>range("건물의 고유 주기","period",S.period,.5,2.5,.1,S.period+"초","빠르게","느리게")),
      step("공진","그네를 때맞춰 밀듯 흔들어요","지반이 반복해서 흔들려요. 두 주기가 가까우면 흔들림이 커져요. 이게 <b>공진</b>이에요. 옥상이 중심에서 움직이는 최대 거리인 진폭을 지반과 비교해요.",
        S=>range("지반 주기","drive",S.drive,.5,2.5,.1,S.drive+"초","짧게","길게")),
      step("가새","대각선으로 삼각형을 만들어요","기둥 사이를 비스듬히 잇는 막대가 <b>가새</b>예요. 네모가 옆으로 기울기 어려워져요. 이 예에선 건물 주기가 짧아져 공진에서 멀어져요.",compare("가새")),
      step("전단벽","벽 전체로 옆힘을 받아요","옆에서 미는 힘을 받도록 만든 벽이 <b>전단벽</b>이에요. 여기서는 벽을 넣어 건물이 더 뻣뻣해지고 주기가 절반이 됐어요.",compare("전단벽")),
      step("면진","땅과 건물 사이를 부드럽게 해요","<b>면진</b>은 받침이 옆으로 변형되며 지반의 움직임이 위로 전달되는 걸 줄여요. 여기선 주기가 길어져요. 받침 위는 한 덩어리로 봐요.",compare("면진")),
      step("제진","흔들리는 에너지를 흡수해요","<b>제진</b>은 흔들림의 에너지를 줄이는 방법이에요. 노란 장치가 늘고 줄면서 운동 에너지를 열로 바꿔요. 두 주기가 같아도 진폭이 줄어요.",compare("제진"))
    ]};
})();

startApp("build",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
