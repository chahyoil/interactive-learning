"use strict";
/* ═════════ 4장 전용 부품 (motion4*) ═════════ */
{
  const q=v=>v.toFixed(1);
  const arrowSvg=(a,b,col,w=3.2)=>{
    const [x1,y1]=P(...a), [x2,y2]=P(...b), g=Math.atan2(y2-y1,x2-x1), len=Math.hypot(x2-x1,y2-y1);
    if(len<4) return "";
    const h1=[x2+Math.cos(g+2.6)*11,y2+Math.sin(g+2.6)*11], h2=[x2+Math.cos(g-2.6)*11,y2+Math.sin(g-2.6)*11];
    return `<line x1="${q(x1)}" y1="${q(y1)}" x2="${q(x2)}" y2="${q(y2)}" style="stroke:${col};stroke-width:${w};stroke-linecap:round"/><polyline points="${q(h1[0])},${q(h1[1])} ${q(x2)},${q(y2)} ${q(h2[0])},${q(h2[1])}" style="fill:none;stroke:${col};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"/>`;
  };
  const sphere=(x,y,z,r,fill,hi="rgba(255,255,255,.45)")=>{
    const [a,b]=P(x,y,z);
    return `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${fill}"/><circle class="n" cx="${q(a-r*.32)}" cy="${q(b-r*.34)}" r="${q(r*.26)}" style="fill:${hi}"/>`;
  };

  /* 1. 원운동·회전 그네·궤도 장치 */
  ART.motion4Spinner=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, kind=o.kind||"sling", ang=o.ang||0;
    if(kind==="swing"){
      const tilt=o.tilt||0, topZ=h*.76, L=h*.52, capR=42;
      let s=cyl(cx,cy,0,26,10,MAT.steel)+cyl(cx,cy,10,12,topZ-10,MAT.navy);
      const seats=[];
      for(let i=0;i<4;i++){
        const a=ang+i*Math.PI/2, x1=cx+capR*Math.cos(a), y1=cy+capR*Math.sin(a);
        const r2=capR+L*Math.sin(tilt), x2=cx+r2*Math.cos(a), y2=cy+r2*Math.sin(a), z2=topZ-L*Math.cos(tilt);
        seats.push({x1,y1,x2,y2,z2,depth:x2+y2,i});
      }
      seats.sort((u,v)=>u.depth-v.depth);
      const drawSeat=t=>line([[t.x1,t.y1,topZ],[t.x2,t.y2,t.z2]],"var(--outline)",2.2)+sphere(t.x2,t.y2,t.z2,9,t.i%2?"var(--sun)":"var(--acc)");
      for(const t of seats) if(t.depth<cx+cy) s+=drawSeat(t);
      s+=cyl(cx,cy,topZ,capR+4,12,MAT.acc)+disc(cx,cy,topZ+12,capR*.65,"var(--sun-l)",NOL);
      for(const t of seats) if(t.depth>=cx+cy) s+=drawSeat(t);
      if(tilt>0.05){
        const t=seats.find(u=>u.i===0)||seats[0];
        s+=arrowSvg([t.x2,t.y2,t.z2],[t.x2+(cx-t.x2)*.42,t.y2+(cy-t.y2)*.42,t.z2],"var(--acc)",3);
      }
      return s;
    }
    if(kind==="orbit"){
      const z0=h*.52, er=32, [ea,eb]=P(cx,cy,z0), shot=o.shot??1;
      let s="";
      const ring=(rx,ry,offX=0)=>{
        const pts3=[];
        for(let i=0;i<=48;i++){ const a=i/48*2*Math.PI; pts3.push([cx+offX+rx*Math.cos(a),cy+ry*Math.sin(a),z0]); }
        return line(pts3,"var(--ink3)",1.8,'stroke-dasharray="5 5"');
      };
      if(shot===0){
        const fall=[];
        for(let i=0;i<=24;i++){ const u=i/24, r=76-u*44, a=-Math.PI/2+u*1.25; fall.push([cx+r*Math.cos(a),cy+r*Math.sin(a),z0]); }
        s+=line(fall,"var(--bad)",2.2,'stroke-dasharray="4 4"');
      }else if(shot===1){
        s+=ring(84,84);
      }else{
        s+=ring(108,82,24);
      }
      s+=`<circle cx="${q(ea)}" cy="${q(eb)}" r="${q(er)}" style="fill:#69a9df"/>`+
         `<path class="n" d="M${q(ea-er*.65)} ${q(eb-er*.35)}q${q(er*.4)} ${q(-er*.35)} ${q(er*.75)} ${q(-er*.05)}q${q(er*.1)} ${q(er*.4)} ${q(-er*.3)} ${q(er*.48)}zM${q(ea+er*.2)} ${q(eb-er*.05)}q${q(er*.42)} ${q(-er*.28)} ${q(er*.52)} ${q(er*.18)}q${q(-er*.12)} ${q(er*.48)} ${q(-er*.38)} ${q(er*.45)}z" style="fill:#6fb883"/>`+
         `<ellipse class="i" cx="${q(ea)}" cy="${q(eb)}" rx="${q(er)}" ry="${q(er*.32)}" style="fill:none;stroke:rgba(255,255,255,.65);stroke-width:1.4"/>`;
      let sx, sy;
      if(shot===0){
        const u=Math.min(1,(ang%(2.4))/2.0), r=76-u*44, a=-Math.PI/2+u*1.25;
        sx=cx+r*Math.cos(a); sy=cy+r*Math.sin(a);
      }else if(shot===1){
        sx=cx+84*Math.cos(ang); sy=cy+84*Math.sin(ang);
      }else{
        sx=cx+24+108*Math.cos(ang); sy=cy+82*Math.sin(ang);
      }
      const dx=cx-sx, dy=cy-sy, dist=Math.hypot(dx,dy)||1;
      s+=arrowSvg([sx,sy,z0],[sx+dx/dist*28,sy+dy/dist*28,z0],"var(--acc)",2.8);
      s+=sphere(sx,sy,z0,9,shot===0?"var(--bad)":"var(--sun)");
      return s;
    }
    // default: "sling" (줄 끝의 공 / 곡선 회전)
    const z0=h*.46, R=Math.min(w,d)*.42*(o.rad??.85);
    const [ca,cb]=P(cx,cy,z0), rx=R*RX, ry=R*RY;
    let s=disc(cx,cy,0,R,"rgba(140,150,170,.08)",NOL);
    s+=`<ellipse class="i" cx="${q(ca)}" cy="${q(cb)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:none;stroke:var(--ink3);stroke-width:1.8;stroke-dasharray:5 5"/>`;
    s+=cyl(cx,cy,0,16,8,MAT.steel)+cyl(cx,cy,8,7,z0-8,MAT.navy)+disc(cx,cy,z0,9,"var(--acc)");
    const bx0=cx+R*Math.cos(ang), by0=cy+R*Math.sin(ang);
    const tx=-Math.sin(ang), ty=Math.cos(ang);
    if(o.snap){
      const fly=o.fly??52;
      const bx=bx0+tx*fly, by=by0+ty*fly;
      s+=line([[cx,cy,z0],[cx+(bx0-cx)*.32,cy+(by0-cy)*.32,z0]],"var(--bad)",2.6);
      s+=line([[bx0,by0,z0],[bx,by,z0]],"var(--sun-d)",2.2,'stroke-dasharray="4 4"');
      s+=arrowSvg([bx,by,z0],[bx+tx*34,by+ty*34,z0],"var(--sun-d)",3);
      s+=sphere(bx,by,z0,12,"var(--bad)");
    }else{
      s+=line([[cx,cy,z0],[bx0,by0,z0]],"var(--outline)",2.8);
      if(o.cent){
        const fl=Math.min(R*.78,22+(o.fScale??.5)*46);
        s+=arrowSvg([bx0,by0,z0],[bx0-Math.cos(ang)*fl,by0-Math.sin(ang)*fl,z0],"var(--acc)",3.4);
      }
      if(o.vel) s+=arrowSvg([bx0,by0,z0],[bx0+tx*42,by0+ty*42,z0],"var(--sun-d)",3);
      s+=sphere(bx0,by0,z0,12,o.m==="bad"?"var(--bad)":"var(--sun)");
    }
    return s;
  };
  SIZE.motion4Spinner=[240,240,150];

  /* 2. 시소·지레·문·렌치 돌림힘 장치 */
  ART.motion4Seesaw=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, kind=o.kind||"seesaw";
    if(kind==="door"){
      const pos=o.pos??0.8, hx=w*.16, len=w*.68, dz=h*.72, py=cy-8;
      let s=cyl(hx,cy,0,8,dz+14,MAT.navy)+cube(hx,py,4,len,14,dz,MAT.card);
      s+=onF(hx+len*.1,16,len*.35,dz*.72,py+14,"rgba(255,255,255,.22)")+onF(hx+len*.55,16,len*.35,dz*.72,py+14,"rgba(255,255,255,.22)");
      s+=cyl(hx+len*.9,py+16,dz*.46,5,4,MAT.sun);
      const px=hx+len*pos, fLen=22+Math.min(58,14/Math.max(.2,pos));
      s+=arrowSvg([px,py+14+fLen,dz*.5],[px,py+18,dz*.5],"var(--acc)",4);
      s+=line([[hx,py+18,4],[px,py+18,4]],"var(--sun-d)",3);
      return s;
    }
    if(kind==="wrench"){
      const arm=o.arm??1.0, angDeg=o.angDeg??90, bx=w*.2, len=52+arm*72, z0=h*.45;
      let s=cube(bx-24,cy-24,0,48,48,z0-10,MAT.steel)+cyl(bx,cy,z0-10,16,14,MAT.navy)+cyl(bx,cy,z0+4,11,10,MAT.sun);
      s+=cube(bx+6,cy-9,z0-4,len,18,12,MAT.steel);
      s+=cyl(bx+len+4,cy,z0-4,11,12,MAT.acc);
      const rad=angDeg*Math.PI/180, fLen=30+(o.fScale??.5)*36;
      const fx=bx+len+Math.cos(rad)*fLen, fy=cy+Math.sin(rad)*fLen;
      s+=arrowSvg([bx+len,cy,z0+8],[fx,fy,z0+8],"var(--acc)",3.8);
      if(angDeg<85) s+=arrowSvg([bx+len,cy,z0+8],[bx+len,cy+Math.sin(rad)*fLen,z0+8],"var(--sun-d)",2.6);
      return s;
    }
    // default: "seesaw"
    const tilt=Math.max(-0.28,Math.min(0.28,o.tilt||0)), pz=h*.44, half=w*.44, span=o.span||3.5, pd=34, th=10;
    const cs=Math.cos(tilt), sn=Math.sin(tilt);
    const at=(u,dz=0)=>[cx+u*cs-dz*sn, cy, pz-u*sn+dz*cs];
    let s=cube(cx-34,cy-28,0,68,56,8,MAT.steel);
    // 삼각 받침대
    const bL=[cx-22,cy+18,8], bR=[cx+22,cy+18,8], topF=[cx,cy+18,pz], topB=[cx,cy-18,pz], bRB=[cx+22,cy-18,8];
    s+=pg([bL,bR,topF],MAT.acc[1])+pg([bR,bRB,topB,topF],MAT.acc[2]);
    // 기울어진 널빤지 (윗면, 앞면, 오른쪽면)
    const p=(u,dy,dz)=>[cx+u*cs-dz*sn, cy+dy, pz-u*sn+dz*cs];
    const mP=MAT.card;
    s+=pg([p(-half,-pd/2,th),p(half,-pd/2,th),p(half,pd/2,th),p(-half,pd/2,th)],mP[0]);
    s+=pg([p(-half,pd/2,th),p(half,pd/2,th),p(half,pd/2,0),p(-half,pd/2,0)],mP[1]);
    s+=pg([p(half,pd/2,th),p(half,-pd/2,th),p(half,-pd/2,0),p(half,pd/2,0)],mP[2]);
    // 거리 눈금
    for(let k=-3;k<=3;k++){
      const u=k/span*half; if(Math.abs(u)>half-8) continue;
      s+=line([p(u,-pd/2+3,th),p(u,pd/2-3,th)],k===0?"var(--acc)":"rgba(35,33,29,.35)",k===0?2.4:1.3);
    }
    // 무게 블록 또는 힘 화살표
    const items=(o.items||[]).slice().sort((a,b)=>a.pos-b.pos);
    for(const it of items){
      const u=Math.max(-.95,Math.min(.95,it.pos/span))*half;
      const [bx,by,bz]=at(u,th);
      if(it.arr){
        const fl=28+Math.min(54,it.val/8);
        s+=arrowSvg([bx,by,bz+fl+12],[bx,by,bz+4],"var(--acc)",4);
        s+=word(it.label||`${Math.round(it.val)}N`,"S",bx,by,bz+fl+24,14,"var(--acc)");
      }else{
        const sz=Math.min(36,20+Math.sqrt(it.mass||10)*2.4), bh=Math.min(44,18+(it.mass||10)*.55);
        const mm=MAT[it.col||"sun"];
        s+=cube(bx-sz/2,by-sz/2,bz,sz,sz,bh,mm);
        s+=word(it.label||`${it.mass}kg`,"F",bx,by+sz/2,bz+bh*.5,13,it.col==="acc"||it.col==="navy"||it.col==="bad"?"#fff":"#23211d");
      }
    }
    return s;
  };
  SIZE.motion4Seesaw=[340,100,140];

  /* 3. 용수철·추·감쇠기 장치 */
  ART.motion4Coil=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, topZ=h-16, ext=Math.max(.06,Math.min(1,o.ext??.4));
    const bh=36, bw=56, bd=44, bobZ=topZ-44-ext*(h-104);
    let s=cube(w*.1,d*.18,topZ,w*.8,d*.64,16,MAT.navy);
    // 눈금자
    if(o.ruler!==0){
      const rx=w*.14;
      s+=line([[rx,cy,14],[rx,cy,topZ]],"var(--ink3)",1.8);
      for(let i=0;i<=5;i++){
        const rz=18+i*(topZ-32)/5;
        s+=line([[rx-5,cy,rz],[rx+5,cy,rz]],"var(--ink3)",1.4);
      }
      if(o.eq!==undefined){
        const ez=topZ-44-o.eq*(h-104)+bh/2;
        s+=line([[w*.08,cy,ez],[w*.92,cy,ez]],"var(--acc)",1.6,'stroke-dasharray="4 4"');
      }
    }
    // 나선 용수철
    const turns=o.turns||8, N=turns*10, springTop=topZ, springBot=bobZ+bh;
    const pts3=[];
    for(let i=0;i<=N;i++){
      const u=i/N, a=u*turns*2*Math.PI;
      const r=u<.05||u>.95?0:15;
      pts3.push([cx+r*Math.cos(a), cy+r*Math.sin(a)*.55, springTop-(springTop-springBot)*u]);
    }
    const sw=2.2+(o.stiff??1)*1.0;
    s+=line(pts3,"var(--outline)",sw+1.6)+line(pts3,"#cfd8e3",sw);
    // 감쇠기(옵션)
    if(o.damp){
      const dx=w*.84;
      s+=cyl(dx,cy,bobZ+bh*.5,8,34,MAT.steel)+line([[dx,cy,topZ],[dx,cy,bobZ+bh*.5+28]],"var(--navy,#35445f)",3.2);
      s+=line([[cx+bw/2,cy,bobZ+bh/2],[dx,cy,bobZ+bh/2]],"var(--outline)",2.4);
    }
    // 추 블록
    const m=MAT[o.m||"sun"];
    s+=cube(cx-bw/2,cy-bd/2,bobZ,bw,bd,bh,m);
    if(o.mass) s+=word(String(o.mass),"F",cx,cy+bd/2,bobZ+bh*.5,15,o.m==="acc"||o.m==="bad"||o.m==="navy"?"#fff":"#23211d");
    // 힘 화살표(옵션)
    if(o.push&&Math.abs(o.push)>.08){
      const fl=o.push*42, ax=w*.88, az=bobZ+bh/2;
      s+=arrowSvg([ax,cy,az],[ax,cy,az+fl],o.push>0?"var(--acc)":"var(--bad)",3.6);
    }
    return s;
  };
  SIZE.motion4Coil=[150,110,250];
}

/* ═════════ 4-1. 원을 그리며 돌기 ═════════ */
const CIRCLE=(()=>{
  const G=9.8, MU=[0.8,0.4,0.15], R_CAR=50, R_SW=5;
  const fCent=(m,v,r)=>m*v*v/r;
  const fLine=S=>fCent(1,S.v4,1);
  const carA=S=>S.carV*S.carV/R_CAR, carMax=S=>MU[S.road]*G, carSlip=S=>carA(S)>carMax(S);
  const spinG=S=>{ const w=2*Math.PI*S.rpm/60; return w*w*0.25/G; };
  const swAng=S=>Math.atan(S.swV*S.swV/(G*R_SW));
  return {id:"circular",title:"원을 그리며 돌기",sub:"줄 끝의 공부터 회전 그네까지, 원을 도는 데 필요한 힘을 계산해요.",legend:SIM,key:"원운동 구심력 구심가속도 접선 마찰 탈수 회전그네",
    init:()=>({step:0,t:0,cut:0,v:3,r:2,v4:4,road:0,carV:14,rpm:600,swV:5}),
    enter:S=>{ S.t=0; },
    acts:{spin:(S,dt)=>{ S.t+=dt; }},
    goals:[["방향 변화와 가속도",0],["구심력과 접선 방향",1],["구심력 식 계산",2],["줄 장력과 마찰 한계",4],["탈수와 회전 그네",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["속력","일정해요",0],["속도 방향","계속 바뀌어요",1]];
      if(s===1) return [["줄 상태",S.cut?"놓음":"잡음",0],["움직임",S.cut?"접선 직진":"원운동",1]];
      if(s===2) return [["구심력",`${fCent(2,S.v,S.r).toFixed(1)} N`,1],["질량","2 kg",0]];
      if(s===3) return [["필요한 힘",`${fLine(S).toFixed(1)} N`,1],["줄 한계","25 N",0]];
      if(s===4) return [["필요 가속도",`${carA(S).toFixed(1)} m/s²`,1],["최대 마찰",`${carMax(S).toFixed(1)} m/s²`,0]];
      if(s===5) return [["회전수",num(S.rpm)+" RPM",0],["구심 가속도",`${Math.round(spinG(S))} g`,1]];
      return [["회전 속력",S.swV+" m/s",0],["기울기",`${Math.round(swAng(S)*180/Math.PI)}°`,1]];
    },
    steps:[
      {n:"방향 변화",k:"개념",h:"속력이 같아도 가속하고 있어요",auto:["spin",16],
       b:`<p>원을 따라 일정한 빠르기로 돌아도 움직이는 <b>방향이 매 순간 바뀌어요</b>. 속도는 빠르기와 방향을 함께 뜻하므로, 원운동은 계속 가속하는 운동이에요.</p>`,
       r:`방향을 꺾으려면 늘 옆에서 당기는 힘이 있어야 해요. 힘을 멈추면 곧장 직선으로 나아가요.`,
       scene:S=>{
         const sp=part("motion4Spinner","sp",0,0,{kind:"sling",ang:S.t*1.6,vel:1,cent:1,fScale:.5});
         return {B:[sp],L:[above(sp,"노란 화살: 속도 방향 · 파란 화살: 안쪽 힘",{tone:"sun",dy:-18}),under(sp,"속력은 같지만 방향이 계속 바뀌어요")],V:[[-150,-150,0],[150,150,170]]};
       }},
      {n:"구심력",k:"직접 해보기",h:"원 중심으로 당기는 힘이 구심력이에요",
       b:`<p>줄 끝의 공을 돌릴 때 원 중심으로 잡아당기는 힘을 <b>구심력</b>이라고 해요. 도중에 줄을 놓으면 공은 어느 쪽으로 날아갈까요?</p>`,
       c:S=>ctl(picks("줄 상태","cut",["줄로 잡기","줄 놓기"],S.cut)+GAP+playBtn("spin","돌려 보기",16))+`<p>${S.cut?"바깥으로 튕기는 게 아니라, 놓은 순간 가던 <b>접선 방향</b>으로 곧장 날아가요.":"줄이 공을 계속 안쪽으로 당겨 줘서 원 궤도를 벗어나지 않아요."}</p>`,
       r:`구심력은 새로운 종류의 힘이 아니에요. 줄의 장력, 마찰력, 중력처럼 상황에 맞는 힘이 그 역할을 맡아요.`,
       scene:S=>{
         const sp=part("motion4Spinner","sp",0,0,{kind:"sling",ang:S.cut?0.45:S.t*1.8,vel:1,cent:S.cut?0:1,snap:S.cut,fly:Math.min(72,26+S.t*38)});
         return {B:[sp],L:[above(sp,S.cut?"접선으로 직진!":"안쪽으로 구심력 작용",{tone:S.cut?"bad":"ok",dy:-18}),under(sp,S.cut?"줄이 사라져 방향이 안 꺾여요":"줄이 당기는 힘 = 구심력")],V:[[-160,-160,0],[160,160,170]]};
       }},
      {n:"필요한 힘",k:"직접 해보기",h:"빠를수록, 원이 작을수록 큰 힘이 들어요",
       b:`<p>구심력은 <b>F = m × v² ÷ r</b>이에요. 2 kg 공의 속력과 반지름을 바꿔 보세요.</p>`,
       c:S=>{
         const F=fCent(2,S.v,S.r);
         return ctl(range("속력 (v)","v",S.v,1,6,1,S.v+" m/s","1 m/s","6 m/s")+range("반지름 (r)","r",S.r,1,4,.5,S.r+" m","1 m","4 m"))+`<p>2 × ${S.v}² ÷ ${S.r} = <b>${F.toFixed(1)} N</b>. ${S.v>=5?"속력이 빨라 힘이 크게 뛰어요.":S.r<=1.5?"원이 좁아 급히 꺾느라 힘이 커요.":"속력이 두 배면 힘은 네 배예요."}</p>`;
       },
       r:`구심 가속도는 v² ÷ r이라 속력이 두 배면 네 배, 반지름이 반이면 두 배예요.`,
       scene:S=>{
         const F=fCent(2,S.v,S.r), sp=part("motion4Spinner","sp",-100,0,{kind:"sling",rad:.35+S.r/4*.6,ang:.7,vel:1,cent:1,fScale:Math.min(1,F/40),m:F>36?"bad":"sun"});
         const b=part("bar","fb",170,0,{w:74,d:64,h:Math.max(8,Math.min(200,F*2.8)),m:F>36?"bad":F>18?"sun":"acc",grow:1});
         return {B:[sp,b],L:[under(sp,`반지름 ${S.r} m`),above(b,`구심력 ${F.toFixed(1)} N`,{tone:F>36?"bad":"sun"})],V:[[170,0,210]]};
       }},
      {n:"줄의 한계",k:"직접 해보기",h:"줄이 버틸 수 있는 장력에는 한계가 있어요",
       b:`<p>1 kg 공을 길이 1 m 줄에 매달아 돌려요. 이 줄은 최대 <b>25 N</b>까지 버텨요. 어느 속력에서 끊어질까요?</p>`,
       c:S=>{
         const F=fLine(S), ok=F<=25;
         return ctl(range("공의 속력","v4",S.v4,1,7,.5,S.v4+" m/s","1 m/s","7 m/s"))+`<p>필요한 힘은 <b>${F.toFixed(1)} N</b>. ${ok?`줄이 버틸 수 있어요. (여유 ${(25-F).toFixed(1)} N)`:"한계 25 N을 넘어 <b>줄이 끊어지고</b> 공이 직선으로 날아가요!"}</p>`;
       },
       r:`초속 5 m에서 딱 25 N이에요. 조금만 더 빨라져도 장력이 한계를 넘겨요.`,
       scene:S=>{
         const F=fLine(S), over=F>25;
         const sp=part("motion4Spinner","sp",-100,0,{kind:"sling",ang:.5,vel:1,cent:over?0:1,snap:over?1:0,fly:52,fScale:Math.min(1,F/30)});
         const b=part("bar","lb",165,0,{w:70,d:60,h:Math.min(200,F*4.2),m:over?"bad":"acc",grow:1});
         const lim=part("pad","lm",165,0,{w:98,d:86,h:4,z:105});
         return {B:[sp,b,lim],L:[under(sp,over?"줄이 끊어졌어요!":"1 m 줄이 버텨요",{tone:over?"bad":"ok"}),above(b,`${F.toFixed(1)} N / 25 N`,{tone:over?"bad":"sun"})],V:[[165,0,215]]};
       }},
      {n:"곡선 도로",k:"직접 해보기",h:"타이어 마찰력이 차를 안쪽으로 당겨요",legend:"반지름 50 m인 평평한 곡선 도로 예시예요.",
       b:`<p>커브를 돌 때 필요한 구심 가속도(<b>v² ÷ r</b>)를 타이어 마찰(<b>μ × g</b>)이 버텨야 해요.</p>`,
       c:S=>{
         const a=carA(S), mx=carMax(S), vmax=Math.sqrt(mx*R_CAR);
         return ctl(picks("도로 상태","road",["마른 길","젖은 길","빙판길"],S.road)+range("차 속력","carV",S.carV,5,25,1,`${S.carV} m/s (시속 ${Math.round(S.carV*3.6)} km)`,"5 m/s","25 m/s"))+`<p>마찰 계수 μ=${MU[S.road]}. ${carSlip(S)?`한계(${mx.toFixed(1)})를 넘어 <b>미끄러져요!</b>`:`안전해요. 한계 속력은 약 <b>${vmax.toFixed(1)} m/s</b>예요.`}</p>`;
       },
       r:`빗길이나 빙판길은 마찰 계수가 뚝 떨어져 커브 전에 속력을 줄여야 해요.`,
       scene:S=>{
         const slip=carSlip(S), sp=part("motion4Spinner","sp",-110,0,{kind:"sling",ang:.5,vel:1,cent:slip?0:1,snap:slip?1:0,fly:54,fScale:Math.min(1,carA(S)/10)});
         const b1=part("bar","ba",110,0,{w:60,d:54,h:Math.max(8,carA(S)*14),m:slip?"bad":"sun",grow:1});
         const b2=part("bar","bm",220,0,{w:60,d:54,h:Math.max(8,carMax(S)*14),m:"green",grow:1});
         return {B:[sp,b1,b2],L:[under(sp,slip?"마찰 부족으로 미끄러짐":"안전하게 회전",{tone:slip?"bad":"ok"}),above(b1,`필요 ${carA(S).toFixed(1)}`,{tone:slip?"bad":"sun"}),under(b2,`한계 ${carMax(S).toFixed(1)}`,{tone:"ok"})],V:[[220,0,185]]};
       }},
      {n:"세탁기 탈수",k:"직접 해보기",h:"구멍 자리에서는 물이 곧장 빠져나가요",legend:"반지름 0.25 m 세탁통의 예시예요. 1 g = 9.8 m/s²예요.",
       b:`<p>세탁통 벽은 옷을 안으로 밀어 함께 돌려요. 하지만 <b>작은 구멍</b>에는 벽이 없어 물방울이 접선으로 빠져나가요.</p>`,
       c:S=>{
         const gN=spinG(S);
         return ctl(range("회전 빠르기","rpm",S.rpm,200,1200,200,num(S.rpm)+" RPM","200","1,200"))+`<p>구심 가속도가 중력의 <b>약 ${num(gN)}배(${num(gN)} g)</b>예요. ${S.rpm>=1000?"옷감 사이 물기까지 강하게 빠져나가요.":"회전수를 두 배로 높이면 가속도는 네 배가 돼요."}</p>`;
       },
       r:`물을 바깥으로 미는 새 힘이 아니라, 직선으로 가려는 물의 관성을 구멍이 막지 못해 빠지는 거예요.`,
       scene:S=>{
         const gN=spinG(S), drum=part("motion4Spinner","sp",-100,0,{kind:"sling",ang:.8,vel:1,snap:1,fly:44+S.rpm/28});
         const b=part("bar","gb",170,0,{w:74,d:64,h:Math.max(10,Math.min(195,gN*.45)),m:gN>250?"sun":"acc",grow:1});
         return {B:[drum,b],L:[under(drum,"구멍으로 물방울 직진"),above(b,`중력의 ${num(gN)}배`,{tone:"sun"})],V:[[170,0,205]]};
       }},
      {n:"회전 그네",k:"직접 해보기",h:"빨리 돌수록 줄이 바깥으로 기울어요",legend:"회전 반지름 5 m, 공기저항을 뺀 예시예요.",
       b:`<p>회전 그네의 줄은 비스듬히 당겨요. 줄 힘의 세로 몫은 무게를 버티고, 가로 몫이 <b>구심력</b>을 만들어요.</p>`,
       c:S=>{
         const deg=Math.round(swAng(S)*180/Math.PI);
         return ctl(range("회전 속력","swV",S.swV,0,10,1,S.swV+" m/s","멈춤","10 m/s")+GAP+playBtn("spin","그네 돌리기",16))+`<p>${S.swV===0?"멈춰 있으면 줄이 수직(0°)으로 늘어져요.":`줄이 바깥으로 <b>${deg}°</b> 기울어요. 더 빨리 돌수록 큰 구심력이 필요해 각도가 커져요.`}</p>`;
       },
       r:`기울어지는 각도는 탄젠트 값이 v² ÷ (g·r)로 정해져서, 탄 사람의 무게와 상관없이 같아요.`,
       scene:S=>{
         const sp=part("motion4Spinner","sw",0,0,{kind:"swing",tilt:swAng(S),ang:S.t*(S.swV*.35),w:260,d:260,h:170});
         return {B:[sp],L:[above(sp,`기울기 ${Math.round(swAng(S)*180/Math.PI)}°`,{tone:"sun",dy:-14}),under(sp,"줄 힘의 가로 몫이 구심력")],V:[[-160,-160,0],[160,160,190]]};
       }}
    ]};
})();

/* ═════════ 4-2. 돌리는 힘 ═════════ */
const TORQUE=(()=>{
  const G=9.8;
  const seeNet=S=>(30*2-20*S.seat)*G;
  const levF=S=>50*G*0.5/S.lev;
  const twoNet=S=>(20*2+S.mL*1-S.mR*2)*G;
  return {id:"torque",title:"돌리는 힘",sub:"문 손잡이부터 시소와 렌치까지, 물체를 돌리는 힘의 규칙을 찾아요.",legend:SIM,key:"돌림힘 토크 시소 평형 지렛대 무게중심 렌치 팔길이",
    init:()=>({step:0,pos:1.0,f:15,arm:1.0,seat:2.0,lev:1.0,lean:15,mL:10,mR:30}),
    goals:[["팔 길이와 돌림힘 식",1],["시소 평형과 지렛대",3],["무게중심의 균형",4],["돌림힘 합치기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["미는 위치",S.pos.toFixed(1)+" m",0],["필요한 힘",`${(6/S.pos).toFixed(0)} N`,1]];
      if(s===1) return [["힘 × 팔 길이",`${S.f} × ${S.arm.toFixed(1)}`,0],["돌림힘",`${(S.f*S.arm).toFixed(1)} N·m`,1]];
      if(s===2){ const d=seeNet(S); return [["왼쪽","588 N·m",0],["오른쪽",`${Math.round(20*G*S.seat)} N·m`,0],["상태",Math.abs(d)<1?"평형!":d>0?"왼쪽 기울":"오른쪽 기울",1]]; }
      if(s===3) return [["돌 무게","490 N",0],["필요한 힘",`${Math.round(levF(S))} N`,1]];
      if(s===4) return [["기울기",S.lean+"°",0],["상태",S.lean<=26?"다시 서요":"넘어져요!",1]];
      if(s===5) return [["90° 당김","100% 쓰임",1],["30° 당김","50%만 쓰임",0]];
      const n=twoNet(S); return [["알짜 돌림힘",`${Math.round(n)} N·m`,1],["기울기",Math.abs(n)<1?"평형!":n>0?"왼쪽 아래":"오른쪽 아래",1]];
    },
    steps:[
      {n:"문 손잡이",k:"직접 해보기",h:"손잡이는 왜 경첩에서 먼 끝에 있을까요?",legend:"문을 여는 데 필요한 돌림힘을 6 N·m로 둔 예시예요.",
       b:`<p>같은 문을 열 때도 <b>경첩(회전축)</b> 가까이 밀면 아주 무겁고, 먼 끝을 밀면 가벼워요. 회전축에서 멀수록 적은 힘으로 돌릴 수 있어요.</p>`,
       c:S=>ctl(range("경첩에서 미는 거리","pos",S.pos,.2,1,.2,S.pos.toFixed(1)+" m","경첩 쪽","끝쪽"))+`<p>필요한 힘은 <b>${(6/S.pos).toFixed(0)} N</b>이에요. ${S.pos<=.25?"경첩 바로 앞이라 다섯 배나 세게 밀어야 해요.":S.pos>=.95?"가장 끝이라 가장 작은 힘으로 부드럽게 열려요.":"거리가 두 배면 힘은 절반으로 줄어요."}</p>`,
       r:`문 손잡이, 수도꼭지 손잡이, 자전거 페달 모두 축에서 최대한 멀리 달려 있어요.`,
       scene:S=>{
         const dr=part("motion4Seesaw","dr",-85,0,{kind:"door",pos:S.pos,w:240,d:120,h:145});
         const b=part("bar","fb",180,0,{w:64,d:58,h:Math.max(10,(6/S.pos)*5.2),m:S.pos<=.4?"bad":"acc",grow:1});
         return {B:[dr,b],L:[under(dr,`경첩에서 ${S.pos.toFixed(1)} m`),above(b,`필요 힘 ${(6/S.pos).toFixed(0)} N`,{tone:S.pos<=.4?"bad":"sun"})],V:[[180,0,180]]};
       }},
      {n:"돌림힘 식",k:"직접 해보기",h:"돌림힘 = 힘 × 팔 길이예요",
       b:`<p>돌리는 효과인 <b>돌림힘</b>은 힘과 축까지의 수직 거리(<b>팔 길이</b>)를 곱해요.</p>`,
       c:S=>ctl(range("당기는 힘 (F)","f",S.f,5,30,5,S.f+" N","5 N","30 N")+range("팔 길이 (r)","arm",S.arm,.5,2,.5,S.arm.toFixed(1)+" m","0.5 m","2.0 m"))+`<p>${S.f} N × ${S.arm.toFixed(1)} m = <b>${(S.f*S.arm).toFixed(1)} N·m</b>. 힘이나 팔이 두 배면 두 배예요.</p>`,
       r:`힘을 팔과 나란히 밀면 돌지 않아요. 수직으로 당길 때 가장 커요.`,
       scene:S=>{
         const tau=S.f*S.arm, wr=part("motion4Seesaw","wr",-90,0,{kind:"wrench",arm:S.arm,fScale:S.f/30,w:260,d:110,h:120});
         const b=part("bar","tb",180,0,{w:68,d:58,h:Math.max(8,tau*3.1),m:tau>=40?"sun":"acc",grow:1});
         return {B:[wr,b],L:[under(wr,`팔 ${S.arm.toFixed(1)} m`),above(b,`${tau.toFixed(1)} N·m`,{tone:"sun"})],V:[[180,0,200]]};
       }},
      {n:"시소 평형",k:"직접 해보기",h:"무게가 달라도 시소를 맞출 수 있어요",
       b:`<p>왼쪽 2 m 자리에 <b>30 kg</b> 친구가 앉았어요. 오른쪽 <b>20 kg</b> 친구가 어디에 앉아야 시소가 수평이 될까요?</p>`,
       c:S=>{
         const d=seeNet(S), eq=Math.abs(d)<1;
         return ctl(range("오른쪽 친구 자리","seat",S.seat,1,3.5,.5,S.seat.toFixed(1)+" m","1.0 m","3.5 m"))+`<p>${eq?"30×2 = 20×3! 양쪽 돌림힘이 <b>588 N·m</b>로 똑같아 수평을 이뤄요.":d>0?`왼쪽 돌림힘이 더 커요. 오른쪽 친구가 <b>더 뒤로</b> 가야 해요.`:"오른쪽 돌림힘이 더 커요. 받침점 쪽으로 조금 옮겨 보세요."}</p>`;
       },
       r:`무거운 쪽은 가까이, 가벼운 쪽은 멀리 앉으면 돌림힘이 같아져요.`,
       scene:S=>{
         const d=seeNet(S), tilt=Math.max(-.25,Math.min(.25,-d/900));
         const sw=part("motion4Seesaw","sw",0,0,{tilt,span:3.5,items:[{pos:-2,mass:30,col:"acc"},{pos:S.seat,mass:20,col:"sun"}]});
         return {B:[sw],L:[above(sw,Math.abs(d)<1?"딱 평형!":d>0?"왼쪽이 더 무거워요":"오른쪽이 더 무거워요",{tone:Math.abs(d)<1?"ok":"sun",dy:-16}),under(sw,`오른쪽 자리 ${S.seat.toFixed(1)} m`)]};
       }},
      {n:"지렛대",k:"직접 해보기",h:"팔을 길게 하면 작은 힘으로 짐을 들어요",
       b:`<p>50 kg 돌(490 N)이 받침점에서 <b>0.5 m</b> 앞에 있어요. 내가 누르는 쪽 팔 길이를 늘려 보세요.</p>`,
       c:S=>{
         const F=levF(S), ratio=S.lev/0.5;
         return ctl(range("누르는 팔 길이","lev",S.lev,.5,2.5,.5,S.lev.toFixed(1)+" m","0.5 m","2.5 m"))+`<p>팔이 <b>${ratio}배</b> 길어져 필요한 힘은 <b>${Math.round(F)} N</b>(돌 무게의 ${ratio}분의 1)으로 줄어요.</p>`;
       },
       r:`힘은 줄어들지만 손이 움직여야 할 거리는 그 배수만큼 늘어요. 지레와 도르래는 <b>기계(machine)</b> 앱에서 자세히 다뤄요.`,
       scene:S=>{
         const F=levF(S);
         const sw=part("motion4Seesaw","lv",0,0,{tilt:.06,span:2.7,items:[{pos:-.5,mass:50,col:"navy"},{pos:S.lev,arr:1,val:F,label:`${Math.round(F)} N`}]});
         return {B:[sw],L:[above(sw,`필요한 힘 ${Math.round(F)} N (${S.lev/.5}배 이득)`,{tone:"sun",dy:-16}),under(sw,"받침점 앞 0.5 m에 50 kg 돌")]};
       }},
      {n:"무게중심",k:"직접 해보기",h:"무게중심이 바닥 밖으로 나가면 넘어져요",legend:"폭 60 cm, 높이 120 cm인 상자 예시예요. 한계 각도는 약 26.6°예요.",
       b:`<p>물체의 무게가 한 점에 모인 것처럼 다루는 곳이 <b>무게중심</b>이에요. 무게중심에서 내린 수직선이 바닥 안에 있으면 다시 서요.</p>`,
       c:S=>{
         const fall=S.lean>26.6;
         return ctl(range("기울인 각도","lean",S.lean,0,45,5,S.lean+"°","똑바로","45°"))+`<p>${fall?"무게중심 선이 바닥 모서리 밖으로 나갔어요. 중력이 바깥으로 돌려 <b>넘어져요!</b>":"무게중심 선이 아직 바닥 안에 있어요. 놓으면 다시 제자리로 돌아와요."}</p>`;
       },
       r:`밑면이 넓고 무게중심이 낮을수록 한계 각도가 커져요. 오뚝이가 잘 안 넘어지는 까닭이에요.`,
       scene:S=>{
         const a=S.lean*Math.PI/180, W=60, H=120, fall=S.lean>26.6;
         // 오른쪽 아래 모서리 (30, 0)을 축으로 기울이기
         const rot=(u,v)=>[30+u*Math.cos(a)+v*Math.sin(a), -u*Math.sin(a)+v*Math.cos(a)];
         const pts2=[rot(-W,0),rot(0,0),rot(0,H),rot(-W,H)];
         const [gx,gz]=rot(-W/2,H/2);
         const box=prism("blk",pts2,{axis:"y",y:-26,t:52,tone:fall?"bad":"acc"});
         const base=part("pad","fl",0,0,{w:220,d:120,h:8});
         const dot=prism("cg",circleP(24).map(([u,v])=>[gx+u*14,gz+v*14]),{axis:"y",y:-28,t:56,tone:"sun"});
         return {B:[base,box,dot],W:[{p:[[gx,0,gz],[gx,0,8]],tone:fall?"bad":"acc",arrow:1,over:1},{p:[[30,-40,8],[30,40,8]],tone:"solid"}],L:[above(dot,fall?"바닥 밖 → 넘어짐!":"바닥 안 → 버팀",{tone:fall?"bad":"ok",dy:-26}),under(base,"오른쪽 모서리 기준")],V:[[-110,-60,0],[140,60,170]]};
       }},
      {n:"렌치 방향",k:"개념",h:"볼트를 풀 때는 팔에 직각으로 당겨요",legend:EX,
       b:`<p>같은 힘으로 렌치를 당겨도 <b>직각(90°)</b>으로 당겨야 힘이 온전히 돌림힘이 돼요. 비스듬히 당기면 팔에 수직인 몫(<b>F·sinθ</b>)만 돌아가요.</p><p>30°로 비스듬히 당기면 힘의 절반만 돌리는 데 쓰이고, 나머지는 볼트를 옆으로 밀 뿐이에요.</p>`,
       r:`그래서 꽉 잠긴 볼트를 풀 때는 팔이 긴 렌치를 쓰고, 손잡이와 직각이 되게 당겨요.`,
       scene:()=>{
         const w1=part("motion4Seesaw","w1",-155,0,{kind:"wrench",arm:1.0,angDeg:90,fScale:.8,w:220,d:100,h:110});
         const w2=part("motion4Seesaw","w2",145,0,{kind:"wrench",arm:1.0,angDeg:30,fScale:.8,w:220,d:100,h:110});
         return {B:[w1,w2],L:[above(w1,"90° 당김 → 100%",{tone:"ok"}),under(w1,"힘이 모두 돌아가요"),above(w2,"30° 당김 → 50%",{tone:"bad"}),under(w2,"절반만 돌아가요")]};
       }},
      {n:"두 힘 합치기",k:"직접 해보기",h:"같은 쪽은 더하고 반대쪽은 빼요",
       b:`<p>왼쪽 2 m의 <b>20 kg</b>은 고정돼 있어요. 나머지 짐으로 평형을 맞춰 보세요.</p>`,
       c:S=>{
         const n=twoNet(S), eq=Math.abs(n)<1;
         return ctl(range("왼쪽 1 m 짐","mL",S.mL,0,40,10,S.mL+" kg","0 kg","40 kg")+range("오른쪽 2 m 짐","mR",S.mR,10,40,10,S.mR+" kg","10 kg","40 kg"))+`<p>왼쪽 <b>${Math.round((40+S.mL)*G)} N·m</b> vs 오른쪽 <b>${Math.round(S.mR*2*G)} N·m</b>. ${eq?"<b>평형 성공!</b>":n>0?"왼쪽이 더 커요.":"오른쪽이 더 커요."}</p>`;
       },
       r:`반시계(+)와 시계(−) 돌림힘을 모두 더해 0이면 시소가 멈춰요.`,
       scene:S=>{
         const n=twoNet(S), tilt=Math.max(-.25,Math.min(.25,-n/900));
         const items=[{pos:-2,mass:20,col:"acc"},...(S.mL?[{pos:-1,mass:S.mL,col:"green"}]:[]),{pos:2,mass:S.mR,col:"sun"}];
         const sw=part("motion4Seesaw","sw",0,0,{tilt,span:2.6,items});
         return {B:[sw],L:[above(sw,Math.abs(n)<1?"합 = 0 (평형!)":`알짜 ${Math.round(n)} N·m`,{tone:Math.abs(n)<1?"ok":"sun",dy:-16}),under(sw,"왼쪽 2 m(20 kg) + 왼쪽 1 m vs 오른쪽 2 m")]};
       }}
    ]};
})();

/* ═════════ 4-3. 서로 끌어당겨요 ═════════ */
const GRAV=(()=>{
  const Gc=6.67e-11, ME=5.97e24, RE=6.37e6;
  const gAt=h=>Gc*ME/((RE+h)**2);
  const ALTS=[["0 km 지표",0],["10 km 여객기",10e3],["400 km 정거장",400e3],["6,370 km (2R)",RE]];
  const PLAN=[["달",1.62,"steel"],["화성",3.72,"bad"],["지구",9.81,"acc"],["목성",24.8,"sun"]];
  const fPair=m=>Gc*m*m;
  return {id:"newtongravity",title:"서로 끌어당겨요",sub:"사과를 떨어뜨리는 힘과 달을 붙잡는 힘은 같은 만유인력이에요.",legend:SIM,key:"만유인력 중력 뉴턴 거리제곱 지구반지름 우주정거장 달 궤도 행성 몸무게",
    init:()=>({step:0,t:0,gm:500,dist:2,alt:2,shot:1,pl:0}),
    enter:S=>{ S.t=0; },
    acts:{orbit:(S,dt)=>{ S.t+=dt; }},
    goals:[["만유인력과 거리 제곱",1],["9.8 m/s²의 까닭",2],["높이와 우주정거장",3],["달의 궤도와 속도",5],["행성별 몸무게",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["질량 (각각)",num(S.gm)+" kg",0],["만유인력",`${(fPair(S.gm)*1e6).toFixed(1)} μN`,1]];
      if(s===1) return [["거리",S.dist+"배",0],["힘의 크기",`${(100/(S.dist*S.dist)).toFixed(1)}%`,1]];
      if(s===2) return [["지구 반지름","6.37×10⁶ m",0],["지표 중력","9.81 m/s²",1]];
      if(s===3){ const g=gAt(ALTS[S.alt][1]); return [["중력 가속도",`${g.toFixed(2)} m/s²`,1],["60 kg 무게",`${Math.round(60*g)} N`,1]]; }
      if(s===4) return [["발사 속력",["5 km/s","7.9 km/s","9.5 km/s"][S.shot],0],["결과",["떨어짐","원 궤도","타원 궤도"][S.shot],1]];
      if(s===5) return [["지표 바로 위","7.9 km/s",1],["달 궤도","1.0 km/s",0]];
      const [nm,g]=PLAN[S.pl]; return [["천체",nm,0],["표면 중력",`${g} m/s²`,0],["60 kg 무게",`${Math.round(60*g)} N`,1]];
    },
    steps:[
      {n:"만유인력",k:"직접 해보기",h:"질량이 있는 모든 물체는 서로 당겨요",legend:"거리 1 m, G = 6.67×10⁻¹¹ N·m²/kg²로 계산했어요. 1 μN은 100만분의 1 N이에요.",
       b:`<p>질량이 있는 두 물체는 서로 끌어당겨요. 힘은 <b>F = G × m₁ × m₂ ÷ r²</b>이고, <b>G = 6.67×10⁻¹¹</b>이에요.</p>`,
       c:S=>ctl(range("두 물체의 질량 (각각)","gm",S.gm,100,1000,100,num(S.gm)+" kg","100 kg","1,000 kg"))+`<p>서로 당기는 힘은 <b>${(fPair(S.gm)*1e6).toFixed(1)} μN</b>(백만분의 1 N 단위)이에요. 질량이 커져도 아주 작아서 일상에서는 못 느껴요.</p>`,
       r:`지구처럼 질량이 5.97×10²⁴ kg이나 돼야 우리가 몸으로 느끼는 무게가 생겨요.`,
       scene:S=>{
         const sz=52+S.gm/1000*36, a=part("safe","m1",-140,0,{w:sz,d:sz,h:sz,icon:"globe",m:"acc"}), b=part("safe","m2",140,0,{w:sz,d:sz,h:sz,icon:"globe",m:"sun"});
         return {B:[a,b],W:[{p:[[-70,0,sz/2],[20,0,sz/2]],tone:"acc",arrow:1,over:1},{p:[[70,0,sz/2],[-20,0,sz/2]],tone:"sun",arrow:1,over:1}],L:[under(a,num(S.gm)+" kg"),under(b,num(S.gm)+" kg"),{id:"fp",x:0,y:0,z:sz+16,dy:-22,text:`${(fPair(S.gm)*1e6).toFixed(1)} μN`,tone:"sun"}]};
       }},
      {n:"거리 제곱",k:"직접 해보기",h:"거리가 두 배면 힘은 4분의 1이에요",
       b:`<p>만유인력은 거리의 <b>제곱</b>에 반비례해요. 멀어질수록 힘이 빠르게 줄지만 아주 멀리까지도 0이 되지는 않아요.</p>`,
       c:S=>ctl(range("사이 거리","dist",S.dist,1,5,1,S.dist+"배","1배","5배"))+`<p>거리가 ${S.dist}배면 힘은 <b>${S.dist*S.dist}분의 1(${(100/(S.dist*S.dist)).toFixed(1)}%)</b>로 줄어요. ${S.dist===1?"기준 거리일 때 100%예요.":"거리가 조금만 늘어도 힘이 뚝 떨어져요."}</p>`,
       r:`빛의 밝기나 전기력도 공간으로 퍼져 나가므로 똑같이 거리 제곱에 반비례해요.`,
       scene:S=>{
         const g=part("globe","ea",-210,0,{w:84,d:84,h:110}), B=chart(seq(5,i=>1/((i+1)*(i+1))),{x:30,sp:58,w:44,d:58,unit:175,id:"df",tone:i=>i+1===S.dist?"sun":"acc"});
         return {B:[g,...B],L:[under(g,"기준 물체"),above(B[S.dist-1],`${S.dist}배 → 1/${S.dist*S.dist}`,{tone:"sun"})],V:[[280,0,190]]};
       }},
      {n:"9.8의 까닭",k:"개념",h:"지표면의 9.8 m/s²는 지구 크기에서 나와요",legend:"G = 6.67×10⁻¹¹, 지구 질량 5.97×10²⁴ kg, 반지름 6.37×10⁶ m로 계산했어요.",
       b:`<p>지구 중심에서 지표면까지 거리는 <b>6.37×10⁶ m</b>(6,370 km)예요. <b>g = G × M ÷ R²</b>에 넣으면 약 <b>9.81 m/s²</b>가 나와요.</p><p>우리가 1장에서부터 쓰던 9.8이 바로 지구의 질량과 반지름이 만든 값이에요.</p>`,
       r:`지구는 적도가 살짝 불룩하고 자전도 해서, 장소에 따라 9.78~9.83 m/s² 사이로 조금 달라요.`,
       scene:()=>{
         const g=part("globe","ea",-70,0,{w:124,d:124,h:158}), bk=part("pack","kg",150,0,{w:64,d:58,h:52,m:"sun",text:"1 kg"});
         return {B:[g,bk],W:[{p:[[-70,0,88],[20,0,88]],tone:"sun",arrow:1,over:1},{p:[[150,0,90],[150,0,54]],tone:"acc",arrow:1,over:1}],L:[above(g,"반지름 6.37×10⁶ m",{tone:"sun"}),under(g,"질량 5.97×10²⁴ kg"),above(bk,"당기는 힘 9.81 N",{tone:"ok"})]};
       }},
      {n:"높이별 무게",k:"직접 해보기",h:"우주정거장에도 지구 중력이 크게 남아요",
       b:`<p>땅에서 높이 <b>h</b>만큼 올라가면 중심까지 거리가 <b>R + h</b>가 돼요. 60 kg 사람의 무게가 얼마나 줄어들까요?</p>`,
       c:S=>{
         const [nm,h]=ALTS[S.alt], g=gAt(h), pctG=g/gAt(0)*100;
         return ctl(picks("올라간 높이","alt",ALTS.map(a=>a[0]),S.alt))+`<p>${nm}의 중력은 지표의 <b>${pctG.toFixed(1)}%</b>(${g.toFixed(2)} m/s²), 무게는 <b>${Math.round(60*g)} N</b>이에요. ${S.alt===2?"우주정거장에도 중력이 88% 넘게 남아 있어요!":S.alt===3?"지구 중심에서 거리가 두 배라 정확히 4분의 1이에요.":""}</p>`;
       },
       r:`우주정거장 안이 둥둥 뜨는 건 중력이 없어서가 아니라, 정거장과 사람이 함께 떨어지며 돌기 때문이에요.`,
       scene:S=>{
         const zs=[20,38,84,152], g=part("globe","ea",-150,0,{w:104,d:104,h:134}), sat=part("chip","st",-150,0,{z:134+zs[S.alt]*.5,w:48,d:48,h:18,m:"sun",icon:"globe"});
         const pctG=gAt(ALTS[S.alt][1])/gAt(0), b=part("bar","hb",140,0,{w:76,d:66,h:Math.max(10,pctG*175),m:S.alt===3?"violet":"acc",grow:1});
         return {B:[g,sat,b],L:[under(g,"지구 (R = 6,370 km)"),above(sat,ALTS[S.alt][0].split(" ")[0],{tone:"sun",dy:-18}),above(b,`지표의 ${(pctG*100).toFixed(1)}%`,{tone:"ok"})],V:[[-150,0,245],[140,0,195]]};
       }},
      {n:"떨어지며 돌기",k:"직접 해보기",h:"옆으로 충분히 빠르면 떨어지면서 돌아요",legend:"공기저항을 빼고 지표 위에서 옆으로 쏜 예시예요.",
       b:`<p>공을 옆으로 세게 던질수록 멀리 가요. 지구가 둥글게 휘어지는 만큼 옆으로 빠르면 땅에 닿지 않고 <b>계속 돌아요</b>.</p>`,
       c:S=>ctl(picks("옆으로 쏘는 속력","shot",["5 km/s","7.9 km/s","9.5 km/s"],S.shot)+GAP+playBtn("orbit","움직이기",16))+`<p>${["속력이 모자라 지구 표면에 떨어져요.","떨어지는 곡선이 지구 면과 딱 맞아 <b>원 궤도</b>를 돌아요.","멀리 뻗었다가 중력에 끌려 돌아오는 <b>타원 궤도</b>를 돌아요."][S.shot]}</p>`,
       r:`달도 지구를 향해 계속 떨어지지만, 옆으로 가는 속도가 있어 영원히 지구 둘레를 돌아요.`,
       scene:S=>{
         const sp=part("motion4Spinner","ob",0,0,{kind:"orbit",shot:S.shot,ang:S.t*1.5,z:55,w:260,d:260,h:160});
         return {B:[sp],L:[above(sp,["속력 부족 → 떨어짐","7.9 km/s → 원 궤도!","9.5 km/s → 타원 궤도"][S.shot],{tone:["bad","ok","sun"][S.shot],dy:-16})],V:[[-160,-160,50],[160,160,230]]};
       }},
      {n:"궤도 속도",k:"개념",h:"중력이 구심력 역할을 맡아요",legend:"v = √(G·M ÷ r)로 계산한 원 궤도 어림값이에요.",
       b:`<p>원 궤도를 돌려면 필요한 구심력(<b>mv²/r</b>)과 만유인력(<b>GMm/r²</b>)이 같아야 해요. 정리하면 <b>v = √(G·M ÷ r)</b>이에요.</p><p>지표 바로 위는 초속 <b>7.9 km</b>, 달 거리(38만 4천 km)는 초속 <b>1.0 km</b>로 멀수록 느려요.</p>`,
       r:`위성의 질량 m은 식에서 지워져 가벼워도 같은 속도로 돌아요. 여러 궤도는 <b>인공위성과 GPS(sat)</b> 앱에서 깊게 다뤄요.`,
       scene:()=>{
         const g=part("globe","ea",-170,0,{w:96,d:96,h:124});
         const b1=part("bar","v1",40,0,{w:70,d:60,h:165,m:"sun"}), b2=part("bar","v2",190,0,{w:70,d:60,h:24,m:"acc"});
         return {B:[g,b1,b2],L:[under(g,"지구 중심"),above(b1,"낮은 궤도 7.9 km/s",{tone:"sun"}),above(b2,"달 거리 1.0 km/s",{tone:"mute"})],V:[[190,0,190]]};
       }},
      {n:"다른 행성",k:"직접 해보기",h:"질량은 그대로지만 몸무게는 달라져요",legend:"목성은 구름 꼭대기(1기압) 기준 중력이에요.",
       b:`<p>행성의 질량과 반지름에 따라 표면 중력이 달라져요. <b>질량 60 kg</b>인 사람이 다른 천체에 서면 무게가 어떻게 바뀔까요?</p>`,
       c:S=>{
         const [nm,g]=PLAN[S.pl], wt=Math.round(60*g);
         return ctl(picks("천체 고르기","pl",PLAN.map(p=>p[0]),S.pl))+`<p>${nm}의 중력은 <b>${g} m/s²</b>. 몸무게는 <b>${wt} N</b>(지구의 ${(g/9.81).toFixed(2)}배)이지만, 질량은 어디서나 <b>60 kg</b> 그대로예요.</p>`;
       },
       r:`저울이 재는 건 무게(힘)예요. 달에서는 6분의 1로 가벼워져 높이 뛸 수 있어요.`,
       scene:S=>{
         const p=part("person","me",-215,0,{w:46,d:46,h:72,m:"sun"}), B=chart(PLAN.map(x=>x[1]),{x:60,sp:95,w:64,d:60,unit:7.2,id:"pl",tone:i=>i===S.pl?"sun":PLAN[i][2]});
         return {B:[p,...B],L:[under(p,"질량 60 kg"),...B.map((b,i)=>(i%2?under:above)(b,`${PLAN[i][0]} ${Math.round(60*PLAN[i][1])}N`,{tone:i===S.pl?"sun":"mute"}))],V:[[250,0,200]]};
       }}
    ]};
})();

/* ═════════ 4-4. 용수철과 진동 ═════════ */
const SPRING=(()=>{
  const G=9.8, K0=40, ZETA=[0.06,0.25,0.85];
  const period=(m,k)=>2*Math.PI*Math.sqrt(m/k);
  const damped=(t,z)=>{ const w=4.5, wd=w*Math.sqrt(Math.max(.01,1-z*z)); return Math.exp(-z*w*t)*Math.cos(wd*t); };
  return {id:"spring",title:"용수철과 진동",sub:"용수철이 당기는 힘부터 에너지, 주기, 감쇠까지 숫자로 확인해요.",legend:SIM,key:"용수철 훅의법칙 탄성력 탄성에너지 평형 진동 주기 감쇠",
    init:()=>({step:0,t:0,k:30,x:0.3,m:2,x3:0.3,amp:20,m6:2,k6:40,dmp:1}),
    enter:S=>{ S.t=0; },
    changed:(S,k)=>{ if(k==="dmp") S.t=0; },
    acts:{osc:(S,dt)=>{ S.t+=dt; }},
    goals:[["훅의 법칙과 길이 재기",1],["탄성 위치에너지",2],["평형과 진폭 독립성",4],["주기 공식과 감쇠",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["상수 k",S.k+" N/m",0],["늘린 길이",S.x.toFixed(1)+" m",0],["탄성력",`${(S.k*S.x).toFixed(1)} N`,1]];
      if(s===1){ const x=S.m*G/K0; return [["추 무게",`${(S.m*G).toFixed(1)} N`,0],["늘어난 길이",`${(x*100).toFixed(1)} cm`,1]]; }
      if(s===2) return [["늘린 길이",S.x3.toFixed(1)+" m",0],["저장 에너지",`${(.5*K0*S.x3*S.x3).toFixed(2)} J`,1]];
      if(s===3) return [["평형 자리","알짜힘 0",1],["벗어나면","평형 쪽으로 힘",0]];
      if(s===4){ const T=period(2,K0); return [["진폭",S.amp+" cm",0],["주기",`${T.toFixed(2)}초`,1]]; }
      if(s===5){ const T=period(S.m6,S.k6); return [["주기",`${T.toFixed(2)}초`,1],["진동수",`${(1/T).toFixed(2)} Hz`,0]]; }
      return [["감쇠",["약함","보통","강함"][S.dmp],1],["남은 진폭",`${Math.round(Math.exp(-ZETA[S.dmp]*4.5*Math.min(S.t,4))*100)}%`,1]];
    },
    steps:[
      {n:"훅의 법칙",k:"직접 해보기",h:"늘어난 길이에 비례해 되돌아가는 힘이 커져요",
       b:`<p>용수철을 당기면 되돌아가려는 <b>탄성력 F = k × x</b>가 생겨요. k는 뻣뻣함이에요.</p>`,
       c:S=>ctl(range("용수철 상수 (k)","k",S.k,10,60,10,S.k+" N/m","부드러움","뻣뻣함")+range("늘린 길이 (x)","x",S.x,0,.5,.1,S.x.toFixed(1)+" m","0 m","0.5 m"))+`<p>${S.k} × ${S.x.toFixed(1)} = <b>${(S.k*S.x).toFixed(1)} N</b>. ${S.x===0?"늘리지 않으면 0 N이에요.":"두 배 늘리면 힘도 두 배예요."}</p>`,
       r:`탄성 한계를 넘기면 영구히 늘어나 이 식(훅의 법칙)이 안 맞아요.`,
       scene:S=>{
         const F=S.k*S.x, c=part("motion4Coil","sp",-100,0,{ext:.12+S.x*1.5,stiff:S.k/20,mass:`${S.x.toFixed(1)}m`,push:S.x?Math.min(1,F/25):0});
         const b=part("bar","fb",145,0,{w:72,d:62,h:Math.max(6,F*6.2),m:F>=20?"sun":"acc",grow:1});
         return {B:[c,b],L:[under(c,`k = ${S.k} N/m`),above(b,`탄성력 ${F.toFixed(1)} N`,{tone:"sun"})],V:[[145,0,210]]};
       }},
      {n:"길이 재기",k:"직접 해보기",h:"추의 무게와 탄성력이 같을 때 멈춰요",legend:"용수철 상수 k = 40 N/m, g = 9.8 m/s²로 계산했어요.",
       b:`<p>용수철에 추를 매달면 무게(<b>m × g</b>)만큼 아래로 늘어져요. 탄성력(<b>k × x</b>)과 무게가 같아지는 자리에서 멈춰요.</p>`,
       c:S=>{
         const w=S.m*G, x=w/K0;
         return ctl(range("추의 질량","m",S.m,1,5,1,S.m+" kg","1 kg","5 kg"))+`<p>무게 ${w.toFixed(1)} N ÷ 40 N/m = <b>${(x*100).toFixed(1)} cm</b> 늘어나요. 질량이 1 kg 늘 때마다 24.5 cm씩 똑같이 길어져요.</p>`;
       },
       r:`늘어난 길이가 무게에 딱 비례하므로, 눈금만 새기면 바로 용수철저울이 돼요.`,
       scene:S=>{
         const x=S.m*G/K0, c=part("motion4Coil","sp",-95,0,{ext:.12+S.m/5*.8,stiff:2,mass:S.m+" kg",m:"sun"});
         const b=part("bar","xb",145,0,{w:72,d:62,h:Math.max(10,x*140),m:"acc",grow:1});
         return {B:[c,b],L:[under(c,`무게 ${(S.m*G).toFixed(1)} N`),above(b,`늘어남 ${(x*100).toFixed(1)} cm`,{tone:"sun"})],V:[[145,0,210]]};
       }},
      {n:"저장 에너지",k:"직접 해보기",h:"늘린 길이의 제곱만큼 에너지가 쌓여요",legend:"용수철 상수 k = 40 N/m 예시예요.",
       b:`<p>늘어날수록 힘이 점점 세지므로, 쌓이는 <b>탄성 위치에너지</b>는 <b>E = ½ × k × x²</b>이에요.</p>`,
       c:S=>{
         const E=.5*K0*S.x3*S.x3;
         return ctl(range("늘린 길이 (x)","x3",S.x3,.1,.6,.1,S.x3.toFixed(1)+" m","0.1 m","0.6 m"))+`<p>½ × 40 × ${S.x3.toFixed(1)}² = <b>${E.toFixed(2)} J</b>. 길이를 두 배로 늘리면 에너지는 네 배로 뛰어요.</p>`;
       },
       r:`활시위나 장난감 총의 용수철을 조금만 더 당겨도 훨씬 멀리 날아가는 까닭이에요.`,
       scene:S=>{
         const c=part("motion4Coil","sp",-180,0,{ext:.15+S.x3/.6*.78,stiff:2,mass:`${S.x3.toFixed(1)}m`});
         const vals=seq(6,i=>.5*K0*((i+1)*.1)**2), idx=Math.round(S.x3*10)-1;
         const B=chart(vals,{x:25,sp:50,w:38,d:54,unit:24,id:"en",tone:i=>i===idx?"sun":"acc"});
         return {B:[c,...B],L:[under(c,"용수철"),above(B[idx],`${vals[idx].toFixed(2)} J`,{tone:"sun"})],V:[[290,0,200]]};
       }},
      {n:"평형 위치",k:"개념",h:"무게와 탄성력이 같은 자리를 중심으로 흔들려요",legend:EX,
       b:`<p>추를 매달아 멈춘 자리가 <b>평형 위치</b>예요. 이보다 아래면 탄성력이 커서 위로, 위면 무게가 커서 아래로 당겨요.</p><p>평형 자리를 지날 때는 알짜힘이 0이지만 속도가 가장 빨라 멈추지 않고 지나쳐요.</p>`,
       r:`늘 평형 자리 쪽으로 되돌리는 힘이 작용하기 때문에 규칙적인 왕복 운동이 생겨요.`,
       scene:()=>{
         const a=part("motion4Coil","s1",-185,0,{ext:.22,eq:.5,mass:"위",m:"acc",push:-.75,ruler:0});
         const b=part("motion4Coil","s2",0,0,{ext:.5,eq:.5,mass:"평형",m:"green",push:0,ruler:0});
         const c=part("motion4Coil","s3",185,0,{ext:.78,eq:.5,mass:"아래",m:"sun",push:.75,ruler:0});
         return {B:[a,b,c],L:[under(a,"아래로 힘"),under(b,"알짜힘 0",{tone:"ok"}),under(c,"위로 힘")]};
       }},
      {n:"진폭과 주기",k:"직접 해보기",h:"크게 당겨도 왕복 시간은 같아요",legend:"질량 2 kg, k = 40 N/m, 마찰을 뺀 예시예요.",
       b:`<p>평형 자리에서 당겼다가 놓으면 위아래로 흔들려요. 처음 당긴 거리(<b>진폭</b>)를 바꿔도 한 번 왕복하는 <b>주기</b>가 달라질까요?</p>`,
       c:S=>{
         const T=period(2,K0), vmax=2*Math.PI/T*(S.amp/100);
         return ctl(range("처음 당긴 거리 (진폭)","amp",S.amp,10,40,10,S.amp+" cm","10 cm","40 cm")+GAP+playBtn("osc","흔들기",16))+`<p>주기는 늘 <b>${T.toFixed(2)}초</b> 그대로예요. 대신 최대 속력이 <b>${vmax.toFixed(2)} m/s</b>로 빨라져 먼 길을 같은 시간에 다녀와요.</p>`;
       },
       r:`진폭이 커져도 주기가 안 바뀌는 성질 덕분에 시계나 메트로놈의 박자가 일정하게 유지돼요.`,
       scene:S=>{
         const T=period(2,K0), y=Math.cos(2*Math.PI*S.t/T)*(S.amp/40)*.34;
         const c=part("motion4Coil","sp",0,0,{ext:.5+y,eq:.5,stiff:2,mass:"2 kg",m:"sun"});
         return {B:[c],L:[above(c,`주기 ${T.toFixed(2)}초 (일정)`,{tone:"ok",dy:-14}),under(c,`진폭 ${S.amp} cm`)],V:[[-110,-90,0],[110,90,275]]};
       }},
      {n:"주기 공식",k:"직접 해보기",h:"무거울수록 느리게, 뻣뻣할수록 빠르게 흔들려요",
       b:`<p>주기는 <b>T = 2π × √(m ÷ k)</b>예요. 질량과 상수 k를 바꿔 비교해 보세요.</p>`,
       c:S=>{
         const T=period(S.m6,S.k6);
         return ctl(range("추의 질량 (m)","m6",S.m6,1,4,1,S.m6+" kg","1 kg","4 kg")+range("용수철 상수 (k)","k6",S.k6,10,40,10,S.k6+" N/m","10 N/m","40 N/m")+GAP+playBtn("osc","흔들기",16))+`<p>주기 <b>${T.toFixed(2)}초</b>. 질량이 4배면 주기가 2배, k가 4배면 절반이 돼요. 우주정거장에서도 이 원리로 질량을 재요.</p>`;
       },
       scene:S=>{
         const T=period(S.m6,S.k6), y=Math.cos(2*Math.PI*S.t/T)*.26;
         const c=part("motion4Coil","sp",-105,0,{ext:.5+y,eq:.5,stiff:S.k6/15,mass:S.m6+" kg",m:"acc"});
         const b=part("bar","tb",140,0,{w:72,d:62,h:Math.max(12,T*45),m:"sun",grow:1});
         return {B:[c,b],L:[under(c,`k = ${S.k6} N/m`),above(b,`주기 ${T.toFixed(2)}초`,{tone:"sun"})],V:[[140,0,220]]};
       }},
      {n:"감쇠",k:"직접 해보기",h:"마찰과 저항이 있으면 흔들림이 줄어들어요",
       b:`<p>실제 진동은 공기저항이나 마찰로 에너지를 잃어 폭이 점점 줄어들어요. 이 현상을 <b>감쇠</b>라고 해요.</p>`,
       c:S=>ctl(picks("감쇠의 세기","dmp",["약함","보통","강함"],S.dmp)+GAP+playBtn("osc","놓아 보기",16))+`<p>${["감쇠가 작아 여러 번 왕복한 뒤에야 천천히 잦아들어요.","두세 번 흔들린 뒤 평형 자리에 안정적으로 멈춰요.","저항이 커서 거의 흔들리지 않고 바로 평형으로 돌아가요."][S.dmp]}</p>`,
       r:`자동차 바퀴의 완충기는 일부러 감쇠를 넣어 요철을 넘은 뒤 차체가 계속 출렁이지 않게 해요.`,
       scene:S=>{
         const z=ZETA[S.dmp], tNow=Math.min(S.t,4), y=damped(tNow,z)*.34;
         const c=part("motion4Coil","sp",-130,0,{ext:.5+y,eq:.5,stiff:2,mass:"2 kg",damp:S.dmp?1:0,m:S.dmp===2?"green":"sun"});
         const curve=seq(40,i=>.5+damped(i/10,z)*.45);
         const m=part("monitor","mn",135,0,{w:165,d:60,h:132,data:curve,st:S.dmp===0?"busy":"ok"});
         return {B:[c,m],L:[under(c,S.dmp?"감쇠기 작동":"감쇠 약함"),above(m,"시간에 따른 흔들림",{tone:"sun"})],V:[[-130,0,265],[135,0,165]]};
       }}
    ]};
})();

/* ═════════ 4-5. 기존 KEEP["waves"] 확장 (6 → 8단계) ═════════ */
{
  const tau=2*Math.PI;
  const line3=(p,tone="acc",arrow=0,over=0)=>({p,tone,arrow,over});
  const bead=(id,x,y,z,r,tone="sun")=>({id,x:x-r,y:y-4,z:z-r,w:r*2,d:8,h:r*2,tone,...WHEEL});
  more(KEEP["waves"],{
    init:{thunder:3,harm:2},
    goals:[["소리의 속도와 번개 거리",0],["줄 위의 정상파",1]],
    steps:[
      {n:"소리 거리",k:"직접 해보기",h:"파동은 물질이 아니라 에너지를 보내요",
       legend:"공기 중 소리 속력 340 m/s(약 15 °C)로 계산했어요.",
       b:`<p>소리가 퍼질 때 공기가 멀리 날아가는 게 아니라, 제자리 떨림이 옆으로 <b>에너지</b>를 넘겨줘요. 빛과 소리의 빠르기 차이로 거리를 잴 수 있어요.</p>`,
       c:S=>ctl(range("번개 뒤 천둥까지 시간","thunder",S.thunder,1,10,1,S.thunder+"초","1초","10초")+GAP+playBtn("run","소리 퍼뜨리기",16))+`<p>초속 340 m × ${S.thunder}초 = 약 <b>${num(S.thunder*340)} m</b> (${(S.thunder*.34).toFixed(2)} km). 3초 차이면 대략 1 km예요.</p>`,
       r:`빛은 초속 약 30만 km라 거의 바로 보이지만, 소리는 초속 340 m라 먼 곳일수록 늦게 들려요.`,
       hud:S=>[["소리 속력","340 m/s",0],["시간 차",S.thunder+"초",0],["거리",num(S.thunder*340)+" m",1]],
       scene:S=>{
         const span=120+S.thunder*22, xL=-span/2, xR=span/2;
         const cl=part("chip","lt",xL,0,{z:80,w:66,d:66,h:28,icon:"bolt",m:"sun"});
         const me=part("person","me",xR,0,{w:44,d:44,h:68,m:"acc"});
         const prog=(S.t*0.55)%1, B=[cl,me], W=[line3([[xL,0,28],[xR,0,28]],"mute")];
         const nB=9;
         for(let i=0;i<nB;i++){
           const q=(i+1)/(nB+1), x0=xL+span*q, dx=Math.sin(tau*(q*2-S.t*1.6))*8;
           const hit=Math.abs(q-prog)<.12;
           B.push(bead("air"+i,x0+dx,0,28,hit?8:5,hit?"sun":"dark"));
         }
         const fx=xL+span*prog;
         W.push(line3([[fx,0,6],[fx,0,52]],"acc thick"));
         return {B,W,L:[above(cl,"번개!",{tone:"sun",dy:-18}),under(me,"나"),{id:"dst",x:0,y:0,z:72,dy:-18,text:`약 ${num(S.thunder*340)} m`,tone:"ok"}],V:[[-210,-40,145],[210,40,-10]]};
       }},
      {n:"정상파",k:"직접 해보기",h:"양끝이 묶인 줄에는 정해진 모양만 서요",
       legend:"길이 1.2 m, 파동 속력 240 m/s인 줄의 예시예요. 검은 점은 마디, 노란 점은 배예요.",
       b:`<p>양끝이 고정된 줄을 흔들면 반사된 파동과 겹쳐 제자리에서 출렁이는 <b>정상파</b>가 돼요. 안 움직이는 곳은 <b>마디</b>, 크게 흔들리는 곳은 <b>배</b>예요.</p>`,
       c:S=>ctl(pickN("배의 개수","harm",[1,2,3,4],S.harm,"개")+GAP+playBtn("run","줄 흔들기",16))+`<p>파장 <b>${(2.4/S.harm).toFixed(2)} m</b>, 진동수 <b>${100*S.harm} Hz</b>예요. 배가 늘수록 파장은 짧아지고 진동수는 배수로 높아져요.</p>`,
       r:`진동수가 높을수록 높은 음이 나요. 소리의 높낮이와 화음은 <b>음악과 소리(music)</b> 앱에서 깊게 다뤄요.`,
       hud:S=>[["배의 개수",S.harm+"개",0],["파장",(2.4/S.harm).toFixed(2)+" m",0],["진동수",100*S.harm+" Hz",1]],
       scene:S=>{
         const n=S.harm, ph=Math.cos(tau*1.4*S.t), z0=100, amp=54;
         const pL={id:"pL",x:-172,y:-16,z:0,w:24,d:32,h:136,tone:"dark"}, pR={id:"pR",x:148,y:-16,z:0,w:24,d:32,h:136,tone:"dark"};
         const pt=(q,k)=>[-150+300*q,0,z0+amp*Math.sin(n*Math.PI*q)*k];
         const N=96, env1=[], env2=[], cur=[];
         for(let i=0;i<=N;i++){ const q=i/N; env1.push(pt(q,1)); env2.push(pt(q,-1)); cur.push(pt(q,ph)); }
         const B=[pL,pR], W=[line3([[-150,0,z0],[150,0,z0]],"mute"),line3(env1,"mute"),line3(env2,"mute"),line3(cur,"acc thick")];
         for(let i=0;i<=n;i++) B.push(bead("nd"+i,-150+300*(i/n),0,z0,7,"dark"));
         for(let i=0;i<n;i++){ const q=(i+.5)/n, [x,y,z]=pt(q,ph); B.push(bead("an"+i,x,y,z,8,"sun")); }
         return {B,W,L:[{id:"lb",x:0,y:0,z:z0+amp+18,dy:-18,text:`배 ${n}개 · 마디 ${n+1}개`,tone:"sun"},{id:"hz",x:0,y:0,z:0,dy:26,text:`파장 ${(2.4/n).toFixed(2)} m · ${100*n} Hz`,tone:"mute"}],V:[[-185,-30,195],[185,30,-20]]};
       }}
    ]
  });
}

/* ═════════ 4-6. 맞아떨어지는 흔들림 ═════════ */
const RESON=(()=>{
  const F0=2.0, Z0=0.12;
  const mag=(f,f0=F0,z=Z0)=>{ const r=f/f0; return 1/Math.hypot(1-r*r,2*z*r); };
  const OBJS=[["짧은 막대",3.0,70],["중간 막대",1.5,120],["긴 막대",0.8,175]];
  const FIX=[["그대로",10.0,.05],["감쇠기",2.0,.25],["동조 질량 추",1.4,.36]];
  const FS=[0.5,1.0,1.5,2.0,2.5,3.0,3.5];
  return {id:"resonance",title:"맞아떨어지는 흔들림",sub:"그네를 미는 박자부터 다리의 흔들림과 제진기까지 공명을 살펴봐요.",legend:SIM,key:"공명 고유진동수 그네 박자 진폭 다리 건물 유리잔 감쇠 제진기",
    init:()=>({step:0,t:0,obj:1,df:2.0,beat:1,br:0,fix:0}),
    enter:S=>{ S.t=0; },
    acts:{vib:(S,dt)=>{ S.t+=dt; }},
    goals:[["그네와 고유 진동수",1],["박자 맞추기와 공명 봉우리",3],["다리와 유리잔의 공명",5],["흔들림 줄이는 법",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["미는 때","제 박자",1],["흔들림","점점 커져요",1]];
      if(s===1) return [["고른 막대",OBJS[S.obj][0],0],["고유 진동수",`${OBJS[S.obj][1]} Hz`,1]];
      if(s===2) return [["고유 진동수","2.0 Hz",0],["미는 진동수",`${S.df.toFixed(2)} Hz`,0],["증폭 배수",`${mag(S.df).toFixed(1)}배`,1]];
      if(s===3) return [["흔드는 박자",`${S.beat+1} Hz`,0],["크게 흔들리는 추",`${S.beat+1} Hz 추`,1]];
      if(s===4) return [["걷는 방식",S.br?"발맞춤":"제각각",0],["다리 흔들림",S.br?"위험하게 커짐":"거의 없음",1]];
      if(s===5) return [["유리잔 고유음","800 Hz",0],["소리 진동수","800 Hz 일치",1]];
      return [["대책",FIX[S.fix][0].split(" ")[0],0],["공명 흔들림",`${FIX[S.fix][1].toFixed(1)}배`,1]];
    },
    steps:[
      {n:"그네 박자",k:"개념",h:"그네는 제 박자에 맞춰 밀어야 높이 올라가요",auto:["vib",16],
       b:`<p>그네가 가장 뒤로 왔다가 앞으로 나가려는 <b>딱 그 순간</b>에 밀면, 작은 힘으로도 점점 높이 올라가요.</p><p>반대로 다가올 때 밀면 오히려 멈춰요. 박자가 맞아 에너지가 쌓이는 현상이 <b>공명</b>이에요.</p>`,
       r:`그네 스스로 타며 다리를 뻗고 구부리는 것도 그네의 고유 박자에 맞춰 에너지를 넣는 거예요.`,
       scene:S=>{
         const grow=Math.min(1,.25+((S.t*.22)%1)*.75), a=Math.sin(S.t*2.6)*0.7*grow, L=155;
         const x=L*Math.sin(a), z=215-L*Math.cos(a);
         const top={id:"top",x:-75,y:-24,z:210,w:150,d:48,h:18,tone:"dark"};
         const rd=rod("rd",[0,215],[x,z],{width:5,y:-3,t:6,tone:"dark"});
         const seat={id:"st",x:x-22,y:-18,z:z-12,w:44,d:36,h:16,tone:"sun"};
         const p=part("person","ps",-145,0,{w:40,d:40,h:64,m:"acc"});
         const push=a<-.18&&Math.cos(S.t*2.6)>0;
         return {B:[top,rd,seat,p],W:push?[{p:[[-105,0,50],[-55,0,50]],tone:"acc",arrow:1,over:1}]:[],L:[above(top,"박자에 맞춰 밀기",{tone:"sun",dy:-14}),under(p,push?"지금 밀어요!":"기다리기",{tone:push?"ok":"mute"})],V:[[-170,-40,245],[140,40,-10]]};
       }},
      {n:"고유 진동수",k:"직접 해보기",h:"물체마다 저절로 흔들리는 박자가 있어요",
       b:`<p>물체를 톡 치면 크기와 뻣뻣함에 따라 정해진 빠르기로 흔들려요. 이걸 <b>고유 진동수</b>라고 해요.</p>`,
       c:S=>ctl(picks("막대 고르기","obj",OBJS.map(o=>o[0]),S.obj)+GAP+playBtn("vib","흔들어 보기",16))+`<p>${OBJS[S.obj][0]}의 고유 진동수는 <b>${OBJS[S.obj][1]} Hz</b>예요. ${S.obj===0?"짧고 단단할수록 빠르게 떨려요.":S.obj===2?"길수록 느리고 크게 흔들려요.":"길이가 다르면 제 박자도 달라져요."}</p>`,
       r:`실로폰 막대가 길수록 낮은 음(느린 진동), 짧을수록 높은 음(빠른 진동)이 나는 것도 같은 원리예요.`,
       scene:S=>{
         const pad=part("pad","bs",0,0,{w:410,d:100,h:14});
         const B=[pad], L=[];
         OBJS.forEach(([nm,f,H],i)=>{
           const bx=-140+i*140, on=i===S.obj, dx=on?Math.sin(2*Math.PI*f*S.t)*14:0;
           const b=prism("rod"+i,[[bx-14,14],[bx+14,14],[bx+14+dx,14+H],[bx-14+dx,14+H]],{axis:"y",y:-14,t:28,tone:on?"sun":"acc"});
           B.push(b);
           L.push(i===1?under(b,`${nm} (${f} Hz)`,{tone:on?"sun":"mute",dy:44}):above(b,`${nm} (${f} Hz)`,{tone:on?"sun":"mute",dy:-20}));
         });
         return {B,L,V:[[-215,-50,0],[215,50,225]]};
       }},
      {n:"공명 봉우리",k:"직접 해보기",h:"고유 진동수에 맞추면 흔들림이 몇 배로 커져요",legend:"고유 진동수 2.0 Hz, 감쇠비 0.12인 용수철의 정상 상태 계산이에요.",
       b:`<p>고유 진동수가 <b>2.0 Hz</b>인 용수철을 바깥에서 반복해 밀어요. 미는 진동수를 바꿔 흔들림 폭을 비교해 보세요.</p>`,
       c:S=>{
         const M=mag(S.df), peak=Math.abs(S.df-F0)<.1;
         return ctl(range("미는 진동수","df",S.df,.5,3.5,.25,S.df.toFixed(2)+" Hz","0.5 Hz","3.5 Hz")+GAP+playBtn("vib","밀어 보기",16))+`<p>흔들림이 기본의 <b>${M.toFixed(1)}배</b>예요. ${peak?"<b>공명!</b> 같은 힘으로 밀어도 가장 크게 흔들려요.":S.df<1.5?"너무 느려서 그냥 따라 움직이는 정도예요.":"너무 빨라서 추가 미는 박자를 못 따라가요."}</p>`;
       },
       r:`감쇠가 작을수록 공명 봉우리가 더 뾰족하고 높게 솟아요.`,
       scene:S=>{
         const M=mag(S.df), y=Math.sin(2*Math.PI*S.df*S.t)*Math.min(.38,M*.09), fPush=Math.cos(2*Math.PI*S.df*S.t);
         const c=part("motion4Coil","sp",-175,0,{ext:.5+y,eq:.5,stiff:2,mass:"2 Hz",m:M>3?"bad":"sun",push:fPush*.8});
         const B=chart(FS.map(f=>mag(f)),{x:25,sp:44,w:32,d:52,unit:40,id:"rg",tone:i=>Math.abs(FS[i]-S.df)<.15?(M>3?"bad":"sun"):"acc"});
         const near=FS.reduce((bi,f,i)=>Math.abs(f-S.df)<Math.abs(FS[bi]-S.df)?i:bi,0);
         return {B:[c,...B],L:[under(c,"고유 2.0 Hz"),above(B[near],`${S.df.toFixed(2)} Hz · ${M.toFixed(1)}배`,{tone:M>3?"bad":"sun"})],V:[[-175,0,265],[290,0,210]]};
       }},
      {n:"박자 어긋남",k:"직접 해보기",h:"박자가 맞는 물체만 골라서 크게 흔들려요",
       b:`<p>고유 진동수가 <b>1 Hz, 2 Hz, 3 Hz</b>인 용수철 셋을 한 막대에 매달았어요. 어느 박자로 흔들면 누가 반응할까요?</p>`,
       c:S=>ctl(picks("막대를 흔드는 박자","beat",["1 Hz","2 Hz","3 Hz"],S.beat)+GAP+playBtn("vib","흔들어 보기",16))+`<p><b>${S.beat+1} Hz 추</b>만 박자가 맞아 크게 흔들려요. 나머지 둘은 박자가 어긋나 힘이 서로 방해하므로 잠잠해요.</p>`,
       r:`라디오나 휴대폰이 수많은 전파 가운데 원하는 채널만 골라 받는 것도 이 공명 원리예요.`,
       scene:S=>{
         const f=S.beat+1, B=[], L=[];
         [1,2,3].forEach((f0,i)=>{
           const M=mag(f,f0,.12), hit=f===f0, y=Math.sin(2*Math.PI*f*S.t)*Math.min(.36,M*.085);
           const c=part("motion4Coil","c"+i,-185+i*185,0,{ext:.5+y,eq:.5,stiff:i+1,mass:`${f0} Hz`,m:hit?"sun":"steel",ruler:0});
           B.push(c); L.push(under(c,hit?`${f0} Hz 공명!`:`${f0} Hz 잠잠`,{tone:hit?"ok":"mute"}));
         });
         return {B,L,V:[[-250,0,260],[250,0,-10]]};
       }},
      {n:"다리와 바람",k:"직접 해보기",h:"발걸음이나 바람 박자가 맞으면 다리가 흔들려요",legend:EX,
       b:`<p>다리도 고유 진동수가 있어요. 많은 사람이 같은 박자로 걷거나 바람이 일정한 박자로 불면 다리가 크게 출렁일 수 있어요.</p>`,
       c:S=>ctl(picks("다리 위 모습","br",["제각각 걷기","발맞춰 행진"],S.br)+GAP+playBtn("vib","지나가기",16))+`<p>${S.br?"발걸음 힘이 한 박자로 모여 다리의 흔들림이 <b>위험하게 커져요</b>.":"사람마다 발걸음 박자가 달라 힘이 서로 지워지므로 다리가 안정적이에요."}</p>`,
       r:`군대가 다리를 건널 때 발맞춤을 푸는 까닭이에요. 사고를 막는 안전 설계는 <b>신뢰성과 안전(safety)</b> 앱에서 다뤄요.`,
       scene:S=>{
         const dy=S.br?Math.sin(S.t*4)*22:Math.sin(S.t*4)*2;
         const p1={id:"p1",x:-200,y:-35,z:0,w:42,d:70,h:76,tone:"dark"}, p2={id:"p2",x:158,y:-35,z:0,w:42,d:70,h:76,tone:"dark"};
         const deck=part("belt","dk",0,dy,{z:76,w:360,d:72,h:28});
         const cr=part("crowd","cr",0,dy,{z:104,w:240,d:62,h:44,n:8});
         return {B:[p1,p2,deck,cr],L:[above(cr,S.br?"공명으로 크게 흔들려요!":"힘이 흩어져 안정적이에요",{tone:S.br?"bad":"ok",dy:-18}),under(p1,"교각")],V:[[-220,-80,170],[220,80,-10]]};
       }},
      {n:"유리잔 울림",k:"개념",h:"소리도 박자가 맞으면 물체를 크게 떨리게 해요",legend:EX,
       b:`<p>얇은 유리잔을 톡 치면 고유 진동수에 맞는 맑은 음이 나요. 이 음과 똑같은 진동수의 큰 소리를 들려주면 잔이 크게 떨려요.</p><p>반대로 기타나 바이올린 울림통은 줄의 작은 떨림을 공명으로 키워 풍부한 소리를 만들어요.</p>`,
       r:`같은 공명이라도 다리에서는 막아야 할 위험이지만, 악기에서는 소리를 키우는 고마운 도구예요.`,
       scene:()=>{
         const sp=part("edge","spk",-200,0,{w:92,d:74,h:98,m:"acc"}), gl=part("bucket","gl",35,0,{w:84,d:84,h:106,n:0,max:10}), mn=part("monitor","mn",225,0,{w:126,d:58,h:108,data:seq(24,i=>.5+Math.sin(i*.9)*.4),st:"busy"});
         return {B:[sp,gl,mn],W:[{...link(sp,gl),flow:go2(1.1,"sun",3)},link(gl,mn)],L:[under(sp,"800 Hz 소리"),above(gl,"고유음 800 Hz 일치!",{tone:"sun"}),under(mn,"큰 떨림")]};
       }},
      {n:"흔들림 줄이기",k:"직접 해보기",h:"감쇠를 키우거나 흔들림을 나눠 갖는 추를 달아요",
       b:`<p>원치 않는 공명을 막으려면 <b>감쇠기</b>로 에너지를 열로 빼거나, 건물 꼭대기에 <b>동조 질량 추(TMD)</b>를 달아 흔들림을 빼앗아요.</p>`,
       c:S=>ctl(picks("방어 장치","fix",FIX.map(x=>x[0]),S.fix)+GAP+playBtn("vib","바람 불기",16))+`<p>공명 흔들림이 <b>${FIX[S.fix][1].toFixed(1)}배</b>예요. ${["감쇠가 작아 바람 박자가 맞으면 건물이 아주 크게 휘어요.","감쇠기가 진동 에너지를 열로 바꿔 흔들림이 5분의 1로 줄어요.","꼭대기의 무거운 추가 건물과 반대로 흔들며 에너지를 가져가요."][S.fix]}</p>`,
       r:`타이베이 101 같은 초고층 건물 꼭대기에는 수백 톤짜리 쇠공(제진기)이 매달려 바람 흔들림을 줄여요.`,
       scene:S=>{
         const amp=FIX[S.fix][1], sw=Math.sin(S.t*3.2)*amp*1.8;
         const tw=part("tower","tw",-115+sw,0,{w:98,d:86,h:168,st:S.fix===0?"busy":"ok",m:S.fix===0?"bad":"white"});
         const tmd=S.fix===2?[part("safe","tm",-115-sw*1.8,0,{z:170,w:48,d:48,h:42,m:"sun",icon:"gear"})]:[];
         const b=part("bar","ab",145,0,{w:76,d:64,h:Math.max(12,amp*18),m:S.fix===0?"bad":"green",grow:1});
         return {B:[tw,...tmd,b],W:[{p:[[-260,0,120],[-180,0,120]],tone:"acc",arrow:1,over:1}],L:[under(tw,S.fix===0?"바람에 크게 흔들림":"흔들림 억제!",{tone:S.fix===0?"bad":"ok"}),...(S.fix===2?[above(tmd[0],"동조 질량 추",{tone:"sun",dy:-18})]:[]),above(b,`공명 ${amp.toFixed(1)}배`,{tone:S.fix===0?"bad":"ok"})],V:[[-260,0,225],[180,0,210]]};
       }}
    ]};
})();
