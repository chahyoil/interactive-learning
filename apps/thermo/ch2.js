"use strict";
/* ═════════ 2장 기체 전용 부품 (thermo2*) ═════════ */
// 기체 용기·피스톤·유리관: dir="v"(세로 피스톤)|"h"(가로 주사기·유리관)|"box"(밀폐 용기)
ART.thermo2Chamber=(w,d,h,o)=>{
  const dir=o.dir||"v", fill=Math.max(.18,Math.min(1,o.fill??.65)), m=mat(o,"steel");
  const gm=MAT[o.gas||"acc"]||MAT.acc, gm2=MAT[o.gas2||"sun"]||MAT.sun;
  const q=v=>v.toFixed(1), glow=o.press?`rgba(235,90,70,${(.08+o.press*.22).toFixed(2)})`:"rgba(155,200,240,.14)";
  const dot3=(x,y,z,r,col)=>{ const [a,b]=P(x,y,z); return `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${col[1]}"/><circle class="n" cx="${q(a-r*.3)}" cy="${q(b-r*.3)}" r="${q(r*.32)}" style="fill:#fff;opacity:.65"/>`; };
  let s="";
  // 바닥 열원/냉각판
  if(o.heat==="hot"){
    s+=cube(w*.12,d*.12,-14,w*.76,d*.76,12,MAT.navy);
    for(let i=0;i<3;i++){ const [a,b]=P(w*(.28+i*.22),d*.5,-2); s+=`<path class="n" d="M${q(a-7)} ${q(b)}Q${q(a)} ${q(b-18)} ${q(a+7)} ${q(b)}Z" style="fill:#ff7b47"/><path class="n" d="M${q(a-4)} ${q(b)}Q${q(a)} ${q(b-11)} ${q(a+4)} ${q(b)}Z" style="fill:#ffd166"/>`; }
  } else if(o.heat==="cold"){
    s+=cube(w*.08,d*.08,-12,w*.84,d*.84,12,MAT.teal);
  }
  if(dir==="h"){
    // 가로 유리관 / 주사기
    s+=cube(0,0,0,w,d,8,MAT.steel);
    const Z=8, H=h-8, end=o.wall?w-10:Math.max(36,w*fill);
    s+=onT(4,4,w-8,d-8,Z,"rgba(155,200,240,.22)");
    // 뒷면 유리
    s+=pg([[4,4,Z],[w-4,4,Z],[w-4,4,Z+H],[4,4,Z+H]],glow)+pg([[4,4,Z],[4,d-4,Z],[4,d-4,Z+H],[4,4,Z+H]],glow);
    // 기체 분자 (벽/확산 지원)
    const n1=o.dots??10, n2=o.dots2??0, mx=o.mix??0;
    const ptsAll=[];
    for(let i=0;i<n1;i++){
      const rx=((i*37+13)%100)/100, ry=((i*53+29)%100)/100, rz=((i*71+17)%100)/100;
      const span=o.wall?(o.open?(.46+.52*mx):.44):1;
      const gx=12+rx*(end-24)*span, gy=12+ry*(d-24), gz=Z+10+rz*(H-20);
      ptsAll.push([gx,gy,gz,4.3,gm]);
    }
    for(let i=0;i<n2;i++){
      const rx=((i*43+19)%100)/100, ry=((i*61+11)%100)/100, rz=((i*79+23)%100)/100;
      const leftBound=o.wall?(o.open?(.52-.5*mx):.54):.5;
      const gx=12+(leftBound+rx*(1-leftBound))*(w-24), gy=12+ry*(d-24), gz=Z+10+rz*(H-20);
      ptsAll.push([gx,gy,gz,4.3,gm2]);
    }
    ptsAll.sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2])).forEach(k=>s+=dot3(...k));
    // 가운데 칸막이 또는 흰 연기 띠
    if(o.wall&&!o.open) s+=cube(w*.49,4,Z,5,d-8,H,MAT.navy);
    if(o.ring>0){ const rx=10+(w-20)*o.ring; s+=cube(rx-4,8,Z+4,8,d-16,H-8,MAT.white); }
    // 가로 피스톤(주사기)
    if(!o.wall){
      s+=cube(end,4,Z,12,d-8,H,MAT.sun)+cube(end+12,d*.42,Z+H*.4,Math.max(10,w-end-8),d*.16,H*.2,MAT.navy)+cube(w+2,d*.2,Z+H*.15,8,d*.6,H*.7,MAT.navy);
    } else {
      s+=cube(0,0,Z,6,d,H,MAT.navy)+cube(w-6,0,Z,6,d,H,MAT.navy);
    }
    // 앞면 투명 유리
    s+=onF(4,Z,w-8,H,d-4,"rgba(210,235,255,.16)")+line([[4,4,Z+H],[w-4,4,Z+H],[w-4,d-4,Z+H],[4,d-4,Z+H],[4,4,Z+H]],"rgba(60,90,120,.55)",1.4);
    if(o.mark) s+=word(o.mark,"F",w/2,d,Z+H*.18,14,"#1c2940");
    return s;
  }
  // 세로 피스톤 용기("v") 또는 밀폐 용기("box")
  const rigid=dir==="box", Z=10, gasH=rigid?(h-16):Math.max(22,(h-26)*fill);
  s+=cube(0,0,0,w,d,Z,m);
  // 유리 뒷벽
  s+=pg([[6,6,Z],[w-6,6,Z],[w-6,6,h-4],[6,6,h-4]],glow)+pg([[6,6,Z],[6,d-6,Z],[6,d-6,h-4],[6,6,h-4]],glow);
  // 기체 분자
  const n=o.dots??10, bigDot=o.big?6.2:4.4, pts=[];
  for(let i=0;i<n;i++){
    const rx=((i*37+11)%100)/100, ry=((i*59+23)%100)/100, rz=((i*83+7)%100)/100;
    pts.push([14+rx*(w-28),14+ry*(d-28),Z+8+rz*Math.max(8,gasH-16)]);
  }
  pts.sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2])).forEach(([x,y,z])=>s+=dot3(x,y,z,bigDot,gm));
  // 피스톤 또는 밀폐 뚜껑
  if(rigid){
    s+=cube(4,4,h-8,w-8,d-8,8,o.m?MAT[o.m]:MAT.navy);
  } else {
    const pz=Z+gasH;
    s+=cube(6,6,pz,w-12,d-12,11,MAT.sun);
    s+=cube(w*.45,d*.45,pz+11,w*.1,d*.1,Math.max(12,h-pz-4),MAT.navy);
    s+=cube(w*.26,d*.36,Math.max(pz+22,h+5),w*.48,d*.28,7,MAT.navy);
    const wt=o.wt||0;
    for(let i=0;i<wt;i++) s+=cyl(w*.3+(i%2)*w*.4,d*.5,pz+11+Math.floor(i/2)*14,13,12,MAT.navy);
  }
  // 앞면 유리 + 모서리선
  s+=onF(6,Z,w-12,h-Z-4,d-6,"rgba(210,235,255,.15)")+onR(6,Z,d-12,h-Z-4,w-6,"rgba(180,215,245,.12)");
  s+=line([[6,d-6,Z],[6,d-6,h-4],[w-6,d-6,h-4],[w-6,d-6,Z]],"rgba(60,90,120,.55)",1.4);
  s+=line([[w-6,d-6,h-4],[w-6,6,h-4],[w-6,6,Z]],"rgba(60,90,120,.45)",1.3);
  if(o.mark) s+=word(o.mark,"F",w/2,d-6,Z+12,15,"#1c2940");
  return s;
};
SIZE.thermo2Chamber=[148,96,130];

// 계기 부품: mode="dial"(압력계)|"baro"(수은 기압계)|"thermo"(온도계)
ART.thermo2Gauge=(w,d,h,o)=>{
  const mode=o.mode||"dial", lvl=Math.max(0,Math.min(1,o.lvl??.5)), q=v=>v.toFixed(1);
  if(mode==="baro"){
    const colH=14+(h-34)*lvl;
    let s=cyl(w/2,d/2,0,w*.42,16,MAT.steel)+disc(w/2,d/2,16,w*.35,"#7b8ea8");
    s+=cyl(w/2,d/2,16,w*.11,h-22,["rgba(225,240,255,.55)","rgba(185,215,240,.38)","rgba(150,185,220,.3)"]);
    s+=cyl(w/2,d/2,16,w*.08,colH,MAT.navy);
    for(let i=1;i<=4;i++) s+=line([[w*.64,d/2,16+(h-30)*i/4],[w*.74,d/2,16+(h-30)*i/4]],"#35445f",1.6);
    if(o.val) s+=word(o.val,"S",w/2,d/2,h+6,13,"#1c2940");
    return s;
  }
  if(mode==="thermo"){
    const colH=10+(h-42)*lvl, tm=MAT[o.m||"acc"];
    const [bx,by]=P(w/2,d/2,18);
    let s=cube(w*.22,d*.32,4,w*.56,d*.36,h-8,MAT.white);
    s+=onF(w*.44,24,w*.12,h-36,d*.68,"#dbe5ef")+onF(w*.44,24,w*.12,colH,d*.68,tm[1]);
    s+=`<circle cx="${q(bx)}" cy="${q(by)}" r="12" style="fill:${tm[1]}"/><circle class="n" cx="${q(bx-3.5)}" cy="${q(by-3.5)}" r="3.5" style="fill:#fff;opacity:.6"/>`;
    for(let i=0;i<=4;i++) s+=line([[w*.62,d*.68,26+(h-42)*i/4],[w*.72,d*.68,26+(h-42)*i/4]],"#35445f",1.4);
    if(o.val) s+=word(o.val,"F",w/2,d*.68,h-10,12,"#1c2940");
    return s;
  }
  // 압력 다이얼 게이지
  const [a,b]=P(w/2,d/2,h*.62), r=Math.min(w,h)*.38, ang=(-2.2+lvl*4.4);
  const col=o.st==="bad"?LED.bad:o.st==="busy"?LED.busy:LED.ok;
  let s=cube(w*.2,d*.2,0,w*.6,d*.6,10,MAT.steel)+cyl(w/2,d/2,10,7,h*.22,MAT.steel);
  s+=`<circle cx="${q(a+3)}" cy="${q(b+2)}" r="${q(r+3)}" style="fill:#24304a"/><circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:#fbfdff"/>`;
  s+=`<path class="i" d="M${q(a-r*.72)} ${q(b+r*.42)}A${q(r*.83)} ${q(r*.83)} 0 1 1 ${q(a+r*.72)} ${q(b+r*.42)}" style="fill:none;stroke:${col};stroke-width:4.5;opacity:.45"/>`;
  for(let i=0;i<=6;i++){ const t=-2.2+i*4.4/6; s+=`<path class="i" d="M${q(a+Math.sin(t)*r*.68)} ${q(b-Math.cos(t)*r*.68)}L${q(a+Math.sin(t)*r*.86)} ${q(b-Math.cos(t)*r*.86)}" style="stroke:#35445f;stroke-width:1.6"/>`; }
  s+=`<path class="i" d="M${q(a)} ${q(b)}L${q(a+Math.sin(ang)*r*.66)} ${q(b-Math.cos(ang)*r*.66)}" style="stroke:var(--bad);stroke-width:3"/><circle cx="${q(a)}" cy="${q(b)}" r="3.6" style="fill:#24304a"/>`;
  if(o.val) s+=`<text class="w" x="${q(a)}" y="${q(b+r*.62)}" font-size="11.5" style="fill:#1c2940">${esc(o.val)}</text>`;
  return s;
};
SIZE.thermo2Gauge=[84,56,108];

// 풍선·열기구·물컵·향수병 부품: shape="balloon"|"hotair"|"cup"|"bottle"
ART.thermo2Balloon=(w,d,h,o)=>{
  const sh=o.shape||"balloon", m=MAT[o.m||"acc"]||MAT.acc, q=v=>v.toFixed(1);
  if(sh==="cup"){
    const r=w*.34, lvl=Math.max(.1,Math.min(.95,o.lvl??.65)), lh=(h-28)*lvl;
    let s=cyl(w/2,d/2,2,r*.88,lh,MAT[o.m||"teal"]);
    s+=cyl(w/2,d/2,0,r,h-20,["rgba(230,245,255,.35)","rgba(180,220,245,.22)","rgba(150,195,230,.18)"]);
    if(o.hot) for(let i=-1;i<=1;i++){ const [a,b]=P(w/2+i*14,d/2,h-12); s+=`<path class="i" d="M${q(a)} ${q(b)}q-4 -8 0 -16q4 -8 0 -16" style="fill:none;stroke:#ff9e64;stroke-width:2.2;opacity:.75"/>`; }
    return s;
  }
  if(sh==="bottle"){
    const lvl=o.lvl??.7;
    let s=cube(w*.2,d*.25,0,w*.6,d*.5,h*.55,MAT.white)+cube(w*.26,d*.3,4,w*.48,d*.4,h*.45*lvl,m);
    s+=cyl(w/2,d/2,h*.55,12,18,MAT.steel)+cyl(w/2,d/2,h*.55+18,16,12,MAT.sun);
    for(let i=0;i<5;i++){ const [a,b]=P(w*.72+i*11,d*.5,h*.75+(i%2)*10-4); s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${(3.2-i*.35).toFixed(1)}" style="fill:${m[1]};opacity:${(.85-i*.14).toFixed(2)}"/>`; }
    return s;
  }
  if(sh==="hotair"){
    const lift=(o.lift||0)*28, [a,b]=P(w/2,d/2,h*.64+lift), r=w*.38;
    let s=cube(w*.37,d*.37,lift,w*.26,d*.26,20,MAT.card);
    s+=line([[w*.4,d*.4,20+lift],[w*.4,d*.4,42+lift]],"#5b4524",1.5)+line([[w*.6,d*.6,20+lift],[w*.6,d*.6,42+lift]],"#5b4524",1.5);
    if(o.hot){ const [fx,fy]=P(w/2,d/2,26+lift); s+=`<path class="n" d="M${q(fx-6)} ${q(fy)}Q${q(fx)} ${q(fy-18)} ${q(fx+6)} ${q(fy)}Z" style="fill:#ff7b47"/><path class="n" d="M${q(fx-3)} ${q(fy)}Q${q(fx)} ${q(fy-10)} ${q(fx+3)} ${q(fy)}Z" style="fill:#ffd166"/>`; }
    s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[1]}"/><ellipse class="n" cx="${q(a)}" cy="${q(b)}" rx="${q(r*.52)}" ry="${q(r)}" style="fill:${MAT.sun[1]};opacity:.75"/><ellipse class="n" cx="${q(a-r*.3)}" cy="${q(b-r*.3)}" rx="${q(r*.18)}" ry="${q(r*.28)}" style="fill:#fff;opacity:.35"/>`;
    return s;
  }
  // 일반 풍선 / 탁구공
  const rad=Math.max(.42,Math.min(1.05,o.rad??.75)), lift=(o.lift||0)*24, r=w*.38*rad;
  const [a,b]=P(w/2,d/2,h*.55+lift), [bx,by]=P(w/2,d/2,6);
  let s=o.nobase?"":cyl(w/2,d/2,0,14,8,MAT.steel)+`<path class="i" d="M${q(bx)} ${q(by)}L${q(a)} ${q(b+r)}" style="stroke:#5b6c8a;stroke-width:1.8"/>`;
  s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[1]}"/><circle class="n" cx="${q(a-r*.32)}" cy="${q(b-r*.32)}" r="${q(r*.24)}" style="fill:#fff;opacity:.42"/>`;
  if(o.dent>.15){ const dr=r*.55*o.dent; s+=`<path class="n" d="M${q(a+r*.2)} ${q(b-dr)}Q${q(a-r*.15)} ${q(b)} ${q(a+r*.2)} ${q(b+dr)}A${q(r*.7)} ${q(r*.7)} 0 0 0 ${q(a+r*.2)} ${q(b-dr)}Z" style="fill:${m[2]};opacity:.75"/>`; }
  return s;
};
SIZE.thermo2Balloon=[110,110,145];

/* ═════════ 기존 레슨 KEEP["pressure"] 이어 붙이기 (6 → 8단계) ═════════ */
{
  const ATM=101325, AREAS=[.005,.01,.02], ALBL=["50 cm²","100 cm²","200 cm²"];
  const extraPa=S=>S.wt*10*9.8/AREAS[S.area], totPa=S=>ATM+extraPa(S);
  const altPa=S=>ATM*Math.exp(-S.alt/8.5);
  more(KEEP["pressure"],{
    init:{wt:1,area:1,alt:0},
    goals:[["압력의 단위와 피스톤 무게",0],["대기압과 기압계",1]],
    steps:[
      {n:"단위와 추",k:"직접 해보기",h:"추를 얹어 압력을 재 봐요",legend:"1기압은 101,325 Pa, 중력가속도는 9.8 m/s²로 계산했어요.",
       b:`<p>압력의 단위는 <b>파스칼(Pa)</b>이에요. 1 m²를 1 N으로 누르는 크기이며, <b>1기압(atm)</b>은 정확히 101,325 Pa예요.</p>`,
       c:S=>{ const ex=extraPa(S), tot=totPa(S); return ctl(range("10 kg 추","wt",S.wt,0,4,1,S.wt+"개","0개","4개")+picks("피스톤 넓이","area",ALBL,S.area))+`<p>추 압력: ${S.wt*98} N ÷ ${AREAS[S.area]} m² = <b>${num(ex)} Pa</b>. 합계 ${num(tot)} Pa (${(tot/ATM).toFixed(2)} atm)예요.</p>`; },
       r:`넓이가 좁을수록 압력이 커져요. 1,000 Pa는 1 kPa로 줄여 써요.`,
       hud:S=>[["기체 압력",num(totPa(S))+" Pa",1],["기압",(totPa(S)/ATM).toFixed(2)+" atm",0]],
       scene:S=>{ const tot=totPa(S), fill=Math.max(.32,.85-(tot-ATM)/120000); const ch=part("thermo2Chamber","ch",-115,0,{fill,dots:14,wt:S.wt,press:Math.min(1,(tot-ATM)/90000),w:S.area===0?116:S.area===2?168:142}); const g=part("thermo2Gauge","gg",145,0,{mode:"dial",lvl:Math.min(1,(tot-80000)/140000),val:(tot/1000).toFixed(1)+" kPa",st:tot>160000?"bad":tot>130000?"busy":"ok"}); return {B:[ch,g],W:[link(ch,g,{tone:"solid"})],L:[under(ch,`넓이 ${ALBL[S.area]}`),above(ch,S.wt?`추 ${S.wt*10} kg`:"대기압만",{tone:S.wt?"sun":"mute"}),under(g,`${(tot/ATM).toFixed(2)} atm`)],V:[[-210,-70,0],[220,70,150]]}; }},
      {n:"대기압",k:"직접 해보기",h:"공기 기둥이 누르는 힘과 기압계예요",legend:"기온이 일정하다고 단순화한 고도별 기압 어림값이에요.",
       b:`<p>1기압은 손바닥만 한 100 cm²(0.01 m²)를 약 <b>1,013 N</b>(100 kg 남짓)으로 눌러요. 몸 안에서도 같은 압력으로 밀어내서 찌그러지지 않아요.</p>`,
       c:S=>{ const p=altPa(S), mm=Math.round(760*p/ATM), fn=Math.round(p*.01); return ctl(range("고도","alt",S.alt,0,6,1,S.alt+" km","해수면","높은 산"))+`<p>대기압 <b>${(p/1000).toFixed(1)} kPa</b> (${(p/ATM).toFixed(2)} atm). <b>기압계</b>의 수은 기둥은 약 ${mm} mm, 손바닥을 누르는 힘은 ${num(fn)} N이에요.</p>`; },
       r:`기압 차이로 바람과 날씨가 생기는 이야기는 ‘지구와 우주’ 앱에서 자세히 다뤄요.`,
       hud:S=>{ const p=altPa(S); return [["대기압",(p/1000).toFixed(1)+" kPa",1],["수은 기둥",Math.round(760*p/ATM)+" mm",0]]; },
       scene:S=>{ const p=altPa(S), k=p/ATM; const br=part("thermo2Gauge","baro",-175,0,{mode:"baro",lvl:k,val:Math.round(760*k)+" mm",h:136}); const pd=part("pad","palm",15,0,{w:124,d:124,h:12,text:"10×10 cm"}); const al=part("bar","altb",205,0,{w:58,d:58,h:14+S.alt*22,m:"teal",grow:1}); return {B:[br,pd,al],W:[{p:[[15,0,98],[15,0,22]],tone:"acc thick",arrow:1,over:1}],L:[under(br,"수은 기압계"),above(pd,`누르는 힘 ${num(p*.01)} N`,{tone:"sun",dy:-86}),under(al,S.alt?`고도 ${S.alt} km`:"해수면")],V:[[-230,-80,0],[260,80,170]]}; }}
    ]
  });
}

/* ═════════ 2장 새 레슨 1: BOYLE ═════════ */
const BOYLE=(()=>{
  const PV=240, VS=[1,2,3,4,6], ATM=101.325;
  const altP=km=>ATM*Math.exp(-km/8.5);
  return {id:"boyle",title:"누르면 작아져요",sub:"온도가 같을 때 부피를 줄이면 압력이 어떻게 달라질까요?",legend:SIM,key:"보일 법칙 압력 부피 반비례 쌍곡선 주사기 잠수부 풍선",
    init:()=>({step:0,v:3,pt:1,syr:20,dep:0,km:0,hot:0,v2:4}),
    enter:()=>{},
    goals:[["압력과 부피는 반비례",0],["PV = 일정 계산",1],["쌍곡선 그래프",2],["주사기·잠수부·풍선",3],["같은 온도라는 조건",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["부피","절반",0],["압력","두 배",1]];
      if(s===1) return [["압력 P",(PV/S.v).toFixed(1)+" kPa",1],["부피 V",S.v.toFixed(1)+" L",0],["P × V",PV+" kPa·L",0]];
      if(s===2){ const v=VS[S.pt]; return [["부피 V",v+" L",0],["압력 P",(6/v).toFixed(2)+" atm",1],["P × V","6 atm·L",0]]; }
      if(s===3){ const p=ATM*20/S.syr; return [["주사기 부피",S.syr+" mL",0],["내부 압력",p.toFixed(1)+" kPa",1]]; }
      if(s===4){ const p=1+S.dep; return [["수심",S.dep*10+" m",0],["수압",p+" atm",1],["공기 부피",(4/p).toFixed(2)+" L",0]]; }
      if(s===5){ const p=altP(S.km); return [["바깥 기압",p.toFixed(1)+" kPa",0],["풍선 부피",(ATM/p).toFixed(2)+"배",1]]; }
      const c=S.hot?480:240; return [["온도",S.hot?"600 K":"300 K",0],["압력 P",(c/S.v2).toFixed(0)+" kPa",1],["P × V",c+" kPa·L",1]];
    },
    steps:[
      {n:"반비례",k:"개념",h:"공간이 반이면 충돌이 두 배예요",legend:EX,
       b:`<p>방 크기를 절반으로 줄이면 안에서 튀는 공은 벽에 두 배 자주 부딪혀요. 온도가 같을 때 기체의 압력은 부피에 반비례해요. 이걸 <b>보일의 법칙</b>이라고 해요.</p>`,
       r:`분자 수와 온도가 그대로면, 분자 하나의 속력은 같고 벽에 닿는 횟수만 늘어 압력이 커져요.`,
       scene:()=>{ const a=part("thermo2Chamber","c1",-155,0,{fill:.9,dots:12,gas:"acc"}), b=part("thermo2Chamber","c2",155,0,{fill:.45,dots:12,gas:"acc",wt:2,press:.55}); return {B:[a,b],W:[{...link(a,b),arrow:1,tone:"acc"}],L:[above(a,"부피 2배 · 압력 1배"),under(a,"넓은 용기"),above(b,"부피 1배 · 압력 2배",{tone:"sun"}),under(b,"누른 용기")],V:[[-240,-70,0],[240,70,150]]}; }},
      {n:"PV 일정",k:"직접 해보기",h:"압력과 부피의 곱은 늘 같아요",
       b:`<p>부피를 줄이면 그 비율만큼 압력이 커져서, 둘을 곱한 <b>P × V</b> 값은 늘 같아요. 여기서는 240 kPa·L로 고정돼 있어요.</p>`,
       c:S=>{ const p=PV/S.v; return ctl(range("부피 V","v",S.v,1,6,.5,S.v.toFixed(1)+" L","1.0 L","6.0 L"))+`<p>P = 240 ÷ ${S.v.toFixed(1)} = <b>${p.toFixed(1)} kPa</b>. 곱하면 ${p.toFixed(1)} × ${S.v.toFixed(1)} = 240이에요.</p>`; },
       r:`처음 상태와 나중 상태를 이을 때 P₁V₁ = P₂V₂ 식으로 바로 구할 수 있어요.`,
       scene:S=>{ const p=PV/S.v, ch=part("thermo2Chamber","ch",-125,0,{fill:S.v/6,dots:14,wt:Math.min(4,Math.floor(p/60)),press:Math.min(1,(p-40)/200)}), g=part("thermo2Gauge","gg",145,0,{mode:"dial",lvl:p/240,val:Math.round(p)+" kPa",st:p>180?"bad":p>110?"busy":"ok"}); return {B:[ch,g],W:[link(ch,g,{tone:"solid"})],L:[above(ch,`V = ${S.v.toFixed(1)} L`),under(ch,"온도 일정"),under(g,`P × V = ${PV}`)],V:[[-210,-70,0],[220,70,155]]}; }},
      {n:"쌍곡선",k:"직접 해보기",h:"점을 이으면 휘어진 곡선이 돼요",
       b:`<p>부피마다 압력을 점으로 찍어 볼까요? 부피를 조금만 줄여도 압력이 가파르게 오르며 <b>쌍곡선</b>을 그려요.</p>`,
       c:S=>{ const v=VS[S.pt], p=6/v; return ctl(picks("부피 점 고르기","pt",VS.map(x=>x+" L"),S.pt))+`<p>V = ${v} L일 때 P = 6 ÷ ${v} = <b>${p.toFixed(2)} atm</b>예요. ${v===1?"부피가 0에 가까워질수록 압력이 끝없이 커져요.":"어느 점을 골라도 가로 × 세로 넓이가 6으로 같아요."}</p>`; },
       r:`반비례 그래프는 축에 가까워질 뿐 0에 닿지 않아요. 기체 부피를 0으로 만들 수는 없어요.`,
       scene:S=>{ const B=VS.map((v,i)=>part("bar","hv"+i,-200+i*100,0,{w:52,d:52,h:Math.max(12,(6/v)*30),m:i===S.pt?"sun":"acc",grow:1,hit:["pt",i]})); const W=[{p:B.map(b=>[b.x+b.w/2,b.y+b.d/2,b.h+8]),tone:"acc thick",over:1}]; const b=B[S.pt], v=VS[S.pt]; return {B,W,L:[above(b,`V=${v} L · P=${(6/v).toFixed(1)} atm`,{tone:"sun"}),under(B[0],"1 L"),under(B[4],"6 L")],V:[[-240,-60,0],[240,60,200]]}; }},
      {n:"주사기",k:"직접 해보기",h:"입구를 막고 피스톤을 밀어 봐요",
       b:`<p>20 mL 주사기 끝을 손가락으로 막고 천천히 밀어 봐요. 안에 갇힌 공기는 1기압(101.3 kPa)에서 시작해요.</p>`,
       c:S=>{ const p=ATM*20/S.syr, f=(p-ATM)*1000*.0002; return ctl(range("남은 부피","syr",S.syr,5,20,1,S.syr+" mL","5 mL","20 mL"))+`<p>압력이 <b>${(20/S.syr).toFixed(2)}배</b>(${p.toFixed(1)} kPa)가 돼요. ${S.syr===20?"아직 안팎 압력이 같아 힘이 들지 않아요.":`피스톤(2 cm²)을 미는 데 약 <b>${f.toFixed(1)} N</b>이 필요해요.`}</p>`; },
       r:`손을 떼면 내부 압력이 바깥 기압보다 높아 피스톤이 원래 자리로 도로 밀려나요.`,
       scene:S=>{ const p=ATM*20/S.syr, ch=part("thermo2Chamber","syr",-85,0,{dir:"h",w:230,d:80,h:78,fill:S.syr/20,dots:14,press:(20-S.syr)/15,mark:S.syr+" mL"}), g=part("thermo2Gauge","gg",195,0,{mode:"dial",lvl:(p-100)/320,val:Math.round(p)+" kPa",st:p>300?"bad":p>180?"busy":"ok"}); return {B:[ch,g],W:[link(ch,g,{tone:"solid"})],L:[above(ch,`부피 ${S.syr} mL`,{tone:"sun"}),under(ch,"끝을 막은 주사기"),under(g,`${(20/S.syr).toFixed(1)} atm`)],V:[[-220,-60,0],[250,60,130]]}; }},
      {n:"잠수부",k:"직접 해보기",h:"깊어질수록 물이 공기를 눌러요",legend:"바닷물 10 m 깊어질 때마다 수압이 약 1기압씩 늘어요.",
       b:`<p>수면에서 4 L였던 공기 주머니가 깊은 바다로 내려가면 수압 때문에 작아져요. 수심을 바꿔 확인해 보세요.</p>`,
       c:S=>{ const p=1+S.dep, v=4/p; return ctl(picks("바다 깊이","dep",["0 m (수면)","10 m","20 m","30 m"],S.dep))+`<p>수압은 <b>${p} atm</b>, 공기 부피는 4 ÷ ${p} = <b>${v.toFixed(2)} L</b>예요. ${S.dep?"이 깊이에서 들이마신 공기가 수면으로 올라오면 "+p+"배로 커지려 해요.":"수면에서는 1기압만 받아요."}</p>`; },
       r:`그래서 잠수부는 수면으로 올라올 때 절대 숨을 참지 않고 천천히 숨을 내쉬며 올라와요.`,
       scene:S=>{ const p=1+S.dep, v=4/p, dep=part("bar","dp",-205,0,{w:58,d:58,h:18+S.dep*44,m:"teal",grow:1}), bl=part("thermo2Balloon","bl",0,0,{shape:"balloon",rad:.45+.5*(v/4),m:"acc"}), g=part("thermo2Gauge","gg",200,0,{mode:"dial",lvl:(p-1)/3,val:p+" atm",st:p>=4?"bad":p>=2?"busy":"ok"}); return {B:[dep,bl,g],L:[above(dep,`수심 ${S.dep*10} m`),above(bl,`부피 ${v.toFixed(2)} L`,{tone:"sun"}),under(g,`수압 ${p} atm`)],V:[[-240,-70,0],[250,70,175]]}; }},
      {n:"하늘 풍선",k:"직접 해보기",h:"높이 올라가면 풍선이 커져요",legend:"온도가 같다고 단순화한 고도별 기압 어림값이에요.",
       b:`<p>땅에서 띄운 기상 풍선이 높이 올라가면 바깥 기압이 줄어들어요. 안쪽 기체가 덜 눌리니 부피가 점점 커져요.</p>`,
       c:S=>{ const p=altP(S.km), k=ATM/p; return ctl(range("고도","km",S.km,0,12,2,S.km+" km","땅 (0 km)","하늘 (12 km)"))+`<p>바깥 기압이 <b>${p.toFixed(1)} kPa</b>로 줄어 풍선 부피가 처음의 <b>${k.toFixed(2)}배</b>가 돼요.${S.km>=10?" 아주 높이 올라가면 풍선이 버티지 못해 터져요.":""}</p>`; },
       r:`기상 관측 풍선은 성층권에서 터질 것을 미리 계산해 작게 채워 띄우고, 낙하산으로 장비를 회수해요.`,
       scene:S=>{ const p=altP(S.km), k=ATM/p, bl=part("thermo2Balloon","hb",-90,0,{shape:"balloon",rad:Math.min(1.02,.52+.16*Math.cbrt(k)*1.2),lift:S.km/12,m:S.km>=10?"bad":"sun"}), g=part("thermo2Gauge","gg",155,0,{mode:"dial",lvl:p/ATM,val:p.toFixed(0)+" kPa"}); return {B:[bl,g],L:[above(bl,`부피 ${k.toFixed(1)}배`,{tone:"sun",dy:-34}),under(bl,`고도 ${S.km} km`),under(g,"바깥 기압")],V:[[-180,-70,0],[220,70,190]]}; }},
      {n:"같은 온도",k:"직접 해보기",h:"온도가 달라지면 곡선이 옮겨 가요",
       b:`<p>보일의 법칙은 <b>온도가 같을 때</b>만 성립해요. 온도를 두 배로 올리면 같은 부피에서도 압력이 두 배가 돼요.</p>`,
       c:S=>{ const c=S.hot?480:240, p=c/S.v2; return ctl(picks("온도","hot",["300 K (기준)","600 K (두 배)"],S.hot)+range("부피 V","v2",S.v2,2,6,1,S.v2+" L","2 L","6 L"))+`<p>P × V = <b>${c} kPa·L</b>, 압력은 ${p.toFixed(0)} kPa예요. ${S.hot?"온도가 올라 곡선 전체가 위로 두 배 올라갔어요.":"온도를 600 K로 바꿔 곱이 어떻게 변하는지 보세요."}</p>`; },
       scene:S=>{ const c=S.hot?480:240, ch=part("thermo2Chamber","ch",-185,0,{fill:S.v2/6,dots:12,heat:S.hot?"hot":0,press:S.hot?.6:.15}); const B=[2,3,4,5,6].map((v,i)=>part("bar","b"+i,-20+i*62,0,{w:42,d:48,h:Math.max(10,(c/v)*.7),m:v===S.v2?"sun":S.hot?"bad":"acc",grow:1})); return {B:[ch,...B],L:[under(ch,S.hot?"600 K 가열":"300 K 기준"),above(B[S.v2-2],`${(c/S.v2).toFixed(0)} kPa`,{tone:"sun"})],V:[[-250,-60,0],[260,60,190]]}; }}
    ]};
})();

/* ═════════ 2장 새 레슨 2: CHARLES ═════════ */
const CHARLES=(()=>{
  const T0=273.15, PTS=[-100,0,100,200,300], RHO0=1.20;
  const vol=tc=>2*(tc+T0)/T0;
  const rhoIn=tin=>RHO0*293.15/(tin+T0);
  const PLACES=[["그늘 20 °C",20,"ok"],["차 안 60 °C",60,"busy"],["화기 옆 120 °C",120,"bad"]];
  return {id:"charles",title:"데우면 커져요",sub:"압력이 같을 때 온도를 올리면 기체의 부피가 어떻게 변할까요?",legend:SIM,key:"샤를 법칙 절대온도 켈빈 절대영도 열기구 밀도 압력 안전",
    init:()=>({step:0,tc:25,pt:1,ext:0,tin:70,tk:300,wt:0,pl:0}),
    enter:()=>{},
    goals:[["온도와 부피는 비례",0],["켈빈 눈금으로 계산",1],["절대영도로 이어지는 직선",2],["열기구와 밀도 차이",3],["일정 부피와 용기 안전",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["온도","두 배 (K)",0],["부피","두 배",1]];
      if(s===1){ const T=S.tc+T0; return [["절대온도",T.toFixed(1)+" K",0],["부피 V",vol(S.tc).toFixed(2)+" L",1]]; }
      if(s===2){ const tc=PTS[S.pt]; return [["온도",tc+" °C",0],["부피",vol(tc).toFixed(2)+" L",1]]; }
      if(s===3){ const r=rhoIn(S.tin), lift=1000*(RHO0-r); return [["안쪽 밀도",r.toFixed(2)+" kg/m³",0],["뜨는 힘",num(lift)+" kg",1]]; }
      if(s===4){ const p=100*S.tk/300; return [["절대온도",S.tk+" K",0],["내부 압력",p.toFixed(1)+" kPa",1]]; }
      if(s===5){ const ts=[10,35,65][S.wt]; return [["물 온도",ts+" °C",0],["부피 변화","+"+Math.round(((ts+T0)/283.15-1)*100)+"%",1]]; }
      const [,tc]=PLACES[S.pl], p=300*(tc+T0)/293.15; return [["보관 온도",tc+" °C",0],["기체 압력",Math.round(p)+" kPa",1]];
    },
    steps:[
      {n:"데우기",k:"개념",h:"뜨거워지면 피스톤을 밀어 올려요",legend:EX,
       b:`<p>기체를 데우면 분자가 빨라져 벽을 세게 쳐요. 피스톤이 자유롭게 움직이면 바깥 압력과 같아질 때까지 부피가 커져요. 이게 <b>샤를의 법칙</b>이에요.</p>`,
       r:`압력이 일정할 때 기체의 부피는 절대온도(K)에 비례해서 늘어나요.`,
       scene:()=>{ const a=part("thermo2Chamber","c1",-155,0,{fill:.44,dots:10,heat:"cold",gas:"teal"}), b=part("thermo2Chamber","c2",155,0,{fill:.88,dots:10,heat:"hot",gas:"acc"}); return {B:[a,b],W:[{...link(a,b),arrow:1,tone:"sun"}],L:[above(a,"200 K · 부피 1배"),under(a,"차가운 기체"),above(b,"400 K · 부피 2배",{tone:"sun"}),under(b,"데운 기체")],V:[[-240,-70,0],[240,70,155]]}; }},
      {n:"켈빈 계산",k:"직접 해보기",h:"섭씨가 아니라 켈빈에 비례해요",
       b:`<p>10 °C에서 20 °C가 된다고 부피가 두 배가 되진 않아요. 0 °C에 273.15를 더한 <b>절대온도(K)</b>에 비례해요. 0 °C에서 2.00 L인 기체예요.</p>`,
       c:S=>{ const T=S.tc+T0, v=vol(S.tc); return ctl(range("섭씨온도","tc",S.tc,-100,300,25,S.tc+" °C","-100 °C","300 °C"))+`<p>${S.tc} °C = <b>${T.toFixed(1)} K</b>. 부피는 2.00 × (${T.toFixed(1)} ÷ 273.15) = <b>${v.toFixed(2)} L</b>예요.</p>`; },
       r:`0 °C(273 K)에서 273 °C(546 K)까지 올려야 절대온도가 두 배가 되어 부피도 두 배예요.`,
       scene:S=>{ const T=S.tc+T0, v=vol(S.tc), ch=part("thermo2Chamber","ch",-120,0,{fill:Math.min(1,v/4.4),dots:12,heat:S.tc>50?"hot":S.tc<0?"cold":0}), th=part("thermo2Gauge","th",145,0,{mode:"thermo",lvl:(S.tc+100)/400,val:Math.round(T)+" K",m:S.tc>50?"bad":S.tc<0?"teal":"acc"}); return {B:[ch,th],W:[link(ch,th,{tone:"solid"})],L:[above(ch,`V = ${v.toFixed(2)} L`,{tone:"sun"}),under(ch,"압력 1 atm 일정"),under(th,`${S.tc} °C`)],V:[[-210,-70,0],[220,70,160]]}; }},
      {n:"절대영도",k:"직접 해보기",h:"직선을 이으면 −273.15 °C예요",
       b:`<p>온도와 부피 그래프는 곧은 직선이에요. 온도가 낮아지는 쪽으로 직선을 이어 볼까요?</p>`,
       c:S=>{ const tc=PTS[S.pt]; return ctl(picks("온도 점 (°C)","pt",PTS.map(String),S.pt)+picks("직선 연장","ext",["측정 구간만","절대영도까지 잇기"],S.ext))+`<p>${S.ext?"부피가 0이 되는 곳은 <b>−273.15 °C (0 K)</b>, 절대온도의 시작점이에요.":`${tc} °C에서 부피는 <b>${vol(tc).toFixed(2)} L</b>예요. 1 °C마다 0 °C 부피의 1/273.15씩 늘어요.`}</p>`; },
       r:`실제 기체는 0 K에 닿기 전에 먼저 액체나 고체로 변해요.`,
       scene:S=>{ const z0=part("bar","z0",-250,0,{w:36,d:44,h:4,m:"off"}), B=PTS.map((t,i)=>part("bar","t"+i,-150+i*95,0,{w:46,d:48,h:Math.max(8,vol(t)*36),m:i===S.pt?"sun":"acc",grow:1,hit:["pt",i]})); const W=[{p:B.map(b=>[b.x+b.w/2,b.y+b.d/2,b.h+8]),tone:"acc thick",over:1}]; if(S.ext) W.push({p:[[z0.x+18,z0.y+22,6],[B[0].x+23,B[0].y+24,B[0].h+8]],tone:"sun",over:1}); return {B:[z0,...B],W,L:[under(z0,S.ext?"−273.15 °C (0 K)":"0 K",{tone:S.ext?"sun":"mute"}),above(B[S.pt],`${PTS[S.pt]} °C · ${vol(PTS[S.pt]).toFixed(1)} L`,{tone:"sun"}),under(B[4],"300 °C")],V:[[-270,-60,0],[270,60,190]]}; }},
      {n:"열기구",k:"직접 해보기",h:"데워진 공기는 밀도가 작아져요",legend:"바깥 공기는 20 °C(1.20 kg/m³), 풍선 부피는 1,000 m³, 바구니 무게는 180 kg으로 계산했어요.",
       b:`<p>열기구 아랫부분은 열려 있어요. 안쪽 공기를 데우면 팽창해 일부가 빠져나가고, 남은 공기의 <b>밀도</b>가 작아져 위로 떠요.</p>`,
       c:S=>{ const r=rhoIn(S.tin), lift=1000*(RHO0-r); return ctl(range("풍선 안 온도","tin",S.tin,20,120,10,S.tin+" °C","20 °C","120 °C"))+`<p>안쪽 밀도 <b>${r.toFixed(2)} kg/m³</b>, 뜨는 힘은 ${num(lift)} kg이에요. ${lift>180?"바구니 무게(180 kg)를 이겨 내고 <b>하늘로 떠올라요!</b>":"아직 바구니(180 kg)보다 작아 땅에 머물러요."}</p>`; },
       scene:S=>{ const r=rhoIn(S.tin), lift=1000*(RHO0-r), fly=Math.max(0,Math.min(1,(lift-180)/120)); const hb=part("thermo2Balloon","ha",-135,0,{shape:"hotair",hot:S.tin>20?1:0,lift:fly,z:fly*24,m:"acc"}), b1=part("bar","r0",85,0,{w:58,d:58,h:RHO0*110,m:"steel"}), b2=part("bar","r1",210,0,{w:58,d:58,h:r*110,m:fly?"sun":"teal"}); return {B:[hb,b1,b2],L:[under(hb,fly?"떠올랐어요!":"바닥에 있음",{tone:fly?"ok":"mute"}),above(b1,"바깥 1.20"),above(b2,`안쪽 ${r.toFixed(2)}`,{tone:"sun"})],V:[[-200,-70,0],[260,70,200]]}; }},
      {n:"부피 고정",k:"직접 해보기",h:"커지지 못하면 압력이 올라가요",
       b:`<p>튼튼한 밀폐 용기처럼 부피가 고정돼 있으면 기체가 커질 수 없어요. 대신 압력이 절대온도에 비례해 올라가요.</p>`,
       c:S=>{ const p=100*S.tk/300; return ctl(range("절대온도 T","tk",S.tk,200,600,20,S.tk+" K","200 K","600 K"))+`<p>300 K에서 100 kPa였던 기체가 ${S.tk} K에서는 <b>${p.toFixed(1)} kPa</b>가 돼요. 부피가 같으니 P ÷ T가 일정해요.</p>`; },
       r:`이 규칙을 게이뤼삭의 법칙이라고도 해요. 온도 두 배면 벽에 부딪히는 힘과 횟수가 합쳐져 압력도 두 배예요.`,
       scene:S=>{ const p=100*S.tk/300, ch=part("thermo2Chamber","bx",-125,0,{dir:"box",dots:14,heat:S.tk>360?"hot":S.tk<260?"cold":0,press:Math.max(0,(S.tk-260)/340)}), g=part("thermo2Gauge","gg",145,0,{mode:"dial",lvl:(p-50)/160,val:Math.round(p)+" kPa",st:p>160?"bad":p>125?"busy":"ok"}); return {B:[ch,g],W:[link(ch,g,{tone:"solid"})],L:[above(ch,`부피 고정 · ${S.tk} K`),under(ch,"밀폐 용기"),under(g,`압력 ${p.toFixed(0)} kPa`)],V:[[-210,-70,0],[220,70,155]]}; }},
      {n:"찌그러진 공",k:"직접 해보기",h:"따뜻한 물에 넣으면 펴져요",
       b:`<p>구멍이 나지 않은 찌그러진 탁구공을 따뜻한 물에 담가요. 공 안쪽 공기가 데워지면 어떻게 될까요?</p>`,
       c:S=>{ const ts=[10,35,65][S.wt], k=(ts+T0)/283.15; return ctl(picks("물의 온도","wt",["찬물 10 °C","미지근한 물 35 °C","따뜻한 물 65 °C"],S.wt))+`<p>안쪽 기체가 팽창하려는 힘이 <b>${Math.round((k-1)*100)}%</b> 커져요. ${S.wt===2?"부드러워진 껍질을 안쪽 공기가 밀어 올려 동그랗게 펴져요.":S.wt===1?"조금 펴지지만 아직 덜 데워졌어요.":"찬물에서는 변화가 없어요."}</p>`; },
       r:`겨울에 빵빵하던 축구공을 추운 밖에 두면 말랑해지는 것도 같은 원리예요.`,
       scene:S=>{ const cup=part("thermo2Balloon","cp",-125,0,{shape:"cup",lvl:.75,hot:S.wt===2?1:0,m:S.wt===2?"sun":"teal"}), ball=part("thermo2Balloon","pb",135,0,{shape:"balloon",nobase:1,rad:[.64,.78,.94][S.wt],dent:[1,.45,0][S.wt],m:"sun"}); return {B:[cup,ball],W:[{...link(cup,ball),arrow:1,tone:S.wt?"sun":"mute"}],L:[under(cup,["찬물 10 °C","미지근 35 °C","따뜻 65 °C"][S.wt]),above(ball,["찌그러짐","조금 펴짐","동그랗게 펴짐"][S.wt],{tone:S.wt===2?"ok":"sun"})],V:[[-200,-70,0],[210,70,155]]}; }},
      {n:"용기 경고",k:"직접 해보기",h:"밀폐 용기는 열을 피해야 해요",legend:"이상기체 기준 압력이며, 액화 가스는 온도가 오르면 압력이 훨씬 더 가파르게 올라요.",
       b:`<p>스프레이나 부탄가스 용기에 ‘40 °C 이상 보관 금지’가 적힌 까닭은 열을 받으면 내부 압력이 크게 오르기 때문이에요.</p>`,
       c:S=>{ const [nm,tc]=PLACES[S.pl], p=300*(tc+T0)/293.15; return ctl(picks("보관 장소","pl",PLACES.map(x=>x[0]),S.pl))+`<p>${nm}: 이상기체만으로도 <b>${Math.round(p)} kPa</b>예요. ${S.pl===2?"액화 가스는 압력이 더 급격히 올라 매우 위험해요. 화기를 멀리해요.":S.pl===1?"여름철 닫힌 차 안은 쉽게 60 °C를 넘어요. 두면 안 돼요.":"서늘하고 통풍이 잘되는 그늘에 보관해요."}</p>`; },
       r:`다 쓴 용기도 가스가 남을 수 있어 불에 넣지 말고 안전하게 분리배출해요.`,
       scene:S=>{ const [,tc,st]=PLACES[S.pl], p=300*(tc+T0)/293.15; const bx=part("thermo2Chamber","can",-165,0,{dir:"box",dots:16,heat:S.pl>0?"hot":0,press:[.15,.55,1][S.pl],m:S.pl===2?"bad":S.pl===1?"sun":"steel"}), g=part("thermo2Gauge","gg",20,0,{mode:"dial",lvl:[.25,.6,.96][S.pl],val:Math.round(p)+" kPa",st}), sf=part("safe","sf",200,0,{icon:S.pl===2?"x":"shield",m:S.pl===2?"bad":S.pl===1?"sun":"green"}); return {B:[bx,g,sf],W:[link(bx,g,{tone:"solid"})],L:[under(bx,"밀폐 용기"),above(g,["안전","주의","위험!"][S.pl],{tone:st==="ok"?"ok":st==="busy"?"sun":"bad"}),under(sf,S.pl?"열을 피하세요":"안전 보관")],V:[[-240,-70,0],[260,70,155]]}; }}
    ]};
})();

/* ═════════ 2장 새 레슨 3: IDEAL ═════════ */
const IDEAL=(()=>{
  const R=8.31, ATM=101.325;
  const UNITS=[["Pa · m³","8.31","J/(mol·K)","101,325 Pa × 0.0224 m³"],["kPa · L","8.31","kPa·L/(mol·K)","101.3 kPa × 22.4 L"],["atm · L","0.0821","atm·L/(mol·K)","1.00 atm × 22.4 L"]];
  const ASKS=[
    {nm:"압력 P",sym:"P",eq:"P = nRT ÷ V",calc:"2 × 8.31 × 300 ÷ 20",ans:"249.3 kPa",vals:["?","20 L","2 mol","300 K"]},
    {nm:"부피 V",sym:"V",eq:"V = nRT ÷ P",calc:"1 × 8.31 × 300 ÷ 100",ans:"24.9 L",vals:["100 kPa","?","1 mol","300 K"]},
    {nm:"몰 수 n",sym:"n",eq:"n = PV ÷ (RT)",calc:"150 × 20 ÷ (8.31 × 300)",ans:"1.20 mol",vals:["150 kPa","20 L","?","300 K"]},
    {nm:"온도 T",sym:"T",eq:"T = PV ÷ (nR)",calc:"200 × 12.5 ÷ (1 × 8.31)",ans:"300.8 K",vals:["200 kPa","12.5 L","1 mol","?"]}
  ];
  const REAL=[["보통 (300 K)",1.00,"분자가 멀고 빨라 이상기체 식과 거의 일치해요."],["고압 (300 atm)",1.13,"분자 자체의 부피 영향으로 실제 압력이 더 높아요."],["저온 (120 K)",0.78,"느린 분자끼리 끌어당겨 실제 압력이 더 낮아요."]];
  const tireG=t=>341.3*(t+273.15)/298.15-ATM;
  return {id:"ideal",title:"기체 법칙 하나로",sub:"보일, 샤를, 분자 수의 규칙을 PV = nRT 한 줄로 묶어 계산해요.",legend:SIM,key:"이상기체 상태방정식 PV=nRT 기체상수 R 보일샤를 실제기체 타이어 공기압",
    init:()=>({step:0,n:1,T:300,V:25,u:1,ask:0,v2:30,t2:300,rc:0,tout:25}),
    enter:()=>{},
    goals:[["세 법칙 하나로 합치기",0],["PV = nRT와 기체 상수 R",1],["변수 골라 풀기와 PV/T",3],["실제 기체와 타이어 공기압",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["통합 식","PV = nRT",1]];
      if(s===1){ const p=S.n*R*S.T/S.V; return [["압력 P",p.toFixed(1)+" kPa",1],["기압",(p/ATM).toFixed(2)+" atm",0]]; }
      if(s===2) return [["단위",UNITS[S.u][0],0],["상수 R",UNITS[S.u][1],1]];
      if(s===3) return [["구하는 값",ASKS[S.ask].nm,0],["답",ASKS[S.ask].ans,1]];
      if(s===4){ const p2=100*(30/S.v2)*(S.t2/300); return [["나중 압력 P₂",p2.toFixed(1)+" kPa",1],["PV ÷ T","10.0 일정",0]]; }
      if(s===5) return [["이상기체","1.00",0],["실제 기체 비율",REAL[S.rc][1].toFixed(2),1]];
      const pg=tireG(S.tout); return [["바깥 기온",S.tout+" °C",0],["계기 공기압",Math.round(pg)+" kPa",1]];
    },
    steps:[
      {n:"세 법칙",k:"개념",h:"따로 배운 규칙이 한 줄로 모여요",legend:EX,
       b:`<p>부피는 압력에 반비례(보일), 절대온도에 비례(샤를), 분자 수에 비례해요. 셋을 곱해 하나로 묶으면 <b>이상기체 상태방정식 PV = nRT</b>가 돼요.</p>`,
       r:`이 식 하나만 알면 보일·샤를·게이뤼삭 법칙을 따로 외우지 않아도 모두 꺼내 쓸 수 있어요.`,
       scene:()=>{ const a=part("chip","b1",-195,-115,{w:98,d:86,text:"V∝1/P",fs:16,m:"acc"}), b=part("chip","b2",-195,0,{w:98,d:86,text:"V∝T",fs:17,m:"sun"}), c=part("chip","b3",-195,115,{w:98,d:86,text:"V∝n",fs:17,m:"teal"}), h=part("hub","eq",130,0,{w:136,d:106,h:46,m:"acc",icon:"check"}); return {B:[a,b,c,h],W:[a,b,c].map(x=>({...link(x,h,{at:-35}),flow:go2(1.6,"sun",1)})),L:[above(a,"보일"),above(b,"샤를"),under(c,"아보가드로"),above(h,"PV = nRT",{tone:"sun"})],V:[[-260,-170,0],[220,170,110]]}; }},
      {n:"PV = nRT",k:"직접 해보기",h:"몰 수·온도·부피로 압력을 구해요",legend:"R = 8.31 kPa·L/(mol·K)로 계산했어요.",
       b:`<p>기체의 양(n), 절대온도(T), 부피(V)를 바꾸며 압력 P가 어떻게 계산되는지 직접 확인해 보세요.</p>`,
       c:S=>{ const p=S.n*R*S.T/S.V; return ctl(range("몰 수 n","n",S.n,.5,3,.5,S.n+" mol","0.5","3.0")+range("절대온도 T","T",S.T,200,500,50,S.T+" K","200 K","500 K")+range("부피 V","V",S.V,10,50,5,S.V+" L","10 L","50 L"))+`<p>P = ${S.n} × 8.31 × ${S.T} ÷ ${S.V} = <b>${p.toFixed(1)} kPa</b> (${(p/ATM).toFixed(2)} atm)예요.</p>`; },
       scene:S=>{ const p=S.n*R*S.T/S.V, ch=part("thermo2Chamber","ch",-125,0,{fill:S.V/50,dots:Math.min(26,Math.round(S.n*8)),heat:S.T>=400?"hot":S.T<=250?"cold":0,press:Math.min(1,p/600)}), g=part("thermo2Gauge","gg",145,0,{mode:"dial",lvl:Math.min(1,p/500),val:Math.round(p)+" kPa",st:p>400?"bad":p>220?"busy":"ok"}); return {B:[ch,g],W:[link(ch,g,{tone:"solid"})],L:[above(ch,`${S.n} mol · ${S.T} K`),under(ch,`V = ${S.V} L`),under(g,`${(p/ATM).toFixed(2)} atm`)],V:[[-210,-70,0],[220,70,155]]}; }},
      {n:"기체 상수 R",k:"직접 해보기",h:"단위에 따라 R 숫자가 달라져요",
       b:`<p>기체 상수 <b>R</b>은 압력과 부피 단위에 따라 숫자가 바뀌어요. 0 °C, 1기압에서 기체 1 mol을 세 단위로 비교해 봐요.</p>`,
       c:S=>{ const [u,rv,un,pv]=UNITS[S.u]; return ctl(picks("압력과 부피 단위","u",UNITS.map(x=>x[0]),S.u))+`<p>${pv} ÷ (1 × 273.15) = <b>${rv} ${un}</b>예요. ${S.u===1?"1 kPa × 1 L = 1 J이라 8.31로 같아요.":S.u===2?"1 atm = 101.325 kPa로 나눈 값이에요.":"SI 기본 단위 값이에요."}</p>`; },
       r:`정밀한 값은 8.314 J/(mol·K)예요. 계산 전에 단위를 한 세트로 맞춰요.`,
       scene:S=>{ const ch=part("thermo2Chamber","c0",-175,0,{dir:"box",dots:12,mark:"1 mol · 273 K"}); const bs=UNITS.map((x,i)=>part("chip","u"+i,95,(i-1)*125,{w:122,d:86,text:`R=${x[1]}`,fs:16,m:i===S.u?"sun":"steel",hit:["u",i]})); return {B:[ch,...bs],W:bs.map((b,i)=>({...link(ch,b,{at:-45}),flow:i===S.u?go2(1.4,"sun",2):null})),L:[under(ch,"같은 기체 상태"),...bs.map((b,i)=>above(b,UNITS[i][0],{tone:i===S.u?"sun":"mute"}))],V:[[-250,-170,0],[200,170,150]]}; }},
      {n:"풀이 순서",k:"직접 해보기",h:"모르는 변수 하나를 골라 풀어요",
       b:`<p>네 변수(P, V, n, T) 중 셋을 알면 나머지 하나를 구할 수 있어요. 구할 변수를 고르면 식이 어떻게 바뀌는지 보세요.</p>`,
       c:S=>{ const a=ASKS[S.ask]; return ctl(picks("구할 변수 고르기","ask",ASKS.map(x=>x.nm),S.ask))+`<p><b>${a.eq}</b> → ${a.calc} = <b>${a.ans}</b>예요.</p>`; },
       r:`온도가 섭씨(°C)로 주어지면 꼭 273.15를 더해 켈빈(K)으로 바꾼 뒤 넣어요.`,
       scene:S=>{ const a=ASKS[S.ask], pos=[[-195,-85],[195,-85],[-195,85],[195,85]], names=["P","V","n","T"]; const B=names.map((nm,i)=>part("chip","v"+i,pos[i][0],pos[i][1],{w:106,d:88,text:`${nm}=${a.vals[i]}`,fs:14,m:i===S.ask?"sun":"acc",hit:["ask",i]})); const t=B[S.ask]; const W=B.filter((_,i)=>i!==S.ask).map(b=>({...link(b,t,{at:0}),flow:go2(1.4,"sun",1)})); return {B,W,L:[above(t,`정답 ${a.ans}`,{tone:"sun"})],V:[[-260,-140,0],[260,140,100]]}; }},
      {n:"PV/T 일정",k:"직접 해보기",h:"기체가 안 새면 앞뒤를 바로 이어줘요",
       b:`<p>용기에서 기체가 새지 않으면 몰 수 n이 그대로예요. 그래서 <b>P₁V₁ ÷ T₁ = P₂V₂ ÷ T₂</b>가 성립해요. 처음은 100 kPa, 30 L, 300 K예요.</p>`,
       c:S=>{ const p2=100*(30/S.v2)*(S.t2/300); return ctl(range("나중 부피 V₂","v2",S.v2,15,45,5,S.v2+" L","15 L","45 L")+range("나중 온도 T₂","t2",S.t2,240,420,30,S.t2+" K","240 K","420 K"))+`<p>P₂ = 100 × (30 ÷ ${S.v2}) × (${S.t2} ÷ 300) = <b>${p2.toFixed(1)} kPa</b>예요. 부피와 온도가 함께 바뀌어도 바로 구해요.</p>`; },
       scene:S=>{ const p2=100*(30/S.v2)*(S.t2/300), c1=part("thermo2Chamber","c1",-165,0,{fill:30/45,dots:12,mark:"100 kPa"}), c2=part("thermo2Chamber","c2",165,0,{fill:S.v2/45,dots:12,heat:S.t2>330?"hot":S.t2<270?"cold":0,press:Math.min(1,p2/260),mark:Math.round(p2)+" kPa"}); return {B:[c1,c2],W:[{...link(c1,c2),flow:go2(1.6,"sun",2),arrow:1}],L:[above(c1,"30 L · 300 K"),under(c1,"처음 상태"),above(c2,`${S.v2} L · ${S.t2} K`,{tone:"sun"}),under(c2,"나중 상태")],V:[[-240,-70,0],[240,70,155]]}; }},
      {n:"진짜 기체",k:"직접 해보기",h:"아주 좁거나 차가우면 어긋나요",legend:"질소 기체의 실제 거동 경향을 단순화해 나타낸 예시 값이에요.",
       b:`<p>이상기체 식은 분자 크기를 0, 서로 당기는 힘을 0으로 가정해요. 일상에서는 아주 잘 맞지만 극단적인 조건에서는 조금 어긋나요.</p>`,
       c:S=>ctl(picks("조건 고르기","rc",REAL.map(x=>x[0]),S.rc))+`<p>PV ÷ (nRT) 비율이 <b>${REAL[S.rc][1].toFixed(2)}</b>예요. ${REAL[S.rc][2]}</p>`,
       r:`분자 크기와 인력을 보정한 식을 반데르발스 상태방정식이라고 해요.`,
       scene:S=>{ const z=REAL[S.rc][1], ch=part("thermo2Chamber","rg",-155,0,{dir:"box",dots:S.rc===1?24:12,big:S.rc===1?1:0,heat:S.rc===2?"cold":0,press:S.rc===1?.8:0,gas:S.rc===2?"teal":"acc"}); const b1=part("bar","id",70,0,{w:58,d:58,h:100,m:"steel"}), b2=part("bar","rl",195,0,{w:58,d:58,h:z*100,m:S.rc===0?"green":S.rc===1?"bad":"sun"}); return {B:[ch,b1,b2],L:[under(ch,["넓고 빠름","분자 크기 영향","인력 영향"][S.rc]),above(b1,"이상기체 1.00"),above(b2,`실제 ${z.toFixed(2)}`,{tone:S.rc?"sun":"ok"})],V:[[-230,-70,0],[250,70,170]]}; }},
      {n:"타이어",k:"직접 해보기",h:"겨울 아침에 공기압 경고등이 켜져요",legend:"25 °C에서 계기압 240 kPa(절대압 341.3 kPa)로 채운 타이어, 부피 일정으로 계산했어요.",
       b:`<p>타이어 공기압 계기는 바깥 기압(101.3 kPa)을 뺀 <b>계기압</b>을 보여 줘요. 기온이 뚝 떨어지면 공기가 새지 않아도 공기압이 낮아져요.</p>`,
       c:S=>{ const pg=tireG(S.tout); return ctl(range("바깥 기온","tout",S.tout,-15,40,5,S.tout+" °C","-15 °C","40 °C"))+`<p>계기 공기압 <b>${Math.round(pg)} kPa</b>. ${pg<210?"권장보다 낮아져 경고등이 켜질 수 있어요. 공기를 보충해야 해요.":pg>252?"한여름이나 주행 직후에는 공기압이 조금 올라가요.":"적정 범위에 있어요."}</p>`; },
       r:`계절별 기온과 기압 변화는 ‘지구와 우주’ 앱의 날씨 단원에서도 이어져요.`,
       scene:S=>{ const pg=tireG(S.tout), st=pg<210?"bad":pg>252?"busy":"ok"; const tw={id:"tire",...WHEEL,x:-205,y:-38,z:8,w:116,d:54,h:116,tone:"dark"}, rim={id:"rim",...WHEEL,x:-176,y:-36,z:37,w:58,d:58,h:58,tone:st==="bad"?"bad":"sun"}; const g=part("thermo2Gauge","gg",25,0,{mode:"dial",lvl:(pg-170)/110,val:Math.round(pg)+" kPa",st}), th=part("thermo2Gauge","th",195,0,{mode:"thermo",lvl:(S.tout+15)/55,val:S.tout+" °C",m:S.tout<0?"teal":S.tout>25?"bad":"acc"}); return {B:[tw,rim,g,th],W:[{p:[[-90,0,48],[-15,0,48]],tone:"solid"}],L:[{id:"tl",x:-147,y:0,z:124,dy:-26,text:pg<210?"공기압 낮음!":"타이어",tone:pg<210?"bad":"mute"},under(g,"계기압"),under(th,"바깥 기온")],V:[[-230,-60,0],[250,60,160]]}; }}
    ]};
})();

/* ═════════ 2장 새 레슨 4: MOLE ═════════ */
const MOLE=(()=>{
  const NA=6.02, SUBS=[["물 H₂O",18,"teal"],["질소 N₂",28,"acc"],["산소 O₂",32,"green"],["이산화탄소 CO₂",44,"violet"]];
  const GASES=[["수소 H₂",2,"sun"],["질소 N₂",28,"acc"],["산소 O₂",32,"green"],["이산화탄소 CO₂",44,"violet"]];
  const AIRC=[["건조한 공기",29.0,"steel","질소 78%·산소 21%·아르곤 1%의 가중 평균이에요."],["헬륨 He",4.0,"sun","공기(29)보다 훨씬 가벼워 풍선에 넣으면 위로 떠올라요."],["수증기 H₂O",18.0,"teal","공기보다 가벼워 습한 공기는 같은 온도의 마른 공기보다 약간 가벼워요."],["이산화탄소 CO₂",44.0,"violet","공기보다 무거워 바람이 없으면 바닥 쪽에 가라앉기 쉬워요."]];
  const CMP=[["물 (액체)",18,18,"cup","teal"],["소금 (고체)",58.5,27,"pack","white"],["철 (고체)",55.8,7.1,"pack","steel"],["질소 (기체)",28,22400,"chamber","acc"]];
  const fmtSci=(n)=>{ const v=n*NA; return v>=10?`${(v/10).toFixed(2)}×10²⁴`:`${v.toFixed(2)}×10²³`; };
  return {id:"mole",title:"한 줌에 몇 개",sub:"눈에 안 보이는 수많은 분자를 ‘몰’이라는 묶음으로 세어 봐요.",legend:SIM,key:"몰 mol 아보가드로수 몰질량 분자량 22.4L 표준상태 공기",
    init:()=>({step:0,sub:0,gram:36,ml:180,gk:1,nm:1,ac:0,ci:0,mi:1}),
    enter:()=>{},
    goals:[["6.02×10²³개 묶음 단위",0],["질량과 물 한 컵 계산",1],["표준 상태 1 mol = 22.4 L",3],["공기 분자량과 1몰 비교",4],["분자 한 개의 질량",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["1몰 개수","6.02×10²³개",1]];
      if(s===1){ const [,M]=SUBS[S.sub], n=S.gram/M; return [["몰 수",n.toFixed(2)+" mol",1],["분자 수",fmtSci(n)+"개",0]]; }
      if(s===2){ const n=S.ml/18; return [["물의 양",S.ml+" mL",0],["몰 수",n+" mol",0],["분자 수",fmtSci(n)+"개",1]]; }
      if(s===3){ const [,M]=GASES[S.gk]; return [["부피 (0 °C, 1 atm)",(S.nm*22.4).toFixed(1)+" L",1],["질량",(S.nm*M).toFixed(1)+" g",0]]; }
      if(s===4) return [["공기 평균","29.0 g/mol",0],["고른 기체",AIRC[S.ac][1].toFixed(1)+" g/mol",1]];
      if(s===5) return [["입자 수","6.02×10²³개",0],["1몰 부피",num(CMP[S.ci][2])+" mL",1]];
      const [,M]=GASES[S.mi]; return [["몰질량",M+" g/mol",0],["분자 1개",(M/NA).toFixed(2)+"×10⁻²³ g",1]];
    },
    steps:[
      {n:"묶음 단위",k:"개념",h:"연필 한 다스처럼 분자는 1몰로 세요",legend:EX,
       b:`<p>분자는 너무 작아 하나씩 세면 숫자가 끝없이 길어져요. 연필 12자루를 한 다스로 묶듯, 입자 <b>6.02 × 10²³개</b>를 <b>1몰(mol)</b>로 묶어요.</p>`,
       r:`6.02 × 10²³을 아보가드로 수라고 해요. 1몰은 6천억의 1조 배가 넘는 어마어마한 수예요.`,
       scene:()=>{ const a=part("pack","d1",-205,0,{w:64,d:58,h:46,m:"card",text:"12",fs:18}), b=part("pack","d2",-35,0,{w:76,d:68,h:54,m:"sun",text:"30",fs:18}), c=part("thermo2Chamber","d3",175,0,{dir:"box",dots:24,gas:"acc",mark:"1 mol"}); return {B:[a,b,c],L:[under(a,"연필 1다스"),under(b,"달걀 1판"),above(c,"6.02×10²³개",{tone:"sun"}),under(c,"분자 1몰")],V:[[-260,-70,0],[260,70,155]]}; }},
      {n:"몰 계산",k:"직접 해보기",h:"질량을 1몰 무게로 나눠요",
       b:`<p>분자마다 1몰의 무게인 <b>몰질량(g/mol)</b>이 달라요. 질량을 몰질량으로 나누면 몰 수가 나와요.</p>`,
       c:S=>{ const [nm,M]=SUBS[S.sub], n=S.gram/M; return ctl(picks("물질","sub",["물","질소","산소","CO₂"],S.sub)+range("질량","gram",S.gram,12,120,6,S.gram+" g","12 g","120 g"))+`<p>${nm}(${M} g/mol): ${S.gram} ÷ ${M} = <b>${n.toFixed(2)} mol</b> (${fmtSci(n)}개)예요.</p>`; },
       r:`몰질량은 분자량 뒤에 g/mol을 붙인 값과 같아요.`,
       scene:S=>{ const [nm,M,col]=SUBS[S.sub], n=S.gram/M; const b1=part("bar","g",-195,0,{w:66,d:62,h:12+S.gram*1.2,m:col,grow:1}), dv=part("chip","dv",0,0,{w:102,d:86,text:`÷ ${M}`,fs:20,m:"sun"}), b2=part("bar","n",195,0,{w:66,d:62,h:Math.max(12,n*24),m:"acc",grow:1}); return {B:[b1,dv,b2],W:[link(b1,dv),{...link(dv,b2),arrow:1}],L:[above(b1,`${S.gram} g`),under(dv,`몰질량 ${M}`),above(b2,`${n.toFixed(2)} mol`,{tone:"sun"})],V:[[-250,-70,0],[250,70,180]]}; }},
      {n:"물 한 컵",k:"직접 해보기",h:"물 한 컵에 분자가 몇 개 들었을까요?",legend:"물의 밀도는 1 g/mL, 몰질량은 18 g/mol로 계산했어요.",
       b:`<p>물 18 mL가 딱 18 g, 곧 <b>1몰</b>이에요. 컵에 물을 따르며 안에 담긴 물 분자 수를 세어 볼까요?</p>`,
       c:S=>{ const n=S.ml/18; return ctl(range("물의 양","ml",S.ml,18,360,18,S.ml+" mL","18 mL","360 mL"))+`<p>${S.ml} g ÷ 18 = <b>${n} mol</b>. 물 분자가 약 <b>${fmtSci(n)}개</b> 들어 있어요. ${n===10?"평범한 종이컵 한 컵 분량이에요.":""}</p>`; },
       r:`물 한 컵(180 mL) 속 분자 수는 지구 모든 바다의 물 컵 수보다도 훨씬 많아요.`,
       scene:S=>{ const n=S.ml/18, cp=part("thermo2Balloon","cup",-125,0,{shape:"cup",lvl:S.ml/360,m:"teal"}), br=part("bar","mb",140,0,{w:76,d:68,h:12+n*8.5,m:"sun",grow:1}); return {B:[cp,br],W:[{...link(cp,br),arrow:1,tone:"acc"}],L:[above(cp,`${S.ml} mL = ${S.ml} g`),under(cp,"물 컵"),above(br,`${n} mol (${fmtSci(n)}개)`,{tone:"sun"})],V:[[-210,-70,0],[230,70,200]]}; }},
      {n:"22.4 L",k:"직접 해보기",h:"종류가 달라도 1몰 부피는 같아요",legend:"0 °C(273.15 K), 1 atm(101,325 Pa) 표준 상태 기준이에요.",
       b:`<p>기체는 분자 사이가 멀어 종류와 상관없이 0 °C, 1기압에서 1몰이 약 <b>22.4 L</b>예요.</p>`,
       c:S=>{ const [nm,M]=GASES[S.gk], v=S.nm*22.4, m=S.nm*M; return ctl(picks("기체 종류","gk",["H₂","N₂","O₂","CO₂"],S.gk)+range("몰 수","nm",S.nm,.5,3,.5,S.nm+" mol","0.5","3.0"))+`<p>부피는 ${S.nm} × 22.4 = <b>${v.toFixed(1)} L</b>로 같지만, 질량은 <b>${m.toFixed(1)} g</b>으로 달라요.</p>`; },
       r:`PV = nRT에 n=1, 273.15 K, 101.325 kPa를 넣으면 약 22.41 L예요.`,
       scene:S=>{ const [nm,M,col]=GASES[S.gk], v=S.nm*22.4, m=S.nm*M; const bx=part("thermo2Chamber","gb",-120,0,{dir:"box",dots:Math.round(S.nm*8),gas:col,w:105+S.nm*22,d:76+S.nm*12,h:84+S.nm*18,mark:v.toFixed(1)+" L"}); const mb=part("bar","ms",165,0,{w:62,d:62,h:Math.max(10,m*1.25),m:col,grow:1}); return {B:[bx,mb],L:[above(bx,`${v.toFixed(1)} L (종류 무관)`,{tone:"sun"}),under(bx,nm),above(mb,`질량 ${m.toFixed(1)} g`)],V:[[-220,-70,0],[240,70,190]]}; }},
      {n:"공기 무게",k:"직접 해보기",h:"공기 1몰은 평균 약 29 g이에요",
       b:`<p>마른 공기는 질소(28) 78%, 산소(32) 21%, 아르곤(40) 1%가 섞여 있어요. 비율대로 더하면 평균 몰질량은 <b>29.0 g/mol</b>이에요.</p>`,
       c:S=>{ const [nm,M,,txt]=AIRC[S.ac]; return ctl(picks("공기와 비교할 기체","ac",AIRC.map(x=>x[0]),S.ac))+`<p><b>${nm} (${M} g/mol)</b>: ${txt}</p>`; },
       r:`0.78 × 28 + 0.21 × 32 + 0.01 × 40 = 28.96 g/mol이에요. 29보다 가벼우면 뜨고, 무거우면 가라앉아요.`,
       scene:S=>{ const [nm,M,col]=AIRC[S.ac]; const bN=part("bar","an",-150,0,{w:64,d:64,h:78,m:"acc"}), bO=part("bar","ao",-150,0,{z:78,w:64,d:64,h:21,m:"green"}), bA=part("bar","aa",-150,0,{z:99,w:64,d:64,h:4,m:"steel"}); const bC=part("bar","cm",150,0,{w:72,d:72,h:Math.max(14,M*3.5),m:col,grow:1}); return {B:[bN,bO,bA,bC],L:[above(bA,"공기 평균 29.0"),under(bN,"N₂ 78% · O₂ 21%"),above(bC,`${nm} ${M}`,{tone:"sun"}),under(bC,M<29?"공기보다 가벼움":M>29?"공기보다 무거움":"기준 공기")],V:[[-220,-70,0],[230,70,185]]}; }},
      {n:"1몰 비교",k:"직접 해보기",h:"같은 1몰인데 크기가 천차만별이에요",
       b:`<p>물, 소금, 철, 질소 기체를 모두 똑같이 <b>1몰(6.02 × 10²³개)</b>씩 놓았어요. 상태에 따라 부피가 얼마나 다른지 골라 보세요.</p>`,
       c:S=>{ const [nm,g,v]=CMP[S.ci]; return ctl(picks("물질 1몰 고르기","ci",CMP.map(x=>x[0]),S.ci))+`<p>${nm} 1몰은 질량 <b>${g} g</b>, 부피 <b>${num(v)} mL</b>예요. ${S.ci===3?"고체·액체보다 빈 공간이 훨씬 넓어 부피가 수천 배 커요.":"입자들이 바짝 붙어 있어 한 줌 안에 모두 들어가요."}</p>`; },
       r:`질소 기체 1몰(22,400 mL)은 철 1몰(7.1 mL)보다 부피가 3,100배 넘게 커요.`,
       scene:S=>{ const [nm,g,v,sh,col]=CMP[S.ci]; const mb=part("bar","wm",-165,0,{w:66,d:62,h:g*2.3,m:col,grow:1}); const obj=sh==="cup"?part("thermo2Balloon","ob",135,0,{shape:"cup",lvl:.45,m:col}):sh==="chamber"?part("thermo2Chamber","ob",135,0,{dir:"box",w:176,d:114,h:154,dots:14,gas:col,mark:"22.4 L"}):part("pack","ob",135,0,{w:v>15?64:48,d:v>15?58:44,h:v>15?52:38,m:col,text:v+"mL",fs:13}); return {B:[mb,obj],L:[above(mb,`질량 ${g} g`),under(mb,"1몰 무게"),above(obj,`부피 ${num(v)} mL`,{tone:"sun"}),under(obj,"6.02×10²³개 동일")],V:[[-230,-70,0],[250,70,185]]}; }},
      {n:"분자 한 개",k:"직접 해보기",h:"분자 한 개는 얼마나 가벼울까요?",
       b:`<p>1몰의 무게를 아보가드로 수(6.02 × 10²³)로 나누면 <b>분자 한 개</b>의 질량이 나와요.</p>`,
       c:S=>{ const [nm,M]=GASES[S.mi]; return ctl(picks("분자 고르기","mi",["H₂ (2)","N₂ (28)","O₂ (32)","CO₂ (44)"],S.mi))+`<p>${nm} 1개 = ${M} ÷ (6.02 × 10²³) ≈ <b>${(M/NA).toFixed(2)} × 10⁻²³ g</b>예요.</p>`; },
       r:`이산화탄소(CO₂) 분자 한 개는 수소(H₂) 분자 한 개보다 22배 무거워요.`,
       scene:S=>{ const [nm,M,col]=GASES[S.mi], big1=part("pack","mol",-195,0,{w:84,d:76,h:72,m:col,text:`${M} g`,fs:18}), one=part("chip","one",185,0,{w:74,d:74,h:24,m:"sun",text:"1개",fs:16}); return {B:[big1,one],W:[{...link(big1,one),arrow:1,flow:go2(1.5,"sun",2)}],L:[above(big1,`1몰 (${nm})`),{id:"dv",x:0,y:0,z:20,dy:-30,text:"÷ 6.02×10²³",tone:"mute"},above(one,`${(M/NA).toFixed(2)}×10⁻²³ g`,{tone:"sun"})],V:[[-250,-70,0],[250,70,130]]}; }}
    ]};
})();

/* ═════════ 2장 새 레슨 5: DIFFUSE ═════════ */
const DIFFUSE=(()=>{
  const PRES=[["1 atm",1,24],["0.5 atm",.5,14],["0.1 atm",.1,6],["0.001 atm",.001,2]];
  const GAS=[["헬륨 He",4,"sun"],["메테인 CH₄",16,"teal"],["질소 N₂",28,"acc"],["이산화탄소 CO₂",44,"violet"]];
  const vrms=(T,M)=>Math.sqrt(3*8.314*T/(M/1000));
  const walk=memo((seed,n)=>{ const r=rng(seed*31+7), out=[[0,0]]; let x=0,y=0; for(let i=0;i<n;i++){ const a=r()*Math.PI*2; x=Math.max(-145,Math.min(145,x+Math.cos(a)*26)); y=Math.max(-85,Math.min(85,y+Math.sin(a)*26)); out.push([x,y]); } return out; });
  return {id:"diffusion",title:"퍼지는 냄새",sub:"바람이 없어도 향수 냄새가 방 구석까지 퍼지는 까닭을 살펴봐요.",legend:SIM,key:"확산 브라운운동 지그재그 평균자유경로 그레이엄 유리관 엔트로피",
    init:()=>({step:0,st:25,sd:1,pr:0,gk:2,T:300,dist:2,pg:60,mx:0}),
    enter:()=>{},
    acts:{reseed:S=>{ S.sd=(S.sd%9)+1; }},
    goals:[["농도 차이로 퍼지는 확산",0],["충돌 지그재그와 자유 경로",1],["온도·무게와 확산 빠르기",3],["유리관 두 기체와 한 방향",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["이동 방향","진한 곳 → 옅은 곳",1]];
      if(s===1){ const pts=walk(S.sd,S.st), end=pts.at(-1), d=Math.hypot(end[0],end[1]); return [["걸은 총 길이",S.st*26+" 칸",0],["출발점 거리",Math.round(d)+" 칸",1]]; }
      if(s===2){ const lam=68/PRES[S.pr][1]; return [["기압",PRES[S.pr][1]+" atm",0],["평균 자유 경로",lam>=1000?(lam/1000).toFixed(0)+" μm":Math.round(lam)+" nm",1]]; }
      if(s===3){ const [nm,M]=GAS[S.gk]; return [[nm,Math.round(vrms(S.T,M))+" m/s",1],["온도",S.T+" K",0]]; }
      if(s===4) return [["거리",S.dist+" m",0],["확산 시간 비율",S.dist*S.dist+"배",1]];
      if(s===5){ const a=(S.pg*.594).toFixed(1), b=(S.pg*.406).toFixed(1); return [["NH₃ 이동",a+" cm",1],["HCl 이동",b+" cm",0]]; }
      return [["칸막이",S.mx?"열림":"닫힘",0],["섞인 정도",S.mx+"%",1]];
    },
    steps:[
      {n:"퍼지는 향",k:"개념",h:"바람이 없어도 방 안으로 퍼져요",legend:EX,
       b:`<p>방 한쪽에서 향수를 뿌리면 공기가 고요해도 곧 반대편까지 냄새가 닿아요. 분자가 스스로 움직이며 진한 곳에서 옅은 곳으로 퍼지는 일을 <b>확산</b>이라고 해요.</p>`,
       r:`물속에 잉크를 한 방울 떨어뜨려도 저절로 퍼져요. 기체는 액체보다 분자 사이가 넓어 훨씬 빨라요.`,
       scene:()=>{ const bt=part("thermo2Balloon","bt",-210,0,{shape:"bottle",m:"violet",lvl:.75}), rm=part("thermo2Chamber","rm",65,0,{dir:"h",w:280,d:100,h:92,wall:1,open:1,mix:.55,dots:18,dots2:0,gas:"violet"}); return {B:[bt,rm],W:[{...link(bt,rm),flow:go2(1.4,"sun",2)}],L:[under(bt,"향수병"),above(rm,"진한 곳 → 옅은 곳",{tone:"sun"}),under(rm,"방 안 공기")],V:[[-270,-70,0],[240,70,140]]}; }},
      {n:"지그재그",k:"직접 해보기",h:"공기 분자와 부딪히며 꺾여요",
       b:`<p>향수 분자는 곧장 날아가지 못해요. 수많은 공기 분자와 부딪히며 매번 방향이 바뀌는 <b>지그재그 길</b>을 걸어요.</p>`,
       c:S=>{ const pts=walk(S.sd,S.st), end=pts.at(-1), d=Math.hypot(end[0],end[1]); return ctl(range("충돌 횟수","st",S.st,5,60,5,S.st+"번","5번","60번")+act("reseed","다른 길 보기",1))+`<p>총 <b>${S.st*26}칸</b>을 날아갔지만 출발점과의 직선 거리는 <b>${Math.round(d)}칸</b>뿐이에요. 충돌이 늘수록 제자리 근처를 맴돌아요.</p>`; },
       r:`이렇게 부딪히며 무작위로 움직이는 길을 무작위 행보라고 해요. 꽃가루가 물에서 떨리는 브라운 운동도 같은 원리예요.`,
       scene:S=>{ const pts=walk(S.sd,S.st), end=pts.at(-1), pd=part("pad","fl",0,0,{w:340,d:210,h:8}); const st={id:"s0",...CYL,x:-7,y:-7,z:8,w:14,d:14,h:10,tone:"green"}, en={id:"e0",...CYL,x:end[0]-7,y:end[1]-7,z:8,w:14,d:14,h:12,tone:"sun"}; const W=[{p:pts.map(([x,y])=>[x,y,14]),tone:"acc thick",over:1},{p:[[0,0,16],[end[0],end[1],16]],tone:"sun",over:1}]; const [,sy0]=P(0,0,18), [,sy1]=P(end[0],end[1],20), hi=sy1<sy0; return {B:[pd,st,en],W,L:[{id:"ls",x:0,y:0,z:18,dy:hi?34:-32,text:"출발",tone:"ok"},{id:"le",x:end[0],y:end[1],z:20,dy:hi?-32:34,text:"도착",tone:"sun"}],V:[[-190,-120,0],[190,120,60]]}; }},
      {n:"자유 경로",k:"직접 해보기",h:"충돌 없이 곧장 가는 평균 거리",legend:"300 K 공기 기준(1 atm에서 약 68 nm)으로 계산했어요.",
       b:`<p>분자가 다음 충돌까지 곧장 가는 평균 거리를 <b>평균 자유 경로</b>라고 해요. 기압이 낮을수록 장애물이 줄어 길어져요.</p>`,
       c:S=>{ const [nm,pa]=PRES[S.pr], lam=68/pa; return ctl(picks("기압 조건","pr",PRES.map(x=>x[0]),S.pr))+`<p>${nm}: 약 <b>${lam>=1000?(lam/1000).toFixed(0)+" μm":Math.round(lam)+" nm"}</b>예요. ${S.pr===0?"1 mm도 안 되는 사이에 만 번 넘게 부딪혀요.":S.pr===3?"기압이 1,000분의 1이면 거리도 1,000배 길어져요.":"공기가 희박해져 더 멀리 곧장 날아가요."}</p>`; },
       scene:S=>{ const [,pa,dn]=PRES[S.pr], lam=68/pa, ch=part("thermo2Chamber","ch",-130,0,{dir:"h",w:220,d:92,h:86,wall:1,open:1,mix:1,dots:dn,dots2:0,gas:"acc"}); const br=part("bar","lm",175,0,{w:68,d:62,h:20+Math.log10(lam/10)*46,m:"sun",grow:1}); return {B:[ch,br],L:[under(ch,`기압 ${pa} atm`),above(br,lam>=1000?(lam/1000).toFixed(0)+" μm":Math.round(lam)+" nm",{tone:"sun"}),under(br,"평균 자유 경로")],V:[[-250,-60,0],[240,60,185]]}; }},
      {n:"빠르기",k:"직접 해보기",h:"뜨겁고 가벼울수록 빨라요",legend:"기체 분자의 제곱평균제곱근 속력 √(3RT/M)으로 계산했어요.",
       b:`<p>같은 온도에서는 가벼운 분자가 더 빨라요. 온도를 올리면 모든 분자가 빨라져 확산도 빨라져요.</p>`,
       c:S=>{ const [nm,M]=GAS[S.gk], v=vrms(S.T,M); return ctl(picks("기체","gk",["He","CH₄","N₂","CO₂"],S.gk)+range("절대온도 T","T",S.T,200,600,50,S.T+" K","200 K","600 K"))+`<p>${nm}(${M}): 평균 속력 약 <b>${num(v)} m/s</b>예요. ${S.gk===0?"헬륨은 CO₂보다 3배 넘게 빨라요.":"√(T ÷ M)에 비례해 빨라져요."}</p>`; },
       r:`확산 빠르기가 몰질량의 제곱근에 반비례하는 규칙이 그레이엄의 법칙이에요.`,
       scene:S=>{ const B=GAS.map(([nm,M,col],i)=>part("bar","v"+i,-195+i*130,0,{w:62,d:58,h:Math.max(12,vrms(S.T,M)*.095),m:i===S.gk?"sun":col,grow:1,hit:["gk",i]})); const [nm,M]=GAS[S.gk]; return {B,L:[above(B[S.gk],`${nm} ${num(vrms(S.T,M))} m/s`,{tone:"sun"}),...B.map((b,i)=>under(b,GAS[i][0].split(" ")[0]))],V:[[-240,-60,0],[240,60,205]]}; }},
      {n:"느린 확산",k:"직접 해보기",h:"초속 수백 m인데 왜 느릴까요?",legend:"바람이 전혀 없는 순수 확산에서 시간이 거리의 제곱에 비례하는 성질을 보여 줘요.",
       b:`<p>분자는 초속 수백 m로 달리지만 충돌 때문에 순수 확산 시간은 거리의 제곱에 비례해요. 거리 2배면 시간은 <b>4배</b>예요.</p>`,
       c:S=>ctl(range("퍼져야 할 거리","dist",S.dist,1,5,1,S.dist+" m","1 m","5 m"))+`<p>순수 확산 시간은 1 m 때의 <b>${S.dist*S.dist}배</b>로 늘어나요. 그래도 분자는 절대 멈추지 않아요.</p>`,
       r:`실제 방에서 냄새가 더 빨리 닿는 것은 미세한 공기 흐름(대류)이 함께 돕기 때문이에요.`,
       scene:S=>{ const B=[1,2,3,4,5].map((d,i)=>part("bar","t"+i,-200+i*100,0,{w:54,d:52,h:8+d*d*6.8,m:d===S.dist?"sun":"acc",grow:1,hit:["dist",d]})); return {B,L:[above(B[S.dist-1],`${S.dist} m → ${S.dist*S.dist}배`,{tone:"sun"}),under(B[0],"1 m (1배)"),under(B[4],"5 m (25배)")],V:[[-240,-60,0],[240,60,200]]}; }},
      {n:"유리관",k:"직접 해보기",h:"가벼운 기체가 더 멀리 가요",legend:"길이 100 cm 유리관 양끝에 암모니아(17)와 염화수소(36.5)를 둔 고전 실험이에요.",
       b:`<p>유리관 왼쪽에 가벼운 <b>암모니아(NH₃, 17)</b>, 오른쪽에 무거운 <b>염화수소(HCl, 36.5)</b>를 두면 만나서 흰 연기 띠를 만들어요.</p>`,
       c:S=>{ const a=(S.pg*.594).toFixed(1), b=(S.pg*.406).toFixed(1); return ctl(range("지나간 시간","pg",S.pg,0,100,10,S.pg+"%","시작","만남"))+`<p>속력 비 √(36.5 ÷ 17) ≈ <b>1.47 : 1</b>. ${S.pg===100?"왼쪽 <b>59.4 cm</b>(HCl 쪽 가까이)에서 흰 띠가 생겼어요!":`NH₃는 ${a} cm, HCl은 ${b} cm 왔어요.`}</p>`; },
       r:`고체 염화암모늄(NH₄Cl) 흰 연기가 생겨요. 자극성 기체라 환기 장치 안에서만 다뤄요.`,
       scene:S=>{ const ch=part("thermo2Chamber","tb",0,0,{dir:"h",w:340,d:84,h:82,wall:1,open:1,mix:S.pg/100,dots:10,dots2:10,gas:"teal",gas2:"sun",ring:S.pg===100?.594:0}); return {B:[ch],L:[{id:"l1",x:-150,y:0,z:84,dy:-24,text:"NH₃ (17)",tone:"ok"},{id:"l2",x:150,y:0,z:84,dy:-24,text:"HCl (36.5)",tone:"sun"},under(ch,S.pg===100?"59.4 cm 지점에 흰 띠!":"가벼운 NH₃가 더 빨라요",{tone:S.pg===100?"sun":"mute"})],V:[[-210,-60,0],[210,60,120]]}; }},
      {n:"한 방향",k:"직접 해보기",h:"섞인 기체는 저절로 갈라지지 않아요",
       b:`<p>두 기체 사이의 칸막이를 열어 시간을 흘려 보세요. 고르게 섞인 뒤에는 다시 양쪽으로 갈라지는 일이 일어나지 않아요.</p>`,
       c:S=>ctl(range("시간 흐름","mx",S.mx,0,100,20,S.mx?S.mx+"% 섞임":"칸막이 닫힘","닫힘","완전히 섞임"))+`<p>${!S.mx?"칸막이가 두 기체를 나누고 있어요. 오른쪽으로 밀어 열어 보세요.":S.mx<100?"두 기체가 서로 빈자리로 퍼지며 섞이고 있어요.":"완전히 섞였어요. 되돌리지 않는 이 방향성이 <b>엔트로피</b>와 이어져요."}</p>`,
       r:`다음 3장에서는 기체가 액체·고체로 바뀌는 순간을, 4장에서는 왜 되돌아가지 않는지 확률로 배워요.`,
       scene:S=>{ const ch=part("thermo2Chamber","sp",0,0,{dir:"h",w:310,d:100,h:96,wall:1,open:S.mx>0?1:0,mix:S.mx/100,dots:12,dots2:12,gas:"acc",gas2:"sun"}); return {B:[ch],L:[above(ch,S.mx===0?"칸막이로 분리됨":S.mx===100?"고르게 섞였어요":"퍼지는 중...",{tone:S.mx===100?"ok":"sun"}),under(ch,"파랑 기체 · 노랑 기체")],V:[[-200,-70,0],[200,70,130]]}; }}
    ]};
})();
