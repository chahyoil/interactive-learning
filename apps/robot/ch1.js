"use strict";
/* 1장: 팔이 움직이는 법 (KEEP["arm"] 확장 + DOF, ACTUATOR, INVKIN, TRAJ, GRIPPER) */

/* ───────── 1장 전용 등각 부품 3종 ───────── */
{
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v));

  // 관절 모듈: kind="rot"(회전) | "lin"(직선) | "base"(받침)
  ART.robot1Joint=(w,d,h,o)=>{
    const k=o.kind||"rot", m=mat(o,k==="lin"?"sun":k==="base"?"navy":"acc");
    if(k==="base"){
      let s=cube(0,0,0,w,d,11,MAT.steel);
      for(const [bx,by] of [[8,8],[w-8,8],[8,d-8],[w-8,d-8]]) s+=disc(bx,by,11,3.2,"#4b5b73",NOL);
      s+=cube(w*.14,d*.14,11,w*.72,d*.72,h*.5,MAT.navy);
      s+=onF(w*.24,22,w*.14,8,d*.86,LED[o.st||"ok"],NOL);
      s+=cyl(w/2,d/2,11+h*.5,w*.3,h*.32,m);
      return s;
    }
    if(k==="lin"){
      const sl=cl(o.slide||0,-1,1), cw=w*.32, cx=w*.5+sl*(w*.3)-cw/2;
      let s=cube(0,d*.14,0,w,d*.72,12,MAT.steel);
      s+=cube(4,d*.22,12,w-8,5,5,MAT.navy)+cube(4,d*.73,12,w-8,5,5,MAT.navy);
      s+=cube(cx,d*.1,16,cw,d*.8,h*.54,m);
      s+=onT(cx+5,d*.22,cw-10,d*.56,16+h*.54,"rgba(255,255,255,.28)");
      s+=line([[w*.18,d*.5,13],[w*.82,d*.5,13]],"#4b5b73",1.8);
      return s;
    }
    const ang=(o.ang||0)*Math.PI/180, r=w*.36, zt=12+h*.56;
    let s=cube(w*.08,d*.08,0,w*.84,d*.84,12,MAT.steel);
    s+=cyl(w/2,d/2,12,r,h*.56,m);
    s+=disc(w/2,d/2,zt,r*.72,"rgba(255,255,255,.22)",NOL);
    const px=w/2+Math.cos(ang)*r*.68, py=d/2-Math.sin(ang)*r*.68;
    s+=line([[w/2,d/2,zt],[px,py,zt]],"#1c2940",3.2)+disc(px,py,zt,4.5,"#fff");
    s+=disc(w/2,d/2,zt,4,"#1c2940");
    return s;
  };
  SIZE.robot1Joint=[76,76,68];

  // 모터 + 감속 기어 + 브레이크 + 발열 표시
  ART.robot1Motor=(w,d,h,o)=>{
    const hot=cl(o.hot||0,0,1), gr=o.gear||10, gs=cl(.48+Math.log10(Math.max(1,gr))*.24,.48,.92);
    const bm=o.st==="off"?MAT.off:hot>.7?MAT.bad:hot>.38?MAT.sun:MAT[o.m||"navy"];
    const gh=h*(.42+gs*.34), gy=d*(.5-gs*.38), gd=d*gs*.76;
    let s=cube(w*.05,d*.14,0,w*.82,d*.72,9,MAT.steel);
    s+=cube(w*.06,d*.16,9,w*.46,d*.68,h*.62,bm);
    for(let i=0;i<4;i++) s+=onT(w*(.1+i*.1),d*.2,w*.05,d*.6,9+h*.62,"rgba(10,18,34,.28)");
    s+=onF(w*.12,9+h*.44,w*.09,h*.1,d*.84,LED[o.st||"ok"],NOL);
    if(o.brk) s+=cube(w*.46,d*.11,9,w*.09,d*.78,h*.66,MAT.green);
    s+=cube(w*.54,gy,9,w*.31,gd,gh,MAT.steel);
    if(o.gap) s+=onF(w*.58,9+gh*.18,w*.23,gh*.64,gy+gd,"var(--sun-l)",'class="k"');
    s+=ico("gear","R",w*.85,d*.5,9+gh*.5,Math.min(gd*.7,gh*.65),"#24304a",2.2);
    s+=cube(w*.85,d*.42,9+gh*.38,w*.14,d*.16,gh*.24,MAT.acc);
    if(hot>.6){
      for(let i=0;i<3;i++){
        const hx=w*(.16+i*.13);
        s+=line([[hx,d*.5,h*.78],[hx-4,d*.5,h*.88],[hx+4,d*.5,h*.98]],"var(--bad)",2.2);
      }
    }
    return s;
  };
  SIZE.robot1Motor=[124,72,76];

  // 그리퍼: kind="claw"(2손가락) | "soft"(부드러운 손) | "vac"(진공 흡착)
  ART.robot1Grip=(w,d,h,o)=>{
    const k=o.kind||"claw", m=mat(o,"acc"), op=cl(o.open??.36,0,1), sq=cl(o.squish||0,0,1);
    let s="";
    // 아래 물건을 먼저 그려 손가락에 감싸이게 배치
    const oz=o.slip?0:h*.12;
    if(o.hold==="box") s+=cube(w*.32,d*.28,oz,w*.36,d*.44,h*.34,o.slip?MAT.bad:MAT.card);
    else if(o.hold==="egg"){
      const r=w*(sq>.6?.14:.19), eh=h*(sq>.6?.38:.3);
      s+=cyl(w/2,d/2,oz,r,eh,sq>.6?MAT.bad:MAT.sun);
    }else if(o.hold==="plate"){
      s+=cube(w*.08,d*.12,oz,w*.84,d*.76,9,o.slip?MAT.bad:MAT.teal);
    }
    if(k==="vac"){
      s+=cyl(w/2,d/2,h*.28,w*.3,h*.11,o.vacOn?MAT.sun:MAT.off);
      s+=cyl(w/2,d/2,h*.39,w*.15,h*.17,MAT.steel);
    }else{
      const dx=w*(.15+op*.24), fm=k==="soft"?MAT.teal:MAT.steel, fw=k==="soft"?12:9;
      s+=cube(w/2-dx-fw,d*.36,h*.1,fw,d*.28,h*.46,fm);
      s+=cube(w/2+dx,d*.36,h*.1,fw,d*.28,h*.46,fm);
      if(k==="soft") s+=cube(w/2-fw/2,d*.2,h*.14,fw,9,h*.42,MAT.teal);
    }
    s+=cube(w*.14,d*.22,h*.54,w*.72,d*.56,h*.22,m);
    s+=onF(w*.24,h*.61,w*.14,h*.08,d*.78,LED[o.st||"ok"],NOL);
    s+=cyl(w/2,d/2,h*.76,w*.2,h*.24,MAT.navy);
    if(o.slip) s+=line([[w*.88,d*.7,h*.38],[w*.88,d*.7,h*.06]],"var(--bad)",3)+line([[w*.82,d*.7,h*.14],[w*.88,d*.7,h*.06],[w*.94,d*.7,h*.14]],"var(--bad)",3);
    return s;
  };
  SIZE.robot1Grip=[88,72,86];
}

/* ═════════ 기존 KEEP["arm"] 확장 (6 → 8단계) ═════════ */
{
  const RAD=Math.PI/180, H=80, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f0=v=>String(Math.round(v)+0);
  const fk=(L1,L2,a,b)=>{ const e=[L1*Math.cos(a*RAD),L1*Math.sin(a*RAD)]; return {e,t:[e[0]+L2*Math.cos((a+b)*RAD),e[1]+L2*Math.sin((a+b)*RAD)]}; };
  const pin=(id,p,y,d,r,tn)=>({id,x:p[0]-r,y,z:p[1]-r,w:r*2,d,h:r*2,...WHEEL,tone:tn});
  const arm=(L1,L2,a,b,tone="acc")=>{
    const {e,t}=fk(L1,L2,a,b), w=([x,z])=>[x,z+H], O=[0,H];
    return [
      {id:"foot",x:-50,y:-50,z:0,w:100,d:76,h:14,tone:"dark"},
      prism("post",[[-22,14],[22,14],[14,H+16],[-14,H+16]],{y:-32,t:20,tone:"dark"}),
      rod("l1",O,w(e),{y:-10,t:18,width:24,tone}),
      pin("j1",O,10,9,15,"dark"),
      pin("j2",w(e),10,9,15,"dark"),
      rod("l2",w(e),w(t),{y:21,t:15,width:20,tone}),
      pin("j3",w(e),38,6,10,"dark"),
      pin("tip",w(t),38,12,12,"sun")
    ];
  };
  const arcPts=(r,a0,a1)=>Array.from({length:41},(_,i)=>{ const a=(a0+(a1-a0)*i/40)*RAD; return [r*Math.cos(a),30,H+r*Math.sin(a)]; });
  const POSES=[[75,-125],[60,-60],[30,-10]];
  const vel=S=>{
    const [a,b]=POSES[S.pose], w1=S.wa*RAD, w2=S.wb*RAD;
    const vx=-100*Math.sin(a*RAD)*w1-80*Math.sin((a+b)*RAD)*(w1+w2);
    const vz=100*Math.cos(a*RAD)*w1+80*Math.cos((a+b)*RAD)*(w1+w2);
    return {a,b,vx,vz,spd:Math.hypot(vx,vz)};
  };
  const V=[[-230,0,0],[230,0,0],[0,0,H+230]];

  more(KEEP["arm"],{
    init:{al1:100,al2:80,wa:30,wb:20,pose:1},
    goals:[["마디 길이와 닿는 범위",0],["관절 속도로 손끝 속도 구하기",1]],
    steps:[
      {n:"마디 길이",k:"직접 해보기",h:"마디 길이로 범위가 달라져요",
       b:`<p><b>바깥 원</b>은 두 길이의 합, <b>안쪽 원</b>은 두 길이의 차예요.</p>`,
       c:S=>{ const far=S.al1+S.al2, near=Math.abs(S.al1-S.al2);
         return ctl(range("첫째 마디","al1",S.al1,50,120,10,S.al1+"cm","50cm","120cm")+range("둘째 마디","al2",S.al2,40,110,10,S.al2+"cm","40cm","110cm"))+`<p>${near===0?`두 마디가 같아 안쪽 빈곳 없이 0~<b>${far}cm</b>까지 닿아요.`:`닿는 범위는 <b>${near}~${far}cm</b>예요. 길이 차가 클수록 안쪽이 비어요.`}</p>`; },
       r:`안쪽 빈곳을 줄이려 두 마디 길이를 비슷하게 맞춰요.`,
       hud:S=>[["가장 멀리",(S.al1+S.al2)+"cm",1],["못 닿는 안쪽",Math.abs(S.al1-S.al2)+"cm",1]],
       scene:S=>{ const far=S.al1+S.al2, near=Math.abs(S.al1-S.al2), {t}=fk(S.al1,S.al2,60,-50), W=[{p:arcPts(far,0,180),tone:"acc",over:1}];
         if(near>0) W.push({p:arcPts(near,0,180),tone:"bad",over:1});
         return {B:arm(S.al1,S.al2,60,-50),W,L:[{id:"far",x:0,y:30,z:H+far,dy:-22,text:`바깥 ${far}cm`,tone:""},{id:"near",x:-70,y:60,z:H-28,dy:24,text:near?`안쪽 ${near}cm`:"안쪽 빈곳 없음",tone:near?"bad":"ok"},{id:"tp",x:t[0],y:50,z:H+t[1],dy:-32,text:`(${f0(t[0])}, ${f0(t[1])})`,tone:"sun"}],V}; }},
      {n:"손끝 속도",k:"직접 해보기",h:"관절이 돌 때 손끝 속도는?",
       b:`<p>팔을 뻗을수록 같은 <b>각속도</b>라도 손끝이 빨라요.</p>`,
       c:S=>{ const r=vel(S);
         return ctl(picks("팔 자세","pose",["접힘","중간","쭉 폄"],S.pose)+range("어깨 각속도","wa",S.wa,-60,60,10,S.wa+"도/초","-60","+60")+range("팔꿈치 각속도","wb",S.wb,-60,60,10,S.wb+"도/초","-60","+60"))+`<p>손끝 속도 <b>${f1(r.spd)}cm/s</b>. ${r.spd<1?"움직임이 멈췄거나 상쇄됐어요.":S.wa===0?"팔꿈치만 돌아 반경은 80cm예요.":S.pose===2?"팔을 펴 반경이 가장 커요.":S.pose===1?"중간 자세라 반경이 보통이에요.":"팔이 접혀 반경이 짧아요."}</p>`; },
       r:`이 속도 변환표를 야코비안이라고 해요.`,
       hud:S=>{ const r=vel(S); return [["손끝 속도",f1(r.spd)+"cm/s",1],["가로·세로",`${f0(r.vx)}, ${f0(r.vz)}`,0]]; },
       scene:S=>{ const r=vel(S), {t}=fk(100,80,r.a,r.b), k=r.spd>1?Math.min(115,r.spd*.65)/r.spd:0, ex=t[0]+r.vx*k, ez=H+t[1]+r.vz*k;
         const W=r.spd>2?[{p:[[t[0],50,H+t[1]],[ex,50,ez]],tone:"sun",arrow:1,over:1}]:[];
         return {B:arm(100,80,r.a,r.b),W,L:[{id:"vl",x:r.spd>2?ex:t[0],y:50,z:r.spd>2?ez:H+t[1],dy:-26,text:`${f1(r.spd)}cm/s`,tone:"sun"}],V}; }}
    ]
  });
}

/* ═════════ 1. 관절이 몇 개 필요할까 (DOF) ═════════ */
const DOF=(()=>{
  const RAD=Math.PI/180, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), f0=v=>String(Math.round(v)+0);
  const H=76, SC=3.1;
  const pin=(id,p,y,d,r,tn)=>({id,x:p[0]-r,y,z:p[1]-r,w:r*2,d,h:r*2,...WHEEL,tone:tn});
  const arm2=(a,b,tone="acc")=>{
    const e=[30*SC*Math.cos(a*RAD),30*SC*Math.sin(a*RAD)], t=[e[0]+25*SC*Math.cos((a+b)*RAD),e[1]+25*SC*Math.sin((a+b)*RAD)];
    const w=([x,z])=>[x,z+H], O=[0,H];
    return {t,B:[part("robot1Joint","bs",0,-14,{kind:"base",w:72,d:72,h:72}),rod("l1",O,w(e),{y:0,t:14,width:18,tone}),pin("j1",O,15,8,12,"dark"),rod("l2",w(e),w(t),{y:18,t:12,width:15,tone}),pin("j2",w(e),31,8,10,"dark"),pin("tip",w(t),31,10,10,"sun")]};
  };
  // 3마디 여유 자유도: 손끝 (36, 16) 고정, 마디 20, 20, 15cm
  const arm3=ang=>{
    const L1=20, L2=20, L3=15, tx=36, tz=16;
    const wx=tx-L3*Math.cos(ang*RAD), wz=tz-L3*Math.sin(ang*RAD);
    const d=Math.hypot(wx,wz), c=clamp((d*d-L1*L1-L2*L2)/(2*L1*L2),-1,1), b=-Math.acos(c)/RAD;
    const a=(Math.atan2(wz,wx)-Math.atan2(L2*Math.sin(b*RAD),L1+L2*Math.cos(b*RAD)))/RAD;
    const p1=[L1*Math.cos(a*RAD),L1*Math.sin(a*RAD)], p2=[wx,wz], p3=[tx,tz];
    // 장애물 중심 (21, 18), 반지름 6.5cm와 선분 p1-p2 거리 확인
    const segD=(p,q,o)=>{ const dx=q[0]-p[0], dz=q[1]-p[1], u=clamp(((o[0]-p[0])*dx+(o[1]-p[1])*dz)/(dx*dx+dz*dz||1),0,1); return Math.hypot(p[0]+u*dx-o[0],p[1]+u*dz-o[1]); };
    const hit=segD([0,0],p1,[21,18])<6.5||segD(p1,p2,[21,18])<6.5;
    return {p1,p2,p3,hit};
  };
  const DIMS=[["평면 위치",2,"가로·세로 2개면 종이 위 어느 점이든 닿아요."],["평면+방향",3,"위치 2개에 손목 회전 1개를 더해 방향을 맞춰요."],["공간 위치",3,"가로·세로·높이 3개로 공중의 한 점에 닿아요."],["공간+방향",6,"위치 3개에 세 축 기울기 3개, 모두 6개가 필요해요."]];
  const JOBS=[["회로판 부품 꽂기",1,"위에서 빠르게 꽂으려면 수평 움직임이 빠른 <b>SCARA</b>가 딱 맞아요."],["자동차 차체 용접",2,"공중에서 도구를 여러 각도로 기울여야 해서 <b>다관절 6축</b>이 필요해요."],["3D 프린터 출력",0,"가로·세로·높이를 반듯하게 쌓는 일은 <b>직각(직교)형</b>이 정확해요."]];
  const ATYPES=["직각(직교)형","SCARA형","다관절(회전)형"];

  return {id:"dof",title:"관절이 몇 개 필요할까",sub:"원하는 자리와 방향에 닿으려면 관절이 몇 개, 어떤 모양이어야 하는지 알아봐요.",legend:SIM,key:"자유도 DOF 회전 관절 직선 관절 SCARA 직교 다관절 특이점 여유 자유도",
    init:()=>({step:0,jk:0,jv:30,jn:2,dim:3,atype:1,ap:50,red:30,sb:-60,job:0,pick:1}),
    enter:S=>{ S.jv=30; },
    goals:[["회전 관절과 직선 관절",0],["자유도 세어 보기",1],["평면 2개와 공간 6개",2],["팔 모양 종류 고르기",3],["남는 관절과 특이점",4],["용도에 맞게 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["관절 종류",S.jk?"직선 관절":"회전 관절",1],["자유도","1",0]];
      if(s===1) return [["관절 수",S.jn+"개",1],["자유도",S.jn+" DOF",1]];
      if(s===2) return [["작업 공간",DIMS[S.dim][0],0],["필요 자유도",DIMS[S.dim][1]+"개",1]];
      if(s===3) return [["팔 종류",ATYPES[S.atype],1],["진행",S.ap+"%",0]];
      if(s===4){ const r=arm3(S.red); return [["자유도","3 (1개 여유)",0],["장애물",r.hit?"부딪힘":"피해 감",1]]; }
      if(s===5){ const m=Math.abs(Math.sin(S.sb*RAD))*100; return [["팔꿈치 각도",S.sb+"도",0],["움직임 여유",f0(m)+"%",1]]; }
      return [["작업",JOBS[S.job][0],0],["판정",S.pick===JOBS[S.job][1]?"딱 맞아요":"다시 골라요",1]];
    },
    steps:[
      {n:"관절 하나",k:"직접 해보기",h:"관절 하나는 한 방향으로 움직여요",
       b:`<p>관절은 도는 <b>회전 관절</b>과 미는 <b>직선 관절</b>이 있어요. 독립된 움직임 방향 수를 <b>자유도(DOF)</b>라고 해요.</p>`,
       c:S=>ctl(picks("관절 종류","jk",["회전 관절 (돌기)","직선 관절 (밀기)"],S.jk)+range(S.jk?"미는 거리":"도는 각도","jv",S.jv,-60,60,10,S.jk?S.jv+"mm":S.jv+"도",S.jk?"뒤로":"시계",S.jk?"앞으로":"반시계"))+`<p>${S.jk?"레일을 따라 곧게 밀고 당겨요. 반듯한 직선 작업에 좋아요.":"축을 중심으로 돌아요. 좁은 자리에서도 넓은 범위를 훑어요."}</p>`,
       r:`관절 하나는 자유도 1이에요. 사람 어깨처럼 여러 축으로 돌면 축을 합쳐 만들어요.`,
       scene:S=>{
         if(S.jk){
           const j=part("robot1Joint","jt",0,0,{kind:"lin",w:170,d:80,h:64,slide:S.jv/60});
           const tx=S.jv*.85;
           return {B:[j,part("pack","pk",tx,0,{z:52,w:34,d:34,h:26,m:"acc"})],W:[{p:[[-60,0,78],[60,0,78]],tone:"sun",over:1}],L:[under(j,"직선 관절 · 1자유도"),{id:"mv",x:tx,y:0,z:86,dy:-24,text:S.jv+"mm",tone:"sun"}],V:[[-120,-60,0],[120,60,110]]};
         }
         const j=part("robot1Joint","jt",-40,0,{kind:"rot",w:88,d:88,h:72,ang:S.jv});
         const a=S.jv*RAD, ex=-40+105*Math.cos(a), ey=-105*Math.sin(a);
         const tr=Array.from({length:25},(_,i)=>{ const g=(-60+i*5)*RAD; return [-40+105*Math.cos(g),-105*Math.sin(g),58]; });
         return {B:[j,prism("armp",[[-40,0],[ex,ey],[ex+8*Math.sin(a),ey+8*Math.cos(a)],[-40+8*Math.sin(a),8*Math.cos(a)]],{axis:"z",z:46,t:12,tone:"sun"})],W:[{p:tr,tone:"sun",over:1}],L:[under(j,"회전 관절 · 1자유도"),{id:"mv",x:ex,y:ey,z:64,dy:-24,text:S.jv+"도",tone:"sun"}],V:[[-110,-120,0],[120,120,100]]};
       }},
      {n:"자유도 세기",k:"직접 해보기",h:"관절을 이어 붙여 자유도를 세어 봐요",
       b:`<p>관절을 하나씩 더할수록 손끝이 갈 수 있는 길이 넓어져요. 관절 수를 바꾸며 <b>자유도</b>가 어떻게 느는지 보세요.</p>`,
       c:S=>ctl(range("이어 붙인 관절","jn",S.jn,1,4,1,S.jn+"개","1개","4개"))+`<p>${["관절 1개: 원 위의 한 선만 오가요.","관절 2개: 평면 위 원하는 점에 닿아요.","관절 3개: 평면 점에 더해 손끝 기울기도 맞춰요.","관절 4개: 몸통 회전까지 더해 3차원 공간으로 뻗어요."][S.jn-1]}</p>`,
       r:`관절이 늘수록 모터·배선·무게가 함께 커져서, 일에 꼭 필요한 수만 넣어요.`,
       scene:S=>{
         const bs=part("robot1Joint","bs",-20,-14,{kind:"base",w:76,d:76,h:70,m:S.jn>=4?"sun":"navy"});
         const O=[-20,70], e=[65,130], t=[140,120];
         const B=[bs,rod("r1",O,e,{y:0,t:14,width:18,tone:"acc"}),pin("p1",O,15,8,12,"dark")];
         const L=[under(bs,S.jn>=4?"1·4번 받침 회전":"1번 어깨",{tone:S.jn>=4?"sun":"mute"})];
         if(S.jn>=2){ B.push(rod("r2",e,t,{y:18,t:12,width:15,tone:"acc"}),pin("p2",e,31,8,10,"dark")); L.push({id:"l2",x:e[0],y:35,z:e[1],dy:-30,text:"2번 팔꿈치",tone:""}); }
         if(S.jn>=3){ B.push(part("robot1Grip","gr",t[0]+18,22,{z:t[1]-48,w:62,d:50,h:62,open:.45})); L.push({id:"l3",x:t[0]+35,y:22,z:t[1]+16,dy:-24,text:"3번 손목",tone:"sun"}); }
         return {B,L,V:[[-110,-60,0],[210,80,180]]};
       }},
      {n:"평면과 공간",k:"직접 해보기",h:"평면은 2개, 공간은 6개예요",
       b:`<p>평면 점은 가로·세로 <b>2개</b>, 공중에서 방향까지 맞추려면 위치 3 + 회전 3 = <b>6자유도</b>가 필요해요.</p>`,
       c:S=>ctl(picks("작업 공간","dim",DIMS.map(d=>d[0]),S.dim))+table(["항목","축","개수"],[["위치",S.dim<2?"X, Y":"X, Y, Z",S.dim<2?"2":"3"],["방향",S.dim===0||S.dim===2?"없음":S.dim===1?"1축":"3축",S.dim===0||S.dim===2?"0":S.dim===1?"1":"3"],["<b>합계</b>","",`<b>${DIMS[S.dim][1]} DOF</b>`]]),
       r:`공중에서 도구를 돌리는 공장 로봇 팔은 보통 6축이에요.`,
       scene:S=>{
         const pd=part("pad","pd",-60,0,{w:210,d:180,h:10}), z=S.dim>=2?75:12, bx=part("pack","bx",-60,0,{z,w:56,d:56,h:44,m:"sun"});
         const W=[{p:[[-60,0,z+22],[30,0,z+22]],tone:"acc",arrow:1,over:1},{p:[[-60,0,z+22],[-60,85,z+22]],tone:"acc",arrow:1,over:1}];
         if(S.dim>=2) W.push({p:[[-60,0,z+22],[-60,0,z+102]],tone:"sun",arrow:1,over:1});
         const b=part("bar","dofb",180,0,{w:64,d:64,h:DIMS[S.dim][1]*26,m:"acc",grow:1});
         return {B:[pd,bx,b],W,L:[under(pd,S.dim<2?"평면 작업대":"3차원 공간"),above(b,`자유도 ${DIMS[S.dim][1]}개`,{tone:"sun"})],V:[[-170,-100,0],[230,100,190]]};
       }},
      {n:"팔 모양 종류",k:"직접 해보기",h:"하는 일에 따라 팔 생김새가 달라요",
       b:`<p>회전 관절과 직선 관절을 어떻게 조합하느냐에 따라 로봇 팔의 모양과 장점이 확 달라져요.</p>`,
       c:S=>ctl(picks("로봇 팔 종류","atype",ATYPES,S.atype)+GAP+range("움직여 보기","ap",S.ap,0,100,10,S.ap+"%","시작","끝"))+`<p>${["직선 관절 3개(X·Y·Z)를 쌓아요. 3D 프린터처럼 반듯하고 정확하지만 자리를 많이 차지해요.","옆으로 도는 두 마디에 위아래 축을 달아요. 위에서 부품을 빠르게 꽂는 조립에 강해요.","사람 팔처럼 회전 관절로 이뤄져요. 좁은 틈을 돌아 들어가기 좋지만 계산이 복잡해요."][S.atype]}</p>`,
       scene:S=>{
         const u=S.ap/100;
         if(S.atype===0){
           const x=-80+u*160, z=115-Math.sin(u*Math.PI)*45;
           const B=[part("pad","fl",0,0,{w:260,d:150,h:10}),{id:"p1",x:-120,y:-60,z:10,w:18,d:18,h:160,tone:"dark"},{id:"p2",x:102,y:-60,z:10,w:18,d:18,h:160,tone:"dark"},{id:"beam",x:-120,y:-60,z:158,w:240,d:22,h:16,tone:"acc"},part("robot1Joint","cr",x,-48,{kind:"lin",z:144,w:56,d:44,h:34,slide:0}),{id:"qz",x:x-6,y:-52,z:z,w:12,d:12,h:158-z,tone:"sun"},part("robot1Grip","gr",x,-48,{z:z-46,w:50,d:42,h:48,open:.35})];
           return {B,W:[{p:[[-80,-48,115],[0,-48,70],[80,-48,115]],tone:"sun",over:1}],L:[under(B[0],"직각(직교)형 · X·Y·Z 직선")],V:[[-140,-80,0],[140,80,190]]};
         }
         if(S.atype===1){
           const a=(-30+u*80)*RAD, b=(50-u*70)*RAD, L1=90, L2=75;
           const e=[-60+L1*Math.cos(a),L1*Math.sin(a)], t=[e[0]+L2*Math.cos(a+b),e[1]+L2*Math.sin(a+b)], qz=60+Math.cos(u*Math.PI*2)*24;
           const bs=part("robot1Joint","bs",-60,0,{kind:"base",w:70,d:70,h:130,m:"acc"});
           const B=[bs,prism("sa1",[[-60,0],[e[0],e[1]],[e[0]-8*Math.sin(a),e[1]+8*Math.cos(a)],[-60-8*Math.sin(a),8*Math.cos(a)]],{axis:"z",z:122,t:14,tone:"acc"}),prism("sa2",[[e[0],e[1]],[t[0],t[1]],[t[0]-7*Math.sin(a+b),t[1]+7*Math.cos(a+b)],[e[0]-7*Math.sin(a+b),e[1]+7*Math.cos(a+b)]],{axis:"z",z:104,t:14,tone:"sun"}),{id:"qz",x:t[0]-6,y:t[1]-6,z:qz,w:12,d:12,h:118-qz,tone:"dark"},part("robot1Grip","gr",t[0],t[1],{z:qz-44,w:48,d:40,h:46,open:.3})];
           return {B,L:[under(bs,"SCARA · 수평 회전 + 상하 직선")],V:[[-120,-120,0],[160,120,165]]};
         }
         const a=35+u*45, b=-90+u*55, r=arm2(a,b);
         const tr=Array.from({length:21},(_,i)=>{ const k=i/20, aa=(35+k*45)*RAD, bb=(-90+k*55)*RAD; return [30*SC*Math.cos(aa)+25*SC*Math.cos(aa+bb),35,H+30*SC*Math.sin(aa)+25*SC*Math.sin(aa+bb)]; });
         return {B:[...r.B,part("robot1Grip","gr",r.t[0],28,{z:H+r.t[1]-48,w:48,d:40,h:48,open:.4})],W:[{p:tr,tone:"sun",over:1}],L:[{id:"lb",x:0,y:40,z:0,dy:36,text:"다관절형 · 사람 팔 구조",tone:"mute"}],V:[[-100,-60,0],[210,80,220]]};
       }},
      {n:"남는 관절",k:"직접 해보기",h:"관절이 남으면 장애물을 피해요",
       b:`<p>평면 점은 관절 2개면 닿지만, <b>3개</b>면 손끝은 고정한 채 팔꿈치를 꺾어 장애물을 피해요.</p>`,
       c:S=>{ const r=arm3(S.red); return ctl(range("팔꿈치 자세","red",S.red,-40,40,10,S.red+"도","아래로","위로"))+`<p>${r.hit?"가운데 장애물에 <b>부딪혔어요!</b> 반대쪽으로 바꿔 보세요.":"손끝은 그대로 두고 장애물만 피해 갔어요. <b>여유 자유도</b>예요."}</p>`; },
       r:`사람 팔도 7자유도라 컵을 든 채 팔꿈치를 자유롭게 들어요.`,
       scene:S=>{
         const r=arm3(S.red), w=([x,z])=>[x*SC,H+z*SC], O=[0,H], tn=r.hit?"bad":"acc";
         const B=[part("robot1Joint","bs",0,-14,{kind:"base",w:68,d:68,h:68}),rod("r1",O,w(r.p1),{y:0,t:13,width:16,tone:tn}),pin("j1",O,14,8,11,"dark"),rod("r2",w(r.p1),w(r.p2),{y:15,t:12,width:15,tone:tn}),pin("j2",w(r.p1),28,7,9,"dark"),rod("r3",w(r.p2),w(r.p3),{y:28,t:10,width:13,tone:tn}),pin("j3",w(r.p2),39,7,8,"dark"),part("pack","obs",21*SC,14,{z:H+18*SC-18,w:36,d:36,h:36,m:r.hit?"bad":"navy"}),part("pack","tgt",36*SC,30,{z:H+16*SC-14,w:28,d:28,h:28,m:"sun"})];
         return {B,L:[{id:"ob",x:21*SC,y:14,z:H+18*SC+22,dy:-24,text:r.hit?"충돌!":"장애물",tone:r.hit?"bad":"mute"},{id:"tg",x:36*SC+24,y:30,z:H+16*SC-16,dy:26,text:"고정 목표",tone:"sun"}],V:[[-60,-50,0],[180,80,220]]};
       }},
      {n:"못 가는 자세",k:"직접 해보기",h:"팔을 쭉 펴면 움직임을 잃어요",
       b:`<p>두 마디가 일직선으로 <b>쭉 펴지면</b> 바깥으로 더 뻗지 못해요. 이런 자세를 <b>특이점</b>이라고 해요.</p>`,
       c:S=>{ const m=Math.abs(Math.sin(S.sb*RAD))*100; return ctl(range("팔꿈치 각도","sb",S.sb,-90,0,5,S.sb+"도","구부림","쭉 폄(0도)"))+`<p>여유 <b>${f0(m)}%</b>. ${S.sb===0?"<b>특이점</b>이에요. 바깥쪽으로는 속도를 못 내요.":S.sb<=-80?"90도에 가까워 어느 쪽으로도 고르게 움직여요.":"0도로 갈수록 바깥 움직임이 좁아져요."}</p>`; },
       r:`특이점 근처는 관절이 무리하게 빨라져 경로를 피해 짜요.`,
       scene:S=>{
         const a=35, r=arm2(a,S.sb,S.sb===0?"bad":"acc"), m=Math.abs(Math.sin(S.sb*RAD));
         const tx=r.t[0], tz=H+r.t[1], u=Math.atan2(r.t[1],r.t[0]);
         const W=[{p:[[tx,40,tz],[tx-Math.sin(u)*50,40,tz+Math.cos(u)*50]],tone:"acc",arrow:1,over:1}];
         if(m>.05) W.push({p:[[tx,40,tz],[tx+Math.cos(u)*50*m,40,tz+Math.sin(u)*50*m]],tone:"sun",arrow:1,over:1});
         return {B:r.B,W,L:[{id:"sp",x:tx,y:40,z:tz+34,dy:-22,text:S.sb===0?"특이점 · 바깥 막힘":`여유 ${f0(m*100)}%`,tone:S.sb===0?"bad":"sun"}],V:[[-60,-50,0],[220,70,220]]};
       }},
      {n:"용도 고르기",k:"직접 해보기",h:"일에 꼭 맞는 로봇 팔을 골라 봐요",
       b:`<p>현장마다 필요한 자유도와 모양이 달라요. 아래 작업에 가장 잘 맞는 로봇을 골라 보세요.</p>`,
       c:S=>{ const ok=S.pick===JOBS[S.job][1]; return ctl(picks("현장 작업","job",JOBS.map(j=>j[0]),S.job)+GAP+picks("로봇 고르기","pick",["직각(3축)","SCARA(4축)","다관절(6축)"],S.pick))+(ok?`<p class="ok-msg">정답이에요! ${JOBS[S.job][2]}</p>`:`<p>조금 아쉬워요. ${["부품을 위에서 빠르게 꽂는 일에는 수평 회전+상하 직선이 유리해요.","공중에서 도구를 여러 각도로 기울여야 해요. 6자유도가 필요해요.","반듯한 평면과 높이를 일정하게 쌓는 일은 직선 3축이 정확해요."][S.job]}</p>`); },
       scene:S=>{
         const ok=S.pick===JOBS[S.job][1], w=part(S.job===0?"chip":S.job===1?"server":"pad","wk",-140,0,{m:"sun",w:110,d:95,h:S.job===2?22:60});
         const rb=part("robot1Joint","rb",130,0,{kind:S.pick===0?"lin":S.pick===1?"rot":"base",w:105,d:86,h:84,m:ok?"green":"acc",st:ok?"ok":"busy"});
         return {B:[w,rb],W:[{...link(w,rb),tone:ok?"road":"cut",flow:ok?go2(1.4,"green"):null}],L:[under(w,JOBS[S.job][0]),above(rb,ok?"딱 맞아요!":"다른 모양을 골라요",{tone:ok?"ok":"bad"}),under(rb,["직각(3축)","SCARA(4축)","다관절(6축)"][S.pick])]};
       }}
    ]
  };
})();

/* ═════════ 2. 관절을 돌리는 힘 (ACTUATOR) ═════════ */
const ACTUATOR=(()=>{
  const RAD=Math.PI/180, H=82, SC=3.1, f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f0=v=>String(Math.round(v)+0);
  const RATIOS=[1,10,20,50];
  const pin=(id,p,y,d,r,tn)=>({id,x:p[0]-r,y,z:p[1]-r,w:r*2,d,h:r*2,...WHEEL,tone:tn});
  const reachX=eb=>.30*Math.cos(15*RAD)+.25*Math.cos((15+eb)*RAD);
  const reachZ=eb=>.30*Math.sin(15*RAD)+.25*Math.sin((15+eb)*RAD);

  return {id:"actuator",title:"관절을 돌리는 힘",sub:"작은 모터가 무거운 로봇 팔을 들어 올리는 힘과 한계를 N·m 단위로 계산해요.",legend:"기어비·토크·마찰은 N·m 단위로 어림해 실제로 계산한 값이에요.",key:"액추에이터 모터 감속기 기어비 토크 N·m 지렛대 백래시 브레이크 발열",
    init:()=>({step:0,gr:1,kg:3.5,eb:-90,bl:.6,pwr:0,brk:1,tq:10}),
    goals:[["모터와 감속 기어",0],["기어비로 토크와 속도 계산",1],["팔 길이와 필요한 토크",2],["기어 틈새(백래시)",4],["브레이크와 모터 발열",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["모터","빠르고 약함",0],["감속 뒤","느리고 강함",1]];
      if(s===1){ const r=RATIOS[S.gr], eff=r===1?1:.85; return [["출력 토크",f1(.5*r*eff)+" N·m",1],["출력 속도",num(3000/r)+" RPM",1]]; }
      if(s===2){ const t=S.kg*9.8*.3; return [["필요 토크",f1(t)+" N·m",1],["모터 한계","15.0 N·m",0]]; }
      if(s===3){ const rx=reachX(S.eb), t=3*9.8*rx; return [["수평 거리",f0(rx*100)+"cm",0],["어깨 토크",f1(t)+" N·m",1]]; }
      if(s===4){ const e=550*S.bl*RAD; return [["틈새 각도",f1(S.bl)+"도",0],["손끝 흔들림",f1(e)+"mm",1]]; }
      if(s===5) return [["전원",S.pwr?"꺼짐":"켜짐",0],["팔 상태",!S.pwr||S.brk?"안전 유지":"떨어짐!",1]];
      const tp=25+50*(S.tq/10)**2; return [["내는 토크",S.tq+" N·m",0],["예상 온도",f0(tp)+"°C",1]];
    },
    steps:[
      {n:"모터와 기어",k:"개념",h:"모터는 빠르고, 기어가 힘을 키워요",
       b:`<p>로봇 관절을 돌리는 장치를 <b>액추에이터</b>라고 해요. 작은 전기 모터는 빠르지만 돌리는 힘(<b>토크</b>)이 약해, <b>감속 기어</b>를 붙여 힘을 키워요.</p><p>전기와 자석으로 모터를 돌리는 원리는 ‘전기와 자석’ 앱에서 따로 다뤄요.</p>`,
       r:`토크 단위는 N·m예요. 1m 막대 끝에 1N(약 100g)을 달아 버티는 회전력이에요.`,
       scene:()=>{
         const mt=part("robot1Motor","mt",-140,0,{gear:10,w:140,d:80,h:84}), jt=part("robot1Joint","jt",120,0,{kind:"rot",w:90,d:90,h:76,ang:35});
         return {B:[mt,jt],W:[{...link(mt,jt),flow:go2(1.4,"sun")}],L:[under(mt,"모터 + 감속 기어"),above(mt,"빠른 회전 → 강한 힘",{tone:"sun"}),under(jt,"로봇 관절")]};
       }},
      {n:"기어비 계산",k:"직접 해보기",h:"느리게 돌리는 만큼 힘이 커져요",
       b:`<p>모터는 <b>0.5 N·m, 3,000 RPM</b>이에요. <b>기어비</b>를 키우면 토크는 곱해지고 속도는 나뉘어요(효율 85%).</p>`,
       c:S=>{ const r=RATIOS[S.gr], eff=r===1?1:.85, t=.5*r*eff, rpm=3000/r;
         return ctl(picks("기어비","gr",["1 : 1","10 : 1","20 : 1","50 : 1"],S.gr))+table(["","토크","속도"],[["모터 입력","0.5 N·m","3,000 RPM"],["<b>관절 출력</b>",`<b>${f1(t)} N·m</b>`,`<b>${num(rpm)} RPM</b>`]]); },
       r:`기어 마찰로 힘 일부가 열로 빠져 효율 85%로 어림했어요. 기어비가 클수록 힘은 커지고 속도는 줄어요.`,
       scene:S=>{
         const r=RATIOS[S.gr], eff=r===1?1:.85, t=.5*r*eff, rpm=3000/r;
         const mt=part("robot1Motor","mt",-170,0,{gear:r,w:136,d:78,h:82});
         const bt=part("bar","bt",60,0,{w:64,d:60,h:Math.max(8,t*7.5),m:"acc",grow:1});
         const bs=part("bar","bs",195,0,{w:64,d:60,h:Math.max(8,Math.log10(rpm+1)*45),m:"sun",grow:1});
         return {B:[mt,bt,bs],L:[under(mt,`기어비 ${r}:1`),above(bt,`${f1(t)} N·m`,{tone:""}),under(bt,"토크"),above(bs,`${num(rpm)} RPM`,{tone:"sun"}),under(bs,"속도")],V:[[230,0,185]]};
       }},
      {n:"들 수 있는 무게",k:"직접 해보기",h:"팔 끝에 몇 kg까지 들 수 있을까요?",
       b:`<p><b>30cm(0.3m)</b> 마디 끝에 짐을 매달았어요. 필요한 토크는 <b>무게 × 9.8 × 팔 길이</b>예요(팔 자체 무게 제외, 한계 <b>15 N·m</b>).</p>`,
       c:S=>{ const t=S.kg*9.8*.3, over=t>15;
         return ctl(range("짐 무게","kg",S.kg,1,8,.5,S.kg.toFixed(1)+"kg","1kg","8kg"))+`<p>${S.kg.toFixed(1)}kg × 9.8 × 0.3m = <b>${f1(t)} N·m</b>. ${over?"모터 한계 15 N·m를 넘어 <b>들어 올리지 못해요.</b>":"한계 15 N·m 안이라 거뜬히 들어 올려요."}</p>`; },
       scene:S=>{
         const t=S.kg*9.8*.3, over=t>15, mt=part("robot1Motor","mt",-160,0,{gear:20,st:over?"bad":"ok",hot:over?.8:.1});
         const O=[-95,70], E=[15,over?32:70], sz=26+S.kg*4;
         const br=part("bar","tb",195,0,{w:58,d:54,h:Math.min(180,t*8),m:over?"bad":"acc",grow:1});
         const B=[mt,rod("a1",O,E,{y:0,t:14,width:18,tone:over?"bad":"acc"}),pin("j1",O,15,8,11,"dark"),part("pack","ld",E[0],6,{z:E[1]-sz-6,w:sz,d:sz,h:sz,m:over?"bad":"sun"}),br];
         return {B,L:[under(mt,over?"과부하!":"어깨 모터",{tone:over?"bad":"mute"}),above(br,`${f1(t)} / 15 N·m`,{tone:over?"bad":""}),{id:"dl",x:E[0],y:6,z:E[1]+16,dy:-22,text:S.kg.toFixed(1)+"kg",tone:"sun"}],V:[[-210,-50,0],[240,70,190]]};
       }},
      {n:"뻗을수록 힘들어요",k:"직접 해보기",h:"팔을 뻗을수록 어깨가 힘들어요",
       b:`<p>같은 <b>3kg</b> 짐도 30·25cm 팔을 접을 때와 뻗을 때 어깨 토크가 달라요.</p>`,
       c:S=>{ const rx=reachX(S.eb), t=3*9.8*rx, over=t>15;
         return ctl(range("팔꿈치 펴기","eb",S.eb,-150,-15,15,S.eb+"도","바짝 접음","쭉 뻗음"))+`<p>거리 <b>${f0(rx*100)}cm</b> → <b>${f1(t)} N·m</b>. ${over?"멀리 뻗어 한계(15 N·m)를 넘었어요!":"당겨 들수록 지렛대가 짧아져 편해요."}</p>`; },
       r:`무거운 상자를 몸에 바짝 붙여 드는 이유와 같아요.`,
       scene:S=>{
         const rx=reachX(S.eb), rz=reachZ(S.eb), t=3*9.8*rx, over=t>15;
         const e=[30*SC*Math.cos(15*RAD),30*SC*Math.sin(15*RAD)], tp=[rx*100*SC,rz*100*SC], w=([x,z])=>[x,H+z], O=[0,H], tn=over?"bad":"acc";
         const B=[part("robot1Joint","bs",0,-14,{kind:"base",w:68,d:68,h:74,st:over?"bad":"ok"}),rod("l1",O,w(e),{y:0,t:14,width:18,tone:tn}),pin("j1",O,15,8,11,"dark"),rod("l2",w(e),w(tp),{y:16,t:12,width:15,tone:tn}),pin("j2",w(e),29,7,9,"dark"),part("pack","ld",tp[0],22,{z:H+tp[1]-34,w:32,d:32,h:30,m:over?"bad":"sun"})];
         const W=[{p:[[0,46,16],[tp[0],46,16]],tone:over?"bad":"sun",arrow:1,over:1}];
         return {B,W,L:[{id:"rx",x:tp[0]/2,y:46,z:16,dy:28,text:`거리 ${f0(rx*100)}cm`,tone:over?"bad":"sun"},{id:"tq",x:0,y:0,z:H+55,dy:-22,text:`${f1(t)} N·m`,tone:over?"bad":""}],V:[[-60,-50,0],[210,80,190]]};
       }},
      {n:"기어 틈새",k:"직접 해보기",h:"기어 틈새가 오차를 만들어요",
       b:`<p>기어 이빨 사이 미세한 틈 때문에 방향을 바꿀 때 헛도는 현상을 <b>백래시</b>라고 해요.</p>`,
       c:S=>{ const e=550*S.bl*RAD;
         return ctl(range("기어 틈새 각도","bl",S.bl,0,2,.2,f1(S.bl)+"도","정밀 감속기","일반 기어"))+`<p>55cm 끝에서 <b>${f1(e)}mm</b> 흔들려요. ${S.bl===0?"틈이 0이면 뻑뻑해 못 돌아요.":S.bl<=.4?"정밀 감속기여야 1~2mm 조립을 해요.":"작은 틈도 긴 팔 끝에선 크게 벌어져요."}</p>`; },
       r:`산업용 로봇은 틈새가 0.02도 안팎인 정밀 감속기를 써요.`,
       scene:S=>{
         const e=550*S.bl*RAD, mt=part("robot1Motor","mt",-160,0,{gear:20,gap:S.bl>0?1:0});
         const O=[-95,70], E=[95,70], dz=S.bl*16;
         const B=[mt,rod("a1",O,E,{y:0,t:14,width:16,tone:"acc"}),pin("tip",E,15,10,10,"sun")];
         const W=S.bl>0?[{p:[[E[0],20,E[1]-dz],[E[0],20,E[1]+dz]],tone:"bad",over:1},{p:[O,[E[0],20,E[1]+dz]],tone:"mute",over:1},{p:[O,[E[0],20,E[1]-dz]],tone:"mute",over:1}]:[];
         return {B,W,L:[under(mt,S.bl>0?"기어 틈새 있음":"틈새 최소",{tone:S.bl>0?"sun":"ok"}),{id:"er",x:E[0]+35,y:20,z:E[1]+dz,dy:-24,text:`흔들림 ${f1(e)}mm`,tone:S.bl>.6?"bad":"sun"}],V:[[-210,-50,0],[170,60,150]]};
       }},
      {n:"브레이크",k:"직접 해보기",h:"전원을 꺼도 팔이 떨어지지 않게 잡아요",
       b:`<p>정전이 되거나 전원을 끄면 팔이 중력에 툭 떨어져요. 그래서 전기가 끊기면 저절로 잠기는 <b>기계식 브레이크</b>를 달아요.</p>`,
       c:S=>ctl(picks("전원 상태","pwr",["켜짐","꺼짐 (정전)"],S.pwr)+GAP+picks("브레이크","brk",["없음","안전 브레이크 있음"],S.brk))+`<p>${!S.pwr?"전원이 켜져 있어 모터 힘으로 팔을 들고 있어요.":S.brk?"전기가 끊기자 스프링 브레이크가 축을 꽉 잡아 <b>팔이 그대로 멈췄어요.</b>":"브레이크가 없어서 전원이 꺼지자마자 팔이 <b>바닥으로 툭 떨어졌어요!</b>"}</p>`,
       r:`안전 브레이크는 전기를 넣어야 풀리고, 끊기면 저절로 잠겨요. 정전 때도 안전해요.`,
       scene:S=>{
         const drop=S.pwr&&!S.brk, lock=S.pwr&&S.brk;
         const mt=part("robot1Motor","mt",-150,0,{gear:20,brk:lock?1:0,st:!S.pwr?"ok":lock?"busy":"bad"});
         const O=[-85,72], E=drop?[10,18]:[40,86];
         return {B:[mt,rod("a1",O,E,{y:0,t:14,width:18,tone:drop?"bad":"acc"}),pin("j1",O,15,8,11,"dark"),part("pack","ld",E[0],6,{z:Math.max(4,E[1]-18),w:32,d:32,h:28,m:drop?"bad":"sun"})],L:[under(mt,!S.pwr?"모터로 버팀":lock?"브레이크 잠금!":"전원 끊김",{tone:drop?"bad":lock?"ok":"mute"}),{id:"st",x:E[0],y:6,z:E[1]+22,dy:-24,text:drop?"팔이 떨어졌어요!":"안전하게 유지",tone:drop?"bad":"ok"}],V:[[-210,-50,0],[110,60,140]]};
       }},
      {n:"모터 발열",k:"직접 해보기",h:"힘을 오래 쓰면 뜨거워져요",
       b:`<p>짐을 들고 버티기만 해도 <b>열</b>이 나요. 열은 토크의 <b>제곱</b>에 비례해 힘이 2배면 열은 4배예요.</p>`,
       c:S=>{ const tp=25+50*(S.tq/10)**2;
         return ctl(range("내는 토크","tq",S.tq,2,16,2,S.tq+" N·m","가볍게","최대(16)"))+`<p>예상 온도 <b>${f0(tp)}°C</b>. ${tp>100?"한계(100°C)를 넘어 보호 회로가 힘을 줄여요. 잠깐만 쓰는 <b>최대 토크</b>예요.":tp>70?"계속 버틸 수 있는 <b>정격 토크</b> 근처예요.":"여유롭게 오래 일할 수 있는 온도예요."}</p>`; },
       r:`스펙표에는 오래 쓰는 ‘정격 토크’와 잠깐 쓰는 ‘최대 토크’가 따로 적혀요.`,
       scene:S=>{
         const tp=25+50*(S.tq/10)**2, hot=Math.min(1,Math.max(0,(tp-30)/100));
         const mt=part("robot1Motor","mt",-120,0,{gear:20,hot,st:tp>100?"bad":tp>70?"busy":"ok",w:145,d:82,h:86});
         const tb=part("bar","tp",130,0,{w:64,d:60,h:Math.min(175,tp*1.1),m:tp>100?"bad":tp>70?"sun":"acc",grow:1});
         return {B:[mt,tb],W:[{p:[[85,0,110],[175,0,110]],tone:"bad",over:1}],L:[under(mt,tp>100?"과열! 출력 제한":"모터 온도",{tone:tp>100?"bad":"mute"}),above(tb,`${f0(tp)}°C`,{tone:tp>100?"bad":"sun"}),under(tb,"안전 한계 100°C")],V:[[-190,-50,0],[210,60,195]]};
       }}
    ]
  };
})();

/* ═════════ 3. 손끝에서 각도 거꾸로 (INVKIN) ═════════ */
const INVKIN=(()=>{
  const A=30, B=25, H=76, SC=3.2, RAD=Math.PI/180, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f0=v=>String(Math.round(v)+0);
  const fk=(a,b)=>{ const e=[A*Math.cos(a*RAD),A*Math.sin(a*RAD)]; return {e,t:[e[0]+B*Math.cos((a+b)*RAD),e[1]+B*Math.sin((a+b)*RAD)]}; };
  const ik=(x,z,up)=>{
    const d=Math.hypot(x,z), ok=d<=A+B&&d>=A-B, cosB=(d*d-A*A-B*B)/(2*A*B), c=clamp(cosB,-1,1);
    const b=Math.acos(c)/RAD*(up!==x<0?-1:1);
    const a=(Math.atan2(z,x)-Math.atan2(B*Math.sin(b*RAD),A+B*Math.cos(b*RAD)))/RAD;
    return {ok,d,cosB,a,b};
  };
  const pin=(id,p,y,d,r,tn)=>({id,x:p[0]-r,y,z:p[1]-r,w:r*2,d,h:r*2,...WHEEL,tone:tn});
  const arm=(a,b,tone="acc")=>{
    const {e,t}=fk(a,b), w=([x,z])=>[x*SC,H+z*SC], O=[0,H];
    return {e,t,B:[part("robot1Joint","bs",0,-14,{kind:"base",w:68,d:68,h:70}),rod("l1",O,w(e),{y:0,t:14,width:18,tone}),pin("j1",O,15,8,11,"dark"),rod("l2",w(e),w(t),{y:16,t:12,width:15,tone}),pin("j2",w(e),29,7,9,"dark"),part("robot1Grip","gr",t[0]*SC,26,{z:H+t[1]*SC-36,w:42,d:34,h:42,open:.35,m:tone==="bad"?"bad":"sun"})]};
  };
  const arcPts=(r,a0,a1)=>Array.from({length:37},(_,i)=>{ const g=(a0+(a1-a0)*i/36)*RAD; return [r*SC*Math.cos(g),30,H+r*SC*Math.sin(g)]; });
  const circ=u=>[30+12*Math.cos(u*2*Math.PI),16+12*Math.sin(u*2*Math.PI)];
  // 7단계: 시작 (28,22) 팔꿈치 위 -> 목표 (36,12)
  const H0=ik(28,22,true), H1U=ik(36,12,true), H1D=ik(36,12,false);
  const V=[[-90,-50,0],[220,70,250]];

  return {id:"invkin",title:"손끝에서 각도 거꾸로",sub:"원하는 손끝 자리에서 두 관절 각도를 코사인 법칙으로 거꾸로 구해요.",legend:"마디 길이 30cm·25cm 팔에서 코사인 법칙으로 실제로 계산한 값이에요.",key:"정기구학 역기구학 코사인 법칙 팔꿈치 위 아래 작업 공간 한계 각도 자취",
    init:()=>({step:0,dir:0,a1:65,b1:-60,tx:32,tz:16,trail:[],dist:40,up:0,od:42,lz:15,ck:0,near:0,ht:1}),
    enter:S=>{
      if(S.step===0){ const p=fk(S.a1,S.b1).t; S.trail=[[p[0]*SC,36,H+p[1]*SC]]; }
      if(S.step===5) S.ck=0;
      if(S.step===6) S.ht=1;
    },
    changed:(S,k)=>{
      if(S.step===0&&(k==="a1"||k==="b1"||k==="tx"||k==="tz")){
        const p=S.dir?fk(ik(S.tx,S.tz,true).a,ik(S.tx,S.tz,true).b).t:fk(S.a1,S.b1).t;
        S.trail.push([p[0]*SC,36,H+p[1]*SC]); if(S.trail.length>40) S.trail.shift();
      }
      if(S.step===6&&k==="near") S.ht=1;
    },
    acts:{
      circle:(S,dt)=>{ if(S.ck>=100) S.ck=0; S.ck=Math.min(100,S.ck+dt*30); return S.ck<100; },
      hop:(S,dt)=>{ if(S.ht>=1) S.ht=0; S.ht=Math.min(1,S.ht+dt*.7); return S.ht<1; }
    },
    goals:[["앞으로 계산과 거꾸로 계산",0],["코사인 법칙으로 팔꿈치 각 구하기",1],["두 가지 답과 닿지 않는 곳",2],["관절 한계 각도 지키기",4],["원 그리기와 가까운 답 고르기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const g=S.dir?ik(S.tx,S.tz,true):{a:S.a1,b:S.b1}, t=fk(g.a,g.b).t; return [["어깨·팔꿈치",`${f0(g.a)}도, ${f0(g.b)}도`,S.dir===1],["손끝",`(${f0(t[0])}, ${f0(t[1])})cm`,S.dir===0]]; }
      if(s===1){ const c=(S.dist*S.dist-A*A-B*B)/(2*A*B), b=Math.acos(clamp(c,-1,1))/RAD; return [["거리 d",S.dist+"cm",0],["cos(팔꿈치)",c.toFixed(2),1],["팔꿈치 각",f1(b)+"도",1]]; }
      if(s===2){ const g=ik(S.tx,16,S.up===0); return [["자세",S.up?"팔꿈치 아래":"팔꿈치 위",1],["각도",`${f0(g.a)}도, ${f0(g.b)}도`,1]]; }
      if(s===3){ const g=ik(S.od,0,true); return [["목표 거리",S.od+"cm",0],["닿나요?",g.ok?"닿아요":"안 닿아요",1]]; }
      if(s===4){ const g=ik(30,S.lz,S.up===0), ok=g.a>=0&&g.a<=135&&Math.abs(g.b)<=120; return [["어깨 각도",f0(g.a)+"도",1],["한계 안?",ok?"가능":"한계 초과",1]]; }
      if(s===5){ const p=circ(S.ck/100), g=ik(p[0],p[1],true); return [["진행",f0(S.ck)+"%",1],["각도",`${f0(g.a)}도, ${f0(g.b)}도`,0]]; }
      const tgt=S.near?H1D:H1U, mv=Math.abs(tgt.a-H0.a)+Math.abs(tgt.b-H0.b);
      return [["고른 답",S.near?"반대(팔꿈치 아래)":"가까운(팔꿈치 위)",1],["총 회전량",f0(mv)+"도",1]];
    },
    steps:[
      {n:"앞과 거꾸로",k:"직접 해보기",h:"각도에서 자리로, 자리에서 각도로",
       b:`<p>각도→자리는 <b>정기구학</b>, 자리→각도는 <b>역기구학</b>이에요. 움직이면 손끝 자취가 남아요.</p>`,
       c:S=>{ const g=S.dir?ik(S.tx,S.tz,true):{a:S.a1,b:S.b1,ok:true}, t=fk(g.a,g.b).t;
         return ctl(picks("계산 방향","dir",["앞으로 (각도)","거꾸로 (자리)"],S.dir)+(S.dir?range("목표 가로","tx",S.tx,15,45,5,S.tx+"cm","15cm","45cm")+range("목표 높이","tz",S.tz,-5,35,5,S.tz+"cm","-5cm","35cm"):range("어깨 각도","a1",S.a1,10,130,5,S.a1+"도","10도","130도")+range("팔꿈치 각도","b1",S.b1,-130,110,5,S.b1+"도","-130도","110도")))+`<p>${S.dir?(g.ok?`(${S.tx}, ${S.tz})cm에 닿으려면 어깨 <b>${f0(g.a)}도</b>, 팔꿈치 <b>${f0(g.b)}도</b>예요.`:`(${S.tx}, ${S.tz})cm는 55cm 밖이라 가장 가까운 방향(<b>${f0(g.a)}도</b>)으로 뻗어요.`):`손끝 자리는 <b>(${f1(t[0])}, ${f1(t[1])})cm</b>예요.`}</p>`; },
       scene:S=>{ const g=S.dir?ik(S.tx,S.tz,true):{a:S.a1,b:S.b1}, r=arm(g.a,g.b);
         const W=S.trail.length>1?[{p:S.trail,tone:"sun",over:1}]:[];
         return {B:r.B,W,L:[{id:"tp",x:r.t[0]*SC,y:36,z:H+r.t[1]*SC+26,dy:-22,text:`(${f0(r.t[0])}, ${f0(r.t[1])})`,tone:"sun"}],V}; }},
      {n:"코사인 법칙",k:"직접 해보기",h:"세 변으로 팔꿈치 각을 풀어요",
       b:`<p>세 변 <b>30cm, 25cm, 거리 d</b> 삼각형에서 <b>코사인 법칙</b>으로 팔꿈치 각도를 구해요.</p>`,
       c:S=>{ const d=S.dist, c=(d*d-A*A-B*B)/(2*A*B), ang=Math.acos(clamp(c,-1,1))/RAD;
         return ctl(range("목표 거리 d","dist",S.dist,10,54,2,d+"cm","10cm","54cm"))+table(["단계","계산","값"],[["cos θ₂",`(${d}²−1525) ÷ 1500`,`<b>${c.toFixed(2)}</b>`],["팔꿈치 각",`arccos(${c.toFixed(2)})`,`<b>${f1(ang)}도</b>`]]); },
       r:`1525는 30²+25², 1500은 2×30×25예요. 팔꿈치 각을 풀면 어깨 각도 바로 구해요.`,
       scene:S=>{
         const g=ik(S.dist,8,true), r=arm(g.a,g.b), w=([x,z])=>[x*SC,42,H+z*SC];
         const W=[{p:[[0,42,H],w(r.e),w(r.t),[0,42,H]],tone:"sun",over:1}];
         return {B:r.B,W,L:[{id:"l1",x:r.e[0]*SC*.5-42,y:42,z:H+r.e[1]*SC*.5+14,dy:-22,text:"30cm",tone:"mute"},{id:"l2",x:(r.e[0]+r.t[0])*SC*.5+46,y:42,z:H+(r.e[1]+r.t[1])*SC*.5+10,dy:-8,text:"25cm",tone:"mute"},{id:"dd",x:r.t[0]*SC*.5+6,y:42,z:H+r.t[1]*SC*.5-28,dy:30,text:`d = ${S.dist}cm`,tone:"sun"}],V};
       }},
      {n:"답이 두 개",k:"직접 해보기",h:"같은 자리라도 자세가 둘이에요",
       b:`<p>코사인 값은 플러스와 마이너스 각도가 같아요. 같은 자리에도 <b>팔꿈치 위</b>와 <b>아래</b> 두 답이 나와요.</p>`,
       c:S=>{ const gu=ik(S.tx,16,true), gd=ik(S.tx,16,false);
         return ctl(picks("자세 고르기","up",["팔꿈치 위","팔꿈치 아래"],S.up)+range("목표 가로","tx",S.tx,15,45,5,S.tx+"cm","15cm","45cm"))+`<p>위 (${f0(gu.a)}도, ${f0(gu.b)}도) · 아래 (${f0(gd.a)}도, ${f0(gd.b)}도). 점선도 같은 목표에 닿아요.</p>`; },
       r:`선반 위는 팔꿈치 위, 테이블 아래는 아래쪽 답을 골라요.`,
       scene:S=>{
         const g1=ik(S.tx,16,S.up===0), g2=ik(S.tx,16,S.up!==0), r=arm(g1.a,g1.b), alt=fk(g2.a,g2.b);
         const W=[{p:[[0,40,H],[alt.e[0]*SC,40,H+alt.e[1]*SC],[alt.t[0]*SC,40,H+alt.t[1]*SC]],tone:"mute",over:1}];
         return {B:[...r.B,part("pack","tg",S.tx*SC,28,{z:H+16*SC-14,w:26,d:26,h:26,m:"sun"})],W,L:[{id:"al",x:alt.e[0]*SC,y:40,z:H+alt.e[1]*SC,dy:S.up?-28:32,text:"다른 답",tone:"mute"},{id:"tg",x:S.tx*SC+32,y:28,z:H+16*SC+(S.up?-14:20),dy:S.up?28:-28,text:"같은 목표",tone:"sun"}],V};
       }},
      {n:"답이 없을 때",k:"직접 해보기",h:"너무 멀거나 가까우면 못 닿아요",
       b:`<p>30cm·25cm 팔이 닿는 거리는 <b>5cm ~ 55cm</b>예요. 이 밖에서는 코사인 값이 −1~1을 벗어나 답이 없어요.</p>`,
       c:S=>{ const g=ik(S.od,0,true);
         return ctl(range("목표 거리","od",S.od,0,70,5,S.od+"cm","0cm","70cm"))+`<p>cos θ₂ = <b>${g.cosB.toFixed(2)}</b>. ${S.od>55?`1을 넘었어요. 팔을 다 펴도 <b>${S.od-55}cm</b> 모자라요.`:S.od<5?`−1보다 작아요. 다 접어도 5cm라 안쪽은 못 닿아요.`:"−1과 1 사이라 정확히 닿을 수 있어요."}</p>`; },
       scene:S=>{
         const g=ik(S.od,0,true), r=arm(g.a,g.b,g.ok?"acc":"bad");
         const W=[{p:arcPts(A+B,-20,110),tone:"acc",over:1},{p:arcPts(A-B,-20,110),tone:"bad",over:1}];
         return {B:[...r.B,part("pack","tg",S.od*SC,28,{z:H-14,w:26,d:26,h:26,m:g.ok?"sun":"bad"})],W,L:[{id:"tg",x:S.od*SC,y:28,z:H+20,dy:-24,text:g.ok?"닿아요":"안 닿아요",tone:g.ok?"ok":"bad"}],V:[[-60,-50,0],[240,70,260]]};
       }},
      {n:"한계 각도",k:"직접 해보기",h:"관절이 꺾이는 범위가 정해져 있어요",
       b:`<p>전선이 꼬이거나 몸체에 부딪히지 않게 <b>한계 각도</b>를 둬요. 여기서는 어깨 <b>0~135도</b>, 팔꿈치 <b>−120~120도</b>만 허용해요.</p>`,
       c:S=>{ const g=ik(30,S.lz,S.up===0), alt=ik(30,S.lz,S.up!==0), ok=g.a>=0&&g.a<=135&&Math.abs(g.b)<=120, aok=alt.a>=0&&alt.a<=135&&Math.abs(alt.b)<=120;
         return ctl(range("목표 높이","lz",S.lz,-25,40,5,S.lz+"cm","낮음","높음")+GAP+picks("팔꿈치 방향","up",["팔꿈치 위","팔꿈치 아래"],S.up))+`<p>어깨 <b>${f0(g.a)}도</b>, 팔꿈치 <b>${f0(g.b)}도</b>. ${ok?"한계 안에 들어와 안전하게 갈 수 있어요.":aok?"어깨 한계(0~135도)를 벗어났어요. <b>반대쪽 팔꿈치</b>로 바꿔 보세요!":"두 자세 모두 한계를 벗어나 이 자리는 피해야 해요."}</p>`; },
       scene:S=>{
         const g=ik(30,S.lz,S.up===0), ok=g.a>=0&&g.a<=135&&Math.abs(g.b)<=120, r=arm(g.a,g.b,ok?"acc":"bad");
         const W=[{p:[[0,34,H],[165,34,H]],tone:"bad",over:1},{p:[[0,34,H],[-115,34,H+115]],tone:"bad",over:1}];
         return {B:[...r.B,part("pack","tg",30*SC,28,{z:H+S.lz*SC-13,w:24,d:24,h:24,m:ok?"sun":"bad"})],W,L:[{id:"lm",x:165,y:34,z:H-16,dy:22,text:"어깨 0도 한계",tone:"bad"},{id:"st",x:r.e[0]*SC,y:34,z:H+r.e[1]*SC+24,dy:-22,text:ok?"허용 범위":"한계 초과!",tone:ok?"ok":"bad"}],V:[[-120,-50,0],[210,70,240]]};
       }},
      {n:"원 그리기",k:"직접 해보기",h:"점을 이어 풀면 손끝이 원을 그려요",
       b:`<p>원 위의 점을 차례로 역기구학에 넣어요. 두 관절 각도가 매 순간 바뀌면서 손끝이 동그란 <b>자취</b>를 그려요.</p>`,
       c:S=>{ const p=circ(S.ck/100), g=ik(p[0],p[1],true);
         return ctl(range("그리기 진행","ck",S.ck,0,100,5,f0(S.ck)+"%","0%","100%")+GAP+playBtn("circle",S.ck>=100?"다시 그리기":"원 그려 보기",16))+`<p>지금 손끝 (${f0(p[0])}, ${f0(p[1])})cm · 어깨 <b>${f0(g.a)}도</b>, 팔꿈치 <b>${f0(g.b)}도</b></p>`; },
       scene:S=>{
         const p=circ(S.ck/100), g=ik(p[0],p[1],true), r=arm(g.a,g.b);
         const n=Math.max(1,Math.round(S.ck*.48)), tr=Array.from({length:n+1},(_,i)=>{ const q=circ(Math.min(S.ck/100,i/48)); return [q[0]*SC,38,H+q[1]*SC]; });
         return {B:r.B,W:n>1?[{p:tr,tone:"sun",over:1}]:[],L:[{id:"cl",x:30*SC,y:38,z:H+28*SC,dy:-22,text:S.ck>=100?"원 완성!":"손끝 자취",tone:"sun"}],V};
       }},
      {n:"가까운 답",k:"직접 해보기",h:"지금 자세에서 덜 움직이는 답을 골라요",
       b:`<p>옆 자리로 옮길 때 답이 두 개면 <b>관절이 적게 도는 쪽</b>을 골라요. 반대 답을 고르면 팔이 크게 휘둘려 위험해요.</p>`,
       c:S=>{ const tgt=S.near?H1D:H1U, mv=Math.abs(tgt.a-H0.a)+Math.abs(tgt.b-H0.b);
         return ctl(picks("답 고르기","near",["가까운 답 (팔꿈치 위)","반대 답 (팔꿈치 아래)"],S.near)+GAP+playBtn("hop",S.ht>=1?"다시 이동하기":"목표로 이동",16))+`<p>관절이 돌아야 하는 합: <b>${f0(mv)}도</b>. ${S.near?"팔꿈치를 뒤집느라 팔이 크게 휘둘려요. 주변과 부딪히기 쉬워요.":"조금만 돌려도 부드럽고 빠르게 도착해요."}</p>`; },
       scene:S=>{
         const tgt=S.near?H1D:H1U, a=H0.a+(tgt.a-H0.a)*S.ht, b=H0.b+(tgt.b-H0.b)*S.ht, r=arm(a,b,S.near?"bad":"acc");
         const n=Math.max(2,Math.round(S.ht*24)), tr=Array.from({length:n+1},(_,i)=>{ const u=S.ht*i/n, q=fk(H0.a+(tgt.a-H0.a)*u,H0.b+(tgt.b-H0.b)*u).t; return [q[0]*SC,38,H+q[1]*SC]; });
         return {B:[...r.B,part("pack","tg",36*SC,28,{z:H+12*SC-13,w:24,d:24,h:24,m:"sun"})],W:[{p:tr,tone:S.near?"bad":"sun",over:1}],L:[{id:"mv",x:r.t[0]*SC,y:38,z:H+r.t[1]*SC+26,dy:-22,text:S.near?"크게 휘둘림":"짧은 이동",tone:S.near?"bad":"ok"}],V};
       }}
    ]
  };
})();

/* ═════════ 4. 부드럽게 움직이기 (TRAJ) ═════════ */
const TRAJ=(()=>{
  const A=30, B=25, H=76, SC=3.1, RAD=Math.PI/180, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f2=v=>v.toFixed(2), f0=v=>String(Math.round(v)+0);
  const fk=(a,b)=>{ const e=[A*Math.cos(a*RAD),A*Math.sin(a*RAD)]; return {e,t:[e[0]+B*Math.cos((a+b)*RAD),e[1]+B*Math.sin((a+b)*RAD)]}; };
  const ik=(x,z)=>{ const d=Math.hypot(x,z), c=clamp((d*d-A*A-B*B)/(2*A*B),-1,1), b=-Math.acos(c)/RAD; return {a:(Math.atan2(z,x)-Math.atan2(B*Math.sin(b*RAD),A+B*Math.cos(b*RAD)))/RAD,b}; };
  const pin=(id,p,y,d,r,tn)=>({id,x:p[0]-r,y,z:p[1]-r,w:r*2,d,h:r*2,...WHEEL,tone:tn});
  const arm=(a,b,tone="acc")=>{
    const {e,t}=fk(a,b), w=([x,z])=>[x*SC,H+z*SC], O=[0,H];
    return {t,B:[part("robot1Joint","bs",0,-14,{kind:"base",w:66,d:66,h:68}),rod("l1",O,w(e),{y:0,t:13,width:17,tone}),pin("j1",O,14,8,10,"dark"),rod("l2",w(e),w(t),{y:15,t:11,width:14,tone}),pin("j2",w(e),27,7,9,"dark"),pin("tip",w(t),27,10,10,"sun")]};
  };
  // 사다리꼴 속도 프로파일 계산 (이동 각도 90도)
  const trap=(vm,am,D=90)=>{
    let ta=vm/am, da=.5*am*ta*ta, tc=0, vp=vm;
    if(2*da>=D){ ta=Math.sqrt(D/am); vp=am*ta; } else tc=(D-2*da)/vm;
    const T=2*ta+tc, vel=t=>t<0||t>T?0:t<ta?am*t:t<ta+tc?vp:am*(T-t);
    return {ta,tc,T,vp,vel,tri:tc===0};
  };
  // 5단계 경유점: A(16,8) -> B(28,32) -> C(42,8)
  const wpPos=(u,blend)=>{
    const P0=[16,8], P1=[28,32], P2=[42,8];
    if(blend){ const k=1-u; return [k*k*P0[0]+2*k*u*P1[0]+u*u*P2[0],k*k*P0[1]+2*k*u*P1[1]+u*u*P2[1]]; }
    if(u<.5){ const k=u*2, s=3*k*k-2*k*k*k; return [P0[0]+(P1[0]-P0[0])*s,P0[1]+(P1[1]-P0[1])*s]; }
    const k=(u-.5)*2, s=3*k*k-2*k*k*k; return [P1[0]+(P2[0]-P1[0])*s,P1[1]+(P2[1]-P1[1])*s];
  };
  const V=[[-80,-50,0],[210,70,240]];

  return {id:"traj",title:"부드럽게 움직이기",sub:"관절이 퉁기지 않고 제시간에 목적지까지 가는 속도 계획을 세워요.",legend:SIM,key:"궤적 사다리꼴 속도 가속도 저크 S커브 경유점 동기화",
    init:()=>({step:0,vmax:60,amax:120,jrk:0,st:1,u:50,blend:1,wt:1,sync:1,st2:1,cv:60,ca:120}),
    enter:S=>{ S.st=1; S.wt=1; S.st2=1; },
    changed:(S,k)=>{ if(k==="jrk") S.st=1; if(k==="blend") S.wt=1; if(k==="sync") S.st2=1; },
    acts:{
      shake:(S,dt)=>{ if(S.st>=1) S.st=0; S.st=Math.min(1,S.st+dt*.75); return S.st<1; },
      wp:(S,dt)=>{ if(S.wt>=1) S.wt=0; S.wt=Math.min(1,S.wt+dt*(S.blend?.55:.38)); return S.wt<1; },
      sy:(S,dt)=>{ if(S.st2>=1) S.st2=0; S.st2=Math.min(1,S.st2+dt*.5); return S.st2<1; }
    },
    goals:[["궤적이 필요한 이유",0],["사다리꼴 속도와 시간 계산",1],["급가속 충격과 S-커브",2],["부드러운 3차 곡선",3],["경유점과 여러 관절 맞추기",4],["제한 안에서 가장 빠르게",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["목표","0도 → 90도",0],["문제","순간이동 불가",1]];
      if(s===1){ const r=trap(S.vmax,S.amax); return [["걸린 시간",f2(r.T)+"초",1],["모양",r.tri?"삼각형":"사다리꼴",0]]; }
      if(s===2) return [["가속 방식",S.jrk?"S-커브":"사다리꼴",0],["물컵 흔들림",S.jrk?"적음":"큼!",1]];
      if(s===3){ const u=S.u/100; return [["각도",f1(90*(3*u*u-2*u*u*u))+"도",1],["속도",f1(45*(6*u-6*u*u))+"도/초",1]]; }
      if(s===4) return [["방식",S.blend?"둥글게 스치기":"멈췄다 가기",0],["예상 시간",S.blend?"2.3초":"3.2초",1]];
      if(s===5) return [["어깨 도착","2.0초",0],["팔꿈치 도착",S.sync?"2.0초 (같음)":"0.67초 (먼저)",1]];
      const r=trap(S.cv,S.ca), safe=S.cv<=90&&S.ca<=180;
      return [["도착 시간",f2(r.T)+"초",1],["안전 제한",safe?"지킴":"초과!",1]];
    },
    steps:[
      {n:"순간이동 불가",k:"개념",h:"명령을 확 바꾸면 팔이 덜컹거려요",
       b:`<p>목표를 0도에서 90도로 한 번에 주면 모터가 순간이동할 수 없어 처음부터 <b>최대 힘</b>으로 퉁겨 나가요. 그래서 시간마다 거쳐 갈 <b>궤적</b>을 미리 짜요.</p>`,
       r:`어디를 지날지 정하는 걸 ‘경로’, 시간별 속도까지 정하는 걸 ‘궤적’이라고 해요.`,
       scene:()=>{
         const r=arm(60,-30), mn=part("monitor","mn",195,-60,{data:[.1,.1,.1,.88,.88,.88,.88],st:"bad",w:126,h:108});
         return {B:[...r.B,mn],L:[{id:"ar",x:0,y:40,z:0,dy:34,text:"로봇 팔",tone:"mute"},above(mn,"갑자기 뛰는 명령",{tone:"bad"}),under(mn,"속도 계획이 필요해요")],V:[[-80,-90,0],[260,70,220]]};
       }},
      {n:"사다리꼴 속도",k:"직접 해보기",h:"올리고, 유지하고, 줄여요",
       b:`<p>가장 흔한 방법은 속도를 <b>사다리꼴</b>로 만드는 거예요. 90도를 돌 때 최대 속도와 가속도로 걸리는 시간을 실제로 계산해요.</p>`,
       c:S=>{ const r=trap(S.vmax,S.amax);
         return ctl(range("최대 속도","vmax",S.vmax,30,120,15,S.vmax+"도/초","느림","빠름")+range("가속도","amax",S.amax,60,240,30,S.amax+"도/초²","부드럽게","급하게"))+`<p>총 <b>${f2(r.T)}초</b> 걸려요. ${r.tri?"거리가 짧아 최대 속도에 닿기 전에 감속하는 <b>삼각형</b>이 됐어요.":`가속 ${f2(r.ta)}초 · 등속 ${f2(r.tc)}초 · 감속 ${f2(r.ta)}초예요.`}</p>`; },
       scene:S=>{
         const r=trap(S.vmax,S.amax), N=15, vs=seq(N,i=>r.vel((i+.5)/N*r.T));
         const B=chart(vs,{sp:32,w:24,d:50,unit:1.4,id:"tr",lag:10,tone:i=>{ const t=(i+.5)/N*r.T; return t<r.ta||t>r.ta+r.tc?"sun":"acc"; }});
         const ck=part("clock","ck",-290,0,{t:Math.min(.95,r.T/4),w:66,d:66,h:80});
         return {B:[ck,...B],L:[under(ck,`총 ${f2(r.T)}초`,{tone:"sun"}),above(B[7],`최고 ${f0(r.vp)}도/초`)],V:[[-320,-40,0],[260,40,185]]};
       }},
      {n:"급가속 충격",k:"직접 해보기",h:"가속도가 뚝 바뀌면 흔들려요",
       b:`<p>사다리꼴은 가속도가 0에서 최대로 <b>뚝</b> 뛰어요. 이 변화량(<b>저크</b>)이 크면 팔 끝이 출렁거려요.</p>`,
       c:S=>ctl(picks("가속 방식","jrk",["갑자기 가속 (사다리꼴)","천천히 가속 (S-커브)"],S.jrk)+GAP+playBtn("shake",S.st>=1?"다시 움직이기":"물컵 옮기기",16))+`<p>${S.jrk?"가속도를 부드럽게 올리고 내려 물컵이 거의 흔들리지 않아요.":"출발과 멈출 때 가속도가 뚝 바뀌어 물컵이 크게 출렁여요."}</p>`,
       r:`엘리베이터가 부드럽게 출발·정지하는 것도 S-커브로 저크를 줄인 덕분이에요.`,
       scene:S=>{
         const u=S.st, s=3*u*u-2*u*u*u, ang=20+65*s;
         const wob=S.jrk?0:Math.sin(u*Math.PI*10)*Math.sin(u*Math.PI)*18;
         const r=arm(ang,-40+wob*.6,S.jrk?"acc":"bad");
         const mn=part("monitor","mn",215,-55,{data:S.jrk?[0,.1,.35,.7,.95,.7,.35,.1,0]:[0,.95,.95,.95,.95,.95,.95,.95,0],st:S.jrk?"ok":"bad",w:122,h:104});
         const cup=part("pack","cup",r.t[0]*SC,26,{z:H+r.t[1]*SC+4,w:24,d:24,h:28,m:S.jrk?"teal":"bad"});
         return {B:[...r.B,cup,mn],L:[above(mn,S.jrk?"부드러운 가속":"뚝 뛰는 가속",{tone:S.jrk?"ok":"bad"}),{id:"cp",x:r.t[0]*SC,y:26,z:H+r.t[1]*SC+40,dy:-22,text:S.jrk?"안정적":"출렁!",tone:S.jrk?"ok":"bad"}],V:[[-80,-90,0],[275,70,240]]};
       }},
      {n:"부드러운 곡선",k:"직접 해보기",h:"3차 곡선으로 출발과 도착을 매끄럽게",
       b:`<p>출발과 도착에서 속도가 딱 0이 되게 <b>3차 곡선</b>으로 이어요. 시간을 옮기며 각도와 속도가 어떻게 변하는지 보세요.</p>`,
       c:S=>{ const u=S.u/100, pos=90*(3*u*u-2*u*u*u), vel=45*(6*u-6*u*u);
         return ctl(range("시간 (총 2초)","u",S.u,0,100,5,f2(u*2)+"초","0초","2초"))+`<p>각도 <b>${f1(pos)}도</b>, 속도 <b>${f1(vel)}도/초</b>. ${S.u===0||S.u===100?"양끝에서 속도가 0이라 충격 없이 시작하고 멈춰요.":S.u===50?"한가운데(1초)에서 속도가 가장 빨라요(67.5도/초).":"가운데로 갈수록 빨라졌다가 도착 전에 자연스럽게 줄어요."}</p>`; },
       scene:S=>{
         const u=S.u/100, pos=90*(3*u*u-2*u*u*u), r=arm(10+pos,-35);
         const tr=Array.from({length:25},(_,i)=>{ const k=i/24, q=fk(10+90*(3*k*k-2*k*k*k),-35).t; return [q[0]*SC,36,H+q[1]*SC]; });
         const mn=part("monitor","mn",215,-55,{data:seq(11,i=>{ const k=i/10; return 3*k*k-2*k*k*k; }),st:"ok",w:122,h:104});
         return {B:[...r.B,mn],W:[{p:tr,tone:"sun",over:1}],L:[above(mn,"S자 위치 곡선",{tone:"ok"}),{id:"ps",x:r.t[0]*SC,y:36,z:H+r.t[1]*SC+24,dy:-22,text:f0(pos)+"도",tone:"sun"}],V:[[-80,-90,0],[275,70,250]]};
       }},
      {n:"중간 지점",k:"직접 해보기",h:"중간에 멈출까요, 둥글게 스칠까요?",
       b:`<p>장애물 너머로 갈 때는 <b>경유점</b>을 둬요. 중간에 멈췄다 가면 느리고, 둥글게 스쳐 지나가면 빠르고 부드러워요.</p>`,
       c:S=>ctl(picks("경유점 지나기","blend",["잠깐 멈췄다 가기","둥글게 스쳐 가기"],S.blend)+GAP+playBtn("wp",S.wt>=1?"다시 이동":"이동해 보기",16))+`<p>${S.blend?"중간에 멈추지 않고 둥글게 넘어가 <b>2.3초</b> 만에 도착해요.":"경유점에서 속도를 0까지 줄였다 다시 출발해 <b>3.2초</b> 걸려요."}</p>`,
       scene:S=>{
         const p=wpPos(S.wt,S.blend), g=ik(p[0],p[1]), r=arm(g.a,g.b);
         const tr=Array.from({length:31},(_,i)=>{ const q=wpPos(i/30,S.blend); return [q[0]*SC,36,H+q[1]*SC]; });
         const obs=part("pack","obs",29*SC,26,{z:H+6*SC-12,w:32,d:32,h:34,m:"navy"});
         return {B:[...r.B,obs],W:[{p:tr,tone:"sun",over:1}],L:[{id:"wp",x:28*SC,y:36,z:H+34*SC,dy:-22,text:S.blend?"둥근 경유":"정지 경유",tone:"sun"},under(obs,"장애물")],V};
       }},
      {n:"시간 맞추기",k:"직접 해보기",h:"여러 관절이 똑같은 시간에 도착해요",
       b:`<p>어깨는 <b>90도</b>, 팔꿈치는 <b>30도</b> 돌려야 해요. 각자 최고 속도로 가면 팔꿈치가 먼저 끝나 손끝이 꺾여요.</p>`,
       c:S=>ctl(picks("움직이는 법","sync",["각자 최고 속도로","느린 축에 맞추기"],S.sync)+GAP+playBtn("sy",S.st2>=1?"다시 움직이기":"둘 다 돌리기",16))+`<p>${S.sync?"팔꿈치 속도를 15도/초로 낮춰 둘 다 <b>2.0초</b>에 함께 도착해요.":"팔꿈치가 0.67초 만에 먼저 멈추고, 남은 시간엔 어깨만 돌아 자취가 꺾여요."}</p>`,
       scene:S=>{
         const at=(u,sy)=>[15+90*u,-100+30*(sy?u:Math.min(1,u*3))];
         const [a,b]=at(S.st2,S.sync), r=arm(a,b,S.sync?"acc":"bad");
         const tr=Array.from({length:25},(_,i)=>{ const [aa,bb]=at(i/24,S.sync), q=fk(aa,bb).t; return [q[0]*SC,36,H+q[1]*SC]; });
         return {B:r.B,W:[{p:tr,tone:S.sync?"sun":"bad",over:1}],L:[{id:"sy",x:r.t[0]*SC,y:36,z:H+r.t[1]*SC+24,dy:-22,text:S.sync?"함께 도착":"팔꿈치 먼저 끝!",tone:S.sync?"ok":"bad"}],V};
       }},
      {n:"가장 빠르게",k:"직접 해보기",h:"제한 안에서 가장 빠른 값을 찾아 봐요",
       b:`<p>90도를 옮기는데 <b>속도는 90도/초 이하, 가속도는 180도/초² 이하</b>여야 안전해요. 제한을 지키며 <b>1.6초 이내</b>로 맞춰 보세요.</p>`,
       c:S=>{ const r=trap(S.cv,S.ca), safe=S.cv<=90&&S.ca<=180, fast=r.T<=1.6;
         return ctl(range("속도","cv",S.cv,30,120,10,S.cv+"도/초","30","120")+range("가속도","ca",S.ca,60,240,20,S.ca+"도/초²","60","240"))+(safe&&fast?`<p class="ok-msg">성공! 안전 제한 안에서 <b>${f2(r.T)}초</b> 만에 도착했어요.</p>`:!safe?`<p>안전 제한을 넘었어요! ${S.cv>90?"속도를 90 이하로 ":""}${S.ca>180?"가속도를 180 이하로 ":""}줄여 보세요.</p>`:`<p>안전하지만 <b>${f2(r.T)}초</b> 걸려요. 속도나 가속도를 조금 더 올려 보세요.</p>`); },
       scene:S=>{
         const r=trap(S.cv,S.ca), safe=S.cv<=90&&S.ca<=180, fast=r.T<=1.6;
         const mt=part("robot1Motor","mt",-175,0,{gear:20,st:!safe?"bad":fast?"ok":"busy",hot:!safe?.85:.2});
         const vs=seq(12,i=>r.vel((i+.5)/12*r.T)), B=chart(vs,{x:-10,sp:28,w:21,d:48,unit:1.3,id:"ch",lag:8,tone:()=>!safe?"bad":fast?"green":"acc"});
         return {B:[mt,...B],L:[under(mt,!safe?"제한 초과!":fast?"최적 통과!":"더 빨라질 수 있어요",{tone:!safe?"bad":fast?"ok":"sun"}),above(B[5],`${f2(r.T)}초 (목표 ≤1.6초)`,{tone:safe&&fast?"ok":"sun"})],V:[[-240,-40,0],[220,40,185]]};
       }}
    ]
  };
})();

/* ═════════ 5. 집고 놓기 (GRIPPER) ═════════ */
const GRIPPER=(()=>{
  const f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f0=v=>String(Math.round(v)+0);
  const KINDS=[["평행 집게 (2손가락)","claw","box","두 손가락이 나란히 닫혀요. 상자나 나사처럼 반듯하고 단단한 물건에 가장 많이 써요."],["부드러운 손 (3손가락)","soft","egg","말랑한 재질로 감싸듯 잡아요. 모양이 제각각이거나 깨지기 쉬운 물건에 좋아요."],["빨판 손 (진공 흡착)","vac","plate","공기를 빼 대기압으로 붙여요. 유리판이나 넓은 상자를 위에서 집을 때 빨라요."]];
  const SEQ_NAMES=["위에서 다가가기","집고 들어 올리기","목표 위로 옮기기","내려놓고 손 펴기"];
  const SEQ_SHOW=[2,0,3,1]; // 보기는 섞어 제시

  return {id:"gripper",title:"집고 놓기",sub:"물건을 미끄러지지 않고 망가지지도 않게 집고 놓는 힘과 순서를 배워요.",legend:"마찰 계수와 힘은 N(뉴턴) 단위로 어림해 실제로 계산한 값이에요.",key:"그리퍼 집게 마찰력 마찰 계수 흡착 패드 진공 소프트 그리퍼 픽앤플레이스",
    init:()=>({step:0,gk:0,mg:2,mu:1,gf:25,upA:0,sf:10,vd:4,surf:0,seq:0,seqErr:"",miss:1,chk:1}),
    enter:S=>{ S.seq=0; S.seqErr=""; },
    acts:{
      pick:(S,txt)=>{ const k=+txt; if(k===S.seq){ S.seq++; S.seqErr=""; } else S.seqErr=["먼저 물건 위에서 다가가야 옆으로 부딪히지 않아요.","다가갔으면 이제 물건을 집고 위로 들어 올려야 해요.","들었으니 이제 목표 지점 위로 옮겨야 해요.","목표 위에 도착했으니 내려놓고 손을 펴세요."][S.seq]; },
      resetSeq:S=>{ S.seq=0; S.seqErr=""; }
    },
    goals:[["물건에 맞는 그리퍼 모양",0],["마찰력과 필요한 집는 힘",1],["미끄러짐과 물렁한 물건",2],["진공 흡착의 원리",4],["집기와 놓기 순서·감지",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["그리퍼",KINDS[S.gk][0].split(" ")[0],1]];
      if(s===1){ const mu=S.mu?.6:.2, f=S.mg*9.8/(2*mu); return [["최소 힘",f1(f)+"N",0],["안전 힘(2배)",f1(f*2)+"N",1]]; }
      if(s===2){ const nd=2*(9.8+(S.upA?5:0)), ok=S.gf>=nd; return [["필요 힘",f1(nd)+"N",0],["결과",ok?"안정 유지":"미끄러짐!",1]]; }
      if(s===3) return [["집는 힘",S.sf+"N",0],["토마토 상태",S.sf<8?"떨어짐":S.sf>14?"찌그러짐!":"안전!",1]];
      if(s===4){ const f=S.surf?0:60000*Math.PI*(S.vd/200)**2; return [["버티는 힘",f1(f)+"N",1],["무게 환산",f1(f/9.8)+"kg",0]]; }
      if(s===5) return [["맞춘 순서",`${S.seq} / 4`,1]];
      const det=S.miss&&S.chk>0; return [["상자",S.miss?"없음":"있음",0],["로봇 판단",!S.miss?"잡힘 OK":det?"빈손 감지!":"모르고 진행!",1]];
    },
    steps:[
      {n:"손가락 모양",k:"직접 해보기",h:"물건에 따라 로봇 손 모양이 달라요",
       b:`<p>로봇 팔 끝에 다는 손을 <b>그리퍼</b>라고 해요. 상자, 과일, 유리판마다 잘 잡히는 모양이 달라요.</p>`,
       c:S=>ctl(picks("그리퍼 종류","gk",KINDS.map(k=>k[0]),S.gk))+`<p>${KINDS[S.gk][3]}</p>`,
       scene:S=>{
         const [,kind,hold]=KINDS[S.gk], g=part("robot1Grip","gr",0,0,{kind,hold,open:.35,vacOn:kind==="vac"?1:0,w:116,d:94,h:112});
         return {B:[g],L:[under(g,KINDS[S.gk][0],{tone:"sun"})],V:[[-90,-70,0],[90,70,130]]};
       }},
      {n:"힘과 마찰",k:"직접 해보기",h:"물건을 버티는 건 옆에서 누르는 마찰력",
       b:`<p>양쪽 손가락이 힘 <b>F</b>로 누르면 마찰력은 <b>2 × μ × F</b>예요. 이 값이 무게보다 커야 들 수 있어요(안전 여유 2배 권장).</p>`,
       c:S=>{ const mu=S.mu?.6:.2, w=S.mg*9.8, fmin=w/(2*mu);
         return ctl(range("물건 무게","mg",S.mg,1,5,.5,S.mg.toFixed(1)+"kg","1kg","5kg")+GAP+picks("손가락 패드","mu",["미끈한 금속 (μ=0.2)","고무 패드 (μ=0.6)"],S.mu))+`<p>무게 ${f1(w)}N을 버티려면 최소 <b>${f1(fmin)}N</b>, 안전하게 <b>${f1(fmin*2)}N</b>이 필요해요. ${S.mu?"고무 패드로 마찰이 3배 커져 훨씬 적은 힘으로 들어요.":"금속은 미끄러워서 아주 세게 눌러야 해요."}</p>`; },
       scene:S=>{
         const mu=S.mu?.6:.2, fmin=S.mg*9.8/(2*mu);
         const g=part("robot1Grip","gr",-115,0,{kind:"claw",hold:"box",open:.34,w:106,d:86,h:104});
         const b=part("bar","fb",135,0,{w:64,d:60,h:Math.min(180,fmin*1.3),m:S.mu?"green":"bad",grow:1});
         const W=[{p:[[-190,0,34],[-162,0,34]],tone:"acc",arrow:1,over:1},{p:[[-40,0,34],[-68,0,34]],tone:"acc",arrow:1,over:1}];
         return {B:[g,b],W,L:[under(g,S.mu?"고무 패드 (μ=0.6)":"금속 (μ=0.2)"),above(b,`최소 ${f1(fmin)}N`,{tone:S.mu?"ok":"bad"}),under(b,"필요한 집는 힘")],V:[[-210,-60,0],[200,60,190]]};
       }},
      {n:"미끄러짐",k:"직접 해보기",h:"빨리 들수록 더 세게 집어야 해요",
       b:`<p><b>2kg</b> 상자(μ=0.5)를 위로 들어요. 빨리 들어 올릴수록 관성 때문에 더 큰 마찰력이 필요해요.</p>`,
       c:S=>{ const nd=2*(9.8+(S.upA?5:0)), sl=S.gf<nd;
         return ctl(range("집는 힘","gf",S.gf,10,45,5,S.gf+"N","살살","세게")+picks("들어 올리는 빠르기","upA",["천천히","빠르게 (+5m/s²)"],S.upA))+`<p>필요 <b>${f1(nd)}N</b>, 마찰 <b>${S.gf}N</b>. ${sl?"마찰력이 모자라 <b>미끄러졌어요!</b>":"미끄러지지 않고 단단히 들어요."}</p>`; },
       r:`공장 로봇은 가속도까지 더해 1.5~2배 여유 힘으로 집어요.`,
       scene:S=>{
         const nd=2*(9.8+(S.upA?5:0)), sl=S.gf<nd;
         const g=part("robot1Grip","gr",-150,0,{kind:"claw",hold:"box",open:.34,slip:sl?1:0,st:sl?"bad":"ok",w:106,d:86,h:104});
         const b1=part("bar","nd",45,0,{w:54,d:54,h:nd*4,m:"sun",grow:1}), b2=part("bar","fr",195,0,{w:54,d:54,h:S.gf*4,m:sl?"bad":"green",grow:1});
         return {B:[g,b1,b2],L:[under(g,sl?"미끄러졌어요!":"단단히 잡힘",{tone:sl?"bad":"ok"}),under(b1,`필요 ${f1(nd)}N`,{tone:"sun"}),above(b2,`마찰 ${S.gf}N`,{tone:sl?"bad":"ok"})],V:[[-220,-50,0],[245,60,200]]};
       }},
      {n:"물렁한 물건",k:"직접 해보기",h:"약하면 떨어지고, 세면 찌그러져요",
       b:`<p>토마토처럼 물렁한 물건은 <b>안전 구간</b>이 좁아요. <b>8N</b> 미만이면 떨어지고, <b>14N</b>을 넘으면 터져 버려요.</p>`,
       c:S=>ctl(range("집는 힘","sf",S.sf,2,22,2,S.sf+"N","살살","세게"))+(S.sf<8?`<p>힘이 모자라 <b>미끄러졌어요.</b> 8N 이상으로 올려 보세요.</p>`:S.sf>14?`<p>너무 세게 눌러 <b>찌그러졌어요!</b> 14N 이하로 낮춰 보세요.</p>`:`<p class="ok-msg">딱 맞아요! 안전 구간(8~14N) 안에서 곱게 잡았어요.</p>`),
       r:`부드러운 물건에는 힘 센서나 말랑한 실리콘(소프트 그리퍼)을 써서 닿는 면적을 넓혀요.`,
       scene:S=>{
         const sl=S.sf<8, sq=S.sf>14;
         const g=part("robot1Grip","gr",-115,0,{kind:"soft",hold:"egg",open:sl?.52:sq?.1:.32,slip:sl?1:0,squish:sq?.9:sl?0:.2,st:sl||sq?"bad":"ok",w:108,d:88,h:106});
         const b=part("bar","sb",125,0,{w:64,d:60,h:S.sf*7.5,m:sl||sq?"bad":"green",grow:1});
         return {B:[g,b],W:[{p:[[80,0,60],[170,0,60]],tone:"acc",over:1},{p:[[80,0,105],[170,0,105]],tone:"bad",over:1}],L:[under(g,sl?"떨어졌어요":sq?"찌그러졌어요!":"안전하게 잡힘",{tone:sl||sq?"bad":"ok"}),above(b,`${S.sf}N (안전 8~14N)`,{tone:sl||sq?"bad":"ok"})],V:[[-190,-50,0],[200,60,190]]};
       }},
      {n:"빨아당기는 손",k:"직접 해보기",h:"공기를 빼서 대기압으로 붙여요",
       b:`<p>진공 패드는 안쪽 공기를 빼 바깥 공기(<b>대기압</b>)가 물건을 눌러 주게 해요. 빨판이 넓고 표면이 매끈할수록 잘 붙어요.</p>`,
       c:S=>{ const f=S.surf?0:60000*Math.PI*(S.vd/200)**2;
         return ctl(range("빨판 지름","vd",S.vd,2,8,1,S.vd+"cm","작음","큼")+GAP+picks("물건 표면","surf",["매끈한 유리","구멍 난 천·망"],S.surf))+`<p>${S.surf?"구멍으로 공기가 새어 진공이 안 잡혀요. 천이나 망은 집게로 잡아야 해요.":`지름이 2배면 넓이는 4배! 약 <b>${f1(f)}N</b>(약 ${f1(f/9.8)}kg)까지 들 수 있어요.`}</p>`; },
       scene:S=>{
         const f=S.surf?0:60000*Math.PI*(S.vd/200)**2;
         const g=part("robot1Grip","gr",-115,0,{kind:"vac",hold:"plate",vacOn:S.surf?0:1,slip:S.surf?1:0,st:S.surf?"bad":"ok",w:84+S.vd*7,d:76+S.vd*4,h:104});
         const b=part("bar","vb",135,0,{w:64,d:60,h:Math.max(6,Math.min(180,f*.58)),m:S.surf?"bad":"acc",grow:1});
         return {B:[g,b],L:[under(g,S.surf?"공기가 새어요!":`빨판 지름 ${S.vd}cm`,{tone:S.surf?"bad":"mute"}),above(b,S.surf?"0 N":`${f1(f)} N`,{tone:S.surf?"bad":"sun"}),under(b,"버티는 힘")],V:[[-200,-60,0],[210,60,195]]};
       }},
      {n:"집기와 놓기",k:"직접 해보기",h:"바로 내려가지 않고 위에서 접근해요",
       b:`<p>물건을 옮길 때(<b>픽앤플레이스</b>)는 옆으로 치지 않게 위에서 내려와 집고, 들어 올려 옮겨요. 알맞은 순서를 차례대로 눌러 보세요.</p>`,
       c:S=>{
         const btns=SEQ_SHOW.map(i=>`<button type="button" data-run="pick" data-text="${i}" ${i<S.seq?'aria-pressed="true"':""}>${SEQ_NAMES[i]}</button>`).join("");
         return ctl(`<div class="lb">다음 동작을 골라요 (${S.seq}/4)</div><div class="picks">${btns}</div>`+(S.seq>0?GAP+act("resetSeq","처음부터 다시",1):""))+(S.seq>=4?`<p class="ok-msg">완성! 장애물에 부딪히지 않고 안전하게 옮겼어요.</p>`:S.seqErr?`<p>${S.seqErr}</p>`:`<p>지금까지 맞춘 순서: ${S.seq?SEQ_NAMES.slice(0,S.seq).join(" → "):"아직 없음"}</p>`);
       },
       scene:S=>{
         const p1=part("pad","p1",-180,0,{w:110,d:110,h:10}), p2=part("pad","p2",180,0,{w:110,d:110,h:10}), wall=part("pack","wl",0,0,{w:36,d:100,h:60,m:"navy"});
         const pos=[[-180,120,0],[-180,105,0],[-180,115,1],[180,115,1],[180,45,0]][S.seq];
         const gx=pos[0], gz=pos[1], holding=pos[2], dropped=S.seq===4;
         const g=part("robot1Grip","gr",gx,0,{z:gz,kind:"claw",hold:holding?"box":"",open:holding?.34:.65,w:78,d:66,h:78});
         const B=[p1,wall,p2,g];
         if(!holding) B.push(part("pack","bx",dropped?180:-180,0,{z:10,w:36,d:36,h:34,m:dropped?"green":"card"}));
         const W=[{p:[[-180,0,125],[0,0,155],[180,0,125]],tone:"sun",over:1}];
         return {B,W,L:[under(p1,"출발 자리"),under(p2,"도착 자리"),above(g,S.seq?SEQ_NAMES[S.seq-1]:"준비 중",{tone:S.seq===4?"ok":"sun"})],V:[[-240,-70,0],[240,70,220]]};
       }},
      {n:"못 집었을 때",k:"직접 해보기",h:"빈손으로 움직이지 않게 확인해요",
       b:`<p>물건이 빗나가 빈손으로 집어도, 확인이 없으면 로봇은 <b>집었다고 믿고</b> 다음 일을 해요. 센서로 잡힘을 꼭 확인해요.</p>`,
       c:S=>{ const det=S.miss&&S.chk>0;
         return ctl(picks("상자 상태","miss",["제자리에 있음","비어 있음 (빗나감)"],S.miss)+GAP+picks("확인 방법","chk",["확인 안 함","손가락 간격 확인","진공 압력 확인"],S.chk))+`<p>${!S.miss?"상자가 제대로 잡혔어요. 간격과 압력 모두 정상이에요.":!S.chk?"빈손인데 모르고 그냥 옮기러 가요! 뒷작업이 엉켜요.":S.chk===1?"손가락이 끝까지 닫혀 간격이 0mm예요. <b>빈손</b>임을 바로 알아채요.":"공기가 계속 새어 진공 압력이 안 올라가요. 바로 멈추고 다시 시도해요."}</p>`; },
       r:`손가락 간격, 모터 전류, 진공 압력 스위치 중 하나를 확인해 빈손 오류를 막아요.`,
       scene:S=>{
         const det=S.miss&&S.chk>0, vac=S.chk===2;
         const g=part("robot1Grip","gr",-120,0,{kind:vac?"vac":"claw",hold:S.miss?"":vac?"plate":"box",open:S.miss?.04:.36,vacOn:vac&&!S.miss?1:0,st:!S.miss?"ok":det?"busy":"bad",w:104,d:84,h:104});
         const mn=part("monitor","mn",130,0,{text:!S.miss?"잡힘 OK":det?"빈손!":"모름",fs:22,st:!S.miss?"ok":det?"busy":"bad",w:134,h:112});
         return {B:[g,mn],W:[{...link(g,mn),tone:S.chk?"road":"cut",flow:S.chk?go2(1.4,det?"sun":"green"):null}],L:[under(g,S.miss?"빈손":"잡힘"),above(mn,!S.miss?"정상 진행":det?"멈추고 재시도":"빈손으로 진행!",{tone:!S.miss?"ok":det?"sun":"bad"})],V:[[-200,-60,0],[220,60,150]]};
       }}
    ]
  };
})();
