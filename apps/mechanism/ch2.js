"use strict";
/* ═════════ 2장 기어와 토크 ═════════ */

/* ───────── 2장 전용 실물 부품 (3개) ───────── */
{
  const ring=(cx,y,cz,r,n=24)=>Array.from({length:n},(_,i)=>{ const a=i/n*2*Math.PI; return [cx+Math.cos(a)*r,y,cz+Math.sin(a)*r]; });
  // 전기 모터: 받침, 냉각핀, 단자함, 출력축(+x)
  ART.mechanism2Motor=(w,d,h,o)=>{
    const m=mat(o,"navy"), st=o.st||"ok", hot=o.hot;
    let s=cube(w*.12,d*.08,0,w*.58,d*.84,h*.13,MAT.steel);
    s+=cube(0,d*.22,h*.2,w*.09,d*.56,h*.52,MAT.steel);
    s+=cube(w*.09,d*.14,h*.13,w*.64,d*.72,h*.65,hot?MAT.bad:m);
    for(let i=0;i<4;i++){
      const z=h*(.22+i*.13);
      s+=onF(w*.14,z,w*.54,h*.055,d*.86,"rgba(10,18,34,.35)");
    }
    for(let i=0;i<3;i++) s+=onT(w*.16,d*(.24+i*.22),w*.5,d*.08,h*.78,"rgba(10,18,34,.3)");
    s+=cube(w*.73,d*.2,h*.18,w*.07,d*.6,h*.55,MAT.steel);
    s+=cube(w*.25,d*.27,h*.78,w*.3,d*.46,h*.2,MAT.steel);
    s+=cube(w*.8,d*.42,h*.38,w*.2,d*.16,h*.16,MAT.sun);
    const [a,b]=P(w*.66,d*.86,h*.68);
    s+=`<circle class="n led" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.6" style="fill:${LED[st]}"/>`;
    if(o.text) s+=word(o.text,"F",w*.41,d*.86,h*.45,o.fs||15,"#fff");
    if(st==="bad") s+=ico("x","S",w*.42,d*.5,h*.52,38,"#ff6b57",4.2);
    return s;
  };
  SIZE.mechanism2Motor=[108,76,86];

  // 기계 바퀴/드럼: xz 평면에 선 바퀴와 살
  ART.mechanism2Wheel=(w,d,h,o)=>{
    const m=mat(o,"navy"), cx=w/2, cz=h/2, r=Math.min(w,h)/2-2, y0=d*.16, y1=d*.84, n=24;
    const p0=ring(cx,y0,cz,r,n), p1=ring(cx,y1,cz,r,n);
    let s=pg(p0,m[2]);
    for(let i=0;i<n;i++){
      const j=(i+1)%n, a=(i+.5)/n*2*Math.PI;
      if(Math.cos(a)+Math.sin(a)>-.15) s+=pg([p0[i],p0[j],p1[j],p1[i]],Math.sin(a)>Math.cos(a)?m[0]:m[2],NOL);
    }
    s+=pg(p1,m[1])+pg(ring(cx,y1,cz,r*.72,n),MAT.steel[0]);
    const sp=o.spin||0;
    for(let i=0;i<6;i++){
      const a=sp+i*Math.PI/3;
      s+=line([[cx,y1,cz],[cx+Math.cos(a)*r*.7,y1,cz+Math.sin(a)*r*.7]],"#35445f",2.8);
    }
    s+=pg(ring(cx,y1,cz,r*.24,14),o.st==="bad"?MAT.bad[1]:MAT.sun[1]);
    return s;
  };
  SIZE.mechanism2Wheel=[88,34,88];

  // 웜 기어 장치: 위 나사(웜) + 아래 웜 휠
  ART.mechanism2Worm=(w,d,h,o)=>{
    const m=mat(o,"sun"), cx=w*.5, cz=h*.38, r=h*.3, y0=d*.3, y1=d*.7, n=20;
    const p0=ring(cx,y0,cz,r,n), p1=ring(cx,y1,cz,r,n);
    let s=cube(0,0,0,w,d,8,MAT.steel);
    s+=cube(w*.04,d*.34,8,w*.1,d*.32,h*.72,MAT.steel)+cube(w*.86,d*.34,8,w*.1,d*.32,h*.72,MAT.steel);
    s+=pg(p0,m[2]);
    for(let i=0;i<n;i++){
      const j=(i+1)%n, a=(i+.5)/n*2*Math.PI;
      if(Math.cos(a)+Math.sin(a)>-.15) s+=pg([p0[i],p0[j],p1[j],p1[i]],Math.sin(a)>Math.cos(a)?m[0]:m[2],NOL);
    }
    s+=pg(p1,m[1])+pg(ring(cx,y1,cz,r*.55,16),MAT.steel[0])+pg(ring(cx,y1,cz,r*.22,12),MAT.navy[1]);
    // 위쪽 웜 나사
    s+=cube(w*.14,d*.34,h*.67,w*.72,d*.32,h*.23,o.hot?MAT.bad:MAT.navy);
    const slant=Math.max(4,Math.min(18,(o.lead||8)*0.75));
    for(let i=0;i<6;i++){
      const x=w*(.18+i*.11);
      s+=line([[x,d*.66,h*.67],[x+slant,d*.66,h*.9]],o.hot?"#ffd59e":"#b7c3d1",2.6);
      s+=line([[x+slant,d*.66,h*.9],[x+slant+2,d*.34,h*.9]],o.hot?"#ffd59e":"#dfe6ee",2);
    }
    if(o.hot) s+=onF(w*.34,h*.63,w*.32,h*.09,d*.71,"rgba(255,107,87,.72)");
    if(o.lock) s+=ico("lock","S",cx,y1,cz,26,"#1f5533",2.8);
    return s;
  };
  SIZE.mechanism2Worm=[150,96,118];
}

/* ═════════ 1. 기어비로 속도와 토크 바꾸기 ═════════ */
const GEARRATIO=(()=>{
  const IN_RPM=600, IN_TRQ=10;
  const mkG=(id,cx,cy,z,sc,rot,tone,z0=10,h=22)=>{ const dp=z*sc, th=Math.max(7,sc*2.1), od=dp+th; return {id,x:cx-od/2,y:cy-od/2,z:z0,w:od,d:od,h,axis:"z",p:gearP(z,Math.min(.24,th/od)),rot,tone}; };
  const mkPin=(id,cx,cy,r,rot,z0=32,tone="sun")=>({id,x:cx+Math.cos(rot)*r-5,y:cy+Math.sin(rot)*r-5,z:z0,w:10,d:10,h:7,...CYL,tone});
  const mkAx=(id,cx,cy,h=42)=>({id,x:cx-8,y:cy-8,z:0,w:16,d:16,h,...CYL,tone:"dark"});
  const r2=(z1,z2,a)=>-a*(z1/z2)+Math.PI-.83*2*Math.PI/z2;
  const r1=(z1,a)=>a-.33*2*Math.PI/z1;
  const r3=(z1,z2,z3,a)=>a*(z1/z3)+(z3/2+z2/2-1.33)*2*Math.PI/z3;
  const BF=[28,38,48], BR=[12,16,24,32], QZ=[12,24,36,48,60], M3=[12,18,24,36,48], ZID=[12,16,20,24];
  const f1=v=>Math.abs(v-Math.round(v))<1e-6?num(v):v.toFixed(1);
  return {
    id:"gear-ratio",title:"기어비로 속도와 토크 바꾸기",sub:"잇수 비율 하나로 회전 속도와 돌리는 힘을 바꿀 수 있어요.",legend:SIM,
    key:"기어비 감속 증속 토크 회전 방향 아이들러 자전거",
    init:()=>({step:0,ang:0,z1:12,z2:24,m3:2,cnt:2,idOn:1,zid:1,bf:1,br:2,qz:1}),
    enter:S=>{ S.ang=0; },
    acts:{spin:(S,dt)=>{ S.ang+=(dt||.016)*1.8; }},
    goals:[["기어비 계산하기",0],["속도와 토크 맞바꾸기",1],["속도×토크 일정 확인",2],["맞물림과 회전 방향",3],["아이들러와 자전거 기어",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["주는 쪽","12개",0],["받는 쪽","24개",0],["기어비","2 : 1",1]];
      if(s===1){ const r=S.z2/S.z1; return [["기어비",f1(r)+"배",1],["출력 속도",num(IN_RPM/r)+" rpm",0],["출력 토크",f1(IN_TRQ*r)+" N·m",1]]; }
      if(s===2){ const r=M3[S.m3]/12; return [["출력 속도",num(IN_RPM/r)+" rpm",0],["출력 토크",f1(IN_TRQ*r)+" N·m",0],["속도×토크","6,000",1]]; }
      if(s===3) return [["기어 수",S.cnt+"개",0],["끝 기어 방향",S.cnt%2?"입력과 같음":"입력과 반대",1]];
      if(s===4) return [["기어비","2 : 1 (그대로)",0],["출력 방향",S.idOn?"입력과 같음":"입력과 반대",1]];
      if(s===5){ const f=BF[S.bf], b=BR[S.br], r=b/f; return [["기어비 (뒤÷앞)",r.toFixed(2),0],["페달 1바퀴 → 뒷바퀴",(f/b).toFixed(2)+"바퀴",1]]; }
      const z=QZ[S.qz], r=z/12; return [["출력 속도",num(1200/r)+" rpm",r===4?1:0],["출력 토크",f1(2*r)+" N·m",r===4?1:0]];
    },
    steps:[
      {n:"기어비",k:"개념",h:"기어비는 받는 쪽 잇수 ÷ 주는 쪽 잇수",auto:["spin",16],
       b:`<p>작은 톱니가 12칸 밀어 줄 때, 이가 24개인 큰 톱니는 반 바퀴만 돌아요. 이 비율을 <b>기어비</b>라고 해요.</p><p>기계 작동 원리 앱의 톱니바퀴와 변속에서 맛본 원리를 이제 숫자로 계산해 봐요.</p>`,
       r:`기어비 = 받는 쪽 잇수 ÷ 주는 쪽 잇수예요. 24 ÷ 12 = 2이므로 속도는 반, 돌리는 힘은 두 배가 돼요.`,
       scene:S=>{
         const sc=5.2, x1=-10, x2=x1+(12+24)*sc/2, a1=r1(12,S.ang), a2=r2(12,24,S.ang);
         const mot=part("mechanism2Motor","mot",-190,0,{m:"navy"});
         const g1=mkG("g1",x1,0,12,sc,a1,"acc"), g2=mkG("g2",x2,0,24,sc,a2,"sun");
         return {B:[mot,mkAx("ax1",x1,0),mkAx("ax2",x2,0),g1,g2,mkPin("p1",x1,0,12*sc*.32,a1,32,"sun"),mkPin("p2",x2,0,24*sc*.36,a2,32,"acc")],
           L:[under(mot,"모터"),above(g1,"주는 쪽 12개",{tone:"acc"}),under(g2,"받는 쪽 24개",{tone:"sun"})],
           W:[link(mot,g1)],V:[[-250,-120,0],[220,120,90]]};
       }},
      {n:"속도와 힘",k:"직접 해보기",h:"잇수를 바꾸면 속도와 토크가 바로 바뀌어요",auto:["spin",16],
       b:`<p>입력은 600 rpm, 돌리는 힘인 <b>토크</b>는 10 N·m예요. 두 잇수를 바꿔 속도와 토크가 어떻게 달라지는지 보세요.</p>`,
       c:S=>{ const r=S.z2/S.z1, kind=r>1?"<b>감속</b>이라 느려진 만큼 토크가 커져요.":r<1?"<b>증속</b>이라 빨라진 대신 토크가 줄어요.":"잇수가 같아 속도와 토크가 그대로예요.";
         return ctl(range("주는 쪽 잇수","z1",S.z1,10,30,2,S.z1+"개","10개","30개")+range("받는 쪽 잇수","z2",S.z2,10,40,2,S.z2+"개","10개","40개")+GAP+playBtn("spin","회전 켜기",16))+`<p>기어비 <b>${f1(r)}</b> → 출력 <b>${num(IN_RPM/r)} rpm</b>, 토크 <b>${f1(IN_TRQ*r)} N·m</b>. ${kind}</p>`; },
       scene:S=>{
         const r=S.z2/S.z1, sc=Math.min(4.6,230/(S.z1+S.z2)), x1=-100, x2=x1+(S.z1+S.z2)*sc/2;
         const a1=r1(S.z1,S.ang), a2=r2(S.z1,S.z2,S.ang);
         const g1=mkG("g1",x1,0,S.z1,sc,a1,"acc"), g2=mkG("g2",x2,0,S.z2,sc,a2,"sun");
         const tb=part("bar","tb",240,0,{w:52,d:52,h:Math.max(10,Math.min(180,IN_TRQ*r*4.2)),m:r>1?"green":r<1?"bad":"steel"});
         return {B:[mkAx("ax1",x1,0),mkAx("ax2",x2,0),g1,g2,mkPin("p1",x1,0,S.z1*sc*.32,a1,32,"sun"),mkPin("p2",x2,0,S.z2*sc*.35,a2,32,"acc"),tb],
           L:[above(g1,`입력 ${S.z1}개 · 600 rpm`),under(g2,`출력 ${S.z2}개 · ${num(IN_RPM/r)} rpm`,{tone:"sun"}),above(tb,`토크 ${f1(IN_TRQ*r)} N·m`,{tone:r>=1?"ok":"bad"})],
           V:[[-210,-120,0],[290,120,185]]};
       }},
      {n:"곱은 같아",k:"직접 해보기",h:"속도와 토크의 곱은 그대로예요",
       b:`<p>기어가 토크를 공짜로 만들까요? 잇수를 바꾸며 <b>속도 × 토크</b>를 확인해요.</p>`,
       c:S=>{ const z=M3[S.m3], r=z/12; return ctl(picks("받는 쪽 잇수 (주는 쪽 12개)","m3",M3.map(v=>v+"개"),S.m3))+`<p>입력 600×10 = <b>6,000</b> / 출력 ${num(IN_RPM/r)}×${f1(IN_TRQ*r)} = <b>6,000</b>. 손실을 빼면 곱은 늘 같아요.</p>`; },
       r:`힘을 늘리려면 속도를 양보해야 해요. 지레·도르래와 같은 원리예요.`,
       scene:S=>{
         const z=M3[S.m3], r=z/12, rpm=IN_RPM/r, trq=IN_TRQ*r;
         const b1=part("bar","sp1",-210,0,{w:50,d:50,h:150,m:"acc"}), b2=part("bar","tq1",-135,0,{w:50,d:50,h:38,m:"sun"});
         const b3=part("bar","sp2",95,0,{w:50,d:50,h:Math.max(12,rpm/600*150),m:"acc"}), b4=part("bar","tq2",170,0,{w:50,d:50,h:Math.min(180,trq/10*38),m:"sun"});
         return {B:[b1,b2,b3,b4],
           L:[above(b1,"입력 600",{tone:"mute"}),under(b2,"10 N·m",{tone:"mute"}),above(b3,`출력 ${num(rpm)}`),under(b4,`${f1(trq)} N·m`,{tone:"sun"})],
           V:[[-260,-90,0],[240,90,190]]};
       }},
      {n:"도는 방향",k:"직접 해보기",h:"맞물린 두 기어는 반대로 돌아요",auto:["spin",16],
       b:`<p>서로 맞물린 톱니가 같은 쪽으로 밀리려면, 두 기어는 <b>반대 방향</b>으로 돌아야 해요. 기어를 늘려 보며 끝 기어를 따라가 봐요.</p>`,
       c:S=>ctl(pickN("맞물린 기어 수","cnt",[2,3,4,5],S.cnt,"개")+GAP+playBtn("spin","돌려 보기",16))+`<p>1번이 시계 방향이면 ${S.cnt}번은 <b>${S.cnt%2?"시계 방향(같음)":"반시계 방향(반대)"}</b>이에요. 기어가 짝수 개면 반대, 홀수 개면 같아요.</p>`,
       scene:S=>{
         const z=14, sc=Math.min(5.2,390/(S.cnt*z)), step=z*sc, x0=-(S.cnt-1)*step/2, B=[], L=[];
         let prevRot=r1(z,S.ang);
         for(let i=0;i<S.cnt;i++){
           const cx=x0+i*step;
           const rot=i===0?prevRot:(i%2?r2(z,z,S.ang):r3(z,z,z,S.ang));
           const g=mkG("g"+i,cx,0,z,sc,rot,i%2?"sun":"acc");
           B.push(mkAx("ax"+i,cx,0),g,mkPin("p"+i,cx,0,z*sc*.32,rot,32,i%2?"acc":"sun"));
           if(i===0) L.push(above(g,"1번 ↻ 시계"));
           if(i===S.cnt-1) L.push(under(g,`${S.cnt}번 ${S.cnt%2?"↻ 같음":"↺ 반대"}`,{tone:S.cnt%2?"ok":"sun"}));
         }
         return {B,L,V:[[-260,-100,0],[260,100,90]]};
       }},
      {n:"중간 기어",k:"직접 해보기",h:"방향만 바꾸는 아이들러 기어",auto:["spin",16],
       b:`<p>같은 방향으로 돌리려면 사이에 <b>아이들러</b>를 끼워요. 잇수를 바꿔도 기어비가 달라질까요?</p>`,
       c:S=>{ const zm=ZID[S.zid]; return ctl(picks("중간 기어","idOn",["없이 (2개)","끼우기 (3개)"],S.idOn)+(S.idOn?picks("중간 기어 잇수","zid",ZID.map(v=>v+"개"),S.zid):""))+`<p>${S.idOn?`(${zm}÷12)×(24÷${zm}) = <b>2</b>! 중간 잇수는 약분돼 <b>방향만 같아져요.</b>`:"중간 기어가 없으면 기어비 2:1로 <b>반대 방향</b>이에요."}</p>`; },
       r:`아이들러는 떨어진 두 축 사이를 잇는 다리로도 써요.`,
       scene:S=>{
         const zm=ZID[S.zid], sc=S.idOn?Math.min(4.2,290/(12+zm+24)):4.8;
         if(!S.idOn){
           const x1=-60, x2=x1+(12+24)*sc/2, a1=r1(12,S.ang), a2=r2(12,24,S.ang);
           const g1=mkG("g1",x1,0,12,sc,a1,"acc"), g2=mkG("g2",x2,0,24,sc,a2,"sun");
           return {B:[mkAx("ax1",x1,0),mkAx("ax2",x2,0),g1,g2,mkPin("p1",x1,0,12*sc*.32,a1,32,"sun"),mkPin("p2",x2,0,24*sc*.35,a2,32,"acc")],
             L:[above(g1,"입력 12개 ↻"),under(g2,"출력 24개 ↺ 반대",{tone:"sun"})],V:[[-220,-120,0],[240,120,90]]};
         }
         const x1=-150, xm=x1+(12+zm)*sc/2, x2=xm+(zm+24)*sc/2;
         const a1=r1(12,S.ang), am=r2(12,zm,S.ang), a2=r3(12,zm,24,S.ang);
         const g1=mkG("g1",x1,0,12,sc,a1,"acc"), gm=mkG("gm",xm,0,zm,sc,am,"dark"), g2=mkG("g2",x2,0,24,sc,a2,"sun");
         return {B:[mkAx("ax1",x1,0),mkAx("axm",xm,0),mkAx("ax2",x2,0),g1,gm,g2,mkPin("p1",x1,0,12*sc*.32,a1,32,"sun"),mkPin("pm",xm,0,zm*sc*.32,am,32,"sun"),mkPin("p2",x2,0,24*sc*.35,a2,32,"acc")],
           L:[above(g1,"입력 12개 ↻"),under(gm,`아이들러 ${zm}개`,{tone:"mute"}),above(g2,"출력 24개 ↻ 같음",{tone:"ok"})],
           V:[[-220,-120,0],[240,120,90]]};
       }},
      {n:"자전거 기어",k:"직접 해보기",h:"언덕과 평지에 맞는 자전거 기어",
       b:`<p>체인은 앞뒤 기어를 같은 방향으로 돌려요. 잇수를 골라 페달 느낌을 보세요.</p>`,
       c:S=>{ const f=BF[S.bf], b=BR[S.br], turn=f/b;
         return ctl(picks("앞 기어 (페달)","bf",BF.map(v=>v+"개"),S.bf)+picks("뒤 기어 (바퀴)","br",BR.map(v=>v+"개"),S.br))+`<p>페달 1바퀴에 뒷바퀴 <b>${turn.toFixed(2)}바퀴</b>. ${turn<=1.2?"페달이 가벼워 <b>가파른 언덕</b>에 좋아요.":turn>=2.5?"멀리 가지만 힘이 많이 들어 <b>평지·내리막</b>용이에요.":"속도와 힘이 적당해 <b>동네 길</b>에 편해요."}</p>`; },
       r:`앞을 작게, 뒤를 크게 두면 감속이 커져 언덕에 유리해요.`,
       scene:S=>{
         const f=BF[S.bf], b=BR[S.br], sc=2.5, x1=-150, x2=110;
         const g1=mkG("bf",x1,0,f,sc,0,"acc"), g2=mkG("br",x2,0,b,sc,0,"sun");
         const wh=part("mechanism2Wheel","wh",235,0,{w:92,d:34,h:92,m:f/b>=2.5?"acc":"navy"});
         const rA=f*sc/2, rB=b*sc/2;
         return {B:[mkAx("ax1",x1,0),mkAx("ax2",x2,0),g1,g2,wh],
           W:[{p:[[x1,-rA,20],[x2,-rB,20]],tone:"solid"},{p:[[x1,rA,20],[x2,rB,20]],tone:"solid"},link(g2,wh)],
           L:[above(g1,`앞 ${f}개 (페달)`),under(g2,`뒤 ${b}개`,{tone:"sun"}),above(wh,`1페달 → ${(f/b).toFixed(2)}바퀴`,{tone:f/b<=1.2?"ok":"sun"})],
           V:[[-240,-120,0],[290,120,110]]};
       }},
      {n:"기어 맞추기",k:"직접 해보기",h:"컨베이어에 딱 맞는 잇수를 찾아 봐요",
       b:`<p>모터는 <b>1,200 rpm, 2 N·m</b>예요. 컨베이어에 <b>300 rpm, 8 N·m</b>가 필요해요. 주는 쪽이 12개일 때 받는 쪽 잇수를 고르세요.</p>`,
       c:S=>{ const z=QZ[S.qz], r=z/12, rpm=1200/r, trq=2*r;
         return ctl(picks("받는 쪽 잇수","qz",QZ.map(v=>v+"개"),S.qz))+`<p>기어비 ${f1(r)} → ${num(rpm)} rpm, ${f1(trq)} N·m. ${z===48?"<b>정답이에요!</b> 4배 감속으로 속도와 토크를 정확히 맞췄어요.":z<48?"아직 너무 빠르고 토크가 8 N·m보다 모자라요.":"토크는 넘치지만 300 rpm보다 너무 느려요."}</p>`; },
       scene:S=>{
         const z=QZ[S.qz], ok=z===48, sc=Math.min(3.8,190/(12+z)), x1=-130, x2=x1+(12+z)*sc/2;
         const mot=part("mechanism2Motor","mot",-280,0,{m:"navy",st:ok?"ok":"busy"});
         const g1=mkG("g1",x1,0,12,sc,r1(12,0),"acc"), g2=mkG("g2",x2,0,z,sc,r2(12,z,0),ok?"green":"sun");
         const bt=part("belt","bt",210,0,{w:180,d:58,h:34});
         return {B:[mot,mkAx("ax1",x1,0),mkAx("ax2",x2,0),g1,g2,bt],
           W:[link(mot,g1),{...link(g2,bt),flow:go2(ok?1.6:z<48?.8:3,ok?"green":"sun",2)}],
           L:[under(mot,"1,200 rpm"),above(g1,"12개",{tone:"mute"}),under(g2,`${z}개`,{tone:ok?"ok":"sun"}),above(bt,ok?"300 rpm · 딱 맞음!":`${num(1200/(z/12))} rpm`,{tone:ok?"ok":"bad"})],
           V:[[-330,-110,0],[310,110,90]]};
       }}
    ]
  };
})();

/* ═════════ 2. 기어를 여러 개 이으면 ═════════ */
const GEARTRAIN=(()=>{
  const mkG=(id,cx,cy,z,sc,rot,tone,z0=10,h=20)=>{ const dp=z*sc, th=Math.max(6,sc*2), od=dp+th; return {id,x:cx-od/2,y:cy-od/2,z:z0,w:od,d:od,h,axis:"z",p:gearP(z,Math.min(.24,th/od)),rot,tone}; };
  const mkPin=(id,cx,cy,r,rot,z0,tone)=>({id,x:cx+Math.cos(rot)*r-5,y:cy+Math.sin(rot)*r-5,z:z0,w:10,d:10,h:6,...CYL,tone});
  const mkAx=(id,cx,cy,h=68)=>({id,x:cx-8,y:cy-8,z:0,w:16,d:16,h,...CYL,tone:"dark"});
  const r1=(z,a)=>a-.33*2*Math.PI/z, r2=(z1,z2,a)=>-a*(z1/z2)+Math.PI-.83*2*Math.PI/z2;
  const CK1=[2,3,4], CK2=[2,3,4,5];
  return {
    id:"gear-train",title:"기어를 여러 개 이으면",sub:"한 쌍으로 모자란 큰 감속비를 여러 단으로 나눠 만들어요.",legend:SIM,
    key:"복합 기어열 다단 감속 시계 감속기 입력축 출력축",
    init:()=>({step:0,ang:0,r1:8,s1:3,s2:4,ck1:1,ck2:2,stg:2,lay:1,rA:3,rB:4}),
    enter:S=>{ S.ang=0; },
    acts:{spin:(S,dt)=>{ S.ang+=(dt||.016)*2; }},
    goals:[["한 단 감속의 크기 한계",0],["복합 기어열의 구조",1],["단마다 기어비 곱하기",2],["시계 12배와 축 방향",3],["로봇 바퀴 감속기 짜기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["목표 감속비",S.r1+"배",0],["큰 기어 잇수",12*S.r1+"개",S.r1>6?1:0]];
      if(s===1) return [["1단","3배",0],["2단","4배",0],["전체 기어비","12배",1]];
      if(s===2){ const t=S.s1*S.s2; return [["전체 기어비",`${S.s1}×${S.s2} = ${t}배`,1],["출력 속도",num(1200/t)+" rpm",0],["출력 토크",num(5*t)+" N·m",1]]; }
      if(s===3){ const t=CK1[S.ck1]*CK2[S.ck2]; return [["만든 배수",t+"배",t===12?1:0],["목표","12배",0]]; }
      if(s===4) return [["단 수",S.stg+"단",0],["출력축 방향",S.stg%2?"입력과 반대":"입력과 같음",1]];
      if(s===5) return [["전체 감속비","16배",0],["가장 큰 기어",["192개","48개","24개"][S.lay],1]];
      const t=S.rA*S.rB; return [["전체 기어비",t+"배",t>=18?1:0],["바퀴 속도",num(1800/t)+" rpm",0],["바퀴 토크",(0.5*t).toFixed(1)+" N·m",t>=18?1:0]];
    },
    steps:[
      {n:"한 단 한계",k:"직접 해보기",h:"한 쌍으로 큰 비를 만들면 너무 커져요",
       b:`<p>주는 쪽을 12개로 두고, 한 쌍만으로 감속비를 키워 봐요. 큰 기어가 얼마나 거대해질까요?</p>`,
       c:S=>ctl(range("한 단 감속비","r1",S.r1,2,12,1,S.r1+"배","2배","12배"))+`<p>받는 쪽 잇수가 <b>${12*S.r1}개</b>예요. ${S.r1<=5?"아직 한 쌍으로도 쓸 만한 크기예요.":S.r1<=7?"슬슬 한쪽 기어만 너무 커지기 시작해요.":"작은 기어에 비해 <b>너무 거대해서</b> 상자에 넣기 어려워요."}</p>`,
       r:`보통 평기어 한 쌍은 5~6배 안팎을 예시로 써요. 그보다 큰 감속이 필요하면 단을 나눠요.`,
       scene:S=>{
         const z2=12*S.r1, sc=Math.min(3.8,240/(12+z2)), x1=-150, x2=x1+(12+z2)*sc/2;
         const g1=mkG("g1",x1,0,12,sc,r1(12,0),"acc"), g2=mkG("g2",x2,0,z2,sc,r2(12,z2,0),S.r1>6?"bad":"sun");
         return {B:[mkAx("ax1",x1,0,42),mkAx("ax2",x2,0,42),g1,g2],
           L:[above(g1,"12개"),under(g2,`${z2}개 (${S.r1}배)`,{tone:S.r1>6?"bad":"sun"})],
           V:[[-210,-140,0],[240,140,80]]};
       }},
      {n:"복합 기어열",k:"개념",h:"같은 축에 두 기어를 묶어 단을 이어가요",auto:["spin",16],
       b:`<p>1단의 큰 기어와 2단의 작은 기어를 <b>같은 축</b>에 고정해 함께 돌리는 구조를 <b>복합 기어열</b>이라고 해요.</p><p>1단이 3배 줄인 속도를 2단이 다시 4배 줄여, 작은 기어들만으로 <b>12배</b>를 만들어요.</p>`,
       r:`이어달리기처럼 단마다 감속비를 넘겨줘요. 한 단으로 144개짜리를 쓰는 대신 36개·48개면 충분해요.`,
       scene:S=>{
         const sc=3.2, x1=-180, xm=x1+(12+36)*sc/2, x2=xm+(12+48)*sc/2;
         const a1=r1(12,S.ang), am=r2(12,36,S.ang), a2=r2(12,48,am+0.33*2*Math.PI/12);
         const g1=mkG("g1",x1,0,12,sc,a1,"acc",10,18), g2=mkG("g2",xm,0,36,sc,am,"sun",10,18);
         const g3=mkG("g3",xm,0,12,sc,am,"acc",36,18), g4=mkG("g4",x2,0,48,sc,a2,"green",36,18);
         return {B:[mkAx("ax1",x1,0,40),mkAx("axm",xm,0,66),mkAx("ax2",x2,0,66),g1,g2,g3,g4,mkPin("p1",x1,0,12*sc*.32,a1,28,"sun"),mkPin("p4",x2,0,48*sc*.35,a2,54,"sun")],
           L:[above(g1,"입력 12개"),under(g2,"중간축 (36+12개)",{tone:"sun"}),above(g4,"출력 48개 · 12배",{tone:"ok"})],
           V:[[-230,-110,0],[250,110,95]]};
       }},
      {n:"두 단 곱셈",k:"직접 해보기",h:"단마다 기어비를 곱해 봐요",auto:["spin",16],
       b:`<p>입력은 1,200 rpm, 5 N·m예요. 1단과 2단의 기어비를 바꿔 전체 기어비가 어떻게 계산되는지 보세요.</p>`,
       c:S=>{ const t=S.s1*S.s2; return ctl(range("1단 기어비","s1",S.s1,2,5,1,S.s1+"배","2배","5배")+range("2단 기어비","s2",S.s2,2,5,1,S.s2+"배","2배","5배")+GAP+playBtn("spin","돌려 보기",16))+`<p>${S.s1} + ${S.s2}가 아니라 <b>${S.s1} × ${S.s2} = ${t}배</b>예요. 출력은 <b>${num(1200/t)} rpm</b>, 토크 <b>${num(5*t)} N·m</b>예요.</p>`; },
       scene:S=>{
         const z2=12*S.s1, z4=12*S.s2, sc=Math.min(2.8,240/(24+z2+z4));
         const x1=-170, xm=x1+(12+z2)*sc/2, x2=xm+(12+z4)*sc/2;
         const a1=r1(12,S.ang), am=r2(12,z2,S.ang), a2=r2(12,z4,am+0.33*2*Math.PI/12);
         const g1=mkG("g1",x1,0,12,sc,a1,"acc",10,18), g2=mkG("g2",xm,0,z2,sc,am,"sun",10,18);
         const g3=mkG("g3",xm,0,12,sc,am,"acc",34,18), g4=mkG("g4",x2,0,z4,sc,a2,"green",34,18);
         return {B:[mkAx("ax1",x1,0,40),mkAx("axm",xm,0,64),mkAx("ax2",x2,0,64),g1,g2,g3,g4,mkPin("p1",x1,0,12*sc*.32,a1,28,"sun"),mkPin("p4",x2,0,z4*sc*.35,a2,52,"sun")],
           L:[under(g1,`1단 ${S.s1}배`),above(g4,`전체 ${S.s1*S.s2}배 · ${num(1200/(S.s1*S.s2))} rpm`,{tone:"ok"})],
           V:[[-220,-120,0],[260,120,95]]};
       }},
      {n:"시계 12배",k:"직접 해보기",h:"분침과 시침 사이 12배를 짜 봐요",
       b:`<p>분침이 12바퀴 돌 때 시침은 1바퀴 돌아요. 두 단으로 정확히 <b>12배</b>를 짜 보세요.</p>`,
       c:S=>{ const a=CK1[S.ck1], b=CK2[S.ck2], t=a*b;
         return ctl(picks("1단 (분침쪽)","ck1",CK1.map(v=>`${v}배`),S.ck1)+picks("2단 (시침쪽)","ck2",CK2.map(v=>`${v}배`),S.ck2))+`<p>${a} × ${b} = <b>${t}배</b>. ${t===12?"<b>정확히 12배예요!</b> 시침이 제 시각을 가리켜요.":t<12?"시침이 너무 빨라요. 배수를 키워 보세요.":"시침이 너무 느려요. 배수를 줄여 보세요."}</p>`; },
       r:`아날로그 시계도 3×4 두 단 기어로 12:1을 작게 만들어요.`,
       scene:S=>{
         const a=CK1[S.ck1], b=CK2[S.ck2], t=a*b, ok=t===12;
         const sc=2.6, x1=-190, xm=x1+(12+12*a)*sc/2, x2=xm+(12+12*b)*sc/2;
         const g1=mkG("g1",x1,0,12,sc,0,"acc",10,16), g2=mkG("g2",xm,0,12*a,sc,0,"sun",10,16);
         const g3=mkG("g3",xm,0,12,sc,0,"acc",32,16), g4=mkG("g4",x2,0,12*b,sc,0,ok?"green":"bad",32,16);
         const ck=part("clock","ck",230,0,{w:92,d:92,h:104,t:ok?1/12:Math.min(.95,1/t),st:ok?"ok":"bad"});
         return {B:[mkAx("ax1",x1,0,34),mkAx("axm",xm,0,58),mkAx("ax2",x2,0,58),g1,g2,g3,g4,ck],
           W:[link(g4,ck)],
           L:[above(g1,"분침축"),under(g4,`${a}×${b} = ${t}배`,{tone:ok?"ok":"bad"}),above(ck,ok?"정확한 시계!":"시각이 어긋나요",{tone:ok?"ok":"bad"})],
           V:[[-230,-110,0],[290,110,120]]};
       }},
      {n:"축의 방향",k:"직접 해보기",h:"단 수에 따라 출력축 방향이 바뀌어요",auto:["spin",16],
       b:`<p>기어 쌍이 한 번 맞물릴 때마다 회전 방향이 뒤집혀요. 단 수를 바꿔 입력축과 출력축 방향을 비교해 봐요.</p>`,
       c:S=>ctl(pickN("감속 단 수","stg",[1,2,3],S.stg,"단")+GAP+playBtn("spin","돌려 보기",16))+`<p>${S.stg}단은 맞물림이 ${S.stg}번이라 출력축이 입력축과 <b>${S.stg%2?"반대 방향":"같은 방향"}</b>으로 돌아요.</p>`,
       r:`입출력 방향을 맞추고 싶을 때는 짝수 단으로 짜거나, 홀수 단에 아이들러를 하나 더해요.`,
       scene:S=>{
         const sc=3.2, B=[], L=[];
         let cx=-210, ang=S.ang, sign=1;
         const x0=cx;
         for(let i=0;i<S.stg;i++){
           const z1=12, z2=24, z0=10+i*22;
           const nx=cx+(z1+z2)*sc/2;
           const a1=sign>0?r1(z1,ang):r1(z1,-ang);
           const a2=sign>0?r2(z1,z2,ang):r2(z1,z2,-ang);
           const g1=mkG("ga"+i,cx,0,z1,sc,a1,"acc",z0,16), g2=mkG("gb"+i,nx,0,z2,sc,a2,i===S.stg-1?"green":"sun",z0,16);
           if(i===0) B.push(mkAx("ax0",cx,0,z0+24));
           B.push(mkAx("ax"+(i+1),nx,0,z0+44),g1,g2);
           if(i===0){ B.push(mkPin("pi",cx,0,z1*sc*.32,a1,z0+16,"sun")); L.push(above(g1,"입력 ↻")); }
           if(i===S.stg-1){ B.push(mkPin("po",nx,0,z2*sc*.35,a2,z0+16,"sun")); L.push(under(g2,`출력 ${S.stg%2?"↺ 반대":"↻ 같음"}`,{tone:S.stg%2?"sun":"ok"})); }
           cx=nx; ang/=2; sign*=-1;
         }
         return {B,L,V:[[x0-50,-90,0],[240,90,110]]};
       }},
      {n:"공간 비교",k:"직접 해보기",h:"같은 16배인데 크기가 이렇게 달라요",
       b:`<p>똑같은 <b>16배 감속</b>을 1단, 2단, 4단으로 짰어요. 부품 수와 차지하는 공간을 견줘 보세요.</p>`,
       c:S=>ctl(picks("감속 구성","lay",["1단 (16배)","2단 (4×4)","4단 (2×2×2×2)"],S.lay))+`<p>${["큰 기어 잇수가 <b>192개</b>나 돼서 지나치게 거대해요.","기어 4개, 최대 48개로 <b>크기와 부품 수의 균형</b>이 가장 좋아요.","기어는 작지만 <b>기어 8개와 축 5개</b>가 필요해 길어지고 손실도 늘어요."][S.lay]}</p>`,
       r:`그래서 실제 감속기는 필요한 배수에 맞춰 2~3단 정도로 나누는 경우가 많아요.`,
       scene:S=>{
         const pad=part("pad","pd",0,0,{w:420,d:210,h:8});
         if(S.lay===0){
           const g1=mkG("g1",-155,0,12,1.1,0,"acc",8,18), g2=mkG("g2",12,0,64,2.8,0,"bad",8,18);
           return {B:[pad,g1,g2],L:[above(g1,"12개"),under(g2,"192개 (너무 거대함)",{tone:"bad"})],V:[[-230,-130,0],[230,130,90]]};
         }
         if(S.lay===1){
           const sc=2.4, x1=-110, xm=x1+(12+48)*sc/2, x2=xm+(12+48)*sc/2;
           const g1=mkG("g1",x1,0,12,sc,0,"acc",8,16), g2=mkG("g2",xm,0,48,sc,0,"sun",8,16);
           const g3=mkG("g3",xm,0,12,sc,0,"acc",28,16), g4=mkG("g4",x2,0,48,sc,0,"green",28,16);
           return {B:[pad,g1,g2,g3,g4],L:[above(g1,"기어 4개"),under(g4,"최대 48개 · 알맞은 크기",{tone:"ok"})],V:[[-230,-130,0],[230,130,90]]};
         }
         const sc=2.6, B=[pad];
         for(let i=0;i<4;i++){
           const x=-165+i*78, nx=x+78, z0=8+(i%2)*20;
           B.push(mkG("a"+i,x,0,12,sc,0,"acc",z0,14),mkG("b"+i,nx,0,24,sc,0,"sun",z0,14));
         }
         return {B,L:[{id:"l4",x:0,y:-100,z:30,dy:-28,text:"기어 8개 · 축 5개 (길고 복잡)",tone:"sun"}],V:[[-230,-130,0],[230,130,90]]};
       }},
      {n:"로봇 바퀴",k:"직접 해보기",h:"모터와 바퀴 사이 감속기를 짜 봐요",
       b:`<p>모터가 <b>1,800 rpm, 0.5 N·m</b>예요. 로봇 바퀴가 <b>100 rpm 이하, 토크 9 N·m 이상</b>(18배 이상)이 되게 2단 감속기를 맞춰 보세요.</p>`,
       c:S=>{ const t=S.rA*S.rB, ok=t>=18; return ctl(range("1단 기어비","rA",S.rA,2,6,1,S.rA+"배","2배","6배")+range("2단 기어비","rB",S.rB,2,6,1,S.rB+"배","2배","6배"))+`<p>전체 <b>${t}배</b> → 바퀴 <b>${num(1800/t)} rpm</b>, 토크 <b>${(0.5*t).toFixed(1)} N·m</b>. ${ok?"<b>목표 달성!</b> 로봇이 힘차게 굴러가요.":"아직 18배에 모자라요. 단별 비를 더 올려 보세요."}</p>`; },
       scene:S=>{
         const t=S.rA*S.rB, ok=t>=18, sc=2.1, x1=-110, xm=x1+(12+12*S.rA)*sc/2, x2=xm+(12+12*S.rB)*sc/2;
         const mot=part("mechanism2Motor","mot",-260,0,{m:"navy",st:ok?"ok":"busy"});
         const g1=mkG("g1",x1,0,12,sc,0,"acc",10,16), g2=mkG("g2",xm,0,12*S.rA,sc,0,"sun",10,16);
         const g3=mkG("g3",xm,0,12,sc,0,"acc",30,16), g4=mkG("g4",x2,0,12*S.rB,sc,0,ok?"green":"bad",30,16);
         const wh=part("mechanism2Wheel","wh",245,0,{m:ok?"green":"navy",st:ok?"ok":"bad"});
         return {B:[mot,g1,g2,g3,g4,wh],W:[link(mot,g1),link(g4,wh)],
           L:[under(mot,"1,800 rpm"),above(g2,`${S.rA}×${S.rB} = ${t}배`,{tone:ok?"ok":"sun"}),above(wh,ok?`${(0.5*t).toFixed(1)} N·m · 통과!`:"토크 부족",{tone:ok?"ok":"bad"})],
           V:[[-320,-120,0],[300,120,110]]};
       }}
    ]
  };
})();

/* ═════════ 3. 기어 크기 정하기 ═════════ */
const GEARSIZE=(()=>{
  const mkG=(id,cx,cy,z,sc,rot,tone,z0=10,h=22,depthMul=2.1)=>{ const dp=z*sc, th=Math.max(6,sc*depthMul), od=dp+th; return {id,x:cx-od/2,y:cy-od/2,z:z0,w:od,d:od,h,axis:"z",p:gearP(z,Math.min(.28,th/od)),rot,tone}; };
  const mkAx=(id,cx,cy,h=44)=>({id,x:cx-7,y:cy-7,z:0,w:14,d:14,h,...CYL,tone:"dark"});
  const ringW=(cx,cy,r,z=33)=>Array.from({length:33},(_,i)=>{ const a=i/32*2*Math.PI; return [cx+Math.cos(a)*r,cy+Math.sin(a)*r,z]; });
  const r1=(z,a)=>a-.33*2*Math.PI/z, r2=(z1,z2,a)=>-a*(z1/z2)+Math.PI-.83*2*Math.PI/z2;
  const MS=[1,2,3,4], M1=[2,3], M2=[1,2,3,4];
  return {
    id:"gear-size",title:"기어 크기 정하기",sub:"모듈과 잇수로 기어의 지름과 두 축 사이 거리를 계산해요.",legend:SIM,
    key:"모듈 피치원 중심 거리 언더컷 최소 잇수 압력각",
    init:()=>({step:0,ang:0,m0:1,m:2,z:20,mc:2,z1:16,z2:24,m1:0,m2:1,uz:12,cz1:16,cz2:32}),
    enter:S=>{ S.ang=0; },
    acts:{spin:(S,dt)=>{ S.ang+=(dt||.016)*1.4; }},
    goals:[["모듈이 정하는 이 크기",0],["피치원 지름 계산하기",1],["두 기어 중심 거리 구하기",2],["모듈 일치와 최소 잇수",3],["정해진 간격에 기어 맞추기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const m=MS[S.m0]; return [["모듈 m",m+" mm",1],["피치원 지름",m*16+" mm",0],["이 높이 (예시)",(2.25*m).toFixed(1)+" mm",1]]; }
      if(s===1) return [["피치원 지름",S.m*S.z+" mm",1],["바깥 지름 (예시)",S.m*(S.z+2)+" mm",0]];
      if(s===2) return [["모듈",S.mc+" mm",0],["중심 거리",((S.z1+S.z2)*S.mc/2).toFixed(0)+" mm",1]];
      if(s===3){ const ok=M1[S.m1]===M2[S.m2]; return [["왼쪽 / 오른쪽",`m=${M1[S.m1]} / m=${M2[S.m2]}`,0],["맞물림",ok?"가능":"불가능",1]]; }
      if(s===4) return [["잇수",S.uz+"개",0],["뿌리 상태",S.uz>=17?"튼튼함":S.uz>=14?"약간 파임":"심하게 파임",1]];
      if(s===5) return [["표준 압력각 (예시)","20°",1],["축을 미는 힘 비율","약 36%",0]];
      const a=S.cz1+S.cz2, r=S.cz2/S.cz1; return [["축 사이 거리",`${a} mm (목표 60)`,a===60?1:0],["기어비",`${r.toFixed(2)} (목표 2.0)`,Math.abs(r-2)<1e-6?1:0]];
    },
    steps:[
      {n:"모듈 m",k:"직접 해보기",h:"모듈이 이 한 개의 크기를 정해요",
       b:`<p>레고 한 칸처럼 이 한 개의 기준 크기가 <b>모듈(m)</b>이에요. 잇수 16개로 모듈을 바꿔 보세요.</p>`,
       c:S=>{ const m=MS[S.m0]; return ctl(picks("모듈 m (표준 예시)","m0",MS.map(v=>v+" mm"),S.m0))+`<p>피치원 지름 <b>${m*16} mm</b>, 이 높이 약 <b>${(2.25*m).toFixed(1)} mm</b>. 큰 힘일수록 모듈을 키워요.</p>`; },
       r:`실제 규격엔 1, 1.5, 2, 3 mm 같은 표준 모듈이 있어요(예시).`,
       scene:S=>{
         const m=MS[S.m0], sc=m*2.7;
         const g=mkG("g0",-60,0,16,sc,0,"acc"), ref=part("bar","rb",200,0,{w:42,d:42,h:m*36,m:"sun"});
         return {B:[mkAx("ax0",-60,0,42),g,ref],
           L:[above(g,`m = ${m} mm · 지름 ${m*16} mm`,{tone:"acc"}),under(ref,`이 높이 ≈ ${(2.25*m).toFixed(1)} mm`,{tone:"sun"})],
           V:[[-210,-130,0],[250,130,170]]};
       }},
      {n:"피치원",k:"직접 해보기",h:"피치원 지름 = 모듈 × 잇수",
       b:`<p>두 기어가 실제로 굴러가며 맞닿는 가상의 원을 <b>피치원</b>이라고 해요. 지름은 <b>모듈 × 잇수</b>로 바로 구해요.</p>`,
       c:S=>ctl(range("모듈 m","m",S.m,1,5,1,S.m+" mm","1 mm","5 mm")+range("잇수 Z","z",S.z,12,36,2,S.z+"개","12개","36개"))+`<p>피치원 지름 d = ${S.m} × ${S.z} = <b>${S.m*S.z} mm</b>. 이 끝까지 잰 바깥 지름은 약 <b>${S.m*(S.z+2)} mm</b>(표준 예시)예요.</p>`,
       scene:S=>{
         const d=S.m*S.z, sc=Math.min(5.2,210/S.z)*(.55+S.m*.09), g=mkG("gp",0,0,S.z,sc,0,"acc");
         const pr=S.z*sc/2;
         return {B:[mkAx("ax",0,0,44),g],
           W:[{p:ringW(0,0,pr,33),tone:"sun",over:1}],
           L:[above(g,`피치원 d = ${d} mm`,{tone:"sun"}),under(g,`모듈 ${S.m} × ${S.z}개`,{tone:"mute"})],
           V:[[-180,-140,0],[180,140,90]]};
       }},
      {n:"중심 거리",k:"직접 해보기",h:"두 축 사이 거리 = (Z₁ + Z₂) × m ÷ 2",auto:["spin",16],
       b:`<p>두 기어가 맞물리려면 두 피치원이 닿아야 해요. 두 축 사이 <b>중심 거리</b>는 두 반지름의 합이에요.</p>`,
       c:S=>{ const a=(S.z1+S.z2)*S.mc/2; return ctl(pickN("모듈 m","mc",[1,2,3,4],S.mc," mm")+range("Z₁ 잇수","z1",S.z1,12,28,2,S.z1+"개","12개","28개")+range("Z₂ 잇수","z2",S.z2,16,40,2,S.z2+"개","16개","40개"))+`<p>(${S.z1} + ${S.z2}) × ${S.mc} ÷ 2 = <b>${a} mm</b>. 축 구멍을 이 간격으로 뚫어요.</p>`; },
       scene:S=>{
         const a=(S.z1+S.z2)*S.mc/2, sc=Math.min(4.6,250/(S.z1+S.z2)), dist=(S.z1+S.z2)*sc/2;
         const x1=-dist/2, x2=dist/2, a1=r1(S.z1,S.ang), a2=r2(S.z1,S.z2,S.ang);
         const g1=mkG("g1",x1,0,S.z1,sc,a1,"acc"), g2=mkG("g2",x2,0,S.z2,sc,a2,"sun");
         return {B:[mkAx("ax1",x1,0,46),mkAx("ax2",x2,0,46),g1,g2],
           W:[{p:ringW(x1,0,S.z1*sc/2,33),tone:"mute",over:1},{p:ringW(x2,0,S.z2*sc/2,33),tone:"mute",over:1},{p:[[x1,0,50],[x2,0,50]],tone:"sun",arrow:1,over:1}],
           L:[{id:"cd",x:0,y:0,z:52,dy:-26,text:`중심 거리 ${a} mm`,tone:"sun"},under(g1,`Z₁=${S.z1}`,{tone:"mute"}),under(g2,`Z₂=${S.z2}`,{tone:"mute"})],
           V:[[-210,-130,0],[210,130,100]]};
       }},
      {n:"모듈 일치",k:"직접 해보기",h:"모듈이 다르면 맞물리지 않아요",
       b:`<p>이 한 개의 간격은 모듈에 비례해요. 두 기어의 모듈을 다르게 두면 어떻게 될까요?</p>`,
       c:S=>{ const a=M1[S.m1], b=M2[S.m2], ok=a===b; return ctl(picks("왼쪽 기어 모듈","m1",M1.map(v=>v+" mm"),S.m1)+GAP+picks("오른쪽 기어 모듈","m2",M2.map(v=>v+" mm"),S.m2))+`<p>${ok?`둘 다 모듈 <b>${a} mm</b>라 이 간격(약 ${(a*Math.PI).toFixed(1)} mm)이 같아 부드럽게 맞물려요.`:`왼쪽 간격 ${(a*Math.PI).toFixed(1)} mm, 오른쪽 ${(b*Math.PI).toFixed(1)} mm로 <b>서로 달라 끼고 부딪혀요.</b>`}</p>`; },
       scene:S=>{
         const a=M1[S.m1], b=M2[S.m2], ok=a===b, s1=a*2.3, s2=b*2.3;
         const x1=-16*s1/2-6, x2=16*s2/2+(ok?-6:8);
         const g1=mkG("g1",x1,0,16,s1,r1(16,0),"acc"), g2=mkG("g2",x2,0,16,s2,r2(16,16,0),ok?"green":"bad");
         return {B:[mkAx("ax1",x1,0,42),mkAx("ax2",x2,0,42),g1,g2],
           L:[above(g1,`m = ${a} mm`),under(g2,`m = ${b} mm`,{tone:ok?"ok":"bad"}),{id:"st",x:10,y:-145,z:42,dy:-30,text:ok?"이 간격 일치!":"맞물리지 않아요",tone:ok?"ok":"bad"}],
           V:[[-210,-160,0],[210,120,90]]};
       }},
      {n:"최소 잇수",k:"직접 해보기",h:"이가 너무 적으면 뿌리가 파여요",
       b:`<p>기어를 아주 작게 만들려고 잇수를 줄이면, 깎을 때 이 뿌리가 잘록하게 파이는 <b>언더컷</b>이 생겨요.</p>`,
       c:S=>ctl(range("잇수 Z","uz",S.uz,8,24,1,S.uz+"개","8개","24개"))+`<p>${S.uz>=17?"<b>17개 이상</b>(20° 표준 예시)이라 뿌리가 두툼하고 튼튼해요.":S.uz>=14?"17개보다 적어 뿌리가 약간 얇아지기 시작해요.":"뿌리가 심하게 파여 힘을 받으면 <b>부러지기 쉬워요.</b>"}</p>`,
       r:`표준 20° 압력각 예시에서 언더컷이 안 생기는 최소 잇수는 17개예요. 꼭 줄여야 할 때는 이 모양을 살짝 키우는 전위를 써요.`,
       scene:S=>{
         const sc=180/S.uz, dm=S.uz<14?3.2:S.uz<17?2.5:2.0;
         const g=mkG("gu",-65,0,S.uz,sc,0,S.uz>=17?"green":S.uz>=14?"sun":"bad",10,24,dm);
         const str=Math.min(100,Math.round(35+(S.uz-8)/16*65));
         const bar=part("bar","sb",175,0,{w:54,d:54,h:str*1.5,m:S.uz>=17?"green":S.uz>=14?"sun":"bad"});
         return {B:[mkAx("ax",-65,0,46),g,bar],
           L:[under(g,`잇수 ${S.uz}개`,{tone:S.uz>=17?"ok":"bad"}),above(bar,S.uz>=17?"뿌리 튼튼":"뿌리 파임 주의",{tone:S.uz>=17?"ok":S.uz>=14?"sun":"bad"})],
           V:[[-200,-130,0],[240,130,175]]};
       }},
      {n:"압력각",k:"개념",h:"이가 서로 미는 기울기, 압력각",legend:"표준 값은 설명을 위한 예시예요.",
       b:`<p>기어 이가 맞닿아 밀 때 힘은 회전 방향에서 <b>압력각</b>만큼 비스듬히 작용해요. 표준 값으로 <b>20°</b>(예시)를 가장 많이 써요.</p><p>회전시키는 힘(접선력)과 함께 두 축을 밀어내는 힘도 약 36%(tan 20°) 생겨 베어링이 버텨 줘요.</p>`,
       r:`옛 규격 14.5°(예시)는 조용하지만 이 뿌리가 얇고, 25°(예시)는 튼튼하지만 축을 미는 힘이 커져요. 20°가 균형이 좋아요.`,
       scene:S=>{
         const sc=4.6, x1=-88, x2=88, g1=mkG("g1",x1,0,18,sc,r1(18,0),"acc"), g2=mkG("g2",x2,0,20,sc,r2(18,20,0),"sun");
         return {B:[mkAx("ax1",x1,0,42),mkAx("ax2",x2,0,42),g1,g2],
           W:[{p:[[0,0,34],[0,95,34]],tone:"acc",arrow:1,over:1},{p:[[0,0,34],[36,95,34]],tone:"sun",arrow:1,over:1},{p:[[0,0,34],[65,0,34]],tone:"bad",arrow:1,over:1}],
           L:[above(g1,"주는 기어"),under(g2,"받는 기어",{tone:"sun"}),{id:"f1",x:20,y:105,z:34,dy:18,text:"압력각 20° (예시)",tone:"sun"},{id:"f2",x:95,y:-35,z:34,dy:-22,text:"축을 미는 힘",tone:"bad"}],
           V:[[-200,-120,0],[210,140,90]]};
       }},
      {n:"간격 맞추기",k:"직접 해보기",h:"축 거리 60 mm에 2배 감속을 넣어 봐요",
       b:`<p>상자의 두 축 사이 거리가 <b>60 mm</b>, 모듈이 <b>2 mm</b>예요. 거리가 딱 맞으면서 기어비 <b>2배</b>가 되는 잇수를 찾으세요.</p>`,
       c:S=>{ const a=S.cz1+S.cz2, r=S.cz2/S.cz1, ok=a===60&&Math.abs(r-2)<1e-6;
         return ctl(range("Z₁ 잇수","cz1",S.cz1,12,28,2,S.cz1+"개","12개","28개")+range("Z₂ 잇수","cz2",S.cz2,20,48,2,S.cz2+"개","20개","48개"))+`<p>거리 (${S.cz1}+${S.cz2})×2÷2 = <b>${a} mm</b>, 기어비 <b>${r.toFixed(2)}</b>. ${ok?"<b>완벽해요!</b> Z₁=20, Z₂=40이면 거리 60 mm와 2배를 모두 맞춰요.":a<60?"기어가 작아 서로 닿지 않아요.":a>60?"기어가 너무 커서 서로 겹쳐 버려요.":"거리는 60 mm지만 기어비가 2배가 아니에요."}</p>`; },
       scene:S=>{
         const a=S.cz1+S.cz2, r=S.cz2/S.cz1, ok=a===60&&Math.abs(r-2)<1e-6, sc=3.4;
         const x1=-102, x2=102; // 고정 축 간격 60 * 3.4 = 204
         const pad=part("pad","case",0,0,{w:380,d:210,h:8});
         const g1=mkG("g1",x1,0,S.cz1,sc,r1(S.cz1,0),"acc",8,20), g2=mkG("g2",x2,0,S.cz2,sc,r2(S.cz1,S.cz2,0),ok?"green":a!==60?"bad":"sun",8,20);
         return {B:[pad,mkAx("ax1",x1,0,42),mkAx("ax2",x2,0,42),g1,g2],
           L:[above(g1,`Z₁=${S.cz1}`),above(g2,`Z₂=${S.cz2}`,{tone:ok?"ok":"sun"}),{id:"res",x:0,y:105,z:10,dy:26,text:ok?"60 mm · 2배 딱 맞음!":a<60?`${a} mm (틈이 남음)`:a>60?`${a} mm (겹쳐서 충돌!)`:`거리 OK · 기어비 ${r.toFixed(2)}`,tone:ok?"ok":a!==60?"bad":"sun"}],
           V:[[-220,-130,0],[220,130,90]]};
       }}
    ]
  };
})();

/* ═════════ 4. 기어 종류 고르기 ═════════ */
const GEARKIND=(()=>{
  const mkG=(id,cx,cy,z,sc,rot,tone,z0=10,h=22,ax="z")=>{ const dp=z*sc, th=Math.max(6,sc*2), od=dp+th, dep=Math.min(.24,th/od);
    if(ax==="y") return {id,x:cx-od/2,y:cy-h/2,z:z0-od/2,w:od,d:h,h:od,axis:"y",p:gearP(z,dep),rot,tone};
    if(ax==="x") return {id,x:cx-h/2,y:cy-od/2,z:z0-od/2,w:h,d:od,h:od,axis:"x",p:gearP(z,dep),rot,tone};
    return {id,x:cx-od/2,y:cy-od/2,z:z0,w:od,d:od,h,axis:"z",p:gearP(z,dep),rot,tone}; };
  const mkAx=(id,cx,cy,h=44)=>({id,x:cx-7,y:cy-7,z:0,w:14,d:14,h,...CYL,tone:"dark"});
  const r1=(z,a)=>a-.33*2*Math.PI/z, r2=(z1,z2,a)=>-a*(z1/z2)+Math.PI-.83*2*Math.PI/z2;
  const BV=[["90° · 1:1 (마이터)",16,16],["90° · 2:1 감속",12,24],["90° · 3:1 감속",10,30]];
  const RM=[2,3,4], RZ=[12,16,20], WS=[1,2];
  const SITS=[
    ["자동차 핸들로 바퀴를 좌우로 밀기",4,"회전을 직선 움직임으로 바꾸는 <b>랙과 피니언</b>이 딱 맞아요."],
    ["고속으로 조용히 돌아야 하는 변속기",1,"이가 서서히 맞물려 소음이 적은 <b>헬리컬 기어</b>가 어울려요."],
    ["축을 90° 꺾어 드릴 끝을 돌리기",2,"직각으로 만난 두 축을 잇는 <b>베벨 기어</b>를 써요."],
    ["작은 공간에서 40배 감속하고 안 풀리게",3,"한 단에 큰 감속과 잠금 효과가 있는 <b>웜 기어</b>가 맞아요."]
  ];
  const GNAMES=["평기어","헬리컬 기어","베벨 기어","웜 기어","랙과 피니언"];
  // 톱니가 달린 직선 랙 윤곽(prism axis:"y")
  const rackPts=(x0,len,n,zBase,th)=>{
    const pt=[[x0,zBase]], dx=len/n;
    for(let i=0;i<n;i++){ const x=x0+i*dx; pt.push([x,zBase+18],[x+dx*.2,zBase+18],[x+dx*.32,zBase+18+th],[x+dx*.68,zBase+18+th],[x+dx*.8,zBase+18]); }
    pt.push([x0+len,zBase+18],[x0+len,zBase]); return pt;
  };
  return {
    id:"gear-kinds",title:"기어 종류 고르기",sub:"축의 방향과 힘의 크기에 따라 알맞은 기어를 골라요.",legend:EX,
    key:"평기어 헬리컬 기어 베벨 기어 웜 기어 랙 피니언 내접 기어 유성 기어",
    init:()=>({step:0,ang:0,gk:0,bv:1,ws:0,wz:30,rm:0,rz:1,rt:1,sit:0,pick:0}),
    enter:S=>{ S.ang=0; },
    acts:{spin:(S,dt)=>{ S.ang+=(dt||.016)*1.6; }},
    goals:[["평기어와 헬리컬 비교",0],["축을 꺾는 베벨 기어",1],["큰 감속의 웜 기어",2],["직선으로 바꾸는 랙·피니언",3],["내접·유성 기어와 고르기",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["종류",S.gk?"헬리컬 기어":"평기어",0],["축방향 힘",S.gk?"생김":"없음",1],["소음",S.gk?"조용함":"다소 큼",1]];
      if(s===1){ const [t,a,b]=BV[S.bv]; return [["축 각도","90°",0],["기어비",`${b/a} : 1`,1]]; }
      if(s===2){ const w=WS[S.ws]; return [["웜 줄 수",w+"줄",0],["웜 휠 잇수",S.wz+"개",0],["감속비",`${S.wz/w} : 1`,1]]; }
      if(s===3){ const d=Math.PI*RM[S.rm]*RZ[S.rz]*S.rt; return [["피치원 둘레",`${(Math.PI*RM[S.rm]*RZ[S.rz]).toFixed(1)} mm`,0],["랙 이동 거리",`${d.toFixed(1)} mm`,1]]; }
      if(s===4) return [["맞물림","안쪽(내접)",0],["회전 방향","서로 같음",1]];
      if(s===5) return [["힘 분배","유성 기어 3개",1],["축 배치","일직선",0]];
      const ok=S.pick===SITS[S.sit][1]; return [["고른 기어",GNAMES[S.pick],0],["판정",ok?"딱 맞아요":"다시 골라 봐요",1]];
    },
    steps:[
      {n:"평·헬리컬",k:"직접 해보기",h:"곧은 이와 비스듬한 이의 차이",auto:["spin",16],
       b:`<p>축이 나란한 두 기어에는 이가 곧은 <b>평기어</b>와 비스듬한 <b>헬리컬 기어</b>가 있어요. 둘을 바꿔 특징을 비교해 봐요.</p>`,
       c:S=>ctl(picks("기어 모양","gk",["평기어 (곧은 이)","헬리컬 기어 (비스듬한 이)"],S.gk))+`<p>${S.gk?"이가 서서히 맞물려 <b>조용하고 부드러워요.</b> 대신 비스듬한 각도 때문에 축을 옆으로 미는 <b>축방향 힘</b>이 생겨요.":"구조가 간단하고 축을 옆으로 미는 힘이 없어요. 대신 이 전체가 한 번에 닿아 고속에서는 소음이 커요."}</p>`,
       r:`자동차 변속기의 전진 기어는 조용한 헬리컬 기어를, 후진 기어는 간단한 평기어를 쓰는 경우가 많아요.`,
       scene:S=>{
         const sc=4.4, x1=-76, x2=76, a1=r1(16,S.ang), a2=r2(16,18,S.ang);
         if(!S.gk){
           const g1=mkG("g1",x1,0,16,sc,a1,"acc",10,28), g2=mkG("g2",x2,0,18,sc,a2,"sun",10,28);
           return {B:[mkAx("ax1",x1,0,50),mkAx("ax2",x2,0,50),g1,g2],
             L:[above(g1,"곧은 이 · 축힘 없음"),under(g2,"고속에서 소음 큼",{tone:"sun"})],V:[[-190,-110,0],[190,110,100]]};
         }
         const B=[mkAx("ax1",x1,0,54),mkAx("ax2",x2,0,54)];
         for(let i=0;i<4;i++){
           const off=i*.09;
           B.push(mkG("h1"+i,x1,0,16,sc,a1+off,"acc",10+i*7,7),mkG("h2"+i,x2,0,18,sc,a2-off,"sun",10+i*7,7));
         }
         return {B,W:[{p:[[x2,0,52],[x2,0,96]],tone:"bad",arrow:1,over:1}],
           L:[under(B[2],"비스듬한 이 · 조용함",{tone:"ok"}),{id:"axf",x:x2,y:0,z:98,dy:-18,text:"축방향 힘 발생",tone:"bad"}],
           V:[[-190,-110,0],[190,110,120]]};
       }},
      {n:"베벨 기어",k:"직접 해보기",h:"원뿔 모양 베벨 기어로 축을 꺾어요",auto:["spin",16],
       b:`<p>두 축이 직각으로 만날 때는 원뿔 표면에 이를 깎은 <b>베벨 기어</b>를 써요. 감속비를 바꿔 보며 움직임을 확인해요.</p>`,
       c:S=>{ const [nm,z1,z2]=BV[S.bv]; return ctl(picks("베벨 기어 구성","bv",BV.map(v=>v[0]),S.bv))+`<p>입력축(가로)의 회전이 <b>90° 꺾여</b> 세로축으로 전해져요. 잇수 ${z1}개→${z2}개로 기어비는 <b>${z2/z1}:1</b>이에요.</p>`; },
       r:`수동 핸드 드릴, 자동차 뒤차축의 차동 기어처럼 회전 방향을 90° 틀어야 하는 곳에 널리 써요.`,
       scene:S=>{
         const [,z1,z2]=BV[S.bv], sc=3.5, rA=z1*sc/2, rB=z2*sc/2;
         const a1=S.ang, a2=-S.ang*(z1/z2);
         const g1a=mkG("b1a",-rB-14,0,z1,sc,a1,"acc",64,14,"x"), g1b=mkG("b1b",-rB-4,0,z1,sc*.8,a1,"acc",64,12,"x");
         const g2a=mkG("b2a",0,0,z2,sc,a2,"sun",12,14,"z"), g2b=mkG("b2b",0,0,z2,sc*.8,a2,"sun",26,12,"z");
         const axV=mkAx("axv",0,0,58), axH={id:"axh",x:-rB-84,y:-7,z:57,w:70,d:14,h:14,tone:"dark"};
         return {B:[axH,axV,g2a,g2b,g1a,g1b],
           W:[{p:[[-rB-84,0,64],[-rB-12,0,64]],tone:"acc",over:1},{p:[[0,0,58],[0,0,104]],tone:"sun",arrow:1,over:1}],
           L:[{id:"in",x:-rB-55,y:0,z:85,dy:-26,text:`입력 ${z1}개 (가로축)`,tone:"acc"},under(g2a,`출력 ${z2}개 (세로축 · 90°)`,{tone:"sun"})],
           V:[[-220,-120,0],[160,120,125]]};
       }},
      {n:"웜 기어",k:"직접 해보기",h:"나사 모양 웜으로 한 번에 큰 감속",legend:SIM,
       b:`<p>나사(<b>웜</b>)가 한 바퀴 돌면 <b>웜 휠</b>이 줄 수만큼 밀려요. 감속비 = 잇수 ÷ 줄 수예요.</p>`,
       c:S=>{ const w=WS[S.ws]; return ctl(picks("웜 줄 수","ws",["1줄","2줄"],S.ws)+range("웜 휠 잇수","wz",S.wz,20,60,10,S.wz+"개","20개","60개"))+`<p>한 쌍으로 <b>${S.wz/w}배</b> 감속해요! ${w===1?"1줄은 감속비가 크고 거꾸로 돌리기 어려워요.":"2줄은 감속비가 반이지만 움직임이 부드러워요."}</p>`; },
       r:`기타 줄감개와 권양기에 써요. 대신 미끄럼이 커 효율은 낮아요.`,
       scene:S=>{
         const w=WS[S.ws], wm=part("mechanism2Worm","wm",60,0,{lead:w===1?6:14,lock:w===1});
         const mot=part("mechanism2Motor","mot",-190,0,{m:"navy"});
         return {B:[mot,wm],W:[link(mot,wm)],
           L:[under(mot,"입력 모터"),above(wm,`감속비 ${S.wz/w} : 1`,{tone:"sun"}),under(wm,w===1?"1줄 · 역구동 어려움":"2줄 · 더 부드러움",{tone:"mute"})],
           V:[[-260,-110,0],[200,110,130]]};
       }},
      {n:"랙과 피니언",k:"직접 해보기",h:"회전을 직선 움직임으로 바꿔요",legend:SIM,
       b:`<p><b>피니언</b>이 막대 기어(<b>랙</b>) 위를 구르며 회전을 직선 이동으로 바꿔요.</p>`,
       c:S=>{ const m=RM[S.rm], z=RZ[S.rz], dist=Math.PI*m*z*S.rt;
         return ctl(picks("모듈 m","rm",RM.map(v=>v+" mm"),S.rm)+picks("피니언 잇수","rz",RZ.map(v=>v+"개"),S.rz)+range("피니언 회전","rt",S.rt,.25,2,.25,S.rt+"바퀴","0.25","2바퀴"))+`<p>이동 거리 = π × ${m} × ${z} × ${S.rt} = <b>${dist.toFixed(1)} mm</b>예요. 핸들 조향과 3D 프린터에 써요.</p>`; },
       scene:S=>{
         const m=RM[S.rm], z=RZ[S.rz], sc=Math.min(4.2,90/z), r=z*sc/2;
         const shift=(S.rt-1)*68, ang=-S.rt*2*Math.PI;
         const pin=mkG("pin",0,0,z,sc,ang,"acc",56+r,20,"y");
         const rk=prism("rk",rackPts(-160+shift,320,16,28,Math.max(6,sc*2)),{axis:"y",y:-10,t:20,tone:"sun"});
         const dist=Math.PI*m*z*S.rt;
         return {B:[rk,pin],
           W:[{p:[[-90,0,12],[90,0,12]],tone:"sun",arrow:1}],
           L:[above(pin,`피니언 ${z}개 (${S.rt}바퀴)`),{id:"mv",x:shift,y:0,z:14,dy:26,text:`랙 이동 ${dist.toFixed(1)} mm`,tone:"sun"}],
           V:[[-240,-90,0],[240,90,150]]};
       }},
      {n:"내접 기어",k:"개념",h:"안쪽에 이가 있는 내접 기어",
       b:`<p>큰 고리 안쪽에 이를 파고 작은 기어를 안에서 맞물린 것이 <b>내접 기어</b>예요.</p><p>바깥 맞물림과 달리 둘이 <b>같은 방향</b>으로 돌고, 중심 거리가 (Z₂ − Z₁) × m ÷ 2로 아주 짧아요.</p>`,
       r:`공간을 크게 아낄 수 있어 유성 기어 장치의 바깥 고리(링 기어)로 꼭 들어가요.`,
       scene:S=>{
         const sc=3.6, ringOut={id:"ro",x:-110,y:-110,z:10,w:220,d:220,h:24,...CYL,tone:"dark"};
         const ringIn={id:"ri",x:-88,y:-88,z:12,w:176,d:176,h:23,...CYL,tone:"ghost"};
         const g1=mkG("g1",-36,0,14,sc,0,"sun",12,24);
         return {B:[ringOut,ringIn,mkAx("ax",-36,0,46),g1],
           W:[{p:[[-36,0,44],[0,0,44]],tone:"sun",arrow:1,over:1}],
           L:[above(ringOut,"바깥 링 기어 (같은 방향 ↻)"),under(g1,"안쪽 피니언 ↻",{tone:"sun"})],
           V:[[-160,-140,0],[160,140,90]]};
       }},
      {n:"유성 기어",k:"개념",h:"작은 공간에 큰 토크를 담는 유성 기어",auto:["spin",16],
       b:`<p>가운데 <b>선 기어</b> 둘레를 <b>유성 기어</b> 세 개가 돌며 힘을 나눠 받아요. 기계 작동 원리 앱의 유성·차동 기어에서 본 구조를 동력 분배 관점으로 살펴봐요.</p>`,
       r:`힘을 여러 이가 나눠 버텨 같은 크기에서도 훨씬 큰 토크를 전해요. 자동 변속기와 전동 드릴에 자주 써요.`,
       scene:S=>{
         const sc=3.4, rOrb=24*sc/2, aSun=S.ang, aCar=S.ang*.25;
         const ring={id:"rng",x:-124,y:-124,z:8,w:248,d:248,h:18,...CYL,tone:"ghost"};
         const sun=mkG("sun",0,0,12,sc,aSun,"sun",10,22);
         const pls=[0,1,2].map(i=>{
           const th=aCar+i*2*Math.PI/3, px=Math.cos(th)*rOrb, py=Math.sin(th)*rOrb;
           return mkG("pl"+i,px,py,12,sc,-aSun+th*2,"acc",10,22);
         });
         return {B:[ring,mkAx("ax",0,0,42),sun,...pls],
           L:[above(sun,"선 기어",{tone:"sun"}),under(pls[0],"유성 기어 3개가 힘 분담",{tone:"acc"}),{id:"rl",x:0,y:-124,z:26,dy:-22,text:"바깥 링 기어",tone:"mute"}],
           V:[[-160,-150,0],[160,150,90]]};
       }},
      {n:"기어 고르기",k:"직접 해보기",h:"상황에 딱 맞는 기어를 골라 봐요",
       b:`<p>실제 기계 장면을 보고 축 방향과 역할에 가장 알맞은 기어를 골라 보세요.</p>`,
       c:S=>{ const [desc,ans,why]=SITS[S.sit], ok=S.pick===ans;
         return ctl(picks("상황","sit",["1. 핸들 조향","2. 고속 변속","3. 90° 드릴","4. 40배 잠금"],S.sit)+GAP+picks("기어 고르기","pick",GNAMES,S.pick))+`<p><b>${desc}</b><br>${ok?`<b>맞아요!</b> ${why}`:"이 상황에는 다른 기어가 더 잘 어울려요. 축 방향과 소음·감속 조건을 다시 봐요."}</p>`; },
       scene:S=>{
         const ok=S.pick===SITS[S.sit][1], tone=ok?"green":"bad";
         if(S.pick===3){
           const wm=part("mechanism2Worm","wm",0,0,{m:ok?"sun":"bad",lock:ok});
           return {B:[wm],L:[above(wm,ok?"웜 기어 · 딱 맞음!":"웜 기어 · 조건 불일치",{tone:ok?"ok":"bad"})],V:[[-160,-110,0],[160,110,130]]};
         }
         if(S.pick===4){
           const pin=mkG("pin",0,0,14,3.6,0,ok?"acc":"bad",76,20,"y");
           const rk=prism("rk",rackPts(-130,260,13,28,8),{axis:"y",y:-10,t:20,tone:ok?"sun":"bad"});
           return {B:[rk,pin],L:[above(pin,ok?"랙과 피니언 · 딱 맞음!":"랙과 피니언 · 조건 불일치",{tone:ok?"ok":"bad"})],V:[[-180,-90,0],[180,90,140]]};
         }
         if(S.pick===2){
           const g1=mkG("b1",-62,0,14,3.4,0,ok?"acc":"bad",58,16,"x"), g2=mkG("b2",0,0,18,3.4,0,ok?"sun":"bad",12,16,"z");
           return {B:[g2,g1],L:[above(g1,ok?"베벨 기어 · 딱 맞음!":"베벨 기어 · 조건 불일치",{tone:ok?"ok":"bad"})],V:[[-160,-110,0],[160,110,120]]};
         }
         const g1=mkG("g1",-60,0,16,4,0,ok?"acc":"bad",10,22), g2=mkG("g2",68,0,18,4,0,ok?"sun":"bad",10,22);
         return {B:[g1,g2],L:[above(g1,`${GNAMES[S.pick]} · ${ok?"딱 맞음!":"조건 불일치"}`,{tone:ok?"ok":"bad"})],V:[[-160,-110,0],[160,110,100]]};
       }}
    ]
  };
})();

/* ═════════ 5. 동력은 토크 곱하기 회전 ═════════ */
const POWERCALC=(()=>{
  const wOf=rpm=>rpm*2*Math.PI/60;
  const MACHINES=[["전기자전거",.25],["공장 펌프",2.2],["소형 보트",15],["경차 엔진",55],["전기차 모터",150]];
  const MOTS=[[.4,"0.4 kW (400 W)"],[.75,"0.75 kW (750 W)"],[1.5,"1.5 kW (1,500 W)"],[3.7,"3.7 kW (3,700 W)"]];
  const mTrq=n=>10*(1-n/1200), mPow=n=>mTrq(n)*wOf(n);
  return {
    id:"power-torque",title:"동력은 토크 곱하기 회전",sub:"같은 동력이라도 빠르게 돌릴지, 세게 돌릴지 계산으로 정해요.",legend:SIM,
    key:"동력 P 토크 각속도 rpm 마력 kW 모터 곡선",
    init:()=>({step:0,ang:0,rpm:600,trq:10,rpmP:600,rpm2:500,mac:1,mn:600,mc:1}),
    enter:S=>{ S.ang=0; },
    acts:{spin:(S,dt)=>{ S.ang+=(dt||.016)*Math.min(5,S.rpm/300); }},
    goals:[["동력 = 토크 × 각속도",0],["rpm을 각속도로 바꾸기",1],["같은 동력에서 속도·토크 관계",3],["kW와 마력·모터 곡선",4],["필요한 모터 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["공식","P = T × ω",1],["단위","W = N·m × rad/s",0]];
      if(s===1) return [["회전 속도",num(S.rpm)+" rpm",0],["초당 회전",(S.rpm/60).toFixed(1)+" 바퀴/초",0],["각속도 ω",wOf(S.rpm).toFixed(1)+" rad/s",1]];
      if(s===2){ const p=S.trq*wOf(S.rpmP); return [["토크 × 각속도",`${S.trq} × ${wOf(S.rpmP).toFixed(1)}`,0],["동력 P",p>=1000?(p/1000).toFixed(2)+" kW":num(p)+" W",1]]; }
      if(s===3){ const t=1000/wOf(S.rpm2); return [["고정 동력","1,000 W (1 kW)",0],["속도",num(S.rpm2)+" rpm",0],["토크",t.toFixed(1)+" N·m",1]]; }
      if(s===4){ const [nm,kw]=MACHINES[S.mac]; return [["동력 (kW)",kw+" kW",0],["마력 (HP)",(kw*1.341).toFixed(kw<1?2:1)+" HP",1]]; }
      if(s===5) return [["토크",mTrq(S.mn).toFixed(1)+" N·m",0],["출력 동력",num(mPow(S.mn))+" W",1]];
      const kw=MOTS[S.mc][0]; return [["필요 동력","628 W (0.63 kW)",0],["고른 모터",kw*1000+" W",S.mc===1?1:0]];
    },
    steps:[
      {n:"동력의 뜻",k:"개념",h:"동력은 돌리는 힘과 빠르기의 곱이에요",
       b:`<p>무거운 짐을 천천히 들어도, 가벼운 짐을 빨리 들어도 1초에 하는 일은 같을 수 있어요. 이 1초당 일의 양이 <b>동력(P)</b>이에요.</p><p>회전 기계에서는 <b>동력 = 토크(T) × 각속도(ω)</b>로 구하고, 단위는 와트(W)를 써요.</p>`,
       r:`토크가 아무리 커도 축이 멈춰 있으면(ω=0) 동력은 0 W예요. 힘과 움직임이 함께 있어야 일을 해요.`,
       scene:S=>{
         const mot=part("mechanism2Motor","mot",-190,0,{m:"acc"});
         const wh=part("mechanism2Wheel","wh",40,0,{m:"navy"});
         const pk=part("pack","pk",210,0,{w:58,d:52,h:48,m:"sun",text:"짐"});
         return {B:[mot,wh,pk],W:[link(mot,wh),{...link(wh,pk),arrow:1,tone:"sun"}],
           L:[under(mot,"동력 P (W)"),above(wh,"토크 T × 속도 ω",{tone:"sun"}),under(pk,"1초에 하는 일")],
           V:[[-260,-110,0],[270,110,110]]};
       }},
      {n:"rpm 바꾸기",k:"직접 해보기",h:"분당 회전수(rpm)를 각속도로 바꿔요",auto:["spin",16],
       b:`<p>분당 회전수(<b>rpm</b>)에 <b>2π ÷ 60</b>을 곱하면 초당 라디안인 <b>각속도(ω)</b>가 돼요.</p>`,
       c:S=>ctl(range("회전 속도","rpm",S.rpm,60,3000,60,num(S.rpm)+" rpm","60 rpm","3,000 rpm"))+`<p>초당 ${(S.rpm/60).toFixed(1)}바퀴 × 2π = <b>${wOf(S.rpm).toFixed(1)} rad/s</b>예요.</p>`,
       r:`rpm을 10으로 나누면 대략 각속도가 돼요(2π÷60 ≈ 0.105).`,
       scene:S=>{
         const wh=part("mechanism2Wheel","wh",-130,0,{w:106,d:38,h:106,m:"acc",spin:S.ang});
         const bar=part("bar","wb",120,0,{w:64,d:64,h:Math.max(12,wOf(S.rpm)/315*175),m:"sun"});
         return {B:[wh,bar],W:[link(wh,bar)],
           L:[under(wh,`${num(S.rpm)} rpm`),above(bar,`ω = ${wOf(S.rpm).toFixed(1)} rad/s`,{tone:"sun"})],
           V:[[-210,-110,0],[200,110,190]]};
       }},
      {n:"동력 계산",k:"직접 해보기",h:"토크와 속도를 곱해 동력을 구해요",
       b:`<p>축의 토크와 회전 속도를 바꿔 보며 필요한 동력(W)이 어떻게 변하는지 계산해 봐요.</p>`,
       c:S=>{ const w=wOf(S.rpmP), p=S.trq*w;
         return ctl(range("토크 T","trq",S.trq,2,40,2,S.trq+" N·m","2 N·m","40 N·m")+range("회전 속도","rpmP",S.rpmP,100,1800,100,num(S.rpmP)+" rpm","100","1,800"))+`<p>P = ${S.trq} × ${w.toFixed(1)} = <b>${num(p)} W</b> (${(p/1000).toFixed(2)} kW)예요. 토크나 속도를 두 배로 키우면 동력도 두 배가 돼요.</p>`; },
       scene:S=>{
         const p=S.trq*wOf(S.rpmP);
         const mot=part("mechanism2Motor","mot",-225,0,{m:"navy"});
         const bT=part("bar","bt",-50,0,{w:50,d:50,h:Math.max(10,S.trq/40*150),m:"acc"});
         const bW=part("bar","bw",70,0,{w:50,d:50,h:Math.max(10,S.rpmP/1800*150),m:"teal"});
         const bP=part("bar","bp",195,0,{w:60,d:60,h:Math.max(10,Math.min(180,p/7540*180)),m:"sun"});
         return {B:[mot,bT,bW,bP],
           L:[under(mot,"모터"),above(bT,`토크 ${S.trq}`,{tone:"mute"}),under(bW,`${num(S.rpmP)} rpm`,{tone:"mute"}),under(bP,p>=1000?(p/1000).toFixed(2)+" kW":num(p)+" W",{tone:"sun"})],
           V:[[-280,-100,0],[255,100,195]]};
       }},
      {n:"같은 동력",k:"직접 해보기",h:"동력이 같으면 느릴수록 토크가 커요",
       b:`<p>모터 동력을 <b>1,000 W (1 kW)</b>로 고정했어요. 감속기로 출력 속도를 줄이면 토크가 얼마나 커질까요?</p>`,
       c:S=>{ const t=1000/wOf(S.rpm2);
         return ctl(range("출력 회전 속도","rpm2",S.rpm2,100,2000,100,num(S.rpm2)+" rpm","느리게","빠르게"))+`<p>T = 1,000 ÷ ${wOf(S.rpm2).toFixed(1)} = <b>${t.toFixed(1)} N·m</b>예요. ${S.rpm2<=300?"아주 느리게 돌리니 토크가 엄청나게 커졌어요!":S.rpm2>=1500?"빠르게 돌리는 대신 토크가 작아졌어요.":"속도가 절반이 되면 토크는 정확히 두 배가 돼요."}</p>`; },
       r:`현장에서는 T(N·m) ≈ 9,550 × kW ÷ rpm이라는 간단한 식으로 토크를 자주 어림해요.`,
       scene:S=>{
         const t=1000/wOf(S.rpm2);
         const mot=part("mechanism2Motor","mot",-200,0,{m:"acc",text:"1 kW"});
         const bS=part("bar","bs",10,0,{w:62,d:62,h:Math.max(10,S.rpm2/2000*175),m:"acc"});
         const bT=part("bar","bt",160,0,{w:62,d:62,h:Math.max(10,Math.min(180,t/95.5*180)),m:"sun"});
         return {B:[mot,bS,bT],W:[link(mot,bS)],
           L:[under(mot,"1,000 W 고정"),above(bS,`속도 ${num(S.rpm2)} rpm`),above(bT,`토크 ${t.toFixed(1)} N·m`,{tone:"sun"})],
           V:[[-270,-100,0],[230,100,195]]};
       }},
      {n:"kW와 마력",k:"직접 해보기",h:"와트(kW)와 마력(HP)을 바꿔 봐요",legend:EX,
       b:`<p>자동차나 큰 모터는 <b>마력(HP)</b>을 자주 써요. <b>1 kW ≈ 1.34 마력</b>(기계 마력 예시)이에요. 여러 기계를 비교해 봐요.</p>`,
       c:S=>{ const [nm,kw]=MACHINES[S.mac], hp=kw*1.341;
         return ctl(picks("기계 고르기","mac",MACHINES.map(m=>m[0]),S.mac))+`<p><b>${nm}</b>는 약 <b>${kw} kW</b> = <b>${hp.toFixed(kw<1?2:1)} 마력</b>이에요(예시). 숫자는 마력이 약 1.34배 크게 보여요.</p>`; },
       r:`기계 마력(hp)은 약 746 W, 유럽·한국 자동차의 미터법 마력(PS)은 약 735.5 W로 조금 달라요.`,
       scene:S=>{
         const [nm,kw]=MACHINES[S.mac], hp=kw*1.341;
         const k=Math.log10(kw*10+1)/Math.log10(1501);
         const mot=part("mechanism2Motor","mot",-190,0,{w:76+k*56,d:58+k*36,h:64+k*44,m:"acc"});
         const b1=part("bar","kw",30,0,{w:64,d:64,h:30+k*100,m:"acc"});
         const b2=part("bar","hp",175,0,{w:64,d:64,h:(30+k*100)*1.34,m:"sun"});
         return {B:[mot,b1,b2],
           L:[under(mot,nm),above(b1,`${kw} kW`),above(b2,`${hp.toFixed(kw<1?2:1)} HP`,{tone:"sun"})],
           V:[[-260,-100,0],[240,100,195]]};
       }},
      {n:"모터 곡선",k:"직접 해보기",h:"느릴수록 토크가 큰 직류 모터 곡선",
       b:`<p>예시 직류 모터는 멈출 때 토크 최대(10 N·m), 빈 회전(1,200 rpm)에서 0이에요. 막대는 <b>동력</b>이에요.</p>`,
       c:S=>{ const t=mTrq(S.mn), p=mPow(S.mn);
         return ctl(range("모터 회전 속도","mn",S.mn,0,1200,100,num(S.mn)+" rpm","0 (멈춤)","1,200"))+`<p>토크 <b>${t.toFixed(1)} N·m</b>, 동력 <b>${num(p)} W</b>. ${S.mn===0?"속도가 0이라 동력은 <b>0 W</b>예요.":S.mn===1200?"토크가 0이라 일을 못 해요.":S.mn===600?"<b>절반 속도</b>에서 동력이 최대예요!":"절반 속도에 가까울수록 동력이 커요."}</p>`; },
       r:`전기차와 전동 공구가 저속 큰 토크의 장점을 살려요.`,
       scene:S=>{
         const vals=seq(13,i=>mPow(i*100)), mx=Math.max(...vals), idx=S.mn/100;
         const B=chart(vals,{sp:40,w:30,d:54,unit:165/mx,id:"mc",lag:15,tone:i=>i===idx?"sun":i===6?"green":"acc"});
         return {B,L:[above(B[idx],`${num(S.mn)} rpm · ${num(vals[idx])} W`,{tone:"sun"}),{id:"tq",x:B[0].x,y:50,z:0,dy:26,text:`지금 토크 ${mTrq(S.mn).toFixed(1)} N·m`,tone:"mute"}],V:[[0,0,185]]};
       }},
      {n:"모터 고르기",k:"직접 해보기",h:"컨베이어에 알맞은 모터를 정해 봐요",
       b:`<p>컨베이어 축에 <b>20 N·m, 300 rpm</b>이 필요해요. 동력을 계산해 모터를 골라 보세요.</p>`,
       c:S=>{ const need=20*wOf(300), kw=MOTS[S.mc][0];
         return ctl(picks("모터 후보","mc",MOTS.map(m=>m[1]),S.mc))+`<p>필요 동력 ≈ <b>${num(need)} W (0.63 kW)</b>. ${["<b>동력이 모자라요!</b> 과열되거나 멈춰요.","약 19% 여유가 있어 <b>가장 알맞아요!</b>","넉넉하지만 두 배 넘어 낭비가 커요.","거의 6배라 지나치게 크고 비싸요."][S.mc]}</p>`; },
       r:`기어 손실과 출발 충격을 감안해 20~30% 여유를 둬요(예시).`,
       scene:S=>{
         const kw=MOTS[S.mc][0], ok=S.mc===1, bad=S.mc===0, k=S.mc/3;
         const mot=part("mechanism2Motor","mot",-215,0,{w:84+k*44,d:62+k*26,h:70+k*36,m:bad?"bad":ok?"green":"acc",st:bad?"bad":S.mc===3?"busy":"ok"});
         const bt=part("belt","bt",140,0,{w:220,d:60,h:34});
         const bNeed=part("bar","bn",-95,-115,{w:44,d:44,h:45,m:"sun"});
         const bGot=part("bar","bg",75,-115,{w:44,d:44,h:Math.min(170,kw*1000/628*45),m:bad?"bad":ok?"green":"acc"});
         return {B:[bNeed,bGot,mot,bt],W:[{...link(mot,bt),flow:bad?null:go2(1.4,"green",2)}],
           L:[under(mot,`${kw} kW 모터`,{tone:bad?"bad":ok?"ok":"sun"}),under(bNeed,"필요 628 W",{tone:"mute"}),above(bGot,`선택 ${kw*1000} W`,{tone:bad?"bad":ok?"ok":"sun"})],
           V:[[-280,-145,0],[270,110,180]]};
       }}
    ]
  };
})();

/* ═════════ 6. 단마다 새는 힘 ═════════ */
const GEAREFF=(()=>{
  const MUS=[[0.05,"매끄러움 (μ=0.05)"],[0.1,"보통 (μ=0.10)"],[0.15,"거침 (μ=0.15)"]];
  const wEff=(deg,mu)=>{ const g=deg*Math.PI/180, p=Math.atan(mu); return Math.tan(g)/Math.tan(g+p); };
  const REDS=[["1단 평기어 (98%)",.98],["2단 헬리컬 (94%)",.94],["3단 감속기 (88%)",.88],["웜 감속기 (60%)",.60]];
  const GOALS=[
    ["하루 종일 도는 공장 컨베이어",1,"효율이 높고 조용한 <b>2단 헬리컬</b>이 전기요금과 열을 크게 줄여요."],
    ["작고 거꾸로 안 풀려야 하는 권양기",2,"효율은 낮지만 작고 잠금 효과가 있는 <b>1단 웜 기어</b>가 맞아요."],
    ["효율 좋게 큰 감속을 내는 기계",0,"<b>3단 평기어</b>도 효율이 약 94%로 높아 동력 손실이 아주 적어요."]
  ];
  const WAYS=[["3단 평기어 (94%)",.94],["2단 헬리컬 (95%)",.95],["1단 웜 기어 (55%)",.55]];
  return {
    id:"gear-efficiency",title:"단마다 새는 힘",sub:"기어가 맞물릴 때마다 마찰로 일부 동력이 열로 빠져나가요.",legend:SIM,
    key:"기어 효율 다단 효율 웜 기어 열 손실 역구동 셀프 락킹",
    init:()=>({step:0,eta:96,nst:3,la:8,mu:1,pin:1000,eff:80,la2:5,rev:1,red:1,goal:0,way:1}),
    goals:[["기어 한 쌍의 효율",0],["단마다 곱해지는 효율",1],["웜 기어 효율과 열 손실",2],["스스로 잠기는 기어",4],["효율과 감속비 균형 잡기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["입력 동력","1,000 W",0],["출력 동력","980 W",1],["열 손실","20 W (2%)",0]];
      if(s===1){ const e=Math.pow(S.eta/100,S.nst); return [["전체 효율",(e*100).toFixed(1)+"%",1],["남은 동력",num(1000*e)+" W",0]]; }
      if(s===2){ const e=wEff(S.la,MUS[S.mu][0]); return [["웜 기어 효율",(e*100).toFixed(1)+"%",1],["열로 새는 비율",((1-e)*100).toFixed(1)+"%",0]]; }
      if(s===3){ const out=S.pin*S.eff/100, loss=S.pin-out; return [["출력 동력",num(out)+" W",0],["열 손실",num(loss)+" W",1]]; }
      if(s===4){ const lk=S.la2<=6; return [["진행각 / 마찰각",`${S.la2}° / 6°`,0],["역구동 상태",S.rev?(lk?"스스로 잠김!":"거꾸로 풀림!"):"정방향 구동",1]]; }
      if(s===5){ const e=REDS[S.red][1], pin=800/e; return [["필요 출력","800 W",0],["필요 모터 입력",num(pin)+" W",1]]; }
      const [,e]=WAYS[S.way], ok=S.way===GOALS[S.goal][1]||(S.goal===0&&S.way===0); return [["예상 효율",(e*100).toFixed(0)+"%",0],["선택",ok?"잘 어울려요":"다시 견줘 봐요",1]];
    },
    steps:[
      {n:"새는 힘",k:"개념",h:"기어 한 쌍을 지날 때마다 조금씩 새요",legend:"기어 효율 수치는 설명을 위한 예시예요.",
       b:`<p>물통으로 물을 옮길 때 조금씩 흘리는 것처럼, 기어 이가 서로 미끄러지면 마찰로 동력이 빠져요.</p><p>들어간 힘 중 빠져나온 비율을 <b>효율</b>이라고 해요. 잘 만든 평기어 한 쌍은 보통 <b>97~99%</b>(예시)로 아주 높아요.</p>`,
       r:`윤활유를 바르고 이를 정밀하게 깎을수록 마찰이 줄어 효율이 99%에 가까워져요.`,
       scene:S=>{
         const mot=part("mechanism2Motor","mot",-220,0,{m:"acc"}), wh=part("mechanism2Wheel","wh",170,0,{m:"green"});
         const g1={id:"g1",x:-55,y:-36,z:12,w:72,d:72,h:22,axis:"z",p:gearP(14,.16),tone:"acc"};
         const g2={id:"g2",x:12,y:-44,z:12,w:88,d:88,h:22,axis:"z",p:gearP(18,.16),tone:"sun"};
         const ht=part("bar","ht",10,-125,{w:44,d:44,h:24,m:"bad"});
         return {B:[mot,g1,g2,wh,ht],W:[link(mot,g1),link(g2,wh)],
           L:[under(mot,"입력 1,000 W"),above(ht,"열 손실 20 W",{tone:"bad"}),above(wh,"출력 980 W (98%)",{tone:"ok"})],
           V:[[-280,-150,0],[240,110,110]]};
       }},
      {n:"단이 늘면",k:"직접 해보기",h:"단이 늘어나면 효율이 곱으로 줄어요",
       b:`<p>여러 단을 거치면 매 단마다 동력이 빠져 전체 효율은 <b>거듭 곱한 값</b>이에요.</p>`,
       c:S=>{ const e=Math.pow(S.eta/100,S.nst), out=1000*e;
         return ctl(range("한 단 효율 (예시)","eta",S.eta,85,99,1,S.eta+"%","85%","99%")+range("감속 단 수","nst",S.nst,1,6,1,S.nst+"단","1단","6단"))+`<p>${(S.eta/100).toFixed(2)}<sup>${S.nst}</sup> = <b>${(e*100).toFixed(1)}%</b>. 1,000 W 중 <b>${num(out)} W</b>만 남아요.</p>`; },
       r:`한 단이 90%라도 5단이면 59%까지 떨어져요.`,
       scene:S=>{
         const vals=seq(S.nst+1,i=>1000*Math.pow(S.eta/100,i));
         const B=chart(vals,{sp:64,w:46,d:58,unit:.165,id:"ef",lag:30,tone:i=>i===0?"acc":i===S.nst?(vals[i]<700?"bad":"green"):"sun"});
         return {B,L:[under(B[0],"입력 1,000 W",{tone:"mute"}),above(B[S.nst],`${S.nst}단 후 ${num(vals[S.nst])} W`,{tone:vals[S.nst]<700?"bad":"ok"})],V:[[0,0,185]]};
       }},
      {n:"웜 기어 효율",k:"직접 해보기",h:"웜 기어는 미끄럼이 커서 효율이 낮아요",
       b:`<p>웜 기어는 나사가 이 표면을 길게 미끄러지며 밀어요. 나사 <b>진행각</b>이 완만하거나 마찰이 클수록 효율이 뚝 떨어져요.</p>`,
       c:S=>{ const mu=MUS[S.mu][0], e=wEff(S.la,mu);
         return ctl(range("웜 진행각","la",S.la,3,25,1,S.la+"°","완만함","가파름")+picks("윤활·마찰 (예시)","mu",MUS.map(v=>v[1]),S.mu))+`<p>효율 <b>${(e*100).toFixed(1)}%</b>! ${e<.5?"절반 이상이 열로 새고 있어요. 냉각이 꼭 필요해요.":e<.75?"평기어보다 손실이 크지만 감속비가 큰 장점이 있어요.":"진행각을 키우고 윤활을 잘하면 효율을 꽤 끌어올릴 수 있어요."}</p>`; },
       scene:S=>{
         const e=wEff(S.la,MUS[S.mu][0]), wm=part("mechanism2Worm","wm",-140,0,{lead:S.la,hot:e<.6});
         const bO=part("bar","bo",65,0,{w:58,d:58,h:Math.max(10,e*175),m:e<.5?"sun":"green"});
         const bL=part("bar","bl",205,0,{w:58,d:58,h:Math.max(10,(1-e)*175),m:"bad"});
         return {B:[wm,bO,bL],
           L:[under(wm,`진행각 ${S.la}°`),above(bO,`출력 ${(e*100).toFixed(0)}%`,{tone:e<.5?"sun":"ok"}),under(bL,`열 ${(100-e*100).toFixed(0)}%`,{tone:"bad"})],
           V:[[-230,-110,0],[260,110,190]]};
       }},
      {n:"열로 변한 힘",k:"직접 해보기",h:"빠져나간 동력은 모두 열이 돼요",
       b:`<p>사라진 동력은 감속기를 데우는 <b>열</b>이 돼요. 입력과 효율을 바꿔 발열량을 구해요.</p>`,
       c:S=>{ const out=S.pin*S.eff/100, loss=S.pin-out, bulbs=loss/60;
         return ctl(range("입력 동력","pin",S.pin,200,3000,200,num(S.pin)+" W","200 W","3,000 W")+range("전체 효율","eff",S.eff,50,98,2,S.eff+"%","50%","98%"))+`<p>출력 <b>${num(out)} W</b>, 열 <b>${num(loss)} W</b>(60 W 전구 약 <b>${bulbs.toFixed(1)}개</b> 열기).</p>`; },
       r:`열이 쌓이면 윤활유가 묽어져 냉각 핀이나 팬을 달아요.`,
       scene:S=>{
         const out=S.pin*S.eff/100, loss=S.pin-out, hot=loss>=400;
         const mot=part("mechanism2Motor","mot",-220,0,{m:"navy"});
         const gb=part("safe","gb",-40,0,{w:84,d:74,h:78,icon:"gear",m:hot?"bad":loss>=150?"sun":"steel"});
         const bO=part("bar","bo",100,0,{w:52,d:52,h:Math.max(10,out/3000*175),m:"green"});
         const bH=part("bar","bh",235,0,{w:52,d:52,h:Math.max(10,loss/1500*175),m:"bad"});
         return {B:[mot,gb,bO,bH],W:[link(mot,gb)],
           L:[under(mot,`입력 ${num(S.pin)} W`),above(gb,hot?"과열 주의!":"감속기",{tone:hot?"bad":"mute"}),under(bO,`출력 ${num(out)} W`,{tone:"ok"}),under(bH,`열 ${num(loss)} W`,{tone:"bad"})],
           V:[[-280,-100,0],[275,100,190]]};
       }},
      {n:"스스로 잠김",k:"직접 해보기",h:"효율이 50% 밑이면 거꾸로 안 돌아가요",
       b:`<p>마찰각 6°(예시) 웜 기어예요. 진행각을 바꿔 짐이 <b>거꾸로 풀리는지(역구동)</b> 보세요.</p>`,
       c:S=>{ const lk=S.la2<=6;
         return ctl(range("웜 진행각","la2",S.la2,3,15,1,S.la2+"°","3°","15°")+picks("시험","rev",["들어 올리기","모터 끄기 (역구동)"],S.rev))+`<p>${!S.rev?"모터로 짐을 들어 올리고 있어요. 모터를 꺼 보세요.":lk?"진행각 ≤ 6°라 <b>스스로 잠겼어요!</b> 짐이 멈춰 있어요.":"진행각이 커서 <b>거꾸로 풀리며 짐이 내려가요.</b>"}</p>`; },
       r:`셀프 락킹이지만 진동에 풀릴 수 있어 승강기는 브레이크도 달아요.`,
       scene:S=>{
         const lk=S.la2<=6, drop=S.rev&&!lk;
         const wm=part("mechanism2Worm","wm",-95,0,{lead:S.la2,lock:S.rev&&lk,m:drop?"bad":"sun"});
         const wh=part("mechanism2Wheel","wh",95,0,{m:drop?"bad":"navy"});
         const pk=part("pack","pk",225,0,{z:drop?0:54,w:52,d:48,h:42,m:drop?"bad":"card",text:"짐"});
         return {B:[wm,wh,pk],W:[link(wm,wh),{p:[[95,0,44],[225,0,drop?42:96]],tone:drop?"bad":"sun"}],
           L:[above(wm,S.rev?(lk?"스스로 잠김!":"역구동 발생!"):"정방향 운전",{tone:S.rev?(lk?"ok":"bad"):"sun"}),under(pk,drop?"짐이 내려감":"짐 유지",{tone:drop?"bad":"ok"})],
           V:[[-180,-110,0],[275,110,130]]};
       }},
      {n:"실제 입력",k:"직접 해보기",h:"손실만큼 모터 힘을 더 넉넉히 잡아요",
       b:`<p>끝단에 <b>800 W</b>가 필요해요. 감속기 효율에 따라 모터 입력(<b>출력 ÷ 효율</b>)이 커져요.</p>`,
       c:S=>{ const [nm,e]=REDS[S.red], pin=800/e, loss=pin-800;
         return ctl(picks("감속기 (효율 예시)","red",REDS.map(r=>r[0]),S.red))+`<p>800 ÷ ${e.toFixed(2)} = <b>${num(pin)} W</b>. 손실 <b>${num(loss)} W</b>까지 모터가 떠안아요.</p>`; },
       r:`효율이 낮으면 더 큰 모터와 전기요금이 들 수 있어요.`,
       scene:S=>{
         const [,e]=REDS[S.red], pin=800/e, loss=pin-800, k=(pin-800)/600;
         const mot=part("mechanism2Motor","mot",-200,0,{w:84+k*44,d:62+k*24,h:70+k*34,m:loss>200?"bad":"acc"});
         const bOut=part("bar","bo",35,0,{w:58,d:58,h:96,m:"green"});
         const bIn=part("bar","bi",185,0,{w:58,d:58,h:Math.min(180,pin/800*96),m:loss>200?"bad":"sun"});
         return {B:[mot,bOut,bIn],W:[link(mot,bOut)],
           L:[under(mot,`모터 ${num(pin)} W`),above(bOut,"필요 출력 800 W",{tone:"ok"}),under(bIn,`손실 +${num(loss)} W`,{tone:loss>200?"bad":"sun"})],
           V:[[-270,-110,0],[250,110,195]]};
       }},
      {n:"균형 잡기",k:"직접 해보기",h:"효율과 감속비 사이에서 균형을 잡아요",
       b:`<p><b>30배 감속</b>(입력 1,000 W) 상황이에요. 효율·크기·잠금을 보고 알맞은 방식을 고르세요.</p>`,
       c:S=>{ const [g,ans,why]=GOALS[S.goal], [,e]=WAYS[S.way], ok=S.way===ans||(S.goal===0&&S.way===0);
         return ctl(picks("상황","goal",["1. 24시간 컨베이어","2. 소형 권양기","3. 고효율 감속"],S.goal)+picks("30배 감속 방식 (예시)","way",WAYS.map(w=>w[0]),S.way))+`<p><b>${g}</b> (출력 ${num(1000*e)} W, 열 ${num(1000*(1-e))} W)<br>${ok?`<b>좋은 선택이에요!</b> ${why}`:"이 상황에는 아쉬워요. 효율과 잠금 중 중요한 쪽을 봐요."}</p>`; },
       scene:S=>{
         const [,e]=WAYS[S.way], ok=S.way===GOALS[S.goal][1]||(S.goal===0&&S.way===0);
         const bO=part("bar","bo",85,0,{w:56,d:56,h:e*170,m:ok?"green":"sun"});
         const bL=part("bar","bl",195,0,{w:56,d:56,h:Math.max(10,(1-e)*170),m:"bad"});
         const left=S.way===2?part("mechanism2Worm","wm",-135,0,{lead:6,lock:1,hot:1}):part("safe","gb",-135,0,{w:110,d:86,h:96,icon:"gear",m:S.way===1?"acc":"navy"});
         return {B:[left,bO,bL],
           L:[under(left,WAYS[S.way][0],{tone:ok?"ok":"sun"}),above(bO,`출력 ${num(1000*e)} W`,{tone:ok?"ok":"sun"}),under(bL,`열 ${num(1000*(1-e))} W`,{tone:"bad"})],
           V:[[-220,-110,0],[250,110,185]]};
       }}
    ]
  };
})();
