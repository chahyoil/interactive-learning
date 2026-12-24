"use strict";
/* ═════════ 1장: 열이 가는 길 ═════════ */
const {CONDUCTION,CONVECTION,RADIATION,INSULATE,THERMMASS}=(()=>{

/* ───────── 1장 전용 부품 (최대 3개) ───────── */
const WM={
  concrete:["#cfd5dc","#adb6c0","#8b95a1"],
  stone:["#c4c9cf","#9ea5ae","#7d848e"],
  brick:["#e39a82","#c86c51","#9e4e38"],
  wood:["#ecd3aa","#d6b27b","#b8925b"],
  glass:["#d9f0fb","#a7d8f0","#7db9d8"],
  foam:["#fbf2d4","#eddca6","#d5c07d"],
  urethane:["#f5df9c","#e0be63","#c19b3d"],
  air:["rgba(220,238,252,.55)","rgba(186,216,242,.45)","rgba(155,193,228,.45)"],
  copper:["#f2b895","#d98454","#b05f34"],
  iron:["#c5ced8","#96a2b0","#717e8e"],
  foil:["#f7fafd","#dfe7f0","#bcc8d6"]
};

ART.hvac1Wall=(w,d,h,o)=>{
  const ls=o.layers||[["concrete",1]], gap=Math.max(0,Math.min(.35,o.gap||0)), bd=d*(1-gap);
  let s="", x0=0;
  for(const [k,fr] of ls){
    const lw=Math.max(4,w*fr), m=WM[k]||WM.concrete;
    s+=cube(x0,0,0,lw,bd,h,m);
    if(k==="concrete"||k==="stone"){
      for(let i=0;i<5;i++){
        const [a,b]=P(x0+lw*(.2+(i*37%60)/100),bd,h*(.15+(i*53%70)/100));
        s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="1.8" style="fill:rgba(30,40,55,.28)"/>`;
      }
    }else if(k==="foam"||k==="urethane"){
      for(let r=0;r<4;r++) for(let c=0;c<2;c++){
        const [a,b]=P(x0+lw*(.28+c*.44),bd,h*(.16+r*.22));
        s+=`<circle class="k" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${Math.min(4.2,lw*.16).toFixed(1)}" style="fill:rgba(255,255,255,.55);stroke:rgba(130,105,40,.45)"/>`;
      }
    }else if(k==="glass"||k==="foil"){
      s+=line([[x0+lw*.2,bd,h*.78],[x0+lw*.8,bd,h*.35]],"rgba(255,255,255,.8)",2.2,'class="i"')
        +line([[x0+lw*.3,bd,h*.88],[x0+lw*.85,bd,h*.52]],"rgba(255,255,255,.55)",1.4,'class="i"');
    }else if(k==="wood"){
      for(let i=1;i<=3;i++) s+=line([[x0+2,bd,h*i*.24],[x0+lw-2,bd,h*i*.24]],"rgba(110,75,30,.32)",1.2,'class="i"');
    }else if(k==="brick"){
      for(let i=1;i<=4;i++) s+=line([[x0+1,bd,h*i*.2],[x0+lw-1,bd,h*i*.2]],"rgba(255,245,235,.55)",1.1,'class="i"');
    }else if(k==="air"){
      s+=onF(x0+2,4,Math.max(2,lw-4),h-8,bd,"none",'class="dash"');
    }
    x0+=lw;
  }
  if(gap>0){
    s+=cube(0,bd,0,w,d-bd,h,WM.iron);
    s+=onF(3,6,Math.max(2,w-6),h-12,d,"rgba(180,65,47,.22)",NOL);
  }
  if(o.hot){
    s+=onF(0,4,Math.min(7,w*.2),h-8,bd,"rgba(238,130,60,.45)",NOL);
  }
  if(o.wet){
    s+=onR(bd*.12,h*.08,bd*.76,h*.78,w,"rgba(65,155,220,.26)",NOL);
    for(let i=0;i<4;i++){
      const [a,b]=P(w,bd*(.22+i*.19),h*(.26+(i%2)*.3));
      s+=`<path class="n" d="M${a.toFixed(1)} ${(b-7).toFixed(1)}C${(a+4).toFixed(1)} ${(b-1).toFixed(1)} ${(a+4).toFixed(1)} ${(b+4).toFixed(1)} ${a.toFixed(1)} ${(b+4).toFixed(1)}C${(a-4).toFixed(1)} ${(b+4).toFixed(1)} ${(a-4).toFixed(1)} ${(b-1).toFixed(1)} ${a.toFixed(1)} ${(b-7).toFixed(1)}Z" style="fill:#3b9be0"/>`;
    }
  }
  return s;
};
SIZE.hvac1Wall=[80,130,115];

ART.hvac1Heater=(w,d,h,o)=>{
  const kind=o.kind||"rad", lv=Math.max(0,Math.min(1,o.lvl??.7));
  const glow=lv>.65?"#ff6b4a":lv>.25?"#f5a63b":"#9fb0c4";
  if(kind==="sun"){
    const r=Math.min(w,h)*.34, [a,b]=P(w/2,d/2,h/2), q=v=>v.toFixed(1);
    let s="";
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4;
      s+=`<line class="i" x1="${q(a+Math.cos(t)*r*1.18)}" y1="${q(b+Math.sin(t)*r*1.18)}" x2="${q(a+Math.cos(t)*r*1.65)}" y2="${q(b+Math.sin(t)*r*1.65)}" style="stroke:#e89b24;stroke-width:3.4"/>`;
    }
    return s+`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:#ffd26a"/><circle class="n" cx="${q(a-r*.22)}" cy="${q(b-r*.22)}" r="${q(r*.45)}" style="fill:rgba(255,255,255,.45)"/>`;
  }
  if(kind==="fan"){
    const r=Math.min(w,h)*.36, [a,b]=P(w/2,d/2,h*.62), q=v=>v.toFixed(1), sp=(o.spin||0)*.9;
    let s=cyl(w/2,d/2,0,w*.26,7,MAT.steel)+cyl(w/2,d/2,7,5,h*.28,MAT.navy);
    s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${lv>0?"#e4f1fb":"#e2e6ec"}"/>`;
    for(let i=0;i<3;i++){
      const t=sp+i*2*Math.PI/3, x1=a+Math.cos(t)*r*.74, y1=b+Math.sin(t)*r*.74;
      const x2=a+Math.cos(t+.55)*r*.68, y2=b+Math.sin(t+.55)*r*.68;
      s+=`<path class="k" d="M${q(a)} ${q(b)}L${q(x1)} ${q(y1)}Q${q((x1+x2)/2)} ${q((y1+y2)/2)} ${q(x2)} ${q(y2)}Z" style="fill:${lv>0?"var(--acc)":"#8d98a8"}"/>`;
    }
    return s+`<circle cx="${q(a)}" cy="${q(b)}" r="5" style="fill:#24304a"/>`;
  }
  if(kind==="coil"){
    let s=cube(w*.1,d*.18,0,w*.8,d*.64,8,MAT.navy)+cube(0,d*.15,8,w,d*.7,h-8,MAT.steel);
    s+=onF(w*.1,16,w*.8,h-24,d*.85,"#2a2c38",'class="k"');
    for(let i=0;i<3;i++){
      const z=24+i*(h-40)/2.2;
      s+=onF(w*.16,z,w*.68,7,d*.85,glow,lv>.15?NOL:'class="k"');
    }
    return s+onR(d*.24,18,d*.52,h-26,w,"#2a2c38",'class="k"');
  }
  // 기본: 대류 라디에이터(핀 여러 개)
  const n=5, bw=(w-8)/n; let s=cube(4,d*.25,0,w-8,d*.5,7,MAT.steel);
  for(let i=0;i<n;i++){
    const x=4+i*bw;
    s+=cube(x+1,d*.12,7,bw-3,d*.76,h-12,lv>.5?MAT.sun:lv>.1?MAT.white:MAT.off);
    s+=onF(x+3,14,Math.max(2,bw-7),h-26,d*.88,glow,NOL);
  }
  return s+cube(2,d*.2,h-5,w-4,d*.6,5,MAT.steel);
};
SIZE.hvac1Heater=[84,60,94];

ART.hvac1Vessel=(w,d,h,o)=>{
  const kind=o.kind||"pot", q=v=>v.toFixed(1);
  if(kind==="thermo"){
    const lv=Math.max(0,Math.min(1,o.lvl??.5)), col=o.hot?"#e05a47":lv>.55?"#eeb04a":"#4a90d9";
    let s=cyl(w/2,d/2,0,w*.3,6,MAT.steel)+cube(w*.34,d*.36,6,w*.32,d*.28,h-10,MAT.white);
    const [bx,by]=P(w/2,d*.64,18), [tx,ty]=P(w/2,d*.64,22+(h-34)*lv);
    s+=`<line class="i" x1="${q(bx)}" y1="${q(by)}" x2="${q(bx)}" y2="${q(by-(h-32))}" style="stroke:#cbd5e1;stroke-width:6"/>`;
    s+=`<line class="i" x1="${q(bx)}" y1="${q(by)}" x2="${q(tx)}" y2="${q(ty)}" style="stroke:${col};stroke-width:4.5"/>`;
    s+=`<circle cx="${q(bx)}" cy="${q(by)}" r="7.5" style="fill:${col}"/>`;
    for(let i=0;i<4;i++){
      const [mx,my]=P(w*.62,d*.64,28+i*(h-42)/3);
      s+=`<line class="i" x1="${q(mx)}" y1="${q(my)}" x2="${q(mx+5)}" y2="${q(my)}" style="stroke:#526074;stroke-width:1.4"/>`;
    }
    return s;
  }
  if(kind==="thermos"){
    const r=Math.min(w,d)/2-3, x=w/2, y=d/2, bh=h-18;
    let s=cyl(x,y,0,r,bh,o.vac?MAT.navy:MAT.steel);
    if(o.vac) s+=cyl(x,y,6,r*.84,bh-12,MAT.white);
    s+=cyl(x,y,10,r*.72,bh-20,o.foil?WM.foil:MAT.off);
    s+=cyl(x,y,14,r*.58,(bh-28)*.78,o.temp>.5?MAT.bad:MAT.sun);
    if(o.lid) s+=cyl(x,y,bh,r*.76,14,MAT.navy);
    else s+=disc(x,y,bh,r*.58,"rgba(224,90,71,.7)");
    return s;
  }
  // 기본: 물이 담긴 컵/냄비
  const r=Math.min(w,d)/2-4, x=w/2, y=d/2, fill=Math.max(.15,Math.min(.9,o.fill??.65)), tp=o.temp??.5;
  const lm=tp>.7?MAT.bad:tp>.4?MAT.sun:MAT.acc;
  let s=cyl(x,y,0,r,h*.88,MAT.steel)+cyl(x,y,4,r*.84,(h*.88-8)*fill,lm);
  if(tp>.65){
    for(let i=-1;i<=1;i++){
      const [sx,sy]=P(x+i*r*.45,y,h*.92);
      s+=`<path class="i" d="M${q(sx)} ${q(sy)}q-4 -7 0 -14t0 -14" style="stroke:rgba(224,90,71,.65);stroke-width:2;fill:none"/>`;
    }
  }
  return s;
};
SIZE.hvac1Vessel=[84,84,108];

/* ───────── 공통 내부 도우미 ───────── */
// 굵기가 열량에 따라 부드럽게 변하는 3D 화살표
function heatArrow(id,x1,x2,y,z,th,tone="sun",rev=false){
  const len=Math.abs(x2-x1), head=Math.min(len*.38,Math.max(16,th*.9)), s=th*.42, H=th*.92;
  const pts2=rev
    ?[[x1,z],[x1+head,z+H],[x1+head,z+s],[x2,z+s],[x2,z-s],[x1+head,z-s],[x1+head,z-H]]
    :[[x1,z+s],[x2-head,z+s],[x2-head,z+H],[x2,z],[x2-head,z-H],[x2-head,z-s],[x1,z-s]];
  const t=Math.max(7,Math.min(20,th*.44));
  return prism(id,pts2,{axis:"y",y:y-t/2,t,tone:tone+" thin"});
}
const arrowTh=(q,maxQ)=>8+30*Math.min(1,Math.pow(Math.max(0,q)/maxQ,.45));
const deg1=t=>t.toFixed(1)+"℃";
const watts=w=>w>=1000?num(w)+" W":w>=10?Math.round(w)+" W":w.toFixed(1)+" W";
const flw=(a,b,tone="sun")=>({p:[a,b],tone:tone+" thick",arrow:1,over:1});

/* ───────── 1. 기존 KEEP["transfer"] 6단계 → 8단계 ───────── */
{
  const CW=4.2; // 물 비열 kJ/(kg·℃)
  const blk=(id,x,y,z,w,d,h,tone="",extra={})=>({id,x,y,z,w,d,h,tone,...extra});
  const tg=(id,x,y,z,text,dy=-35,tone="")=>({id,x,y,z,text,dy,tone});
  const tSmall=S=>20+S.trHeat/(0.2*CW), tBig=S=>20+S.trHeat/(1.0*CW);
  const tMix=S=>(80*S.trHot+20*S.trCold)/(S.trHot+S.trCold);
  const qMix=S=>(S.trHot/1000)*CW*(80-tMix(S));

  more(KEEP["transfer"],{
    init:{trHeat:30,trHot:200,trCold:200},
    goals:[["열량과 온도의 차이",0],["섞이면 같아지는 온도",1]],
    steps:[
      {n:"열량과 온도",k:"직접 해보기",h:"같은 열을 줘도 온도는 달라요",
       legend:"처음 물 온도는 20℃, 물 비열은 4.2 kJ/(kg·℃)로 계산했어요.",
       b:`<p><b>온도</b>는 얼마나 뜨거운지(℃), <b>열량</b>은 옮겨 간 에너지의 양(kJ)이에요. 작은 잔(200 g)과 큰 냄비(1,000 g)에 같은 열을 넣어 보세요.</p>`,
       c:S=>ctl(range("넣어 주는 열량","trHeat",S.trHeat,10,60,10,S.trHeat+" kJ","조금","많이"))+
         `<p>작은 잔은 <b>${deg1(tSmall(S))}</b>, 큰 냄비는 <b>${deg1(tBig(S))}</b>예요. 물이 5배 많으면 온도 변화는 5분의 1이에요.</p>`,
       r:`물 1 kg을 1℃ 올리는 데 약 4.2 kJ이 들어요. 1초에 1 kJ을 보내면 1,000 W예요.`,
       hud:S=>[["넣은 열량",S.trHeat+" kJ",0],["200 g 잔",deg1(tSmall(S)),1],["1,000 g 냄비",deg1(tBig(S)),1]],
       scene:S=>{
         const ts=tSmall(S), tl=tBig(S), hs=36+ts*.55, hl=36+tl*.55;
         const B=[
           blk("saucer0",-200,-55,0,110,110,8,"dark",CYL),
           blk("cup0",-184,-39,8,78,78,66,ts>60?"bad":ts>35?"sun":"acc",CYL),
           blk("tea0",-178,-33,74,66,66,3,"dark",CYL),
           blk("saucer1",75,-78,0,156,156,8,"dark",CYL),
           blk("cup1",90,-63,8,126,126,96,tl>35?"sun":"acc",CYL),
           blk("tea1",98,-55,104,110,110,3,"dark",CYL),
           blk("bar0",-245,-14,0,28,28,hs,"sun"),
           blk("bar1",252,-14,0,28,28,hl,"acc")
         ];
         const W=[flw([-145,115,24],[-145,62,24]),flw([153,115,24],[153,82,24])];
         const L=[
           tg("ls",-145,0,80,"200 g · "+deg1(ts),-54,ts>60?"bad":"sun"),
           tg("ll",153,0,110,"1,000 g · "+deg1(tl),-54,""),
           tg("lq",0,115,10,"둘 다 +"+S.trHeat+" kJ",28,"sun")
         ];
         return {B,W,L,V:[[0,0,165]]};
       }},
      {n:"섞인 온도",k:"직접 해보기",h:"뜨거운 물과 찬 물을 섞으면요?",
       legend:"그릇이나 공기로 새는 열은 없다고 보고 계산했어요.",
       b:`<p>80℃ 뜨거운 물과 20℃ 찬 물을 섞어요. 뜨거운 물이 잃은 열량만큼 찬 물이 얻어서 <b>한 온도</b>로 만나요.</p>`,
       c:S=>ctl(range("80℃ 뜨거운 물","trHot",S.trHot,100,500,100,S.trHot+" g","100 g","500 g")+
         range("20℃ 찬 물","trCold",S.trCold,100,500,100,S.trCold+" g","100 g","500 g"))+
         `<p>섞인 물은 <b>${deg1(tMix(S))}</b>예요. 뜨거운 물에서 찬 물로 <b>${qMix(S).toFixed(1)} kJ</b>이 옮겨 갔어요.</p>`,
       r:`두 물의 양이 같으면 딱 중간인 50℃가 돼요. 양이 많은 쪽 온도에 더 가까워져요.`,
       hud:S=>[["섞인 온도",deg1(tMix(S)),1],["옮겨 간 열량",qMix(S).toFixed(1)+" kJ",0]],
       scene:S=>{
         const tm=tMix(S), h1=40+S.trHot*.1, h2=40+S.trCold*.1, hm=42+(S.trHot+S.trCold)*.065;
         const tone=tm>58?"sun":tm<42?"acc":"";
         const B=[
           blk("hotCup",-220,-130,0,90,90,h1,"sun",CYL),
           blk("coldCup",130,-130,0,90,90,h2,"acc",CYL),
           blk("mixBase",-72,58,0,144,144,8,"dark",CYL),
           blk("mixCup",-60,70,8,120,120,hm,tone,CYL)
         ];
         const W=[flw([-130,-60,h1*.7],[-42,95,hm*.7],"sun"),flw([130,-60,h2*.7],[42,95,hm*.7],"acc")];
         const L=[
           tg("lh",-175,-85,h1,"80℃ · "+S.trHot+" g",-44,"sun"),
           tg("lc",175,-85,h2,"20℃ · "+S.trCold+" g",-44,""),
           tg("lm",0,130,0,"섞인 물 "+deg1(tm),68,tm>58?"sun":"")
         ];
         return {B,W,L,V:[[0,-100,140],[0,160,0]]};
       }}
    ]
  });
}

/* ───────── 2. CONDUCTION (닿아서 전해지는 열) ───────── */
const CONDUCTION=(()=>{
  const MATS=[
    {n:"구리",k:400,kind:"copper"},{n:"철",k:50,kind:"iron"},{n:"콘크리트",k:1.4,kind:"concrete"},
    {n:"유리",k:1.0,kind:"glass"},{n:"나무",k:0.15,kind:"wood"},{n:"스티로폼",k:0.035,kind:"foam"},
    {n:"정지 공기",k:0.025,kind:"air"}
  ];
  const WMATS=[MATS[2],MATS[3],MATS[4],MATS[5]];
  const BMATS=[MATS[3],MATS[4],MATS[5]];
  const qStep2=S=>WMATS[S.wm].k*10*S.dt/0.1;
  const qStep3=S=>1.4*10*20/(S.thk/100);
  const qStep4=S=>0.15*S.area*S.dt2/0.1;
  const rStep5=S=>0.15/1.4+[0,0.03,0.06,0.10][S.ins]/0.035;
  const qStep5=S=>10*20/rStep5(S);
  const rStep6=S=>0.15/1.4+(S.bThk/100)/BMATS[S.bMat].k;
  const qStep6=S=>10*25/rStep6(S);

  const wallScene=(w,d,layers,q,maxQ,topLbl,botLbl,rightLbl)=>{
    const wall=part("hvac1Wall","wall",0,0,{w,d,h:112,layers,hot:1});
    const ht=part("hvac1Heater","ht",-245,0,{kind:"rad",lvl:.85});
    const th=part("hvac1Vessel","th",245,0,{kind:"thermo",lvl:.25,hot:0});
    const aW=arrowTh(q,maxQ), tn=q>1200?"bad":q>250?"sun":"acc";
    const a1=heatArrow("a1",-185,-w/2-6,0,58,aW,tn);
    const a2=heatArrow("a2",w/2+10,185,0,58,aW,tn);
    return {
      B:[ht,a1,wall,a2,th],
      L:[under(ht,"실내 (따뜻함)"),above(wall,topLbl),under(wall,botLbl,{tone:q>1200?"bad":"sun"}),under(th,rightLbl)],
      W:[{p:[[-185,0,104],[185,0,104]],tone:"road",flow:go2(Math.max(.55,2.4-Math.min(1.8,Math.log10(Math.max(10,q))*.5)),tn,q>500?3:2)}],
      V:[[-260,0,130],[260,0,130]]
    };
  };

  return {
    id:"conduction",title:"닿아서 전해지는 열",sub:"고체 벽을 뚫고 흐르는 열량을 W 단위로 계산해 봐요.",
    legend:SIM,key:"전도 열전도율 푸리에 법칙 벽 두께 면적 온도차 열량 W 콘크리트 스티로폼",
    init:()=>({step:0,mi:2,wm:0,dt:20,thk:10,area:10,dt2:20,ins:0,bMat:1,bThk:6}),
    goals:[["금속과 나무의 전도 차이",0],["열전도율 비교",1],["벽 한 겹 열량 계산",2],["두께·면적·온도 차의 영향",3],["여러 겹 벽과 목표 설계",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["금속 숟가락","빨리 뜨거워짐",1],["나무 숟가락","천천히 데워짐",0]];
      if(s===1) return [["재료",MATS[S.mi].n,0],["열전도율 k",MATS[S.mi].k+" W/(m·K)",1]];
      if(s===2) return [["재료",WMATS[S.wm].n,0],["열전도율",WMATS[S.wm].k+" W/(m·K)",0],["흐르는 열",watts(qStep2(S)),1]];
      if(s===3) return [["벽 두께",S.thk+" cm",0],["흐르는 열",watts(qStep3(S)),1]];
      if(s===4) return [["면적 × 온도 차",`${S.area} m² × ${S.dt2}℃`,0],["흐르는 열",watts(qStep4(S)),1]];
      if(s===5) return [["스티로폼",["없음","3 cm","6 cm","10 cm"][S.ins],0],["흐르는 열",watts(qStep5(S)),1]];
      const q=qStep6(S);
      return [["목표","100 W 이하",0],["지금 열 손실",watts(q),1],["결과",q<=100?"달성!":"더 줄여요",q<=100?0:1]];
    },
    steps:[
      {n:"숟가락",k:"개념",h:"금속 숟가락이 먼저 뜨거워져요",legend:EX,
       b:`<p>뜨거운 국에 금속 숟가락과 나무 숟가락을 같이 넣었어요. 국물이 올라오지 않아도 금속 손잡이는 금세 뜨거워져요.</p><p>입자끼리 흔들림을 넘겨주는 <b>전도</b>가 금속에서 훨씬 빠르기 때문이에요. 입자의 진동은 ‘열과 분자’ 앱에서도 다뤄요.</p>`,
       r:`금속에는 열을 빠르게 나르는 자유 전자가 많아요. 그래서 손잡이는 열이 덜 통하는 나무나 플라스틱으로 만들어요.`,
       scene:()=>{
         const pot=part("hvac1Vessel","pot",-180,0,{kind:"pot",fill:.8,temp:.95,w:104,d:104,h:112});
         const mBar=part("hvac1Wall","mBar",70,-85,{w:210,d:28,h:18,z:52,layers:[["iron",1]],hot:1});
         const wBar=part("hvac1Wall","wBar",70,85,{w:210,d:28,h:18,z:52,layers:[["wood",1]]});
         return {
           B:[pot,mBar,wBar],
           L:[under(pot,"뜨거운 국 85℃"),above(mBar,"금속: 손잡이까지 65℃",{tone:"bad"}),under(wBar,"나무: 손잡이 26℃",{tone:"ok"})],
           W:[{p:[[-110,-85,62],[175,-85,62]],tone:"sun",arrow:1,over:1,flow:go2(.8,"bad",3)},{p:[[-110,85,62],[175,85,62]],tone:"road",arrow:1,over:1,flow:go2(3.6,"sun",1)}]
         };
       }},
      {n:"열전도율",k:"직접 해보기",h:"재료마다 열을 넘기는 속도가 달라요",legend:"흔히 쓰는 재료의 대략값이에요. 막대는 자릿수(로그) 눈금이에요.",
       b:`<p><b>열전도율(k)</b>은 1 m 두께, 1 m² 판 양쪽이 1℃ 다를 때 흐르는 열량(W)이에요. 숫자가 클수록 열이 잘 통해요.</p>`,
       c:S=>{
         const m=MATS[S.mi], ratio=m.k/0.035;
         return ctl(picks("재료 고르기","mi",MATS.map(x=>x.n),S.mi))+
           `<p><b>${m.n}</b>의 열전도율은 <b>${m.k} W/(m·K)</b>예요. ${S.mi===5?"대표적인 단열재예요.":S.mi===6?"공기가 멈춰 있으면 열을 가장 잘 막아요.":`스티로폼보다 약 <b>${ratio>=10?num(ratio):ratio.toFixed(1)}배</b> 열이 잘 통해요.`}</p>`;
       },
       r:`구리는 스티로폼보다 열을 1만 배 넘게 잘 전해요. 요리에 쓰는 냄비와 집의 벽은 정반대 성질이 필요해요.`,
       scene:S=>{
         const vals=MATS.map(m=>Math.log10(m.k*100));
         const B=chart(vals,{sp:76,w:52,d:62,unit:36,id:"mk",lag:25,tone:i=>i===S.mi?"sun":i<2?"bad":i<4?"navy":"acc"});
         const curB=B[S.mi];
         return {B,L:[above(curB,`${MATS[S.mi].n} · ${MATS[S.mi].k}`,{tone:"sun"}),under(B[0],"열이 아주 잘 통함"),under(B[6],"열을 아주 잘 막음")],V:[[0,0,190]]};
       }},
      {n:"벽의 열량",k:"직접 해보기",h:"벽 한 겹을 지나는 열을 계산해요",
       b:`<p>벽을 지나는 열량은 <b>k × 면적 × 온도 차 ÷ 두께</b>예요. 10 m², 두께 10 cm 벽에서 화살표 굵기 변화를 보세요.</p>`,
       c:S=>{
         const m=WMATS[S.wm], q=qStep2(S);
         return ctl(picks("벽 재료","wm",WMATS.map(x=>x.n),S.wm)+GAP+range("안팎 온도 차","dt",S.dt,5,30,5,S.dt+"℃","5℃","30℃"))+
           `<p>${m.k} × 10 × ${S.dt} ÷ 0.1 = <b>${watts(q)}</b>가 빠져나가요.</p>`;
       },
       r:`이 식을 푸리에의 열전도 법칙이라고 해요. 1,000 W는 작은 전기난로 한 대와 비슷한 열량이에요.`,
       scene:S=>{
         const m=WMATS[S.wm], q=qStep2(S);
         return wallScene(58,126,[[m.kind,1]],q,3200,`${m.n} 10 cm`,watts(q),`바깥 (차이 ${S.dt}℃)`);
       }},
      {n:"두께의 힘",k:"직접 해보기",h:"두께를 두 배로 하면 열은 절반",
       b:`<p>열이 건너갈 길이 길어지면 그만큼 줄어요. 10 m² 콘크리트 벽(온도 차 20℃)의 <b>두께</b>를 바꿔 보세요.</p>`,
       c:S=>{
         const q=qStep3(S);
         return ctl(range("벽 두께","thk",S.thk,5,40,5,S.thk+" cm","5 cm","40 cm"))+
           `<p>10 cm일 때 2,800 W예요. 지금 ${S.thk} cm에서는 <b>${watts(q)}</b>가 흘러요.</p>`;
       },
       r:`두께가 두 배면 열 손실이 반으로 줄어요. 하지만 콘크리트만 두껍게 쌓으면 벽이 너무 무거워져요.`,
       scene:S=>wallScene(28+S.thk*2.1,126,[["concrete",1]],qStep3(S),5600,`콘크리트 ${S.thk} cm`,watts(qStep3(S)),"바깥 (차이 20℃)")},
      {n:"면적과 온도 차",k:"직접 해보기",h:"넓을수록, 온도 차가 클수록 늘어요",
       b:`<p>벽이 넓으면 열이 지나는 문이 커지고, 안팎 온도 차가 크면 열을 미는 힘이 세져요. (나무 벽 10 cm)</p>`,
       c:S=>{
         const q=qStep4(S);
         return ctl(range("벽 면적","area",S.area,2,20,2,S.area+" m²","2 m²","20 m²")+
           range("안팎 온도 차","dt2",S.dt2,5,35,5,S.dt2+"℃","5℃","35℃"))+
           `<p>0.15 × ${S.area} × ${S.dt2} ÷ 0.1 = <b>${watts(q)}</b>예요. 면적과 온도 차 모두 열량에 비례해요.</p>`;
       },
       r:`바깥과 맞닿은 면적이 넓은 모서리 방이나 꼭대기 층은 겨울에 열이 더 빨리 빠져요.`,
       scene:S=>wallScene(54,68+S.area*4.5,[["wood",1]],qStep4(S),1050,`나무 ${S.area} m²`,watts(qStep4(S)),`차이 ${S.dt2}℃`)},
      {n:"여러 겹 벽",k:"직접 해보기",h:"얇은 단열재 한 겹이 큰 차이를 내요",
       b:`<p>15 cm 콘크리트 벽(10 m², 20℃ 차이)에 스티로폼을 덧붙여 봐요. 열이 지나는 길에 막을 하나 더 세우는 셈이에요.</p>`,
       c:S=>{
         const q=qStep5(S), cm=[0,3,6,10][S.ins];
         return ctl(picks("덧붙일 스티로폼","ins",["없음","3 cm","6 cm","10 cm"],S.ins))+
           `<p>${cm?`스티로폼 ${cm} cm를 더하자 열 손실이 1,867 W에서 <b>${watts(q)}</b>로 뚝 줄었어요.`:"콘크리트 15 cm만 있으면 <b>1,867 W</b>가 그대로 빠져나가요."}</p>`;
       },
       r:`콘크리트가 훨씬 두껍지만 온도 차의 대부분이 얇은 스티로폼 안에서 떨어져요.`,
       scene:S=>{
         const cm=[0,3,6,10][S.ins], w=56+cm*4.5;
         const ls=cm?[["concrete",56/w],["foam",(w-56)/w]]:[["concrete",1]];
         return wallScene(w,126,ls,qStep5(S),1867,cm?`콘크리트 15 + 폼 ${cm} cm`:"콘크리트 15 cm만",watts(qStep5(S)),"바깥 (차이 20℃)");
       }},
      {n:"내 벽 만들기",k:"직접 해보기",h:"목표: 열 손실을 100 W 아래로 막아요",
       b:`<p>안팎 온도 차 25℃, 면적 10 m² 벽이에요. 콘크리트 15 cm에 안쪽 재료를 더해 <b>100 W 이하</b>로 만들어 보세요.</p>`,
       c:S=>{
         const q=qStep6(S), m=BMATS[S.bMat];
         return ctl(picks("안쪽 재료","bMat",BMATS.map(x=>x.n),S.bMat)+GAP+
           range("안쪽 두께","bThk",S.bThk,2,20,2,S.bThk+" cm","2 cm","20 cm"))+
           `<p>${m.n} ${S.bThk} cm를 더해 <b>${watts(q)}</b>예요. ${q<=100?"<b>목표 달성!</b> 재료 선택이 두께보다 큰 힘을 발휘해요.":"아직 100 W를 넘어요. 재료나 두께를 바꿔 보세요."}</p>`;
       },
       r:`두께를 열전도율로 나눈 값을 R값이라고 해요. 5번째 레슨에서 단열재를 더 자세히 다뤄요.`,
       scene:S=>{
         const q=qStep6(S), m=BMATS[S.bMat], w=54+S.bThk*2.5;
         const ls=[["concrete",54/w],[m.kind,(w-54)/w]];
         return wallScene(w,126,ls,q,2000,`콘크리트 + ${m.n} ${S.bThk} cm`,watts(q)+(q<=100?" (성공!)":""),"목표 ≤ 100 W");
       }}
    ]
  };
})();

/* ───────── 3. CONVECTION (공기와 물이 나르는 열) ───────── */
const CONVECTION=(()=>{
  const MEDIA=[{n:"고요한 공기",h:6,m:"air"},{n:"약한 바람",h:15,m:"air"},{n:"센 바람",h:35,m:"air"},{n:"흐르는 물",h:500,m:"glass"}];
  const hWind=v=>6+4*v;
  const qWind=S=>hWind(S.wind)*0.5*23; // 0.5 m² 피부/겉면, 33℃ vs 10℃
  const qMed=S=>MEDIA[S.fl].h*0.1*S.cdt; // 0.1 m² 판
  const qFan=S=>(S.fOn?28:8)*1.5*(S.hTemp-20); // 1.5 m² 난방기, 방 20℃
  const qWin=S=>8*2*(22-S.wT); // 2 m² 창, 방 22℃
  // 500g 물(C=2100 J/K), 겉면 0.06 m², 자연 h=10, 강제 h=35
  const tCool=(min,h)=>20+60*Math.exp(-h*0.06*(min*60)/2100);

  return {
    id:"convection",title:"공기와 물이 나르는 열",sub:"공기와 물이 직접 움직이며 열을 옮기는 대류를 살펴봐요.",
    legend:SIM,key:"대류 자연대류 강제대류 열전달계수 바람 체감온도 냉기하강 선풍기",
    init:()=>({step:0,pos:0,wind:3,fl:0,cdt:20,fOn:0,hTemp:50,wT:6,uRad:0,cMin:12}),
    acts:{coolPlay:S=>{ if(S.cMin>=30) S.cMin=0; S.cMin=Math.min(30,S.cMin+1); return S.cMin<30; }},
    goals:[["데워진 공기가 오르는 까닭",0],["난방기 위치와 공기 순환",1],["바람과 열전달 계수",2],["창가의 찬 공기 막기",5],["자연 대류와 강제 대류 비교",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["데워진 공기","가벼워져 상승",1],["찬 공기","아래로 하강",0]];
      if(s===1) return [["천장 온도",S.pos?"29℃":"23℃",S.pos?1:0],["바닥 온도",S.pos?"16℃":"21℃",1]];
      if(s===2) return [["대류 계수 h",hWind(S.wind)+" W/(m²·K)",0],["빼앗기는 열",watts(qWind(S)),1]];
      if(s===3) return [["열전달 계수",MEDIA[S.fl].h+" W/(m²·K)",0],["흐르는 열",watts(qMed(S)),1]];
      if(s===4) return [["방식",S.fOn?"팬 켜기":"자연 대류",0],["내보내는 열",watts(qFan(S)),1]];
      if(s===5) return [["창 안쪽 온도",S.wT+"℃",0],["창문 열 손실",watts(qWin(S)),1],["바닥 찬바람",S.uRad?"막아 냄":S.wT<=10?"강함":"약함",S.uRad?0:1]];
      return [["지난 시간",S.cMin+"분",0],["자연 대류",deg1(tCool(S.cMin,10)),0],["강제 대류",deg1(tCool(S.cMin,35)),1]];
    },
    steps:[
      {n:"오르는 공기",k:"개념",h:"데워진 공기는 가벼워져 올라가요",legend:EX,
       b:`<p>공기가 데워지면 부피가 늘어나 같은 크기라도 가벼워져요. 가벼운 더운 공기는 위로 뜨고, 무거운 찬 공기가 아래를 채워요.</p><p>이렇게 공기나 물이 직접 움직이며 열을 나르는 걸 <b>대류</b>라고 해요.</p>`,
       r:`열기구가 하늘로 뜨는 것도 풍선 속 공기를 데워 바깥 공기보다 가볍게 만들기 때문이에요.`,
       scene:()=>{
         const rad=part("hvac1Heater","rad",-130,0,{kind:"rad",lvl:.9});
         const fl=part("pad","fl",0,0,{w:380,d:150,h:8});
         const W=[
           flw([-130,0,104],[-130,0,210],"sun"),
           flw([-116,0,210],[135,0,210],"sun"),
           flw([135,0,196],[135,0,38],"acc"),
           flw([122,0,38],[-68,0,38],"acc")
         ];
         return {B:[fl,rad],W,L:[under(rad,"난방기"),{id:"up",x:-130,y:0,z:210,dy:-30,text:"더운 공기 상승",tone:"sun"},{id:"dn",x:135,y:0,z:110,dy:-24,text:"찬 공기 하강",tone:""}],V:[[0,0,235]]};
       }},
      {n:"방 안 순환",k:"직접 해보기",h:"난방기를 어디에 둬야 고를까요?",legend:EX,
       b:`<p>더운 공기는 위로 모이려 해요. 난방기를 <b>바닥</b>에 둘 때와 <b>천장</b>에 둘 때 방 안 온도 분포를 비교해 봐요.</p>`,
       c:S=>ctl(picks("난방기 위치","pos",["바닥 (아래)","천장 (위)"],S.pos))+
         `<p>${S.pos?"천장에서 데워진 공기가 위에만 갇혀요. 위는 29℃인데 바닥은 <b>16℃</b>로 발이 시려요.":"바닥에서 데운 공기가 올라가며 방 전체를 돌려요. 위 23℃, 바닥 <b>21℃</b>로 고르게 따뜻해요."}</p>`,
       r:`반대로 차가운 공기는 아래로 내려가요. 그래서 에어컨 실내기는 위쪽에, 난방기는 아래쪽에 달아요.`,
       scene:S=>{
         const fl=part("pad","fl",0,0,{w:340,d:160,h:8});
         const rad=part("hvac1Heater","rad",-110,0,{kind:"rad",lvl:.9,z:S.pos?120:8,h:76});
         const tTop=part("hvac1Vessel","tt",120,-30,{kind:"thermo",z:116,h:84,w:56,d:56,lvl:S.pos?.9:.62,hot:S.pos});
         const tBot=part("hvac1Vessel","tb",120,30,{kind:"thermo",z:8,h:84,w:56,d:56,lvl:S.pos?.22:.55,hot:0});
         const W=S.pos
           ?[flw([-60,0,170],[60,0,192],"sun"),flw([60,0,165],[-60,0,152],"sun")]
           :[flw([-110,0,92],[-110,0,195],"sun"),flw([-95,0,195],[65,0,195],"sun"),flw([65,0,180],[65,0,36],"acc"),flw([52,0,36],[-55,0,36],"acc")];
         return {B:[fl,rad,tBot,tTop],W,L:[under(rad,S.pos?"천장 난방기":"바닥 난방기"),above(tTop,S.pos?"위 29℃ (고임)":"위 23℃",{tone:S.pos?"bad":"sun"}),under(tBot,S.pos?"바닥 16℃":"바닥 21℃",{tone:S.pos?"":"ok"})],V:[[0,0,220]]};
       }},
      {n:"바람과 체감",k:"직접 해보기",h:"바람이 불면 왜 더 춥게 느낄까요?",
       legend:"대류 계수를 h ≈ 6 + 4×풍속으로 어림한 값이에요. 공기 10℃, 겉면 33℃(0.5 m²) 기준.",
       b:`<p>바람이 없으면 피부 옆에 따뜻한 공기 막이 생겨 열을 조금 막아 줘요. 바람이 불면 그 막이 벗겨져 열이 빨리 빠져요.</p>`,
       c:S=>ctl(range("바람 세기","wind",S.wind,0,10,1,S.wind+" m/s","고요함","센 바람"))+
         `<p>공기 온도는 10℃ 그대로지만 빠져나가는 열이 <b>${watts(qWind(S))}</b>예요. ${S.wind===0?"고요할 때 기준이에요.":`바람 없을 때(69 W)보다 <b>${(qWind(S)/69).toFixed(1)}배</b> 빨라요.`}</p>`,
       r:`바람막이 옷은 차가운 바람이 피부 옆 따뜻한 공기 막을 날려 버리지 못하게 지켜 줘요.`,
       scene:S=>{
         const fan=part("hvac1Heater","fan",-215,0,{kind:"fan",lvl:S.wind/10,spin:S.wind});
         const man=part("person","man",10,0,{w:46,d:46,h:78,m:S.wind>5?"acc":"sun"});
         const q=qWind(S), bar=part("bar","qb",205,0,{h:Math.max(10,q*.32),m:q>300?"bad":"sun",grow:1});
         const W=S.wind?[
           {p:[[-155,-26,56],[-30,-26,56]],tone:"acc",arrow:1,over:1,flow:go2(Math.max(.45,1.8-S.wind*.13),"acc",Math.min(4,1+Math.ceil(S.wind/3)))},
           {p:[[-155,26,56],[-30,26,56]],tone:"acc",arrow:1,over:1,flow:go2(Math.max(.45,1.8-S.wind*.13),"acc",Math.min(4,1+Math.ceil(S.wind/3)))}
         ]:[];
         return {B:[fan,man,bar],W,L:[under(fan,`바람 ${S.wind} m/s`),under(man,"공기 10℃"),above(bar,"손실 "+watts(q),{tone:q>300?"bad":"sun"})],V:[[205,0,195]]};
       }},
      {n:"열전달 계수",k:"직접 해보기",h:"공기보다 물이 훨씬 잘 날라요",
       legend:"흔히 쓰는 열전달 계수 대략값이에요. 면적 0.1 m² 기준.",
       b:`<p>대류 열량은 <b>열전달 계수(h) × 면적 × 온도 차</b>예요. 유체와 흐름에 따라 h가 크게 달라져요.</p>`,
       c:S=>{
         const md=MEDIA[S.fl], q=qMed(S);
         return ctl(picks("주변 유체","fl",MEDIA.map(x=>x.n),S.fl)+
           range("온도 차","cdt",S.cdt,5,30,5,S.cdt+"℃","5℃","30℃"))+
           `<p>${md.h} × 0.1 × ${S.cdt} = <b>${watts(q)}</b>. ${S.fl===3?"물은 밀도와 비열이 커서 열을 수십 배 잘 날라요.":"흐름이 빠를수록 h가 커져 열이 빨리 옮겨 가요."}</p>`;
       },
       r:`난방 보일러와 자동차 냉각에 공기 대신 물을 흘리는 까닭이에요.`,
       scene:S=>{
         const md=MEDIA[S.fl], q=qMed(S);
         const plate=part("hvac1Wall","pl",-180,0,{w:36,d:90,h:90,layers:[["copper",1]],hot:1});
         const med=S.fl===3?part("hvac1Vessel","md",0,0,{kind:"pot",fill:.85,temp:.25,w:96,d:96,h:96}):part("hvac1Wall","md",0,0,{w:84,d:104,h:90,layers:[["air",1]]});
         const bar=part("bar","hb",200,0,{h:Math.max(10,Math.log10(q+1)*56),m:S.fl===3?"bad":"sun",grow:1});
         return {B:[plate,med,bar],L:[under(plate,"뜨거운 판"),under(med,`${md.n} (h=${md.h})`),above(bar,watts(q),{tone:S.fl===3?"bad":"sun"})],W:[{...link(plate,med),flow:go2(S.fl===3?.6:2.2-S.fl*.5,"sun",S.fl+1)}],V:[[200,0,195]]};
       }},
      {n:"선풍기와 난방",k:"직접 해보기",h:"바람을 불어 주면 열이 확 늘어요",
       legend:"면적 1.5 m², 실내 공기 20℃ 기준 대략값이에요.",
       b:`<p>난방기 표면을 너무 뜨겁게 하면 위험해요. 대신 <b>팬으로 바람</b>을 불어 대류를 키우면 같은 온도에서도 열을 훨씬 많이 내보내요.</p>`,
       c:S=>ctl(picks("대류 방식","fOn",["자연 대류 (h=8)","팬 켜기 (h=28)"],S.fOn)+GAP+
         range("난방기 표면 온도","hTemp",S.hTemp,40,70,5,S.hTemp+"℃","40℃","70℃"))+
         `<p>지금 내보내는 열은 <b>${watts(qFan(S))}</b>예요. ${S.fOn?"팬을 켜자 같은 온도에서도 열이 <b>3.5배</b>로 늘었어요.":"팬을 켜면 표면 온도를 안 높여도 열을 크게 늘릴 수 있어요."}</p>`,
       r:`온풍기와 에어컨 실내기에도 얇은 금속판(핀) 사이로 팬이 바람을 불어 넣어 열교환을 키워요.`,
       scene:S=>{
         const q=qFan(S), fan=part("hvac1Heater","fan",-230,0,{kind:"fan",lvl:S.fOn?.9:0,spin:S.fOn?2:0});
         const rad=part("hvac1Heater","rad",-85,0,{kind:"rad",lvl:(S.hTemp-30)/45});
         const th=part("hvac1Vessel","th",215,0,{kind:"thermo",lvl:Math.min(1,.3+q/2600),hot:q>1200?1:0});
         const arr=heatArrow("fa",-15,150,0,54,arrowTh(q,2100),S.fOn?"bad":"sun");
         return {B:[fan,rad,arr,th],L:[under(fan,S.fOn?"팬 작동 중":"팬 꺼짐"),above(rad,`표면 ${S.hTemp}℃`),under(arr,watts(q),{tone:S.fOn?"bad":"sun"}),under(th,"방 안")],W:S.fOn?[{...link(fan,rad),flow:go2(.8,"acc",3)}]:[],V:[[0,0,140]]};
       }},
      {n:"창가의 찬 공기",k:"직접 해보기",h:"겨울 창가에서 찬 공기가 내려와요",
       legend:"유리창 2 m², 실내 22℃, 대류 계수 h=8 기준이에요.",
       b:`<p>겨울 유리창은 방에서 가장 차가워요. 창에 닿아 식은 공기가 무거워져 바닥으로 쏟아져 내리는 걸 <b>냉기 하강</b>이라고 해요.</p>`,
       c:S=>ctl(range("창 안쪽 온도","wT",S.wT,2,18,2,S.wT+"℃","매우 차가움","덜 차가움")+
         picks("창 아래 난방기","uRad",["없음","설치함"],S.uRad))+
         `<p>${S.uRad?"창 아래에서 올라오는 더운 공기가 내려오는 찬 공기를 바로 데워 바닥 냉기를 막아요.":`창으로 <b>${watts(qWin(S))}</b>가 빠져요. ${S.wT<=10?"식은 공기가 바닥을 타고 발밑까지 흘러와요.":"온도 차가 줄어 찬바람이 한결 약해졌어요."}`}</p>`,
       r:`라디에이터나 난방 배관을 창문 바로 아래에 두는 까닭이 바로 이 찬 공기 흐름을 막기 위해서예요.`,
       scene:S=>{
         const win=part("hvac1Wall","win",-195,0,{w:28,d:130,h:126,layers:[["glass",1]]});
         const man=part("person","man",175,0,{w:46,d:46,h:78,m:S.uRad||S.wT>12?"sun":"acc"});
         const B=[win,man];
         const W=[];
         if(S.uRad){
           const rad=part("hvac1Heater","ur",-95,0,{kind:"rad",lvl:.85,w:66,d:44,h:56});
           B.push(rad);
           W.push(flw([-95,0,66],[-95,0,150],"sun"),flw([-80,0,150],[95,0,120],"sun"));
         }else{
           W.push(flw([-150,0,118],[-135,0,22],"acc"),flw([-128,0,22],[110,0,22],"acc"));
         }
         return {B,W,L:[above(win,`창문 ${S.wT}℃`),under(man,S.uRad?"바닥이 따뜻해요":S.wT<=10?"발밑이 시려요":"덜 시려요",{tone:S.uRad?"ok":S.wT<=10?"bad":"mute"})],V:[[0,0,170]]};
       }},
      {n:"자연 vs 강제",k:"직접 해보기",h:"선풍기를 틀면 얼마나 빨리 식을까요?",
       legend:"80℃ 물 500 g, 20℃ 방. 자연 h=10, 강제 h=35 W/(m²·K)로 계산했어요.",
       b:`<p>같은 80℃ 뜨거운 물 두 잔을 20℃ 방에서 식혀요. 왼쪽은 <b>자연 대류</b>, 오른쪽은 선풍기를 튼 <b>강제 대류</b>예요.</p>`,
       c:S=>{
         const tN=tCool(S.cMin,10), tF=tCool(S.cMin,35);
         return ctl(range("지난 시간","cMin",S.cMin,0,30,1,S.cMin+"분","0분","30분")+GAP+playBtn("coolPlay","시간 흘려보내기",140))+
           `<p>${S.cMin}분 뒤 자연 대류는 <b>${deg1(tN)}</b>, 강제 대류는 <b>${deg1(tF)}</b>예요. ${S.cMin?`차이가 <b>${(tN-tF).toFixed(1)}℃</b> 벌어졌어요.`:"시간을 움직여 비교해 보세요."}</p>`;
       },
       r:`자연 대류는 공기가 스스로 뜨고 가라앉는 흐름이고, 강제 대류는 팬이나 펌프로 밀어 주는 흐름이에요.`,
       scene:S=>{
         const tN=tCool(S.cMin,10), tF=tCool(S.cMin,35);
         const p1=part("hvac1Vessel","p1",-175,0,{kind:"pot",fill:.7,temp:(tN-20)/60});
         const fan=part("hvac1Heater","cf",20,0,{kind:"fan",lvl:.85,spin:S.cMin});
         const p2=part("hvac1Vessel","p2",190,0,{kind:"pot",fill:.7,temp:(tF-20)/60});
         return {
           B:[p1,fan,p2],
           L:[above(p1,"자연 "+deg1(tN),{tone:tN>50?"sun":""}),under(p1,"자연 대류"),under(fan,"선풍기"),above(p2,"강제 "+deg1(tF),{tone:tF<40?"ok":"sun"}),under(p2,"강제 대류")],
           W:[{...link(fan,p2),flow:go2(.9,"acc",3)}]
         };
       }}
    ]
  };
})();

/* ───────── 4. RADIATION (빛으로 오는 열) ───────── */
const RADIATION=(()=>{
  const SIG=5.67e-8;
  const OBJS=[{n:"얼음",t:0,k:"pot"},{n:"사람",t:37,k:"person"},{n:"주전자",t:100,k:"pot"},{n:"전기 난로",t:500,k:"coil"}];
  const emit=t=>0.95*SIG*Math.pow(t+273.15,4);
  const qStep2=S=>0.95*SIG*0.2*(Math.pow(S.rT+273.15,4)-Math.pow(293.15,4));
  const COLS=[{n:"하얀 페인트",a:.25,m:"white"},{n:"회색 콘크리트",a:.65,m:"concrete"},{n:"검은 아스팔트",a:.90,m:"iron"}];
  const qAbs=S=>COLS[S.col].a*S.sun, tRoof=S=>30+qAbs(S)/20;
  const EMS=[{n:"일반 벽지",e:.90,k:"concrete"},{n:"무광 철판",e:.40,k:"iron"},{n:"알루미늄 호일",e:.05,k:"foil"}];
  const qFoil=S=>{
    const e2=EMS[S.em].e, eff=1/(1/0.9+1/e2-1);
    return eff*SIG*(Math.pow(333.15,4)-Math.pow(293.15,4));
  };
  const qThermos=S=>(S.vac?.3:18)+(S.foil?.4:6.5)+(S.lid?.5:14);
  const hrThermos=S=>(2100/(qThermos(S)/70)*Math.log(70/40))/3600;
  const iDist=S=>S.shld?0:800/(2*Math.PI*Math.pow(S.dist/10,2));

  return {
    id:"radiation",title:"빛으로 오는 열",sub:"빈 공간도 건너가는 복사열의 법칙과 차단 방법을 계산해 봐요.",
    legend:SIM,key:"복사 적외선 슈테판볼츠만 네제곱 방사율 반사 보온병 전기난로",
    init:()=>({step:0,obj:1,rT:200,col:2,sun:800,em:0,vac:1,foil:1,lid:1,dist:10,shld:0}),
    acts:{
      tVac:S=>{ S.vac=S.vac?0:1; },
      tFoil:S=>{ S.foil=S.foil?0:1; },
      tLid:S=>{ S.lid=S.lid?0:1; }
    },
    goals:[["빈 공간을 건너는 복사",0],["모든 물체의 적외선과 네제곱 법칙",1],["색과 반짝이는 면의 차이",3],["보온병과 난로의 복사",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["우주 공간","공기 없음",0],["열이 오는 길","복사 (빛)",1]];
      if(s===1) return [["물체",`${OBJS[S.obj].n} (${OBJS[S.obj].t}℃)`,0],["내보내는 복사열",num(emit(OBJS[S.obj].t))+" W/m²",1]];
      if(s===2) return [["절대온도",(S.rT+273)+" K",0],["순 복사열",watts(qStep2(S)),1]];
      if(s===3) return [["흡수한 열",num(qAbs(S))+" W/m²",1],["지붕 예상 온도",deg1(tRoof(S)),1]];
      if(s===4) return [["표면 방사율",EMS[S.em].e.toFixed(2),0],["복사 열전달",watts(qFoil(S)),1]];
      if(s===5) return [["열 손실",qThermos(S).toFixed(1)+" W",1],["60℃ 유지",hrThermos(S)>=1?hrThermos(S).toFixed(1)+"시간":Math.round(hrThermos(S)*60)+"분",1]];
      return [["방 공기","10℃",0],["몸에 닿는 복사",S.shld?"0 W/m²":num(iDist(S))+" W/m²",1]];
    },
    steps:[
      {n:"햇볕의 길",k:"개념",h:"공기가 없는 우주도 건너와요",legend:EX,
       b:`<p>태양과 지구 사이는 공기가 거의 없는 빈 공간이에요. 전도도 대류도 못 건너지만 햇볕은 지구까지 와서 땅을 데워요.</p><p>이렇게 <b>빛(전자기파)</b>으로 열을 전하는 방법이 <b>복사</b>예요.</p>`,
       r:`햇볕에는 눈에 보이는 빛뿐 아니라 눈에 안 보이는 적외선도 들어 있어요. 둘 다 물체에 닿으면 열로 바뀌어요.`,
       scene:()=>{
         const sun=part("hvac1Heater","sun",-220,0,{kind:"sun",w:110,d:110,h:110,z:42});
         const hs=part("tower","hs",210,0,{w:92,d:84,h:110,m:"white"});
         const W=[-1,0,1].map(j=>({p:seq(25,i=>[-145+i*290/24,j*26,70+j*12+7*Math.sin(i*Math.PI/3)]),tone:"sun",arrow:1,over:1}));
         return {B:[sun,hs],W,L:[under(sun,"태양"),{id:"sp",x:0,y:0,z:125,dy:-20,text:"공기 없는 우주",tone:"mute"},under(hs,"지구 (집)")],V:[[0,0,165]]};
       }},
      {n:"모든 물체",k:"직접 해보기",h:"눈에 안 보여도 모두 빛을 내요",legend:"방사율 0.95, 1 m² 표면이 내보내는 총 복사열이에요.",
       b:`<p>절대영도(−273.15℃)보다 따뜻한 물체는 모두 복사열을 내보내요. 온도가 낮을 때는 눈에 안 보이는 <b>적외선</b>이 주를 이뤄요.</p>`,
       c:S=>{
         const o=OBJS[S.obj], e=emit(o.t);
         return ctl(picks("물체 고르기","obj",OBJS.map(x=>`${x.n} (${x.t}℃)`),S.obj))+
           `<p>1 m²당 <b>${num(e)} W</b>의 복사열을 내보내요. ${S.obj<2?"주변 벽(20℃)도 약 400 W/m²를 되돌려 보내서 얼어붙지 않아요.":S.obj===2?"눈에는 안 보이지만 적외선이 꽤 강해요.":"아주 뜨거워지면 일부가 빨간 빛으로 눈에 보여요."}</p>`;
       },
       r:`열화상 카메라는 물체가 내보내는 이 적외선 세기를 재서 온도를 색으로 보여 줘요.`,
       scene:S=>{
         const o=OBJS[S.obj], e=emit(o.t);
         const it=o.k==="person"?part("person","ob",-160,0,{w:50,d:50,h:84,m:"sun"}):o.k==="coil"?part("hvac1Heater","ob",-160,0,{kind:"coil",lvl:1}):part("hvac1Vessel","ob",-160,0,{kind:"pot",fill:.75,temp:o.t>50?.95:.1});
         const bar=part("bar","eb",170,0,{h:Math.max(12,Math.log10(e)*48-50),m:S.obj===3?"bad":"sun",grow:1});
         const W=[-1,0,1].map(j=>({p:seq(17,i=>[-80+i*180/16,j*24,52+j*12+5*Math.sin(i*Math.PI/2)]),tone:S.obj===3?"bad":"sun",arrow:1,over:1}));
         return {B:[it,bar],W,L:[under(it,`${o.n} ${o.t}℃`),above(bar,num(e)+" W/m²",{tone:S.obj===3?"bad":"sun"})],V:[[170,0,190]]};
       }},
      {n:"네제곱의 힘",k:"직접 해보기",h:"온도가 오르면 복사열이 확 커져요",
       legend:"20℃ 방, 0.2 m² 표면(방사율 0.95)에서 순수하게 나가는 복사열이에요.",
       b:`<p>복사열은 <b>절대온도(K)의 네제곱</b>에 비례해요. 20℃ 방에서 난로 표면 온도를 올려 보세요.</p>`,
       c:S=>{
         const q=qStep2(S), K=S.rT+273.15, mult=Math.pow(K/293.15,4);
         return ctl(range("난로 표면 온도","rT",S.rT,20,600,20,S.rT+"℃","20℃","600℃"))+
           `<p>절대온도가 20℃의 ${(K/293.15).toFixed(2)}배일 때 복사 방출은 <b>${mult.toFixed(1)}배</b>예요. 방으로 나가는 순 복사열은 <b>${watts(q)}</b>예요.</p>`;
       },
       r:`슈테판-볼츠만 법칙이에요. 절대온도가 2배가 되면 복사열은 2⁴ = 16배로 뛰어올라요.`,
       scene:S=>{
         const ts=[100,200,300,400,500,600], qs=ts.map(t=>0.95*SIG*0.2*(Math.pow(t+273.15,4)-Math.pow(293.15,4)));
         const ht=part("hvac1Heater","rh",-245,0,{kind:"coil",lvl:(S.rT-20)/580});
         const B=chart(qs,{x:-60,sp:64,w:44,d:58,unit:180/qs[5],id:"rq",lag:20,tone:i=>Math.abs(ts[i]-S.rT)<=50?"sun":"acc"});
         const q=qStep2(S);
         return {B:[ht,...B],L:[under(ht,`표면 ${S.rT}℃`),above(ht,watts(q),{tone:q>1000?"bad":"sun"}),under(B[0],"100℃"),under(B[5],"600℃")],V:[[260,0,200]]};
       }},
      {n:"색과 흡수",k:"직접 해보기",h:"햇볕 아래 검은 면이 더 뜨거워요",
       legend:"바깥 공기 30℃, 표면 열 방출 계수 20 W/(m²·K)로 어림한 지붕 온도예요.",
       b:`<p>햇볕이 닿을 때 표면 색이 짙을수록 빛을 많이 흡수해요. 지붕 색과 햇볕 세기를 바꿔 보세요.</p>`,
       c:S=>ctl(picks("지붕 표면","col",COLS.map(x=>x.n),S.col)+
         range("햇볕 세기","sun",S.sun,200,1000,100,S.sun+" W/m²","흐린 날","한낮"))+
         `<p><b>${num(qAbs(S))} W/m²</b>를 흡수해 지붕이 약 <b>${deg1(tRoof(S))}</b>까지 올라가요.</p>`,
       r:`더운 나라에서 지붕을 하얗게 칠하는 까닭이에요. 다만 눈에 안 보이는 적외선은 흰 면도 잘 내보내요.`,
       scene:S=>{
         const c=COLS[S.col], sun=part("hvac1Heater","sn",-210,0,{kind:"sun",z:88,w:96,d:96,h:96});
         const rf=part("hvac1Wall","rf",50,0,{w:150,d:120,h:28,layers:[[c.m==="white"?"foil":c.m,1]]});
         const th=part("hvac1Vessel","rt",230,0,{kind:"thermo",lvl:Math.min(1,(tRoof(S)-25)/50),hot:tRoof(S)>52?1:0});
         const W=[flw([-155,0,120],[20,0,34],"sun")];
         if(S.col<2) W.push(flw([30,0,36],[130,0,126],"sun"));
         if(S.col===0) W.push(flw([55,0,36],[155,0,126],"sun"));
         return {B:[sun,rf,th],W,L:[under(sun,S.sun+" W/m²"),under(rf,`${c.n} (흡수 ${Math.round(c.a*100)}%)`),above(th,deg1(tRoof(S)),{tone:tRoof(S)>52?"bad":"sun"})],V:[[0,0,170]]};
       }},
      {n:"반짝이는 면",k:"직접 해보기",h:"반짝이는 금속은 복사열을 되돌려요",
       legend:"60℃ 벽(방사율 0.9)과 20℃ 벽(1 m²)이 공기 틈을 두고 마주 본 계산이에요.",
       b:`<p><b>방사율(ε)</b>은 적외선을 내보내고 받아들이는 비율이에요. 반짝이는 알루미늄은 적외선의 95%를 거울처럼 반사해요.</p>`,
       c:S=>{
         const e=EMS[S.em], q=qFoil(S);
         return ctl(picks("마주 본 표면","em",EMS.map(x=>`${x.n} (ε=${x.e})`),S.em))+
           `<p>복사로 건너가는 열이 <b>${watts(q)}</b>예요. ${S.em===2?"일반 벽지(230 W)의 <b>16분의 1</b>로 줄었어요!":"표면이 반짝일수록 복사열을 잘 막아요."}</p>`;
       },
       r:`은박 반사 단열재나 우주복이 반짝이는 까닭이에요. 단, 반짝이는 면 앞에 빈 공기 틈이 있어야 효과가 나요.`,
       scene:S=>{
         const e=EMS[S.em], q=qFoil(S);
         const w1=part("hvac1Wall","w1",-205,0,{w:36,d:120,h:112,layers:[["brick",1]],hot:1});
         const w2=part("hvac1Wall","w2",205,0,{w:36,d:120,h:112,layers:[[e.k,1]]});
         const arr=heatArrow("ra",-155,155,0,62,arrowTh(q,250),q>150?"bad":q>60?"sun":"acc");
         const W=S.em===2?[flw([155,0,98],[-90,0,98],"acc")]:[];
         return {B:[w1,arr,w2],W,L:[under(w1,"뜨거운 벽 60℃"),above(arr,"복사 "+watts(q),{tone:q>150?"bad":"ok"}),under(w2,e.n)],V:[[0,0,150]]};
       }},
      {n:"보온병 속",k:"직접 해보기",h:"전도·대류·복사를 한꺼번에 막아요",
       legend:"90℃ 물 500 g, 방 20℃ 기준의 간단한 열손실 모형이에요.",
       b:`<p>보온병은 열이 새는 세 길을 모두 막아 물을 오래 따뜻하게 지켜요. 장치를 하나씩 켜고 끄며 확인해 봐요.</p>`,
       c:S=>{
         const q=qThermos(S), hr=hrThermos(S);
         const btn=(actName,label,on)=>`<button type="button" data-act="${actName}" aria-pressed="${!!on}">${label} ${on?"켜짐":"꺼짐"}</button>`;
         return ctl(`<div class="lb">보온 장치 켜고 끄기</div><div class="picks">${btn("tVac","진공 벽",S.vac)+btn("tFoil","은 도금",S.foil)+btn("tLid","뚜껑",S.lid)}</div>`)+
           `<p>열 손실은 <b>${q.toFixed(1)} W</b>, 60℃ 이상 유지 시간은 <b>${hr>=1?hr.toFixed(1)+"시간":Math.round(hr*60)+"분"}</b>이에요. ${S.vac&&S.foil&&S.lid?"세 길을 다 막아 아주 오래 가요!":"하나라도 빠지면 그 길로 열이 금세 빠져요."}</p>`;
       },
       r:`진공은 전도와 대류를, 안쪽 은 도금은 복사를, 뚜껑은 위쪽 대류를 막아요.`,
       scene:S=>{
         const hr=hrThermos(S), bt=part("hvac1Vessel","bt",-95,0,{kind:"thermos",vac:S.vac,foil:S.foil,lid:S.lid,temp:.9,w:104,d:104,h:136});
         const bar=part("bar","hb",175,0,{h:Math.max(12,Math.min(180,hr*9.2)),m:hr>10?"green":hr>2?"sun":"bad",grow:1});
         const W=[];
         if(!S.vac) W.push(flw([-35,0,50],[60,0,50],"bad"));
         if(!S.foil) W.push(flw([-35,0,82],[60,0,82],"sun"));
         if(!S.lid) W.push(flw([-95,0,140],[-95,0,205],"bad"));
         return {B:[bt,bar],W,L:[under(bt,"보온병 단면"),above(bar,hr>=1?hr.toFixed(1)+"시간 유지":Math.round(hr*60)+"분 유지",{tone:hr>10?"ok":"bad"})],V:[[175,0,205],[-95,0,210]]};
       }},
      {n:"난로 앞과 뒤",k:"직접 해보기",h:"공기가 차도 난로 앞은 바로 따뜻해요",
       legend:"800 W 반사형 난로가 앞쪽 반구로 빛을 보낸다고 가정한 계산이에요.",
       b:`<p>방 공기가 10℃로 차가워도 전기 난로 앞에 앉으면 곧바로 따뜻해요. 복사열이 공기를 건너뛰어 몸에 직접 닿기 때문이에요.</p>`,
       c:S=>{
         const r=S.dist/10, I=iDist(S);
         return ctl(range("난로와의 거리","dist",S.dist,5,30,5,r.toFixed(1)+" m","0.5 m","3.0 m")+
           picks("앞에 가림판","shld",["없음","종이판으로 가림"],S.shld))+
           `<p>${S.shld?"종이판이 빛을 막아 그늘이 졌어요. 복사열이 <b>0 W/m²</b>로 뚝 끊겨요.":`몸에 닿는 복사열은 <b>${num(I)} W/m²</b>예요. 거리가 2배 멀어지면 세기는 <b>4분의 1</b>로 줄어요.`}</p>`;
       },
       r:`난로 앞쪽은 따뜻하고 등은 시린 까닭도 복사가 빛처럼 직진하기 때문이에요.`,
       scene:S=>{
         const ht=part("hvac1Heater","rh",-235,0,{kind:"coil",lvl:1});
         const px=-105+S.dist*11, man=part("person","mn",px,0,{w:46,d:46,h:78,m:S.shld?"acc":S.dist<=15?"bad":"sun"});
         const B=[ht,man];
         const stopX=S.shld?-55:px-30;
         if(S.shld) B.push(part("hvac1Wall","sh",-45,0,{w:14,d:106,h:96,layers:[["wood",1]]}));
         const W=[-1,0,1].map(j=>({p:[[-185,j*18,52],[stopX,j*24,52]],tone:"sun",arrow:1,over:1}));
         return {B,W,L:[under(ht,"전기 난로"),under(man,S.shld?"그늘 (서늘함)":`${(S.dist/10).toFixed(1)} m · ${num(iDist(S))} W/m²`,{tone:S.shld?"mute":"sun"})],V:[[250,0,120]]};
       }}
    ]
  };
})();

/* ───────── 5. INSULATE (열을 막는 재료) ───────── */
const INSULATE=(()=>{
  const IMATS=[
    {n:"콘크리트",k:1.4,kind:"concrete"},{n:"나무",k:0.15,kind:"wood"},
    {n:"유리섬유",k:0.04,kind:"foam"},{n:"스티로폼",k:0.035,kind:"foam"},{n:"우레탄폼",k:0.025,kind:"urethane"}
  ];
  const rStep1=S=>(S.ith/100)/IMATS[S.im].k;
  const qStep1=S=>10*20/rStep1(S);
  const rStep3=S=>0.17+(S.l1?0.15/1.4:0)+(S.l2?0.10/0.035:0)+(S.l3?0.05/0.025:0);
  const qStep3=S=>10*20/rStep3(S);
  const qBridge=S=>{
    const f=S.br/100, uIns=1/(0.17+0.15/1.4+0.10/0.035), uBr=1/(0.17+0.15/1.4);
    const qi=(1-f)*10*25*uIns, qb=f*10*25*uBr;
    return {qi,qb,qt:qi+qb};
  };
  const qOpt=cm=>10*25/(0.17+0.15/1.4+(cm/100)/0.035);
  // 실내 22℃, 바깥 -5℃, 실내 표면 열저항 R_si=0.13
  const tSurf=S=>22-(0.13/(0.17+0.15/1.4+(S.mTh/100)/0.035))*27;
  const DEWS=[7.8,12.6,16.3]; // 22℃ 공기, 40% / 55% / 70% 상대습도 이슬점

  return {
    id:"insulate",title:"열을 막는 재료",sub:"단열재의 원리와 R값 계산, 빈틈과 결로까지 알아봐요.",
    legend:SIM,key:"단열 단열재 R값 열저항 U값 열교 곰팡이 결로 스티로폼 우레탄폼",
    init:()=>({step:0,im:3,ith:10,tR:3,l1:1,l2:1,l3:0,br:6,opt:8,mTh:2,mRh:1}),
    acts:{
      tL1:S=>{ S.l1=S.l1?0:1; },
      tL2:S=>{ S.l2=S.l2?0:1; },
      tL3:S=>{ S.l3=S.l3?0:1; }
    },
    goals:[["공기를 가두는 원리",0],["R값 계산과 재료 비교",1],["여러 겹 합치기와 빈틈",3],["알맞은 두께와 곰팡이 막기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["정지 공기 k","0.025 W/(m·K)",1],["움직이는 공기","대류로 열 이동",0]];
      if(s===1) return [["R값",rStep1(S).toFixed(2)+" m²·K/W",1],["10 m² 열 손실",watts(qStep1(S)),1]];
      if(s===2) return [["목표 R값","R "+S.tR.toFixed(1),0],["스티로폼",Math.round(S.tR*3.5)+" cm",1],["콘크리트",Math.round(S.tR*140)+" cm",0]];
      if(s===3) return [["전체 R값",rStep3(S).toFixed(2),1],["10 m² 열 손실",watts(qStep3(S)),1]];
      if(s===4){ const q=qBridge(S); return [["빈틈 비율",S.br+"%",0],["전체 열 손실",watts(q.qt),1],["빈틈 손실",watts(q.qb),S.br?1:0]]; }
      if(s===5) return [["스티로폼",S.opt+" cm",0],["열 손실",watts(qOpt(S.opt)),1]];
      const ts=tSurf(S), td=DEWS[S.mRh];
      return [["벽 안쪽 온도",deg1(ts),1],["이슬점",deg1(td),0],["결로 위험",ts<=td?"물방울 맺힘":"안전",ts<=td?1:0]];
    },
    steps:[
      {n:"갇힌 공기",k:"개념",h:"단열재의 진짜 비밀은 갇힌 공기예요",legend:EX,
       b:`<p>가만히 멈춘 공기는 열전도율이 아주 낮아요(0.025). 하지만 공간이 넓으면 공기가 돌며 대류로 열을 날라요.</p><p>스티로폼·솜·오리털은 공기를 아주 작은 틈에 가둬 <b>움직이지 못하게</b> 만든 재료예요.</p>`,
       r:`단열재가 물에 젖으면 공기 자리에 물(열전도율 0.6)이 차서 단열 성능이 크게 떨어져요.`,
       scene:()=>{
         const w1=part("hvac1Wall","a1",-165,0,{w:84,d:120,h:112,layers:[["air",1]]});
         const w2=part("hvac1Wall","a2",165,0,{w:84,d:120,h:112,layers:[["foam",1]]});
         const a1=heatArrow("ha1",-115,-35,0,58,28,"bad");
         const a2=heatArrow("ha2",215,295,0,58,10,"acc");
         const W=[flw([-165,0,22],[-165,0,98],"sun"),flw([-140,0,98],[-140,0,22],"acc")];
         return {B:[w1,a1,w2,a2],W,L:[above(w1,"넓은 빈틈 (대류 발생)",{tone:"bad"}),under(w1,"열이 쉽게 건너가요"),above(w2,"갇힌 공기 (단열재)",{tone:"ok"}),under(w2,"열이 거의 못 건너가요")],V:[[-220,0,150],[300,0,150]]};
       }},
      {n:"R값 계산",k:"직접 해보기",h:"R값이 클수록 열을 잘 막아요",
       b:`<p><b>R값(열저항)</b>은 <b>두께(m) ÷ 열전도율(k)</b>이에요. 클수록 열이 지나가기 힘들어요. (10 m², 20℃ 차)</p>`,
       c:S=>{
         const m=IMATS[S.im], r=rStep1(S), q=qStep1(S);
         return ctl(picks("재료","im",IMATS.map(x=>x.n),S.im)+
           range("두께","ith",S.ith,2,20,2,S.ith+" cm","2 cm","20 cm"))+
           `<p>${(S.ith/100).toFixed(2)} ÷ ${m.k} = <b>R ${r.toFixed(2)}</b>, 열 손실은 <b>${watts(q)}</b>예요.</p>`;
       },
       r:`R값의 역수(1 ÷ R)가 U값이에요. R값이 크거나 U값이 작을수록 단열이 좋아요.`,
       scene:S=>{
         const m=IMATS[S.im], r=rStep1(S), q=qStep1(S);
         const wall=part("hvac1Wall","iw",-85,0,{w:30+S.ith*2.6,d:120,h:110,layers:[[m.kind,1]]});
         const arr=heatArrow("ia",wall.x+wall.w+12,135,0,56,arrowTh(q,4000),q>600?"bad":"sun");
         const bar=part("bar","rb",225,0,{h:Math.max(10,Math.min(180,r*24)),m:"acc",grow:1});
         return {B:[wall,arr,bar],L:[under(wall,`${m.n} ${S.ith} cm`),above(arr,watts(q),{tone:q>600?"bad":"sun"}),above(bar,"R "+r.toFixed(2),{tone:"ok"})],V:[[225,0,195]]};
       }},
      {n:"재료 비교",k:"직접 해보기",h:"같은 R값을 내려면 얼마나 두꺼울까요?",
       legend:"막대는 같은 R값을 내는 데 필요한 두께예요(로그 눈금).",
       b:`<p>목표 <b>R값</b>을 정해 보세요. 똑같은 단열 성능을 내기 위해 재료마다 필요한 두께가 얼마나 다른지 비교해요.</p>`,
       c:S=>{
         const r=S.tR;
         return ctl(range("목표 R값","tR",r,1,5,0.5,"R "+r.toFixed(1),"R 1.0","R 5.0"))+
           `<p>우레탄폼은 <b>${(r*2.5).toFixed(1)} cm</b>, 스티로폼은 <b>${(r*3.5).toFixed(1)} cm</b>면 되지만, 콘크리트는 <b>${(r*1.4).toFixed(1)} m</b>나 필요해요.</p>`;
       },
       r:`단열재 10 cm가 콘크리트 4 m와 맞먹어요. 얇은 벽으로 집을 따뜻하게 지키는 비결이에요.`,
       scene:S=>{
         const list=[["우레탄폼",S.tR*2.5,"urethane"],["스티로폼",S.tR*3.5,"foam"],["나무",S.tR*15,"wood"],["콘크리트",S.tR*140,"concrete"]];
         const B=chart(list.map(x=>Math.log10(x[1]+1)),{sp:125,w:72,d:72,unit:68,id:"cm",lag:35,tone:i=>i<2?"acc":i===2?"sun":"bad"});
         const fmt=v=>v>=100?(v/100).toFixed(1)+" m":v.toFixed(1)+" cm";
         return {B,L:B.map((b,i)=>i%2?under(b,`${list[i][0]} ${fmt(list[i][1])}`,{tone:i===3?"bad":"mute"}):above(b,`${list[i][0]} ${fmt(list[i][1])}`,{tone:i<2?"ok":"sun"})),V:[[0,0,210]]};
       }},
      {n:"여러 겹",k:"직접 해보기",h:"여러 겹을 쌓으면 R값을 그냥 더해요",
       legend:"벽 안팎 공기 막의 열저항(0.17)을 기본으로 더했어요. 10 m², 온도 차 20℃.",
       b:`<p>벽을 여러 겹으로 쌓으면 각 겹의 <b>R값을 모두 더해</b> 전체 R값을 구해요. 겹을 켜고 끄며 열 손실을 보세요.</p>`,
       c:S=>{
         const r=rStep3(S), q=qStep3(S);
         const btn=(a,t,on)=>`<button type="button" data-act="${a}" aria-pressed="${!!on}">${t}</button>`;
         return ctl(`<div class="lb">벽 겹 켜고 끄기</div><div class="picks">${btn("tL1","콘크리트 15cm",S.l1)+btn("tL2","스티로폼 10cm",S.l2)+btn("tL3","우레탄 5cm",S.l3)}</div>`)+
           `<p>전체 <b>R ${r.toFixed(2)}</b>, 열 손실은 <b>${watts(q)}</b>예요. ${!S.l2&&!S.l3?"단열재가 없어서 열이 아주 많이 빠져요.":"단열 겹을 더할수록 R값이 쌓여 열이 크게 줄어요."}</p>`;
       },
       r:`벽의 실제 구조와 시공 순서는 ‘벽과 단열’ 앱에서도 자세히 다뤄요.`,
       scene:S=>{
         const ls=[];
         if(S.l1) ls.push(["concrete",46]);
         if(S.l2) ls.push(["foam",36]);
         if(S.l3) ls.push(["urethane",26]);
         const tot=ls.reduce((a,b)=>a+b[1],0);
         const w=Math.max(24,tot), norm=tot?ls.map(([k,v])=>[k,v/tot]):[["air",1]];
         const wall=part("hvac1Wall","mw",-40,0,{w,d:126,h:112,layers:norm});
         const q=qStep3(S), a1=heatArrow("ma1",-225,wall.x-10,0,58,arrowTh(q,1200),q>400?"bad":"sun");
         const a2=heatArrow("ma2",wall.x+wall.w+12,215,0,58,arrowTh(q,1200),q>400?"bad":"sun");
         return {B:[a1,wall,a2],L:[above(wall,`전체 R ${rStep3(S).toFixed(2)}`),under(wall,"열 손실 "+watts(q),{tone:q>400?"bad":"ok"})],V:[[-230,0,150],[220,0,150]]};
       }},
      {n:"빈틈과 열교",k:"직접 해보기",h:"작은 빈틈으로 열이 몰려 빠져요",
       legend:"10 m² 벽(콘크리트 15 cm + 스티로폼 10 cm), 온도 차 25℃ 기준이에요.",
       b:`<p>단열재를 잘 덮었는데 기둥이나 창틀처럼 단열이 빠진 <b>빈틈(열교)</b>이 있으면 열이 그 틈으로 지름길을 타요.</p>`,
       c:S=>{
         const {qi,qb,qt}=qBridge(S);
         return ctl(range("단열이 빠진 빈틈","br",S.br,0,20,2,S.br+"%","0%","20%"))+
           `<p>단열된 곳 ${watts(qi)} + 빈틈 <b>${watts(qb)}</b> = 총 <b>${watts(qt)}</b>. ${S.br>=10?"빈틈은 10%뿐인데 전체 열 손실의 절반 넘게 차지해요!":S.br?"작은 빈틈 하나가 전체 성능을 크게 깎아 먹어요.":"빈틈이 없어 80 W로 아주 잘 막고 있어요."}</p>`;
       },
       r:`열이 쉽게 빠져나가는 이런 다리를 열교라고 해요. 단열재가 끊기지 않게 바깥을 감싸는 까닭이에요.`,
       scene:S=>{
         const {qi,qb,qt}=qBridge(S);
         const wall=part("hvac1Wall","bw",-10,0,{w:74,d:136,h:112,layers:[["concrete",.55],["foam",.45]],gap:S.br/100});
         const a1=heatArrow("bi",40,210,-28,68,arrowTh(qi,240),"acc");
         const B=[wall,a1], L=[above(wall,`빈틈 ${S.br}%`),under(wall,"총 "+watts(qt),{tone:qt>130?"bad":"ok"})];
         if(S.br>0){
           const a2=heatArrow("bb",40,210,56,42,arrowTh(qb,200),"bad");
           B.push(a2); L.push({id:"bl",x:185,y:76,z:42,dy:36,text:"빈틈으로 "+watts(qb),tone:"bad"});
         }
         return {B,L,V:[[-80,0,150],[220,0,150]]};
       }},
      {n:"두께 정하기",k:"직접 해보기",h:"두꺼울수록 좋지만 줄어드는 폭은 작아져요",
       legend:"10 m² 콘크리트 15 cm 벽, 안팎 온도 차 25℃ 기준이에요.",
       b:`<p>콘크리트 벽에 스티로폼을 2 cm씩 더해 봐요. 처음 2 cm와 나중 2 cm가 줄이는 열량이 같은지 비교해 보세요.</p>`,
       c:S=>{
         const q=qOpt(S.opt), prev=S.opt?qOpt(S.opt-2):q;
         return ctl(range("스티로폼 두께","opt",S.opt,0,20,2,S.opt+" cm","0 cm","20 cm"))+
           `<p>지금 열 손실은 <b>${watts(q)}</b>예요. ${!S.opt?"단열재가 없어 902 W가 그대로 빠져요.":`직전보다 <b>${watts(prev-q)}</b> 줄었어요. ${S.opt<=4?"처음 몇 cm의 효과가 가장 커요!":S.opt>=14?"이제는 2 cm를 더해도 몇 W밖에 안 줄어요.":"점점 줄어드는 폭이 완만해져요."}`}</p>`;
       },
       r:`실제 집에서는 난방비 절감과 단열재 가격·실내 공간 손실을 함께 따져 알맞은 두께를 정해요.`,
       scene:S=>{
         const cms=seq(11,i=>i*2), qs=cms.map(qOpt);
         const B=chart(qs,{sp:52,w:38,d:62,unit:185/qs[0],id:"op",lag:15,tone:i=>cms[i]===S.opt?"sun":i===0?"bad":"acc"});
         const idx=S.opt/2;
         return {B,L:[above(B[idx],`${S.opt} cm · ${watts(qs[idx])}`,{tone:"sun"}),under(B[0],"0 cm"),under(B[10],"20 cm")],V:[[0,0,215]]};
       }},
      {n:"곰팡이 막기",k:"직접 해보기",h:"벽이 차면 물과 곰팡이가 생겨요",
       legend:"실내 22℃, 바깥 −5℃, 콘크리트 15 cm 벽 기준이에요.",
       b:`<p>겨울에 벽 안쪽이 <b>이슬점</b> 아래로 식으면 물방울이 맺혀 곰팡이가 자라요.</p>`,
       c:S=>{
         const ts=tSurf(S), td=DEWS[S.mRh], wet=ts<=td;
         return ctl(range("스티로폼 두께","mTh",S.mTh,0,10,1,S.mTh+" cm","없음","10 cm")+
           picks("실내 습도","mRh",["40%","55%","70%"],S.mRh))+
           `<p>벽 안쪽 <b>${deg1(ts)}</b>, 이슬점 ${deg1(td)}. ${wet?"<b>물이 맺혀요!</b> 단열을 늘리거나 습도를 낮춰요.":"이슬점보다 따뜻해 <b>안전해요.</b>"}</p>`;
       },
       r:`습도와 이슬점은 3장 ‘공기 속 물’에서 더 자세히 배워요.`,
       scene:S=>{
         const ts=tSurf(S), td=DEWS[S.mRh], wet=ts<=td, w=48+S.mTh*4.5;
         const ls=S.mTh?[["concrete",48/w],["foam",(w-48)/w]]:[["concrete",1]];
         const wall=part("hvac1Wall","mw",-45,0,{w,d:130,h:118,layers:ls,wet:wet?1:0});
         const th=part("hvac1Vessel","mt",180,0,{kind:"thermo",lvl:Math.max(.05,(ts-5)/20),hot:wet?0:1});
         return {B:[wall,th],L:[above(wall,wet?"결로·곰팡이 위험!":"뽀송해요",{tone:wet?"bad":"ok"}),under(wall,`바깥 −5℃ · 폼 ${S.mTh} cm`),above(th,`벽 ${deg1(ts)}`,{tone:wet?"bad":"sun"}),under(th,`이슬점 ${deg1(td)}`)],V:[[0,0,165]]};
       }}
    ]
  };
})();

/* ───────── 6. THERMMASS (열을 담아 두기) ───────── */
const THERMMASS=(()=>{
  const SUBS=[{n:"물",c:4.18,k:"pot"},{n:"콘크리트",c:0.88,k:"concrete"},{n:"벽돌",c:0.84,k:"brick"},{n:"철",c:0.45,k:"iron"}];
  const WALLS=[{n:"가벼운 패널",C:300,k:"foam"},{n:"나무 벽",C:1760,k:"wood"},{n:"벽돌 벽",C:3024,k:"brick"},{n:"콘크리트 벽",C:4048,k:"concrete"}];
  const qSpec=S=>S.mass*SUBS[S.tm].c*20;
  const tHeat=(min,c)=>20+(60*min)/(10*c);
  // 2단계 RC 열지연 모형 (바깥 26 ± 8℃, 14시 최고)
  const OM=2*Math.PI/24;
  const lagHr=tau=>2*Math.atan(OM*tau/2)/OM;
  const ampIn=tau=>8/(1+Math.pow(OM*tau/2,2));
  const tLag=(h,tau)=>26+ampIn(tau)*Math.cos(OM*(h-14-lagHr(tau)));
  // 24시간 축열 바닥 시뮬레이션 (주기 정상상태)
  const simDay=memo(flr=>{
    const C=[300,1200,3600][flr], UA=50; // kJ/K, W/K
    let T=19, out=[];
    for(let day=0;day<4;day++){
      out=[];
      for(let h=0;h<24;h++){
        const tout=2+6*Math.sin((h-8)*Math.PI/12);
        const sun=h>=10&&h<=15?1400*Math.sin((h-9)*Math.PI/7):0;
        const q=600+sun-UA*(T-tout); // W
        T+=q*3.6/C; // 3600 s / 1000 J/kJ
        out.push(T);
      }
    }
    return out;
  });
  // 온돌 vs 온풍기 12시간 비교 (0~2시간 가열, 2~12시간 끔, 바깥 5℃, UA=50 W/K)
  const simOndol=memo(()=>{
    const air=[], ond=[]; let ta=15, to=15;
    for(let i=0;i<=24;i++){ // 0.5시간 간격
      air.push(ta); ond.push(to);
      const on=i<4;
      const qa=on?Math.min(1800,Math.max(0,(24-ta)*260+50*(ta-5))):0;
      const qo=on?2200:0;
      ta+=(qa-50*(ta-5))*1.8/200;
      to+=(qo-50*(to-5))*1.8/1400;
    }
    return {air,ond};
  });

  return {
    id:"thermmass",title:"열을 담아 두기",sub:"열용량과 비열이 집 안 온도 변화를 어떻게 누그러뜨리는지 계산해 봐요.",
    legend:SIM,key:"열용량 비열 축열 열지연 온돌 콘크리트 물 바닷가 온도변화",
    init:()=>({step:0,tm:0,mass:5,hMin:4,wk:3,tau:6,flr:2,hr:14,oHr:4}),
    acts:{
      heatPlay:S=>{ if(S.hMin>=10) S.hMin=0; S.hMin=Math.min(10,S.hMin+1); return S.hMin<10; },
      ondolPlay:S=>{ if(S.oHr>=12) S.oHr=0; S.oHr=Math.min(12,S.oHr+0.5); return S.oHr<12; }
    },
    goals:[["열용량과 비열의 뜻",0],["같은 열에 다른 온도 변화",2],["무거운 벽과 시간 지연",3],["낮에 담고 밤에 내놓기",5],["온돌이 오래 따뜻한 까닭",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["바닷가 모래","금세 뜨거움",1],["바닷물","천천히 데워짐",0]];
      if(s===1) return [["비열",SUBS[S.tm].c+" kJ/(kg·℃)",0],["필요한 열량",num(qSpec(S))+" kJ",1]];
      if(s===2) return [["가열 시간",S.hMin+"분",0],["철 (10 kg)",deg1(tHeat(S.hMin,0.45)),1],["물 (10 kg)",deg1(tHeat(S.hMin,4.18)),0]];
      if(s===3){ const w=WALLS[S.wk]; return [["벽 열용량",num(w.C)+" kJ/℃",0],["1시간 온도 상승","+"+(3600/w.C).toFixed(1)+"℃",1]]; }
      if(s===4) return [["늦어지는 시간",lagHr(S.tau).toFixed(1)+"시간",1],["실내 최고 온도",deg1(26+ampIn(S.tau)),1]];
      if(s===5){ const a=simDay(S.flr); return [[S.hr+"시 실내",deg1(a[S.hr]),1],["하루 온도 차",(Math.max(...a)-Math.min(...a)).toFixed(1)+"℃",0]]; }
      const d=simOndol(), idx=Math.round(S.oHr*2);
      return [["시간",S.oHr+"시간",0],["온풍기 방",deg1(d.air[idx]),0],["온돌 방",deg1(d.ond[idx]),1]];
    },
    steps:[
      {n:"열 그릇",k:"개념",h:"같은 햇볕에도 모래는 뜨겁고 물은 시원해요",legend:EX,
       b:`<p>여름 바닷가에서 모래는 발이 데일 듯 뜨거운데 바닷물은 시원해요. 같은 열을 받아도 물질마다 오르는 온도가 다르기 때문이에요.</p><p>물체가 열을 담아 두는 그릇의 크기를 <b>열용량</b>이라고 해요.</p>`,
       r:`열용량이 큰 물체는 데우기도 오래 걸리지만, 한 번 데워지면 식는 데도 오래 걸려요.`,
       scene:()=>{
         const sun=part("hvac1Heater","sn",0,-120,{kind:"sun",z:88,w:92,d:92,h:92});
         const sd=part("hvac1Wall","sd",-165,30,{w:110,d:95,h:46,layers:[["foam",1]],hot:1});
         const wt=part("hvac1Vessel","wt",165,30,{kind:"pot",fill:.85,temp:.2,w:104,d:104,h:96});
         const W=[flw([-35,-80,105],[-150,20,56],"sun"),flw([35,-80,105],[150,20,96],"sun")];
         return {B:[sun,sd,wt],W,L:[above(sd,"모래 52℃ (작은 그릇)",{tone:"bad"}),above(wt,"바닷물 25℃ (큰 그릇)",{tone:"ok"})],V:[[0,-120,185]]};
       }},
      {n:"비열 계산",k:"직접 해보기",h:"1 kg을 1℃ 올리는 열이 비열이에요",
       legend:"20℃에서 40℃로 20℃ 올리는 데 필요한 열량이에요.",
       b:`<p><b>비열(c)</b>은 1 kg을 1℃ 올리는 열량(kJ)이에요. <b>열량 = 질량 × 비열 × 온도 변화</b>로 구해요.</p>`,
       c:S=>{
         const m=SUBS[S.tm], q=qSpec(S);
         return ctl(picks("물질","tm",SUBS.map(x=>`${x.n} ${x.c}`),S.tm)+
           range("질량","mass",S.mass,1,10,1,S.mass+" kg","1 kg","10 kg"))+
           `<p>${S.mass} × ${m.c} × 20 = <b>${num(q)} kJ</b>. 1,000 W 히터로 약 <b>${q>=120?(q/60).toFixed(1)+"분":Math.round(q)+"초"}</b> 걸려요.</p>`;
       },
       r:`물의 비열은 철의 9배가 넘어요. 찜질팩과 온수 난방에 물을 쓰는 까닭이에요.`,
       scene:S=>{
         const m=SUBS[S.tm], q=qSpec(S), sz=58+S.mass*5;
         const ob=m.k==="pot"?part("hvac1Vessel","ob",-140,0,{kind:"pot",fill:.25+S.mass*.065,temp:.6,w:sz,d:sz,h:74+S.mass*4}):part("hvac1Wall","ob",-140,0,{w:sz*.85,d:sz,h:60+S.mass*4.5,layers:[[m.k,1]]});
         const bar=part("bar","qb",165,0,{h:Math.max(12,q*.21),m:S.tm===0?"acc":"sun",grow:1});
         return {B:[ob,bar],L:[under(ob,`${m.n} ${S.mass} kg`),above(bar,num(q)+" kJ",{tone:"sun"})],V:[[165,0,200]]};
       }},
      {n:"천천히 변해요",k:"직접 해보기",h:"같은 1,000 W로 데워도 속도가 달라요",
       legend:"처음 온도 20℃, 각각 10 kg에 1,000 W 열을 계속 넣는 계산이에요.",
       b:`<p>똑같이 10 kg인 <b>철</b>, <b>콘크리트</b>, <b>물</b>에 1,000 W 히터를 켰어요. 시간이 지날수록 온도 차를 보세요.</p>`,
       c:S=>ctl(range("가열 시간","hMin",S.hMin,0,10,1,S.hMin+"분","0분","10분")+GAP+playBtn("heatPlay","데워 보기",220))+
         `<p>${S.hMin}분 뒤 철은 <b>${deg1(tHeat(S.hMin,0.45))}</b>, 콘크리트는 <b>${deg1(tHeat(S.hMin,0.88))}</b>, 물은 <b>${deg1(tHeat(S.hMin,4.18))}</b>예요.</p>`,
       r:`열용량이 큰 물질을 집 안에 두면 햇볕이 강하거나 난방이 꺼져도 온도가 덜 흔들려요.`,
       scene:S=>{
         const ts=[tHeat(S.hMin,0.45),tHeat(S.hMin,0.88),tHeat(S.hMin,4.18)], ns=["철","콘크리트","물"];
         const B=chart(ts,{sp:150,w:72,d:72,unit:1.2,id:"ht",lag:20,tone:i=>i===0?"bad":i===1?"sun":"acc"});
         return {B,L:[...B.map((b,i)=>above(b,`${ns[i]} ${deg1(ts[i])}`,{tone:i===0?"bad":i===1?"sun":"ok"}))],V:[[0,0,205]]};
       }},
      {n:"무거운 벽",k:"직접 해보기",h:"단열이 같아도 벽 무게에 따라 달라요",
       legend:"10 m², 두께 20 cm 벽이 1,000 W 열을 1시간(3,600 kJ) 받은 계산이에요.",
       b:`<p>같은 크기의 벽에 1,000 W 열이 1시간 동안 들어왔어요. 벽이 무겁고 비열이 클수록 온도가 덜 올라가요.</p>`,
       c:S=>{
         const w=WALLS[S.wk], dt=3600/w.C;
         return ctl(picks("벽 종류","wk",WALLS.map(x=>x.n),S.wk))+
           `<p>이 벽의 열용량은 <b>${num(w.C)} kJ/℃</b>예요. 3,600 kJ을 받아도 온도는 <b>+${dt.toFixed(1)}℃</b>만 올라요.</p>`;
       },
       r:`단열은 열이 새는 속도를 줄이고, 축열은 온도 흔들림을 줄여요. 둘은 서로 다른 역할이에요.`,
       scene:S=>{
         const w=WALLS[S.wk], dt=3600/w.C;
         const wl=part("hvac1Wall","wl",-125,0,{w:74,d:126,h:112,layers:[[w.k,1]]});
         const th=part("hvac1Vessel","th",165,0,{kind:"thermo",lvl:Math.min(1,.18+dt/14),hot:dt>5?1:0});
         return {B:[wl,th],L:[under(wl,`${w.n} (${num(w.C)} kJ/℃)`),above(th,`+${dt.toFixed(1)}℃`,{tone:dt>5?"bad":"ok"})],W:[{...link(wl,th),flow:go2(1.4,"sun",2)}],V:[[0,0,150]]};
       }},
      {n:"시간 지연",k:"직접 해보기",h:"한낮의 더위가 밤에 도착해요",
       legend:"바깥 기온 18~34℃(14시 최고)가 벽을 지나 실내로 전해지는 모형이에요.",
       b:`<p>무거운 벽은 바깥 열기를 머금느라 전달이 늦어져요. 바깥이 14시에 가장 뜨거워도 실내 최고 시각이 뒤로 밀려요.</p>`,
       c:S=>{
         const lg=lagHr(S.tau), pk=(14+lg)%24, hi=26+ampIn(S.tau);
         return ctl(range("벽의 열용량(시정수)","tau",S.tau,1,12,1,S.tau+"시간","가벼운 벽","무거운 돌벽"))+
           `<p>실내 최고 온도는 <b>약 ${Math.round(pk)}시</b>(${lg.toFixed(1)}시간 뒤), <b>${deg1(hi)}</b>로 낮아지고 부드러워져요.</p>`;
       },
       r:`일교차가 큰 사막의 흙벽돌 집이 두꺼운 까닭이에요. 낮의 열기를 늦춰 밤에 들여보내고, 밤의 서늘함을 낮까지 지켜요.`,
       scene:S=>{
         const lg=lagHr(S.tau), pk=(14+lg)%24;
         const ck=part("clock","ck",-245,0,{t:(pk%12)/12,w:78,d:78,h:92});
         const wl=part("hvac1Wall","dw",-115,0,{w:28+S.tau*5.5,d:112,h:106,layers:[["stone",1]]});
         const hrs=seq(12,i=>i*2), ts=hrs.map(h=>tLag(h,S.tau)-16);
         const B=chart(ts,{x:30,sp:26,w:20,d:58,unit:9.5,id:"lg",lag:12,tone:i=>Math.abs(hrs[i]-pk)<=1.2?"sun":"acc"});
         const pi=hrs.reduce((b,h,i)=>Math.abs(h-pk)<Math.abs(hrs[b]-pk)?i:b,0);
         return {B:[ck,wl,...B],L:[under(ck,`실내 최고 ${Math.round(pk)}시`),under(wl,`지연 ${lg.toFixed(1)}시간`),above(B[pi],deg1(tLag(hrs[pi],S.tau)),{tone:"sun"})],V:[[250,0,190]]};
       }},
      {n:"낮과 밤",k:"직접 해보기",h:"낮에 담고 밤에 천천히 내놓아요",
       legend:"겨울 맑은 날(바깥 −4~8℃), 낮에 남향 창으로 들어온 햇볕을 계산한 하루예요.",
       b:`<p>겨울 낮 햇볕을 <b>바닥 축열체</b>에 담아 둬요. 바닥 무게에 따라 24시간 실내 온도가 어떻게 변하는지 보세요.</p>`,
       c:S=>{
         const a=simDay(S.flr), lo=Math.min(...a), hi=Math.max(...a);
         return ctl(picks("바닥 축열","flr",["가벼운 마루","보통 바닥","두꺼운 돌 바닥"],S.flr)+
           range("시각","hr",S.hr,0,23,1,S.hr+"시","0시","23시"))+
           `<p>${S.hr}시 실내는 <b>${deg1(a[S.hr])}</b>, 하루 범위는 <b>${deg1(lo)}~${deg1(hi)}</b>예요.</p>`;
       },
       r:`남향 창과 두꺼운 바닥으로 햇볕을 저장하는 걸 패시브 솔라 설계라고 해요.`,
       scene:S=>{
         const a=simDay(S.flr), B=chart(a.map(t=>t-10),{sp:24,w:19,d:58,unit:8.5,id:"dy",lag:10,tone:h=>h===S.hr?"sun":a[h]>25?"bad":a[h]<16?"navy":"acc"});
         return {B,L:[above(B[S.hr],`${S.hr}시 · ${deg1(a[S.hr])}`,{tone:"sun"}),under(B[0],"0시"),under(B[12],"12시"),under(B[23],"23시")],V:[[0,0,210]]};
       }},
      {n:"온돌의 지혜",k:"직접 해보기",h:"불을 꺼도 한동안 따뜻한 온돌",
       legend:"바깥 5℃, 0~2시간 난방 후 10시간 껐을 때의 온도 변화예요.",
       b:`<p>난방을 <b>2시간</b> 켠 뒤 <b>10시간</b> 껐어요. 공기만 데우는 온풍기와, 두꺼운 바닥에 열을 담는 <b>온돌</b>을 비교해 봐요.</p>`,
       c:S=>{
         const d=simOndol(), idx=Math.round(S.oHr*2), ta=d.air[idx], to=d.ond[idx];
         return ctl(range("지난 시간","oHr",S.oHr,0,12,0.5,S.oHr+"시간","켜는 순간","12시간 뒤")+GAP+playBtn("ondolPlay","12시간 보기",180))+
           `<p>${S.oHr<=2?"켜는 중이에요. 온풍기는 금세 따뜻해지고 온돌은 천천히 올라가요.":"난방을 껐어요. 온풍기 방은 금세 식지만 <b>온돌 방</b>은 열을 오래 지켜요."} (온풍기 ${deg1(ta)} / 온돌 <b>${deg1(to)}</b>)</p>`;
       },
       r:`실제 보일러와 따뜻한 물이 도는 온수 관 구조는 4장 ‘바닥 난방’에서 자세히 배워요.`,
       scene:S=>{
         const d=simOndol(), idx=Math.round(S.oHr*2), ta=d.air[idx], to=d.ond[idx], on=S.oHr<=2;
         const fan=part("hvac1Heater","af",-215,0,{kind:"fan",lvl:on?.9:0,spin:on?S.oHr*4:0});
         const t1=part("hvac1Vessel","ta",-100,0,{kind:"thermo",lvl:Math.max(.05,(ta-4)/22),hot:ta>20?1:0});
         const fl=part("hvac1Wall","of",95,0,{w:116,d:108,h:34,layers:[["stone",1]],hot:to>18?1:0});
         const t2=part("hvac1Vessel","to",230,0,{kind:"thermo",lvl:Math.max(.05,(to-4)/22),hot:to>18?1:0});
         return {B:[fan,t1,fl,t2],L:[under(fan,on?"온풍기 켜짐":"온풍기 꺼짐"),above(t1,"공기 "+deg1(ta),{tone:ta>20?"sun":"mute"}),under(fl,"두꺼운 온돌 바닥"),above(t2,"온돌 "+deg1(to),{tone:to>18?"sun":"mute"})],V:[[0,0,165]]};
       }}
    ]
  };
})();

return {CONDUCTION,CONVECTION,RADIATION,INSULATE,THERMMASS};
})();
