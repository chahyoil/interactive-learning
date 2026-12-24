"use strict";
/* ═════════ 2장 전용 부품 (power2로 시작) ═════════ */
{
  const WTR=["#7ec4f2","#4697d1","#2f74a8"], BLK=["#223b66","#182c4f","#11203b"];
  // 1) 수력 댐과 저수지·방류 단면: lvl(수위 0.2~1), fl(방류 0~1), rev(1이면 양수 끌어올림)
  ART.power2Dam=(w,d,h,o)=>{
    const lvl=Math.max(.2,Math.min(1,o.lvl??.7)), fl=Math.max(0,Math.min(1,o.fl??.5)), rev=o.rev?1:0;
    const st=o.st||"ok", dm=mat(o,"steel"), wh=Math.round(h*(.22+.68*lvl)), wx=w*.46, dw=w*.2;
    let s=cube(0,0,0,wx,d,10,MAT.navy)+cube(0,0,10,wx,d,Math.max(8,wh-10),WTR);
    for(const y of [d*.25,d*.55,d*.8]) s+=line([[w*.08,y,wh],[w*.36,y,wh]],"rgba(255,255,255,.55)",1.4);
    s+=cube(wx-2,0,0,dw+2,d,h,dm)+onT(wx,d*.08,dw-4,d*.84,h,"rgba(255,255,255,.22)");
    s+=cube(wx+dw,d*.08,0,w-wx-dw,d*.84,10,WTR);
    if(fl>0){
      const fw=Math.max(10,d*.46*fl), fy=(d-fw)/2, fz=Math.max(24,wh-6);
      s+=cube(wx+dw,fy,8,w*.12,fw,fz-8,rev?MAT.sun:WTR);
      s+=line([[wx+dw+w*.06,d/2,rev?18:fz-4],[wx+dw+w*.06,d/2,rev?fz-6:18]],rev?"#fff":"#e6f6ff",2.2);
    }
    s+=cube(wx+dw+w*.04,d*.04,10,w*.22,d*.3,28,st==="off"?MAT.off:MAT.navy);
    s+=onF(wx+dw+w*.08,18,w*.1,10,d*.34,LED[st],'class="n led"');
    return s;
  };
  SIZE.power2Dam=[150,110,120];

  // 2) 풍력 발전기: ang(날개 각도 라디안), span(날개 길이 배율), sea(1이면 해상), yaw(어긋남 0~1)
  ART.power2Wind=(w,d,h,o)=>{
    const ang=o.ang??.35, sp=Math.max(.55,Math.min(1.25,o.span??.9)), st=o.st||"ok";
    const cx=w/2, cy=d/2, hubZ=h*.68, R=Math.min(w*.48,h*.31)*sp, yaw=o.yaw||0;
    let s=o.sea?cube(0,0,0,w,d,10,WTR)+cyl(cx,cy,10,12,24,MAT.sun):cyl(cx,cy,0,w*.28,8,MAT.steel);
    const baseZ=o.sea?34:8;
    s+=cyl(cx,cy,baseZ,8,h*.36-baseZ*.4,MAT.white)+cyl(cx,cy,h*.36,6,hubZ-h*.36,MAT.white);
    const nCol=st==="off"?MAT.off:MAT.white;
    s+=cube(cx-10,cy-14,hubZ-8,20,26,16,nCol);
    const ny=cy+13, csY=Math.cos(yaw*1.1), snY=Math.sin(yaw*1.1);
    const bFill=st==="bad"?MAT.bad[0]:st==="off"?MAT.off[0]:"#ffffff";
    for(let i=0;i<3;i++){
      const a=ang+i*Math.PI*2/3, ca=Math.cos(a), sa=Math.sin(a);
      const pt=(r,t)=>[cx+(r*ca-t*sa)*csY, ny+(r*ca-t*sa)*snY*.45, hubZ+r*sa+t*ca];
      s+=pg([pt(4,-4),pt(R*.35,-5.5),pt(R,-1.5),pt(R,1.5),pt(R*.35,3.5),pt(4,4)],bFill);
    }
    const [hx,hy]=P(cx,ny+2,hubZ);
    s+=`<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6" style="fill:${st==="bad"?LED.bad:st==="off"?LED.off:"var(--acc)"}"/>`;
    return s;
  };
  SIZE.power2Wind=[108,108,180];

  // 3) 태양광 패널: deg(기울기 0~80), shd(그림자 0~1), dirty(0깨끗/1먼지/2눈), hot(1고온), glow(0~1)
  ART.power2Panel=(w,d,h,o)=>{
    const deg=Math.max(0,Math.min(80,o.deg??30)), rad=deg*Math.PI/180, cs=Math.cos(rad), sn=Math.sin(rad);
    const shd=Math.max(0,Math.min(1,o.shd??0)), dirty=o.dirty||0, glow=o.glow??1, st=o.st||"ok";
    const cx=w/2, cy=d/2, cz=h*.46, pw=w*.86, pl=d*.76;
    const pt=(u,v,n=0)=>[cx+u, cy+v*cs+n*sn, cz-v*sn+n*cs];
    let s=cube(w*.22,d*.36,0,w*.56,d*.28,7,MAT.steel);
    const pL=pt(-pw*.3,0,-4), pR=pt(pw*.3,0,-4);
    s+=line([[w*.3,d*.5,7],pL],"#6d7b8d",3.4)+line([[w*.7,d*.5,7],pR],"#6d7b8d",3.4);
    // 패널 두께(아래 면과 테두리)
    const bot=[pt(-pw/2,-pl/2,-5),pt(pw/2,-pl/2,-5),pt(pw/2,pl/2,-5),pt(-pw/2,pl/2,-5)];
    const top=[pt(-pw/2,-pl/2,0),pt(pw/2,-pl/2,0),pt(pw/2,pl/2,0),pt(-pw/2,pl/2,0)];
    s+=pg([bot[3],bot[2],top[2],top[3]],MAT.steel[1])+pg([bot[2],bot[1],top[1],top[2]],MAT.steel[2]);
    s+=pg(top,MAT.steel[0]);
    const iw=pw*.92, il=pl*.88, cellCol=st==="off"?MAT.off[1]:glow>.6?BLK[0]:glow>.25?BLK[1]:BLK[2];
    const inr=[pt(-iw/2,-il/2,.6),pt(iw/2,-il/2,.6),pt(iw/2,il/2,.6),pt(-iw/2,il/2,.6)];
    s+=pg(inr,cellCol);
    for(let i=1;i<4;i++){ const u=-iw/2+iw*i/4; s+=line([pt(u,-il/2,.9),pt(u,il/2,.9)],"rgba(195,220,255,.55)",1.1); }
    for(let j=1;j<3;j++){ const v=-il/2+il*j/3; s+=line([pt(-iw/2,v,.9),pt(iw/2,v,.9)],"rgba(195,220,255,.55)",1.1); }
    if(shd>0){
      const sv=il/2-il*shd;
      s+=pg([pt(-iw/2,sv,1.2),pt(iw/2,sv,1.2),pt(iw/2,il/2,1.2),pt(-iw/2,il/2,1.2)],"rgba(15,18,30,.62)",NOL);
    }
    if(dirty===1) s+=pg(inr,"rgba(182,146,96,.58)",NOL);
    if(dirty===2) s+=pg([pt(-iw/2,-il*.38,1.3),pt(iw/2,-il*.38,1.3),pt(iw/2,il/2,1.3),pt(-iw/2,il/2,1.3)],"rgba(244,248,255,.86)",NOL);
    if(o.hot){
      for(let i=-1;i<=1;i++) s+=line([[cx+i*24,cy-8,cz+22],[cx+i*24+4,cy-8,cz+32],[cx+i*24-3,cy-8,cz+42]],"var(--bad)",2.2);
    }
    return s;
  };
  SIZE.power2Panel=[124,96,90];
}

/* ═════════ 기존 레슨 확장: 물과 바람과 햇빛 ═════════ */
{
  const HOURLY={
    // 24시간 예시 출력 비율(0~1): 태양광(맑은 날), 풍력(해안 바람), 수력(저수지 일정 출력)
    sol:[0,0,0,0,0,0,.05,.22,.46,.7,.88,.98,1,.96,.84,.66,.44,.2,.04,0,0,0,0,0],
    wnd:[.62,.6,.56,.52,.48,.45,.42,.38,.36,.4,.46,.52,.56,.62,.68,.74,.78,.8,.76,.72,.68,.66,.64,.62],
    hyd:[.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7,.7]
  };
  const SN=["태양광","풍력","수력"], SK=["sol","wnd","hyd"], SM=["sun","acc","teal"];
  const SLOTS=[["아침 7시",130,220],["낮 13시",480,200],["저녁 19시",0,320],["새벽 2시",0,280]];
  more(KEEP["nature"],{
    init:{natLvl:0,hr:13,src:0,tod:2,hBack:280},
    goals:[["자연 힘이 반으로 줄 때",0],["시간마다 달라지는 출력",1],["셋을 합쳐 빈틈 채우기",2]],
    steps:[
      {n:"셋 비교",k:"직접 해보기",h:"자연의 힘이 반으로 줄면?",legend:SIM,
       b:`<p>수력·풍력·태양광이 모두 <b>1,000 kW</b>를 내요. 물의 양, 바람 속도, 햇빛을 절반으로 줄여 보세요.</p>`,
       c:S=>{ const h=S.natLvl; return ctl(picks("자연의 힘","natLvl",["보통 (100%)","절반 (50%)"],h))+`<p>${h?"수력·태양광은 절반(약 <b>500 kW</b>)이지만, 풍력은 세제곱이라 약 <b>125 kW</b>(1/8)로 줄어요.":"셋 다 약 1,000 kW예요. 절반으로 줄여 보면 바람의 민감함이 드러나요."}</p>`; },
       r:`바람 속도가 조금만 변해도 풍력 출력이 크게 출렁여요. 바람이 꾸준한 자리를 고르는 게 중요해요.`,
       hud:S=>{ const h=S.natLvl; return [["수력",h?"약 500 kW":"약 1,000 kW",0],["풍력",h?"약 125 kW":"약 1,000 kW",1],["태양광",h?"약 500 kW":"약 1,000 kW",0]]; },
       scene:S=>{
         const h=S.natLvl, v=h?[500,125,500]:[1000,1000,1000];
         const d=part("power2Dam","d",-220,70,{w:110,d:86,h:96,lvl:.7,fl:h?.3:.85});
         const w=part("power2Wind","w",0,70,{w:92,d:92,h:150,ang:h?.2:.9,span:.85});
         const p=part("power2Panel","p",220,70,{w:106,d:84,h:80,deg:25,glow:h?.35:1});
         const B=[0,1,2].map(i=>part("bar","b"+i,-220+i*220,-90,{w:64,d:54,h:Math.max(12,v[i]*.16),m:["teal","acc","sun"][i],grow:1}));
         return {B:[...B,d,w,p],L:[under(d,"수력"),under(w,"풍력"),under(p,"태양광"),...B.map((b,i)=>above(b,`약 ${num(v[i])} kW`,{tone:h&&i===1?"bad":"sun"}))],V:[[0,-90,190]]};
       }},
      {n:"하루 변화",k:"직접 해보기",h:"시간마다 나오는 전기가 달라요",legend:EX,
       b:`<p>자연 에너지는 하루 동안 출력이 계속 바뀌어요. 방식과 시각을 바꿔 24시간을 살펴보세요.</p>`,
       c:S=>{ const v=Math.round(HOURLY[SK[S.src]][S.hr]*1000); return ctl(picks("발전 방식","src",SN,S.src)+range("시각","hr",S.hr,0,23,1,S.hr+"시","0시","23시"))+`<p>${S.hr}시 ${SN[S.src]} 출력은 약 <b>${num(v)} kW</b>예요. ${S.src===0?(v?"낮에 몰리고 밤엔 0이에요.":"해가 없어 0이에요."):S.src===1?"바람은 밤에도 불지만 출렁여요.":"수문을 조절해 고르게 내요."}</p>`; },
       r:`날씨와 바람이 변하는 원리는 earth 앱에서 더 자세히 다뤄요.`,
       hud:S=>[["방식",SN[S.src],0],["시각",S.hr+"시",0],["출력",`약 ${num(HOURLY[SK[S.src]][S.hr]*1000)} kW`,1]],
       scene:S=>{
         const a=HOURLY[SK[S.src]], B=chart(a,{sp:24,w:18,d:56,unit:165,id:"hr",lag:8,tone:i=>i===S.hr?"sun":SM[S.src]});
         return {B,L:[above(B[S.hr],`${S.hr}시 · 약 ${num(a[S.hr]*1000)} kW`,{tone:"sun"}),{id:"t0",x:B[0].x+9,y:58,z:0,dy:26,text:"0시",tone:"mute"},{id:"t12",x:B[12].x+9,y:58,z:0,dy:26,text:"12시",tone:"mute"},{id:"t23",x:B[23].x+9,y:58,z:0,dy:26,text:"23시",tone:"mute"}],V:[[0,0,185]]};
       }},
      {n:"합쳐 쓰기",k:"직접 해보기",h:"셋을 합치면 빈틈이 줄어요",legend:EX,
       b:`<p>마을은 늘 <b>600 kW</b>가 필요해요. <b>수력</b>을 보태서 600 kW를 맞춰 보세요.</p>`,
       c:S=>{ const [tm,so,wn]=SLOTS[S.tod], tot=so+wn+S.hBack, diff=tot-600; return ctl(picks("시간대","tod",SLOTS.map(x=>x[0]),S.tod)+range("수력 보태기","hBack",S.hBack,0,600,50,`약 ${S.hBack} kW`,"0 kW","600 kW"))+`<p>${tm} 합계 약 <b>${tot} kW</b>. ${Math.abs(diff)<=50?"마을 수요 600 kW에 맞췄어요!":diff<0?`약 ${-diff} kW 모자라요. 수력을 올려 보세요.`:`약 ${diff} kW 남아요. 조금 줄여도 돼요.`}</p>`; },
       r:`여러 자연 에너지를 섞어 두면 해 진 저녁에도 안정적으로 전기를 보낼 수 있어요.`,
       hud:S=>{ const [,so,wn]=SLOTS[S.tod], tot=so+wn+S.hBack; return [["마을 수요","600 kW",0],["공급 합계",`약 ${tot} kW`,1],["상태",Math.abs(tot-600)<=50?"알맞음":tot<600?"모자람":"남음",1]]; },
       scene:S=>{
         const [,so,wn]=SLOTS[S.tod], tot=so+wn+S.hBack, ok=Math.abs(tot-600)<=50;
         const p=part("power2Panel","sp",-240,-150,{w:102,d:80,h:76,glow:so?1:.1,st:so?"ok":"off"});
         const w=part("power2Wind","sw",-240,0,{w:88,d:88,h:145,span:.82,ang:S.tod*.8});
         const d=part("power2Dam","sd",-240,155,{w:110,d:84,h:92,lvl:.72,fl:S.hBack/600});
         const v=part("tower","vil",190,0,{w:96,d:86,h:126,m:ok?"green":tot<600?"bad":"acc",st:tot<600?"off":"ok"});
         const hub=part("hub","mix",-20,0,{m:"sun",icon:"bolt"});
         return {B:[p,w,d,hub,v],
           L:[above(p,`태양광 ${so} kW`,{tone:so?"sun":"mute"}),under(w,`풍력 ${wn} kW`),under(d,`수력 ${S.hBack} kW`),above(v,ok?"600 kW 딱 맞음!":`공급 ${tot} / 600 kW`,{tone:ok?"ok":tot<600?"bad":"sun"}),under(v,"마을")],
           W:[{...link(p,hub,{at:-130}),flow:so?go2(1.4,"sun",2):null},{...link(w,hub),flow:go2(1.6,"acc",2)},{...link(d,hub,{at:-130}),flow:S.hBack?go2(1.4,"green",2):null},{...link(hub,v),flow:go2(1.2,ok?"green":tot<600?"bad":"sun",3)}]};
       }}
    ]
  });
}

/* ═════════ 레슨 2: 댐과 물레 (HYDRODAM) ═════════ */
const HYDRODAM=(()=>{
  const G=9.81, RHO=1000;
  // P = ρ g Q H η (MW 단위)
  const mw=(H,Q,eta=.85)=>RHO*G*Q*H*eta/1e6;
  const SITES=[
    ["높은 산곡 (300 m)",300,5,"펠턴 수차","물줄기가 아주 세서 숟가락 모양 날개를 때려 돌려요."],
    ["큰 댐 (80 m)",80,30,"프란시스 수차","물이 소용돌이치며 날개 사이를 감싸고 지나가요."],
    ["넓은 강 (15 m)",15,180,"카플란 수차","낙차는 낮지만 물이 많아 배 프로펠러처럼 돌려요."]
  ];
  const RES=[
    ["비가 많이 온 날",.95,.35,"저수지에 물을 넉넉히 모아 둬요. 홍수를 줄이는 데도 도움이 돼요."],
    ["전기 많이 쓰는 저녁",.68,.95,"수문을 활짝 열어 몇 분 안에 큰 출력을 내요. 저녁 피크를 버텨요."],
    ["가뭄이 이어진 때",.26,.2,"수위가 낮아져서 낙차도 줄고, 내보낼 물도 아껴 써야 해요."]
  ];
  const ECO=[
    ["댐만 있음","물고기가 상류로 못 올라가고, 댐 앞에 모래와 흙(퇴적물)이 쌓여요."],
    ["어도 설치","계단 모양의 물길인 <b>어도</b>를 놓아 물고기가 댐을 넘어갈 수 있어요."],
    ["어도 + 배사문","바닥의 <b>배사문</b>으로 퇴적물까지 흘려보내 강의 흐름을 더 지켜요."]
  ];
  return {
    id:"hydrodam",title:"댐과 물레",sub:"떨어지는 물의 높이와 양이 전기를 만드는 힘으로 바뀌어요.",legend:SIM,
    key:"수력 댐 낙차 유량 수차 터빈 펠턴 프란시스 카플란 수로식 어도 양수 발전",
    init:()=>({step:0,H:60,Q:25,eff:85,gate:2,site:1,res:1,eco:0,pump:0,pin:80}),
    goals:[["낙차와 유량 공식",0],["물에서 전기로 바뀌는 효율",1],["지형별 수차 차이",2],["저수지와 수로식 비교",4],["생태계 배려와 양수 발전",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["낙차 H",S.H+" m",0],["유량 Q",S.Q+" m³/s",0],["출력",`약 ${mw(S.H,S.Q).toFixed(1)} MW`,1]];
      if(s===1){ const q=[0,12,25][S.gate]; return [["수문 유량",q+" m³/s",0],["효율",S.eff+"%",0],["전기 출력",`약 ${mw(60,q,S.eff/100).toFixed(1)} MW`,1]]; }
      if(s===2){ const [,H,Q,nm]=SITES[S.site]; return [["알맞은 수차",nm,1],["예상 출력",`약 ${mw(H,Q).toFixed(1)} MW`,0]]; }
      if(s===3){ const [,lv,fl]=RES[S.res]; return [["수위",Math.round(lv*100)+"%",0],["출력",`약 ${(mw(80*lv,40*fl)).toFixed(1)} MW`,1]]; }
      if(s===4) return [["방식","수로식 (유입식)",0],["특징","강 흐름 그대로",1]];
      if(s===5) return [["물고기 길",S.eco>=1?"열림":"막힘",1],["모래 배출",S.eco===2?"가능":"쌓임",1]];
      const out=Math.round(S.pin*.78); return [["모드",S.pump?"발전 (내려보냄)":"양수 (끌어올림)",0],[S.pump?"돌려받는 전기":"들어간 전기",`약 ${S.pump?out:S.pin} MWh`,1]];
    },
    steps:[
      {n:"공식 계산",k:"직접 해보기",h:"높이와 유량으로 출력을 구해요",
       b:`<p>수력 출력은 <b>P = ρgQHη</b>예요. 물 밀도(1,000), 중력(9.81), <b>유량</b>, <b>낙차</b>, 효율(85%)을 곱해요.</p>`,
       c:S=>{ const p=mw(S.H,S.Q); return ctl(range("낙차 H","H",S.H,10,120,10,S.H+" m","10 m","120 m")+range("유량 Q","Q",S.Q,5,60,5,S.Q+" m³/s","5 m³/s","60 m³/s"))+`<p>계산 결과는 <b>약 ${p.toFixed(1)} MW</b>예요. ${p>=30?"큰 도시 일부를 밝힐 만한 힘이에요.":"낙차나 유량이 두 배면 출력도 두 배예요."}</p>`; },
       r:`높은 댐이나 큰 강물 중 하나만 커도 나머지 하나로 보완해 큰 전기를 만들어요.`,
       scene:S=>{
         const p=mw(S.H,S.Q), d=part("power2Dam","dam",-130,0,{w:160,d:114,h:126,lvl:.2+S.H/120*.8,fl:S.Q/60});
         const b=part("bar","out",155,0,{w:76,d:64,h:Math.max(10,p*3.1),m:"acc",grow:1});
         return {B:[d,b],L:[above(d,`낙차 ${S.H} m · 유량 ${S.Q} m³/s`),under(d,"수력 댐"),above(b,`약 ${p.toFixed(1)} MW`,{tone:"sun"}),under(b,"전기 출력")],W:[{...link(d,b),flow:go2(Math.max(.7,2.4-S.Q/35),"sun",3)}],V:[[155,0,205]]};
       }},
      {n:"수차와 효율",k:"직접 해보기",h:"물이 수차를 돌릴 때 일부 손실돼요",
       b:`<p>수문을 열면 물이 <b>수차</b>(물 터빈)를 돌려요. 마찰과 열 때문에 일부는 손실돼요.</p>`,
       c:S=>{ const q=[0,12,25][S.gate], raw=mw(60,q,1), el=mw(60,q,S.eff/100); return ctl(picks("수문","gate",["닫음","절반","활짝"],S.gate)+range("설비 효율 (η)","eff",S.eff,70,92,2,S.eff+"%","70%","92%"))+`<p>${q?`물 힘 약 ${raw.toFixed(1)} MW 중 약 <b>${el.toFixed(1)} MW</b>가 전기가 돼요.`:"수문이 닫혀 출력이 0 MW예요."}</p>`; },
       r:`수력은 물을 끓이지 않아 효율이 약 80~90%로 화력보다 높은 편이에요.`,
       scene:S=>{
         const q=[0,12,25][S.gate], el=mw(60,q,S.eff/100);
         const d=part("power2Dam","dam",-240,0,{lvl:.72,fl:[0,.45,1][S.gate],st:q?"ok":"off"});
         const t=part("hub","turb",0,0,{icon:"gear",m:q?"sun":"off",st:q?"ok":"off"});
         const g=part("tower","grid",230,0,{m:q?"acc":"off",st:q?"ok":"off"});
         return {B:[d,t,g],L:[under(d,"댐과 수압관"),above(t,`효율 ${S.eff}%`,{tone:q?"sun":"mute"}),under(t,"수차·발전기"),above(g,`약 ${el.toFixed(1)} MW`,{tone:q?"ok":"mute"}),under(g,"전력망")],W:[{...link(d,t),flow:q?go2(q>15?1:1.9,"acc",3):null},{...link(t,g),flow:q?go2(q>15?1.1:2,"sun",3):null}]};
       }},
      {n:"터빈 차이",k:"직접 해보기",h:"지형에 따라 어울리는 수차가 달라요",
       b:`<p>높은 산에서 떨어지는 좁은 물줄기와, 넓은 강에서 천천히 흐르는 많은 물은 같은 수차로 돌리기 어려워요.</p>`,
       c:S=>{ const [,H,Q,nm,tx]=SITES[S.site]; return ctl(picks("강 지형","site",SITES.map(x=>x[0]),S.site))+`<p><b>${nm}</b>: ${tx}</p><p>낙차 ${H} m, 유량 ${Q} m³/s로 약 <b>${mw(H,Q).toFixed(1)} MW</b>를 만들어요.</p>`; },
       r:`우리나라 소양강댐이나 충주댐처럼 큰 댐은 중간 낙차에 강한 프란시스 수차를 많이 써요.`,
       scene:S=>{
         const [,H,Q,nm]=SITES[S.site], lv=[1,.58,.24][S.site], fl=[.18,.52,1][S.site];
         const d=part("power2Dam","dam",-210,0,{w:150,d:110,h:132,lvl:lv,fl});
         const b1=part("bar","bh",40,0,{w:64,d:54,h:12+H*.52,m:"sun",grow:1});
         const b2=part("bar","bq",195,0,{w:64,d:54,h:12+Q*.88,m:"acc",grow:1});
         return {B:[d,b1,b2],L:[under(d,nm,{tone:"sun"}),above(b1,`낙차 ${H} m`),under(b1,"높이"),above(b2,`유량 ${Q} m³/s`),under(b2,"물의 양")],V:[[195,0,190]]};
       }},
      {n:"저수지 댐",k:"직접 해보기",h:"물을 모아 두면 원할 때 바로 켜요",
       b:`<p>저수지는 거대한 물 창고예요. 비가 올 때 모아 두었다가, 전기가 가장 많이 필요한 시간에 수문을 열어 발전해요.</p>`,
       c:S=>{ const [,lv,fl,tx]=RES[S.res]; return ctl(picks("언제인가요?","res",RES.map(x=>x[0]),S.res))+`<p>${tx}</p><p>지금 출력은 약 <b>${mw(80*lv,40*fl).toFixed(1)} MW</b>예요.</p>`; },
       r:`화력 발전소는 보일러를 데우는 데 몇 시간이 걸리지만, 수력은 수문만 열면 몇 분 만에 출력을 끌어올려요.`,
       scene:S=>{
         const [,lv,fl]=RES[S.res], p=mw(80*lv,40*fl);
         const d=part("power2Dam","dam",-150,0,{w:164,d:116,h:130,lvl:lv,fl,st:S.res===2?"busy":"ok"});
         const t=part("tower","city",180,0,{w:96,d:86,h:128,m:S.res===1?"sun":"acc",st:S.res===2?"busy":"ok"});
         return {B:[d,t],L:[above(d,`수위 ${Math.round(lv*100)}%`,{tone:S.res===2?"bad":"sun"}),under(d,"저수지 댐"),above(t,`약 ${p.toFixed(1)} MW`,{tone:S.res===1?"ok":"mute"}),under(t,"도시")],W:[{...link(d,t),flow:go2(S.res===1?.9:2.2,S.res===1?"sun":"acc",S.res===1?4:2)}]};
       }},
      {n:"수로식 발전",k:"개념",h:"강 흐름을 그대로 쓰는 법도 있어요",legend:EX,
       b:`<p>큰 댐을 짓지 않고 강물 일부를 옆 물길로 빼서 수차를 돌리는 방식을 <b>수로식 발전</b>이라고 해요.</p><p>마을이나 숲이 물에 잠기지 않아 환경 부담이 적지만, 비가 안 와 강물이 줄면 출력도 같이 줄어들어요.</p>`,
       r:`소수력 발전소가 이 방식을 많이 써요. 계곡이나 농업용 보의 작은 낙차도 전기로 바꿀 수 있어요.`,
       scene:()=>{
         const p1=part("pad","p1",-165,0,{w:220,d:190,h:10,text:"수로식"}), p2=part("pad","p2",165,0,{w:220,d:190,h:10,text:"저수지 댐"});
         const w1=part("bar","r1",-230,-30,{z:10,w:42,d:110,h:16,m:"teal"}), t1=part("hub","h1",-120,10,{z:10,w:72,d:64,h:28,icon:"gear",m:"sun"});
         const d2=part("power2Dam","d2",165,-10,{z:10,w:150,d:106,h:120,lvl:.85,fl:.7});
         return {B:[p1,p2,w1,t1,d2],L:[above(t1,"작은 보·물길",{tone:"sun"}),under(p1,"잠기는 땅 적음"),above(d2,"큰 물 창고"),under(p2,"출력 조절 쉬움")],W:[{...link(w1,t1,{z:18}),flow:go2(1.4,"acc",2)}]};
       }},
      {n:"강과 생태계",k:"직접 해보기",h:"물고기와 모래가 지나는 길도 만들어요",legend:EX,
       b:`<p>댐은 강을 가로막기 때문에 물고기가 알을 낳으러 올라가지 못하고, 모래와 흙이 댐 뒤에 쌓여요.</p>`,
       c:S=>ctl(picks("생태 장치","eco",ECO.map(x=>x[0]),S.eco))+`<p>${ECO[S.eco][1]}</p>`,
       r:`요즘은 새로 댐을 짓기보다 기존 댐의 수차를 더 효율 좋은 것으로 바꾸거나, 생태 통로를 보완하는 쪽에 힘을 써요.`,
       scene:S=>{
         const d=part("power2Dam","dam",-60,-20,{w:156,d:110,h:118,lvl:.76,fl:.55});
         const sed=part("bar","sed",-210,-15,{w:62,d:68,h:S.eco===2?16:56,m:"card",grow:1});
         const lad=S.eco>=1?seq(3,i=>part("bar","ld"+i,-110+i*56,115,{w:44,d:36,h:48-i*14,m:"green"})):[];
         const fish=part("pack","fsh",160,115,{w:42,d:28,h:22,m:S.eco>=1?"green":"bad",text:"어류",fs:13});
         return {B:[sed,d,...lad,fish],L:[above(sed,S.eco===2?"모래 배출됨":"퇴적물 쌓임",{tone:S.eco===2?"ok":"bad"}),under(d,"수력 댐"),under(fish,S.eco>=1?"어도로 이동":"길이 막힘",{tone:S.eco>=1?"ok":"bad"})],W:S.eco>=1?[{p:[[130,115,18],[40,115,24],[-125,115,52],[-165,50,52]],tone:"acc",flow:go2(1.8,"green",2)}]:[{p:[[130,115,12],[45,115,12]],tone:"cut"}],V:[[-210,-20,130],[160,130,0]]};
       }},
      {n:"양수 발전",k:"직접 해보기",h:"남는 전기로 물을 올려 저장해요",
       b:`<p>전기가 남을 때 물을 위로 퍼 올리고, 모자랄 때 내려 발전하는 <b>양수 발전</b>이에요.</p>`,
       c:S=>{ const out=Math.round(S.pin*.78); return ctl(picks("운전 모드","pump",["끌어올림","내려 발전"],S.pump)+range("넣은 전기","pin",S.pin,20,100,20,`약 ${S.pin} MWh`,"20 MWh","100 MWh"))+`<p>${S.pump?`약 <b>${out} MWh</b>를 돌려받아요. 왕복 효율은 약 75~80%예요.`:`약 ${S.pin} MWh로 물을 채워 두면 나중에 약 ${out} MWh를 얻어요.`}</p>`; },
       r:`낮에 남는 태양광을 저녁으로 옮기는 데 잘 어울려요. 4장에서 다른 저장 방식과 견줘 봐요.`,
       scene:S=>{
         const up=S.pump===0, out=Math.round(S.pin*.78);
         const top=part("power2Dam","up",-230,0,{w:152,d:106,h:124,lvl:.25+S.pin/100*.7,fl:.75,rev:up});
         const g=part("tower","grid",20,0,{w:94,d:84,h:118,m:up?"sun":"green"});
         const m=part("bar","en",230,0,{w:68,d:54,h:14+(up?S.pin:out)*1.3,m:up?"sun":"acc",grow:1});
         return {B:[top,g,m],L:[above(top,up?"끌어올리는 중":"발전 중",{tone:"sun"}),under(top,"상부 저수지"),under(g,"전력망"),above(m,`약 ${up?S.pin:out} MWh`,{tone:up?"sun":"ok"}),under(m,up?"넣은 전기":"얻은 전기")],W:[{...link(top,g,{back:up}),flow:go2(1.2,up?"sun":"green",3)}],V:[[230,0,175]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 3: 바람 한 줄기에서 (WINDPOWER) ═════════ */
const WINDPOWER=(()=>{
  const RHO=1.225;
  // 바람 전체 에너지(MW): 0.5 * ρ * π * r² * v³
  const pWind=(r,v)=>0.5*RHO*Math.PI*r*r*v**3/1e6;
  // 베츠 공식 Cp(a) = 4a(1-a)²
  const betz=a=>4*a*(1-a)*(1-a);
  // 3 MW급 풍력 터빈 출력 곡선 (시동 3, 정격 12, 종단 25 m/s)
  const curve=v=>v<3?0:v<12?3*((v-3)/9)**2.6:v<25?3:0;
  // 12구간 변동 바람 예시 (시드 난수)
  const GUST=(()=>{ const r=rng(42); return seq(12,()=>.15+r()*.82); })();
  const curvePts=seq(16,i=>curve(i*2));
  return {
    id:"windpower",title:"바람 한 줄기에서",sub:"보이지 않는 공기의 흐름이 얼마나 큰 전기가 되는지 계산해요.",legend:SIM,
    key:"풍력 바람 세제곱 베츠 한계 59% 날개 길이 출력 곡선 시동 종단 요 제어 해상 풍력 이용률",
    init:()=>({step:0,ws:8,ang:.3,slow:35,rad:40,wv:10,mis:0,loc:0}),
    acts:{spin:(S,dt)=>{ S.ang+=dt*(S.step===0?S.ws*.35:2.2); }},
    goals:[["풍속 세제곱의 힘",0],["베츠 한계 약 59%",1],["날개 길이와 면적",2],["출력 곡선과 안전 정지",3],["방향 맞추기와 해상 풍력",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const pw=pWind(40,S.ws); return [["풍속",S.ws+" m/s",0],["바람 에너지",`약 ${pw.toFixed(2)} MW`,0],["실제 전기 (40%)",`약 ${(pw*.4).toFixed(2)} MW`,1]]; }
      if(s===1){ const cp=betz(S.slow/100)*100; return [["늦춘 비율",S.slow+"%",0],["얻는 비율",`약 ${cp.toFixed(1)}%`,1],["이론 한계","약 59.3%",0]]; }
      if(s===2){ const A=Math.PI*S.rad*S.rad, pe=pWind(S.rad,8)*.4; return [["훑는 면적",`약 ${num(A)} m²`,0],["출력 (8 m/s)",`약 ${pe.toFixed(2)} MW`,1]]; }
      if(s===3){ const p=curve(S.wv); return [["풍속",S.wv+" m/s",0],["출력",`약 ${p.toFixed(2)} MW`,1],["상태",S.wv<3?"대기":S.wv>=25?"안전 정지":S.wv>=12?"정격 제한":"발전 중",1]]; }
      if(s===4){ const k=Math.cos(S.mis*Math.PI/180)**3; return [["어긋난 각도",S.mis+"°",0],["남은 출력",`약 ${Math.round(k*100)}%`,1]]; }
      if(s===5){ const v=S.loc?9:6.5, p=pWind(50,v)*.4; return [["평균 풍속",`약 ${v} m/s`,0],["예상 출력",`약 ${p.toFixed(2)} MW`,1]]; }
      return [["설비 용량","3.0 MW",0],["구간 평균",`약 ${(mean(GUST)*3).toFixed(1)} MW`,1]];
    },
    steps:[
      {n:"속도 세제곱",k:"직접 해보기",h:"풍속이 두 배면 힘은 여덟 배예요",
       b:`<p>반지름 40 m 원을 지나는 바람 에너지는 <b>0.5 × 밀도 × 면적 × 풍속³</b>이에요.</p>`,
       c:S=>{ const pw=pWind(40,S.ws), el=pw*.4; return ctl(range("바람 속도 (v)","ws",S.ws,3,14,1,S.ws+" m/s","3 m/s","14 m/s")+playBtn("spin","날개 돌리기",16))+`<p>바람 힘 약 <b>${pw.toFixed(2)} MW</b> 중 약 40%인 약 <b>${el.toFixed(2)} MW</b>가 전기가 돼요. ${S.ws>=10?"풍속이 오를수록 출력이 확 커져요.":"4 m/s와 8 m/s를 비교해 보세요."}</p>`; },
       r:`속도가 2배면 지나가는 공기 양이 2배, 운동 에너지가 4배라서 2 × 4 = 8배예요.`,
       scene:S=>{
         const el=pWind(40,S.ws)*.4, t=part("power2Wind","wt",-90,0,{ang:S.ang,span:.95});
         const b=part("bar","pw",175,0,{w:74,d:64,h:Math.max(8,el*48),m:"acc",grow:1});
         const W=seq(3,i=>({p:[[-260,-40+i*40,95],[-165,-40+i*40,95]],tone:S.ws>=11?"sun":"acc",arrow:1}));
         return {B:[t,b],L:[under(t,`풍속 ${S.ws} m/s`),above(b,`약 ${el.toFixed(2)} MW`,{tone:"sun"}),under(b,"전기 출력")],W,V:[[175,0,210]]};
       }},
      {n:"59% 한계",k:"직접 해보기",h:"바람을 다 멈추면 뒤가 막혀요",
       b:`<p>바람을 100% 멈추면 뒤 공기가 못 빠져나가 새 바람이 막혀요. 얼마나 늦출 때 가장 클까요?</p>`,
       c:S=>{ const a=S.slow/100, cp=betz(a)*100; return ctl(range("바람을 늦추는 비율","slow",S.slow,5,90,5,S.slow+"%","5%","90%"))+`<p>얻는 몫은 약 <b>${cp.toFixed(1)}%</b>예요. ${S.slow>=30&&S.slow<=35?"약 3분의 1 늦출 때 최대(약 <b>59.3%</b>)예요!":S.slow<30?"바람이 그냥 지나가요. 더 늦춰 보세요.":"너무 막혀서 지나가는 공기가 줄었어요."}</p>`; },
       r:`이론 한계를 <b>베츠 한계</b>(약 59.3%)라 해요. 실제 발전기는 보통 약 35~45%를 얻어요.`,
       scene:S=>{
         const cp=betz(S.slow/100)*100, best=S.slow>=30&&S.slow<=35;
         const t=part("power2Wind","wt",-40,0,{span:.9,st:S.slow>75?"bad":"ok"});
         const b=part("bar","cp",190,0,{w:72,d:62,h:Math.max(8,cp*2.9),m:best?"green":S.slow>65?"bad":"sun",grow:1});
         const W=[{p:[[-250,0,105],[-110,0,105]],tone:"acc",arrow:1},{p:[[25,0,105],[95,0,105]],tone:S.slow>70?"bad":"mute",arrow:1}];
         return {B:[t,b],L:[under(t,"풍력 발전기"),above(b,`약 ${cp.toFixed(1)}%`,{tone:best?"ok":S.slow>70?"bad":"sun"}),under(b,"얻는 비율")],W,V:[[190,0,195]]};
       }},
      {n:"날개 길이",k:"직접 해보기",h:"날개가 두 배 길면 출력은 네 배예요",
       b:`<p>날개가 한 바퀴 돌며 훑는 원의 넓이는 <b>π × 반지름²</b>이에요. 바람 8 m/s에서 날개 길이를 늘려 보세요.</p>`,
       c:S=>{ const A=Math.PI*S.rad*S.rad, p=pWind(S.rad,8)*.4, r2=(S.rad/20)**2; return ctl(range("날개 길이 (반지름)","rad",S.rad,20,80,10,S.rad+" m","20 m","80 m"))+`<p>훑는 넓이는 약 <b>${num(A)} m²</b>, 출력은 약 <b>${p.toFixed(2)} MW</b>예요. 20 m 날개보다 <b>${r2.toFixed(r2%1?2:0)}배</b>예요.</p>`; },
       r:`그래서 최신 해상 풍력기는 날개 한 개 길이가 100 m를 넘기도 해요. 대신 운반과 튼튼한 기둥이 큰 과제가 돼요.`,
       scene:S=>{
         const p=pWind(S.rad,8)*.4, t=part("power2Wind","wt",-100,0,{span:.55+(S.rad-20)/60*.68});
         const b=part("bar","pr",165,0,{w:74,d:64,h:Math.max(8,p*68),m:"sun",grow:1});
         return {B:[t,b],L:[under(t,`날개 ${S.rad} m`),above(b,`약 ${p.toFixed(2)} MW`,{tone:"sun"}),under(b,"출력 (8 m/s)")],V:[[165,0,195]]};
       }},
      {n:"안전 정지",k:"직접 해보기",h:"너무 약해도, 너무 세도 멈춰요",
       b:`<p>풍력 발전기는 바람 세기마다 다르게 움직여요. <b>출력 곡선</b>을 따라 풍속을 올려 보며 구간별 동작을 확인해 보세요.</p>`,
       c:S=>{ const p=curve(S.wv); return ctl(range("바람 속도","wv",S.wv,0,30,1,S.wv+" m/s","0 m/s","30 m/s"))+`<p>${S.wv<3?"3 m/s 미만은 마찰을 이기지 못해 돌지 않아요 (<b>시동 풍속</b> 전).":S.wv<12?`풍속이 오를수록 출력이 가파르게 커져 약 <b>${p.toFixed(2)} MW</b>예요.`:S.wv<25?"날개 각도를 비틀어 최대 출력(약 <b>3.0 MW</b>)을 넘지 않게 지켜요.":"태풍급 바람(25 m/s 이상)엔 날개를 세우고 <b>브레이크로 멈춰</b> 설비를 지켜요."}</p>`; },
       r:`25 m/s처럼 멈추는 기준을 종단 풍속이라고 해요. 세게 분다고 무조건 더 많이 만드는 게 아니에요.`,
       scene:S=>{
         const idx=Math.min(15,Math.round(S.wv/2)), st=S.wv<3?"off":S.wv>=25?"bad":S.wv>=12?"busy":"ok";
         const t=part("power2Wind","wt",-250,0,{w:92,d:92,h:158,span:.88,st,ang:S.wv>=25?0:S.wv*.5});
         const B=chart(curvePts,{x:-65,sp:26,w:20,d:54,unit:48,id:"cv",lag:8,tone:i=>i===idx?(S.wv>=25?"bad":"sun"):i*2>=25?"off":"acc"});
         return {B:[t,...B],L:[under(t,S.wv>=25?"안전 정지!":S.wv<3?"대기 중":`약 ${curve(S.wv).toFixed(1)} MW`,{tone:S.wv>=25?"bad":S.wv<3?"mute":"ok"}),above(B[idx],`${S.wv} m/s`,{tone:S.wv>=25?"bad":"sun"})],V:[[140,0,185]]};
       }},
      {n:"방향 맞추기",k:"직접 해보기",h:"바람을 정면으로 바라봐야 해요",
       b:`<p>바람 방향은 수시로 바뀌어요. 머리 부분이 바람과 어긋나면, 정면으로 들어오는 바람 속도가 줄어 출력이 크게 떨어져요.</p>`,
       c:S=>{ const k=Math.cos(S.mis*Math.PI/180)**3; return ctl(range("바람과 어긋난 각도","mis",S.mis,0,75,15,S.mis+"°","정면 0°","75°"))+`<p>정면일 때보다 약 <b>${Math.round(k*100)}%</b>만 나와요. ${S.mis===0?"바람을 정면으로 받아 효율이 가장 좋아요.":S.mis<=30?"30°만 어긋나도 출력이 약 3분의 1 넘게 줄어요.":"옆으로 비스듬히 스쳐 지나가 거의 못 돌려요."}</p>`; },
       r:`꼭대기의 풍향계가 방향을 재고 모터가 머리를 돌려 맞춰요. 이걸 <b>요(yaw) 제어</b>라고 해요.`,
       scene:S=>{
         const k=Math.cos(S.mis*Math.PI/180)**3, t=part("power2Wind","wt",-100,0,{span:.92,yaw:S.mis/75});
         const b=part("bar","ym",165,0,{w:74,d:64,h:Math.max(8,k*165),m:k>.7?"green":k>.35?"sun":"bad",grow:1});
         const W=[{p:[[-260,-30,100],[-170,-30,100]],tone:"acc",arrow:1},{p:[[-260,30,100],[-170,30,100]],tone:"acc",arrow:1}];
         return {B:[t,b],L:[under(t,`어긋남 ${S.mis}°`),above(b,`약 ${Math.round(k*100)}%`,{tone:k>.7?"ok":k>.35?"sun":"bad"}),under(b,"남은 출력")],W,V:[[165,0,190]]};
       }},
      {n:"바다 위 풍력",k:"직접 해보기",h:"바다는 바람이 더 세고 고른 편이에요",
       b:`<p>바다에는 산과 건물이 없어 바람이 더 세요. 50 m 날개 발전기를 육지와 바다에 놓아 보세요.</p>`,
       c:S=>{ const v=S.loc?9:6.5, p=pWind(50,v)*.4; return ctl(picks("설치하는 곳","loc",["육지 (약 6.5 m/s)","바다 위 (약 9 m/s)"],S.loc))+`<p>${S.loc?`출력은 약 <b>${p.toFixed(2)} MW</b>(2.6배 넘게)예요. 대신 바다 공사와 해저 전선 비용이 커요.`:`평균 약 <b>${p.toFixed(2)} MW</b>예요. 수리는 쉽지만 소음과 땅을 함께 풀어야 해요.`}</p>`; },
       r:`바닷바람의 날씨 원리는 earth 앱에서 볼 수 있어요. 깊은 바다엔 물 위에 띄우는 방식도 써요.`,
       scene:S=>{
         const sea=S.loc, p=pWind(50,sea?9:6.5)*.4;
         const t=part("power2Wind","wt",-130,0,{w:116,d:116,h:182,sea,span:sea?1.05:.85});
         const b=part("bar","op",140,-50,{w:72,d:62,h:16+p*48,m:sea?"acc":"teal",grow:1});
         const g=part("tower","sh",180,100,{w:78,d:70,h:96});
         return {B:[t,b,g],L:[under(t,sea?"해상 풍력":"육상 풍력"),above(b,`약 ${p.toFixed(2)} MW`,{tone:"sun"}),under(g,"육지 전력망")],W:[{...link(t,g,{at:20}),flow:go2(sea?1:1.8,"sun",3)}],V:[[140,-50,190]]};
       }},
      {n:"바람 없는 날",k:"개념",h:"바람은 늘 일정하게 불지 않아요",legend:EX,
       b:`<p>3 MW 풍력 발전기라도 바람이 잠잠한 시간과 센 시간이 섞여 있어, 1년 평균 출력은 보통 최대 용량의 <b>약 25~45%</b> 수준이에요.</p><p>그래서 여러 지역에 나눠 세워 바람이 동시에 멎을 가능성을 줄이고, 다른 발전소나 저장 장치와 함께 운영해요.</p>`,
       r:`실제 생산량을 설비 용량으로 나눈 비율을 <b>이용률</b>이라고 해요. 바다 위 발전기가 육지보다 이용률이 높은 편이에요.`,
       scene:()=>{
         const B=chart(GUST.map(x=>x*3),{sp:42,w:32,d:58,unit:54,id:"gs",lag:20,tone:i=>GUST[i]<.35?"off":GUST[i]>.75?"sun":"acc"});
         const avg=mean(GUST)*3;
         return {B,L:[above(B[2],"바람 잠잠",{tone:"mute"}),above(B[8],`평균 약 ${avg.toFixed(1)} MW`,{tone:"sun"}),{id:"cap",x:0,y:62,z:0,dy:26,text:"설비 용량 3.0 MW의 시간별 변화",tone:"mute"}],V:[[0,0,185]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 4: 빛이 전기가 되는 곳 (SOLARCELL) ═════════ */
const SOLARCELL=(()=>{
  const V0=0.6; // 실리콘 전지 1장 대략 전압(V)
  return {
    id:"solarcell",title:"빛이 전기가 되는 곳",sub:"움직이는 날개 없이 햇빛만으로 전기가 만들어지는 속을 봐요.",legend:SIM,
    key:"태양전지 반도체 N형 P형 광전 효과 직렬 병렬 효율 온도 계수 직류 교류 인버터",
    init:()=>({step:0,irr:800,csz:1,ser:6,par:2,peff:21,temp:25}),
    goals:[["N형·P형 반도체와 빛",1],["직렬과 병렬 계산",3],["효율과 온도의 영향",5],["직류를 교류로 바꾸는 인버터",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["위층","N형 (전자 많음)",0],["아래층","P형 (빈자리 많음)",0]];
      if(s===1){ const I=S.irr*.0088; return [["일사량",S.irr+" W/m²",0],["전류",`약 ${I.toFixed(1)} A`,1],["출력",`약 ${(V0*I).toFixed(1)} W`,1]]; }
      if(s===2){ const a=S.csz?250:50, I=a*S.irr*.21/(10000*V0); return [["전압","약 0.6 V",0],["전류",`약 ${I.toFixed(1)} A`,1],["출력",`약 ${(V0*I).toFixed(1)} W`,1]]; }
      if(s===3){ const v=S.ser*V0, I=S.par*8; return [["전압",`약 ${v.toFixed(1)} V`,1],["전류",`약 ${I} A`,1],["출력",`약 ${Math.round(v*I)} W`,1]]; }
      if(s===4) return [["받는 빛","1,000 W/m²",0],["전기",`약 ${S.peff*10} W`,1],["열·손실",`약 ${(100-S.peff)*10} W`,0]];
      if(s===5){ const p=400*(1-.004*(S.temp-25)); return [["패널 온도",S.temp+"°C",0],["출력",`약 ${Math.round(p)} W`,1]]; }
      return [["패널 출력","직류 (DC)",0],["인버터 뒤","교류 (AC 60Hz)",1]];
    },
    steps:[
      {n:"반도체 둘",k:"개념",h:"성질이 다른 반도체 둘을 붙여요",legend:EX,
       b:`<p>태양전지는 전자가 남는 <b>N형 반도체</b>와 빈자리가 남는 <b>P형 반도체</b>를 맞붙여 만들어요.</p><p>둘이 만나는 얇은 경계에는 전자를 한쪽으로만 밀어내는 보이지 않는 언덕이 생겨요.</p>`,
       r:`대부분 모래에서 뽑아낸 실리콘(규소)으로 만들어요. 움직이는 부품이 없어서 조용하고 수명이 길어요.`,
       scene:()=>{
         const p=part("bar","p",0,0,{w:230,d:150,h:46,m:"violet"});
         const j=part("bar","j",0,0,{z:46,w:230,d:150,h:12,m:"sun"});
         const n=part("bar","n",0,0,{z:58,w:230,d:150,h:34,m:"acc"});
         return {B:[p,j,n],L:[above(n,"N형 반도체 (전자 많음)",{tone:"sun"}),{id:"jl",x:175,y:0,z:52,dy:0,text:"경계면 (한쪽 방향 언덕)",tone:"ok"},under(p,"P형 반도체 (빈자리)")],V:[[220,0,120]]};
       }},
      {n:"빛이 밀어요",k:"직접 해보기",h:"햇빛이 전자를 튕겨 내 전류가 흘러요",
       b:`<p>햇빛이 실리콘에 부딪히면 갇혀 있던 전자가 튀어나와요. 경계면의 언덕이 전자를 바깥 전선으로 밀어 보내면 <b>전류</b>가 흘러요.</p>`,
       c:S=>{ const I=S.irr*.0088; return ctl(range("햇빛 세기 (일사량)","irr",S.irr,0,1000,200,S.irr+" W/m²","어두움 0","맑은 정오 1,000"))+`<p>${S.irr?`빛이 셀수록 튀어나오는 전자가 늘어나요. 전류 약 <b>${I.toFixed(1)} A</b>, 출력 약 <b>${(V0*I).toFixed(1)} W</b>예요.`:"빛이 없으면 전자가 움직이지 않아 전류도 0 A예요."}</p>`; },
       r:`빛이 전기를 만드는 이 현상을 <b>광전 효과</b>(광기전력 효과)라고 해요.`,
       scene:S=>{
         const on=S.irr>0, nRays=Math.round(S.irr/200);
         const p=part("bar","p",-100,0,{w:160,d:110,h:36,m:"violet"});
         const n=part("bar","n",-100,0,{z:36,w:160,d:110,h:24,m:on?"acc":"off"});
         const m=part("monitor","ld",170,0,{icon:"bolt",st:on?"ok":"off",c:on?"#ffd166":"#6b7280"});
         const W=seq(nRays,i=>({p:[[-155+i*28,0,165],[-155+i*28,0,70]],tone:"sun",arrow:1}));
         W.push({p:[[-20,0,50],[60,0,50],[100,0,50]],tone:on?"acc":"mute",flow:on?go2(Math.max(.7,2.2-S.irr/600),"sun",3):null});
         W.push({p:[[100,0,15],[-20,0,15]],tone:"mute"});
         return {B:[p,n,m],L:[under(p,"태양전지 단면"),above(m,on?`약 ${(V0*S.irr*.0088).toFixed(1)} W`:"전류 없음",{tone:on?"ok":"mute"}),under(m,"전기를 쓰는 곳")],W,V:[[-100,0,185]]};
       }},
      {n:"전지 한 장",k:"직접 해보기",h:"전압은 같고 전류는 넓이에 비례해요",
       b:`<p>실리콘 전지 한 장의 전압은 <b>약 0.6 V</b>로 거의 같아요. 넓이와 빛이 커질수록 <b>전류</b>가 늘어요.</p>`,
       c:S=>{ const a=S.csz?250:50, I=a*S.irr*.21/(10000*V0); return ctl(picks("전지 넓이","csz",["작은 조각 (50 cm²)","보통 전지 (250 cm²)"],S.csz)+range("일사량","irr",S.irr,200,1000,200,S.irr+" W/m²","흐림","맑음"))+`<p>전압 약 <b>0.6 V</b>, 전류 약 <b>${I.toFixed(1)} A</b>예요. 건전지(1.5 V)보다 전압이 작아 이어 써요.</p>`; },
       r:`실제 패널 한 판에는 이런 전지 60장 안팎이 촘촘히 이어져 들어 있어요.`,
       scene:S=>{
         const a=S.csz?250:50, I=a*S.irr*.21/(10000*V0);
         const p=part("power2Panel","cell",-200,0,{w:S.csz?126:78,d:S.csz?96:64,h:84,deg:20,glow:S.irr/1000});
         const bv=part("bar","bv",25,0,{w:62,d:54,h:48,m:"sun",grow:1});
         const bi=part("bar","bi",220,0,{w:62,d:54,h:Math.max(10,I*17),m:"acc",grow:1});
         return {B:[p,bv,bi],L:[under(p,S.csz?"250 cm² 전지":"50 cm² 전지"),above(bv,"약 0.6 V",{tone:"sun"}),under(bv,"전압 (일정)"),above(bi,`약 ${I.toFixed(1)} A`),under(bi,"전류")],V:[[220,0,185]]};
       }},
      {n:"직렬과 병렬",k:"직접 해보기",h:"직렬은 전압, 병렬은 전류가 늘어요",
       b:`<p>한 장(약 0.6 V, 8 A)을 한 줄(<b>직렬</b>)로 이으면 전압이, 여러 줄(<b>병렬</b>)이면 전류가 더해져요.</p>`,
       c:S=>{ const v=S.ser*V0, I=S.par*8, p=v*I; return ctl(range("직렬 (한 줄 장수)","ser",S.ser,1,10,1,S.ser+"장","1장","10장")+range("병렬 (줄 수)","par",S.par,1,4,1,S.par+"줄","1줄","4줄"))+`<p>약 <b>${v.toFixed(1)} V</b> × 약 <b>${I} A</b> = 약 <b>${Math.round(p)} W</b> (모두 ${S.ser*S.par}장).</p>`; },
       r:`지붕 패널 한 판(60장 직렬)은 약 36 V를 내고, 여러 판을 다시 직렬로 묶어 수백 V로 올려요.`,
       scene:S=>{
         const cols=Math.min(5,S.ser), B=[], v=S.ser*V0, I=S.par*8;
         for(let r=0;r<S.par;r++) for(let c=0;c<cols;c++) B.push(part("pack","c"+r+"_"+c,-245+c*46,(r-(S.par-1)/2)*50,{w:36,d:32,h:18,m:"navy"}));
         const bv=part("bar","sv",90,0,{w:62,d:54,h:12+v*22,m:"sun",grow:1});
         const bi=part("bar","si",255,0,{w:62,d:54,h:12+I*4.5,m:"acc",grow:1});
         return {B:[...B,bv,bi],L:[{id:"cnt",x:-155,y:((S.par-1)/2)*50+20,z:0,dy:36,text:`직렬 ${S.ser} × 병렬 ${S.par}`,tone:"mute"},above(bv,`약 ${v.toFixed(1)} V`,{tone:"sun"}),under(bv,"전압"),above(bi,`약 ${I} A`),under(bi,"전류")],V:[[255,0,185]]};
       }},
      {n:"약 20% 효율",k:"직접 해보기",h:"햇빛의 약 5분의 1이 전기가 돼요",
       b:`<p>맑은 날 1 m²에 약 1,000 W의 햇빛이 와요. 실리콘 패널은 보통 <b>약 20%대</b>를 전기로 바꿔요.</p>`,
       c:S=>{ const el=S.peff*10, ref=100, heat=1000-el-ref; return ctl(range("패널 효율","peff",S.peff,15,28,1,S.peff+"%","15%","28%"))+`<p>전기 약 <b>${el} W</b>, 열 약 <b>${heat} W</b>, 반사 약 ${ref} W예요. ${S.peff>=25?"고효율 신기술 수준이에요.":"실리콘 한 겹의 이론 상한은 약 30% 안팎이에요."}</p>`; },
       r:`약한 빛은 통과하고 센 빛의 남는 에너지는 열이 돼요. 그래서 여러 층을 겹치는 연구도 해요.`,
       scene:S=>{
         const el=S.peff*10, heat=900-el;
         const p=part("power2Panel","pn",-235,0,{deg:25,glow:1});
         const b1=part("bar","el",-20,0,{w:64,d:54,h:el*.18,m:"green",grow:1});
         const b2=part("bar","ht",125,0,{w:64,d:54,h:heat*.18,m:"bad",grow:1});
         const b3=part("bar","rf",265,0,{w:64,d:54,h:100*.18,m:"steel",grow:1});
         return {B:[p,b1,b2,b3],L:[above(p,"1,000 W 햇빛"),under(b1,`전기 약 ${el} W`,{tone:"ok"}),above(b2,`열 약 ${heat} W`,{tone:"bad"}),under(b3,"반사 약 100 W",{tone:"mute"})],V:[[125,0,175]]};
       }},
      {n:"온도와 전압",k:"직접 해보기",h:"패널이 뜨거워지면 전압이 내려가요",
       b:`<p>태양광은 더울수록 잘 나올 것 같지만, 실은 반대예요. 패널 온도가 25°C에서 1°C 오를 때마다 출력이 <b>약 0.4%씩</b> 줄어요.</p>`,
       c:S=>{ const p=400*(1-.004*(S.temp-25)), d=Math.round((p/400-1)*100); return ctl(range("패널 온도","temp",S.temp,15,75,5,S.temp+"°C","서늘 15°C","뜨거움 75°C"))+`<p>기준 400 W 패널이 약 <b>${Math.round(p)} W</b>(${d>=0?"+"+d:d}%)를 내요. ${S.temp>=55?"한여름 지붕 위는 60°C를 넘어 출력이 꽤 줄어들어요.":"햇빛은 밝고 바람이 선선한 봄·가을에 효율이 잘 나와요."}</p>`; },
       r:`그래서 패널 뒤로 공기가 잘 통하게 띄워 설치해요. 물 위에 띄우는 수상 태양광도 열을 식히는 효과가 있어요.`,
       scene:S=>{
         const p=400*(1-.004*(S.temp-25)), hot=S.temp>=50?1:0;
         const pn=part("power2Panel","pn",-165,0,{deg:30,hot,glow:1});
         const bt=part("bar","bt",65,0,{w:64,d:54,h:20+S.temp*2,m:S.temp>=55?"bad":S.temp>=35?"sun":"teal",grow:1});
         const bp=part("bar","bp",210,0,{w:64,d:54,h:p*.4,m:"acc",grow:1});
         return {B:[pn,bt,bp],L:[under(pn,hot?"열이 쌓였어요":"적당한 온도",{tone:hot?"bad":"mute"}),above(bt,`${S.temp}°C`,{tone:hot?"bad":"sun"}),under(bt,"패널 온도"),above(bp,`약 ${Math.round(p)} W`,{tone:"ok"}),under(bp,"출력")],V:[[210,0,195]]};
       }},
      {n:"직류에서 교류로",k:"개념",h:"집에서 쓰려면 인버터를 거쳐요",legend:EX,
       b:`<p>태양전지는 한 방향으로만 흐르는 <b>직류(DC)</b>를 만들어요. 하지만 집 콘센트와 전력망은 방향이 바뀌는 <b>교류(AC)</b>를 써요.</p><p>중간에 <b>인버터</b>가 직류를 60Hz 교류로 바꿔 줘요. 이 과정에서 약 2~5%의 작은 손실이 생겨요.</p>`,
       r:`인버터는 날씨에 따라 전압과 전류의 가장 좋은 조합(최대 출력점)을 계속 찾아 주는 두뇌 역할도 해요.`,
       scene:()=>{
         const pn=part("power2Panel","pn",-245,0,{deg:30,glow:1});
         const inv=part("hub","inv",0,0,{m:"sun",icon:"bolt",w:108,d:92,h:44});
         const hm=part("tower","hm",245,0,{m:"acc",w:94,d:86,h:122});
         return {B:[pn,inv,hm],L:[above(pn,"직류 (DC)",{tone:"sun"}),under(pn,"태양광 패널"),above(inv,"변환 효율 약 96%",{tone:"ok"}),under(inv,"인버터"),above(hm,"교류 (AC 60Hz)"),under(hm,"집·전력망")],W:[{...link(pn,inv),flow:go2(1.4,"sun",3)},{...link(inv,hm),flow:go2(1.2,"acc",3)}]};
       }}
    ]
  };
})();

/* ═════════ 레슨 5: 어디에 어떻게 놓을까 (SOLARSITE) ═════════ */
const SOLARSITE=(()=>{
  const SEA=[["여름 (해 약 76°)",76],["봄·가을 (해 약 53°)",53],["겨울 (해 약 30°)",30]];
  const rad=d=>d*Math.PI/180;
  // 정오 직사광선 기준(1000 W/m², 효율 20% 1 m² 패널 -> 최대 약 200 W)
  const tiltW=(alt,tilt)=>200*Math.max(0,Math.cos(rad((90-alt)-tilt)));
  // 5시~20시 3 kW 가정용 태양광 하루 곡선(kW)
  const DAY=seq(16,i=>{ const h=5+i; return h<=6||h>=18?0:2.55*Math.pow(Math.sin(Math.PI*(h-6)/12),1.3); });
  const DAYSUM=DAY.reduce((a,b)=>a+b,0);
  const SKY=[["맑은 날",1,"직사광선이 그대로 닿아 정격에 가까운 출력이 나와요."],["구름 조금",.45,"구름이 해를 가리면 출력이 절반 안팎으로 뚝 내려가요."],["흐리고 비",.15,"직사광선은 없지만 하늘에 퍼진 <b>산란광</b>으로 조금은 나와요."]];
  const SURF=[["깨끗함",1,"빛이 유리를 잘 통과해 제 출력을 모두 내요."],["먼지 쌓임",.85,"먼지나 꽃가루가 얇게 덮여도 출력이 약 15% 안팎 줄어요."],["눈이 덮임",.1,"두꺼운 눈은 빛을 거의 막아요. 기울어진 판은 녹으면 미끄러져 내려요."]];
  return {
    id:"solarsite",title:"어디에 어떻게 놓을까",sub:"같은 패널도 각도와 그림자, 날씨에 따라 발전량이 크게 달라져요.",legend:SIM,
    key:"태양광 남중 고도 설치 각도 그림자 바이패스 다이오드 이격 거리 하루 발전량 구름 먼지",
    init:()=>({step:0,sea:1,tilt:35,shd:0,gap:2.0,hr:12,sky:0,surf:0}),
    goals:[["계절별 해의 높이와 각도",1],["그림자 한 장의 영향",2],["줄 사이 거리 계산",3],["하루 곡선과 날씨·청소",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const alt=SEA[S.sea][1]; return [["정오 해 높이",`약 ${alt}°`,0],["평평한 땅 일사량",`약 ${Math.round(1000*Math.sin(rad(alt)))} W/m²`,1]]; }
      if(s===1){ const alt=SEA[S.sea][1], w=tiltW(alt,S.tilt); return [["해 높이",`약 ${alt}°`,0],["기울기",S.tilt+"°",0],["출력 (1 m²)",`약 ${Math.round(w)} W`,1]]; }
      if(s===2){ const w=[1600,400,1200][S.shd]; return [["4장 합계",`약 ${num(w)} W`,1],["상태",["정상","한 줄 막힘","1장만 우회"][S.shd],1]]; }
      if(s===3){ const ov=Math.max(0,(1.73-S.gap)/1.73); return [["겨울 정오 그림자","약 1.7 m",0],["뒷줄 가림",ov?`약 ${Math.round(ov*100)}%`:"없음",1]]; }
      if(s===4){ const h=S.hr, p=DAY[h-5]; return [["시각",h+"시",0],["지금 출력",`약 ${p.toFixed(2)} kW`,1],["하루 합계",`약 ${DAYSUM.toFixed(1)} kWh`,0]]; }
      if(s===5){ const [,k]=SKY[S.sky]; return [["하늘",SKY[S.sky][0],0],["일사량",`약 ${Math.round(1000*k)} W/m²`,0],["출력",`약 ${Math.round(400*k)} W`,1]]; }
      const [,k]=SURF[S.surf]; return [["표면",SURF[S.surf][0],0],["400 W 패널 출력",`약 ${Math.round(400*k)} W`,1]];
    },
    steps:[
      {n:"해의 높이",k:"직접 해보기",h:"계절마다 해의 높이가 달라요",
       b:`<p>한국(북위 약 37°) 정오의 해는 여름엔 약 76°, 겨울엔 약 30°예요. 평평한 바닥이 받는 빛을 비교해 보세요.</p>`,
       c:S=>{ const alt=SEA[S.sea][1], ir=Math.round(1000*Math.sin(rad(alt))); return ctl(picks("계절","sea",SEA.map(x=>x[0]),S.sea))+`<p>1,000 × sin(${alt}°) ≈ <b>약 ${ir} W/m²</b>예요. ${S.sea===2?"겨울엔 빛이 비스듬히 퍼져 절반쯤으로 줄어요.":"해가 높을수록 빛이 좁은 넓이에 모여요."}</p>`; },
       r:`해가 남쪽 하늘을 지나므로 북반구에선 패널을 남쪽으로 놓는 게 기본이에요.`,
       scene:S=>{
         const alt=SEA[S.sea][1], r=rad(alt), sy=-Math.cos(r)*170, sz=45+Math.sin(r)*175, ir=1000*Math.sin(r);
         const sun=part("clock","sun",-90,sy,{z:sz,w:54,d:54,h:54,t:.01});
         const pn=part("power2Panel","pn",-90,0,{deg:0,glow:ir/1000});
         const b=part("bar","ir",165,0,{w:74,d:64,h:ir*.17,m:"sun",grow:1});
         const W=[{p:[[-90,sy,sz],[-90,0,48]],tone:"sun",arrow:1},{p:[[-120,sy,sz],[-120,0,48]],tone:"sun",arrow:1}];
         return {B:[sun,pn,b],L:[under(pn,"평평한 패널 (0°)"),above(b,`약 ${Math.round(ir)} W/m²`,{tone:"sun"}),under(b,"받는 빛")],W,V:[[-90,-160,245],[165,0,195]]};
       }},
      {n:"설치 각도",k:"직접 해보기",h:"빛을 정면으로 받게 각도를 맞춰요",
       b:`<p>패널을 남쪽으로 기울여 비스듬한 빛을 정면으로 받아요. 계절마다 가장 큰 각도를 찾아보세요.</p>`,
       c:S=>{ const alt=SEA[S.sea][1], best=Math.round((90-alt)/5)*5, w=tiltW(alt,S.tilt); return ctl(picks("계절","sea",SEA.map(x=>x[0]),S.sea)+range("패널 기울기","tilt",S.tilt,0,75,5,S.tilt+"°","0°","75°"))+`<p>1 m² 출력 약 <b>${Math.round(w)} W</b>. ${Math.abs(S.tilt-best)<=5?`해(${alt}°)와 거의 수직이에요!`:`이 계절엔 약 <b>${best}°</b> 부근이 최대예요.`}</p>`; },
       r:`고정식 패널은 사계절 평균을 노려 위도와 비슷한 약 30~35°로 놓아요.`,
       scene:S=>{
         const alt=SEA[S.sea][1], r=rad(alt), w=tiltW(alt,S.tilt), best=Math.abs((90-alt)-S.tilt)<=7;
         const pn=part("power2Panel","pn",-110,0,{deg:S.tilt,glow:w/200});
         const b=part("bar","tw",165,0,{w:74,d:64,h:Math.max(8,w*.88),m:best?"green":"sun",grow:1});
         const dy=Math.cos(r)*120, dz=Math.sin(r)*120;
         const W=[-25,0,25].map(dx=>({p:[[-110+dx,-dy,55+dz],[-110+dx,0,55]],tone:"sun",arrow:1}));
         return {B:[pn,b],L:[under(pn,`기울기 ${S.tilt}°`),above(b,`약 ${Math.round(w)} W`,{tone:best?"ok":"sun"}),under(b,"1 m² 출력")],W,V:[[165,0,195],[-110,-120,185]]};
       }},
      {n:"그림자 한 장",k:"직접 해보기",h:"패널 한 곳의 그림자가 줄 전체를 막아요",legend:EX,
       b:`<p>400 W 패널 4장을 <b>직렬</b>로 이었어요(총 1,600 W). 호스 한 곳을 밟으면 전체 물줄기가 약해지듯, 한 장만 가려져도 줄 전체 전류가 떨어져요.</p>`,
       c:S=>ctl(picks("그림자 상황","shd",["그림자 없음","1장 가림 (우회 없음)","바이패스 다이오드 작동"],S.shd))+`<p>${["네 장 모두 맑은 빛을 받아 약 <b>1,600 W</b>가 나와요.","2번 패널이 25%로 줄자 나머지 3장까지 막혀 전체가 약 <b>400 W</b>로 떨어져요.","<b>바이패스 다이오드</b>가 가려진 2번을 건너뛰게 해 나머지 3장이 약 <b>1,200 W</b>를 지켜요."][S.shd]}</p>`,
       r:`가려진 전지가 버티다 뜨거워지는 ‘핫스팟’ 고장을 막기 위해서도 바이패스 다이오드를 꼭 넣어요.`,
       scene:S=>{
         const w=[1600,400,1200][S.shd];
         const ps=seq(4,i=>part("power2Panel","p"+i,-260+i*128,0,{w:98,d:78,h:76,deg:30,shd:S.shd&&i===1?.78:0,st:S.shd===1&&i===1?"bad":"ok"}));
         const b=part("bar","tot",265,0,{w:64,d:56,h:w*.1,m:S.shd===1?"bad":S.shd===2?"sun":"green",grow:1});
         const W=[link(ps[0],ps[1]),link(ps[1],ps[2]),link(ps[2],ps[3]),{...link(ps[3],b),flow:go2(S.shd===1?2.8:1.2,S.shd===1?"bad":"sun",S.shd===1?1:3)}];
         if(S.shd===2) W.push({p:[[-210,-58,20],[-132,-78,20],[-54,-58,20]],tone:"acc",arrow:1});
         return {B:[...ps,b],L:[under(ps[1],S.shd?"그림자 1장":"맑음",{tone:S.shd?"bad":"mute"}),above(b,`약 ${num(w)} W`,{tone:S.shd===1?"bad":"ok"}),under(b,"합계 출력")],W,V:[[265,0,185]]};
       }},
      {n:"사이 거리",k:"직접 해보기",h:"앞줄 그림자가 뒷줄을 가리지 않게 띄워요",
       b:`<p>길이 2 m 패널을 30°로 세우면 뒤쪽 높이가 <b>1 m</b>예요. 해가 가장 낮은 겨울 정오(약 30°)에는 그림자가 <b>1 ÷ tan(30°) ≈ 1.7 m</b> 뻗어요.</p>`,
       c:S=>{ const ov=Math.max(0,(1.73-S.gap)/1.73); return ctl(range("줄 사이 거리","gap",S.gap,1.0,4.0,.5,S.gap.toFixed(1)+" m","좁게 1.0 m","넓게 4.0 m"))+`<p>${ov?`거리가 1.7 m보다 좁아 뒷줄의 약 <b>${Math.round(ov*100)}%</b>가 앞줄 그림자에 가려요.`:S.gap<=2.5?"겨울 정오 그림자를 피했어요! 땅을 아끼면서 효율을 지키는 구간이에요.":"그림자는 없지만 빈 땅이 넓어져 같은 부지에 놓는 패널 수가 줄어요."}</p>`; },
       r:`현장에서는 오전 10시~오후 2시처럼 해가 더 낮을 때까지 계산해, 보통 높이의 2~2.5배 안팎으로 띄워요.`,
       scene:S=>{
         const ov=Math.max(0,(1.73-S.gap)/1.73), dx=110+S.gap*55;
         const f=part("power2Panel","fr",-150,0,{deg:30,glow:1});
         const sh=part("bar","sh",-150+105,0,{w:Math.round(1.73*55),d:74,h:4,m:"navy"});
         const bk=part("power2Panel","bk",-150+dx,0,{deg:30,shd:ov,glow:1});
         return {B:[sh,f,bk],L:[above(f,"앞줄 (높이 1 m)"),under(sh,"그림자 약 1.7 m",{tone:"mute"}),above(bk,ov?`뒷줄 약 ${Math.round(ov*100)}% 가림`:"가림 없음",{tone:ov?"bad":"ok"})],V:[[240,0,120]]};
       }},
      {n:"하루 곡선",k:"직접 해보기",h:"정오에 가장 높고 밤엔 0이에요",
       b:`<p>지붕 위 <b>3 kW</b> 태양광의 맑은 봄날 발전량이에요. 6시~18시에 종 모양 곡선이 그려져요.</p>`,
       c:S=>{ const p=DAY[S.hr-5]; return ctl(range("시각","hr",S.hr,5,20,1,S.hr+"시","5시","20시"))+`<p>${S.hr}시 출력 약 <b>${p.toFixed(2)} kW</b>, 하루 합계는 약 <b>${DAYSUM.toFixed(1)} kWh</b>예요.</p>`; },
       r:`낮에 남고 저녁엔 0이 되어 전력망 부담이 커져요. 4장에서 대처법을 배워요.`,
       scene:S=>{
         const i=S.hr-5, B=chart(DAY,{sp:34,w:26,d:58,unit:68,id:"dy",lag:10,tone:k=>k===i?"sun":DAY[k]>0?"acc":"off"});
         return {B,L:[above(B[i],`${S.hr}시 · 약 ${DAY[i].toFixed(2)} kW`,{tone:"sun"}),{id:"d1",x:B[1].x+13,y:58,z:0,dy:26,text:"6시",tone:"mute"},{id:"d7",x:B[7].x+13,y:58,z:0,dy:26,text:"12시",tone:"mute"},{id:"d13",x:B[13].x+13,y:58,z:0,dy:26,text:"18시",tone:"mute"}],V:[[0,0,195]]};
       }},
      {n:"구름 낀 날",k:"직접 해보기",h:"구름이 지나가면 출력이 출렁여요",
       b:`<p>구름 한 점만 해를 가려도 몇 초 만에 출력이 내려가요. 하늘 상태를 바꿔 400 W 패널을 살펴보세요.</p>`,
       c:S=>{ const [,k,tx]=SKY[S.sky]; return ctl(picks("하늘 상태","sky",SKY.map(x=>x[0]),S.sky))+`<p>약 <b>${Math.round(400*k)} W</b>(${Math.round(k*100)}%). ${tx}</p>`; },
       r:`구름이 생기는 원리는 earth 앱에서 봐요. 발전소는 위성으로 구름 이동을 예측해요.`,
       scene:S=>{
         const [,k]=SKY[S.sky], pn=part("power2Panel","pn",-120,0,{deg:30,glow:k});
         const b=part("bar","sk",165,0,{w:74,d:64,h:10+k*160,m:k>.7?"sun":k>.3?"acc":"steel",grow:1});
         const cl=S.sky?seq(S.sky+1,i=>part("pack","cl"+i,-160+i*48,-10,{z:125,w:66,d:46,h:24,m:S.sky===2?"navy":"white"})):[];
         return {B:[pn,...cl,b],L:[under(pn,SKY[S.sky][0]),above(b,`약 ${Math.round(400*k)} W`,{tone:k>.7?"sun":"mute"}),under(b,"패널 출력")],V:[[-120,0,175],[165,0,190]]};
       }},
      {n:"먼지와 눈",k:"직접 해보기",h:"유리가 덮이면 빛이 들어가지 못해요",
       b:`<p>패널 표면은 늘 깨끗해야 빛이 반도체까지 닿아요. 먼지나 눈이 쌓이면 출력이 얼마나 줄어드는지 비교해 보세요.</p>`,
       c:S=>{ const [,k,tx]=SURF[S.surf]; return ctl(picks("패널 표면","surf",SURF.map(x=>x[0]),S.surf))+`<p>400 W 패널이 약 <b>${Math.round(400*k)} W</b>(${Math.round(k*100)}%)를 내요. ${tx}</p>`; },
       r:`기울어진 패널은 비가 올 때 먼지가 어느 정도 씻겨 내려가요. 건조한 사막 발전소에서는 전용 청소 로봇을 쓰기도 해요.`,
       scene:S=>{
         const [,k]=SURF[S.surf], pn=part("power2Panel","pn",-120,0,{deg:30,dirty:S.surf,glow:1});
         const b=part("bar","sf",165,0,{w:74,d:64,h:10+k*160,m:k>.9?"green":k>.5?"sun":"bad",grow:1});
         return {B:[pn,b],L:[under(pn,SURF[S.surf][0]),above(b,`약 ${Math.round(400*k)} W`,{tone:k>.9?"ok":k>.5?"sun":"bad"}),under(b,"패널 출력")],V:[[165,0,190]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 6: 땅속의 열 (GEOTHERMAL) ═════════ */
const GEOTHERMAL=(()=>{
  // 깊이(km)에 따른 땅속 온도(°C): 보통 약 28°C/km, 화산 지대 약 90°C/km
  const gTemp=(dep,vol)=>Math.round(15+dep*(vol?90:28));
  // 증기 지열 발전소 대략 출력(MW): 120~260°C 구간
  const geoMW=t=>Math.max(1.5,((t-100)/160)**1.35*18);
  const SPOTS=[
    ["화산 섬 (240°C)",0,"지하 2 km에서 240°C 증기가 올라와요. 24시간 <b>증기 발전</b>에 딱 맞아요."],
    ["온천 도시 (75°C)",1,"발전하기엔 온도가 낮지만, 아파트와 온실을 데우는 <b>직접 난방</b>에 아주 좋아요."],
    ["학교 건물 (15°C)",2,"보통 땅속의 일정한 15°C를 <b>지열 히트펌프</b>로 끌어올려 냉난방에 써요."]
  ];
  const WAYS=["증기 발전","직접 난방","지열 히트펌프"];
  return {
    id:"geothermal",title:"땅속의 열",sub:"지구 깊은 곳에 쌓인 열을 꺼내 전기를 만들고 집을 데워요.",legend:SIM,
    key:"지열 지온 경사 화산 지대 저류층 증기 터빈 직접 난방 지열 히트펌프 재주입",
    init:()=>({step:0,dep:2.0,vol:0,gt:200,wt:80,reinj:1,spot:0,way:0}),
    goals:[["깊이에 따른 땅속 온도",0],["화산 지대와 증기 발전",2],["난방과 지열 히트펌프",4],["물 재주입과 알맞은 쓰임",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const t=gTemp(S.dep,S.vol); return [["깊이",S.dep.toFixed(1)+" km",0],["땅속 온도",`약 ${t}°C`,1]]; }
      if(s===1) return [["열원","마그마·뜨거운 암석",0],["저류층","고온·고압 지하수",1]];
      if(s===2) return [["땅속 물 온도",S.gt+"°C",0],["발전 출력",`약 ${geoMW(S.gt).toFixed(1)} MW`,1],["가동","24시간 가능",0]];
      if(s===3) return [["물 온도",S.wt+"°C",0],["어울리는 쓰임",S.wt>=120?"전기 발전·난방":S.wt>=80?"지역 난방·온실":"온실·온천",1]];
      if(s===4) return [["땅속 100 m","연중 약 15°C",0],["역할","여름 냉방·겨울 난방",1]];
      if(s===5) return [["20년 뒤 출력",S.reinj?"약 90% 유지":"약 35%로 감소",1],["지하수 압력",S.reinj?"안정":"떨어짐",1]];
      const ok=S.way===SPOTS[S.spot][1]; return [["장소",SPOTS[S.spot][0],0],["판정",ok?"알맞아요!":"다시 골라요",1]];
    },
    steps:[
      {n:"깊이와 온도",k:"직접 해보기",h:"땅속으로 내려갈수록 따뜻해져요",
       b:`<p>보통 1 km 내려갈 때마다 <b>약 25~30°C</b>씩 오르고, 화산 지대는 훨씬 빨리 뜨거워져요.</p>`,
       c:S=>{ const t=gTemp(S.dep,S.vol); return ctl(range("깊이","dep",S.dep,0,5,.5,S.dep.toFixed(1)+" km","0 km","5 km")+picks("지역","vol",["보통 지역","화산 지대"],S.vol))+`<p>지하 ${S.dep.toFixed(1)} km는 약 <b>${t}°C</b>예요. ${t>=150?"증기 발전을 할 수 있는 온도예요!":t>=60?"난방과 온천에 넉넉한 열이에요.":"아직 미지근해요. 더 내려가 보세요."}</p>`; },
       r:`깊이당 온도 상승을 <b>지온 경사</b>라 해요. 지구 내부 열과 방사성 붕괴 열에서 와요.`,
       scene:S=>{
         const t=gTemp(S.dep,S.vol), dIdx=Math.min(4,Math.floor(S.dep));
         const layers=[["bad",0],["sun",30],["card",60],["teal",90],["green",120]].map(([m,z],i)=>part("bar","ly"+i,-120,0,{z,w:170,d:120,h:28,m:S.vol&&i<3?"bad":m}));
         const probe=part("bar","pr",-120,74,{z:Math.max(6,136-S.dep*26),w:16,d:16,h:14,m:"white"});
         const bt=part("bar","gt",165,0,{w:72,d:62,h:Math.max(12,t*.42),m:t>=150?"bad":t>=60?"sun":"teal",grow:1});
         return {B:[...layers,probe,bt],L:[under(layers[0],`지하 ${S.dep.toFixed(1)} km`),above(bt,`약 ${t}°C`,{tone:t>=150?"bad":t>=60?"sun":"ok"}),under(bt,"땅속 온도")],V:[[165,0,210]]};
       }},
      {n:"화산 지대",k:"개념",h:"화산 지대는 얕은 곳도 끓고 있어요",legend:EX,
       b:`<p>아이슬란드·일본·뉴질랜드처럼 지각 판이 만나는 화산 지대는 뜨거운 암석이 지표 가까이 있어요.</p><p>땅속 틈으로 스며든 빗물이 데워져 고인 곳을 <b>지열 저류층</b>이라고 해요. 여기서 뜨거운 물과 증기를 끌어올려요.</p>`,
       r:`보통 지역에서 수 km를 깊게 파려면 비용이 크게 들지만, 화산 지대는 비교적 얕게 파도 발전할 열을 만나요.`,
       scene:()=>{
         const mag=part("bar","mg",-80,0,{w:230,d:136,h:34,m:"bad"});
         const res=part("bar","rs",-80,0,{z:34,w:230,d:136,h:40,m:"sun"});
         const cap=part("bar","cp",-80,0,{z:74,w:230,d:136,h:28,m:"card"});
         const pl=part("tower","pl",195,0,{w:88,d:78,h:110,m:"acc"});
         return {B:[mag,res,cap,pl],L:[under(mag,"뜨거운 암석층"),{id:"rl",x:-225,y:50,z:32,dy:12,text:"지열 저류층",tone:"sun"},above(cap,"덮개 암석",{tone:"mute"}),above(pl,"증기 끌어올림",{tone:"ok"}),under(pl,"발전소")],W:[{p:[[-80,0,54],[-80,0,126],[195,0,126],[195,0,110]],tone:"bad",flow:go2(1.3,"bad",3)}],V:[[-80,0,150]]};
       }},
      {n:"증기 터빈",k:"직접 해보기",h:"땅속 증기로 24시간 터빈을 돌려요",
       b:`<p>땅속 고온 증기로 터빈을 돌려요. <b>연료를 태우지 않고</b> 날씨 영향도 없어요.</p>`,
       c:S=>{ const p=geoMW(S.gt); return ctl(range("땅속 물 온도","gt",S.gt,120,260,20,S.gt+"°C","120°C","260°C"))+`<p>온도가 높을수록 출력이 약 <b>${p.toFixed(1)} MW</b>로 커져요. 밤낮없이 <b>24시간</b> 돌아가요.</p>`; },
       r:`지열 발전은 이용률이 약 70~90%로 높아요. 120~150°C 물은 끓는점이 낮은 다른 액체로 돌려요.`,
       scene:S=>{
         const p=geoMW(S.gt), k=(S.gt-120)/140;
         const well=part("db","wl",-240,0,{m:k>.5?"bad":"sun",w:88,d:88,h:84});
         const tb=part("hub","tb",-15,0,{icon:"gear",m:"sun",w:102,d:90,h:40});
         const b=part("bar","pw",220,0,{w:74,d:64,h:14+p*8.5,m:"acc",grow:1});
         return {B:[well,tb,b],L:[above(well,`${S.gt}°C 열수`,{tone:"bad"}),under(well,"지열정"),under(tb,"증기 터빈"),above(b,`약 ${p.toFixed(1)} MW`,{tone:"sun"}),under(b,"24시간 출력")],W:[{...link(well,tb),flow:go2(1.8-k*.9,"bad",3)},{...link(tb,b),flow:go2(1.7-k*.8,"sun",3)}],V:[[220,0,190]]};
       }},
      {n:"땅속 난방",k:"직접 해보기",h:"발전은 어려워도 난방에는 아주 좋아요",legend:EX,
       b:`<p>땅속 물이 100°C 아래여도 버리지 않아요. 온도에 맞춰 <b>온실, 온천, 건물 난방</b>에 바로 쓰면 열효율이 아주 높아요.</p>`,
       c:S=>ctl(range("땅속 물 온도","wt",S.wt,40,180,20,S.wt+"°C","40°C","180°C"))+`<p>${S.wt<80?"<b>온실과 온천</b>에 알맞은 온도예요. 겨울에도 농작물을 따뜻하게 키워요.":S.wt<120?"<b>아파트와 도시 지역 난방</b>에 딱 좋아요. 아이슬란드 집들의 대부분이 이렇게 데워요.":"120°C 이상이라 <b>전기 발전</b>을 하고, 남은 미지근한 물로 난방까지 이어 쓸 수 있어요."}</p>`,
       r:`화산이 없는 지역에서도 수백 m~1 km 아래의 50~70°C 지하수를 난방에 쓰는 사례가 많아요.`,
       scene:S=>{
         const w=part("db","wl",-240,0,{m:S.wt>=120?"bad":S.wt>=80?"sun":"teal"});
         const u1=part("tower","u1",110,-150,{w:84,d:74,h:90,m:"green",st:"ok"});
         const u2=part("tower","u2",110,0,{w:84,d:74,h:106,m:S.wt>=80?"sun":"off",st:S.wt>=80?"ok":"off"});
         const u3=part("hub","u3",110,150,{w:92,d:80,h:38,icon:"bolt",m:S.wt>=120?"acc":"off",st:S.wt>=120?"ok":"off"});
         return {B:[w,u1,u2,u3],L:[above(w,`${S.wt}°C`,{tone:"sun"}),under(w,"지하 열수"),above(u1,"온실·온천 (40°C~)",{tone:"ok"}),above(u2,"지역 난방 (80°C~)",{tone:S.wt>=80?"ok":"mute"}),under(u3,"전기 발전 (120°C~)",{tone:S.wt>=120?"ok":"mute"})],W:[{...link(w,u1,{at:-70}),flow:go2(1.5,"green",2)},{...link(w,u2,{at:-70}),flow:S.wt>=80?go2(1.4,"sun",2):null},{...link(w,u3,{at:-70}),flow:S.wt>=120?go2(1.2,"acc",2):null}]};
       }},
      {n:"지열 히트펌프",k:"개념",h:"보통 땅의 일정한 온도를 빌려 써요",legend:EX,
       b:`<p>화산이 없는 땅도 10~150 m 아래는 일 년 내내 <b>약 12~16°C</b>예요. 겨울엔 바깥보다 따뜻하고 여름엔 시원해요.</p><p><b>지열 히트펌프</b>는 이 열을 옮겨 냉난방해요. 자세한 원리는 hvac 앱에서 배워요.</p>`,
       r:`전기를 조금 써서 땅의 열을 옮기는 방식이라, 같은 전기로 열선을 데우는 것보다 약 3~4배 많은 열을 얻을 수 있어요.`,
       scene:()=>{
         const gnd=part("pad","gnd",0,0,{w:360,d:180,h:28,m:"teal",text:"땅속 약 15°C"});
         const hp=part("hub","hp",-95,0,{z:28,m:"sun",icon:"loop",w:96,d:82,h:36});
         const hm=part("tower","hm",115,0,{z:28,m:"acc",w:96,d:86,h:120});
         return {B:[gnd,hp,hm],L:[above(hp,"지열 히트펌프",{tone:"sun"}),above(hm,"겨울 난방 · 여름 냉방",{tone:"ok"}),under(gnd,"연중 일정한 지중 온도")],W:[{...link(hp,hm,{z:40}),flow:go2(1.3,"sun",3)},{p:[[-95,0,28],[-95,0,10],[-140,55,10],[-45,55,10],[-95,0,10]],tone:"acc",over:1}]};
       }},
      {n:"물 다시 넣기",k:"직접 해보기",h:"식힌 물은 땅속으로 다시 돌려보내요",
       b:`<p>땅속 뜨거운 물을 꺼내 쓰고 밖에 버리면 지하 압력이 떨어져 발전량이 줄고, 광물질이 강을 오염시킬 수 있어요.</p>`,
       c:S=>ctl(picks("식힌 물 처리","reinj",["밖으로 버림","땅속으로 다시 넣음"],S.reinj))+`<p>${S.reinj?"<b>재주입</b>으로 물을 되돌리면 땅속에서 다시 데워지고 압력이 유지돼요. 20년 뒤에도 약 <b>90%</b> 수준을 지켜요.":"물과 압력이 점점 빠져나가 20년 뒤 출력이 약 <b>35%</b>까지 줄어들어요. 지속 가능한 지열이 되려면 돌려보내야 해요."}</p>`,
       r:`물을 되돌려 넣을 때는 땅속 틈에 무리가 가지 않게 압력과 지진 신호를 함께 살펴 가며 운전해요.`,
       scene:S=>{
         const ok=S.reinj===1, res=part("pad","rs",0,0,{w:360,d:150,h:14,m:ok?"sun":"steel",text:"지열 저류층"});
         const w1=part("db","w1",-135,0,{z:14,w:80,d:80,h:76,m:"bad"});
         const pl=part("hub","pl",0,0,{z:14,w:92,d:80,h:36,icon:"gear",m:"sun"});
         const w2=part("db","w2",135,0,{z:14,w:80,d:80,h:76,m:ok?"acc":"off",st:ok?"ok":"off"});
         const b=part("bar","yr",265,0,{w:62,d:54,h:ok?155:62,m:ok?"green":"bad",grow:1});
         return {B:[res,w1,pl,w2,b],L:[under(w1,"뜨거운 물 올림"),above(pl,"발전소",{tone:"sun"}),under(w2,ok?"식힌 물 재주입":"버림 (압력 저하)",{tone:ok?"ok":"bad"}),above(b,ok?"20년 뒤 약 90%":"20년 뒤 약 35%",{tone:ok?"ok":"bad"})],W:[{...link(w1,pl,{z:36}),flow:go2(1.3,"bad",2)},{...link(pl,w2,{z:36}),tone:ok?"road":"cut",flow:ok?go2(1.4,"acc",2):null}],V:[[265,0,185]]};
       }},
      {n:"쓰는 곳 고르기",k:"직접 해보기",h:"온도에 맞는 지열 방식을 골라요",legend:EX,
       b:`<p>땅속 온도는 지역마다 달라요. 세 장소에 가장 알맞은 지열 활용법을 골라 보세요.</p>`,
       c:S=>{ const [,ans,tx]=SPOTS[S.spot], ok=S.way===ans; return ctl(picks("장소","spot",SPOTS.map(x=>x[0]),S.spot)+picks("고른 방법","way",WAYS,S.way))+`<p>${ok?`<b>알맞아요!</b> ${tx}`:`온도와 안 맞아요. ${S.way===0?"증기 발전은 보통 120~150°C 이상 필요해요.":S.way===1?"직접 난방은 50~90°C 온수에 알맞아요.":"히트펌프는 15°C 보통 땅에 써요."}`}</p>`; },
       r:`지역 조건에 맞춰 발전·난방·히트펌프를 골라 쓰는 것이 지열의 핵심이에요.`,
       scene:S=>{
         const [,ans]=SPOTS[S.spot], ok=S.way===ans, tm=["bad","sun","teal"][S.spot];
         const g=part("bar","gd",-150,0,{w:150,d:110,h:84,m:tm});
         const dev=S.way===0?part("hub","dv",140,0,{w:104,d:92,h:44,icon:"bolt",m:ok?"green":"bad"}):S.way===1?part("tower","dv",140,0,{w:94,d:84,h:118,m:ok?"green":"bad"}):part("edge","dv",140,0,{w:96,d:82,h:104,m:ok?"green":"bad"});
         return {B:[g,{...dev,id:"dv"+S.way}],L:[above(g,SPOTS[S.spot][0],{tone:"sun"}),under(g,"땅속 조건"),above({...dev,id:"dv"},ok?"딱 맞아요!":"온도가 안 맞아요",{tone:ok?"ok":"bad"}),under({...dev,id:"dv"},WAYS[S.way])],W:[{...link(g,dev),tone:ok?"road":"cut",flow:ok?go2(1.2,"green",3):null}]};
       }}
    ]
  };
})();
