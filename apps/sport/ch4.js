"use strict";
/* ═════════ 4장 장비와 합쳐서 보기 ═════════
   새 부품: sport4Shoe(운동화), sport4Racket(라켓·방망이·골프채), sport4Ball(종목별 공)
   참고: shared/calc.js의 전역 상수 SIM과 이름이 겹치지 않도록 4번 레슨 상수는 BALLLAB을 써요. */

{
  const q=v=>v.toFixed(1);

  // 1) 운동화 부품: cush(쿠션 두께 0~1), tread(0실내 1도로 2잔디 3흙길), wear(마모 0~1), squash(눌림 0~1)
  ART.sport4Shoe=(w,d,h,o)=>{
    const m=mat(o,"acc"), wear=o.wear||0, sq=o.squash||0;
    const soleH=Math.max(4,h*(.09-.04*wear)), midH=Math.max(8,h*(.16+.16*(o.cush??.5))*(1-.35*sq)*(1-.25*wear));
    const z1=soleH, z2=z1+midH, upH=Math.max(18,h-z2);
    const outM=wear>.65?MAT.off:MAT.navy, midM=o.st==="bad"?MAT.bad:o.st==="busy"?MAT.sun:MAT.white;
    let s="";
    // 밑창(아웃솔)과 무늬
    s+=cube(0,0,0,w,d,soleH,outM);
    const tr=o.tread??1, studH=Math.max(0,(1-wear)*5);
    if(tr===2&&studH>1){
      for(let i=0;i<4;i++) for(let j=0;j<2;j++) s+=cube(w*(.1+i*.23),d*(.18+j*.52),-studH,w*.09,d*.18,studH,MAT.steel);
    } else if(tr===3&&studH>1){
      for(let i=0;i<5;i++) s+=cube(w*(.06+i*.19),d*.1,-studH*.8,w*.11,d*.8,studH*.8,MAT.navy);
    } else if(tr===0){
      for(let i=0;i<6;i++) s+=line([[w*(.08+i*.15),d,soleH*.3],[w*(.15+i*.15),d,soleH*.75]],"rgba(255,255,255,.55)",1.4);
    } else {
      for(let i=0;i<5;i++) s+=line([[w*(.12+i*.18),d,soleH*.2],[w*(.12+i*.18),d,soleH*.9]],"rgba(255,255,255,.45)",1.3);
    }
    // 중창(쿠션)
    s+=cube(w*.01,d*.02,z1,w*.98,d*.96,midH,midM);
    if(midH>12) s+=line([[w*.06,d*.98,z1+midH*.5],[w*.92,d*.98,z1+midH*.5]],"rgba(35,33,29,.22)",1.5);
    // 갑피: 뒤축 + 앞코
    s+=cube(w*.04,d*.08,z2,w*.54,d*.84,upH,m);
    s+=cube(w*.56,d*.1,z2,w*.4,d*.8,upH*.56,m);
    // 발목 입구(어두운 안쪽)
    s+=onT(w*.11,d*.18,w*.32,d*.64,z2+upH,"#24304a");
    // 옆 줄무늬와 끈
    s+=onF(w*.14,z2+upH*.24,w*.36,upH*.18,d*.92,"rgba(255,255,255,.78)");
    for(let i=0;i<3;i++) s+=line([[w*(.54+i*.1),d*.22,z2+upH*(.76-i*.1)],[w*(.54+i*.1),d*.78,z2+upH*(.76-i*.1)]],"#fff",2.1);
    if(o.st==="bad") s+=ico("x","S",w*.5,d*.5,z2+upH*.7,34,"#ff6b57",4);
    return s;
  };
  SIZE.sport4Shoe=[132,62,74];

  // 2) 타격 도구 부품: kind("racket"|"bat"|"club"), hitPos(-1~1), vib(0~1), headSz(0.8~1.25), choke(0~1)
  ART.sport4Racket=(w,d,h,o)=>{
    const kind=o.kind||"racket", m=mat(o,"acc"), z=h*.55, vib=o.vib||0, hs=o.headSz||1;
    let s="";
    if(kind==="bat"){
      const cy=d/2, gEnd=w*(.34+.12*(o.choke||0));
      // 손잡이 끝(노브) + 그립 + 배럴
      s+=cube(0,cy-9,z-7,8,18,14,MAT.navy);
      s+=cube(8,cy-6,z-6,w*.32,12,12,MAT.navy);
      for(let i=0;i<5;i++) s+=line([[14+i*w*.06,cy+6,z-5],[17+i*w*.06,cy+6,z+5]],"rgba(255,255,255,.38)",1.4);
      s+=cube(w*.4,cy-9,z-8,w*.2,18,16,MAT.card);
      s+=cube(w*.58,cy-13,z-11,w*.4,26,22,MAT.card);
      // 스위트 스팟 띠
      if(o.spot!==false) s+=onT(w*.73,cy-13,w*.14,26,z+11,"rgba(238,176,74,.72)");
      if(o.choke){ s+=cube(gEnd-10,cy-9,z-8,14,18,16,MAT.sun); }
    } else if(kind==="club"){
      const cy=d/2;
      // 그립 + 가느다란 샤프트 + 꺾인 헤드
      s+=cube(0,cy-5,z-4,w*.28,10,8,MAT.navy);
      s+=cube(w*.28,cy-3,z-2,w*.56,6,5,MAT.steel);
      s+=cube(w*.8,cy-4,z-9,w*.18,d*.46,18,m);
      for(let i=0;i<3;i++) s+=line([[w*.83,cy+d*.42,z-4+i*4],[w*.95,cy+d*.42,z-4+i*4]],"rgba(255,255,255,.65)",1.3);
      if(o.spot!==false) s+=disc(w*.89,cy+d*.18,z+9,6,"rgba(238,176,74,.85)",NOL);
    } else {
      // 라켓: 손잡이 + 목(Y) + 타원 헤드 + 줄
      const cy=d/2, hx=w*.68, rx=w*.29*hs, ry=d*.44*hs;
      s+=cube(0,cy-6,z-5,w*.26,12,10,MAT.navy);
      for(let i=0;i<4;i++) s+=line([[6+i*w*.055,cy+6,z-4],[9+i*w*.055,cy+6,z+4]],"rgba(255,255,255,.4)",1.4);
      s+=line([[w*.25,cy,z],[w*.42,cy-ry*.48,z]],m[1],4.5)+line([[w*.25,cy,z],[w*.42,cy+ry*.48,z]],m[1],4.5);
      // 헤드 테두리(등각 타원 다각형)
      const ring=(sc,z0)=>Array.from({length:20},(_,i)=>{ const a=i/20*Math.PI*2; return [hx+Math.cos(a)*rx*sc,cy+Math.sin(a)*ry*sc,z0]; });
      s+=pg(ring(1.06,z-4),m[2])+pg(ring(1.06,z+2),m[0])+pg(ring(.86,z+2),"#f7f4ec");
      // 스트링 격자
      for(let i=-3;i<=3;i++){
        const dx=i/3.6*rx*.82, t=Math.sqrt(Math.max(0,1-(dx/(rx*.84))**2))*ry*.82;
        s+=line([[hx+dx,cy-t,z+2.2],[hx+dx,cy+t,z+2.2]],"rgba(60,72,94,.42)",1.1);
      }
      for(let j=-2;j<=2;j++){
        const dy=j/2.8*ry*.8, t=Math.sqrt(Math.max(0,1-(dy/(ry*.84))**2))*rx*.82;
        s+=line([[hx-t,cy+dy,z+2.2],[hx+t,cy+dy,z+2.2]],"rgba(60,72,94,.42)",1.1);
      }
      if(o.spot!==false) s+=disc(hx,cy,z+2.5,Math.min(rx,ry)*.44,"rgba(238,176,74,.52)",NOL);
    }
    // 맞은 자리 표시
    if(o.hitPos!==undefined){
      const px=kind==="bat"?w*(.78+o.hitPos*.16):kind==="club"?w*.89:w*(.68+o.hitPos*.22);
      const py=kind==="club"?d/2+d*.18+o.hitPos*8:d/2;
      s+=disc(px,py,z+12,8,Math.abs(o.hitPos)<=.25?"#55a66d":"#ff6b57");
    }
    // 손잡이 떨림 물결
    if(vib>.15){
      const [ax,ay]=P(w*.08,d/2,z), k=vib*12;
      s+=`<path class="i" d="M${q(ax-12)} ${q(ay-k)}q-6 ${q(k*.5)} 0 ${q(k)}q6 ${q(k*.5)} 0 ${q(k)}" style="fill:none;stroke:var(--bad);stroke-width:2.4"/>`;
      if(vib>.45) s+=`<path class="i" d="M${q(ax-20)} ${q(ay-k*1.1)}q-7 ${q(k*.55)} 0 ${q(k*1.1)}q7 ${q(k*.55)} 0 ${q(k*1.1)}" style="fill:none;stroke:var(--bad);stroke-width:2"/>`;
    }
    return s;
  };
  SIZE.sport4Racket=[164,72,26];

  // 3) 종목별 공 부품: kind("base"|"soccer"|"tennis"|"ping"|"shuttle"|"golf"|"basket"), spin(-1|0|1)
  ART.sport4Ball=(w,d,h,o)=>{
    const kind=o.kind||"base", r=Math.min(w,h)*.44, [a,b]=P(w/2,d/2,h*.5);
    let s=disc(w/2,d/2,0,r*.78,"rgba(20,30,50,.18)",NOL);
    if(kind==="shuttle"){
      // 배드민턴 셔틀콕: 코르크 + 깃털 원뿔
      s+=`<path d="M${q(a-r*.38)} ${q(b+r*.55)}L${q(a-r*.88)} ${q(b-r*.78)}Q${q(a)} ${q(b-r*1.05)} ${q(a+r*.88)} ${q(b-r*.78)}L${q(a+r*.38)} ${q(b+r*.55)}Z" style="fill:#f8fafc"/>`;
      for(const dx of [-.45,0,.45]) s+=`<path class="i" d="M${q(a+dx*r*.45)} ${q(b+r*.42)}L${q(a+dx*r*1.15)} ${q(b-r*.8)}" style="fill:none;stroke:#94a3b8;stroke-width:1.4"/>`;
      s+=`<circle cx="${q(a)}" cy="${q(b+r*.48)}" r="${q(r*.42)}" style="fill:#f2e7d5"/>`;
      s+=`<path class="i" d="M${q(a-r*.4)} ${q(b+r*.25)}Q${q(a)} ${q(b+r*.38)} ${q(a+r*.4)} ${q(b+r*.25)}" style="fill:none;stroke:#c2410c;stroke-width:2.2"/>`;
    } else {
      const col={base:"#fbfdff",soccer:"#f8fafc",tennis:"#cbe64c",ping:"#fff6d6",golf:"#f8fafc",basket:"#e57a34"}[kind]||"#fbfdff";
      const shd={base:"rgba(148,163,184,.25)",soccer:"rgba(100,116,139,.22)",tennis:"rgba(101,130,22,.28)",ping:"rgba(217,119,6,.22)",golf:"rgba(148,163,184,.25)",basket:"rgba(124,45,18,.28)"}[kind]||"rgba(0,0,0,.15)";
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${col}"/>`;
      s+=`<path class="n" d="M${q(a+r*.2)} ${q(b-r*.92)}A${q(r)} ${q(r)} 0 0 1 ${q(a-r*.72)} ${q(b+r*.68)}A${q(r*.95)} ${q(r*.95)} 0 0 0 ${q(a+r*.2)} ${q(b-r*.92)}Z" style="fill:${shd}"/>`;
      if(kind==="base"){
        s+=`<path class="i" d="M${q(a-r*.55)} ${q(b-r*.58)}Q${q(a-r*.08)} ${q(b)} ${q(a-r*.55)} ${q(b+r*.58)}M${q(a+r*.55)} ${q(b-r*.58)}Q${q(a+r*.08)} ${q(b)} ${q(a+r*.55)} ${q(b+r*.58)}" style="fill:none;stroke:#d14334;stroke-width:2.1"/>`;
      } else if(kind==="soccer"){
        s+=`<polygon points="${q(a)},${q(b-r*.36)} ${q(a+r*.34)},${q(b-r*.1)} ${q(a+r*.22)},${q(b+r*.3)} ${q(a-r*.22)},${q(b+r*.3)} ${q(a-r*.34)},${q(b-r*.1)}" style="fill:#24304a"/>`;
        s+=`<path class="i" d="M${q(a)} ${q(b-r*.36)}V${q(b-r*.92)}M${q(a+r*.34)} ${q(b-r*.1)}L${q(a+r*.84)} ${q(b-r*.3)}M${q(a-r*.34)} ${q(b-r*.1)}L${q(a-r*.84)} ${q(b-r*.3)}" style="fill:none;stroke:#24304a;stroke-width:1.6"/>`;
      } else if(kind==="tennis"){
        s+=`<path class="i" d="M${q(a-r*.62)} ${q(b-r*.48)}Q${q(a-r*.1)} ${q(b)} ${q(a-r*.62)} ${q(b+r*.48)}M${q(a+r*.62)} ${q(b-r*.48)}Q${q(a+r*.1)} ${q(b)} ${q(a+r*.62)} ${q(b+r*.48)}" style="fill:none;stroke:#ffffff;stroke-width:2.3"/>`;
      } else if(kind==="golf"){
        for(const [dx,dy] of [[-.35,-.3],[.1,-.4],[.4,-.1],[-.2,.25],[.25,.35],[0,0]]) s+=`<circle class="n" cx="${q(a+dx*r)}" cy="${q(b+dy*r)}" r="1.7" style="fill:#94a3b8"/>`;
      } else if(kind==="basket"){
        s+=`<path class="i" d="M${q(a-r)} ${q(b)}H${q(a+r)}M${q(a)} ${q(b-r)}V${q(b+r)}M${q(a-r*.55)} ${q(b-r*.78)}Q${q(a-r*.1)} ${q(b)} ${q(a-r*.55)} ${q(b+r*.78)}" style="fill:none;stroke:#23211d;stroke-width:1.6"/>`;
      } else if(kind==="ping"){
        s+=`<circle class="n" cx="${q(a-r*.3)}" cy="${q(b-r*.3)}" r="${q(r*.22)}" style="fill:rgba(255,255,255,.85)"/>`;
      }
    }
    // 회전 화살표: +1 아래회전(백스핀), -1 윗회전(탑스핀)
    if(o.spin){
      const col=o.spin>0?"var(--acc)":"var(--bad)";
      if(o.spin>0) s+=`<path class="i" d="M${q(a-r*1.1)} ${q(b-r*.5)}A${q(r*1.2)} ${q(r*1.2)} 0 0 1 ${q(a+r*1.0)} ${q(b-r*.65)}" style="fill:none;stroke:${col};stroke-width:2.6"/><path class="i" d="M${q(a-r*1.1)} ${q(b-r*.5)}l8-3M${q(a-r*1.1)} ${q(b-r*.5)}l2 8" style="fill:none;stroke:${col};stroke-width:2.4"/>`;
      else s+=`<path class="i" d="M${q(a-r*1.0)} ${q(b-r*.65)}A${q(r*1.2)} ${q(r*1.2)} 0 0 1 ${q(a+r*1.1)} ${q(b-r*.5)}" style="fill:none;stroke:${col};stroke-width:2.6"/><path class="i" d="M${q(a+r*1.1)} ${q(b-r*.5)}l-8-3M${q(a+r*1.1)} ${q(b-r*.5)}l-2 8" style="fill:none;stroke:${col};stroke-width:2.4"/>`;
    }
    return s;
  };
  SIZE.sport4Ball=[48,48,48];
}

/* ═════════ 1. 신발이 하는 일 ═════════ */
const SHOES=(()=>{
  const BW=60, G=9.8, WGT=BW*G, V0=3.0; // 몸무게 60kg, 착지 속도 3m/s
  const imp=dt=>BW*V0/(dt/1000); // 평균 충격력(N)
  const PUSH=[200,420];
  const fmax=mu=>(mu/100)*WGT;
  const FLOORS=[["실내 코트","pad",0,"물결 무늬가 매끈한 마루에서 옆 미끄러짐을 막아 줘요."],["도로","steel",1,"세로 홈이 빗물을 빼고 앞뒤 구름을 매끄럽게 해요."],["잔디","green",2,"긴 스터드가 흙과 잔디를 파고들어 급출발을 도와요."],["흙길","card",3,"깊은 돌기가 울퉁불퉁한 흙과 자갈을 단단히 잡아요."]];
  const TREADS=["물결 무늬","세로 홈","긴 스터드","깊은 돌기"];
  const BAL=[["얇고 가벼움",.25,52,95,"발이 가볍고 반응이 빨라 짧은 전력 질주에 잘 맞아요."],["균형",.6,76,78,"충격 완화와 가벼움을 고르게 챙겨 일상 훈련에 무난해요."],["두꺼운 쿠션",1.0,96,58,"오래 달릴 때 발바닥 피로를 줄이지만 신발이 무거워져요."]];
  const wearRes=km=>Math.round(100-km/800*38), wearMu=km=>+(0.88-km/800*0.36).toFixed(2);
  return {
    id:"shoes",title:"신발이 하는 일",sub:"충격을 줄이고 미끄러짐을 막는 바닥의 과학이에요.",legend:SIM,key:"신발 쿠션 충격력 마찰 계수 밑창 무게 마모",
    init:()=>({step:0,dt:50,mu:65,push:1,fl:0,tr:0,wt:260,bal:1,dist:1,km:200}),
    goals:[["신발의 두 가지 역할",0],["쿠션으로 멈추는 시간 늘리기",1],["마찰 계수와 급출발",2],["종목 바닥과 밑창 무늬",3],["신발 무게와 에너지",4],["쿠션과 마모 이해하기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["핵심 역할","충격 흡수 · 접지",0]];
      if(s===1){ const f=imp(S.dt); return [["평균 충격력",num(f)+"N",1],["몸무게의",num1(f/WGT)+"배",0]]; }
      if(s===2){ const fm=fmax(S.mu), p=PUSH[S.push]; return [["최대 마찰력",num(fm)+"N",0],["상태",fm>=p?"잘 버팀":"미끄러짐!",1]]; }
      if(s===3) return [["바닥",FLOORS[S.fl][0],0],["짝짓기",S.fl===S.tr?"잘 맞아요":"안 맞아요",1]];
      if(s===4){ const lift=S.wt*7/1000, ex=((S.wt-200)/100); return [["10km 총 들기",num1(lift)+"톤",1],["추가 에너지 어림",(ex>=0?"+":"")+ex.toFixed(1)+"%",0]]; }
      if(s===5) return [["충격 완화",BAL[S.bal][2]+"점",0],["가벼움",BAL[S.bal][3]+"점",1]];
      return [["쿠션 복원력",wearRes(S.km)+"%",1],["바닥 마찰 μ",wearMu(S.km).toFixed(2),0]];
    },
    steps:[
      {n:"두 가지 일",k:"개념",h:"신발은 매트이자 타이어예요",legend:EX,
       b:`<p>달릴 때 발바닥에는 몸무게의 몇 배가 되는 충격이 와요. 신발은 <b>쿠션</b>으로 충격을 부드럽게 받고, <b>접지력</b>으로 땅을 밀어내요.</p><p>중창은 매트처럼 충격을 나누고, 밑창은 타이어처럼 미끄러짐을 막아 줘요.</p>`,
       r:`2장에서 무릎이 충격을 흡수하는 원리를 봤어요. 신발은 발이 땅에 닿는 첫 순간을 도와줘요.`,
       scene:()=>{
         const pd=part("pad","fl",0,20,{w:220,d:150,h:10}), sh=part("sport4Shoe","sh",0,20,{z:10,cush:.65,tread:1,m:"acc"});
         const b1=part("bar","b1",-210,10,{h:110,m:"green"}), b2=part("bar","b2",210,10,{h:110,m:"sun"});
         return {B:[pd,sh,b1,b2],L:[under(sh,"운동화"),above(b1,"충격 흡수(중창)",{tone:"ok"}),above(b2,"접지력(밑창)",{tone:"sun"})],W:[link(sh,b1,{z:24}),link(sh,b2,{z:24})]};
       }},
      {n:"쿠션과 시간",k:"직접 해보기",h:"멈추는 시간이 길수록 충격이 줄어요",
       b:`<p>몸무게 60kg, 착지 속도 초속 3m예요. 쿠션이 <b>멈추는 시간</b>을 늘리면 평균 충격력이 줄어요.</p>`,
       c:S=>{ const f=imp(S.dt); return ctl(range("멈추는 시간","dt",S.dt,20,120,10,S.dt+"ms","딱딱함","푹신함"))+`<p>평균 충격력 <b>${num(f)}N</b>(몸무게의 ${num1(f/WGT)}배). ${S.dt<=30?"시간이 짧아 충격이 몰려요.":S.dt>=90?"시간을 늘려 충격이 크게 줄었어요.":"시간이 두 배면 힘은 절반이에요."}</p>`; },
       r:`힘 × 시간 = 운동량 변화라, 매트 위가 덜 아픈 것과 같아요.`,
       scene:S=>{
         const f=imp(S.dt), k=(S.dt-20)/100;
         const ck=part("clock","ck",-210,10,{t:Math.max(.08,k*.85+.1),w:76,d:76,h:88});
         const pd=part("pad","fl",0,20,{w:170,d:120,h:10}), sh=part("sport4Shoe","sh",0,20,{z:10,cush:k,squash:.35+.45*k,m:"acc",st:f>5000?"bad":"ok"});
         const br=part("bar","fbar",205,10,{h:Math.min(185,Math.max(18,f/52)),m:f>5000?"bad":f>2500?"sun":"green",grow:1});
         return {B:[ck,pd,sh,br],L:[under(ck,`시간 ${S.dt}ms`),under(pd,"중창 쿠션"),above(br,`충격 ${num(f)}N`,{tone:f>5000?"bad":"sun"})],V:[[205,10,200]]};
       }},
      {n:"마찰과 출발",k:"직접 해보기",h:"땅을 뒤로 밀어야 앞으로 나가요",
       b:`<p>땅과 밑창 사이의 <b>마찰 계수(μ)</b>가 클수록 미끄러지지 않고 강하게 밀 수 있어요. 최대 마찰력 = μ × 수직항력이에요.</p>`,
       c:S=>{ const fm=fmax(S.mu), p=PUSH[S.push], ok=fm>=p; return ctl(range("마찰 계수 μ","mu",S.mu,20,110,5,(S.mu/100).toFixed(2),"빙판·물기","마른 코트")+picks("발이 미는 힘","push",["가볍게(200N)","급출발(420N)"],S.push))+`<p>최대 마찰력 <b>${num(fm)}N</b> vs 미는 힘 ${p}N. ${ok?"땅을 단단히 붙잡고 앞으로 치고 나가요.":"미는 힘이 마찰 한계를 넘어 <b>발이 뒤로 미끄러져요.</b>"}</p>`; },
       scene:S=>{
         const fm=fmax(S.mu), p=PUSH[S.push], ok=fm>=p;
         const pd=part("pad","fl",-30,10,{w:270,d:130,h:10,m:S.mu<40?"steel":"pad"});
         const sh=part("sport4Shoe","sh",ok?0:-70,10,{z:10,cush:.5,tread:1,m:ok?"acc":"bad",st:ok?"ok":"bad"});
         const b1=part("bar","bf",195,-55,{w:54,d:50,h:Math.max(12,fm/4.5),m:"green",grow:1});
         const b2=part("bar","bp",195,75,{w:54,d:50,h:Math.max(12,p/4.5),m:ok?"sun":"bad",grow:1});
         return {B:[pd,sh,b1,b2],L:[under(pd,ok?"접지 성공":"미끄러짐!",{tone:ok?"ok":"bad"}),above(b1,`마찰 ${num(fm)}N`,{tone:"ok"}),under(b2,`미는 힘 ${p}N`,{tone:ok?"sun":"bad"})],W:[{p:[[-10,10,22],[ok?95:-135,10,22]],tone:ok?"acc":"bad",arrow:1,over:1}],V:[[195,-55,170],[195,75,170]]};
       }},
      {n:"바닥 무늬",k:"직접 해보기",h:"종목마다 밑창 무늬가 달라요",legend:EX,
       b:`<p>바닥 재질에 따라 잘 맞는 밑창 무늬가 따로 있어요. 경기장 바닥과 어울리는 무늬를 짝지어 보세요.</p>`,
       c:S=>{ const ok=S.fl===S.tr; return ctl(picks("경기장 바닥","fl",FLOORS.map(f=>f[0]),S.fl)+GAP+picks("밑창 무늬","tr",TREADS,S.tr))+`<p>${ok?`<b>딱 맞는 짝이에요!</b> ${FLOORS[S.fl][3]}`:S.fl===0&&S.tr===2?"실내 마루에 스터드는 바닥을 상하게 하고 오히려 미끄러워요.":S.fl===2&&S.tr<2?"잔디에서는 얕은 무늬가 흙을 파고들지 못해 잘 미끄러져요.":"바닥과 무늬가 어긋나요. 다른 무늬를 골라 보세요."}</p>`; },
       scene:S=>{
         const ok=S.fl===S.tr, f=FLOORS[S.fl];
         const pd=part("pad","fl",-60,10,{w:230,d:150,h:12,m:f[1]});
         const sh=part("sport4Shoe","sh",-60,10,{z:12,cush:.55,tread:S.tr,m:ok?"acc":"sun",st:ok?"ok":"bad"});
         const br=part("bar","gr",185,10,{h:ok?150:55,m:ok?"green":"bad",grow:1});
         return {B:[pd,sh,br],L:[under(pd,f[0]),above(sh,TREADS[S.tr],{tone:ok?"ok":"bad"}),above(br,ok?"접지 좋음":"접지 부족",{tone:ok?"ok":"bad"})],V:[[185,10,175]]};
       }},
      {n:"신발 무게",k:"직접 해보기",h:"발끝의 100g은 생각보다 무거워요",legend:"연구에서 자주 쓰는 어림(100g당 산소 소비 약 1% 변화)으로 계산했어요.",
       b:`<p>10km를 달리면 두 발을 약 <b>7,000번</b> 들어 올려요. 발끝 무게가 늘면 부담이 커져요.</p>`,
       c:S=>{ const lift=S.wt*7/1000, ex=(S.wt-200)/100; return ctl(range("신발 한 짝 무게","wt",S.wt,180,460,20,S.wt+"g","가벼움","무거움"))+`<p>10km 동안 총 <b>${num1(lift)}톤</b>을 들어요. 200g보다 에너지가 약 <b>${(ex>=0?"+":"")+ex.toFixed(1)}%</b> ${ex>0?"더 들어요.":"덜 들어요."}</p>`; },
       r:`같은 100g도 허리보다 발끝에 달 때 에너지가 더 많이 들어요.`,
       scene:S=>{
         const n=Math.max(1,Math.round((S.wt-140)/50)), sh=part("sport4Shoe","sh",-160,10,{cush:.3+(S.wt-180)/400,tread:1,m:"acc"});
         const ps=seq(n,i=>part("pack","w"+i,20+(i%3)*52,-25+Math.floor(i/3)*52,{w:40,d:36,h:28,m:i>3?"bad":"card",delay:i*30}));
         const br=part("bar","eb",225,10,{h:24+(S.wt-180)*.5,m:S.wt>340?"bad":"sun",grow:1});
         return {B:[sh,...ps,br],L:[under(sh,`한 짝 ${S.wt}g`),above(br,`총 ${num1(S.wt*7/1000)}톤`,{tone:S.wt>340?"bad":"sun"})],V:[[225,10,185]]};
       }},
      {n:"쿠션 vs 무게",k:"직접 해보기",h:"모든 조건을 다 챙긴 신발은 없어요",legend:EX,
       b:`<p>쿠션이 두꺼우면 편하지만 무거워져요. <b>운동 목적</b>에 맞춰 균형을 골라 보세요.</p>`,
       c:S=>{ const b=BAL[S.bal], good=(S.dist===0&&S.bal===0)||(S.dist===1&&S.bal>=1); return ctl(picks("신발 성향","bal",BAL.map(x=>x[0]),S.bal)+GAP+picks("운동 상황","dist",["짧은 질주","긴 달리기"],S.dist))+`<p>${b[4]} ${good?"지금 상황과 <b>잘 어울려요.</b>":"다른 성향도 견줘 보세요."}</p>`; },
       scene:S=>{
         const b=BAL[S.bal], sh=part("sport4Shoe","sh",-140,10,{cush:b[1],tread:1,m:"acc"});
         const b1=part("bar","c1",85,-55,{h:b[2]*1.5,m:"green",grow:1}), b2=part("bar","c2",215,55,{h:b[3]*1.5,m:"sun",grow:1});
         return {B:[sh,b1,b2],L:[under(sh,b[0]),above(b1,`충격 완화 ${b[2]}`,{tone:"ok"}),above(b2,`가벼움 ${b[3]}`,{tone:"sun"})],V:[[85,-55,175],[215,55,175]]};
       }},
      {n:"닳은 밑창",k:"직접 해보기",h:"오래 신으면 쿠션과 마찰이 줄어요",legend:"마모 속도는 체중·바닥·소재에 따라 크게 달라요. 원리를 보여 주는 예시예요.",
       b:`<p>오래 달리면 중창이 눌리고 밑창 무늬도 얕아져요. 겉이 멀쩡해도 성능은 서서히 줄어요.</p>`,
       c:S=>{ const res=wearRes(S.km), mu=wearMu(S.km); return ctl(range("달린 거리","km",S.km,0,800,100,S.km+"km","새 신발","800km"))+`<p>쿠션 <b>${res}%</b>, 마찰 <b>${mu.toFixed(2)}</b>예요. ${S.km>=600?"무늬가 닳고 딱딱해졌다면 교체를 고민할 때예요.":"아직 무늬와 쿠션이 잘 남아 있어요."}</p>`; },
       r:`거리보다 밑창 마모와 쿠션 느낌을 직접 보고 판단해요.`,
       scene:S=>{
         const w=S.km/800, res=wearRes(S.km), mu=wearMu(S.km);
         const sh=part("sport4Shoe","sh",-145,10,{cush:.7,tread:1,wear:w,m:w>.7?"off":"acc"});
         const b1=part("bar","wr",85,-55,{h:res*1.5,m:res<75?"bad":"green",grow:1}), b2=part("bar","wm",215,55,{h:mu*170,m:mu<.6?"bad":"sun",grow:1});
         return {B:[sh,b1,b2],L:[under(sh,`${S.km}km 사용`),above(b1,`쿠션 ${res}%`,{tone:res<75?"bad":"ok"}),above(b2,`마찰 ${mu.toFixed(2)}`,{tone:mu<.6?"bad":"sun"})],V:[[85,-55,175],[215,55,175]]};
       }}
    ]
  };
})();

/* ═════════ 2. 라켓의 스위트 스팟 ═════════ */
const SWEET=(()=>{
  const reb=p=>Math.round(100-p*p*3.2), vib=p=>Math.round(12+p*p*5.4);
  const NODES=[["마디",.12,"가장 덜 흔들리는 자리예요. 손목으로 전해지는 떨림이 아주 작아요."],["배",.95,"줄과 틀이 가장 크게 출렁이는 자리예요. 손이 얼얼하게 떨려요."],["끝부분",.78,"틀이 휘면서 진동이 강하고 공도 멀리 안 나가요."]];
  const RSZ=[["작은 머리",.84,100,72,22],["중간 머리",1.0,100,82,14],["큰 머리",1.18,100,90,8]];
  const TOOLS=[["테니스 라켓","racket","tennis","줄 한가운데보다 살짝 손잡이 쪽에 스위트 스팟이 넓게 놓여요."],["야구 방망이","bat","base","끝에서 약 15cm 안쪽의 배럴 부분이에요. 손잡이 쪽에 맞으면 손이 크게 울려요."],["골프채","club","golf","채 얼굴의 무게중심 앞이에요. 빗맞으면 공이 휘고 비거리가 크게 줄어요."]];
  const PATH=[-4,-3,-2,-1,0,1,2,3,4,3,2,1,0,-1,-2,-3];
  return {
    id:"sweet-spot",title:"라켓의 스위트 스팟",sub:"같은 힘으로 쳐도 맞히는 자리에 따라 공 속도와 손맛이 달라요.",legend:SIM,key:"스위트 스팟 진동 마디 타격 중심 라켓 방망이 골프채",
    init:()=>({step:0,pos:0,node:0,ph:0,cop:45,rsz:1,offc:1,tl:0,gi:4,struck:null}),
    enter:S=>{ S.ph=0; S.struck=null; },
    acts:{
      shake:S=>{ S.ph=(S.ph+1)%12; },
      aim:S=>{ S.gi=(S.gi+1)%PATH.length; S.struck=null; },
      swing:S=>{ const p=PATH[S.gi]; S.struck={p,v:Math.round(115*reb(p)/100),vb:vib(p)}; return false; },
      again:S=>{ S.struck=null; S.gi=0; }
    },
    goals:[["스위트 스팟의 뜻",0],["맞히는 자리별 속도·떨림",1],["진동의 마디 이해하기",2],["손잡이 회전 충격(COP)",3],["라켓 크기와 다른 도구",4],["직접 맞히기 도전",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["스위트 스팟","최적 타격 자리",0]];
      if(s===1) return [["공 속도 비율",reb(S.pos)+"%",1],["손 떨림",vib(S.pos)+"%",0]];
      if(s===2) return [["진동 크기",Math.round(NODES[S.node][1]*100)+"%",1]];
      if(s===3){ const k=Math.round((S.cop-45)*2.2); return [["맞힌 위치",S.cop+"cm",0],["손잡이 충격",k===0?"0 (상쇄!)":(k>0?"앞으로 +":"뒤로 ")+k,1]]; }
      if(s===4){ const r=RSZ[S.rsz], v=S.offc?r[3]:r[2]; return [["공 속도 유지",v+"%",1],["틀 비틀림",S.offc?r[4]+"°":"0°",0]]; }
      if(s===5) return [["도구",TOOLS[S.tl][0],0]];
      if(S.struck) return [["공 속도",S.struck.v+"km/h",1],["손 떨림",S.struck.vb+"%",0]];
      return [["공 위치",PATH[S.gi]===0?"정가운데!":(PATH[S.gi]>0?"끝 쪽 +":"목 쪽 ")+PATH[S.gi],1]];
    },
    steps:[
      {n:"편안한 자리",k:"개념",h:"한가운데 맞으면 손이 편안해요",legend:EX,
       b:`<p>그네를 알맞은 박자에 밀면 가볍게 높이 올라가요. 라켓에도 공이 잘 나가고 손이 덜 아픈 자리, <b>스위트 스팟</b>이 있어요.</p><p>노란 원 안쪽에 맞으면 에너지가 공으로 잘 전해져요.</p>`,
       r:`사실 스위트 스팟은 진동이 적은 곳, 반발이 큰 곳, 회전 충격이 없는 곳이 가까이 모인 구역이에요.`,
       scene:()=>{
         const rk=part("sport4Racket","rk",-30,10,{kind:"racket",spot:true,m:"acc"});
         const bl=part("sport4Ball","bl",170,-50,{kind:"tennis",z:28});
         return {B:[rk,bl],L:[under(rk,"노란 원: 스위트 스팟",{tone:"sun"}),above(bl,"날아오는 공")],W:[{p:[[140,-42,46],[32,10,20]],tone:"sun",arrow:1,over:1}]};
       }},
      {n:"맞히는 자리",k:"직접 해보기",h:"가장자리를 맞히면 손이 떨려요",legend:"단순한 2차 모형으로 계산한 예시 비율이에요.",
       b:`<p>같은 속도로 휘둘러도 공이 맞은 자리에 따라 <b>공 속도</b>와 <b>손 떨림</b>이 크게 달라져요.</p>`,
       c:S=>{ const r=reb(S.pos), v=vib(S.pos), lb=S.pos===0?"정가운데":S.pos<0?`목 쪽 ${Math.abs(S.pos)}칸`:`끝 쪽 ${S.pos}칸`; return ctl(range("공이 맞은 자리","pos",S.pos,-4,4,1,lb,"라켓 목 쪽","라켓 끝 쪽"))+`<p>공 속도는 최대의 <b>${r}%</b>, 손 떨림은 <b>${v}%</b>예요. ${Math.abs(S.pos)<=1?"에너지가 손 떨림으로 덜 새고 공에 잘 실렸어요.":"라켓 틀이 휘고 떨리느라 공에 줄 힘을 빼앗겼어요."}</p>`; },
       scene:S=>{
         const r=reb(S.pos), v=vib(S.pos);
         const rk=part("sport4Racket","rk",-120,10,{kind:"racket",hitPos:S.pos/4,vib:v/100,m:"acc"});
         const b1=part("bar","sp",115,-55,{h:r*1.5,m:r>85?"green":"sun",grow:1}), b2=part("bar","vb",225,55,{h:v*1.5,m:v>50?"bad":"steel",grow:1});
         return {B:[rk,b1,b2],L:[under(rk,"라켓"),above(b1,`공 속도 ${r}%`,{tone:r>85?"ok":"sun"}),above(b2,`손 떨림 ${v}%`,{tone:v>50?"bad":"mute"})],V:[[115,-55,175],[225,55,175]]};
       }},
      {n:"진동의 마디",k:"직접 해보기",h:"흔들리지 않는 점, 진동의 마디",legend:EX,
       b:`<p>자를 튕기면 크게 흔들리는 <b>배</b>와 거의 안 움직이는 <b>마디</b>가 생겨요.</p>`,
       c:S=>ctl(picks("맞힌 자리","node",NODES.map(x=>x[0]),S.node)+GAP+playBtn("shake","떨림 보기",90))+`<p>${NODES[S.node][2]}</p>`,
       scene:S=>{
         const amp=NODES[S.node][1], ph=Math.sin(S.ph*Math.PI/3)*amp;
         const rk=part("sport4Racket","rk",-115,20,{kind:"racket",hitPos:[0,-.65,.85][S.node],vib:amp,m:"acc"});
         const wave=seq(13,i=>{ const u=i/12; return [-195+u*165,20,66+Math.sin(u*Math.PI*2)*24*ph]; });
         const mn=part("monitor","mn",175,0,{data:seq(12,i=>.5+Math.sin((i+S.ph)*.9)*.42*amp),st:amp>.6?"bad":"ok"});
         return {B:[rk,mn],L:[under(rk,"진동 파형"),above(mn,amp<.3?"진동 작음":"진동 큼",{tone:amp<.3?"ok":"bad"})],W:[{p:wave,tone:amp<.3?"acc":"bad",over:1}],V:[[-195,20,100],[175,0,130]]};
       }},
      {n:"회전 충격",k:"직접 해보기",h:"손잡이가 튕기지 않는 타격 중심",
       b:`<p>공이 맞을 때 뒤로 밀리는 힘과 회전이 손잡이에서 딱 상쇄되는 자리가 <b>타격 중심</b>이에요.</p>`,
       c:S=>{ const k=Math.round((S.cop-45)*2.2); return ctl(range("손잡이에서 맞힌 거리","cop",S.cop,20,60,5,S.cop+"cm","손잡이 쪽","머리 끝"))+`<p>${k===0?"<b>밀림과 회전이 딱 상쇄됐어요!</b> 손잡이가 편안해요.":k<0?"손잡이 쪽에 맞아 라켓이 손바닥을 <b>뒤로 밀어요.</b>":"끝에 맞아 라켓이 돌며 손잡이가 <b>앞으로 튕겨요.</b>"}</p>`; },
       r:`타격 중심(COP)은 진동의 마디와 아주 가까이 놓여요.`,
       scene:S=>{
         const k=(S.cop-45)/25, hp=(S.cop-45)/25;
         const rk=part("sport4Racket","rk",0,10,{kind:"racket",hitPos:hp,vib:Math.abs(k)*.8,m:"acc"});
         const W=[{p:[[20+hp*45,-70,20],[20+hp*45,-12,20]],tone:"sun",arrow:1,over:1}];
         if(Math.abs(k)>.05) W.push({p:[[-72,10,22],[-72,10+k*75,22]],tone:"bad",arrow:1,over:1});
         return {B:[rk],L:[above(rk,k===0?"손잡이 충격 0!":k<0?"손잡이 뒤로 밀림":"손잡이 앞으로 튕김",{tone:k===0?"ok":"bad"}),under(rk,`맞힌 거리 ${S.cop}cm`)],W,V:[[-120,-90,0],[120,110,50]]};
       }},
      {n:"라켓 크기",k:"직접 해보기",h:"머리가 크면 빗맞아도 덜 흔들려요",legend:EX,
       b:`<p>라켓 머리가 넓으면 중심에서 옆으로 빗맞아도 틀이 덜 비틀려요. 대신 머리가 크면 공기 저항이 조금 늘어요.</p>`,
       c:S=>{ const r=RSZ[S.rsz], v=S.offc?r[3]:r[2], tw=S.offc?r[4]:0; return ctl(picks("라켓 머리 크기","rsz",RSZ.map(x=>x[0]),S.rsz)+GAP+picks("맞은 자리","offc",["정가운데","옆으로 3cm 빗맞음"],S.offc))+`<p>공 속도 유지 <b>${v}%</b>, 틀 비틀림 <b>${tw}°</b>예요. ${!S.offc?"정가운데는 어느 크기나 깔끔해요. 빗맞음으로 바꿔 보세요.":S.rsz===2?"머리가 넓어 빗맞아도 비틀림이 작고 공이 잘 나가요.":"머리가 좁을수록 빗맞을 때 틀이 크게 비틀려요."}</p>`; },
       scene:S=>{
         const r=RSZ[S.rsz], v=S.offc?r[3]:r[2];
         const rk=part("sport4Racket","rk",-105,10,{kind:"racket",headSz:r[1],hitPos:S.offc?.45:0,vib:S.offc?r[4]/26:0,m:"acc"});
         const br=part("bar","sp",165,10,{h:v*1.5,m:v>=85?"green":v>=80?"sun":"bad",grow:1});
         return {B:[rk,br],L:[under(rk,r[0]),above(br,`속도 유지 ${v}%`,{tone:v>=85?"ok":v>=80?"sun":"bad"})],V:[[165,10,180]]};
       }},
      {n:"방망이·골프채",k:"직접 해보기",h:"야구 방망이와 골프채에도 있어요",legend:EX,
       b:`<p>라켓만이 아니에요. 공을 치는 거의 모든 긴 도구에는 <b>스위트 스팟</b>이 있어요.</p>`,
       c:S=>ctl(picks("종목 도구","tl",TOOLS.map(x=>x[0]),S.tl))+`<p>${TOOLS[S.tl][3]}</p>`,
       r:`야구에서 배트 손잡이 쪽에 맞으면 진동이 커서 나무 방망이가 부러지기도 해요.`,
       scene:S=>{
         const t=TOOLS[S.tl], rk=part("sport4Racket","rk",-70,10,{kind:t[1],spot:true,m:"acc"}), bl=part("sport4Ball","bl",155,-15,{kind:t[2],z:16});
         return {B:[rk,bl],L:[under(rk,t[0]),above(rk,"노란 표시: 스위트 스팟",{tone:"sun"}),under(bl,"종목 공")],W:[{p:[[120,-12,32],[55,10,20]],tone:"sun",arrow:1,over:1}]};
       }},
      {n:"맞히기 도전",k:"직접 해보기",h:"스위트 스팟에 공을 맞춰 봐요",
       b:`<p>공이 라켓 위를 오가요. <b>정가운데 노란 원</b>에 왔을 때 ‘지금 치기’를 눌러 보세요!</p>`,
       c:S=>{ const st=S.struck; return ctl(playBtn("aim","공 움직이기",180)+act("swing","지금 치기!",1))+`<p>${!st?"공이 노란 원에 닿는 순간 눌러 보세요.":Math.abs(st.p)<=1?`<b>완벽해요!</b> 공 속도 ${st.v}km/h, 손 떨림 ${st.vb}%로 깔끔하게 날아갔어요.`:`살짝 빗맞았어요(속도 ${st.v}km/h, 떨림 ${st.vb}%). 한 번 더 도전해 봐요!`}</p>`; },
       scene:S=>{
         const p=S.struck?S.struck.p:PATH[S.gi], ok=S.struck&&Math.abs(S.struck.p)<=1;
         const rk=part("sport4Racket","rk",-120,10,{kind:"racket",spot:true,hitPos:S.struck?p/4:undefined,vib:S.struck?S.struck.vb/100:0,m:"acc"});
         const bx=S.struck?180:-120+28+p*9, bz=S.struck?(ok?95:42):34;
         const bl=part("sport4Ball","bl",bx,10,{kind:"tennis",z:bz});
         const W=S.struck?[{p:[[-92+p*9,10,32],[45,10,ok?120:65],[180,10,bz+16]],tone:ok?"acc":"sun",arrow:1,over:1}]:[];
         return {B:[rk,bl],L:[under(rk,"스위트 스팟 노리기"),above(bl,S.struck?`${S.struck.v}km/h`:p===0?"지금!":"맞히는 중",{tone:ok?"ok":S.struck?"bad":"sun"})],W,V:[[200,10,140],[-180,10,0]]};
       }}
    ]
  };
})();

/* ═════════ 3. 도구가 힘을 키워요 ═════════ */
const GRIP=(()=>{
  const tip=(om,cm)=>om*(cm/100);
  const TOOLS=[["테니스 라켓","racket",1.25,24],["야구 방망이","bat",1.15,28],["골프채","club",1.55,30]];
  const batV=g=>{ const M=g/1000, Me=0.35*M, vs=42*Math.pow(1/(0.42+M),0.58), rat=Me/(Me+0.145); return {vs,rat,ve:1.55*rat*vs}; };
  const CHOKES=[["끝까지 길게",1.15,100,100,0],["조금 짧게",1.10,96,91,.5],["많이 짧게",1.05,91,83,1]];
  const hitV=(vb,ee)=>{ const e=ee/100, M=0.65, m=0.145, vin=25; return ((1+e)*M*vb+(e*M-m)*vin)/(M+m); };
  const PLAYERS=[["빠른 민서",[.96,1.02,.86],[95,88,70]],["힘센 지훈",[.92,1.00,1.07],[92,86,78]],["정확한 하늘",[.95,1.01,.88],[98,90,72]]];
  const GEARS=["가볍고 짧은 채","중간 채","무겁고 긴 채"];
  return {
    id:"grip-lever",title:"도구가 힘을 키워요",sub:"긴 채가 공을 더 빠르게 때리는 이유와 무게의 균형을 계산해요.",legend:SIM,key:"채 끝 속도 회전 속도 길이 지레 무게 반발 계수 손잡이",
    init:()=>({step:0,om:24,len:100,tool:1,pwr:90,bm:900,choke:0,vb:30,ee:50,pl:0,gr:1}),
    goals:[["긴 팔이 만드는 원운동",0],["끝 속도 = 회전 속도 × 길이",1],["라켓·방망이·골프채 비교",2],["무게와 스윙 속도의 균형",3],["손잡이 잡는 위치와 반발",4],["내 힘에 맞는 장비 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["핵심 식","끝 속도 = 회전 × 길이",0]];
      if(s===1){ const v=tip(S.om,S.len); return [["채 끝 속도",v.toFixed(1)+"m/s",1],["시속",num(v*3.6)+"km/h",0]]; }
      if(s===2){ const t=TOOLS[S.tool], v=t[2]*t[3]*(S.pwr/100); return [["도구",t[0],0],["채 끝 속도",v.toFixed(1)+"m/s",1]]; }
      if(s===3){ const r=batV(S.bm); return [["스윙 속도",r.vs.toFixed(1)+"m/s",0],["공 나가는 속도",r.ve.toFixed(1)+"m/s",1]]; }
      if(s===4){ const c=CHOKES[S.choke]; return [["유효 길이",c[1].toFixed(2)+"m",0],["회전 부담(관성)",c[3]+"%",1]]; }
      if(s===5){ const vo=hitV(S.vb,S.ee); return [["타구 속도",vo.toFixed(1)+"m/s",1],["시속",num(vo*3.6)+"km/h",0]]; }
      const p=PLAYERS[S.pl], spd=Math.round(120*p[1][S.gr]), acc=p[2][S.gr]; return [["예상 공 속도",spd+"km/h",1],["조절 정확도",acc+"점",0]];
    },
    steps:[
      {n:"긴 지레",k:"개념",h:"도구는 팔을 길게 늘려 줘요",legend:EX,
       b:`<p>긴 막대를 휘두르면 손은 작은 원을 그리지만, 막대 끝은 <b>훨씬 큰 원</b>을 같은 시간에 돌아요. 그래서 끝이 훨씬 빨라요.</p><p>2장에서 본 지레처럼, 도구는 힘을 늘리기보다 <b>속도를 키우는</b> 지레로 쓰여요.</p>`,
       scene:()=>{
         const me=part("person","me",-160,10,{h:64,m:"acc"}), rk=part("sport4Racket","rk",10,10,{kind:"bat",m:"card"});
         const arcIn=seq(10,i=>{ const a=-.9+i*.2; return [-160+Math.cos(a)*70,10+Math.sin(a)*70,22]; });
         const arcOut=seq(10,i=>{ const a=-.9+i*.2; return [-160+Math.cos(a)*245,10+Math.sin(a)*140,22]; });
         return {B:[me,rk],L:[under(me,"회전축(몸)"),above(rk,"끝부분이 훨씬 빨라요",{tone:"sun"})],W:[{p:arcIn,tone:"mute",over:1},{p:arcOut,tone:"sun",arrow:1,over:1}]};
       }},
      {n:"끝 속도 계산",k:"직접 해보기",h:"끝 속도 = 회전 속도 × 길이",
       b:`<p>회전 속도(ω)와 회전축에서 끝까지의 길이(r)를 곱하면 <b>채 끝 속도(v = ω × r)</b>가 나와요.</p>`,
       c:S=>{ const v=tip(S.om,S.len); return ctl(range("회전 속도 ω","om",S.om,10,35,1,S.om+" rad/s","천천히","빠르게")+range("회전축~끝 길이","len",S.len,60,140,10,(S.len/100).toFixed(2)+"m","짧게","길게"))+`<p>${S.om} × ${(S.len/100).toFixed(2)}m = <b>${v.toFixed(1)}m/s</b>(시속 ${num(v*3.6)}km). 길이가 길수록 같은 회전에도 끝 속도가 커져요.</p>`; },
       scene:S=>{
         const v=tip(S.om,S.len), w=110+(S.len-60)*1.05;
         const me=part("person","me",-215,10,{h:60,m:"acc"});
         const rk=part("sport4Racket","rk",-160+w/2,10,{w,kind:"bat",m:"card"});
         const br=part("bar","vb",220,10,{h:Math.min(185,Math.max(16,v*3.6)),m:v>35?"sun":"acc",grow:1});
         return {B:[me,rk,br],L:[under(me,"회전축"),above(rk,`길이 ${(S.len/100).toFixed(2)}m`),above(br,`${v.toFixed(1)}m/s`,{tone:"sun"})],V:[[220,10,200],[-215,10,0]]};
       }},
      {n:"세 도구 비교",k:"직접 해보기",h:"라켓, 방망이, 골프채를 견줘 봐요",legend:"팔과 도구를 합친 회전 반지름과 회전 속도의 예시로 계산했어요.",
       b:`<p>종목마다 채 길이와 스윙 반지름이 달라요. 골프채가 가장 길어서 같은 세기로 휘두르면 끝 속도가 가장 빨라요.</p>`,
       c:S=>{ const t=TOOLS[S.tool], v=t[2]*t[3]*(S.pwr/100); return ctl(picks("도구 고르기","tool",TOOLS.map(x=>x[0]),S.tool)+GAP+range("스윙 세기","pwr",S.pwr,60,100,10,S.pwr+"%","부드럽게","힘껏"))+`<p>${t[0]}의 회전 반지름은 약 ${t[2]}m, 끝 속도는 <b>${v.toFixed(1)}m/s</b>(시속 ${num(v*3.6)}km)예요.</p>`; },
       scene:S=>{
         const t=TOOLS[S.tool], vs=TOOLS.map(x=>x[2]*x[3]*(S.pwr/100));
         const rk=part("sport4Racket","rk",-185,10,{kind:t[1],m:"acc"});
         const B=vs.map((v,i)=>part("bar","t"+i,20+i*108,10,{w:58,d:54,h:Math.min(185,v*3.8),m:i===S.tool?"sun":"navy",grow:1}));
         return {B:[rk,...B],L:[under(rk,t[0]),...B.map((b,i)=>i===1?under(b,`방망이 ${vs[i].toFixed(0)}`,{tone:i===S.tool?"sun":"mute"}):above(b,`${["라켓","방망이","골프"][i]} ${vs[i].toFixed(0)}`,{tone:i===S.tool?"sun":"mute"}))],V:[[240,10,200]]};
       }},
      {n:"무게와 속도",k:"직접 해보기",h:"무거울수록 세지만 휘두르기 힘들어요",
       b:`<p>방망이가 무거우면 공에 힘을 잘 밀어 주지만, 내 팔이 빠르게 휘두르기 어려워져요. 둘이 만나는 <b>최적 무게</b>가 있어요.</p>`,
       c:S=>{ const r=batV(S.bm); return ctl(range("방망이 무게","bm",S.bm,400,1400,100,S.bm+"g","가벼움","무거움"))+`<p>스윙 ${r.vs.toFixed(1)}m/s × 전달률 ${Math.round(r.rat*100)}% → 공 속도 <b>${r.ve.toFixed(1)}m/s</b>. ${S.bm<700?"너무 가벼워서 공에 밀려 힘이 덜 실려요.":S.bm>1000?"너무 무거워서 스윙 속도가 크게 떨어졌어요.":"스윙 속도와 충돌 힘이 가장 잘 맞는 구간이에요!"}</p>`; },
       scene:S=>{
         const r=batV(S.bm), rk=part("sport4Racket","rk",-175,10,{kind:"bat",m:"card"});
         const b1=part("bar","vs",20,10,{w:58,d:54,h:r.vs*3.6,m:"acc",grow:1});
         const b2=part("bar","rt",120,10,{w:58,d:54,h:r.rat*180,m:"violet",grow:1});
         const b3=part("bar","ve",220,10,{w:58,d:54,h:r.ve*4.4,m:r.ve>35.2?"green":"sun",grow:1});
         return {B:[rk,b1,b2,b3],L:[under(rk,`${S.bm}g`),above(b1,`스윙 ${r.vs.toFixed(1)}`),under(b2,`전달 ${Math.round(r.rat*100)}%`),above(b3,`공 ${r.ve.toFixed(1)}m/s`,{tone:r.ve>35.2?"ok":"sun"})],V:[[220,10,190]]};
       }},
      {n:"손잡이 위치",k:"직접 해보기",h:"짧게 쥐면 다루기 쉬워져요",legend:"회전 부담(관성 모멘트)은 길이를 제곱한 값에 비례해 빠르게 줄어요.",
       b:`<p>손잡이를 올려 쥐면 최대 속도는 살짝 줄지만 <b>휘두르기 부담</b>이 훨씬 크게 줄어요.</p>`,
       c:S=>{ const c=CHOKES[S.choke]; return ctl(picks("손잡이 쥐는 자리","choke",CHOKES.map(x=>x[0]),S.choke))+`<p>최대 속도 ${c[2]}%, 회전 부담은 <b>${c[3]}%</b>까지 낮아져 맞추기 쉬워져요.</p>`; },
       r:`야구에서 투 스트라이크 뒤에 짧게 쥐는 것도 이 원리예요.`,
       scene:S=>{
         const c=CHOKES[S.choke], rk=part("sport4Racket","rk",-125,10,{kind:"bat",choke:c[4],m:"card"});
         const b1=part("bar","p1",105,-55,{h:c[2]*1.45,m:"sun",grow:1}), b2=part("bar","p2",215,55,{h:c[3]*1.45,m:c[3]<90?"green":"acc",grow:1});
         return {B:[rk,b1,b2],L:[under(rk,c[0]),above(b1,`최대 속도 ${c[2]}%`,{tone:"sun"}),above(b2,`회전 부담 ${c[3]}%`,{tone:c[3]<90?"ok":"mute"})],V:[[105,-55,175],[215,55,175]]};
       }},
      {n:"반발과 합치기",k:"직접 해보기",h:"채 속도와 3장의 반발 계수가 만나요",
       b:`<p>초속 25m 공을 쳐요. <b>반발 계수(e)</b>와 채 끝 속도가 클수록 타구가 빨라져요.</p>`,
       c:S=>{ const vo=hitV(S.vb,S.ee); return ctl(range("채 끝 속도","vb",S.vb,20,40,2,S.vb+"m/s","20m/s","40m/s")+range("반발 계수 e","ee",S.ee,40,60,5,(S.ee/100).toFixed(2),"0.40","0.60"))+`<p>타구 속도 <b>${vo.toFixed(1)}m/s</b>(시속 ${num(vo*3.6)}km). ${S.ee>=55?"반발이 크면 같은 스윙에도 공이 훨씬 빨라져요.":"두 값을 바꿔 변화를 비교해 보세요."}</p>`; },
       scene:S=>{
         const vo=hitV(S.vb,S.ee), rk=part("sport4Racket","rk",-135,10,{kind:"bat",hitPos:0,m:"card"});
         const bl=part("sport4Ball","bl",40,10,{kind:"base",z:28}), br=part("bar","vo",220,10,{h:Math.min(185,vo*3.1),m:vo>48?"sun":"acc",grow:1});
         return {B:[rk,bl,br],L:[under(rk,`채 ${S.vb}m/s`),above(bl,`e=${(S.ee/100).toFixed(2)}`,{tone:"mute"}),above(br,`${vo.toFixed(1)}m/s`,{tone:"sun"})],W:[{p:[[-30,10,44],[145,10,44]],tone:"sun",arrow:1,over:1}],V:[[220,10,200]]};
       }},
      {n:"내 몸에 맞추기",k:"직접 해보기",h:"가장 좋은 채는 내 힘에 맞는 채예요",legend:EX,
       b:`<p>남이 쓰는 무겁고 긴 채가 나에게도 최고는 아니에요. 선수마다 알맞은 도구를 골라 결과를 비교해 보세요.</p>`,
       c:S=>{ const p=PLAYERS[S.pl], spd=Math.round(120*p[1][S.gr]), acc=p[2][S.gr], best=argmax(p[1]); return ctl(picks("가상의 선수","pl",PLAYERS.map(x=>x[0]),S.pl)+GAP+picks("장비 고르기","gr",GEARS,S.gr))+`<p>예상 공 속도 <b>${spd}km/h</b>, 정확도 <b>${acc}점</b>. ${S.gr===best?"이 선수의 힘에 가장 잘 맞는 속도예요!":S.gr===2&&S.pl!==1?"채가 너무 무거워 스윙이 느려졌어요.":"다른 채도 골라 속도와 정확도의 균형을 보세요."}</p>`; },
       scene:S=>{
         const p=PLAYERS[S.pl], spd=Math.round(120*p[1][S.gr]), acc=p[2][S.gr];
         const me=part("person","me",-215,10,{h:60,m:["acc","sun","green"][S.pl]});
         const rk=part("sport4Racket","rk",-85,10,{w:135+S.gr*22,kind:"bat",m:"card"});
         const b1=part("bar","gs",115,-55,{h:spd*1.15,m:"sun",grow:1}), b2=part("bar","ga",225,55,{h:acc*1.5,m:"green",grow:1});
         return {B:[me,rk,b1,b2],L:[under(me,["민서","지훈","하늘"][S.pl]),under(rk,GEARS[S.gr]),above(b1,`${spd}km/h`,{tone:"sun"}),above(b2,`정확도 ${acc}`,{tone:"ok"})],V:[[115,-55,175],[225,55,175]]};
       }}
    ]
  };
})();

/* ═════════ 4. 공 날리기 실험실 (상수명 BALLLAB, id "ball-lab") ═════════ */
const BALLLAB=(()=>{
  const G=9.8, RHO=1.225;
  const BALLS=[
    {n:"야구공",k:"base",m:.145,r:.037,cd:.35,cl:.22,why:"작고 무거워 공기 저항을 덜 받아요. 넓은 야구장을 가로질러 멀리 날아가요.",cw:240,cd2:150},
    {n:"축구공",k:"soccer",m:.43,r:.11,cd:.25,cl:.18,why:"크지만 적당히 무거워 발로 차기 좋고 회전(감아차기)도 잘 먹어요.",cw:220,cd2:140},
    {n:"탁구공",k:"ping",m:.0027,r:.020,cd:.45,cl:.28,why:"속이 비어 아주 가벼워요. 작은 탁구대 안에서 공기가 속도를 빨리 줄여 줘요.",cw:115,cd2:80},
    {n:"셔틀콕",k:"shuttle",m:.005,r:.032,cd:.65,cl:.04,why:"깃털 꼬리가 큰 공기 저항을 만들어요. 세게 쳐도 코트 안에서 뚝 떨어져요.",cw:140,cd2:95}
  ];
  const fly=memo((bi,deg,v0,air,spin)=>{
    const b=BALLS[bi], A=Math.PI*b.r*b.r, rad=deg*Math.PI/180;
    let x=0, z=1.0, vx=v0*Math.cos(rad), vz=v0*Math.sin(rad), t=0, top=z;
    const pts=[[0,z]], dt=.01;
    while(z>=0&&t<12){
      const v=Math.hypot(vx,vz)||1e-6, q=air?.5*RHO*A/b.m:0;
      const fd=q*b.cd*v, fl=q*b.cl*spin*v;
      vx+=(-fd*vx-fl*vz)*dt; vz+=(-G-fd*vz+fl*vx)*dt;
      x+=vx*dt; z+=vz*dt; t+=dt;
      if(z>top) top=z;
      if(pts.length<600) pts.push([x,Math.max(0,z)]);
    }
    const step=Math.max(1,Math.floor(pts.length/24)), path=[];
    for(let i=0;i<pts.length;i+=step) path.push(pts[i]);
    path.push(pts.at(-1));
    return {dist:x,top,t,path};
  });
  const toScene=(path,maxX,maxZ)=>path.map(([x,z])=>[-260+x/maxX*510,0,Math.min(195,12+z/maxZ*175)]);
  const CTRL=[["기준(30°)",30,0,"기준 기록이에요. 이제 조건을 하나씩만 바꿔 비교해 봐요."],["각도 +10°",40,0,"각도 하나만 바꿨으니 거리가 달라진 까닭은 분명히 <b>각도</b>예요."],["아래회전",30,1,"회전 하나만 바꿨으니 공이 더 뜬 까닭은 분명히 <b>마그누스 힘</b>이에요."],["둘 다 바꿈",40,1,"각도 덕분인지 회전 덕분인지 <b>가려낼 수 없어요.</b>"]];
  const CMP=["비거리(m)","최고 높이(m)","체공 시간(초)"];
  return {
    id:"ball-lab",title:"공 날리기 실험실",sub:"3장에서 배운 각도, 공기 저항, 회전을 한꺼번에 실험해 봐요.",legend:SIM,key:"포물선 공기 저항 마그누스 회전 실험실 대조 실험 종목 공",
    init:()=>({step:0,ball:0,ang:35,spd:30,air:1,spin:1,ta:20,tv:24,ctrl:0,cmp:0,why:0}),
    goals:[["네 가지 비행 조건 모으기",0],["종목 공·각도·속도 실험",1],["공기와 회전의 효과",2],["목표 지점 맞히기 도전",3],["조건을 하나씩 바꾸는 대조 실험",4],["실험 표와 공의 설계 이유",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["실험 공","4종류",0],["조절 요소","각도·속도·공기·회전",1]];
      if(s===1){ const f=fly(S.ball,S.ang,S.spd,1,0); return [["비거리",f.dist.toFixed(1)+"m",1],["최고 높이",f.top.toFixed(1)+"m",0]]; }
      if(s===2){ const f=fly(S.ball,30,35,S.air,S.spin-1); return [["비거리",f.dist.toFixed(1)+"m",1],["체공 시간",f.t.toFixed(1)+"초",0]]; }
      if(s===3){ const f=fly(1,S.ta,S.tv,1,0), hit=Math.abs(f.dist-50)<=3; return [["목표","50m (±3m)",0],["착지",f.dist.toFixed(1)+"m"+(hit?" 명중!":""),1]]; }
      if(s===4){ const c=CTRL[S.ctrl], f0=fly(0,30,35,1,0), f=fly(0,c[1],35,1,c[2]); return [["기준 비거리",f0.dist.toFixed(1)+"m",0],["이번 변화",(f.dist-f0.dist>=0?"+":"")+(f.dist-f0.dist).toFixed(1)+"m",1]]; }
      if(s===5){ const best=argmax(BALLS.map((_,i)=>{ const f=fly(i,35,30,1,0); return [f.dist,f.top,f.t][S.cmp]; })); return [["비교 기준",CMP[S.cmp],0],["1위",BALLS[best].n,1]]; }
      return [["종목 공",BALLS[S.why].n,0],["무게",BALLS[S.why].m<0.01?(BALLS[S.why].m*1000).toFixed(1)+"g":Math.round(BALLS[S.why].m*1000)+"g",1]];
    },
    steps:[
      {n:"실험실 열기",k:"개념",h:"3장의 네 가지 도구를 한곳에 모아요",legend:EX,
       b:`<p>3장에서 배운 <b>발사 각도, 처음 속도, 공기 저항, 회전(마그누스 힘)</b>이 실제 경기에서는 한꺼번에 작용해요.</p><p>이제 네 가지 종목 공으로 직접 실험해 봐요.</p>`,
       scene:()=>{
         const pd=part("pad","lab",0,20,{w:460,d:130,h:10});
         const bs=BALLS.map((b,i)=>part("sport4Ball","b"+i,-165+i*110,20,{z:10,kind:b.k}));
         const arc=seq(14,i=>{ const u=i/13; return [-200+u*400,-80,20+Math.sin(u*Math.PI)*125]; });
         return {B:[pd,...bs],L:bs.map((x,i)=>i%2?under(x,BALLS[i].n):above(x,BALLS[i].n)),W:[{p:arc,tone:"sun",arrow:1,over:1}]};
       }},
      {n:"공 골라 날리기",k:"직접 해보기",h:"같은 속도로 쳐도 공마다 거리가 달라요",
       b:`<p>공과 각도, 속도를 바꿔 날려 보세요.</p>`,
       c:S=>{ const f=fly(S.ball,S.ang,S.spd,1,0); return ctl(picks("공 고르기","ball",BALLS.map(b=>b.n),S.ball)+range("발사 각도","ang",S.ang,15,65,5,S.ang+"°","15°","65°")+range("처음 속도","spd",S.spd,15,40,5,S.spd+"m/s","15m/s","40m/s"))+`<p>${BALLS[S.ball].n}: <b>${f.dist.toFixed(1)}m</b>(최고 ${f.top.toFixed(1)}m). ${S.ball>=2?"가벼워 공기에 금세 붙잡혀요.":"무거워 공기를 뚫고 멀리 가요."}</p>`; },
       scene:S=>{
         const f=fly(S.ball,S.ang,S.spd,1,0), maxX=115, maxZ=45, pt=toScene(f.path,maxX,maxZ), end=pt.at(-1);
         const pad=part("pad","g",0,0,{w:550,d:110,h:8}), bl=part("sport4Ball","b",end[0],0,{z:8,kind:BALLS[S.ball].k});
         return {B:[pad,bl],L:[above(bl,`${f.dist.toFixed(1)}m`,{tone:"sun"}),{id:"st",x:-255,y:0,z:12,dy:36,text:`${S.ang}° · ${S.spd}m/s`,tone:"mute"}],W:[{p:pt,tone:"acc",arrow:1,over:1}],V:[[-260,0,0],[270,0,200]]};
       }},
      {n:"공기와 회전",k:"직접 해보기",h:"공기가 있어야 회전도 힘을 써요",
       b:`<p>공기 저항을 켜고 끄면서 <b>윗회전(숙임)</b>과 <b>아래회전(뜸)</b>을 비교해 봐요. 점선은 무회전 기준 궤적이에요.</p>`,
       c:S=>{ const sp=S.spin-1, f=fly(S.ball,30,35,S.air,sp); return ctl(picks("공기","air",["공기 없음","보통 공기"],S.air)+GAP+picks("회전","spin",["윗회전","무회전","아래회전"],S.spin))+`<p>비거리 <b>${f.dist.toFixed(1)}m</b>. ${!S.air?"공기가 없으면 회전해도 휘지 않아요. 마그누스 힘은 공기가 만들어요.":sp>0?"아래회전이 공을 위로 띄워 더 멀리 날아가요.":sp<0?"윗회전이 공을 아래로 눌러 빨리 떨어져요.":"공기 저항만 받아 진공보다 짧게 날아가요."}</p>`; },
       scene:S=>{
         const sp=S.spin-1, f0=fly(S.ball,30,35,S.air,0), f=fly(S.ball,30,35,S.air,sp), maxX=120, maxZ=30;
         const p0=toScene(f0.path,maxX,maxZ), p1=toScene(f.path,maxX,maxZ), mid=p1[Math.floor(p1.length/2)];
         const pad=part("pad","g",0,0,{w:550,d:110,h:8}), bl=part("sport4Ball","b",mid[0],0,{z:mid[2],kind:BALLS[S.ball].k,spin:S.air?sp:0});
         return {B:[pad,bl],L:[above(bl,`${f.dist.toFixed(1)}m`,{tone:S.air?(sp>0?"ok":sp<0?"bad":"sun"):"mute"}),{id:"m0",x:p1.at(-1)[0],y:0,z:10,dy:36,text:S.air?["윗회전","무회전","아래회전"][S.spin]:"공기 없음",tone:"mute"}],W:[{p:p0,tone:"mute"},{p:p1,tone:sp>0?"acc":sp<0?"bad":"sun",arrow:1,over:1}],V:[[-260,0,0],[270,0,200]]};
       }},
      {n:"목표 맞히기",k:"직접 해보기",h:"50m 목표 지점에 축구공을 떨어뜨려요",
       b:`<p>보통 공기에서 축구공을 차서 <b>50m(±3m)</b> 목표판에 맞춰 보세요. 정답 조합은 한 가지가 아니에요.</p>`,
       c:S=>{ const f=fly(1,S.ta,S.tv,1,0), diff=f.dist-50, hit=Math.abs(diff)<=3; return ctl(range("발사 각도","ta",S.ta,15,65,5,S.ta+"°","15°","65°")+range("처음 속도","tv",S.tv,18,36,2,S.tv+"m/s","18m/s","36m/s"))+`<p>착지 거리 <b>${f.dist.toFixed(1)}m</b>. ${hit?"<b>명중이에요!</b> 같은 목표를 다른 각도·속도로도 맞혀 보세요.":diff<0?`${Math.abs(diff).toFixed(1)}m 짧아요. 속도나 각도를 높여 보세요.`:`${diff.toFixed(1)}m 넘겼어요. 속도나 각도를 줄여 보세요.`}</p>`; },
       scene:S=>{
         const f=fly(1,S.ta,S.tv,1,0), hit=Math.abs(f.dist-50)<=3, maxX=75, maxZ=28, pt=toScene(f.path,maxX,maxZ), end=pt.at(-1);
         const tx=-260+50/maxX*510;
         const pad=part("pad","g",0,0,{w:550,d:110,h:8}), tg=part("pad","tg",tx,0,{z:8,w:46,d:70,h:6,m:hit?"green":"sun"});
         const bl=part("sport4Ball","b",end[0],0,{z:14,kind:"soccer"});
         return {B:[pad,tg,bl],L:[under(tg,"목표 50m",{tone:hit?"ok":"sun"}),above(bl,`${f.dist.toFixed(1)}m`,{tone:hit?"ok":"bad"})],W:[{p:pt,tone:hit?"acc":"sun",arrow:1,over:1}],V:[[-260,0,0],[270,0,200]]};
       }},
      {n:"하나만 바꾸기",k:"직접 해보기",h:"원인을 찾으려면 하나씩만 바꿔요",
       b:`<p>야구공(35m/s) 실험이에요. 한 번에 하나만 바꿔야 원인을 아는 <b>대조 실험</b>이 돼요.</p>`,
       c:S=>{ const c=CTRL[S.ctrl], f0=fly(0,30,35,1,0), f=fly(0,c[1],35,1,c[2]), d=f.dist-f0.dist; return ctl(picks("실험 선택","ctrl",CTRL.map(x=>x[0]),S.ctrl))+`<p>비거리 <b>${f.dist.toFixed(1)}m</b>(${d>=0?"+":""}${d.toFixed(1)}m). ${c[3]}</p>`; },
       r:`장비나 자세도 한 번에 한 가지만 바꿔 기록해야 효과를 알아요.`,
       scene:S=>{
         const c=CTRL[S.ctrl], f0=fly(0,30,35,1,0), f=fly(0,c[1],35,1,c[2]), maxX=105, maxZ=28;
         const p0=toScene(f0.path,maxX,maxZ), p1=toScene(f.path,maxX,maxZ), end=p1.at(-1);
         const pad=part("pad","g",0,0,{w:550,d:110,h:8}), bl=part("sport4Ball","b",end[0],0,{z:8,kind:"base",spin:c[2]});
         return {B:[pad,bl],L:[above(bl,`${f.dist.toFixed(1)}m`,{tone:S.ctrl===3?"bad":S.ctrl?"ok":"sun"}),{id:"b0",x:p0.at(-1)[0],y:0,z:8,dy:36,text:`기준 ${f0.dist.toFixed(1)}m`,tone:"mute"}],W:[{p:p0,tone:"mute"},{p:p1,tone:S.ctrl===3?"bad":"acc",arrow:1,over:1}],V:[[-260,0,0],[270,0,200]]};
       }},
      {n:"기록표 읽기",k:"직접 해보기",h:"실험 결과를 표로 모아 비교해요",
       b:`<p>네 공을 똑같이 <b>35°, 30m/s</b>로 날린 결과예요. 기준을 바꿔 가며 어느 공이 앞서는지 보세요.</p>`,
       c:S=>{
         const rows=BALLS.map((b,i)=>{ const f=fly(i,35,30,1,0); return [b.n,f.dist.toFixed(1)+"m",f.top.toFixed(1)+"m",f.t.toFixed(1)+"초"]; });
         return ctl(picks("강조할 항목","cmp",CMP,S.cmp))+table(["공","비거리","최고 높이","체공 시간"],rows);
       },
       scene:S=>{
         const vals=BALLS.map((_,i)=>{ const f=fly(i,35,30,1,0); return [f.dist,f.top,f.t][S.cmp]; }), mx=Math.max(...vals);
         const B=[], L=[];
         BALLS.forEach((b,i)=>{
           const x=-210+i*140, br=part("bar","r"+i,x,-25,{w:64,d:58,h:Math.max(16,vals[i]/mx*160),m:vals[i]===mx?"sun":"acc",grow:1});
           const bl=part("sport4Ball","bl"+i,x,78,{kind:b.k});
           B.push(br,bl); L.push(above(br,vals[i].toFixed(1)+["m","m","초"][S.cmp],{tone:vals[i]===mx?"sun":"mute"}),under(bl,b.n));
         });
         return {B,L,V:[[210,-25,185]]};
       }},
      {n:"공의 설계 이유",k:"직접 해보기",h:"종목마다 공을 다르게 만든 까닭",legend:EX,
       b:`<p>셔틀콕이 야구공처럼 날아가면 코트가 운동장만 해야 해요. <b>경기장 크기</b>에 맞게 공을 설계했어요.</p>`,
       c:S=>{ const b=BALLS[S.why], f=fly(S.why,35,30,1,0); return ctl(picks("종목 공","why",BALLS.map(x=>x.n),S.why))+`<p>${b.why} (30m/s 비거리 ${f.dist.toFixed(1)}m)</p>`; },
       r:`공기 저항과 회전은 경기를 재미있게 만드는 핵심 장치예요.`,
       scene:S=>{
         const b=BALLS[S.why], f=fly(S.why,35,30,1,0);
         const ct=part("pad","ct",-85,10,{w:b.cw,d:b.cd2,h:10,m:S.why===1?"green":S.why===2?"acc":"pad"});
         const bl=part("sport4Ball","bl",-85,10,{z:10,w:62,d:62,h:62,kind:b.k});
         const br=part("bar","dr",185,10,{h:Math.max(20,(1-f.dist/70)*170),m:S.why>=2?"sun":"acc",grow:1});
         return {B:[ct,bl,br],L:[under(ct,b.n+" 경기장 크기 비유"),above(br,S.why>=2?"공기 저항 큼":"공기 저항 작음",{tone:S.why>=2?"sun":"mute"})],V:[[185,10,190]]};
       }}
    ]
  };
})();

/* ═════════ 5. 오늘의 훈련을 해석하기 ═════════ */
const SPORTWRAP=(()=>{
  const AGE=22, HRMAX=220-AGE; // 198 (어림)
  const SEGS=[
    {n:"몸풀기",pace:6.0,hr:132,z:"가벼운 유산소",m:"green",t:"대화할 수 있을 만큼 편안한 구간이에요. 몸을 데우고 지방과 당을 고르게 써요."},
    {n:"본 달리기",pace:5.0,hr:156,z:"중간 유산소",m:"acc",t:"호흡이 깊어지지만 일정하게 이어 갈 수 있어요. 유산소 길이 주된 연료를 맡아요."},
    {n:"마지막 스퍼트",pace:4.0,hr:180,z:"고강도 구간",m:"bad",t:"숨이 가빠지고 젖산 길이 크게 도와요. 오래 버티기는 어려워 짧게 써요."}
  ];
  const SCNS=[
    {n:"30분 달리기",ans:2,mix:[5,15,80],why:"오래 이어지는 운동이라 산소를 쓰는 <b>유산소 길</b>이 대부분을 맡아요."},
    {n:"40초 오르막",ans:1,mix:[15,65,20],why:"수십 초 동안 강하게 밀어붙여 <b>젖산 길</b>이 가장 바쁘게 돌아가요."},
    {n:"2초 서브",ans:0,mix:[85,10,5],why:"2초 안팎의 폭발적인 힘은 근육 안 ATP를 바로 쓰는 <b>즉시 길</b>이에요."}
  ];
  const ENS=["즉시 길","젖산 길","유산소 길"];
  const PROBS=[
    {n:"손목이 떨려요",ans:0,why:"진동이 적은 <b>스위트 스팟</b>에 맞추거나 머리가 넓은 라켓이 손 떨림을 줄여 줘요."},
    {n:"코트가 미끄러워요",ans:1,why:"실내 바닥에 맞는 <b>밑창 무늬</b>와 닳지 않은 고무가 마찰 계수를 높여 줘요."},
    {n:"공이 안 나가요",ans:2,why:"<b>채 끝 속도</b>를 낼 수 있는 알맞은 무게와 <b>반발 계수</b>가 공 속도를 키워 줘요."}
  ];
  const FIXES=["넓은 라켓","코트용 신발","알맞은 채·반발"];
  const CHKS=[
    ["최대 심박","220 − 나이 = 198은 집단 평균 <b>어림</b>이에요. 실제 최대 심박은 사람마다 10~20회 이상 달라요."],
    ["장비 수치","쿠션·반발·비거리 계산은 실험실 모형이에요. 내 체형과 경기장 상태에 맞춰 조정해요."],
    ["통증 신호","날카로운 통증이나 어지러움이 이어지면 멈추고 의사·트레이너 등 <b>전문가와 상의</b>해요."]
  ];
  return {
    id:"sport-wrap",title:"오늘의 훈련을 해석하기",sub:"가상의 선수 기록을 1~4장에서 배운 과학으로 한꺼번에 풀어 봐요.",legend:SIM,key:"종합 해석 심박 페이스 보폭 에너지 지레 반발 장비 마무리",
    init:()=>({step:0,seg:1,scn:0,en:2,cad:175,prob:0,fix:0,chk:0}),
    goals:[["가상의 선수 기록 읽기",0],["심박 구간과 페이스 연결",1],["장면별 에너지 길 찾기",2],["보폭과 걸음 수 맞추기",3],["장비 고민을 물리로 풀기",4],["과학의 한계와 네 장 정리",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["가상의 선수","민서(22세)",0],["오늘 훈련","5km 달리기 + 테니스",1]];
      if(s===1){ const g=SEGS[S.seg], sp=60/g.pace, pc=Math.round(g.hr/HRMAX*100); return [["속도",sp.toFixed(1)+"km/h",0],["어림 최대 심박의",pc+"%",1]]; }
      if(s===2){ const ok=S.en===SCNS[S.scn].ans; return [["장면",SCNS[S.scn].n.split(" ")[0],0],["판정",ok?"맞아요!":"다시 골라 봐요",1]]; }
      if(s===3){ const st=3.3333/(S.cad/60); return [["목표 속도","12.0km/h (5분/km)",0],["필요한 보폭",st.toFixed(2)+"m",1]]; }
      if(s===4){ const ok=S.fix===PROBS[S.prob].ans; return [["장비 처방",ok?"딱 맞아요!":"다시 생각해 봐요",1]]; }
      if(s===5) return [["핵심 태도","공식은 출발점",0]];
      return [["완주","1~4장 종합",1]];
    },
    steps:[
      {n:"민서의 기록",k:"개념",h:"가상의 선수 민서의 기록을 열어 봐요",legend:"특정 인물이 아닌 설명을 위해 만든 가상의 기록이에요.",
       b:`<p>22살 <b>민서</b>가 오늘 5km를 25분(분당 175보, 평균 심박 156)에 달리고, 오후에는 테니스를 쳤어요.</p><p>이제 1~4장에서 배운 과학으로 민서의 하루를 하나씩 해석해 봐요.</p>`,
       scene:()=>{
         const me=part("person","me",-210,10,{h:68,m:"acc"}), mn=part("monitor","mn",-60,-40,{data:[.4,.5,.62,.68,.7,.82],st:"ok"});
         const sh=part("sport4Shoe","sh",115,-70,{cush:.65,tread:1,m:"acc"}), rk=part("sport4Racket","rk",130,75,{kind:"racket",m:"sun"});
         return {B:[me,mn,sh,rk],L:[under(me,"민서(22세)"),above(mn,"5km · 25분",{tone:"sun"}),above(sh,"달리기 신발",{tone:"mute"}),under(rk,"테니스 라켓",{tone:"mute"})],W:[link(me,mn),link(mn,sh),link(mn,rk)]};
       }},
      {n:"심박과 페이스",k:"직접 해보기",h:"1장 심박 구간과 2장 페이스를 같이 봐요",legend:"220 − 나이 = 198은 어림값이며 사람마다 크게 달라요.",
       b:`<p>민서가 달린 세 구간을 눌러 보세요. 페이스가 빨라질수록 속도와 심박 비율이 함께 올라가요.</p>`,
       c:S=>{ const g=SEGS[S.seg], sp=60/g.pace, pc=Math.round(g.hr/HRMAX*100); return ctl(picks("달리기 구간","seg",SEGS.map(x=>`${x.n}(${x.pace}분/km)`),S.seg))+`<p>시속 <b>${sp.toFixed(1)}km</b>, 심박 ${g.hr}(어림 최대 심박 198의 <b>${pc}%</b> · ${g.z}). ${g.t}</p>`; },
       scene:S=>{
         const g=SEGS[S.seg], pc=Math.round(g.hr/HRMAX*100);
         const mn=part("monitor","mn",-135,10,{data:seq(10,i=>.25+S.seg*.22+Math.sin(i*1.3)*.06),st:S.seg===2?"bad":S.seg===1?"ok":"ok",text:g.hr+"bpm",fs:18});
         const b1=part("bar","sp",80,-50,{h:(60/g.pace)*9.5,m:"sun",grow:1}), b2=part("bar","hr",205,50,{h:pc*1.65,m:g.m,grow:1});
         return {B:[mn,b1,b2],L:[under(mn,g.n),above(b1,`${(60/g.pace).toFixed(1)}km/h`,{tone:"sun"}),above(b2,`심박 ${pc}%`,{tone:S.seg===2?"bad":"ok"})],V:[[80,-50,180],[205,50,185]]};
       }},
      {n:"에너지 길",k:"직접 해보기",h:"장면마다 주된 에너지 길을 골라 봐요",legend:"에너지 비율은 이해를 돕기 위한 예시예요.",
       b:`<p>세 에너지 길은 늘 함께 일하지만, 운동 <b>세기와 시간</b>에 따라 주연이 달라져요. 장면에 맞는 길을 골라 보세요.</p>`,
       c:S=>{ const sc=SCNS[S.scn], ok=S.en===sc.ans; return ctl(picks("훈련 장면","scn",SCNS.map(x=>x.n),S.scn)+GAP+picks("주된 에너지 길","en",ENS,S.en))+`<p>${ok?`<b>정확해요!</b> ${sc.why}`:`조금 달라요. 시간과 세기를 보고 다시 골라 보세요. (힌트: ${sc.n})`}</p>`; },
       scene:S=>{
         const sc=SCNS[S.scn], ok=S.en===sc.ans;
         const B=sc.mix.map((v,i)=>part("bar","e"+i,-150+i*150,10,{w:74,d:64,h:Math.max(18,v*1.85),m:i===S.en?(ok?"green":"bad"):i===sc.ans?"sun":"navy",grow:1}));
         return {B,L:B.map((b,i)=>above(b,`${["즉시","젖산","유산소"][i]} ${sc.mix[i]}%`,{tone:i===S.en?(ok?"ok":"bad"):"mute"})),V:[[150,10,190]]};
       }},
      {n:"보폭과 걸음",k:"직접 해보기",h:"같은 5분/km도 조합이 달라요",
       b:`<p>속도 = <b>보폭 × 초당 걸음 수</b>예요. 시속 12km(초속 3.33m)를 유지할 때 분당 걸음 수를 바꾸면 보폭이 달라져요.</p>`,
       c:S=>{ const st=3.3333/(S.cad/60); return ctl(range("분당 걸음 수(케이던스)","cad",S.cad,155,190,5,S.cad+"보","느리게","빠르게"))+`<p>필요한 보폭은 <b>${st.toFixed(2)}m</b>예요. ${S.cad<=160?"보폭이 길어져 발이 몸보다 멀리 닿으면 무릎 충격이 커질 수 있어요.":S.cad>=180?"보폭을 줄이고 가볍게 자주 디뎌 착지 충격을 나누기 쉬워요.":"민서가 평소 달리는 균형 잡힌 조합에 가까워요."}</p>`; },
       scene:S=>{
         const st=3.3333/(S.cad/60), gap=110+(st-1.05)*260;
         const s1=part("sport4Shoe","s1",-gap/2-30,10,{cush:.6,tread:1,m:"acc"}), s2=part("sport4Shoe","s2",gap/2-30,10,{cush:.6,tread:1,m:"sun"});
         const ck=part("clock","ck",220,-85,{t:(S.cad-150)/45,w:68,d:68,h:80});
         return {B:[s1,s2,ck],L:[under(s1,"뒷발"),under(s2,"앞발"),above(ck,`${S.cad}보/분`),{id:"st",x:-30,y:-55,z:40,dy:-24,text:`보폭 ${st.toFixed(2)}m`,tone:"sun"}],W:[{p:[[-gap/2-30,10,16],[gap/2-30,10,16]],tone:"acc",arrow:1,over:1}],V:[[-220,10,0],[240,-85,100]]};
       }},
      {n:"장비 고르기",k:"직접 해보기",h:"지레와 반발로 민서의 고민을 풀어요",legend:EX,
       b:`<p>오후 테니스 연습에서 민서가 겪은 고민이에요. 3~4장에서 배운 원리로 알맞은 해결책을 짝지어 보세요.</p>`,
       c:S=>{ const pr=PROBS[S.prob], ok=S.fix===pr.ans; return ctl(picks("민서의 고민","prob",PROBS.map(x=>x.n),S.prob)+GAP+picks("해결 방법","fix",FIXES,S.fix))+`<p>${ok?`<b>잘 찾았어요!</b> ${pr.why}`:"고민의 원인과 조금 어긋나요. 진동·마찰·반발 중 무엇이 문제인지 떠올려 봐요."}</p>`; },
       scene:S=>{
         const ok=S.fix===PROBS[S.prob].ans;
         const rk=part("sport4Racket","rk",-160,10,{kind:"racket",headSz:S.fix===0?1.18:1,vib:S.prob===0&&!ok?.8:0,m:S.prob===0?"sun":"acc"});
         const sh=part("sport4Shoe","sh",15,10,{tread:S.fix===1?0:2,m:S.prob===1?"sun":"navy",st:S.prob===1&&!ok?"bad":"ok"});
         const bl=part("sport4Ball","bl",185,10,{kind:"tennis",z:24});
         return {B:[rk,sh,bl],L:[above(rk,"스위트 스팟",{tone:S.prob===0?"sun":"mute"}),under(sh,"바닥 마찰",{tone:S.prob===1?"sun":"mute"}),above(bl,ok?"해결!":"반발·속도",{tone:ok?"ok":"mute"})]};
       }},
      {n:"과학과 내 몸",k:"직접 해보기",h:"공식은 출발점이지 정답표가 아니에요",legend:EX,
       b:`<p>과학은 방향을 잡는 도구예요. 숫자를 볼 때 꼭 기억할 세 가지예요.</p>`,
       c:S=>ctl(picks("기억할 점","chk",CHKS.map(x=>x[0]),S.chk))+`<p>${CHKS[S.chk][1]}</p>`,
       r:`일반 과학 원리이며 개인의 진단이나 운동 처방을 대신하지 않아요.`,
       scene:S=>{
         const me=part("person","me",-170,10,{h:66,m:"acc"}), sf=part("safe","sf",0,10,{icon:"heart",m:S.chk===2?"bad":"green"}), dc=part("doc","dc",170,10,{w:54,d:22,h:68,m:"sun"});
         return {B:[me,sf,dc],L:[under(me,"내 몸의 신호"),above(sf,CHKS[S.chk][0],{tone:S.chk===2?"bad":"ok"}),under(dc,"일반 원리")],W:[link(me,sf,{flow:go2(1.8,"green",1)}),link(sf,dc,{flow:go2(1.8,"sun",1)})]};
       }},
      {n:"네 장 되짚기",k:"개념",h:"연료에서 장비까지 하나로 이어졌어요",legend:EX,
       b:`<p>근육이 ATP를 태워 만든 힘이 지레를 거쳐 발과 채로 전해지고, 공은 공기와 회전을 타고 날아가요.</p><p>위쪽 <b>요약표</b> 탭에 핵심 공식을 모아 두었어요. <b>연습</b> 탭에서 실력도 겨뤄 보세요!</p>`,
       scene:()=>{
         const p1=part("chip","c1",-240,10,{w:74,d:74,h:28,m:"bad",icon:"heart"});
         const p2=part("sport4Shoe","c2",-80,10,{w:104,d:50,h:58,cush:.6,m:"acc"});
         const p3=part("sport4Ball","c3",85,10,{z:20,kind:"soccer",spin:1});
         const p4=part("sport4Racket","c4",225,10,{w:124,d:56,h:22,kind:"racket",m:"sun"});
         return {B:[p1,p2,p3,p4],L:[under(p1,"1장 연료·심박"),above(p2,"2장 지레·달리기"),above(p3,"3장 공의 길"),under(p4,"4장 장비·종합",{tone:"sun"})],W:[{...link(p1,p2),flow:go2(1.5,"sun",1)},{...link(p2,p3),flow:go2(1.5,"acc",1)},{...link(p3,p4),flow:go2(1.5,"green",1)}]};
       }}
    ]
  };
})();
