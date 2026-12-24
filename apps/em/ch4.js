"use strict";
/* ═════════ 4장 변하는 장과 빛 ═════════ */

/* ───── 새 그림 부품 (em4로 시작, 최대 3개) ───── */
{
  const q=v=>v.toFixed(1);
  // 막대자석: horiz=1이면 가로, flip=1이면 N·S 반전
  ART.em4Magnet=(w,d,h,o)=>{
    if(o.horiz){
      const m1=o.flip?MAT.acc:MAT.bad, m2=o.flip?MAT.bad:MAT.acc, t1=o.flip?"S":"N", t2=o.flip?"N":"S";
      return cube(0,0,0,w/2,d,h,m1)+cube(w/2,0,0,w/2,d,h,m2)
        +word(t1,"F",w*.25,d,h*.5,Math.min(20,h*.55),"#fff")
        +word(t2,"F",w*.75,d,h*.5,Math.min(20,h*.55),"#fff")
        +word(t1,"T",w*.25,d*.5,h,Math.min(18,d*.45),"#fff")
        +word(t2,"T",w*.75,d*.5,h,Math.min(18,d*.45),"#fff");
    }
    const m1=o.flip?MAT.acc:MAT.bad, m2=o.flip?MAT.bad:MAT.acc, t1=o.flip?"S":"N", t2=o.flip?"N":"S";
    return cube(0,0,0,w,d,h/2,m1)+cube(0,0,h/2,w,d,h/2,m2)
      +word(t1,"F",w*.5,d,h*.25,Math.min(22,w*.48),"#fff")
      +word(t2,"F",w*.5,d,h*.75,Math.min(22,w*.48),"#fff");
  };
  SIZE.em4Magnet=[54,54,108];

  // 구리 코일(솔레노이드): turns 감은 수, core 철심, pole "N"|"S"
  ART.em4Coil=(w,d,h,o)=>{
    const r=Math.min(w,d)/2-2, cx=w/2, cy=d/2, n=Math.max(3,Math.min(10,o.turns||6)), body=h-18, step=body/n;
    let s=cyl(cx,cy,0,r,8,MAT.steel);
    if(o.core) s+=cyl(cx,cy,8,r*.54,h-12,MAT.navy);
    for(let i=0;i<n;i++) s+=cyl(cx,cy,9+i*step,r*.88,Math.max(3,step-2.4),MAT.sun);
    s+=cyl(cx,cy,h-9,r,8,MAT.steel);
    if(o.pole==="N"||o.pole==="S"){
      s+=disc(cx,cy,h-1,r*.58,o.pole==="N"?"var(--bad)":"var(--acc)")
        +word(o.pole,"T",cx,cy,h-1,Math.min(22,r*.5),"#fff");
    }
    return s;
  };
  SIZE.em4Coil=[104,104,104];

  // 전구: glow(0~1) 밝기, val 바닥 글자
  ART.em4Bulb=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, g=Math.max(0,Math.min(1,o.glow??0)), r=Math.min(w,h)*.4;
    const [a,b]=P(cx,cy,32+r*.85);
    const fill=g<.05?"#d6dde6":g<.4?"#f9e39e":g<.75?"#f6c445":"#fff29c";
    let s=cyl(cx,cy,0,w*.34,9,MAT.navy)+cyl(cx,cy,9,w*.24,22,MAT.steel);
    for(const z of [14,20,26]) s+=disc(cx,cy,z,w*.24,"none",'class="i" style="stroke:rgba(35,33,29,.35);stroke-width:1.4"');
    if(g>.1) s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r*(1.18+g*.35))}" style="fill:var(--sun);opacity:${(g*.28).toFixed(2)}"/>`;
    s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${fill}"/>`;
    s+=`<path class="i" d="M${q(a-r*.3)} ${q(b+r*.55)}L${q(a-r*.14)} ${q(b-r*.12)}L${q(a)} ${q(b+r*.12)}L${q(a+r*.14)} ${q(b-r*.12)}L${q(a+r*.3)} ${q(b+r*.55)}" style="fill:none;stroke:${g>.2?"#c46210":"#6b7280"};stroke-width:2.2"/>`;
    if(g>.15){
      const len=6+g*14;
      for(let i=0;i<7;i++){
        const ag=-Math.PI*.88+i*Math.PI*.88/3;
        s+=`<line class="i" x1="${q(a+Math.cos(ag)*(r+4))}" y1="${q(b+Math.sin(ag)*(r+4))}" x2="${q(a+Math.cos(ag)*(r+4+len))}" y2="${q(b+Math.sin(ag)*(r+4+len))}" style="stroke:var(--sun-d);stroke-width:2.5"/>`;
      }
    }
    if(o.val) s+=word(o.val,"F",cx,d,18,13,"#fff");
    return s;
  };
  SIZE.em4Bulb=[68,68,96];
}

/* ───── 기존 레슨 확장: KEEP["induction"] (5 → 8단계) ───── */
{
  const ln=(p,tone="solid",arrow=0,over=0)=>({p,tone,arrow,over});
  const arr=(a,b,tone="acc")=>ln([a,b],tone,1,1);
  const f1=(v,d=2)=>Number(v.toFixed(d));
  const emfN=S=>S.nt*0.02*(S.db/10);
  const rotFlux=S=>10*Math.cos(S.rotA*Math.PI/180);
  const rotEmf=S=>12*Math.abs(Math.sin(S.rotA*Math.PI/180));
  const motEmf=S=>0.5*0.4*S.barV;

  more(KEEP["induction"],{
    init:{nt:50,db:10,rotA:30,barV:2},
    acts:{spin:(S,dt)=>{ S.rotA=(S.rotA+dt*90)%360; }},
    goals:[["감은 수와 변화율 계산",0],["돌아가는 코일의 교류",1],["도선을 밀어 만드는 전압",2]],
    steps:[
      {n:"감은 수",k:"직접 해보기",h:"코일을 많이 감을수록 전압이 커져요",legend:SIM,
       b:`<p>유도 전압은 <b>감은 수 × 면적 × 자기장 변화율</b>이에요. 넓이 0.02 m²인 코일에서 감은 수와 변화율을 바꿔 보세요.</p>`,
       c:S=>{ const e=emfN(S), r=S.db/10; return ctl(range("코일 감은 수","nt",S.nt,10,100,10,S.nt+"회","10회","100회")+range("자기장 변화율","db",S.db,5,20,5,r.toFixed(1)+" T/s","천천히","빠르게"))+`<p>${S.nt}회 × 0.02 m² × ${r.toFixed(1)} T/s = <b>${f1(e,2)} V</b>예요. ${e>=2?"전구가 환하게 켜졌어요.":"감은 수나 변화율을 높이면 전압이 더 커져요."}</p>`; },
       r:`ε = −N(ΔΦ/Δt)에서 N은 고리마다 생기는 전압을 직렬로 더해 주는 역할을 해요.`,
       hud:S=>[["감은 수",S.nt+"회",0],["유도 전압",f1(emfN(S),2)+" V",1]],
       scene:S=>{
         const e=emfN(S), co=part("em4Coil","ncoil",-175,0,{turns:Math.round(S.nt/12)+2,core:1,pole:"N"});
         const br=part("bar","nbar",10,-135,{w:64,d:54,h:Math.max(8,e*38),m:"sun",grow:1});
         const bu=part("em4Bulb","nbulb",185,0,{glow:Math.min(1,e/3.2)});
         const W=[link(co,bu),...seq(Math.round(S.db/5),i=>arr([-205+i*22,0,150],[-205+i*22,0,108],"bad"))];
         return {B:[co,br,bu],W,L:[under(co,S.nt+"회 코일"),above(br,f1(e,2)+" V",{tone:"sun"}),under(bu,"전구 밝기")],V:[[0,-140,180]]};
       }},
      {n:"코일 돌리기",k:"직접 해보기",h:"자석 대신 코일을 돌려도 돼요",legend:SIM,
       b:`<p>고른 자기장 속에서 코일을 돌리면 통과하는 면적이 바뀌어 <b>자기 선속</b>이 계속 변해요. 각도에 따라 전압이 어떻게 달라질까요?</p>`,
       c:S=>{ const a=Math.round(S.rotA)%360, fl=rotFlux(S), e=rotEmf(S); return ctl(range("코일 각도","rotA",a,0,360,15,a+"°","0°","360°")+playBtn("spin","계속 돌리기",16))+`<p>선속 <b>${f1(fl,1)} mWb</b>, 유도 전압 <b>${f1(e,1)} V</b>. ${e<1?"선속은 가장 크지만 순간 변화율이 0이라 전압이 0이에요.":e>11?"선속이 0을 지나는 순간 가장 빨리 변해 전압이 최대예요.":"반 바퀴마다 방향이 뒤집혀 교류가 돼요."}</p>`; },
       r:`물이나 증기로 이 코일을 계속 돌리는 기계가 발전기예요. 발전소와 송전은 power 앱에서 자세히 다뤄요.`,
       hud:S=>[["각도",Math.round(S.rotA)%360+"°",0],["선속",f1(rotFlux(S),1)+" mWb",0],["유도 전압",f1(rotEmf(S),1)+" V",1]],
       scene:S=>{
         const rad=S.rotA*Math.PI/180, ca=Math.cos(rad), sa=Math.sin(rad), e=rotEmf(S);
         const nP={id:"rn",x:-245,y:-38,z:20,w:66,d:76,h:126,tone:"bad",face:"N",fs:28};
         const sP={id:"rs",x:179,y:-38,z:20,w:66,d:76,h:126,tone:"acc",face:"S",fs:28};
         const bu=part("em4Bulb","rbulb",210,145,{glow:e/12});
         const rx=62*sa, rz=62*ca, zc=83;
         const loop=[[rx,-56,zc+rz],[rx,56,zc+rz],[-rx,56,zc-rz],[-rx,-56,zc-rz],[rx,-56,zc+rz]];
         const W=[...[48,83,118].map(z=>arr([-160,0,z],[160,0,z],"acc")),ln(loop,"sun thick",0,1),ln([[0,56,zc],[0,145,zc],[175,145,25]],"solid")];
         return {B:[nP,sP,bu],W,L:[{id:"rfl",x:0,y:-50,z:168,dy:-18,text:`선속 ${f1(rotFlux(S),1)} mWb`,tone:"mute"},under(bu,`전압 ${f1(e,1)} V`,{tone:"sun"})],V:[[0,0,185],[240,160,0]]};
       }},
      {n:"도선 밀기",k:"직접 해보기",h:"넓이가 커져도 전압이 생겨요",legend:SIM,
       b:`<p>0.5 T 자기장 위에 놓인 레일에서 길이 <b>0.4 m</b> 금속 막대를 밀어요. 고리 넓이가 커지는 만큼 전압 <b>ε = BLv</b>가 생겨요.</p>`,
       c:S=>{ const e=motEmf(S), cur=e/2; return ctl(range("막대 속도","barV",S.barV,1,5,1,S.barV+" m/s","1 m/s","5 m/s"))+`<p>0.5 T × 0.4 m × ${S.barV} m/s = <b>${f1(e,2)} V</b>. 저항이 2 Ω이면 전류 <b>${f1(cur,2)} A</b>가 흘러요.</p>`; },
       r:`자석이 움직이지 않아도 도선이 자기장을 가로지르면 전자가 로런츠 힘을 받아 한쪽으로 밀려요.`,
       hud:S=>[["속도",S.barV+" m/s",0],["유도 전압",f1(motEmf(S),2)+" V",1],["전류 (2 Ω)",f1(motEmf(S)/2,2)+" A",1]],
       scene:S=>{
         const e=motEmf(S), mx=-30+S.barV*36;
         const bu=part("em4Bulb","mbulb",-225,0,{glow:e/1.0});
         const bar={id:"mrod",x:mx-10,y:-90,z:12,w:20,d:180,h:24,tone:"sun"};
         const W=[
           ln([[-185,-78,20],[185,-78,20]],"solid thick"),
           ln([[-185,78,20],[185,78,20]],"solid thick"),
           ln([[-185,-78,20],[-185,78,20]],"solid thick"),
           ...[-110,-20,70].flatMap(x=>[-42,42].map(y=>arr([x,y,2],[x,y,88],"acc"))),
           arr([mx+12,0,34],[mx+26+S.barV*18,0,34],"bad")
         ];
         return {B:[bu,bar],W,L:[under(bu,`${f1(e,2)} V · ${f1(e/2,2)} A`,{tone:"sun"}),{id:"mbv",x:mx,y:-95,z:42,dy:-22,text:`밀기 ${S.barV} m/s`,tone:"bad"},{id:"mbf",x:-110,y:-110,z:95,dy:-18,text:"자기장 0.5 T",tone:"mute"}],V:[[210,0,100]]};
       }}
    ]
  });
}

/* ───── LENZ: 막으려는 방향 (7단계) ───── */
const LENZ=(()=>{
  const ln=(p,tone="solid",arrow=0,over=0)=>({p,tone,arrow,over});
  const arr=(a,b,tone="acc")=>ln([a,b],tone,1,1);
  const tau=2*Math.PI;
  const ring=(r,z,dir=1,start=0,span=tau)=>seq(49,i=>{ const a=start+dir*span*i/48; return [r*Math.cos(a),-r*Math.sin(a),z]; });
  // 관 낙하 시간(1 m): 플라스틱 자유낙하 0.45 s, 알루미늄·구리는 전도율 비 반영 모형
  const TUBES=[["플라스틱",0.45,"ghost","부도체라 전류가 안 생겨요."],["알루미늄",2.6,"steel","와전류가 자석을 위로 떠받쳐요."],["구리",4.0,"sun","전기가 더 잘 통해 훨씬 느려져요."]];
  const CASES_Q=[
    {pole:0,dir:0,ans:0,txt:"N극이 아래를 향한 채 코일로 다가와요."},
    {pole:0,dir:1,ans:1,txt:"N극이 아래를 향한 채 코일에서 멀어져요."},
    {pole:1,dir:0,ans:1,txt:"S극이 아래를 향한 채 코일로 다가와요."},
    {pole:1,dir:1,ans:0,txt:"S극이 아래를 향한 채 코일에서 멀어져요."}
  ];
  const indPole=(pole,dir)=>((pole===0&&dir===0)||(pole===1&&dir===1))?"N":"S";
  const ek=spd=>0.5*1600*(spd/3.6)**2/1000;

  return {id:"lenz",title:"막으려는 방향",sub:"유도 전류는 왜 늘 지금 일어나려는 변화를 방해할까요?",legend:EX,key:"렌츠의 법칙 와전류 회생 제동 에너지 보존 유도 가열",
    init:()=>({step:0,pole:0,dir:0,tube:1,drop:0,law:0,slit:0,spd:72,reg:1,qn:0,ans:-1}),
    enter:S=>{ S.drop=0; if(S.step===6) S.ans=-1; },
    changed:(S,k)=>{ if(k==="tube") S.drop=0; if(k==="qn") S.ans=-1; },
    acts:{fall:(S,dt)=>{
      const t=TUBES[S.tube][1];
      if(S.drop>=1) S.drop=0;
      S.drop=Math.min(1,S.drop+dt/t);
      if(S.drop>=1) return false;
    }},
    goals:[["변화를 막는 렌츠의 법칙",0],["유도 극과 전류 방향 정하기",1],["금속 관 속 느린 낙하",2],["에너지 보존과 와전류",3],["회생 제동과 방향 맞히기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["자석","N극 접근",0],["코일 윗면","N극 (밀어냄)",1]];
      if(s===1){ const p=indPole(S.pole,S.dir); return [["코일 윗면",p+"극",1],["위에서 본 전류",p==="N"?"반시계":"시계",1]]; }
      if(s===2) return [["관 재료",TUBES[S.tube][0],0],["1 m 낙하 시간",TUBES[S.tube][1].toFixed(2)+"초",1]];
      if(s===3) return [["결과",S.law?"무한 가속 (모순)":"에너지 보존",1]];
      if(s===4) return [["금속판",S.slit?"빗살 홈":"통째 판",0],["제동 힘",S.slit?"아주 약함":"강함",1]];
      if(s===5){ const e=ek(S.spd), sv=S.reg?e*.65:0; return [["운동 에너지",num(e)+" kJ",0],["회수 전기",num(sv)+" kJ",1]]; }
      const q=CASES_Q[S.qn]; return [["문제",`${S.qn+1} / 4`,0],["판정",S.ans<0?"고르세요":S.ans===q.ans?"정답!":"다시 생각",1]];
    },
    steps:[
      {n:"변화 반대",k:"개념",h:"자석의 움직임을 늘 방해해요",
       b:`<p>코일에 자석을 들이밀면 코일은 마치 청개구리처럼 <b>변화를 막는 쪽</b>으로 전류를 흘려요. 이것이 <b>렌츠의 법칙</b>이에요.</p><p>N극이 다가오면 코일 윗면도 N극을 만들어 밀어내요. 멀어지면 S극이 되어 붙잡아요.</p>`,
       r:`유도 기전력 식 ε = −N(ΔΦ/Δt)의 마이너스(−) 부호가 바로 이 “변화를 막는 방향”을 뜻해요.`,
       scene:()=>{
         const mag=part("em4Magnet","lmag",-150,0,{w:124,d:52,h:52,horiz:1,flip:1});
         const co=part("em4Coil","lcoil",130,0,{turns:6,core:1,pole:"N"});
         const W=[arr([-72,0,26],[-15,0,26],"bad"),arr([58,0,26],[2,0,26],"acc")];
         return {B:[mag,co],W,L:[under(mag,"다가오는 N극"),above(co,"N극을 만들어 밀어요",{tone:"sun"}),under(co,"코일")]};
       }},
      {n:"극 정하기",k:"직접 해보기",h:"다가오면 밀고, 멀어지면 당겨요",
       b:`<p>자석의 극과 움직이는 방향을 바꿔 보세요. 코일 윗면에 생기는 극과, 위에서 본 전류 방향이 어떻게 정해질까요?</p>`,
       c:S=>{ const p=indPole(S.pole,S.dir); return ctl(picks("아래쪽 극","pole",["N극","S극"],S.pole)+picks("움직임","dir",["다가오기","멀어지기"],S.dir))+`<p>코일 윗면이 <b>${p}극</b>이 되어 ${S.dir?"붙잡아요":"밀어내요"}. 오른손 엄지를 ${p==="N"?"위로":"아래로"} 두면 전류는 위에서 볼 때 <b>${p==="N"?"반시계":"시계"}</b>예요.</p>`; },
       r:`순서는 늘 같아요. ① 원래 자기장 방향 ② 늘지 줄지 ③ 반대로 막는 유도 자기장 ④ 오른손 법칙.`,
       scene:S=>{
         const p=indPole(S.pole,S.dir), cw=p==="N"?1:-1;
         const mz=S.dir?200:142;
         const mag=part("em4Magnet","pmag",0,0,{z:mz,w:48,d:48,h:96,flip:S.pole});
         const co=part("em4Coil","pcoil",0,0,{turns:6,core:1,pole:p});
         const W=[
           arr([82,0,mz+(S.dir?20:72)],[82,0,mz+(S.dir?80:12)],"solid"),
           ln(ring(68,54,cw,-Math.PI/4-cw*.7,1.4),"acc",1,1),
           arr([0,0,108],[0,0,p==="N"?138:78],"acc")
         ];
         return {B:[co,mag],W,L:[above(mag,(S.pole?"S극":"N극")+(S.dir?" 후퇴":" 접근"),{tone:"sun"}),under(co,`윗면 ${p}극 · ${p==="N"?"반시계":"시계"}`,{tone:"ok"})],V:[[0,0,320],[0,0,-20]]};
       }},
      {n:"구리 관",k:"직접 해보기",h:"자석이 안 붙는 관에서 왜 느릴까요?",legend:"실제 전도율 비를 반영한 1 m 관 모형 계산이에요.",
       b:`<p>알루미늄과 구리는 자석에 붙지 않아요. 그런데 네오디뮴 자석을 관 속에 떨어뜨리면 마치 꿀 속처럼 <b>아주 천천히</b> 내려와요.</p>`,
       c:S=>ctl(picks("관 재료","tube",TUBES.map(t=>t[0]),S.tube)+GAP+playBtn("fall","자석 떨어뜨리기",16))+`<p>1 m를 내려가는 데 <b>${TUBES[S.tube][1].toFixed(2)}초</b> 걸려요. ${TUBES[S.tube][3]}</p>`,
       r:`자석 아래쪽 벽에는 밀어 올리는 전류가, 위쪽 벽에는 당겨 잡는 전류가 동시에 생겨 중력과 맞서요.`,
       scene:S=>{
         const t=TUBES[S.tube], mz=170*(1-S.drop)+12;
         const tube={id:"tube",...CYL,x:-54,y:-54,z:0,w:108,d:108,h:220,tone:S.tube===0?"ghost":S.tube===1?"dark":"sun"};
         const mag=part("em4Magnet","tmag",0,0,{z:mz,w:42,d:42,h:52});
         const bar=part("bar","tbar",185,0,{w:58,d:54,h:Math.max(12,t[1]*44),m:S.tube?"acc":"steel",grow:1});
         const W=S.tube?[ln(ring(64,Math.max(18,mz-8),1,0,4.8),"bad",1,1),ln(ring(64,Math.min(208,mz+56),-1,0,4.8),"acc",1,1)]:[];
         return {B:[tube,mag,bar],W,L:[{id:"tl",x:0,y:0,z:230,dy:-22,text:t[0]+" 관",tone:"sun"},above(bar,t[1].toFixed(2)+"초",{tone:S.tube?"ok":"mute"})],V:[[0,0,255],[210,0,0]]};
       }},
      {n:"에너지 보존",k:"직접 해보기",h:"반대 방향이면 어떤 일이 벌어질까요?",
       b:`<p>만약 다가오는 N극에 코일이 <b>S극</b>을 만들어 당겨 준다면 어떨까요? 두 가지 경우를 비교해 보세요.</p>`,
       c:S=>ctl(picks("유도 전류의 방향","law",["변화를 막는 쪽 (실제)","변화를 돕는 쪽 (가정)"],S.law))+`<p>${S.law?"자석이 스스로 빨려 들어가며 점점 빨라져요. 전류도 끝없이 커져 <b>공짜 에너지</b>가 생겨요. 자연에서는 불가능해요.":"밀어내는 힘을 이기고 손으로 밀어 준 <b>일</b>만큼 코일에 전기 에너지가 생겨요. 에너지가 꼭 맞게 보존돼요."}</p>`,
       r:`렌츠의 법칙은 새로운 우연이 아니라, 에너지 보존 법칙이 전기와 자기에서 나타난 모습이에요.`,
       scene:S=>{
         const mag=part("em4Magnet","emag",-200,0,{w:110,d:50,h:50,horiz:1,flip:1});
         const co=part("em4Coil","ecoil",0,0,{turns:6,core:1,pole:S.law?"S":"N"});
         const bu=part("em4Bulb","ebulb",205,0,{glow:S.law?1:0.7});
         const W=[arr([-130,0,25],[-62,0,25],S.law?"bad":"sun"),arr([-62,0,50],[-130,0,50],S.law?"bad":"acc"),link(co,bu)];
         return {B:[mag,co,bu],W,L:[under(mag,S.law?"저절로 무한 가속!":"손으로 밀어 일함",{tone:S.law?"bad":"mute"}),above(co,S.law?"당기는 S극 (모순)":"막는 N극",{tone:S.law?"bad":"sun"}),under(bu,S.law?"공짜 전기? 불가능":"일 = 전기 에너지",{tone:S.law?"bad":"ok"})]};
       }},
      {n:"와전류",k:"직접 해보기",h:"넓은 금속판엔 소용돌이가 생겨요",
       b:`<p>자석 사이를 지나는 금속판에는 물결처럼 도는 <b>와전류</b>가 생겨 움직임을 막아요. 판에 빗살 홈을 파면 어떻게 달라질까요?</p>`,
       c:S=>ctl(picks("알루미늄판 모양","slit",["통째 판","빗살 홈 판"],S.slit))+`<p>${S.slit?"홈이 전류가 도는 길을 끊어서 와전류가 아주 작아져요. 판이 <b>거의 저항 없이</b> 통과해요.":"넓은 판 전체에 큰 소용돌이 전류가 흘러 강한 제동 힘이 생겨요. 판이 <b>금방 멈춰 서요.</b>"}</p>`,
       r:`인덕션 가열판은 와전류로 냄비 바닥을 데우고, 변압기 철심은 반대로 얇은 판을 겹쳐 와전류 손실을 줄여요.`,
       scene:S=>{
         const nP={id:"wn",x:-165,y:-125,z:10,w:66,d:54,h:112,tone:"bad",face:"N",fs:26};
         const sP={id:"ws",x:-165,y:71,z:10,w:66,d:54,h:112,tone:"acc",face:"S",fs:26};
         const px=S.slit?95:-10;
         const B=[nP,sP];
         if(S.slit){
           for(let i=0;i<4;i++) B.push({id:"sl"+i,x:px+i*28,y:-16,z:18,w:18,d:32,h:98,tone:"sun"});
           B.push({id:"sltop",x:px,y:-16,z:116,w:102,d:32,h:18,tone:"sun"});
         } else {
           B.push({id:"sl0",x:px,y:-16,z:18,w:108,d:32,h:116,tone:"sun"});
         }
         const W=[arr([-132,-66,66],[-132,66,66],"acc"),...(S.slit?[arr([px+112,0,70],[px+178,0,70],"acc")]:[ln([[px+22,18,46],[px+86,18,46],[px+86,18,104],[px+22,18,104],[px+22,18,46]],"bad",1,1),arr([px-4,0,70],[px-68,0,70],"bad")])];
         return {B,W,L:[{id:"wl1",x:-132,y:-98,z:125,dy:-20,text:"자석 사이",tone:"mute"},{id:"wl2",x:px+54,y:24,z:0,dy:36,text:S.slit?"전류 길 끊김 · 잘 통과":"큰 와전류 · 금방 멈춤",tone:S.slit?"ok":"bad"}],V:[[240,0,140],[-175,125,0]]};
       }},
      {n:"회생 제동",k:"직접 해보기",h:"브레이크로 배터리를 채워요",legend:"1,600 kg 차량, 회생 회수율 65%를 가정한 계산이에요.",
       b:`<p>전기차가 속도를 줄일 때 모터가 발전기 역할을 해요. 유도 전류가 만드는 <b>방해 힘</b>으로 바퀴를 늦추면서 전기를 회수해요.</p>`,
       c:S=>{ const e=ek(S.spd), sv=S.reg?e*.65:0, ht=e-sv; return ctl(range("달리던 속도","spd",S.spd,36,108,18,S.spd+" km/h","36 km/h","108 km/h")+picks("브레이크 방식","reg",["마찰 제동","회생 제동"],S.reg))+`<p>운동 에너지 ${num(e)} kJ 중 ${S.reg?`<b>${num(sv)} kJ</b>을 배터리에 저장하고 ${num(ht)} kJ만 열로 빠져요.`:`<b>${num(ht)} kJ</b>이 모두 브레이크 열로 사라져요.`}</p>`; },
       r:`고속열차와 엘리베이터에도 쓰여요. 배터리와 모터의 자세한 원리는 ev 앱에서 배워요.`,
       scene:S=>{
         const e=ek(S.spd), sv=S.reg?e*.65:0, ht=e-sv;
         const wh=part("em4Coil","rwh",-210,0,{turns:5,core:1,pole:S.reg?"N":""});
         const bS=part("bar","rsv",150,-105,{w:74,d:62,h:Math.max(6,sv*.25),m:S.reg?"green":"off",grow:1});
         const bH=part("bar","rht",150,105,{w:74,d:62,h:Math.max(6,ht*.25),m:"bad",grow:1});
         const W=[{...link(wh,bS),flow:S.reg?go2(1.2,"green",3):null},{...link(wh,bH),flow:go2(S.reg?2.4:1.0,"bad",S.reg?1:3)}];
         return {B:[wh,bS,bH],W,L:[under(wh,`${S.spd} km/h 바퀴`),above(bS,`배터리 회수 ${num(sv)} kJ`,{tone:S.reg?"ok":"mute"}),under(bH,`열 손실 ${num(ht)} kJ`,{tone:S.reg?"mute":"bad"})],V:[[150,-105,190],[150,105,190]]};
       }},
      {n:"방향 맞히기",k:"직접 해보기",h:"전류는 어느 쪽으로 흐를까요?",
       b:`<p>네 가지 상황에서 유도 전류의 방향을 직접 맞혀 보세요. 코일 <b>윗면이 무슨 극</b>이 되어야 변화를 막는지 먼저 떠올려요.</p>`,
       c:S=>{ const q=CASES_Q[S.qn], ok=S.ans===q.ans; return ctl(picks("상황","qn",["1번","2번","3번","4번"],S.qn)+picks("위에서 본 전류","ans",["반시계 (윗면 N)","시계 (윗면 S)"],S.ans))+`<p>${q.txt} ${S.ans<0?"방향을 골라 보세요.":ok?"<b>맞아요!</b> 변화를 막는 쪽이에요.":"<b>아쉬워요.</b> 다가오면 같은 극으로 밀고, 멀어지면 다른 극으로 당겨요."}</p>`; },
       scene:S=>{
         const q=CASES_Q[S.qn], ok=S.ans===q.ans, showP=S.ans>=0?(S.ans===0?"N":"S"):"";
         const mz=q.dir?198:142;
         const mag=part("em4Magnet","qmag",0,0,{z:mz,w:48,d:48,h:96,flip:q.pole});
         const co=part("em4Coil","qcoil",0,0,{turns:6,core:1,pole:showP});
         const cw=S.ans===0?1:-1;
         const W=[arr([82,0,mz+(q.dir?20:72)],[82,0,mz+(q.dir?80:12)],"solid"),...(S.ans>=0?[ln(ring(68,54,cw,-Math.PI/4-cw*.7,1.4),ok?"acc":"bad",1,1)]:[])];
         return {B:[co,mag],W,L:[above(mag,(q.pole?"S극":"N극")+(q.dir?" 멀어짐":" 다가옴"),{tone:"sun"}),under(co,S.ans<0?"전류 방향은?":ok?"정답!":"다시 생각해 봐요",{tone:S.ans<0?"mute":ok?"ok":"bad"})],V:[[0,0,315],[0,0,-20]]};
       }}
    ]
  };
})();

/* ───── XFMR: 전압을 바꾸는 상자 (7단계) ───── */
const XFMR=(()=>{
  const ln=(p,tone="solid",arrow=0,over=0)=>({p,tone,arrow,over});
  const arr=(a,b,tone="acc")=>ln([a,b],tone,1,1);
  const f1=(v,d=1)=>Number(v.toFixed(d));
  const KVS=[10,50,154,345];
  const RAT=[0.5,1,2,4];
  const DEVS=[
    ["휴대폰 충전기",5,"44 : 1 강압","phone","낮은 전압으로 안전하게 충전해요."],
    ["노트북 어댑터",20,"11 : 1 강압","laptop","충전기 안에서 전압을 낮춘 뒤 직류로 바꿔요."],
    ["전자레인지 내부",2200,"1 : 10 승압","safe","마이크로파를 만드는 부품에 높은 전압이 필요해요."]
  ];
  const MISS=[["초인종",22],["실험 조명",110],["네온사인",660]];
  // 10 MW 송전, 전선 저항 5 Ω
  const txCalc=k=>{ const v=KVS[k]*1e3, I=1e7/v, loss=I*I*5, pctL=loss/1e7*100; return {I,lossKw:loss/1e3,pctL}; };
  const coreBoxes=(x0=0)=>[
    {id:"cb",x:x0-135,y:-24,z:0,w:270,d:48,h:24,tone:"dark"},
    {id:"ct",x:x0-135,y:-24,z:124,w:270,d:48,h:24,tone:"dark"}
  ];

  return {id:"transformer",title:"전압을 바꾸는 상자",sub:"코일 두 개와 철심으로 전압을 자유롭게 높이고 낮춰요.",legend:SIM,key:"변압기 1차 코일 2차 코일 교류 승압 강압 송전 손실",
    init:()=>({step:0,ac:1,ph:0,n1:200,n2:400,rat:2,kv:2,dev:0,mis:0,tn1:500,tn2:500}),
    enter:S=>{ S.ph=0; if(S.step===6){ S.tn1=400; S.tn2=400; } },
    changed:(S,k)=>{ if(k==="mis"){ S.tn1=400; S.tn2=400; } },
    acts:{osc:(S,dt)=>{ S.ph=(S.ph+dt*1.4)%1; }},
    goals:[["철심으로 선속 공유하기",0],["교류만 변압되는 까닭",1],["감은 수 비와 전압·전류",2],["고압 송전의 손실 계산",4],["생활 속 변압기와 설계",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["구조","코일 2개 + 철심",0],["전선 연결","없음 (자기장 연결)",1]];
      if(s===1) return [["입력",S.ac?"교류 (AC)":"직류 (DC)",0],["출력 전압",S.ac?"변함 (불 켜짐)":"0 V (꺼짐)",1]];
      if(s===2){ const v2=100*S.n2/S.n1; return [["입력","100 V",0],["출력",f1(v2)+" V",1]]; }
      if(s===3){ const k=RAT[S.rat]; return [["출력 전압",f1(120*k)+" V",1],["출력 전류",f1(1/k,2)+" A",1],["전력","120 W",0]]; }
      if(s===4){ const c=txCalc(S.kv); return [["전류",f1(c.I,1)+" A",0],["열 손실",f1(c.lossKw,1)+" kW",1]]; }
      if(s===5) return [["입력","220 V",0],["필요 전압",num(DEVS[S.dev][1])+" V",1]];
      const v2=220*S.tn2/S.tn1, tgt=MISS[S.mis][1];
      return [["목표",tgt+" V",0],["현재 출력",f1(v2)+" V",1]];
    },
    steps:[
      {n:"두 코일",k:"개념",h:"전선이 닿지 않아도 전기를 건네요",legend:EX,
       b:`<p>네모난 철심 양쪽에 코일을 따로 감은 장치가 <b>변압기</b>예요. 두 코일은 전선으로 이어져 있지 않아요.</p><p>왼쪽 <b>1차 코일</b>이 만든 자기 선속이 철심을 타고 돌아 오른쪽 <b>2차 코일</b>을 통과해요.</p>`,
       r:`철심은 자기장이 밖으로 새지 않게 모아 주는 고속도로 역할을 해요.`,
       scene:()=>{
         const c1=part("em4Coil","xc1",-105,0,{z:22,w:92,d:92,h:104,turns:5,core:1});
         const c2=part("em4Coil","xc2",105,0,{z:22,w:92,d:92,h:104,turns:7,core:1});
         const W=[{p:[[-105,0,136],[105,0,136],[105,0,12],[-105,0,12],[-105,0,136]],tone:"acc",over:1,flow:go2(2.2,"sun",4)}];
         return {B:[...coreBoxes(0),c1,c2],W,L:[under(c1,"1차 코일 (입력)"),{id:"xc",x:0,y:0,z:155,dy:-22,text:"철심 속 자기 선속",tone:"sun"},under(c2,"2차 코일 (출력)")]};
       }},
      {n:"교류만 가능",k:"직접 해보기",h:"건전지(직류)를 연결하면 어떻게 될까요?",legend:EX,
       b:`<p>유도 전압은 자기 선속이 <b>변할 때만</b> 생겨요. 방향이 일정한 직류와 계속 바뀌는 교류를 비교해 보세요.</p>`,
       c:S=>ctl(picks("입력 전원","ac",["직류 (건전지)","교류 (콘센트)"],S.ac)+GAP+playBtn("osc","흐름 보기",16))+`<p>${S.ac?"교류는 전류가 계속 바뀌어 선속도 흔들려요. 2차 코일에 <b>전압이 계속 유도</b>돼 전구가 켜져요.":"직류는 켠 직후에만 잠깐 변하고 곧 일정해져요. 선속 변화가 0이라 2차 코일은 <b>0 V</b>예요."}</p>`,
       r:`전력망에 직류 대신 교류가 널리 쓰이게 된 결정적 이유 중 하나가 바로 변압기로 전압을 쉽게 바꿀 수 있어서예요.`,
       scene:S=>{
         const wave=seq(14,i=>S.ac?.5+.4*Math.sin(i*.9+S.ph*6.28):.75);
         const m=part("monitor","xmon",-245,0,{w:110,d:54,h:96,data:wave,st:S.ac?"ok":"busy"});
         const c1=part("em4Coil","ac1",-45,0,{w:84,d:84,h:96,turns:5,core:1,pole:S.ac?(Math.sin(S.ph*6.28)>=0?"N":"S"):""});
         const c2=part("em4Coil","ac2",65,0,{w:84,d:84,h:96,turns:5,core:1});
         const bu=part("em4Bulb","abulb",235,0,{glow:S.ac?.85:0});
         const W=[{...link(m,c1),flow:S.ac?go2(1.4,"sun",2):null},{...link(c2,bu),flow:S.ac?go2(1.4,"sun",2):null}];
         return {B:[m,c1,c2,bu],W,L:[under(m,S.ac?"교류 입력":"직류 입력"),{id:"xac",x:10,y:0,z:104,dy:-22,text:S.ac?"선속 계속 변함":"선속 변화 0",tone:S.ac?"ok":"bad"},under(bu,S.ac?"불 켜짐":"0 V (꺼짐)",{tone:S.ac?"sun":"mute"})]};
       }},
      {n:"전압 비",k:"직접 해보기",h:"감은 수 비가 곧 전압 비예요",
       b:`<p>두 코일이 같은 자기 선속 변화를 겪으니 <b>한 바퀴마다 생기는 전압</b>이 같아요. 그래서 <b>V₂ / V₁ = N₂ / N₁</b>이에요.</p>`,
       c:S=>{ const v2=100*S.n2/S.n1; return ctl(pickN("1차 코일 (N₁)","n1",[100,200,400],S.n1,"회")+GAP+range("2차 코일 (N₂)","n2",S.n2,100,800,100,S.n2+"회","100회","800회"))+`<p>100 V × (${S.n2} ÷ ${S.n1}) = <b>${f1(v2)} V</b>예요. ${v2>100?"전압을 높이는 <b>승압</b> 변압기예요.":v2<100?"전압을 낮추는 <b>강압</b> 변압기예요.":"감은 수가 같아 전압도 같아요."}</p>`; },
       r:`손실과 새는 자기장이 없는 이상적인 변압기 공식이에요. 실제 대형 변압기 효율은 98~99%에 이르러요.`,
       scene:S=>{
         const v2=100*S.n2/S.n1;
         const b1=part("bar","vb1",-235,0,{w:54,d:50,h:44,m:"navy",grow:1});
         const c1=part("em4Coil","vc1",-85,0,{z:20,w:88,d:88,h:100,turns:Math.max(3,Math.round(S.n1/55)),core:1});
         const c2=part("em4Coil","vc2",85,0,{z:20,w:88,d:88,h:100,turns:Math.max(3,Math.round(S.n2/90)),core:1});
         const b2=part("bar","vb2",235,0,{w:54,d:50,h:Math.max(12,Math.min(200,v2*.36)),m:"sun",grow:1});
         return {B:[b1,...coreBoxes(0),c1,c2,b2],L:[above(b1,"입력 100 V",{tone:"mute"}),under(c1,S.n1+"회"),under(c2,S.n2+"회"),above(b2,`출력 ${f1(v2)} V`,{tone:"sun"})],V:[[240,0,220]]};
       }},
      {n:"전류는 반대",k:"직접 해보기",h:"전압이 두 배면 전류는 절반이에요",
       b:`<p>변압기는 에너지를 새로 만들지 않아요. 들어오는 전력과 나가는 전력이 같아(<b>V₁I₁ = V₂I₂</b>) 전압이 오르면 전류는 줄어요.</p>`,
       c:S=>{ const k=RAT[S.rat], v2=120*k, i2=1/k; return ctl(picks("감은 수 비 (N₂ / N₁)","rat",["0.5배","1배","2배","4배"],S.rat))+`<p>입력 120 V × 1 A = 120 W<br>출력 <b>${f1(v2)} V × ${f1(i2,2)} A = 120 W</b>. ${k>1?"전압을 높인 대신 전류가 줄었어요.":k<1?"전압을 낮춘 대신 전류가 커졌어요.":"둘 다 같아요."}</p>`; },
       r:`전류가 큰 쪽 코일은 열을 견디려고 더 굵은 구리선을 감아요.`,
       scene:S=>{
         const k=RAT[S.rat], v2=120*k, i2=1/k;
         const v1b=part("bar","iv1",-230,-50,{w:46,d:44,h:48,m:"acc",grow:1});
         const i1b=part("bar","ii1",-230,60,{w:46,d:44,h:52,m:"sun",grow:1});
         const xf=part("em4Coil","ixf",0,0,{w:92,d:92,h:96,turns:6,core:1});
         const v2b=part("bar","iv2",230,-50,{w:46,d:44,h:Math.min(190,48*k),m:"acc",grow:1});
         const i2b=part("bar","ii2",230,60,{w:46,d:44,h:Math.min(180,52*i2),m:"sun",grow:1});
         const W=[link(v1b,xf),link(xf,v2b)];
         return {B:[v1b,i1b,xf,v2b,i2b],W,L:[above(v1b,"120 V",{tone:"mute"}),under(i1b,"1 A",{tone:"mute"}),under(xf,"전력 120 W 동일",{tone:"ok"}),above(v2b,`${f1(v2)} V`,{tone:"sun"}),under(i2b,`${f1(i2,2)} A`,{tone:"sun"})],V:[[240,-50,210],[240,70,190]]};
       }},
      {n:"고압 송전",k:"직접 해보기",h:"왜 수십만 볼트로 전기를 보낼까요?",legend:"전력 10 MW를 저항 5 Ω 송전선으로 보내는 계산이에요.",
       b:`<p>전선에서 열로 새는 전력은 <b>I²R</b>이에요. 송전 전압을 높이면 전류 I가 줄고, 열 손실은 그 <b>제곱</b>으로 확 줄어요.</p>`,
       c:S=>{ const c=txCalc(S.kv); return ctl(picks("송전 전압","kv",KVS.map(v=>v+" kV"),S.kv))+`<p>전류 <b>${f1(c.I,1)} A</b> → 열 손실 <b>${f1(c.lossKw,1)} kW (${f1(c.pctL,2)}%)</b>. ${S.kv===0?"절반이 전선 열로 날아가요!":S.kv===1?"전압을 5배 올렸더니 손실이 25분의 1로 줄었어요.":"실제 송전망 전압이에요. 거의 손실 없이 도시에 닿아요."}</p>`; },
       r:`가정 근처 변압기에서 다시 220 V로 낮춰 써요. 발전소와 송전망은 power 앱에서 자세히 다뤄요.`,
       scene:S=>{
         const c=txCalc(S.kv);
         const g=part("tower","tgen",-255,0,{w:84,d:76,h:112,icon:"bolt",m:"acc"});
         const ls=part("bar","tloss",0,-130,{w:68,d:58,h:Math.max(8,Math.min(185,Math.sqrt(c.pctL)*24)),m:c.pctL>5?"bad":"green",grow:1});
         const ct=part("tower","tcity",255,0,{w:84,d:76,h:112,st:c.pctL>20?"bad":"ok"});
         const W=[{...link(g,ct),flow:go2(1.3,c.pctL>5?"bad":"sun",3)}];
         return {B:[g,ls,ct],W,L:[under(g,"발전소 10 MW"),above(ls,`열 손실 ${f1(c.pctL,2)}%`,{tone:c.pctL>5?"bad":"ok"}),under(ct,`전류 ${f1(c.I,1)} A`,{tone:"sun"})],V:[[0,-130,200]]};
       }},
      {n:"충전기 속",k:"직접 해보기",h:"220 V를 기기에 맞게 바꿔요",legend:EX,
       b:`<p>집 콘센트 전압은 220 V지만 기기마다 필요한 전압은 제각각이에요. 기기를 골라 필요한 감은 수 비를 보세요.</p>`,
       c:S=>{ const d=DEVS[S.dev]; return ctl(picks("기기","dev",DEVS.map(x=>x[0]),S.dev))+`<p>220 V → <b>${num(d[1])} V</b> (${d[2]}). ${d[4]}</p>`; },
       r:`요즘 스마트폰 충전기는 전기를 초당 수만 번씩 잘게 끊어 아주 작은 변압기 하나로 가볍게 만들어요.`,
       scene:S=>{
         const d=DEVS[S.dev];
         const src=part("breaker","csrc",-240,0,{open:0});
         const xf=part("em4Coil","cxf",0,0,{w:92,d:92,h:96,turns:S.dev===2?8:4,core:1});
         const dst=part(d[3],"cdst"+S.dev,240,0,d[3]==="safe"?{icon:"bolt",m:"bad"}:{icon:"bolt"});
         const W=[{...link(src,xf),flow:go2(1.4,"sun",2)},{...link(xf,dst),flow:go2(1.4,"green",2)}];
         return {B:[src,xf,dst],W,L:[under(src,"콘센트 220 V"),above(xf,d[2],{tone:"sun"}),under({...dst,id:"cdst"},`${num(d[1])} V`,{tone:"ok"})]};
       }},
      {n:"전압 맞추기",k:"직접 해보기",h:"목표 전압에 맞게 코일을 감아요",
       b:`<p>입력 전압은 <b>220 V</b>예요. 1차와 2차 코일 감은 수를 조절해 목표 전압을 정확히 맞춰 보세요.</p>`,
       c:S=>{ const tgt=MISS[S.mis][1], v2=220*S.tn2/S.tn1, ok=Math.abs(v2-tgt)<0.5; return ctl(picks("목표 기기","mis",MISS.map(m=>`${m[0]} (${m[1]} V)`),S.mis)+GAP+range("1차 감은 수 (N₁)","tn1",S.tn1,100,1000,100,S.tn1+"회","100","1000")+range("2차 감은 수 (N₂)","tn2",S.tn2,100,1000,100,S.tn2+"회","100","1000"))+`<p>220 × ${S.tn2} ÷ ${S.tn1} = <b>${f1(v2)} V</b>. ${ok?"<b>성공!</b> 목표 전압과 딱 맞아요.":v2>tgt?"전압이 너무 높아요. N₂를 줄이거나 N₁을 늘려요.":"전압이 부족해요. N₂를 늘리거나 N₁을 줄여요."}</p>`; },
       scene:S=>{
         const tgt=MISS[S.mis][1], v2=220*S.tn2/S.tn1, ok=Math.abs(v2-tgt)<0.5;
         const c1=part("em4Coil","mc1",-150,0,{w:88,d:88,h:96,turns:Math.max(3,Math.round(S.tn1/110)),core:1});
         const c2=part("em4Coil","mc2",10,0,{w:88,d:88,h:96,turns:Math.max(3,Math.round(S.tn2/110)),core:1});
         const bu=part("em4Bulb","mbulb",210,0,{glow:ok?1:v2>tgt?.95:.25});
         const W=[link(c1,c2),{...link(c2,bu),flow:go2(1.3,ok?"green":v2>tgt?"bad":"sun",2)}];
         return {B:[c1,c2,bu],W,L:[under(c1,`N₁ ${S.tn1}회`),under(c2,`N₂ ${S.tn2}회`),above(bu,ok?`성공! ${tgt} V`:`${f1(v2)} V (목표 ${tgt} V)`,{tone:ok?"ok":v2>tgt?"bad":"sun"})]};
       }}
    ]
  };
})();

/* ───── 기존 레슨 확장: KEEP["wave"] (5 → 8단계) ───── */
{
  const ln=(p,tone="solid",arrow=0,over=0)=>({p,tone,arrow,over});
  const arr=(a,b,tone="acc")=>ln([a,b],tone,1,1);
  const f1=(v,d=1)=>Number(v.toFixed(d));
  const tau=2*Math.PI;
  const C0=1/Math.sqrt(8.8541878128e-12*4*Math.PI*1e-7); // 299,792,458 m/s
  const MEDS=[["진공",1,"ghost"],["물",1.33,"acc"],["유리",1.5,"sun"],["다이아몬드",2.42,"dark"]];
  const SIGS=[
    ["AM 1 MHz",1e6,"300 m","축구장 3개","tower",1.2],
    ["FM 100 MHz",1e8,"3.0 m","승용차 길이","edge",2.0],
    ["Wi-Fi 2.4 GHz",2.4e9,"12.5 cm","스마트폰 크기","phone",3.2],
    ["적외선 300 THz",3e14,"1.0 μm","머리카락 1/70","chip",4.8],
    ["초록빛 550 THz",5.5e14,"545 nm","세균 크기","doc",6.2]
  ];
  const lamTxt=f=>{ const l=C0/f; return l>=1?f1(l,1)+" m":l>=1e-2?f1(l*100,1)+" cm":l>=1e-6?f1(l*1e6,1)+" μm":Math.round(l*1e9)+" nm"; };

  more(KEEP["wave"],{
    init:{med:0,sig:1,ea:2,dist:1},
    goals:[["상수로 구하는 빛의 속도",0],["실제 전파와 빛의 파장",1],["전자기파가 옮기는 에너지",2]],
    steps:[
      {n:"광속 계산",k:"직접 해보기",h:"전기·자기 상수로 빛 속도를 구해요",legend:"ε₀ = 8.854×10⁻¹², μ₀ = 4π×10⁻⁷으로 실제 계산했어요.",
       b:`<p>진공의 전기 상수(ε₀)와 자기 상수(μ₀)로 계산한 파동 속도는 <b>c = 1 / √(ε₀μ₀) ≈ 30만 km/s</b>예요. 물질 속에서는 느려져요.</p>`,
       c:S=>{ const [nm,n]=MEDS[S.med], v=C0/n; return ctl(picks("매질","med",MEDS.map(m=>`${m[0]} (n=${m[1]})`),S.med))+`<p>${nm} 속 빛의 속력은 초당 <b>${num(v/1000)} km</b> (진공의 ${Math.round(100/n)}%)예요. 진동수는 그대로라 파장이 1/${n}로 줄어요.</p>`; },
       r:`물질마다 속력이 달라 경계에서 빛이 꺾여요(굴절). 렌즈와 굴절은 optics 앱에서 자세히 다뤄요.`,
       hud:S=>{ const [nm,n]=MEDS[S.med]; return [["매질",nm,0],["속력",num(C0/n/1000)+" km/s",1]]; },
       scene:S=>{
         const [nm,n,tn]=MEDS[S.med];
         const pL=seq(65,i=>{ const x=-240+240*i/64; return [x,0,70*Math.sin(tau*(1.5*i/64))]; });
         const pR=seq(97,i=>{ const x=240*i/96; return [x,0,70*Math.sin(tau*(1.5*n*i/96))]; });
         const B=S.med?[{id:"mblk",x:0,y:-70,z:-80,w:245,d:140,h:160,tone:"ghost"}]:[];
         const W=[arr([-250,0,0],[260,0,0],"solid"),ln(pL,"acc",0,1),ln(pR,S.med?"sun":"acc",0,1)];
         return {B,W,L:[{id:"wv0",x:-125,y:0,z:98,dy:-22,text:"진공 30.0만 km/s",tone:"mute"},{id:"wv1",x:125,y:0,z:98,dy:-22,text:`${nm} ${(C0/n/1e7).toFixed(1)}만 km/s`,tone:"sun"}],V:[[-250,0,-85],[260,0,115]]};
       }},
      {n:"파장 계산",k:"직접 해보기",h:"전파부터 빛까지 c = λf로 계산해요",legend:"파장 차이는 줄여서 경향만 그렸어요.",
       b:`<p>모든 전자기파는 진공에서 같은 속력 c로 달려요. 진동수 f를 알면 파장 <b>λ = c / f</b>를 바로 구할 수 있어요.</p>`,
       c:S=>{ const s=SIGS[S.sig]; return ctl(picks("전자기파 고르기","sig",SIGS.map(x=>x[0]),S.sig))+`<p>파장은 약 <b>${lamTxt(s[1])}</b>예요. 대략 <b>${s[3]}</b>와 비슷해요. 진동수가 높을수록 파장이 짧아져요.</p>`; },
       r:`안테나는 보통 파장의 ¼~½ 크기로 만들어요. 전파에 정보를 싣는 방법은 signal 앱에서 다뤄요.`,
       hud:S=>[["종류",SIGS[S.sig][0],0],["파장 (λ = c/f)",lamTxt(SIGS[S.sig][1]),1]],
       scene:S=>{
         const s=SIGS[S.sig], cyc=s[5];
         const ptsW=seq(121,i=>{ const x=-250+310*i/120; return [x,0,66*Math.sin(tau*cyc*i/120)]; });
         const ref=part(s[4],"wref"+S.sig,195,0,{m:"sun"});
         const W=[arr([-260,0,0],[80,0,0],"solid"),ln(ptsW,"acc",0,1)];
         return {B:[ref],W,L:[{id:"wl0",x:-95,y:0,z:95,dy:-22,text:`파장 ${lamTxt(s[1])}`,tone:"sun"},under({...ref,id:"wref"},`비슷한 크기: ${s[3]}`)],V:[[-260,0,-80],[240,0,120]]};
       }},
      {n:"에너지 운반",k:"직접 해보기",h:"진폭이 두 배면 에너지는 네 배예요",legend:SIM,
       b:`<p>전자기파는 빈 공간을 건너 <b>에너지</b>를 옮겨요. 단위 면적당 세기는 진폭의 제곱에 비례하고, 거리 제곱에 반비례해요.</p>`,
       c:S=>{ const I=100*S.ea*S.ea/(S.dist*S.dist); return ctl(range("전기장 진폭","ea",S.ea,1,3,1,S.ea+"배","1배","3배")+range("떨어진 거리","dist",S.dist,1,3,1,S.dist+" m","1 m","3 m"))+`<p>받는 세기는 <b>${f1(I,1)} W/m²</b>예요. 진폭을 2배로 하면 4배가 되고, 거리가 2배 멀어지면 ¼로 줄어요.</p>`; },
       r:`태양빛이 지구를 데우고, 전자레인지가 음식을 데우는 것도 모두 전자기파가 실어 온 에너지 덕분이에요.`,
       hud:S=>[["진폭",S.ea+"배",0],["거리",S.dist+" m",0],["세기",f1(100*S.ea*S.ea/(S.dist*S.dist),1)+" W/m²",1]],
       scene:S=>{
         const I=100*S.ea*S.ea/(S.dist*S.dist), rx=-105+S.dist*105;
         const src=part("em4Bulb","esrc",-245,0,{glow:S.ea/3});
         const rcv=part("monitor","ercv",rx,0,{w:76,d:46,h:76,icon:"bolt",st:I>=100?"ok":"busy"});
         const bar=part("bar","epow",260,-120,{w:54,d:48,h:Math.max(8,Math.min(185,I*.22)),m:"sun",grow:1});
         const p=seq(81,i=>{ const x=-195+(rx-45+195)*i/80; return [x,0,46+22*S.ea*Math.sin(tau*2.5*i/80)]; });
         const W=[ln(p,"acc",0,1),arr([-195,0,46],[rx-48,0,46],"solid")];
         return {B:[src,rcv,bar],W,L:[under(src,`진폭 ${S.ea}배`),under(rcv,`거리 ${S.dist} m`),above(bar,`${f1(I,1)} W/m²`,{tone:"sun"})],V:[[270,-120,210],[-260,0,120]]};
       }}
    ]
  });
}

/* ───── MAXWELL: 네 줄 요약 (7단계) ───── */
const MAXWELL=(()=>{
  const ln=(p,tone="solid",arrow=0,over=0)=>({p,tone,arrow,over});
  const arr=(a,b,tone="acc")=>ln([a,b],tone,1,1);
  const f1=(v,d=2)=>Number(v.toFixed(d));
  const tau=2*Math.PI;
  const ring=(r,z,dir=1,start=0,span=tau)=>seq(49,i=>{ const a=start+dir*span*i/48; return [r*Math.cos(a),-r*Math.sin(a),z]; });
  const ringX=(x,r,dir=1)=>seq(49,i=>{ const a=dir*tau*i/48; return [x,r*Math.cos(a),55+r*Math.sin(a)]; });
  const LAWS=["1. 가우스 전기","2. 가우스 자기","3. 패러데이","4. 앙페르-맥스웰"];
  const MQ=[
    {t:"번개 구름 속 +전하에서 전기장이 뻗어 나와요.",a:0,why:"전하가 전기장의 출발점이라는 1번 가우스 전기 법칙이에요."},
    {t:"막대자석을 반으로 잘라도 N극만 따로 떨어지지 않아요.",a:1,why:"자기 홀극이 없어 자기장 선은 늘 닫혀 있다는 2번 가우스 자기 법칙이에요."},
    {t:"발전기 속에서 자석이 돌아가며 전기를 만들어요.",a:2,why:"변하는 자기장이 전기장을 유도한다는 3번 패러데이 법칙이에요."},
    {t:"전선이 없는 빈 공간에서도 변하는 전기장이 자기장을 만들어요.",a:3,why:"변위 전류를 더해 빛의 길을 연 4번 앙페르-맥스웰 법칙이에요."}
  ];

  return {id:"maxwell",title:"네 줄 요약",sub:"전기와 자기의 모든 원리를 맥스웰 방정식 네 줄로 모아 봐요.",legend:SIM,key:"맥스웰 방정식 가우스 법칙 패러데이 앙페르 변위 전류 빛",
    init:()=>({step:0,q:2,cuts:0,dbf:2,disp:1,mq:0,ma:-1,wt:0}),
    enter:S=>{ S.wt=0; if(S.step===4) S.ma=-1; },
    changed:(S,k)=>{ if(k==="mq") S.ma=-1; },
    acts:{cut:S=>{ S.cuts=(S.cuts+1)%3; }, wave:(S,dt)=>{ S.wt=(S.wt+dt*.45)%1; }},
    goals:[["1·2식: 전기장과 자기장의 모양",0],["3·4식: 서로를 만드는 두 장",2],["네 식을 현상과 짝짓기",4],["빛의 예언과 전자기 지도",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["안의 전하",(S.q>0?"+":"")+S.q+" μC",0],["전기 선속",S.q?f1(S.q*1.13,2)+"×10⁵":"0",1]];
      if(s===1) return [["조각 수",(1<<S.cuts)+"개",0],["닫힌 면 자기 선속","항상 0",1]];
      if(s===2) return [["자기장 변화율",(S.dbf>0?"+":"")+S.dbf+" T/s",0],["소용돌이 전기장",S.dbf?(S.dbf>0?"시계":"반시계"):"0",1]];
      if(s===3) return [["도선 전류","2 A",0],["판 사이 자기장",S.disp?"있음 (변위 전류)":"없음 (모순)",1]];
      if(s===4){ const q=MQ[S.mq]; return [["상황",`${S.mq+1} / 4`,0],["판정",S.ma<0?"고르세요":S.ma===q.a?"정답!":"다시 생각",1]]; }
      if(s===5) return [["방정식 예측","299,792 km/s",1],["측정된 빛 속력","약 300,000 km/s",1]];
      return [["방정식","4줄",0],["담긴 범위","전기 · 자기 · 빛",1]];
    },
    steps:[
      {n:"가우스 전기",k:"직접 해보기",h:"1식: 전하가 전기장의 출발점이에요",
       b:`<p>첫 번째 식은 <b>가우스 전기 법칙</b>이에요. 어떤 상자 표면을 빠져나가는 전기장 선의 알짜 양은 상자 안 <b>전하량</b>에만 비례해요.</p>`,
       c:S=>ctl(range("상자 안 전하","q",S.q,-3,3,1,(S.q>0?"+":"")+S.q+" μC","−3 μC","+3 μC"))+`<p>${S.q>0?`+전하에서 전기장이 사방으로 뻗어 나와요. 선속 +${f1(S.q*1.13,2)}×10⁵ N·m²/C예요.`:S.q<0?`−전하로 전기장이 사방에서 모여들어요. 선속 ${f1(S.q*1.13,2)}×10⁵ N·m²/C예요.`:"전하가 0이라 빠져나가는 알짜 선속도 0이에요."}</p>`,
       r:`상자를 크게 잡든 작게 잡든 안의 전하가 같으면 총 선속은 같아요. 여기서 쿨롱의 법칙도 자연스럽게 나와요.`,
       scene:S=>{
         const box={id:"gbox",x:-76,y:-76,z:0,w:152,d:152,h:152,tone:"ghost"};
         const ch={id:"gch",...CYL,x:-26,y:-26,z:50,w:52,d:52,h:52,tone:S.q>0?"sun":S.q<0?"acc":"dark",face:S.q>0?"+":S.q<0?"−":"0",fs:26};
         const W=[], L0=Math.abs(S.q)*36, sgn=Math.sign(S.q);
         if(sgn) for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
           const p1=[dx*38,dy*38,76+dz*38], p2=[dx*(56+L0),dy*(56+L0),76+dz*(56+L0)];
           W.push(arr(sgn>0?p1:p2,sgn>0?p2:p1,sgn>0?"sun":"acc"));
         }
         return {B:[box,ch],W,L:[{id:"gl1",x:0,y:0,z:188,dy:-20,text:S.q?`선속 ${S.q>0?"나감":"들어옴"} (${Math.abs(S.q)}배)`:"알짜 선속 0",tone:S.q?"sun":"mute"}],V:[[175,0,76],[-175,0,76],[0,0,220]]};
       }},
      {n:"가우스 자기",k:"직접 해보기",h:"2식: 자기에는 홀극이 없어요",legend:EX,
       b:`<p>두 번째 식은 <b>가우스 자기 법칙</b>이에요. 전하는 +만 따로 둘 수 있지만, 자석은 아무리 잘라도 늘 <b>N극과 S극이 한 쌍</b>이에요.</p>`,
       c:S=>ctl(act("cut",S.cuts===2?"하나로 합치기":"자석 반으로 자르기"))+`<p>지금 자석은 <b>${1<<S.cuts}개</b>예요. 닫힌 상자를 어떻게 감싸도 들어오는 자기장 선과 나가는 선의 수가 같아 합은 늘 <b>0</b>이에요.</p>`,
       r:`자기장 선은 시작점이나 끝점이 없이 늘 닫힌 고리를 그려요.`,
       scene:S=>{
         const n=1<<S.cuts, mw=n===1?220:n===2?116:64, gap=n===1?0:24, tot=n*mw+(n-1)*gap;
         const B=seq(n,i=>part("em4Magnet","cm"+i,-tot/2+mw/2+i*(mw+gap),0,{w:mw,d:50,h:50,horiz:1}));
         const box={id:"g2box",x:B[0].x-14,y:-44,z:-8,w:mw+28,d:88,h:76,tone:"ghost"};
         const W=[ln([[B[0].x+mw*.15,0,58],[B[0].x+mw*.15,0,104],[B[0].x+mw*.85,0,104],[B[0].x+mw*.85,0,58]],"acc",1,1)];
         return {B:[box,...B],W,L:[{id:"g2t",x:0,y:0,z:116,dy:-20,text:`조각 ${n}개 · 모두 N·S 한 쌍`,tone:"sun"},{id:"g2b",x:0,y:70,z:0,dy:26,text:"상자 안 자기 선속 합 = 0",tone:"ok"}]};
       }},
      {n:"패러데이",k:"직접 해보기",h:"3식: 변하는 자기장이 전기장을 만들어요",
       b:`<p>세 번째 식은 <b>패러데이 법칙</b>이에요. 자기장이 시간에 따라 변하면 그 둘레에 <b>소용돌이치는 전기장</b>이 생겨요.</p>`,
       c:S=>{ const emf=Math.abs(S.dbf)*0.0314; return ctl(range("자기장 변화율 (ΔB/Δt)","dbf",S.dbf,-3,3,1,(S.dbf>0?"+":"")+S.dbf+" T/s","감소","증가"))+`<p>${S.dbf?`반지름 10 cm 고리에 유도 기전력 <b>${f1(emf*1000,1)} mV</b>가 생겨요. 변화 방향을 뒤집으면 전기장도 거꾸로 돌아요.`:"자기장이 안 변하면 유도 전기장도 0이에요."}</p>`; },
       r:`전선이 없어도 빈 공간에 전기장이 먼저 생겨요. 거기에 전선을 놓으면 전류가 흐르는 거예요.`,
       scene:S=>{
         const d=Math.sign(S.dbf), m=Math.abs(S.dbf);
         const core={id:"fc",...CYL,x:-34,y:-34,z:0,w:68,d:68,h:150,tone:"ghost"};
         const W=[arr([0,0,d<0?140:10],[0,0,d<0?10:140],"bad")];
         if(d) for(const r of [64,104,142].slice(0,m)) W.push(ln(ring(r,75,-d,0,5.2),"acc",1,1));
         return {B:[core],W,L:[{id:"f3t",x:0,y:0,z:168,dy:-22,text:d?`변하는 자기장 → 전기장 고리 ${m}겹`:"변화 없음 → 전기장 0",tone:d?"sun":"mute"}],V:[[0,0,190],[160,0,75],[-160,0,75]]};
       }},
      {n:"앙페르-맥스웰",k:"직접 해보기",h:"4식: 변하는 전기장도 자기장을 만들어요",legend:EX,
       b:`<p>전류가 자기장을 만든다는 앙페르 법칙은 충전 중인 콘덴서 사이에서 막혔어요. 맥스웰은 <b>변하는 전기장</b>(변위 전류)을 더해 빈틈을 메웠어요.</p>`,
       c:S=>ctl(picks("콘덴서 판 사이","disp",["도선 전류만 생각","맥스웰의 변위 전류 포함"],S.disp))+`<p>${S.disp?"판 사이에 전선은 없지만 전기장이 빠르게 커지며 <b>똑같은 자기장</b>을 만들어요. 앞뒤가 완벽히 이어져요.":"전선이 끊긴 판 사이만 갑자기 자기장이 0이 되는 <b>모순</b>이 생겨요."}</p>`,
       r:`3식(변하는 B→E)과 4식(변하는 E→B)이 짝을 이루면서 전자기파가 탄생할 무대가 완성됐어요.`,
       scene:S=>{
         const p1={id:"cp1",x:-56,y:-64,z:0,w:14,d:128,h:110,tone:"dark"};
         const p2={id:"cp2",x:42,y:-64,z:0,w:14,d:128,h:110,tone:"dark"};
         const W=[
           ln([[-245,0,55],[-56,0,55]],"sun thick"),ln([[56,0,55],[245,0,55]],"sun thick"),
           arr([-215,0,55],[-130,0,55],"sun"),arr([130,0,55],[215,0,55],"sun"),
           ...[-30,0,30].map(y=>arr([-38,y,55],[38,y,55],"acc")),
           ln(ringX(-145,56,1),"acc",1,1),
           ...(S.disp?[ln(ringX(0,66,1),"bad",1,1)]:[])
         ];
         return {B:[p1,p2],W,L:[{id:"am1",x:-155,y:0,z:124,dy:-20,text:"전류의 자기장",tone:"mute"},{id:"am2",x:0,y:0,z:138,dy:-22,text:S.disp?"변하는 E → 자기장 생성!":"판 사이 모순!",tone:S.disp?"ok":"bad"}],V:[[255,0,120],[-255,0,120]]};
       }},
      {n:"네 식 짝짓기",k:"직접 해보기",h:"현상마다 어떤 법칙이 숨어 있을까요?",legend:EX,
       b:`<p>네 가지 친숙한 장면을 골라, 어떤 맥스웰 방정식이 설명하는지 짝지어 보세요.</p>`,
       c:S=>{ const q=MQ[S.mq], ok=S.ma===q.a; return ctl(picks("현상","mq",["번개 구름","자른 자석","발전기","빈 공간 자기장"],S.mq)+picks("법칙","ma",LAWS,S.ma))+`<p>${q.t}</p><p>${S.ma<0?"어울리는 법칙을 골라 보세요.":ok?`<b>맞아요!</b> ${q.why}`:"<b>다시 생각해 봐요.</b> 무엇이 무엇을 만드는지 떠올려 보세요."}</p>`; },
       scene:S=>{
         const q=MQ[S.mq], ok=S.ma===q.a;
         const B=seq(4,i=>({id:"law"+i,x:-245+i*145,y:-36,z:0,w:96,d:72,h:S.ma===i?(ok?110:56):66,face:String(i+1),fs:28,tone:S.ma===i?(ok?"acc":"bad"):"sun"}));
         const short=["가우스 전기","가우스 자기","패러데이","앙페르-맥스웰"];
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,short[i],{tone:S.ma===i?(ok?"ok":"bad"):"mute"})),V:[[0,0,145]]};
       }},
      {n:"빛의 예언",k:"직접 해보기",h:"종이 위 계산에서 빛이 나타났어요",legend:"ε₀, μ₀으로 계산한 파동 속력이 실제 광속과 일치해요.",
       b:`<p>맥스웰이 3식과 4식을 합쳐 풀자, 전기장과 자기장이 서로를 낳으며 퍼지는 파동이 나왔어요. 그 속도를 계산했더니 놀라운 숫자가 떴어요.</p>`,
       c:()=>ctl(playBtn("wave","파동 퍼뜨리기",16))+`<p>방정식 속력 <b>299,792 km/s</b>, 당시 빛의 측정 속력 약 <b>300,000 km/s</b>. 맥스웰은 “<b>빛도 전자기파</b>”라고 선언했어요.</p>`,
       r:`20여 년 뒤 헤르츠가 실험실에서 전파를 만들고 받아 내면서 맥스웰의 예언이 증명됐어요.`,
       scene:S=>{
         const W=[arr([-250,0,0],[255,0,0],"solid")];
         const pE=seq(121,i=>{ const x=-240+480*i/120; return [x,0,76*Math.sin(tau*(2*i/120-S.wt))]; });
         const pB=seq(121,i=>{ const x=-240+480*i/120; return [x,76*Math.sin(tau*(2*i/120-S.wt)),0]; });
         W.push(ln(pE,"acc",0,1),ln(pB,"sun",0,1));
         for(let i=8;i<120;i+=16){
           if(Math.abs(pE[i][2])>18) W.push(arr([pE[i][0],0,0],pE[i],"acc"));
           if(Math.abs(pB[i][1])>18) W.push(arr([pB[i][0],0,0],pB[i],"sun"));
         }
         return {B:[],W,L:[{id:"ml1",x:-120,y:0,z:105,dy:-20,text:"계산 299,792 km/s",tone:"sun"},{id:"ml2",x:120,y:0,z:105,dy:-20,text:"빛과 같은 속력!",tone:"ok"}],V:[[-250,-85,95],[255,85,-95]]};
       }},
      {n:"하나의 지도",k:"개념",h:"모든 전기와 자기가 네 줄에 담겨요",legend:EX,
       b:`<p>정전기, 자석, 발전기, 무선 통신과 빛까지 따로 보이던 현상들이 맥스웰 방정식 <b>네 줄</b>로 하나로 이어졌어요.</p><p>여기에 전하가 받는 힘 <b>로런츠 힘</b>을 더하면 고전 전자기학의 전체 지도가 완성돼요.</p>`,
       r:`이 네 식은 통신(signal), 발전(power), 광학(optics) 앱의 모든 기술 아래에 깔려 있는 공통 뼈대예요.`,
       scene:()=>{
         const p1=part("pad","m1",-180,-95,{w:145,d:105,h:28,m:"sun",text:"1식 전기",fs:15});
         const p2=part("pad","m2",180,-95,{w:145,d:105,h:28,m:"acc",text:"2식 자기",fs:15});
         const p3=part("pad","m3",-180,95,{w:145,d:105,h:28,m:"green",text:"3식 유도",fs:15});
         const p4=part("pad","m4",180,95,{w:145,d:105,h:28,m:"violet",text:"4식 빛",fs:15});
         const W=[
           {...link(p1,p2),flow:go2(2,"sun",2)},{...link(p2,p4),flow:go2(2,"acc",2)},
           {...link(p1,p3),flow:go2(2,"green",2)},{...link(p3,p4),flow:go2(2,"sun",2)}
         ];
         return {B:[p1,p2,p3,p4],W,L:[above(p1,"전하 → 전기장"),above(p2,"자기 홀극 없음"),under(p3,"변하는 B → E",{tone:"ok"}),under(p4,"변하는 E → B · 빛",{tone:"sun"})]};
       }}
    ]
  };
})();

/* ───── POLAR: 빛의 진동 방향 (7단계) ───── */
const POLAR=(()=>{
  const ln=(p,tone="solid",arrow=0,over=0)=>({p,tone,arrow,over});
  const arr=(a,b,tone="acc")=>ln([a,b],tone,1,1);
  const f1=(v,d=1)=>Number(v.toFixed(d));
  const tau=2*Math.PI;
  // 프레넬 반사율 (물 n = 1.33): s=수평(표면 나란), p=수직
  const fresnel=deg=>{
    const n=1.33, ti=deg*Math.PI/180, st=Math.sin(ti)/n, ct=Math.sqrt(1-st*st), ci=Math.cos(ti);
    const rs=((ci-n*ct)/(ci+n*ct))**2, rp=((n*ci-ct)/(n*ci+ct))**2;
    return {rs,rp,pol:(rs-rp)/(rs+rp)};
  };
  const malus=S=>{
    const r=S.th*Math.PI/180;
    return S.mid?0.5*Math.cos((S.th-45)*Math.PI/180)**2:Math.cos(r)**2;
  };
  const rayleigh=deg=>{ const r=deg*Math.PI/180, s=Math.sin(r), c=Math.cos(r); return (s*s)/(1+c*c); };
  const filt=(id,x,deg)=>({id,...WHEEL,axis:"x",x:x-5,y:-86,z:-86,w:10,d:172,h:172,tone:"ghost",rot:-deg*Math.PI/180});
  const axisLine=(x,deg)=>{ const r=deg*Math.PI/180, s=Math.sin(r), c=Math.cos(r); return ln([[x,-78*s,-78*c],[x,78*s,78*c]],"bad",0,1); };

  return {id:"polarize",title:"빛의 진동 방향",sub:"빛이 가로파라서 생기는 편광과 선글라스·화면의 원리를 계산해요.",legend:SIM,key:"편광 가로파 말뤼스 법칙 브루스터 각 편광 선글라스 액정 LCD",
    init:()=>({step:0,f1:0,th:45,mid:0,inc:53,sun:1,lcd:0,sky:90}),
    goals:[["가로파와 자연광",0],["필터 한 장과 말뤼스 법칙",1],["반사 편광과 편광 선글라스",3],["액정 화면과 하늘의 편광",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["파동 종류","가로파",0],["진동 방향","진행에 수직 (사방)",1]];
      if(s===1) return [["필터 각도",S.f1+"°",0],["통과 밝기","50%",1]];
      if(s===2) return [["각도",S.th+"°",0],["통과 밝기",f1(malus(S)*100,1)+"%",1]];
      if(s===3){ const f=fresnel(S.inc); return [["입사각",S.inc+"°",0],["가로 편광 비율",Math.round(f.pol*100)+"%",1]]; }
      if(s===4) return [["눈부신 반사광",S.sun===1?"차단됨":"통과함",1]];
      if(s===5){ const tw=90*(1-S.lcd/100), br=Math.sin(tw*Math.PI/180)**2; return [["비틀림",Math.round(tw)+"°",0],["화소 밝기",Math.round(br*100)+"%",1]]; }
      return [["태양과 각도",S.sky+"°",0],["편광 정도",Math.round(rayleigh(S.sky)*100)+"%",1]];
    },
    steps:[
      {n:"가로파",k:"개념",h:"빛은 나아가는 방향에 수직으로 흔들려요",legend:EX,
       b:`<p>소리는 앞뒤로 흔들리는 세로파지만, 빛은 나아가는 방향에 <b>수직으로 흔들리는 가로파</b>예요.</p><p>태양이나 전구에서 나온 <b>자연광</b>은 수직 면 안의 모든 방향이 골고루 섞여 흔들려요.</p>`,
       r:`가로파이기 때문에 진동 방향을 한쪽으로 골라내는 ‘편광’이 가능해요. 소리에서는 편광이 일어나지 않아요.`,
       scene:()=>{
         const src=part("em4Bulb","psrc",-235,0,{z:-42,glow:1});
         const W=[arr([-180,0,0],[240,0,0],"solid")];
         for(const x of [-100,-10,80,170]){
           for(let k=0;k<4;k++){
             const a=k*Math.PI/4, dy=64*Math.sin(a), dz=64*Math.cos(a);
             W.push(ln([[x,-dy,-dz],[x,dy,dz]],k%2?"sun":"acc",0,1));
           }
         }
         return {B:[src],W,L:[under(src,"자연광"),{id:"ptr",x:40,y:0,z:96,dy:-22,text:"진행 방향에 수직으로 사방 진동",tone:"sun"}],V:[[250,0,105],[-250,0,-85]]};
       }},
      {n:"필터 한 장",k:"직접 해보기",h:"한 방향만 골라 통과시켜요",
       b:`<p><b>편광판</b>은 빨간 선 방향과 나란한 진동만 통과시켜요. 자연광을 편광판 한 장에 통과시키며 각도를 돌려 보세요.</p>`,
       c:S=>ctl(range("편광판 각도","f1",S.f1,0,180,15,S.f1+"°","0°","180°"))+`<p>어느 각도로 돌려도 자연광의 성분은 사방에 고르므로 밝기는 늘 <b>50%</b>예요. 대신 빠져나온 빛은 <b>${S.f1}°</b> 한 방향으로만 흔들려요.</p>`,
       r:`이상적인 편광판 기준 50%예요. 실제 편광 필름은 재료 흡수 때문에 35~45%쯤 통과시켜요.`,
       scene:S=>{
         const r=S.f1*Math.PI/180, sy=Math.sin(r), cz=Math.cos(r);
         const W=[arr([-235,0,0],[245,0,0],"solid"),axisLine(0,S.f1)];
         for(const x of [-170,-95]) for(let k=0;k<4;k++){ const a=k*Math.PI/4; W.push(ln([[x,-56*Math.sin(a),-56*Math.cos(a)],[x,56*Math.sin(a),56*Math.cos(a)]],"sun",0,1)); }
         const p=seq(65,i=>{ const x=220*i/64, u=62*Math.sin(tau*2*i/64); return [x,u*sy,u*cz]; });
         W.push(ln(p,"acc",0,1));
         for(let i=8;i<64;i+=16) W.push(arr([p[i][0],0,0],p[i],"acc"));
         return {B:[filt("pf1",0,S.f1)],W,L:[{id:"f1a",x:-135,y:0,z:98,dy:-20,text:"자연광 100%",tone:"mute"},{id:"f1b",x:135,y:0,z:98,dy:-20,text:`${S.f1}° 편광 · 50%`,tone:"sun"}],V:[[-240,-90,100],[250,90,-100]]};
       }},
      {n:"두 장과 말뤼스",k:"직접 해보기",h:"각도의 cos²θ만큼 밝기가 남아요",
       b:`<p>0° 편광에 θ 기울인 필터를 대면 밝기는 <b>cos²θ</b>배예요(<b>말뤼스 법칙</b>). 가운데 45° 필터도 끼워 보세요.</p>`,
       c:S=>{ const I=malus(S); return ctl(range("2번 필터 각도 (θ)","th",S.th,0,90,15,S.th+"°","0° (나란함)","90° (직각)")+picks("가운데 45° 필터","mid",["없음","끼워 넣기"],S.mid))+`<p>통과 밝기는 <b>${f1(I*100,1)}%</b>예요. ${S.mid&&S.th===90?"45°를 끼우면 cos²45°×cos²45° = <b>25%</b>가 통과해요!":S.th===90?"두 축이 직각이라 빛이 막혔어요.":"각도가 클수록 투과 빛이 줄어요."}</p>`; },
       r:`가운데 필터가 진동 방향을 45°로 틀어 주어, 필터를 더 넣었는데 오히려 밝아져요.`,
       scene:S=>{
         const I=malus(S), r2=S.th*Math.PI/180;
         const B=[filt("mf1",-155,0),...(S.mid?[filt("mfm",0,45)]:[]),filt("mf2",155,S.th),part("bar","mbar",260,0,{z:-70,w:48,d:44,h:Math.max(6,I*145),m:I>.01?"sun":"off",grow:1})];
         const W=[arr([-240,0,0],[225,0,0],"solid"),axisLine(-155,0),...(S.mid?[axisLine(0,45)]:[]),axisLine(155,S.th)];
         const p1=seq(49,i=>{ const x=-155+(S.mid?155:310)*i/48; return [x,0,62*Math.sin(tau*1.5*i/48)]; });
         W.push(ln(p1,"acc",0,1));
         if(S.mid){
           const p2=seq(33,i=>{ const x=155*i/32, u=44*Math.sin(tau*1*i/32); return [x,u*.707,u*.707]; });
           W.push(ln(p2,"sun",0,1));
         }
         const amp=62*Math.sqrt(I);
         if(amp>2){
           const p3=seq(25,i=>{ const x=155+70*i/24, u=amp*Math.sin(tau*.6*i/24); return [x,u*Math.sin(r2),u*Math.cos(r2)]; });
           W.push(ln(p3,"acc",0,1));
         }
         return {B,W,L:[{id:"ml1",x:-155,y:0,z:104,dy:-18,text:"1번 0°",tone:"mute"},...(S.mid?[{id:"mlm",x:0,y:0,z:-100,dy:24,text:"가운데 45°",tone:"sun"}]:[]),{id:"ml2",x:155,y:0,z:104,dy:-18,text:`2번 ${S.th}°`,tone:"mute"},{id:"mlb",x:260,y:0,z:-70,dy:44,text:`${f1(I*100,1)}%`,tone:I>.01?"ok":"bad"}],V:[[-240,-90,105],[280,90,-105]]};
       }},
      {n:"반사 편광",k:"직접 해보기",h:"물과 유리에서 튕긴 빛은 가로로 쏠려요",legend:"물(굴절률 1.33)의 프레넬 공식으로 실제 계산했어요.",
       b:`<p>햇빛이 수면이나 아스팔트에 비스듬히 반사되면 <b>바닥과 나란한 가로 성분</b>이 훨씬 많이 튕겨 나와요.</p>`,
       c:S=>{ const f=fresnel(S.inc), br=Math.abs(S.inc-53)<=2; return ctl(range("입사각","inc",S.inc,10,80,1,S.inc+"°","10°","80°"))+`<p>반사광의 가로 편광 비율은 <b>${Math.round(f.pol*100)}%</b>예요. ${br?"약 53°(<b>브루스터 각</b>)에서는 세로 성분이 0이 되어 반사광이 <b>100% 가로 편광</b>이에요.":"53° 근처로 옮기면 세로 성분 반사가 거의 사라져요."}</p>`; },
       r:`물(1.33)의 브루스터 각은 약 53°, 유리(1.5)는 약 56°예요. 이 각도에선 반사광과 굴절광이 서로 직각을 이뤄요.`,
       scene:S=>{
         const f=fresnel(S.inc), r=S.inc*Math.PI/180, dx=Math.sin(r)*190, dz=Math.cos(r)*190;
         const wat=part("pad","rwat",0,0,{w:360,d:170,h:12,m:"teal"});
         const W=[
           arr([-dx,0,12+dz],[0,0,12],"sun"),
           arr([0,0,12],[dx,0,12+dz],"bad"),
           ln([[0,0,12],[0,0,190]],"mute"),
           ln([[dx*.55,-44,12+dz*.55],[dx*.55,44,12+dz*.55]],"sun thick",0,1),
           ...(f.rp>.002?[ln([[dx*.55,0,12+dz*.55-34*Math.sqrt(f.rp/f.rs)],[dx*.55,0,12+dz*.55+34*Math.sqrt(f.rp/f.rs)]],"acc",0,1)]:[])
         ];
         return {B:[wat],W,L:[under(wat,"물 표면 (n = 1.33)"),{id:"rfl",x:dx*.6,y:0,z:34+dz*.6,dy:-24,text:Math.abs(S.inc-53)<=2?"브루스터 각 · 100% 가로 편광!":`가로 편광 ${Math.round(f.pol*100)}%`,tone:Math.abs(S.inc-53)<=2?"sun":"ok"}],V:[[-210,0,210],[210,0,210]]};
       }},
      {n:"편광 선글라스",k:"직접 해보기",h:"눈부신 반사광만 쏙 걸러 내요",legend:EX,
       b:`<p>수면이나 도로에서 반사된 눈부신 빛은 주로 <b>가로 편광</b>이에요. 세로 방향만 통과시키는 선글라스를 쓰면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("보는 방법","sun",["맨눈","세로 편광 선글라스","선글라스 90° 기울임"],S.sun))+`<p>${["수면의 가로 반사광이 그대로 들어와 <b>눈이 부시고</b> 물속이 안 보여요.","가로 반사광은 막고, 물속에서 올라오는 빛의 세로 성분은 통과시켜 <b>물속이 맑게 보여요.</b>","고개를 90° 기울이면 가로 투과축이 되어 반사광이 다시 들어와요."][S.sun]}</p>`,
       r:`낚시꾼과 운전자가 편광 선글라스를 즐겨 쓰는 이유예요. 사진기도 같은 필터로 유리창 반사를 지워요.`,
       scene:S=>{
         const wat=part("pad","swat",-180,0,{w:190,d:140,h:12,m:"teal"});
         const fish=part("pack","sfish",-180,0,{z:12,w:42,d:28,h:20,m:"sun",text:"물속"});
         const fl=S.sun===0?null:filt("sflt",40,S.sun===1?0:90);
         const vw=part("monitor","sview",225,0,{w:104,d:54,h:94,icon:S.sun===1?"eye":"bolt",st:S.sun===1?"ok":"bad"});
         const W=[
           arr([-110,0,46],[20,0,46],"sun"),
           ln([[-55,-38,46],[-55,38,46]],"sun thick",0,1),
           ...(fl?[axisLine(40,S.sun===1?0:90)]:[]),
           arr([60,0,46],[168,0,46],S.sun===1?"acc":"bad")
         ];
         return {B:[wat,fish,...(fl?[fl]:[]),vw],W,L:[under(wat,"가로 반사광"),...(fl?[{id:"sfl",x:40,y:0,z:104,dy:-18,text:S.sun===1?"세로 투과":"가로 투과",tone:"sun"}]:[]),under(vw,S.sun===1?"반사광 차단 · 선명!":"눈부심 심함",{tone:S.sun===1?"ok":"bad"})]};
       }},
      {n:"액정 화면",k:"직접 해보기",h:"전압으로 빛의 방향을 비틀어요",
       b:`<p><b>액정 화면(LCD)</b>은 서로 직각(0°와 90°)인 편광판 두 장 사이에 액정을 넣어요. 전압을 바꿔 화소 밝기를 조절해 보세요.</p>`,
       c:S=>{ const tw=90*(1-S.lcd/100), br=Math.sin(tw*Math.PI/180)**2; return ctl(range("액정 전압","lcd",S.lcd,0,100,25,S.lcd+"%","0 V (비틀림)","5 V (곧게 섬)"))+`<p>액정이 빛을 <b>${Math.round(tw)}°</b> 비틀어 화소 밝기가 <b>${Math.round(br*100)}%</b>예요. ${S.lcd===0?"90° 돌아간 빛이 뒤 필터를 그대로 통과해요.":S.lcd===100?"액정이 곧게 서서 빛이 안 돌아가므로 까맣게 막혀요.":"중간 전압으로 회색 밝기를 만들어요."}</p>`; },
       r:`편광 선글라스를 쓰고 스마트폰이나 모니터를 돌리면 까맣게 보이는 이유예요. 렌즈와 광학은 optics 앱에서 다뤄요.`,
       scene:S=>{
         const tw=90*(1-S.lcd/100), br=Math.sin(tw*Math.PI/180)**2;
         const bl=part("em4Bulb","lsrc",-255,0,{z:-42,glow:1});
         const f1=filt("lf1",-130,0), f2=filt("lf2",130,90);
         const lc={id:"lc",x:-36,y:-46,z:-46,w:72,d:92,h:92,tone:S.lcd?"acc":"sun",face:Math.round(tw)+"°",fs:20};
         const px=part("bar","lpx",255,0,{z:-65,w:52,d:48,h:Math.max(8,br*135),m:br>.05?"sun":"navy",grow:1});
         const W=[arr([-205,0,0],[220,0,0],"solid"),axisLine(-130,0),axisLine(130,90)];
         return {B:[bl,f1,lc,f2,px],W,L:[under(bl,"백라이트"),{id:"lcl",x:0,y:0,z:78,dy:-20,text:`액정 비틀림 ${Math.round(tw)}°`,tone:"sun"},{id:"lpl",x:255,y:0,z:-65,dy:46,text:`밝기 ${Math.round(br*100)}%`,tone:br>.05?"ok":"mute"}],V:[[-265,0,-90],[270,0,115]]};
       }},
      {n:"하늘의 편광",k:"직접 해보기",h:"파란 하늘도 방향을 품고 있어요",legend:"단일 레일리 산란 모형 P = sin²ψ / (1 + cos²ψ) 계산이에요.",
       b:`<p>햇빛이 공기 분자에 부딪혀 흩어질 때(<b>산란</b>) 분자가 흔들리는 방향 때문에 <b>태양과 90° 떨어진 하늘</b>의 빛이 강하게 편광돼요.</p>`,
       c:S=>{ const p=rayleigh(S.sky); return ctl(range("태양과 이루는 각도","sky",S.sky,0,90,15,S.sky+"°","0° (태양 쪽)","90° (옆 하늘)"))+`<p>이론상 편광 정도는 <b>${Math.round(p*100)}%</b>예요. ${S.sky===90?"태양과 직각 방향 하늘이 가장 강하게 편광돼요.":"태양 가까이는 편광이 약하고, 90°로 갈수록 강해져요."}</p>`; },
       r:`실제 하늘은 여러 번 산란해 60~80%쯤 편광돼요. 꿀벌은 이 무늬로 구름 낀 날에도 태양 방향을 찾고, 사진사는 파란 하늘을 진하게 찍어요.`,
       scene:S=>{
         const p=rayleigh(S.sky), r=S.sky*Math.PI/180, vx=Math.cos(r)*165, vy=Math.sin(r)*165;
         const sun=part("em4Bulb","ksun",-220,0,{z:20,glow:1});
         const air={id:"kair",...CYL,x:-24,y:-24,z:42,w:48,d:48,h:48,tone:"acc",face:"공기",fs:14};
         const eye=part("person","keye",vx,vy,{z:10,m:"sun"});
         const bar=part("bar","kbar",240,-120,{w:54,d:48,h:Math.max(8,p*150),m:"sun",grow:1});
         const W=[arr([-175,0,66],[-32,0,66],"sun"),arr([24,0,66],[vx-10,vy,46],"acc")];
         return {B:[sun,air,eye,bar],W,L:[under(sun,"태양"),{id:"kal",x:0,y:0,z:104,dy:-20,text:`산란각 ${S.sky}°`,tone:"mute"},above(bar,`편광 ${Math.round(p*100)}%`,{tone:"sun"})],V:[[255,-120,185],[180,180,0]]};
       }}
    ]
  };
})();
