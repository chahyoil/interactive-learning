"use strict";
/* ═════════ 2장 충전하기: 전용 부품(ev2*) ═════════ */
{
  const wheel=(x,y,z,r)=>{
    const [a,b]=P(x,y,z), m=PLANE.F.map(v=>v.toFixed(4)).join(" ");
    return `<g transform="matrix(${m} ${a.toFixed(1)} ${b.toFixed(1)})"><circle r="${r}" style="fill:#24304a"/><circle r="${(r*.52).toFixed(1)}" style="fill:#b7c3d1"/><circle r="${(r*.2).toFixed(1)}" style="fill:#35445f"/></g>`;
  };
  // 전기차: lvl(0~1) 배터리 막대, st(ok|busy|bad|off) 충전구 불빛
  ART.ev2Car=(w,d,h,o)=>{
    const m=mat(o,"acc"), st=o.st||"ok", bh=h*.44, ch=h*.36, z0=10;
    let s=cube(0,4,z0,w,d-8,bh,m)+cube(w*.18,9,z0+bh,w*.56,d-18,ch,m);
    // 창문과 앞유리
    s+=onF(w*.22,z0+bh+4,w*.21,ch-8,d-9,"#24304a",'class="k"');
    s+=onF(w*.47,z0+bh+4,w*.22,ch-8,d-9,"#24304a",'class="k"');
    s+=onR(14,z0+bh+4,d-28,ch-7,w*.74,"#24304a",'class="k"');
    s+=onT(w*.24,15,w*.44,d-30,z0+bh+ch,"rgba(255,255,255,.2)");
    // 전조등과 범퍼
    s+=onR(9,z0+8,13,8,w,"#ffe89e",'class="k"')+onR(d-22,z0+8,13,8,w,"#ffe89e",'class="k"');
    s+=onR(26,z0+5,d-52,9,w,"#24304a",'class="k"');
    // 충전구와 상태 불빛
    s+=onF(w*.09,z0+10,14,12,d-4,"#16203a",'class="k"');
    const [la,lb]=P(w*.09+7,d-4,z0+16);
    s+=`<circle class="n${st==="off"?"":" led"}" cx="${la.toFixed(1)}" cy="${lb.toFixed(1)}" r="3.2" style="fill:${LED[st]}"/>`;
    // 지붕 위 배터리 잔량 막대
    if(o.lvl!==undefined){
      const lv=Math.max(0,Math.min(1,o.lvl)), c=o.hot?"#ff6b57":o.cold?"#7cc4ff":lv<.2?"#ffc94d":"#5fe08a";
      s+=onT(w*.24,20,w*.44,d-40,z0+bh+ch,"#16203a",'class="k"');
      if(lv>.01) s+=onT(w*.26,23,(w*.4)*lv,d-46,z0+bh+ch,c);
    }
    if(o.icon) s+=ico(o.icon,"F",w*.5,d-4,z0+bh*.5,20,"#fff",2.4);
    if(o.text) s+=word(o.text,"F",w*.52,d-4,z0+bh*.52,o.fs||14,"#fff");
    s+=wheel(w*.24,d-2,13,13)+wheel(w*.76,d-2,13,13);
    return s;
  };
  SIZE.ev2Car=[146,76,66];

  // 충전기: kind("dc"|"ac"|"outlet"), curve(0~1 배열), st, text
  ART.ev2Charger=(w,d,h,o)=>{
    const st=o.st||"ok", kind=o.kind||"dc";
    if(kind==="outlet"){
      let s=cube(w*.12,d*.25,h*.28,w*.76,d*.5,h*.52,MAT.white);
      const [a,b]=P(w*.5,d*.75,h*.54);
      s+=`<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="13" ry="15" style="fill:#dfe6ee"/>`;
      const [p1,q1]=P(w*.4,d*.75,h*.54), [p2,q2]=P(w*.6,d*.75,h*.54);
      s+=`<circle cx="${p1.toFixed(1)}" cy="${q1.toFixed(1)}" r="2.7" style="fill:#24304a"/><circle cx="${p2.toFixed(1)}" cy="${q2.toFixed(1)}" r="2.7" style="fill:#24304a"/>`;
      return s+onF(w*.22,h*.71,w*.56,5,d*.75,LED[st]);
    }
    const isAc=kind==="ac", bh=isAc?h*.58:h-10, bz=isAc?h*.34:10;
    let s=isAc?cube(w*.34,d*.34,0,w*.32,d*.32,bz,MAT.steel):cube(0,0,0,w,d,10,MAT.steel);
    s+=cube(4,4,bz,w-8,d-8,bh,mat(o,isAc?"white":"navy"));
    s+=onF(9,bz+bh-13,w-18,6,d-4,LED[st],st==="off"?NOL:'class="n led"');
    const sx=9, sw=w-18, sz=bz+bh*.36, sh=bh*.44;
    s+=onF(sx,sz,sw,sh,d-4,"#101a30",'class="k"');
    if(o.curve){
      s+=line(o.curve.map((v,i)=>[sx+3+(sw-6)*i/(o.curve.length-1),d-4,sz+4+(sh-8)*Math.max(0,Math.min(1,v))]),st==="bad"?LED.bad:LED.ok,2.2);
    }else if(o.text){
      s+=word(o.text,"F",w/2,d-4,sz+sh*.52,o.fs||13,"#7cc4ff");
    }else{
      s+=ico(o.icon||"bolt","F",w/2,d-4,sz+sh*.5,Math.min(sw,sh)*.72,"#ffc94d",2.3);
    }
    // 옆면 커넥터 거치대
    s+=cube(w-4,d*.3,bz+bh*.25,9,d*.4,bh*.3,MAT.steel);
    if(st==="bad") s+=ico("x","S",w*.5,d*.5,bz+bh*.55,34,"#ff6b57",4);
    return s;
  };
  SIZE.ev2Charger=[66,54,116];

  // 배터리 팩: lvl(0~1), hot, cold, warn, text
  ART.ev2Batt=(w,d,h,o)=>{
    const lv=Math.max(0,Math.min(1,o.lvl??.5)), bh=h-10;
    const baseM=o.cold?"teal":o.hot?"bad":(o.m||"navy");
    let s=cube(0,0,0,w,d,bh,mat({...o,m:baseM},baseM));
    s+=cyl(w*.28,d*.5,bh,8,10,MAT.steel)+cyl(w*.72,d*.5,bh,8,10,MAT.sun);
    const gx=w*.12, gw=w*.76, gz=bh*.15, gh=bh*.68;
    s+=onF(gx,gz,gw,gh,d,"#101a30",'class="k"');
    const fc=o.hot||o.st==="bad"?"#ff6b57":o.cold?"#7cc4ff":o.warn||lv<.2?"#ffc94d":"#5fe08a";
    if(lv>.01) s+=onF(gx+3,gz+3,gw-6,(gh-6)*lv,d,fc);
    for(let i=1;i<4;i++) s+=line([[gx+2,d,gz+gh*i/4],[gx+gw-2,d,gz+gh*i/4]],"rgba(16,26,48,.55)",1.2);
    if(o.text) s+=word(o.text,"F",w/2,d,gz+gh*.5,o.fs||17,"#fff");
    if(o.hot){
      for(let i=0;i<3;i++) s+=line([[w*(.25+i*.25),d*.5,h+4],[w*(.22+i*.25),d*.5,h+14],[w*(.28+i*.25),d*.5,h+24]],"#ff6b57",2.2);
    }
    return s;
  };
  SIZE.ev2Batt=[92,60,92];
}

/* ═════════ 기존 레슨 확장: KEEP["charge"] (6 → 8단계) ═════════ */
{
  const R=0.002; // 2 mΩ
  const calc=I=>{
    const cut=6000/I-12, qCut=100-I/5;
    const t80=qCut>=80?4800/I:cut+12*Math.log((100-qCut)/20);
    const t99=cut+12*Math.log(I/5);
    return {cut,qCut,t80,t99};
  };
  const pt=(t,I)=>{
    const cut=6000/I-12, i=I*Math.exp(-Math.max(0,t-cut)/12);
    const q=t<cut?t*I/60:100-i/5;
    return {i,q};
  };
  const heat=I=>{
    const pHeat=I*I*R, eHeat=I*R*80, eStore=3.7*80, eff=100*eStore/(eStore+eHeat);
    return {pHeat,eHeat,eStore,eff};
  };
  const gbox=(id,x,y,z,w,d,h,tone="",extra={})=>({id,x,y,z,w,d,h,tone,...extra});

  more(KEEP["charge"],{
    init:{ci:100,hi:100},
    goals:[["전류와 충전 시간",0],["충전 중 생기는 열",1]],
    steps:[
      {n:"전류와 시간",k:"직접 해보기",h:"전류를 키우면 시간이 줄어요",legend:"100 Ah 한 칸, 4.2 V 한도 기준 계산이에요. 가로축은 0~140분이에요.",
       b:`<p>100 Ah 전지를 채울 때 <b>충전 전류</b>를 바꿔 봐요. 전류가 크면 초반엔 빠르지만, 전압 한도 4.2 V에 더 일찍 닿아요.</p>`,
       c:S=>{ const a=calc(S.ci); return ctl(range("충전 전류","ci",S.ci,50,200,25,S.ci+" A","50 A","200 A"))+`<p>80%까지 <b>${a.t80.toFixed(1)}분</b>, 99%까지 <b>${Math.round(a.t99)}분</b>이에요. ${S.ci>125?"전류를 2배로 올려도 4.2 V에 일찍 닿아 끝나는 시간은 절반이 안 돼요.":"정전류 구간이 길어 80%까지 일정하게 채워요."}</p>`; },
       r:`내부 저항 때문에 전류가 클수록 겉 전압이 높아져요. 그래서 더 낮은 잔량에서 정전압 구간으로 넘어가요.`,
       hud:S=>{ const a=calc(S.ci); return [["80%까지",a.t80.toFixed(1)+"분",1],["99%까지",Math.round(a.t99)+"분",0],["꺾이는 잔량",Math.round(a.qCut)+"%",0]]; },
       scene:S=>{
         const I=S.ci, a=calc(I), MAXT=140;
         const at=(t,z)=>{ const x=280*(t/MAXT-.5); return [x,-x,z]; };
         const W=[
           {p:[at(0,0),at(MAXT,0)],tone:"mute",arrow:1},
           {p:seq(81,j=>{ const t=a.t99*j/80; return at(t,pt(t,I).i*1.1); }),tone:"acc thick"},
           {p:[at(a.t80,0),at(a.t80,230)],tone:"sun"},
           {p:[at(a.t99,0),at(a.t99,230)],tone:"mute"}
         ];
         const [x8,y8,z8]=at(a.t80,pt(a.t80,I).i*1.1);
         const [x9,y9,z9]=at(a.t99,pt(a.t99,I).i*1.1);
         const B=[
           gbox("dot80",x8-9,y8-9,z8-9,18,18,18,"sun",WHEEL),
           gbox("dot99",x9-8,y9-8,z9-8,16,16,16,"dark",WHEEL)
         ];
         const L=[
           {id:"ax",x:-155,y:155,z:115,dy:0,text:`전류 ${I} A`,tone:"ok"},
           {id:"l80",x:x8,y:y8,z:235,dy:-18,text:`80% · ${a.t80.toFixed(0)}분`,tone:"sun"},
           {id:"l99",x:x9,y:y9,z:0,dy:26,text:`99% · ${Math.round(a.t99)}분`,tone:"mute"}
         ];
         return {B,W,L,V:[at(MAXT,250),at(0,-20)]};
       }},
      {n:"새는 열",k:"직접 해보기",h:"전류가 두 배면 열은 네 배예요",legend:"내부 저항 2 mΩ, 80 Ah(약 296 Wh) 채우는 기준이에요.",
       b:`<p>전류가 전지 안 <b>내부 저항</b>(2 mΩ)을 지날 때 열이 나요. 순간 열은 전류² × 저항이에요.</p>`,
       c:S=>{ const h=heat(S.hi); return ctl(range("충전 전류","hi",S.hi,50,200,25,S.hi+" A","50 A","200 A"))+`<p>순간 열 <b>${h.pHeat.toFixed(1)} W</b>, 80 Ah 동안 <b>${h.eHeat.toFixed(0)} Wh</b>가 빠져 효율은 ${h.eff.toFixed(1)}%예요.</p>`; },
       r:`전류가 2배면 순간 열은 4배, 총 열도 2배예요. 급속 충전 땐 냉각이 꼭 필요해요.`,
       hud:S=>{ const h=heat(S.hi); return [["순간 열",h.pHeat.toFixed(1)+" W",1],["열 손실",h.eHeat.toFixed(0)+" Wh",0],["충전 효율",h.eff.toFixed(1)+"%",1]]; },
       scene:S=>{
         const h=heat(S.hi), hot=S.hi>=150;
         const cell=gbox("cell",-235,-48,0,104,96,120,hot?"bad":"acc",{face:S.hi+" A"});
         const cap=gbox("cap",-197,-14,120,28,28,12,"sun",CYL);
         const bStore=gbox("bSt",-20,-40,0,76,76,148,"acc",{grow:1});
         const bLoss=gbox("bLs",120,-40,0,76,76,Math.max(10,h.eHeat*4.5),"bad",{grow:1});
         const bPow=gbox("bPw",260,-40,0,76,76,Math.max(10,h.pHeat*2.1),hot?"bad":"sun",{grow:1});
         const W=[{p:[[-125,0,50],[-30,0,50]],tone:"acc",arrow:1}];
         const L=[
           under(cell,"전지 한 칸 (2 mΩ)"),
           under(bStore,`저장 ${Math.round(h.eStore)} Wh`,{tone:"ok"}),
           above(bLoss,`총 열 ${h.eHeat.toFixed(0)} Wh`,{tone:"bad"}),
           under(bPow,`순간 열 ${h.pHeat.toFixed(0)} W`,{tone:hot?"bad":"sun"})
         ];
         return {B:[cell,cap,bStore,bLoss,bPow],W,L,V:[[300,-40,185],[-235,48,0]]};
       }}
    ]
  });
}

/* ═════════ 1. CCCV: 채우는 두 단계 ═════════ */
const CCCV=(()=>{
  const EFF=0.92, KNEE=80, K_DECAY=0.115;
  // soc(%)에서의 충전 전력(kW): 80%까지 일정, 이후 지수적으로 감소
  const kwAt=(soc,maxKw)=>soc<=KNEE?maxKw:maxKw*Math.exp(-K_DECAY*(soc-KNEE));
  // 팩 전압(V): 400 V급 팩 (10% 365 V -> 80% 420 V 정전압 유지)
  const vAt=soc=>soc<=KNEE?365+(soc-10)/70*55:420;
  // s0% -> s1% 충전 시간(분): kWh ÷ (kW × 효율)을 1%씩 적분
  const timeSpan=(cap,maxKw,s0,s1,eff=EFF)=>{
    let min=0;
    for(let s=s0;s<s1;s++){
      const p=kwAt(s+.5,maxKw);
      min+=(cap*0.01)/(p*eff)*60;
    }
    return min;
  };
  const curvePts=(maxKw,n=36)=>seq(n,i=>kwAt(10+90*i/(n-1),maxKw)/maxKw);
  // 곡선 장면 공통 도우미 (가로축 잔량 10~100%)
  function graphScene(soc,maxKw,{showV=false,stopSoc=null,cap=64}={}){
    const at=(s,z)=>{ const x=270*((s-10)/90-.5); return [x,-x,z]; };
    const W=[
      {p:[at(10,0),at(100,0)],tone:"mute",arrow:1},
      {p:seq(61,i=>{ const s=10+90*i/60; return at(s,kwAt(s,maxKw)/maxKw*150); }),tone:"acc thick"},
      {p:[at(KNEE,0),at(KNEE,showV?260:175)],tone:"mute"}
    ];
    const [px,py,pz]=at(soc,kwAt(soc,maxKw)/maxKw*150);
    const B=[{id:"pDot",x:px-9,y:py-9,z:pz-9,w:18,d:18,h:18,tone:"acc",...WHEEL}];
    const pDy=showV?(pz>85?28:-26):(stopSoc!==null?(pz>110?28:-26):-26);
    const L=[
      {id:"lPow",x:px,y:py,z:pz,dy:pDy,text:`${Math.round(kwAt(soc,maxKw))} kW`,tone:soc>KNEE?"sun":"ok"},
      {id:"lKnee",x:at(KNEE,0)[0],y:at(KNEE,0)[1],z:0,dy:26,text:"80% 전환",tone:"mute"}
    ];
    if(showV){
      W.push({p:seq(61,i=>{ const s=10+90*i/60; return at(s,175+(vAt(s)-360)/65*80); }),tone:"sun thick"});
      const [vx,vy,vz]=at(soc,175+(vAt(soc)-360)/65*80);
      B.push({id:"vDot",x:vx-9,y:vy-9,z:vz-9,w:18,d:18,h:18,tone:"sun",...WHEEL});
      L.push({id:"lVolt",x:vx,y:vy,z:vz,dy:-26,text:`${Math.round(vAt(soc))} V`,tone:"sun"});
    }
    if(stopSoc!==null){
      const [sx,sy]=at(stopSoc,0);
      W.push({p:[at(stopSoc,0),at(stopSoc,185)],tone:"sun"});
      L.push({id:"lStop",x:sx,y:sy,z:185,dy:-24,text:`${stopSoc}% · ${Math.round(timeSpan(cap,maxKw,10,stopSoc))}분`,tone:"sun"});
    }
    return {B,W,L,V:[at(100,showV?280:215),at(10,-25)]};
  }
  const STOPS=[70,80,90,100], SLICE=[[70,80],[80,90],[90,100]];
  const CAPS=[50,64,80], KWS=[50,100,150];

  return {
    id:"cccv",title:"채우는 두 단계",sub:"전기차 배터리는 80%까지 빠르게, 그 뒤엔 천천히 채워요.",legend:SIM,key:"CC CV 정전류 정전압 급속 충전 80% 충전 곡선",
    init:()=>({step:0,soc:45,soc2:80,sl:0,cap:1,kw:1,stop:1}),
    enter:S=>{ if(S.step===1) S.soc=40; if(S.step===2) S.soc2=80; },
    acts:{
      run1:S=>{ if(S.soc>=80) S.soc=10; S.soc=Math.min(80,S.soc+1.2); if(S.soc>=80) return false; },
      run2:S=>{ if(S.soc2>=100) S.soc2=10; S.soc2=Math.min(100,S.soc2+1.2); if(S.soc2>=100) return false; }
    },
    goals:[["두 단계로 채우는 까닭",0],["정전류와 정전압 전환",2],["80%까지 충전 시간 계산",4],["장거리에서 끊을 때 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["1단계","정전류 (CC)",1],["2단계","정전압 (CV)",0]];
      if(s===1){ const t=timeSpan(64,100,10,Math.round(S.soc)); return [["잔량",Math.round(S.soc)+"%",1],["전력","100 kW",0],["걸린 시간",t.toFixed(1)+"분",1]]; }
      if(s===2){ const sc=Math.round(S.soc2), p=kwAt(sc,100); return [["잔량",sc+"%",0],["충전 전력",Math.round(p)+" kW",1],["단계",sc<=80?"정전류":"정전압",1]]; }
      if(s===3){ const [a,b]=SLICE[S.sl], t=timeSpan(64,100,a,b); return [["구간",`${a}~${b}%`,0],["걸리는 시간",t.toFixed(1)+"분",1],["평균 전력",Math.round((6.4/(t/60))/EFF)+" kW",0]]; }
      if(s===4){ const cap=CAPS[S.cap], kw=KWS[S.kw], t=timeSpan(cap,kw,10,80); return [["채울 양",(cap*.7).toFixed(1)+" kWh",0],["10→80%",Math.round(t)+"분",1]]; }
      if(s===5) return [["종료 기준","최대 전류의 10%",1],["90→100%","약 25분",0]];
      const st=STOPS[S.stop], t=timeSpan(64,100,10,st), km=Math.round((64*(st-10)/100)/0.18);
      return [["충전 시간",Math.round(t)+"분",1],["늘어난 거리",km+" km",0],["분당 거리",(km/t).toFixed(1)+" km/분",1]];
    },
    steps:[
      {n:"두 단계",k:"개념",h:"처음엔 세게, 끝엔 조심조심",legend:EX,
       b:`<p>컵에 물을 따를 때 처음엔 콸콸 붓다가 넘치기 직전엔 줄기를 줄여요. 전기차 배터리도 똑같이 <b>두 단계</b>로 채워요.</p><p>처음엔 일정한 전류로 빠르게 채우는 <b>정전류(CC)</b>, 가득 차 갈 땐 전압을 묶어 두는 <b>정전압(CV)</b>이에요.</p>`,
       r:`급속 충전기 화면에 80%까지만 빠르게 표시되는 것도 이 두 단계 때문이에요.`,
       scene:()=>{
         const ch=part("ev2Charger","ch",-245,0,{kind:"dc",curve:curvePts(100),text:null});
         const car=part("ev2Car","car",10,0,{lvl:.45,st:"ok"});
         const bt=part("ev2Batt","bt",250,0,{lvl:.45,text:"45%"});
         return {B:[ch,car,bt],L:[under(ch,"100 kW 급속기"),above(car,"1단계 CC → 2단계 CV",{tone:"sun"}),under(bt,"64 kWh 팩")],W:[{...link(ch,car),flow:go2(1.1,"sun",3)},{...link(car,bt),flow:go2(1.1,"acc",2)}]};
       }},
      {n:"정전류",k:"직접 해보기",h:"80%까지는 일정한 힘으로 채워요",
       b:`<p>64 kWh 배터리를 100 kW로 채워요. 10%에서 80%까지는 전류가 일정해 잔량이 <b>일정한 빠르기</b>로 올라가요.</p>`,
       c:S=>{ const sc=Math.round(S.soc), t=timeSpan(64,100,10,sc); return ctl(range("배터리 잔량","soc",sc,10,80,1,sc+"%","10%","80%")+GAP+playBtn("run1","채워 보기",40))+`<p>지금 전압은 <b>${Math.round(vAt(sc))} V</b>, 전력은 100 kW 그대로예요. 10%에서 여기까지 <b>${t.toFixed(1)}분</b> 걸렸어요.</p>`; },
       scene:S=>{
         const sc=Math.round(S.soc);
         const bt=part("ev2Batt","bt",-220,30,{lvl:sc/100,text:sc+"%"});
         const ch=part("ev2Charger","ch",-220,-130,{kind:"dc",text:"100 kW"});
         const g=graphScene(sc,100,{showV:false});
         const shift=p=>[p[0]+95,p[1]-30,p[2]];
         const B=[ch,bt,...g.B.map(b=>({...b,x:b.x+95,y:b.y-30}))];
         const W=[{...link(ch,bt),flow:go2(1,"acc",2)},...g.W.map(w=>({...w,p:w.p.map(shift)}))];
         const L=[under(bt,"배터리 팩"),above(ch,"일정한 100 kW",{tone:"ok"}),...g.L.map(l=>({...l,x:l.x+95,y:l.y-30}))];
         return {B,W,L,V:[[-260,-150,140],[240,-180,195]]};
       }},
      {n:"정전압 전환",k:"직접 해보기",h:"전압 한도에 닿으면 속도가 꺾여요",
       b:`<p>80%에서 팩 전압이 상한인 <b>420 V</b>에 닿아요. 그 뒤엔 전압을 고정하고 전력을 낮춰요.</p>`,
       c:S=>{ const sc=Math.round(S.soc2), p=kwAt(sc,100), t=timeSpan(64,100,10,sc); return ctl(range("배터리 잔량","soc2",sc,10,100,1,sc+"%","10%","100%")+playBtn("run2","끝까지 채우기",40))+`<p>${sc<=80?`<b>정전류</b> 구간이라 ${Math.round(p)} kW로 쭉 채워요.`:`<b>정전압</b> 구간이라 420 V로 묶고 <b>${Math.round(p)} kW</b>로 줄었어요.`} (${Math.round(t)}분)</p>`; },
       r:`전압이 상한을 넘으면 전해액이 상하고 열이 커져 안전을 위해 전압을 묶어요.`,
       scene:S=>graphScene(Math.round(S.soc2),100,{showV:true})},
      {n:"마지막 20%",k:"직접 해보기",h:"같은 10%인데 시간이 몇 배예요",
       b:`<p>80%가 지나면 빈자리가 좁아져 전류가 빠르게 줄어요. 같은 10%(6.4 kWh)를 채우는 데 걸리는 시간을 견줘 봐요.</p>`,
       c:S=>{ const ts=SLICE.map(([a,b])=>timeSpan(64,100,a,b)); return ctl(picks("비교할 10% 구간","sl",SLICE.map(([a,b])=>`${a}~${b}%`),S.sl))+`<p>${SLICE[S.sl][0]}~${SLICE[S.sl][1]}%는 <b>${ts[S.sl].toFixed(1)}분</b> 걸려요. ${S.sl===0?"전력이 100 kW 그대로라 가장 빨라요.":S.sl===1?"전력이 꺾여 70~80%의 거의 2배가 걸려요.":"전력이 10~30 kW대라 <b>6배 가까이</b> 오래 걸려요."}</p>`; },
       scene:S=>{
         const ts=SLICE.map(([a,b])=>timeSpan(64,100,a,b));
         const B=chart(ts,{sp:155,w:88,d:76,unit:6.8,id:"sl",tone:i=>i===S.sl?"sun":i===2?"bad":"acc"});
         const L=B.map((b,i)=>above(b,`${SLICE[i][0]}~${SLICE[i][1]}% · ${ts[i].toFixed(1)}분`,{tone:i===S.sl?"sun":i===2?"bad":"mute"}));
         return {B,L,V:[[200,0,195],[-200,0,0]]};
       }},
      {n:"80% 계산",k:"직접 해보기",h:"80%까지는 나눗셈 한 번이에요",legend:"충전 효율 92%를 반영해 10→80% 구간을 계산했어요.",
       b:`<p>80%까지는 전력이 일정해 <b>채울 에너지 ÷ (전력 × 효율)</b>로 시간을 바로 구해요.</p>`,
       c:S=>{ const cap=CAPS[S.cap], kw=KWS[S.kw], need=cap*.7, t=timeSpan(cap,kw,10,80); return ctl(picks("배터리 크기","cap",CAPS.map(v=>v+" kWh"),S.cap)+picks("충전기 전력","kw",KWS.map(v=>v+" kW"),S.kw))+`<p>${need.toFixed(1)} kWh ÷ (${kw} × 0.92 kW) = <b>약 ${Math.round(t)}분</b>이에요.</p>`; },
       r:`실제로는 온도와 팩 전압에 따라 최대 전력 구간이 차마다 조금씩 달라요.`,
       scene:S=>{
         const cap=CAPS[S.cap], kw=KWS[S.kw], t=timeSpan(cap,kw,10,80);
         const ch=part("ev2Charger","ch",-220,0,{kind:"dc",text:kw+" kW",h:96+S.kw*16});
         const car=part("ev2Car","car",10,0,{lvl:.8,st:"ok"});
         const ck=part("clock","ck",230,0,{t:Math.min(.98,t/120),st:t>60?"bad":"ok"});
         return {B:[ch,car,ck],L:[above(ch,`${kw} kW 충전기`,{tone:"mute"}),under(car,`${cap} kWh · 70% 채움`,{tone:"sun"}),above(ck,`약 ${Math.round(t)}분`,{tone:"mute"})],W:[{...link(ch,car),flow:go2(1.8-S.kw*.45,"acc",3)},link(car,ck)]};
       }},
      {n:"끝나는 조건",k:"개념",h:"전류가 아주 작아지면 멈춰요",legend:EX,
       b:`<p>정전압 구간에서 전류는 0에 가까워질 뿐 딱 0이 되지 않아요. 그래서 전류가 처음의 <b>5~10%</b> 아래로 내려오면 100%로 보고 끝내요.</p><p>이때 각 칸의 잔량을 고르게 맞추는 <b>밸런싱</b>도 함께 해요.</p>`,
       r:`그래서 가끔 100%까지 완속 충전해 주면 칸마다 어긋난 잔량을 맞추는 데 도움이 돼요.`,
       scene:()=>{
         const ch=part("ev2Charger","ch",-210,0,{kind:"dc",text:"종료",st:"ok"});
         const bt=part("ev2Batt","bt",20,0,{lvl:1,text:"100%"});
         const sf=part("safe","bal",230,0,{icon:"check",m:"green"});
         return {B:[ch,bt,sf],L:[under(ch,"전류 10% 이하"),above(bt,"충전 완료!",{tone:"ok"}),under(sf,"칸 균형 맞춤")],W:[{...link(ch,bt),tone:"mute"},link(bt,sf)]};
       }},
      {n:"끊을 때",k:"직접 해보기",h:"고속도로 휴게소에선 몇 %까지?",legend:"64 kWh, 100 kW 충전기, 전비 18 kWh/100 km 기준이에요.",
       b:`<p>장거리 운전 중 10%에서 충전을 시작했어요. 몇 %에서 끊고 출발하는 게 <b>시간당 거리</b>가 가장 길까요?</p>`,
       c:S=>{ const st=STOPS[S.stop], t=timeSpan(64,100,10,st), km=Math.round((64*(st-10)/100)/0.18); return ctl(picks("어디까지 채울까요?","stop",STOPS.map(v=>v+"%"),S.stop))+`<p>${Math.round(t)}분 동안 <b>${km} km</b>어치를 채웠어요 (분당 <b>${(km/t).toFixed(1)} km</b>). ${st<=80?"정전류 구간만 써서 시간 효율이 가장 좋아요.":"80% 뒤를 기다려 분당 거리가 뚝 떨어졌어요."}</p>`; },
       scene:S=>{
         const st=STOPS[S.stop];
         const g=graphScene(st,100,{stopSoc:st,cap:64});
         const car=part("ev2Car","car",-230,60,{lvl:st/100,st:st>80?"busy":"ok"});
         const B=[car,...g.B.map(b=>({...b,x:b.x+90,y:b.y-20}))];
         const W=g.W.map(w=>({...w,p:w.p.map(p=>[p[0]+90,p[1]-20,p[2]])}));
         const L=[under(car,`목표 ${st}%`),...g.L.map(l=>({...l,x:l.x+90,y:l.y-20}))];
         return {B,W,L,V:[[-260,80,0],[250,-160,195]]};
       }}
    ]
  };
})();

/* ═════════ 2. ACDC: 집 콘센트에서 배터리까지 ═════════ */
const ACDC=(()=>{
  const VOLTS=[110,220], OBCS=[7,11], AC_CH=[3.3,7,11,22];
  // 완속/급속 비교 목록: [이름, kW, 효율, 종류]
  const MODES=[["휴대용 2.2 kW",2.2,.85,"outlet"],["집 완속 7 kW",7,.90,"ac"],["급속 50 kW",50,.92,"dc"],["초급속 150 kW",150,.92,"dc"]];
  const kwCurve=(soc,kw,isDc)=>!isDc||soc<=80?kw:kw*Math.exp(-0.115*(soc-80));
  const chTime=(cap,kw,eff,isDc,s0,s1)=>{
    let m=0;
    for(let s=s0;s<s1;s++){
      const p=kwCurve(s+.5,kw,isDc);
      m+=(cap*0.01)/(p*eff)*60;
    }
    return m;
  };
  const hm=m=>m>=120?`${Math.floor(m/60)}시간 ${Math.round(m%60)}분`:`${Math.round(m)}분`;
  const sine=seq(25,i=>.5+.42*Math.sin(i/24*Math.PI*4));
  const flat=seq(25,()=>.78);

  return {
    id:"acdc",title:"집 콘센트에서 배터리까지",sub:"교류 전기를 직류로 바꾸는 자리와 속도 차이를 살펴봐요.",legend:SIM,key:"교류 직류 AC DC OBC 온보드 충전기 완속 급속 효율",
    init:()=>({step:0,src:1,v:1,amp:16,eff:90,acch:2,obc:0,md:1,to:0}),
    goals:[["교류와 직류의 차이",0],["차 안의 온보드 충전기",1],["전압×전류와 변환 효율",3],["외부 급속 충전기 비교",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["집 콘센트","교류 (AC)",0],["배터리","직류 (DC)",1]];
      if(s===1){ const kw=S.src?7:2.2; return [["공급","교류 "+kw+" kW",0],["변환 자리","차 안 OBC",1]]; }
      if(s===2){ const kw=VOLTS[S.v]*S.amp/1000, t=chTime(64,kw,.9,false,10,80); return [["충전 전력",kw.toFixed(1)+" kW",1],["10→80%",hm(t),1]]; }
      if(s===3){ const wall=50/(S.eff/100); return [["배터리 저장","50 kWh",0],["벽에서 뽑은 양",wall.toFixed(1)+" kWh",1],["열 손실",(wall-50).toFixed(1)+" kWh",1]]; }
      if(s===4) return [["변환 자리","급속기 안",1],["차 안 OBC","건너뜀",0]];
      if(s===5){ const got=Math.min(AC_CH[S.acch],OBCS[S.obc]); return [["충전기",AC_CH[S.acch]+" kW",0],["실제 속도",got+" kW",1]]; }
      const [,kw,eff,kind]=MODES[S.md], end=S.to?100:80, t=chTime(64,kw,eff,kind==="dc",10,end);
      return [["충전 전력",kw+" kW",0],[`10→${end}%`,hm(t),1]];
    },
    steps:[
      {n:"교류와 직류",k:"개념",h:"콘센트는 흔들리고, 배터리는 한쪽",legend:EX,
       b:`<p>전기망에서 집 콘센트로 오는 전기는 방향이 계속 바뀌는 <b>교류(AC)</b>예요. 반면 배터리는 한 방향으로만 담기는 <b>직류(DC)</b>만 받아요.</p><p>그래서 전기차에 넣기 전에 꼭 교류를 직류로 바꿔야 해요.</p>`,
       r:`발전소에서 집까지 멀리 보내기엔 교류가 유리해요. 이 이야기는 전기망(power) 앱에서 더 자세히 다뤄요.`,
       scene:()=>{
         const out=part("ev2Charger","out",-260,0,{kind:"outlet"});
         const m1=part("monitor","m1",-90,0,{data:sine,st:"busy"});
         const m2=part("monitor","m2",100,0,{data:flat,st:"ok"});
         const bt=part("ev2Batt","bt",270,0,{lvl:.7,text:"DC"});
         return {B:[out,m1,m2,bt],L:[under(out,"집 콘센트"),above(m1,"교류 (AC)",{tone:"sun"}),above(m2,"직류 (DC)",{tone:"ok"}),under(bt,"배터리")],W:[link(out,m1),link(m2,bt)]};
       }},
      {n:"차 안 변환기",k:"직접 해보기",h:"완속 충전은 차 안에서 바꿔요",legend:EX,
       b:`<p>집이나 아파트 완속 충전기는 교류를 그대로 보내요. 차 안에 들어 있는 <b>온보드 충전기(OBC)</b>가 이를 직류로 바꿔 배터리에 넣어요.</p>`,
       c:S=>ctl(picks("꽂은 곳","src",["220 V 콘센트 (2.2 kW)","완속 충전기 (7 kW)"],S.src))+`<p>교류가 차 안의 <b>OBC</b>를 지나면 직류로 바뀌어요. ${S.src?"7 kW 완속기는 하룻밤이면 넉넉히 채워요.":"일반 콘센트는 전류가 작아 아주 천천히 채워요."}</p>`,
       scene:S=>{
         const ch=part("ev2Charger","ch",-260,0,{kind:S.src?"ac":"outlet",text:S.src?"7 kW":null});
         const pad=part("pad","carBox",120,0,{w:360,d:165,h:10,text:"전기차 안"});
         const obc=part("chip","obc",0,0,{z:10,m:"sun",text:"OBC",fs:18});
         const bt=part("ev2Batt","bt",220,0,{z:10,lvl:S.src?.7:.35,text:"DC"});
         return {B:[pad,ch,obc,bt],L:[under(ch,S.src?"완속 충전기":"집 콘센트"),above(obc,"교류 → 직류",{tone:"sun"}),under(bt,"배터리 팩")],W:[{...link(ch,obc),flow:go2(S.src?1.1:2.2,"sun",2)},{...link(obc,bt),flow:go2(S.src?1.1:2.2,"acc",2)}]};
       }},
      {n:"전압 × 전류",k:"직접 해보기",h:"교류 충전 속도를 계산해 봐요",legend:"64 kWh 배터리, 완속 효율 90% 기준 10→80% 계산이에요.",
       b:`<p>교류 단상 전력은 <b>전압(V) × 전류(A)</b>예요. 값을 바꿔 10→80% 시간을 확인해요.</p>`,
       c:S=>{ const v=VOLTS[S.v], kw=v*S.amp/1000, t=chTime(64,kw,.9,false,10,80); return ctl(picks("가정 전압","v",VOLTS.map(x=>x+" V"),S.v)+range("충전 전류","amp",S.amp,10,32,2,S.amp+" A","10 A","32 A"))+`<p>${v} V × ${S.amp} A = <b>${kw.toFixed(2)} kW</b>, 44.8 kWh는 <b>${hm(t)}</b>예요.</p>`; },
       r:`한국 가정은 220 V라 110 V 지역보다 같은 전류로 두 배 빠르게 충전해요.`,
       scene:S=>{
         const kw=VOLTS[S.v]*S.amp/1000, t=chTime(64,kw,.9,false,10,80);
         const ch=part("ev2Charger","ch",-230,0,{kind:"ac",text:kw.toFixed(1)+"kW"});
         const car=part("ev2Car","car",0,0,{lvl:.8,st:"ok"});
         const bar=part("bar","pw",220,0,{h:Math.max(12,kw*24),m:"acc",grow:1});
         return {B:[ch,car,bar],L:[under(ch,`${VOLTS[S.v]} V · ${S.amp} A`),above(car,hm(t),{tone:"sun"}),above(bar,`${kw.toFixed(1)} kW`,{tone:"ok"})],W:[{...link(ch,car),flow:go2(Math.max(.7,3-kw*.3),"sun",2)}],V:[[220,0,190]]};
       }},
      {n:"변환 손실",k:"직접 해보기",h:"바꾸는 길에 열이 빠져나가요",legend:"배터리에 50 kWh를 담는 기준이에요.",
       b:`<p>교류를 직류로 바꿀 때 일부는 <b>열</b>로 빠지고, 충전 중 차의 컴퓨터도 전기를 써요.</p>`,
       c:S=>{ const wall=50/(S.eff/100), loss=wall-50; return ctl(range("충전 효율","eff",S.eff,80,96,1,S.eff+"%","낮음 (2 kW)","높음 (급속)"))+`<p>50 kWh를 채우려면 벽에서 <b>${wall.toFixed(1)} kWh</b>를 뽑고, <b>${loss.toFixed(1)} kWh</b>가 손실돼요.</p>`; },
       r:`충전 시간이 너무 길면 제어 장치가 오래 켜져 있어 2 kW 콘센트 효율이 더 낮아져요.`,
       scene:S=>{
         const wall=50/(S.eff/100), loss=wall-50;
         const ch=part("ev2Charger","ch",-250,0,{kind:"ac",text:wall.toFixed(1)});
         const obc=part("chip","obc",-50,0,{m:"sun",text:S.eff+"%",fs:17});
         const okB=part("bar","okB",180,-75,{h:150,m:"green",grow:1});
         const badB=part("bar","bdB",180,95,{h:Math.max(10,loss*11),m:"bad",grow:1});
         return {B:[ch,obc,okB,badB],L:[under(ch,`공급 ${wall.toFixed(1)} kWh`),above(obc,"변환기"),above(okB,"저장 50 kWh",{tone:"ok"}),under(badB,`열 손실 ${loss.toFixed(1)} kWh`,{tone:"bad"})],W:[{...link(ch,obc),flow:go2(1.2,"sun",2)},{...link(obc,okB,{at:60}),flow:go2(1.2,"green",2)},{...link(obc,badB,{at:60}),flow:go2(2,"bad",1)}],V:[[180,-75,180]]};
       }},
      {n:"외부 급속기",k:"개념",h:"큰 변환기를 차 밖에 뒀어요",legend:EX,
       b:`<p>100 kW 넘는 큰 변환기를 모든 차에 싣기엔 너무 무겁고 뜨거워요. 그래서 <b>직류 급속 충전기</b>는 큰 변환기를 바깥 기둥 안에 둬요.</p><p>급속기는 직류를 바로 만들어 보내므로, 차 안의 OBC를 건너뛰고 배터리에 곧장 꽂혀요.</p>`,
       scene:()=>{
         const dc=part("ev2Charger","dc",-240,0,{kind:"dc",w:80,d:66,h:136,text:"DC 150kW",fs:11});
         const pad=part("pad","carBox",120,0,{w:360,d:190,h:10,text:"전기차 안"});
         const obc=part("chip","obc",10,-58,{z:10,st:"off",text:"OBC",fs:16});
         const bt=part("ev2Batt","bt",210,18,{z:10,lvl:.8,text:"직통"});
         return {B:[pad,dc,obc,bt],L:[under(dc,"큰 변환기 내장"),above(obc,"건너뜀",{tone:"mute"}),above(bt,"배터리로 바로",{tone:"ok"})],W:[{p:[[-192,18,12],[152,18,12]],tone:"acc thick",arrow:1,flow:go2(.9,"acc",4)}]};
       }},
      {n:"OBC 상한",k:"직접 해보기",h:"완속은 차의 변환기가 상한이에요",legend:EX,
       b:`<p>완속 충전기가 아무리 커도, 차 안 <b>OBC가 바꿀 수 있는 한도</b>를 넘길 수 없어요. 둘 중 작은 값으로 충전돼요.</p>`,
       c:S=>{ const chKw=AC_CH[S.acch], obcKw=OBCS[S.obc], got=Math.min(chKw,obcKw); return ctl(picks("완속 충전기","acch",AC_CH.map(v=>v+" kW"),S.acch)+GAP+picks("차 안 OBC 용량","obc",OBCS.map(v=>v+" kW"),S.obc))+`<p>실제 충전 속도는 <b>${got} kW</b>예요. ${chKw>obcKw?`충전기가 ${chKw} kW여도 차의 OBC가 ${obcKw} kW에서 막아요.`:"충전기 출력을 모두 받아 쓰고 있어요."}</p>`; },
       scene:S=>{
         const chKw=AC_CH[S.acch], obcKw=OBCS[S.obc], got=Math.min(chKw,obcKw), cap=chKw>obcKw;
         const ch=part("ev2Charger","ch",-240,0,{kind:"ac",text:chKw+" kW"});
         const obc=part("chip","obc",-20,0,{m:cap?"bad":"sun",text:obcKw+" kW",fs:16});
         const bar=part("bar","got",210,0,{h:Math.max(16,got*12),m:"acc",grow:1});
         return {B:[ch,obc,bar],L:[under(ch,`충전기 ${chKw} kW`),under(obc,cap?"여기가 병목":"여유 있음",{tone:cap?"bad":"ok"}),above(bar,`실제 ${got} kW`,{tone:"sun"})],W:[{...link(ch,obc),flow:go2(1.2,"sun",2)},{...link(obc,bar),flow:go2(1.8-got*.06,"acc",2)}],V:[[210,0,175]]};
       }},
      {n:"완속 vs 급속",k:"직접 해보기",h:"같은 64 kWh, 얼마나 차이날까요",legend:"효율과 80% 이후 느려짐을 반영한 64 kWh 계산이에요.",
       b:`<p>네 가지 충전기로 10%에서 목표 잔량까지 채워 봐요. 급속은 80%까지 압도적으로 빠르지만, 80% 뒤엔 속도가 내려가요.</p>`,
       c:S=>{ const [nm,kw,eff,kind]=MODES[S.md], end=S.to?100:80, t=chTime(64,kw,eff,kind==="dc",10,end); return ctl(picks("충전기 고르기","md",MODES.map(m=>m[0]),S.md)+GAP+picks("목표 잔량","to",["80%까지","100%까지"],S.to))+`<p><b>${nm}</b>로 10→${end}%는 <b>${hm(t)}</b>예요. ${kind==="dc"?(S.to?"80→100% 구간이 더해져 시간이 두 배 넘게 늘었어요.":"잠깐 쉬는 동안 넉넉히 채울 수 있어요."):"집에 세워 두고 자는 동안 쓰기 좋아요."}</p>`; },
       scene:S=>{
         const [,kw,eff,kind]=MODES[S.md], end=S.to?100:80;
         const ts=MODES.map(([,k,e,kd])=>chTime(64,k,e,kd==="dc",10,end));
         // 막대는 로그 비례로 한눈에 비교
         const ch=part("ev2Charger","ch",-245,10,{kind,text:kw+" kW",h:kind==="dc"?120:98});
         const B=chart(ts.map(v=>Math.log10(v+5)*62),{x:-75,y:10,sp:105,w:66,d:64,unit:1,id:"md",tone:i=>i===S.md?"sun":i>=2?"acc":"navy"});
         const L=[under(ch,MODES[S.md][0]),...B.map((b,i)=>(i%2?under:above)(b,`${MODES[i][1]} kW · ${hm(ts[i])}`,{tone:i===S.md?"sun":"mute"}))];
         return {B:[ch,...B],L,V:[[250,10,210],[-260,10,0]]};
       }}
    ]
  };
})();

/* ═════════ 3. SPEEDLIMIT: 빨리 채우는 데도 한계가 있어요 ═════════ */
const SPEEDLIMIT=(()=>{
  const CAPS=[50,75,100], EFF=0.92;
  // 온도(°C)에 따른 75 kWh 팩의 허용 최대 전력(kW)
  const tempKw=T=>T<0?35+(T+10)*2.5:T<20?60+(T/20)*90:T<=35?150:Math.max(80,150-(T-35)*6);
  const t1080=(cap,kw)=>cap*.7/(kw*EFF)*60;
  // 7단계 비교용 두 차의 충전 곡선 (75 kWh): A 초반 급발진형(230kW->급감), B 꾸준한 평탄형(150kW 유지)
  const carA=s=>s<40?230:s<70?230-(s-40)*4.2:Math.max(25,104-(s-70)*2.8);
  const carB=s=>s<75?150:Math.max(30,150-(s-75)*4.6);
  const spanFn=(fn,cap,s0,s1)=>{ let m=0; for(let s=s0;s<s1;s++) m+=(cap*0.01)/(fn(s+.5)*EFF)*60; return m; };
  const CH_KWS=[50,100,200,350], CAR_KWS=[70,150,240], TARGETS=[15,20,30];

  return {
    id:"speedlimit",title:"빨리 채우는 데도 한계가 있어요",sub:"이온이 들어가는 속도, 온도, 차의 한도를 함께 살펴봐요.",legend:SIM,key:"C-레이트 리튬 석출 온도 800V 급속 충전 곡선 한계",
    init:()=>({step:0,cap:1,kw:150,cr:1.5,temp:25,volt:0,tmin:0,chk:3,cark:1,soc:55}),
    enter:S=>{ if(S.step===6) S.soc=55; },
    acts:{
      sim:S=>{ if(S.soc>=95) S.soc=10; S.soc=Math.min(95,S.soc+1.5); if(S.soc>=95) return false; }
    },
    goals:[["C-레이트로 속도 재기",0],["너무 빠를 때 생기는 석출",2],["온도와 15분 충전 조건",4],["충전 곡선 면적 읽기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const cap=CAPS[S.cap], c=S.kw/cap; return [["C-레이트",c.toFixed(2)+" C",1],["10→80%",Math.round(t1080(cap,S.kw))+"분",1]]; }
      if(s===1) return [["음극 재료","흑연 층",0],["병목","이온 들어가는 문",1]];
      if(s===2) return [["충전 속도",S.cr.toFixed(1)+" C",0],["표면 상태",S.cr>2?"석출 위험":"안전 진입",1]];
      if(s===3){ const kw=tempKw(S.temp); return [["배터리 온도",S.temp+"°C",0],["허용 전력",Math.round(kw)+" kW",1],["10→80%",Math.round(t1080(75,kw))+"분",1]]; }
      if(s===4){ const mins=TARGETS[S.tmin], kw=75*.7/(mins/60)/EFF, V=S.volt?800:400, A=kw*1000/V; return [["필요 전력",Math.round(kw)+" kW",1],["케이블 전류",Math.round(A)+" A",1]]; }
      if(s===5){ const got=Math.min(CH_KWS[S.chk],CAR_KWS[S.cark]); return [["충전기",CH_KWS[S.chk]+" kW",0],["실제 충전",got+" kW",1]]; }
      const sc=Math.round(S.soc);
      return [["A차 (최대 230)",Math.round(carA(sc))+" kW · "+Math.round(spanFn(carA,75,10,sc))+"분",0],["B차 (최대 150)",Math.round(carB(sc))+" kW · "+Math.round(spanFn(carB,75,10,sc))+"분",1]];
    },
    steps:[
      {n:"C-레이트",k:"직접 해보기",h:"배터리 크기 대비 얼마나 빠른가요",legend:"효율 92%, 10→80% 정전류 기준 계산이에요.",
       b:`<p>배터리 크기 대비 충전 속도를 <b>C-레이트</b>(전력 ÷ 용량)로 나타내요.</p>`,
       c:S=>{ const cap=CAPS[S.cap], c=S.kw/cap; return ctl(picks("배터리 용량","cap",CAPS.map(v=>v+" kWh"),S.cap)+range("충전 전력","kw",S.kw,50,250,25,S.kw+" kW","50 kW","250 kW"))+`<p>속도는 <b>${c.toFixed(2)} C</b>예요. ${c>2.5?"배터리 부담이 큰 초급속이에요.":c>1.5?"빠른 급속 구간이에요.":"여유롭게 채워요."}</p>`; },
       r:`1 C는 이상적으로 1시간에 0→100%를 채우는 속도, 2 C는 그 두 배예요.`,
       scene:S=>{
         const cap=CAPS[S.cap], c=S.kw/cap;
         const ch=part("ev2Charger","ch",-230,0,{kind:"dc",text:S.kw+" kW"});
         const bt=part("ev2Batt","bt",-10,0,{w:76+S.cap*22,h:76+S.cap*16,lvl:.7,text:cap+"kWh",fs:14,hot:c>2.5});
         const bar=part("bar","cr",220,0,{h:Math.max(14,c*42),m:c>2.5?"bad":c>1.5?"sun":"acc",grow:1});
         return {B:[ch,bt,bar],L:[under(ch,`${S.kw} kW`),under(bt,`${cap} kWh 팩`),above(bar,`${c.toFixed(2)} C`,{tone:c>2.5?"bad":"sun"})],W:[{...link(ch,bt),flow:go2(Math.max(.6,2.2-c*.4),c>2.5?"bad":"acc",3)}],V:[[220,0,220]]};
       }},
      {n:"좁은 문",k:"개념",h:"이온이 층 사이로 줄 서서 들어가요",legend:EX,
       b:`<p>충전할 때 리튬 이온은 음극(흑연)의 얇은 <b>층 사이</b>로 차곡차곡 끼어 들어가야 해요.</p><p>극장 출입구가 좁으면 사람들이 한꺼번에 못 들어가듯, 이온도 들어가는 속도에 한계가 있어요.</p>`,
       scene:()=>{
         const ch=part("ev2Charger","ch",-250,0,{kind:"dc",text:"전류"});
         const layers=seq(3,i=>({id:"ly"+i,x:70,y:-55,z:i*54,w:170,d:110,h:32,tone:"dark",face:i===1?"흑연 층":"",fs:15}));
         const ions=seq(5,i=>part("pack","io"+i,-95+i*32,-16+(i%2)*32,{z:32+(i%2)*54,w:24,d:24,h:20,m:"acc"}));
         return {B:[ch,...layers,...ions],L:[under(ch,"밀어 넣는 전류"),above(layers[2],"이온이 들어갈 빈 층",{tone:"sun"}),{id:"q",x:-35,y:50,z:0,dy:30,text:"줄 서는 리튬 이온",tone:"mute"}],W:[{...link(ch,layers[1]),flow:go2(1.4,"acc",3)}]};
       }},
      {n:"표면 석출",k:"직접 해보기",h:"너무 세게 밀면 겉에 쌓여요",legend:EX,
       b:`<p>이온이 들어갈 틈보다 더 빨리 밀어 넣으면, 못 들어간 리튬이 음극 겉면에 <b>금속으로 쌓여요</b>(리튬 석출).</p>`,
       c:S=>{ const bad=S.cr>2; return ctl(range("충전 속도","cr",S.cr,.5,3.5,.5,S.cr.toFixed(1)+" C","0.5 C","3.5 C"))+`<p>${bad?"문 앞에 이온이 밀려 <b>표면에 금속 리튬이 쌓이기 시작해요.</b> 쓸 수 있는 용량이 줄고 안전도 떨어져요.":"이온이 층 사이로 무리 없이 들어가고 있어요."}</p>`; },
       r:`그래서 배터리의 관리 장치(BMS)는 석출이 일어나지 않는 선에서 충전 전류를 계속 조절해요.`,
       scene:S=>{
         const bad=S.cr>2, extra=bad?Math.round((S.cr-2)*4):0;
         const ch=part("ev2Charger","ch",-240,0,{kind:"dc",text:S.cr.toFixed(1)+" C",st:bad?"bad":"ok"});
         const bt=part("ev2Batt","bt",120,0,{lvl:.65,hot:bad,st:bad?"bad":"ok",text:bad?"위험":"안전"});
         const pile=seq(extra,i=>part("pack","pl"+i,25,-36+i*15,{z:10+(i%3)*22,w:22,d:20,h:18,m:"bad"}));
         return {B:[ch,...pile,bt],L:[under(ch,`속도 ${S.cr.toFixed(1)} C`),above(bt,bad?"겉면에 리튬 석출!":"층 안으로 매끄럽게",{tone:bad?"bad":"ok"})],W:[{...link(ch,bt),flow:go2(Math.max(.5,2.2-S.cr*.45),bad?"bad":"acc",bad?4:2)}]};
       }},
      {n:"온도 한계",k:"직접 해보기",h:"차가우면 이온이 느려져요",legend:"75 kWh 팩의 온도별 허용 전력과 10→80% 시간 예시예요.",
       b:`<p>꿀이 추우면 뻑뻑해지듯, 배터리가 차가우면 전해질 속 이온이 느려져요. 석출을 막으려고 차가 <b>전력을 크게 줄여요.</b></p>`,
       c:S=>{ const kw=tempKw(S.temp), t=t1080(75,kw); return ctl(range("배터리 온도","temp",S.temp,-10,45,5,S.temp+"°C","-10°C","45°C"))+`<p>허용 전력은 <b>${Math.round(kw)} kW</b>, 10→80%는 약 <b>${Math.round(t)}분</b>이에요. ${S.temp<10?"너무 차가워 속도를 확 낮췄어요.":S.temp>35?"너무 뜨거워 식히려고 속도를 줄였어요.":"이온이 가장 잘 움직이는 알맞은 온도예요."}</p>`; },
       r:`겨울에 급속 충전소로 길 안내를 찍으면, 도착 전에 배터리를 미리 데워 주는 차도 많아요.`,
       scene:S=>{
         const kw=tempKw(S.temp), cold=S.temp<10, hot=S.temp>35;
         const bt=part("ev2Batt","bt",-200,0,{lvl:.7,cold,hot,text:S.temp+"°C"});
         const bKw=part("bar","kw",20,0,{h:Math.max(14,kw*1.1),m:cold?"teal":hot?"bad":"green",grow:1});
         const bTm=part("bar","tm",210,0,{h:Math.min(180,t1080(75,kw)*1.6),m:cold||hot?"bad":"sun",grow:1});
         return {B:[bt,bKw,bTm],L:[under(bt,cold?"차가움":hot?"뜨거움":"알맞음",{tone:cold||hot?"bad":"ok"}),above(bKw,`허용 ${Math.round(kw)} kW`,{tone:"ok"}),under(bTm,`약 ${Math.round(t1080(75,kw))}분`)],V:[[210,0,200]]};
       }},
      {n:"15분 조건",k:"직접 해보기",h:"15분 충전에 필요한 전압과 전류",legend:"75 kWh(10→80%, 52.5 kWh), 효율 92% 기준이에요.",
       b:`<p>75 kWh 배터리를 15분 만에 10→80% 채우려면 평균 <b>228 kW</b>가 필요해요. 전압을 2배로 올리면 전류와 케이블 열이 확 줄어요.</p>`,
       c:S=>{ const mins=TARGETS[S.tmin], kw=75*.7/(mins/60)/EFF, V=S.volt?800:400, A=kw*1000/V, heatR=Math.pow(A/285,2); return ctl(picks("목표 시간","tmin",TARGETS.map(m=>m+"분"),S.tmin)+GAP+picks("배터리 전압","volt",["400 V","800 V"],S.volt))+`<p>평균 <b>${Math.round(kw)} kW</b>, 전류 <b>${Math.round(A)} A</b>가 흘러요. ${S.volt?"800 V라 전류가 절반, 케이블 열은 4분의 1로 줄어요.":"전류가 커서 케이블이 굵고 냉각 장치가 필요해요."}</p>`; },
       scene:S=>{
         const mins=TARGETS[S.tmin], kw=75*.7/(mins/60)/EFF, V=S.volt?800:400, A=kw*1000/V;
         const ch=part("ev2Charger","ch",-240,0,{kind:"dc",text:Math.round(kw)+"kW",fs:11});
         const car=part("ev2Car","car",-10,0,{lvl:.8,m:S.volt?"acc":"navy",text:V+"V"});
         const bA=part("bar","amp",220,0,{h:Math.min(185,A*.3),m:A>400?"bad":"sun",grow:1});
         return {B:[ch,car,bA],L:[under(ch,`${mins}분 목표`),above(car,`${V} V 팩`,{tone:S.volt?"ok":"sun"}),above(bA,`전류 ${Math.round(A)} A`,{tone:A>400?"bad":"sun"})],W:[{...link(ch,car),tone:A>400?"bad thick":"acc thick",flow:go2(.9,A>400?"bad":"acc",3)}],V:[[220,0,205]]};
       }},
      {n:"차가 정해요",k:"직접 해보기",h:"충전기가 커도 차가 받는 만큼만",legend:"75 kWh, 10→80%, 효율 92% 기준이에요.",
       b:`<p>350 kW 초급속기에 꽂아도 차가 70 kW까지만 받을 수 있으면 70 kW로 채워져요. <b>둘 중 작은 값</b>이 속도를 정해요.</p>`,
       c:S=>{ const ch=CH_KWS[S.chk], cr=CAR_KWS[S.cark], got=Math.min(ch,cr); return ctl(picks("충전기 최대","chk",CH_KWS.map(v=>v+" kW"),S.chk)+GAP+picks("차가 받는 한도","cark",CAR_KWS.map(v=>v+" kW"),S.cark))+`<p>실제 충전은 <b>${got} kW</b>, 10→80%는 약 <b>${Math.round(t1080(75,got))}분</b>이에요. ${ch>cr?`충전기 여유분 ${ch-cr} kW는 쓰지 못하고 남아요.`:"차의 최대 성능을 잘 끌어 쓰고 있어요."}</p>`; },
       scene:S=>{
         const ch=CH_KWS[S.chk], cr=CAR_KWS[S.cark], got=Math.min(ch,cr);
         const c1=part("ev2Charger","ch",-230,0,{kind:"dc",text:ch+" kW"});
         const c2=part("ev2Car","car",0,0,{lvl:.75,text:cr+"kW"});
         const b1=part("bar","b1",175,-45,{h:ch*.48,m:"steel",grow:1});
         const b2=part("bar","b2",255,45,{h:got*.48,m:"acc",grow:1});
         return {B:[c1,c2,b1,b2],L:[under(c1,`충전기 ${ch} kW`),under(c2,`차 한도 ${cr} kW`),above(b1,`충전기 ${ch}`,{tone:"mute"}),above(b2,`실제 ${got} kW`,{tone:"sun"})],W:[{...link(c1,c2),flow:go2(Math.max(.6,2-got/180),"acc",3)}],V:[[255,45,190]]};
       }},
      {n:"곡선 읽기",k:"직접 해보기",h:"최대 숫자보다 평균이 중요해요",legend:"75 kWh 배터리, 10→80% 실제 충전 곡선 비교 예시예요.",
       b:`<p>A차는 <b>230 kW</b>로 시작해 빨리 꺾이고, B차는 <b>150 kW</b>를 오래 지켜요. 누가 빠를까요?</p>`,
       c:S=>{ const sc=Math.round(S.soc), tA=spanFn(carA,75,10,80), tB=spanFn(carB,75,10,80); return ctl(range("잔량 따라가기","soc",sc,10,95,1,sc+"%","10%","95%")+playBtn("sim","곡선 움직이기",40))+`<p>10→80%는 A차 <b>${tA.toFixed(1)}분</b>, B차 <b>${tB.toFixed(1)}분</b>. 끝까지 버티는 힘 덕분에 거의 같아요.</p>`; },
       r:`시간은 최고 숫자가 아니라 곡선 아래 평균 전력이 결정해요.`,
       scene:S=>{
         const sc=Math.round(S.soc);
         const at=(s,z)=>{ const x=280*((s-10)/85-.5); return [x,-x,z]; };
         const W=[
           {p:[at(10,0),at(95,0)],tone:"mute",arrow:1},
           {p:seq(60,i=>{ const s=10+85*i/59; return at(s,carA(s)*.72); }),tone:"sun thick"},
           {p:seq(60,i=>{ const s=10+85*i/59; return at(s,carB(s)*.72); }),tone:"acc thick"},
           {p:[at(80,0),at(80,185)],tone:"mute"}
         ];
         const [xa,ya,za]=at(sc,carA(sc)*.72), [xb,yb,zb]=at(sc,carB(sc)*.72);
         const B=[
           {id:"dA",x:xa-9,y:ya-9,z:za-9,w:18,d:18,h:18,tone:"sun",...WHEEL},
           {id:"dB",x:xb-9,y:yb-9,z:zb-9,w:18,d:18,h:18,tone:"acc",...WHEEL}
         ];
         const L=[
           {id:"la",x:xa,y:ya,z:za,dy:za>=zb?-26:26,text:`A차 ${Math.round(carA(sc))} kW`,tone:"sun"},
           {id:"lb",x:xb,y:yb,z:zb,dy:zb>za?-26:26,text:`B차 ${Math.round(carB(sc))} kW`,tone:"ok"},
           {id:"l80",x:at(80,0)[0],y:at(80,0)[1],z:185,dy:-24,text:"80%",tone:"mute"}
         ];
         return {B,W,L,V:[at(95,215),at(10,-25)]};
       }}
    ]
  };
})();

/* ═════════ 4. SMARTCH: 언제 어떻게 충전할까 ═════════ */
const SMARTCH=(()=>{
  // 가상의 시간대별 전기 요금표(원/kWh): 심야 100, 보통 180, 낮 피크 280
  const rate=h=>h>=23||h<7?100:h>=11&&h<17?280:180;
  const band=h=>h>=23||h<7?"심야":h>=11&&h<17?"낮 피크":"보통";
  const EFF=0.90;
  // 40 kWh 저장(벽에서 44.4 kWh)을 7 kW로 충전할 때 시작 시각별 요금 계산
  const nightCost=start=>{
    let rem=40/EFF, cost=0, h=start, hrs=[];
    while(rem>1e-6){
      const take=Math.min(7,rem);
      cost+=take*rate(h%24);
      hrs.push(h%24);
      rem-=take;
      h++;
    }
    return {cost:Math.round(cost),hrs};
  };
  const LIMITS=[70,80,90,100], WEAR=[0.7,1.0,1.6,2.5];
  const PSTART=[19,23,13]; // 하루 계획 시작 시각

  return {
    id:"smartch",title:"언제 어떻게 충전할까",sub:"요금, 집 전기 용량, 배터리 수명을 맞춰 충전 계획을 짜요.",legend:EX,key:"심야 요금 예약 충전 부하 제어 V2H V2G 80% 한도 스마트 충전",
    init:()=>({step:0,st:23,dep:7,sched:1,home:4,loadctl:1,v2x:1,lim:1,pSt:1,pLim:0,pCtl:1}),
    goals:[["시간대별 전기 요금",0],["밤에 충전해 아끼기",1],["집 전기 용량과 V2H",3],["하루 충전 계획 짜기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["심야","100원/kWh",1],["낮 피크","280원/kWh",0]];
      if(s===1){ const a=nightCost(S.st); return [["시작 시각",S.st+"시",0],["충전 요금",num(a.cost)+"원",1]]; }
      if(s===2){ const start=S.sched?(S.dep+18)%24:18, a=nightCost(start); return [["충전 시작",start+"시",0],["예상 요금",num(a.cost)+"원",1]]; }
      if(s===3){ const evKw=S.loadctl?Math.max(1,10-S.home):7, tot=S.home+evKw; return [["집 전체",tot+" kW / 10 kW",tot>10?1:0],["차단기",tot>10?"내려감!":"안전",1]]; }
      if(s===4) return [["전력 방향",["전기망 → 차","차 → 집","차 → 전기망"][S.v2x],1],["64 kWh 기준","집 약 5일치",0]];
      if(s===5){ const lm=LIMITS[S.lim]; return [["충전 한도",lm+"%",0],["출퇴근 뒤 여유",(lm-14)+"%",1],["수명 부담",WEAR[S.lim]+"배",1]]; }
      const st=PSTART[S.pSt], need=S.pLim?50:35, hrs=Math.ceil(need/EFF/7), cost=Math.round((need/EFF)*rate(st));
      const trip=st===19&&!S.pCtl;
      return [["예상 요금",num(cost)+"원",1],["차단기",trip?"위험":"안전",trip?1:0],["수명 부담",S.pLim?"높음":"낮음",S.pLim?1:0]];
    },
    steps:[
      {n:"시간대 요금",k:"개념",h:"전기값은 시간마다 달라요",legend:"설명을 위한 가상의 시간대별 요금표예요.",
       b:`<p>조조 영화가 저녁보다 싸듯, 전기 요금도 <b>시간대마다</b> 달라요. 공장·에어컨이 몰리는 낮은 비싸고, 모두가 잠든 <b>심야</b>는 싸요.</p><p>전기 수요와 공급이 시간마다 바뀌기 때문이에요(전기망 앱과 이어져요).</p>`,
       scene:()=>{
         const vals=seq(24,rate);
         const B=chart(vals,{sp:25,w:19,d:58,unit:.55,id:"rt",lag:10,tone:h=>rate(h)===100?"green":rate(h)===280?"bad":"acc"});
         return {B,L:[above(B[3],"심야 100원",{tone:"ok"}),above(B[14],"낮 피크 280원",{tone:"bad"}),under(B[20],"보통 180원")]};
       }},
      {n:"밤에 채우기",k:"직접 해보기",h:"시작 시각만 바꿔도 요금이 확 줄어요",legend:"40 kWh 저장(효율 90%, 7 kW 완속, 약 6.3시간), 가상 요금표예요.",
       b:`<p>배터리에 40 kWh를 채워요. 충전 <b>시작 시각</b>을 옮기며 심야 요금과 낮 피크 요금이 얼마나 차이 나는지 봐요.</p>`,
       c:S=>{ const a=nightCost(S.st), best=nightCost(23).cost; return ctl(range("충전 시작 시각","st",S.st,0,23,1,S.st+"시","0시","23시"))+`<p>이번 충전은 <b>${num(a.cost)}원</b>이에요. ${a.cost<=best+200?"심야 구간을 꽉 채워 가장 저렴해요!":`밤 23시에 시작하면 <b>${num(a.cost-best)}원</b>을 아낄 수 있어요.`}</p>`; },
       r:`한 달에 다섯 번만 충전해도 낮 피크와 심야의 차이는 몇만 원씩 벌어져요.`,
       scene:S=>{
         const a=nightCost(S.st), set=new Set(a.hrs), vals=seq(24,rate);
         const B=chart(vals,{sp:25,w:19,d:58,unit:.55,id:"nc",lag:8,tone:h=>set.has(h)?"sun":rate(h)===100?"green":rate(h)===280?"bad":"navy"});
         return {B,L:[above(B[S.st],`${S.st}시 시작 · ${num(a.cost)}원`,{tone:"sun"})]};
       }},
      {n:"출발 맞추기",k:"직접 해보기",h:"아침 출발에 맞춰 예약해요",legend:"저녁 18시에 차를 꽂고 6시간 충전하는 가상 요금표 예시예요.",
       b:`<p>퇴근해 18시에 꽂았지만, 충전은 <b>아침 출발 시각</b>에 맞춰 끝나게 예약할 수 있어요. 싼 심야 전기를 쓰고, 배터리도 따뜻할 때 출발해요.</p>`,
       c:S=>{ const start=S.sched?(S.dep+18)%24:18, a=nightCost(start); return ctl(picks("충전 방식","sched",["꽂자마자 바로","출발 시각에 맞춤"],S.sched)+GAP+range("아침 출발 시각","dep",S.dep,6,9,1,S.dep+"시","6시","9시"))+`<p>${S.sched?`${start}시에 저절로 시작해 ${S.dep}시에 딱 끝나요. 요금도 <b>${num(a.cost)}원</b>으로 줄었어요.`:`18시부터 바로 채워 보통 요금이 섞여요(<b>${num(a.cost)}원</b>). 밤새 가득 찬 채로 서 있게 돼요.`}</p>`; },
       scene:S=>{
         const ch=part("ev2Charger","ch",-230,0,{kind:"ac",text:S.sched?"예약":"바로",st:"ok"});
         const ck=part("clock","ck",-10,0,{t:(S.dep%12)/12,st:"ok"});
         const car=part("ev2Car","car",210,0,{lvl:.85,st:"ok"});
         return {B:[ch,ck,car],L:[under(ch,S.sched?`${(S.dep+18)%24}시 자동 시작`:"18시 바로 시작"),above(ck,`출발 ${S.dep}시`,{tone:"sun"}),under(car,"준비 완료")],W:[{...link(ch,ck),flow:go2(1.4,S.sched?"green":"sun",2)},{...link(ck,car),flow:go2(1.4,"acc",2)}]};
       }},
      {n:"전기 나누기",k:"직접 해보기",h:"집 차단기가 내려가지 않게 나눠요",legend:"가정 총 계약 용량 10 kW, 완속 충전기 기본 7 kW 예시예요.",
       b:`<p>집 한도가 10 kW일 때 가전과 7 kW 충전기를 함께 켜면 넘쳐요. <b>부하 제어</b>는 남은 여유만 써요.</p>`,
       c:S=>{ const evKw=S.loadctl?Math.max(1,10-S.home):7, tot=S.home+evKw, trip=tot>10; return ctl(range("집 가전 사용량","home",S.home,1,8,1,S.home+" kW","1 kW","8 kW")+picks("충전기 설정","loadctl",["7 kW 고정","남은 용량 맞춤"],S.loadctl))+`<p>${trip?`합계 <b>${tot} kW</b>로 넘어 <b>차단기가 내려갔어요!</b>`:`가전 ${S.home} + 충전 <b>${evKw} kW</b> = ${tot} kW, 안전해요.`}</p>`; },
       r:`아파트 주차장 여러 대가 함께 충전할 때도 같은 방식으로 나눠 써요.`,
       scene:S=>{
         const evKw=S.loadctl?Math.max(1,10-S.home):7, trip=S.home+evKw>10;
         const br=part("breaker","br",-250,0,{open:trip?1:0});
         const hmB=part("tower","hm",30,-115,{w:84,d:76,h:96,st:trip?"off":"ok"});
         const ch=part("ev2Charger","ch",30,105,{kind:"ac",text:evKw+" kW",st:trip?"off":"ok"});
         const car=part("ev2Car","car",245,105,{lvl:.6,st:trip?"off":"ok"});
         return {B:[br,hmB,ch,car],L:[under(br,trip?"차단기 트립!":`${S.home+evKw} / 10 kW`,{tone:trip?"bad":"ok"}),above(hmB,`집 가전 ${S.home} kW`,{tone:"sun"}),under(ch,`충전 ${evKw} kW`),above(car,trip?"충전 멈춤":"안전 충전",{tone:trip?"bad":"ok"})],W:[{...link(br,hmB,{at:-110}),tone:trip?"cut":"road",flow:trip?null:go2(1.4,"sun",2)},{...link(br,ch,{at:-110}),tone:trip?"cut":"road",flow:trip?null:go2(1.4,"acc",2)},{...link(ch,car),tone:trip?"cut":"road",flow:trip?null:go2(1.4,"green",2)}]};
       }},
      {n:"거꾸로 주기",k:"직접 해보기",h:"차가 집에 전기를 돌려주기도 해요",legend:"가정 하루 소비 12 kWh, 64 kWh 배터리 기준 예시예요.",
       b:`<p>전기차 배터리 64 kWh는 한 집이 <b>5일쯤</b> 쓸 큰 양이에요. 정전이거나 전기값이 비쌀 때 차가 집(<b>V2H</b>)이나 전기망(<b>V2G</b>)에 전기를 돌려줄 수 있어요.</p>`,
       c:S=>ctl(picks("전력 흐름 고르기","v2x",["충전 (망→차)","V2H (차→집)","V2G (차→전기망)"],S.v2x))+`<p>${["밤의 싼 전기를 차에 채워 넣는 평소 모습이에요.","정전이나 비싼 낮 시간에 차 배터리로 집 가전을 돌려요.","수많은 차가 피크 때 조금씩 보내 전기망 부담을 덜어요(전기망 앱과 이어져요)."][S.v2x]}</p>`,
       r:`양방향 충전기와 차가 모두 이 기능을 지원해야 쓸 수 있어요.`,
       scene:S=>{
         const rev=S.v2x>0;
         const gd=part("edge","gd",-250,0,{m:S.v2x===2?"green":"acc"});
         const hmB=part("tower","hm",-20,-120,{w:84,d:74,h:96,m:S.v2x===1?"sun":"white"});
         const ch=part("ev2Charger","ch",-20,90,{kind:"ac",text:rev?"방전":"충전",m:rev?"green":"navy"});
         const car=part("ev2Car","car",225,90,{lvl:rev?.75:.55,st:"ok"});
         return {B:[gd,hmB,ch,car],L:[under(gd,"전기망"),above(hmB,S.v2x===1?"차가 집에 공급!":"우리 집",{tone:S.v2x===1?"sun":"mute"}),under(ch,"양방향 충전기"),above(car,"64 kWh 배터리",{tone:"ok"})],W:[
           {...link(gd,ch,{at:-135}),flow:S.v2x===0?go2(1.3,"sun",2):S.v2x===2?{...go2(1.3,"green",2),rev:1}:null},
           {...link(ch,hmB),flow:S.v2x===1?go2(1.3,"sun",2):null},
           {...link(ch,car),flow:rev?{...go2(1.2,"green",3),rev:1}:go2(1.2,"acc",3)}
         ]};
       }},
      {n:"80% 한도",k:"직접 해보기",h:"평소엔 80%까지만 채워 두어요",legend:"하루 왕복 50 km(약 9 kWh, 잔량 14%) 기준 예시예요.",
       b:`<p>매일 100%로 두면 높은 전압 탓에 배터리가 빨리 늙어요. 평소엔 <b>80% 한도</b>가 유리해요.</p>`,
       c:S=>{ const lm=LIMITS[S.lim]; return ctl(picks("평소 충전 한도","lim",LIMITS.map(v=>v+"%"),S.lim))+`<p>50 km(14%)를 달려도 <b>${lm-14}%</b>가 남아요. ${lm<=80?"여유도 충분하고 수명 부담도 낮아요.":"거리는 늘지만 수명 부담이 커져요."}</p>`; },
       r:`LFP 배터리는 잔량 눈금을 맞추려 가끔 100% 충전을 권하기도 해요.`,
       scene:S=>{
         const lm=LIMITS[S.lim], w=WEAR[S.lim];
         const bt=part("ev2Batt","bt",-210,0,{lvl:lm/100,text:lm+"%",hot:lm===100});
         const bKm=part("bar","km",10,0,{h:(lm-14)*1.9,m:"acc",grow:1});
         const bWr=part("bar","wr",200,0,{h:w*62,m:lm>=90?"bad":"green",grow:1});
         return {B:[bt,bKm,bWr],L:[under(bt,`한도 ${lm}%`),above(bKm,`출퇴근 뒤 ${lm-14}% 남음`,{tone:"ok"}),above(bWr,`노화 부담 ${w}배`,{tone:lm>=90?"bad":"ok"})],V:[[200,0,185]]};
       }},
      {n:"하루 계획",k:"직접 해보기",h:"요금·안전·수명을 다 챙겨 봐요",legend:"저녁 19시엔 집 가전이 5 kW를 쓰고, 차단기 한도는 10 kW예요.",
       b:`<p>세 설정을 골라 오늘 밤 충전 계획을 세워 봐요. 요금·차단기·수명을 모두 지켜 보세요.</p>`,
       c:S=>{
         const st=PSTART[S.pSt], need=S.pLim?50:35, cost=Math.round((need/EFF)*rate(st));
         const trip=st===19&&!S.pCtl, ok=!trip&&st===23&&!S.pLim;
         return ctl(picks("시작 시각","pSt",["19시","23시","13시"],S.pSt)+picks("충전 한도","pLim",["80%","100%"],S.pLim)+picks("부하 제어","pCtl",["끄기","켜기"],S.pCtl))+`<p>${ok?"<b>완벽해요!</b> 심야 요금으로 아끼고 차단기와 수명도 지켰어요.":trip?"저녁 가전(5 kW)과 겹쳐 <b>차단기가 내려가요!</b>":st!==23?`요금 <b>${num(cost)}원</b>. 23시 심야로 옮기면 훨씬 싸요.`:"평소엔 80% 한도가 배터리 수명에 좋아요."}</p>`;
       },
       scene:S=>{
         const st=PSTART[S.pSt], trip=st===19&&!S.pCtl, cheap=st===23, gentle=!S.pLim;
         const br=part("breaker","br",-245,0,{open:trip?1:0});
         const ch=part("ev2Charger","ch",-45,0,{kind:"ac",text:st+"시",st:trip?"off":cheap?"ok":"busy"});
         const car=part("ev2Car","car",185,0,{lvl:gentle?.8:1,st:trip?"off":gentle?"ok":"busy",hot:!gentle});
         return {B:[br,ch,car],L:[under(br,trip?"차단기 트립":"차단기 안전",{tone:trip?"bad":"ok"}),above(ch,cheap?"심야 100원":`${band(st)} ${rate(st)}원`,{tone:cheap?"ok":"sun"}),under(car,gentle?"80% 수명 보호":"100% 부담",{tone:gentle?"ok":"bad"})],W:[{...link(br,ch),tone:trip?"cut":"road",flow:trip?null:go2(1.3,"sun",2)},{...link(ch,car),tone:trip?"cut":"road",flow:trip?null:go2(1.3,"acc",2)}]};
       }}
    ]
  };
})();

/* ═════════ 5. CONNECT: 충전기와 차의 대화 ═════════ */
const CONNECT=(()=>{
  const PLUGS=[
    ["완속 (AC 5핀)","교류 핀 2개, 접지 1개, 통신 핀 2개로 이루어져요. 7~11 kW 완속에 써요."],
    ["콤보 (CCS1)","위쪽 완속 핀에 아래 굵은 직류 핀 2개를 붙였어요. 완속과 급속을 한 구멍으로 써요."],
    ["통합형 (NACS)","굵은 핀 2개를 교류와 직류가 함께 써서 플러그가 작고 가벼워요."]
  ];
  const SAFE_STEPS=[
    ["1. 꽂힘 감지","플러그가 끝까지 꽂혔는지 감지 핀(PP)으로 먼저 확인해요. 아직 전기는 0 V예요."],
    ["2. 접지 확인","누전 때 전기를 땅으로 빼는 접지선(PE)이 제대로 붙었는지 확인해요."],
    ["3. 절연 점검","짧은 시험 전압을 보내 케이블과 차 어디에서도 전기가 새지 않는지 재요."],
    ["4. 전기 공급","모든 점검을 통과했어요! 이제야 차단기가 닫히고 충전 전류가 흘러요."]
  ];
  const FAULTS=[
    ["정상 충전","온도·전류·절연·통신이 모두 정상이에요. 안전하게 충전 중이에요."],
    ["케이블 과열","커넥터 온도 센서가 한도를 넘겼어요. 즉시 전류를 낮추거나 차단해요."],
    ["누전 감지","바깥으로 새는 전류를 감지했어요. 0.1초도 안 돼 스위치를 열어요."],
    ["통신 끊김","차와 충전기의 대화가 끊겼어요. 안전을 위해 바로 공급을 멈춰요."]
  ];
  const LOCKS=[
    ["플러그 꽂기","아직 잠기지 않았고 전기도 흐르지 않아요."],
    ["잠금·충전 중","잠금 핀이 걸려 손잡이를 당겨도 빠지지 않아요. 안전하게 충전해요."],
    ["정지·잠금 해제","먼저 전류를 0 A로 끊은 뒤에야 잠금이 풀려요."],
    ["중간 분리 시도","손잡이 단추를 누르면 통신 핀이 먼저 신호를 보내 전기를 즉시 끊어요."]
  ];
  const bmsKw=(soc,cold)=>Math.round((cold?.45:1)*(soc<=80?150:150*Math.exp(-0.115*(soc-80))));
  const pin=(id,x,z,r,tone)=>({id,x:x-r,y:16,z:z-r,w:r*2,d:16,h:r*2,tone,...WHEEL});

  return {
    id:"connect",title:"충전기와 차의 대화",sub:"플러그를 꽂는 순간부터 끊길 때까지 안전하게 주고받는 약속을 봐요.",legend:EX,key:"플러그 CCS1 NACS 접지 절연 BMS 통신 잠금 누전 차단 플러그앤차지",
    init:()=>({step:0,plug:1,sf:0,soc:40,cold:0,want:120,share:0,lk:1,flt:0}),
    acts:{
      nextSafe:S=>{ S.sf=(S.sf+1)%4; }
    },
    goals:[["플러그와 핀의 역할",0],["전기 넣기 전 안전 확인",1],["차와 충전기의 전력 합의",3],["잠금·차단과 자동 결제",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["플러그",PLUGS[S.plug][0],1]];
      if(s===1) return [["진행",SAFE_STEPS[S.sf][0],1],["전압",S.sf<3?"0 V (안전)":"400 V 공급",S.sf===3?1:0]];
      if(s===2){ const kw=bmsKw(S.soc,S.cold); return [["차 요청",kw+" kW",1],["전류",Math.round(kw*1000/400)+" A",0]]; }
      if(s===3){ const can=S.share?75:150, got=Math.min(S.want,can); return [["충전기 여유",can+" kW",0],["합의 전력",got+" kW",1]]; }
      if(s===4) return [["잠금 상태",S.lk===1?"잠김":"풀림",0],["전류",S.lk===1?"250 A":"0 A (안전)",1]];
      if(s===5) return [["상태",FAULTS[S.flt][0],1],["전류",S.flt?"0 A (차단)":"250 A",1]];
      return [["인증 방식","인증서 교환",0],["결제","자동 처리",1]];
    },
    steps:[
      {n:"플러그 종류",k:"직접 해보기",h:"충전 방식마다 꽂는 모양이 달라요",
       b:`<p>플러그 안에는 전기만 흐르지 않아요. 전기를 나르는 굵은 핀, 안전을 지키는 <b>접지 핀</b>, 대화를 나누는 <b>통신 핀</b>이 함께 들어 있어요.</p>`,
       c:S=>ctl(picks("플러그 고르기","plug",PLUGS.map(p=>p[0]),S.plug))+`<p>${PLUGS[S.plug][1]}</p>`,
       r:`어댑터를 쓰면 서로 다른 모양을 이어 줄 수 있지만, 차와 충전기의 통신 규격도 맞아야 해요.`,
       scene:S=>{
         const B=[{id:"face",x:-75,y:-24,z:0,w:150,d:40,h:S.plug===1?195:145,tone:"dark"}];
         const L=[];
         if(S.plug===0){
           B.push(pin("ac1",-36,105,15,"sun"),pin("ac2",36,105,15,"sun"),pin("pe",0,68,14,"acc"),pin("cp",-26,35,9,""),pin("pp",26,35,9,""));
           L.push({id:"l1",x:-115,y:16,z:105,dy:0,text:"교류 핀",tone:"sun"},{id:"l2",x:115,y:16,z:68,dy:0,text:"접지 핀",tone:"ok"},{id:"l3",x:115,y:16,z:24,dy:0,text:"통신 핀",tone:"mute"});
         }else if(S.plug===1){
           B.push(pin("ac1",-34,155,12,"sun"),pin("ac2",34,155,12,"sun"),pin("pe",0,126,11,"acc"),pin("cp",-24,102,8,""),pin("pp",24,102,8,""),pin("dc1",-34,42,22,"acc"),pin("dc2",34,42,22,"acc"));
           L.push({id:"l1",x:-125,y:16,z:150,dy:0,text:"완속·통신 핀",tone:"sun"},{id:"l2",x:125,y:16,z:42,dy:0,text:"굵은 직류 핀",tone:"ok"});
         }else{
           B.push(pin("dc1",-36,92,20,"acc"),pin("dc2",36,92,20,"acc"),pin("pe",0,42,13,"sun"),pin("cp",-30,36,8,""),pin("pp",30,36,8,""));
           L.push({id:"l1",x:-120,y:16,z:92,dy:0,text:"교류·직류 공용",tone:"ok"},{id:"l2",x:120,y:16,z:38,dy:0,text:"접지·통신 핀",tone:"sun"});
         }
         return {B,L,V:[[-155,16,205],[155,16,-10]]};
       }},
      {n:"안전 확인",k:"직접 해보기",h:"꽂자마자 전기를 넣지 않아요",
       b:`<p>플러그를 꽂아도 바로 전기가 흐르지 않아요. 충전기와 차는 <b>차례대로 안전을 확인</b>한 뒤에야 스위치를 닫아요.</p>`,
       c:S=>ctl(picks("확인 단계","sf",["1. 꽂힘","2. 접지","3. 절연","4. 공급"],S.sf)+act("nextSafe","다음 단계로",1))+`<p>${SAFE_STEPS[S.sf][1]}</p>`,
       r:`비 오는 날 꽂아도 감전되지 않는 까닭이 이 사전 점검과 방수 덕분이에요.`,
       scene:S=>{
         const live=S.sf===3, test=S.sf===2;
         const ch=part("ev2Charger","ch",-240,0,{kind:"dc",text:live?"400 V":"0 V",st:live?"ok":"busy"});
         const sf=part("safe","chk",-10,0,{icon:live?"check":S.sf===2?"bolt":"shield",m:live?"green":S.sf?"sun":"steel"});
         const car=part("ev2Car","car",225,0,{lvl:live?.6:.4,st:live?"ok":"off"});
         return {B:[ch,sf,car],L:[under(ch,"충전기"),above(sf,SAFE_STEPS[S.sf][0],{tone:live?"ok":"sun"}),under(car,"전기차")],W:[{...link(ch,sf),flow:S.sf?go2(live?1:1.8,live?"acc":"sun",live?3:1):null},{...link(sf,car),flow:live?go2(1,"acc",3):test?go2(2,"sun",1):null}]};
       }},
      {n:"차의 요청",k:"직접 해보기",h:"차가 받을 수 있는 양을 말해요",legend:SIM,
       b:`<p>충전 중에 주도권은 <b>차 안의 BMS</b>가 쥐고 있어요. 차가 잔량과 온도를 보고 “지금 몇 V, 몇 A를 주세요”라고 계속 알려 줘요.</p>`,
       c:S=>{ const kw=bmsKw(S.soc,S.cold), A=Math.round(kw*1000/400); return ctl(range("배터리 잔량","soc",S.soc,20,90,5,S.soc+"%","20%","90%")+GAP+picks("배터리 온도","cold",["알맞음","차가움"],S.cold))+`<p>차가 충전기에 <b>“400 V, ${A} A (${kw} kW) 주세요”</b>라고 보냈어요. ${S.cold||S.soc>80?"배터리를 보호하려고 요청 전류를 줄였어요.":"빠르게 받을 수 있는 상태예요."}</p>`; },
       scene:S=>{
         const kw=bmsKw(S.soc,S.cold);
         const ch=part("ev2Charger","ch",-240,0,{kind:"dc",text:kw+" kW"});
         const mon=part("monitor","mon",-10,-125,{text:`요청 ${kw}kW`,fs:15,st:kw<80?"busy":"ok"});
         const car=part("ev2Car","car",215,0,{lvl:S.soc/100,cold:S.cold,st:"ok"});
         return {B:[ch,mon,car],L:[under(ch,"충전기 (따라가요)"),above(mon,"차 → 충전기 메시지",{tone:"sun"}),under(car,`BMS · 잔량 ${S.soc}%`)],W:[{...link(ch,car),flow:{...go2(1.3,"sun",2),rev:1}},link(car,mon,{turn:"y"})]};
       }},
      {n:"서로 맞추기",k:"직접 해보기",h:"둘 중 더 작은 값으로 결정해요",legend:SIM,
       b:`<p>충전기도 자기가 줄 수 있는 한도를 말해요. 옆자리에 다른 차가 함께 꽂으면 <b>전력을 나눠 써서</b> 충전기 한도가 줄어들기도 해요.</p>`,
       c:S=>{ const can=S.share?75:150, got=Math.min(S.want,can); return ctl(range("차가 요청한 전력","want",S.want,40,150,10,S.want+" kW","40 kW","150 kW")+GAP+picks("옆자리 충전기","share",["비어 있음 (150 kW)","다른 차 충전 중 (75 kW)"],S.share))+`<p>차 요청 ${S.want} kW, 충전기 한도 ${can} kW → <b>${got} kW</b>로 합의했어요.${S.want>can?" 옆 차와 나눠 쓰느라 충전기가 상한이 됐어요.":""}</p>`; },
       scene:S=>{
         const can=S.share?75:150, got=Math.min(S.want,can);
         const ch=part("ev2Charger","ch",-210,0,{kind:"dc",text:can+" kW"});
         const c1=part("ev2Car","car1",100,S.share?-90:0,{lvl:.65,text:got+"kW"});
         const B=[ch,c1], L=[under(ch,S.share?"전력 분배 (75씩)":"단독 150 kW"),above(c1,`내 차 · ${got} kW`,{tone:"ok"})];
         const W=[{...link(ch,c1,{at:-55}),flow:go2(Math.max(.7,2-got/110),"acc",3)}];
         if(S.share){
           const c2=part("ev2Car","car2",100,115,{lvl:.5,m:"steel",text:"75kW"});
           B.push(c2); L.push(under(c2,"옆자리 차 · 75 kW"));
           W.push({...link(ch,c2,{at:-55}),flow:go2(1.3,"sun",2)});
         }
         return {B,L,W,V:[[150,-110,90],[150,145,0]]};
       }},
      {n:"잠금과 접지",k:"직접 해보기",h:"충전 중엔 빠지지 않게 잠가요",
       b:`<p>큰 전류가 흐를 때 플러그를 빼면 불꽃(아크)이 튈 수 있어요. 그래서 <b>잠금 핀</b>으로 꽉 물고, <b>접지 핀</b>은 가장 먼저 닿아 가장 늦게 떨어져요.</p>`,
       c:S=>ctl(picks("상황 고르기","lk",["꽂기","잠금·충전","정지·해제","강제 당김"],S.lk))+`<p>${LOCKS[S.lk][1]}</p>`,
       scene:S=>{
         const locked=S.lk===1, cut=S.lk===3;
         const ch=part("ev2Charger","ch",-240,0,{kind:"dc",text:locked?"250 A":"0 A",st:cut?"bad":locked?"ok":"off"});
         const lk=part("safe","lk",-10,0,{icon:locked?"lock":"key",m:locked?"green":cut?"bad":"steel"});
         const car=part("ev2Car","car",225,0,{lvl:.7,st:locked?"ok":"off"});
         return {B:[ch,lk,car],L:[under(ch,"충전기"),above(lk,locked?"기계 잠금 켜짐":cut?"신호 감지 → 즉시 차단!":"잠금 풀림",{tone:locked?"ok":cut?"bad":"mute"}),under(car,"접지(PE) 연결")],W:[{...link(ch,lk),tone:cut?"cut":"road",flow:locked?go2(1,"acc",3):null},{...link(lk,car),tone:cut?"cut":"road",flow:locked?go2(1,"acc",3):null}]};
       }},
      {n:"이상 차단",k:"직접 해보기",h:"조금만 이상해도 바로 끊어요",
       b:`<p>충전하는 동안에도 둘은 1초에 여러 번 안부를 물어요. 과열·누전·통신 끊김 중 하나만 생겨도 <b>스위치를 즉시 열어</b> 전기를 끊어요.</p>`,
       c:S=>ctl(picks("이상 상황","flt",FAULTS.map(f=>f[0]),S.flt))+`<p>${FAULTS[S.flt][1]}</p>`,
       r:`충전기 안과 차 안 양쪽에 모두 차단 스위치(릴레이)가 있어, 한쪽이 고장 나도 다른 쪽이 끊을 수 있어요.`,
       scene:S=>{
         const bad=S.flt>0;
         const ch=part("ev2Charger","ch",-245,0,{kind:"dc",text:bad?"차단":"250 A",st:bad?"bad":"ok"});
         const br=part("breaker","br",-10,0,{open:bad?1:0});
         const car=part("ev2Car","car",225,0,{lvl:.6,st:bad?"bad":"ok",hot:S.flt===1});
         return {B:[ch,br,car],L:[under(ch,FAULTS[S.flt][0],{tone:bad?"bad":"mute"}),above(br,bad?"스위치 열림 (0 A)":"스위치 닫힘",{tone:bad?"bad":"ok"}),under(car,"전기차")],W:[{...link(ch,br),tone:bad?"cut":"road",flow:bad?null:go2(1.1,"acc",3)},{...link(br,car),tone:bad?"cut":"road",flow:bad?null:go2(1.1,"acc",3)}]};
       }},
      {n:"인증과 결제",k:"개념",h:"꽂기만 해도 알아보는 시대예요",
       b:`<p>예전엔 충전기마다 회원 카드나 앱 QR을 찍어야 했어요. 요즘은 차와 충전기가 케이블로 <b>암호 인증서</b>를 주고받아 꽂자마자 결제되는 <b>플러그 앤 차지</b>가 늘고 있어요.</p>`,
       r:`전기를 얼마나 넣었는지(kWh)는 충전기 안 계량기가 재서 결제 서버로 보내요.`,
       scene:()=>{
         const car=part("ev2Car","car",-240,0,{lvl:.75,st:"ok"});
         const ch=part("ev2Charger","ch",-10,0,{kind:"dc",text:"인증됨",st:"ok"});
         const sv=part("server","sv",225,0,{m:"acc",icon:"lock"});
         return {B:[car,ch,sv],L:[under(car,"차량 인증서"),above(ch,"계량 · 인증 확인",{tone:"sun"}),under(sv,"결제 서버")],W:[{...link(car,ch),flow:go2(1.4,"green",2)},{...link(ch,sv),flow:go2(1.4,"sun",2)}]};
       }}
    ]
  };
})();
