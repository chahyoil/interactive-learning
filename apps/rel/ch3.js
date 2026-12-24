"use strict";
/* ═════════ 3장 에너지와 운동량: 전용 부품 ═════════ */
{
  const q=v=>v.toFixed(1);
  // 로켓·구급차·레이더 측정기: kind="ship"(기본)|"car"|"radar", burn(0~1), flip(1이면 -x 방향)
  ART.rel3Craft=(w,d,h,o)=>{
    const k=o.kind||"ship", m=mat(o,"acc"), cy=d/2, fl=o.flip?-1:1;
    if(k==="car"){
      let s=cube(w*.06,d*.12,h*.2,w*.88,d*.76,h*.64,MAT.white);
      s+=onF(w*.12,h*.36,w*.52,h*.14,d*.88,"#d94b3d")+onF(w*.7,h*.42,w*.18,h*.3,d*.88,"#7cc4ff");
      s+=onR(d*.22,h*.42,d*.56,h*.3,w*.94,"#7cc4ff")+onT(w*.14,d*.22,w*.58,d*.56,h*.84,"rgba(255,255,255,.35)");
      s+=cube(w*.38,d*.36,h*.84,w*.22,d*.28,h*.16,MAT[o.m||"bad"]);
      for(const wx of [.24,.76]){ const [a,b]=P(w*wx,d*.9,h*.22); s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(h*.19)}" style="fill:#24304a"/><circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(h*.08)}" style="fill:#b7c3d1"/>`; }
      return s;
    }
    if(k==="radar"){
      let s=cyl(w*.45,cy,0,w*.24,h*.1,MAT.steel)+cyl(w*.45,cy,h*.1,5,h*.38,MAT.steel);
      s+=cube(w*.24,d*.24,h*.48,w*.46,d*.52,h*.38,MAT.navy)+onR(d*.32,h*.55,d*.36,h*.24,w*.7,"#16203a");
      const [a,b]=P(w*.74,cy,h*.67);
      s+=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(d*.16)}" ry="${q(h*.26)}" style="fill:${MAT[o.m||"sun"][1]}"/>`;
      s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="3.5" style="fill:#fff"/>`;
      return s;
    }
    let s="";
    const burn=o.burn||0;
    if(burn>0){
      const bx=fl>0?w*.08:w*.92, tip=fl>0?w*(.08-.26*burn):w*(.92+.26*burn);
      s+=pg([[bx,d*.32,h*.54],[tip,cy,h*.42],[bx,d*.68,h*.54]],"#ff944d",NOL);
      s+=pg([[bx,d*.4,h*.5],[bx-fl*w*.15*burn,cy,h*.44],[bx,d*.6,h*.5]],"#ffe27a",NOL);
    }
    const x0=fl>0?w*.14:w*.3, bw=w*.56;
    s+=cube(fl>0?w*.12:w*.72,d*.08,h*.18,w*.16,d*.84,h*.24,MAT.navy);
    s+=cube(x0,d*.18,h*.22,bw,d*.64,h*.52,m);
    const nx=fl>0?x0+bw:x0, tip=fl>0?w*.98:w*.02;
    s+=pg([[nx,d*.18,h*.74],[tip,cy,h*.48],[nx,d*.82,h*.74]],m[0]);
    s+=pg([[nx,d*.82,h*.74],[tip,cy,h*.48],[nx,d*.82,h*.22]],m[1]);
    s+=pg([[nx,d*.18,h*.74],[tip,cy,h*.48],[nx,d*.18,h*.22]],m[2]);
    const [px,py]=P(fl>0?x0+bw*.68:x0+bw*.32,d*.82,h*.5);
    s+=`<circle cx="${q(px)}" cy="${q(py)}" r="${q(h*.14)}" style="fill:#e8f4ff"/>`;
    return s;
  };
  SIZE.rel3Craft=[104,54,52];

  // 입자 구슬·별·검출기 고리: kind="part"(기본)|"ring"|"sun", mark(글자), glow(1), col(색)
  ART.rel3Orb=(w,d,h,o)=>{
    const k=o.kind||"part", cx=w/2, cy=d/2, cz=h/2, [a,b]=P(cx,cy,cz);
    if(k==="ring"){
      const rx=w*.46*RX*.82, ry=d*.46*RY*.82, [ba,bb]=P(cx,cy,h*.45);
      let s=disc(cx,cy,2,w*.48,"rgba(20,30,50,.12)",NOL);
      s+=`<ellipse cx="${q(ba)}" cy="${q(bb+8)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:none;stroke:#35445f;stroke-width:14"/>`;
      s+=`<ellipse cx="${q(ba)}" cy="${q(bb)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:none;stroke:${o.col||"var(--acc)"};stroke-width:11"/>`;
      s+=`<ellipse class="n" cx="${q(ba)}" cy="${q(bb)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:none;stroke:rgba(255,255,255,.55);stroke-width:3;stroke-dasharray:8 10"/>`;
      for(let i=0;i<8;i++){
        const ag=i*Math.PI/4, mx=ba+Math.cos(ag)*rx, my=bb+Math.sin(ag)*ry;
        s+=`<circle cx="${q(mx)}" cy="${q(my)}" r="5" style="fill:${i%2?"var(--sun)":"#dfe6ee"}"/>`;
      }
      return s;
    }
    if(k==="sun"){
      const r=Math.min(w,h)*.34, col=o.col||"#f5a623";
      let s=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r*1.42)}" style="fill:${col};opacity:.22"/>`;
      for(let i=0;i<8;i++){
        const ag=i*Math.PI/4;
        s+=`<line class="i" x1="${q(a+Math.cos(ag)*r*1.08)}" y1="${q(b+Math.sin(ag)*r*1.08)}" x2="${q(a+Math.cos(ag)*r*1.45)}" y2="${q(b+Math.sin(ag)*r*1.45)}" style="stroke:${col};stroke-width:3"/>`;
      }
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${col}"/>`;
      s+=`<circle class="n" cx="${q(a-r*.28)}" cy="${q(b-r*.28)}" r="${q(r*.34)}" style="fill:#fff;opacity:.45"/>`;
      return s;
    }
    const m=mat(o,"acc"), r=Math.min(w,h)*.38, col=o.col||m[1];
    let s=disc(cx,cy,2,r*.78,"rgba(20,30,50,.16)",NOL);
    if(o.glow) s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r*1.32)}" style="fill:${col};opacity:.22"/>`;
    s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${col}"/>`;
    s+=`<circle class="n" cx="${q(a-r*.26)}" cy="${q(b-r*.28)}" r="${q(r*.28)}" style="fill:#fff;opacity:.42"/>`;
    if(o.mark) s+=word(o.mark,"S",cx,cy,cz,o.fs||Math.max(13,r*.8),m===MAT.sun||m===MAT.white?"#23211d":"#fff");
    return s;
  };
  SIZE.rel3Orb=[76,76,76];

  // 파동 묶음·동심원 파면: kind="wave"(기본)|"ripples", waves(개수), col(색), dir(1|-1), shift(-0.6~0.6)
  ART.rel3Wave=(w,d,h,o)=>{
    const k=o.kind||"wave", col=o.col||"var(--sun-d)", cy=d/2, cz=h/2;
    if(k==="ripples"){
      const n=o.waves||5, sh=o.shift||0, rMax=Math.min(w,d)*.48;
      let s="";
      for(let i=n;i>=1;i--){
        const f=i/n, rx=rMax*f*RX*.76, ry=rMax*f*RY*.76;
        const [a,b]=P(w/2-sh*w*.34*f,cy,cz*.4);
        s+=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:none;stroke:${col};stroke-width:${i===1?2.8:2};opacity:${(.32+.68*(1-f*.65)).toFixed(2)}"/>`;
      }
      return s;
    }
    const cnt=Math.max(1.5,o.waves||4), amp=(o.amp||.36)*h, N=44, ptsArr=[];
    for(let i=0;i<=N;i++){
      const t=i/N, env=Math.sin(Math.PI*t)*.35+.65;
      ptsArr.push([w*.06+w*.88*t,cy,cz+Math.sin(t*cnt*2*Math.PI)*amp*env]);
    }
    let s=line(ptsArr,col,3.2);
    if(o.dir){
      const ex=o.dir>0?w*.95:w*.05, dx=o.dir>0?-10:10;
      s+=line([[ex+dx,cy,cz+8],[ex,cy,cz],[ex+dx,cy,cz-8]],col,3);
    }
    return s;
  };
  SIZE.rel3Wave=[150,44,52];
}

/* ═════════ 1. 빨라질수록 밀기 어려워요 (RMOM) ═════════ */
const RMOM=(()=>{
  const gam=v=>1/Math.sqrt(1-v*v);
  const f2=(v,n=2)=>Number(v.toFixed(n)).toString();
  const vOfU=u=>u/Math.sqrt(1+u*u);
  const SPEEDS=[.1,.6,.8,.9,.99], INERT=[0,.6,.8,.95];
  // 직각삼각형 좌표 helper (화면 가로로 펴지는 x=-y 축)
  const gPt=(u,v)=>[-140+u*280,140-u*280,18+v*175];

  return {
    id:"relmomentum",title:"빨라질수록 밀기 어려워요",sub:"빛의 속도에 다가갈수록 운동량이 왜 급격히 커지는지 계산해 봐요.",
    legend:SIM,key:"상대론적 운동량 감마 관성 가속기 에너지 운동량 관계 E²=(pc)²+(mc²)²",
    init:()=>({step:0,push:3,imp:1.0,si:1,ii:2,pc:0.75}),
    enter:S=>{ if(S.step===1) S.push=3; },
    goals:[["상대론적 운동량 p = γmv",0],["같은 힘으로 밀 때의 속도 변화",1],["뉴턴 식과의 차이",3],["변하지 않는 질량과 커지는 관성",4],["에너지와 운동량의 관계식",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["속도","0.8c",0],["γ","1.67",0],["운동량","뉴턴의 1.67배",1]];
      if(s===1){ const u=S.push*.4, v=vOfU(u); return [["민 시간",S.push+"초",0],["운동량",f2(u)+" mc",0],["속도",f2(v,3)+"c",1]]; }
      if(s===2){ const v=vOfU(S.imp); return [["운동량 p",f2(S.imp)+" mc",0],["뉴턴 예측",f2(S.imp)+"c",0],["실제 속도",f2(v,3)+"c",1]]; }
      if(s===3){ const v=SPEEDS[S.si], g=gam(v); return [["속도",v+"c",0],["뉴턴 mv",f2(v)+" mc",0],["상대론 γmv",f2(g*v)+" mc",1]]; }
      if(s===4){ const v=INERT[S.ii], g=gam(v); return [["정지질량 m","1 kg (그대로)",0],["γ",f2(g),1]]; }
      if(s===5) return [["입자 속도","0.9999c 이상",0],["운동량","수천 배 이상",1]];
      const E=Math.hypot(1,S.pc), v=S.pc/E;
      return [["정지에너지","1 mc²",0],["pc",f2(S.pc)+" mc²",0],["전체 에너지 E",f2(E)+" mc²",1]];
    },
    steps:[
      {n:"운동량",k:"개념",h:"움직임을 멈추기 어려운 정도예요",
       b:`<p>무겁거나 빠른 물체일수록 멈추기 어려워요. 일상에서는 질량과 속도를 곱한 <b>운동량 p = mv</b>로 이 정도를 재요.</p><p>빛의 속도에 가까워지면 시간과 공간이 달라져 <b>p = γmv</b>로 커져요.</p>`,
       r:`시속 100 km처럼 느린 속도에서는 γ가 1과 거의 같아서 뉴턴 식 p = mv가 그대로 통해요.`,
       scene:()=>{
         const sh=part("rel3Craft","sh",-180,0,{burn:.7,m:"acc"});
         const b1=part("bar","bn",60,0,{w:64,d:58,h:80,m:"steel",grow:1});
         const b2=part("bar","br",210,0,{w:64,d:58,h:133,m:"sun",grow:1});
         return {B:[sh,b1,b2],L:[under(sh,"0.8c 우주선"),under(b1,"뉴턴 mv",{tone:"mute"}),above(b2,"실제 γmv (1.67배)",{tone:"sun"})],W:[{...link(sh,b1),flow:go2(1.4)}],V:[[210,0,170]]};
       }},
      {n:"같은 힘",k:"직접 해보기",h:"같은 힘으로 계속 밀어 보세요",
       b:`<p>일정한 힘으로 우주선을 밀면 <b>운동량 p</b>는 매초 똑같이 늘어요. 하지만 속도는 어떻게 바뀔까요?</p>`,
       c:S=>{
         const u=S.push*.4, v=vOfU(u), prev=S.push?vOfU((S.push-1)*.4):0;
         return ctl(range("밀어 준 시간","push",S.push,0,10,1,S.push+"초","0초","10초"))+`<p>${S.push===0?"아직 멈춰 있어요. 막대를 오른쪽으로 끌어 밀어 보세요.":`마지막 1초 동안 속도가 <b>+${f2(v-prev,3)}c</b> 늘었어요. ${S.push>=6?"운동량은 꾸준히 느는데 속도 증가는 눈에 띄게 줄어요.":"처음에는 속도가 쑥쑥 올라요."}`}</p>`;
       },
       r:`힘은 속도가 아니라 운동량이 시간당 변하는 비율(F = Δp/Δt)이에요. 이 규칙은 상대성 이론에서도 같아요.`,
       scene:S=>{
         const u=S.push*.4, v=vOfU(u);
         const pad=part("pad","tr",-145,0,{w:230,d:90,h:8});
         const sh=part("rel3Craft","sh",-210+v*140,0,{z:8,burn:S.push?Math.min(1,.3+S.push*.07):0,m:"acc"});
         const bp=part("bar","bp",100,0,{w:58,d:54,h:Math.max(6,u*42),m:"sun",grow:1});
         const bv=part("bar","bv",255,0,{w:58,d:54,h:Math.max(6,v*160),m:"acc",grow:1});
         return {B:[pad,sh,bp,bv],W:[{p:[[215,0,166],[295,0,166]],tone:"bad"}],L:[under(pad,"우주선 이동"),under(bp,`운동량 ${f2(u)}mc`,{tone:"sun"}),under(bv,`속도 ${f2(v,3)}c`),{id:"lim",x:255,y:0,z:168,dy:-24,text:"한계 1c",tone:"bad"}],V:[[255,0,195]]};
       }},
      {n:"속도 곡선",k:"직접 해보기",h:"속도 그래프가 c 앞에서 휘어요",
       b:`<p>가로는 운동량(p/mc), 세로는 속도(v/c)예요. 뉴턴 식은 직선이라 c를 뚫지만, 실제 곡선은 c 아래로 휘어요.</p>`,
       c:S=>{
         const v=vOfU(S.imp);
         return ctl(range("운동량 p","imp",S.imp,0.2,4.0,0.2,f2(S.imp)+" mc","0.2 mc","4.0 mc"))+`<p>뉴턴 식은 <b>${f2(S.imp)}c</b>라 예측하지만 실제 속도는 <b>${f2(v,3)}c</b>예요. ${S.imp>=1?"이미 뉴턴 식은 광속을 넘어 버렸어요.":"아직 느려서 두 선이 거의 붙어 있어요."}</p>`;
       },
       r:`운동량이 p = mc일 때 뉴턴 식은 v = c가 되지만, 실제로는 1/√2 ≈ 0.707c예요.`,
       scene:S=>{
         const u=S.imp, v=vOfU(u), ax=gPt(0,0), ex=gPt(1,0), et=gPt(0,1.25), cL=gPt(0,1), cR=gPt(1,1);
         const relPts=seq(41,i=>gPt(i/40,vOfU(i/10)));
         const newtPts=[gPt(0,0),gPt(0.3125,1.25)];
         const dot=gPt(u/4,v);
         const orb=part("rel3Orb","pt",dot[0],dot[1],{z:dot[2]-16,w:32,d:32,h:32,m:"sun",glow:1});
         return {B:[orb],W:[
           {p:[et,ax,ex],tone:"solid",arrow:1},
           {p:[cL,cR],tone:"bad"},
           {p:newtPts,tone:"mute"},
           {p:relPts,tone:"acc"}
         ],L:[
           {id:"ly",x:et[0],y:et[1],z:et[2],dy:-20,text:"속도 v/c",tone:"mute"},
           {id:"lc",x:cL[0],y:cL[1],z:cL[2],dy:20,text:"광속 c",tone:"bad"},
           {id:"lx",x:ex[0],y:ex[1],z:ex[2],dy:26,text:"운동량 4mc",tone:"mute"},
           under(orb,`실제 ${f2(v,3)}c`,{tone:"sun",dy:26})
         ],V:[et,ex,cR]};
       }},
      {n:"뉴턴 비교",k:"직접 해보기",h:"0.6c와 0.8c에서 얼마나 다를까요?",
       b:`<p>질량 1 kg 물체의 운동량을 뉴턴 식(mv)과 상대론 식(γmv)으로 나란히 계산해 봐요.</p>`,
       c:S=>{
         const v=SPEEDS[S.si], g=gam(v);
         return ctl(picks("속도 고르기","si",SPEEDS.map(x=>x+"c"),S.si))+`<p>γ ≈ <b>${f2(g)}</b>예요. 상대론 운동량(${f2(g*v)} mc)이 뉴턴(${f2(v)} mc)보다 <b>${f2(g)}배</b> 커요.${v<=.1?" 0.1c에서도 차이는 0.5%뿐이에요.":v>=.99?" 0.99c에서는 7배 넘게 벌어져요.":""}</p>`;
       },
       r:`0.6c에서 γ = 1.25, 0.8c에서 γ ≈ 1.67이에요. 속도가 c에 가까워질수록 격차가 급격히 커져요.`,
       scene:S=>{
         const v=SPEEDS[S.si], g=gam(v), pN=v, pR=g*v, sc=26;
         const sh=part("rel3Craft","sh",-200,0,{burn:v,m:"acc"});
         const b1=part("bar","bn",30,0,{w:72,d:64,h:Math.max(8,pN*sc),m:"steel",grow:1});
         const b2=part("bar","br",190,0,{w:72,d:64,h:Math.max(8,Math.min(200,pR*sc)),m:v>=.9?"bad":"sun",grow:1});
         return {B:[sh,b1,b2],L:[under(sh,v+"c"),above(b1,`뉴턴 ${f2(pN)}mc`,{tone:"mute"}),above(b2,`실제 ${f2(pR)}mc`,{tone:v>=.9?"bad":"sun"})],V:[[190,0,210]]};
       }},
      {n:"관성",k:"직접 해보기",h:"질량이 무거워지는 게 아니에요",
       b:`<p>빨라져도 <b>질량 m은 그대로</b>예요. 속도를 바꾸기 어려운 성질(<b>관성</b>)이 커지는 거예요.</p>`,
       c:S=>{
         const v=INERT[S.ii], g=gam(v);
         return ctl(picks("속도","ii",["정지","0.6c","0.8c","0.95c"],S.ii))+`<p>정지질량은 늘 <b>1 kg</b>이고, γ가 <b>${f2(g)}배</b>로 커져 같은 힘에도 덜 빨라져요.</p>`;
       },
       r:`오늘날 물리학에서는 질량 m을 기준틀마다 변하지 않는 고유한 값으로 둬요.`,
       scene:S=>{
         const v=INERT[S.ii], g=gam(v);
         const pad=part("pad","pm",-140,0,{w:140,d:120,h:10});
         const orb=part("rel3Orb","mass",-140,0,{z:10,m:"acc",mark:"1 kg",fs:15});
         const br=part("bar","in",140,0,{w:74,d:66,h:Math.max(18,g*52),m:v>=.9?"bad":"sun",grow:1});
         return {B:[pad,orb,br],L:[under(pad,"질량은 그대로"),above(orb,"1 kg",{tone:"ok"}),above(br,`γ = ${f2(g)}배`,{tone:"sun"}),under(br,"밀기 어려운 정도")],V:[[140,0,190]]};
       }},
      {n:"가속기",k:"개념",h:"입자가속기가 거대한 까닭이에요",
       b:`<p>가속기 속 양성자는 이미 0.9999c 넘게 달려요. 에너지를 더 넣어도 속도는 거의 안 늘고 <b>운동량만 수천 배</b>로 커져요.</p><p>운동량이 큰 입자를 둥글게 휘게 하려면 아주 강한 자석과 거대한 고리가 필요해요.</p>`,
       r:`입자가속기의 구조와 충돌 실험은 particle 앱에서 더 자세히 다뤄요.`,
       scene:()=>{
         const pwr=part("server","pw",-250,0,{w:80,d:68,h:96,m:"navy",st:"busy"});
         const ring=part("rel3Orb","rg",40,0,{w:200,d:200,h:90,kind:"ring",col:"var(--acc)"});
         const pt=part("rel3Orb","pt",115,-40,{z:26,w:34,d:34,h:34,m:"sun",glow:1,mark:"p⁺",fs:12});
         return {B:[pwr,ring,pt],W:[{...link(pwr,ring),flow:go2(1.1,"sun",3)}],L:[under(pwr,"전력 공급"),under(ring,"원형 가속기"),above(pt,"0.9999c 입자",{tone:"sun"})]};
       }},
      {n:"에너지 식",k:"직접 해보기",h:"에너지와 운동량은 직각삼각형이에요",
       b:`<p>전체 에너지 E, 운동량 p, 질량 m은 피타고라스 정리처럼 <b>E² = (pc)² + (mc²)²</b>로 이어져요.</p>`,
       c:S=>{
         const E=Math.hypot(1,S.pc), v=S.pc/E;
         return ctl(range("운동량 항 pc","pc",S.pc,0,3,0.25,f2(S.pc)+" mc²","0 (정지)","3 mc²"))+`<p>E = √(1² + ${f2(S.pc)}²) = <b>${f2(E)} mc²</b>예요.${S.pc===0?" 멈춰 있으면 E = mc²이 돼요.":S.pc===0.75?" 3:4:5 삼각형! 속도가 딱 0.6c일 때예요.":` 이때 속도는 약 <b>${f2(v,2)}c</b>예요.`}</p>`;
       },
       r:`p = 0이면 정지에너지 E = mc²이 되고, 질량이 없는 빛(m = 0)은 E = pc가 돼요.`,
       scene:S=>{
         const E=Math.hypot(1,S.pc), sc=55;
         const A=[-110,110,16], B=[-110+sc,110-sc,16], D=[-110+sc,110-sc,16+S.pc*sc];
         const bm=part("bar","bm",-210,-10,{w:44,d:44,h:sc,m:"acc",grow:1});
         const bp=part("bar","bp",120,0,{w:44,d:44,h:Math.max(4,S.pc*sc),m:"sun",grow:1});
         const be=part("bar","be",260,0,{w:44,d:44,h:E*sc,m:"bad",grow:1});
         return {B:[bm,bp,be],W:[
           {p:[A,B],tone:"acc"},
           ...(S.pc>0?[{p:[B,D],tone:"sun"},{p:[A,D],tone:"bad"}]:[])
         ],L:[
           under(bm,"mc² = 1"),
           under(bp,`pc = ${f2(S.pc)}`,{tone:"sun"}),
           above(be,`E = ${f2(E)}`,{tone:"bad"})
         ],V:[D,[260,0,210]]};
       }}
    ]
  };
})();

/* ═════════ 2. 기존 레슨 KEEP["energy"] 확장 (5단계 → 8단계) ═════════ */
{
  const C0=299792458, C2=C0*C0, SUN_W=3.828e26;
  const f2=(v,n=2)=>Number(v.toFixed(n)).toString();
  const DURS=[["1초",1],["1분",60],["1시간",3600],["1일",86400]];
  const sunTon=s=>SUN_W*s/C2/1000; // 톤
  const HEAT=[
    ["물 1 L 끓이기",3.35e5,"질량이 1조분의 3.7 kg만 늘어 저울에는 안 잡혀요."],
    ["휴대폰 완충",5.4e4,"15 Wh를 채워도 질량 증가는 10조분의 6 kg뿐이에요."],
    ["수소 1 g 핵융합",6.3e11,"에너지가 수백만 배 커서 줄어든 7 mg을 잴 수 있어요."]
  ];
  const massBar=(x,y,h,id,m="sun")=>({id,x:x-36,y:y-36,z:0,w:72,d:72,h:Math.max(8,h),tone:m});

  more(KEEP["energy"],{
    init:{di:0,hi:0,eg:1.0},
    goals:[["햇빛이 줄이는 태양의 질량",0],["일상 열과 핵반응의 질량 차이",1],["1 g을 생활 전기로 바꾸면",2]],
    steps:[
      {n:"태양 질량",k:"직접 해보기",h:"햇빛이 태양의 질량을 줄여요",legend:SIM,
       b:`<p>태양은 초당 약 <b>3.8×10²⁶ J</b>의 빛을 내뿜어요. E = mc²에 따라 그만큼 질량이 줄어들어요.</p>`,
       c:S=>{
         const [lb,sec]=DURS[S.di], ton=sunTon(sec);
         return ctl(picks("지나간 시간","di",DURS.map(d=>d[0]),S.di))+`<p>${lb} 동안 잃는 질량은 약 <b>${big(ton)} 톤</b>이에요.${S.di===0?" 대형 화물선 수십 척 무게예요.":" 그래도 태양 전체에 비하면 티끌이에요."}</p>`;
       },
       r:`태양 질량은 약 2×10³⁰ kg이라 100억 년이 지나도 0.1%가 채 안 줄어요.`,
       hud:S=>{ const [lb,sec]=DURS[S.di]; return [["시간",lb,0],["줄어든 질량","약 "+big(sunTon(sec))+" 톤",1]]; },
       scene:S=>{
         const sun=part("rel3Orb","sun",-180,0,{w:116,d:116,h:116,kind:"sun",col:"#f5a623"});
         const earth=part("globe","ear",210,0,{w:84,d:84,h:110});
         const rings=seq(2+S.di*2,i=>({...massBar(15,0,12,"dr"+i,"sun thin"),z:i*16}));
         return {B:[sun,...rings,earth],W:[{...link(sun,earth),flow:go2(1.4,"sun",3)}],L:[under(sun,"태양"),above(rings.at(-1),`약 ${big(sunTon(DURS[S.di][1]))} 톤`,{tone:"sun"}),under(earth,"지구")],V:[[15,0,165]]};
       }},
      {n:"숨은 질량",k:"직접 해보기",h:"뜨거워져도 질량이 미세하게 늘어요",legend:"막대 높이는 10배마다 한 칸씩 커지는 눈금이에요.",
       b:`<p>에너지가 늘면 질량도 <b>Δm = ΔE / c²</b>만큼 변해요. c²이 약 9×10¹⁶이라 일상에서는 너무 작아 안 보일 뿐이에요.</p>`,
       c:S=>{
         const [nm,ej,desc]=HEAT[S.hi], dm=ej/C2;
         const txt=dm>=1e-6?`${f2(dm*1e6,1)} mg`:`${(dm*1e12).toFixed(2)}조분의 1 kg`;
         return ctl(picks("어떤 변화인가요?","hi",HEAT.map(h=>h[0]),S.hi))+`<p>질량 변화: <b>${dm>=1e-6?f2(dm*1e6,1)+" mg":(dm*1e12).toFixed(1)+"×10⁻¹² kg"}</b>. ${desc}</p>`;
       },
       r:`핵반응에서 나타나는 질량 결손과 결합 에너지는 particle 앱에서 더 자세히 다뤄요.`,
       hud:S=>{ const dm=HEAT[S.hi][1]/C2; return [["에너지",HEAT[S.hi][0],0],["질량 변화",dm>=1e-6?f2(dm*1e6,1)+" mg":(dm*1e12).toFixed(1)+" pg",1]]; },
       scene:S=>{
         const dm=HEAT[S.hi][1]/C2, lvl=Math.max(10,(Math.log10(dm)+13)*22);
         const pad=part("pad","sc",-150,0,{w:130,d:110,h:14,m:"navy"});
         const ob=part("rel3Orb","ob",-150,0,{z:14,w:68,d:68,h:68,m:S.hi===2?"sun":"acc",glow:S.hi===2?1:0,mark:S.hi===2?"Δm":"열",fs:16});
         const br=part("bar","dm",140,0,{w:76,d:68,h:lvl,m:S.hi===2?"sun":"steel",grow:1});
         return {B:[pad,ob,br],L:[under(pad,HEAT[S.hi][0]),above(br,S.hi===2?"7 mg (측정 가능)":"너무 작아 안 보임",{tone:S.hi===2?"sun":"mute"}),under(br,"질량 변화 Δm")],V:[[140,0,185]]};
       }},
      {n:"일상 에너지",k:"직접 해보기",h:"1 g은 우리가 쓰는 전기 얼마일까요?",legend:"한 가구가 한 해에 3,600 kWh를 쓴다고 어림했어요.",
       b:`<p>저울 위 1 g의 정지에너지는 <b>9×10¹³ J</b>(약 90조 J)이에요. 가정용 전기(1 kWh = 360만 J)와 견줘 보세요.</p>`,
       c:S=>{
         const ej=S.eg*1e-3*C2, kwh=ej/3.6e6, homes=Math.round(kwh/3600);
         return ctl(range("질량","eg",S.eg,0.1,2.0,0.1,f2(S.eg,1)+" g","0.1 g","2.0 g"))+`<p>정지에너지 약 <b>${f2(ej/1e12,1)}조 J</b>는 약 <b>${big(kwh)} kWh</b>예요. 약 <b>${num(homes)}가구</b>가 1년 동안 쓰는 전기량에 해당해요.</p>`;
       },
       r:`실제 발전에서는 물질을 통째로 에너지로 바꾸지 못해요. 연료의 질량 중 아주 작은 일부만 에너지로 나와요.`,
       hud:S=>{ const kwh=S.eg*1e-3*C2/3.6e6; return [["질량",f2(S.eg,1)+" g",0],["전기 환산","약 "+big(kwh)+" kWh",1]]; },
       scene:S=>{
         const n=Math.max(1,Math.min(6,Math.ceil(S.eg*3)));
         const pad=part("pad","wt",-210,0,{w:112,d:104,h:14,m:"navy"});
         const wt={id:"cylw",x:-210-18-S.eg*6,y:-18-S.eg*6,z:14,w:36+S.eg*12,d:36+S.eg*12,h:28+S.eg*14,tone:"acc",...CYL};
         const ts=seq(n,i=>part("tower","tw"+i,40+(i%3)*100,-60+Math.floor(i/3)*120,{w:72,d:64,h:90,m:"white",delay:i*40}));
         return {B:[pad,wt,...ts],W:[{p:[[-145,0,6],[-10,0,6]],tone:"road",flow:go2(1.2,"sun",3)}],L:[under(pad,f2(S.eg,1)+" g 정지에너지"),{id:"hl",x:140,y:-60,z:90,dy:-30,text:`약 ${num(Math.round(S.eg*1e-3*C2/3.6e6/3600))}가구 1년 전기`,tone:"sun"}],V:[[250,80,140]]};
       }}
    ]
  });
}

/* ═════════ 3. 에너지가 입자로 (PAIR) ═════════ */
const PAIR=(()=>{
  const ME=0.511, THR=1.022, C0=299792458, EV_J=1.602176634e-13; // 1 MeV in J
  const f3=(v,n=3)=>Number(v.toFixed(n)).toString();
  const PHOTS=[
    ["초록빛",2.2e-6,"#4caf50",3,"가시광선 광자 하나의 운동량은 아주 작아요."],
    ["X선",0.05,"#3b82f6",5,"진동수가 높아져 운동량이 가시광선의 수만 배예요."],
    ["감마선 (0.511 MeV)",0.511,"#8b5cf6",8,"전자 정지에너지와 같은 빛이에요. 쌍소멸에서 나와요."],
    ["고에너지 감마선",2.0,"#ef4444",10,"전자 한 쌍을 만들고도 남을 만큼 큰 운동량을 가져요."]
  ];

  return {
    id:"pair",title:"에너지가 입자로",sub:"빛이 전자 한 쌍으로 바뀌고, 다시 만나 빛으로 돌아가는 과정을 살펴봐요.",
    legend:SIM,key:"쌍생성 쌍소멸 양전자 0.511 MeV 1.022 MeV 광자 운동량 PET",
    init:()=>({step:0,eg:1.2,ke:1.622,ann:0,pi:2,two:0.6}),
    enter:S=>{ if(S.step===3) S.ann=0; },
    goals:[["빛에서 입자 한 쌍이 생기는 쌍생성",0],["전자 한 쌍의 문턱 에너지 1.022 MeV",1],["만나면 빛 둘로 돌아가는 쌍소멸",3],["질량 없는 빛의 운동량 p = E/c",4],["병원 PET의 원리",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["전자 정지에너지","0.511 MeV",0],["생기는 입자","전자 + 양전자",1]];
      if(s===1) return [["빛 에너지",f3(S.eg)+" MeV",0],["문턱 에너지","1.022 MeV",0],["쌍생성",S.eg>=THR?"일어나요":"못 일어나요",1]];
      if(s===2){ const rem=Math.max(0,S.ke-THR); return [["남는 에너지",f3(rem)+" MeV",0],["입자 하나 운동에너지",f3(rem/2)+" MeV",1]]; }
      if(s===3) return [["상태",["다가오는 중","만남","빛 두 줄기 방출"][S.ann],1],["각 빛 에너지","0.511 MeV",0]];
      if(s===4){ const [nm,mev]=PHOTS[S.pi]; return [["빛 종류",nm,0],["운동량 p = E/c",mev<1e-3?`${(mev*1e6).toFixed(1)} eV/c`:`${f3(mev)} MeV/c`,1]]; }
      if(s===5) return [["광자 하나",f3(S.two)+" MeV",0],["합계",f3(S.two*2)+" MeV",0],["쌍생성",S.two>=ME?"일어나요":"에너지 부족",1]];
      return [["방출 빛","0.511 MeV × 2",0],["방향","정반대 (180°)",1]];
    },
    steps:[
      {n:"쌍생성",k:"개념",h:"에너지가 물질 한 쌍으로 바뀌어요",
       b:`<p>질량이 에너지로 바뀌듯, 반대로 아주 강한 빛(감마선)에서 물질이 태어나기도 해요. 이걸 <b>쌍생성</b>이라고 해요.</p><p>전하의 합이 0을 지켜야 해서, <b>전자(e⁻)</b>와 <b>양전자(e⁺)</b>가 꼭 한 쌍으로 생겨요.</p>`,
       r:`양전자는 전자와 질량이 같고 전하만 반대(+)인 반입자예요. 원자핵이 곁에서 운동량을 나눠 가져야 일어나요.`,
       scene:()=>{
         const wv=part("rel3Wave","gm",-220,0,{col:"#8b5cf6",waves:7,dir:1});
         const nuc=part("rel3Orb","nu",-20,0,{w:54,d:54,h:54,m:"steel",mark:"핵",fs:14});
         const em=part("rel3Orb","em",180,-95,{w:64,d:64,h:64,m:"acc",glow:1,mark:"e⁻",fs:16});
         const ep=part("rel3Orb","ep",180,95,{w:64,d:64,h:64,m:"bad",glow:1,mark:"e⁺",fs:16});
         return {B:[wv,nuc,em,ep],W:[{...link(nuc,em),tone:"acc",arrow:1},{...link(nuc,ep),tone:"bad",arrow:1}],L:[under(wv,"감마선 빛"),under(nuc,"원자핵"),above(em,"전자 (e⁻)"),under(ep,"양전자 (e⁺)",{tone:"bad"})]};
       }},
      {n:"문턱 에너지",k:"직접 해보기",h:"최소 1.022 MeV가 필요해요",
       b:`<p>전자 하나의 정지에너지는 정확히 <b>0.511 MeV</b>예요. 전자와 양전자 둘을 만들려면 적어도 <b>1.022 MeV</b>가 있어야 해요.</p>`,
       c:S=>ctl(range("빛의 에너지","eg",S.eg,0.4,2.0,0.05,f3(S.eg,2)+" MeV","0.4 MeV","2.0 MeV"))+`<p>${S.eg>=THR?`1.022 MeV를 넘어 <b>전자 한 쌍이 생겼어요!</b> 남는 ${f3(S.eg-THR,2)} MeV는 움직임이 돼요.`:`문턱(1.022 MeV)보다 <b>${f3(THR-S.eg,2)} MeV 모자라요.</b> 빛이 그냥 지나가요.`}</p>`,
       r:`1 MeV는 전자 하나를 100만 볼트 전압으로 밀었을 때 얻는 에너지예요. 눈에 보이는 초록빛은 약 0.0000022 MeV뿐이에요.`,
       scene:S=>{
         const ok=S.eg>=THR;
         const wv=part("rel3Wave","gm",-220,0,{col:ok?"#8b5cf6":"#f59e0b",waves:Math.round(3+S.eg*4),dir:1});
         const bar=part("bar","eb",-40,0,{w:54,d:54,h:S.eg*85,m:ok?"sun":"steel",grow:1});
         const B=[wv,bar], L=[under(wv,f3(S.eg,2)+" MeV"),above(bar,ok?"문턱 넘음!":"1.022 미만",{tone:ok?"ok":"mute"})];
         const W=[{p:[[-74,0,1.022*85],[-6,0,1.022*85]],tone:"bad"}];
         if(ok){
           const em=part("rel3Orb","em",180,-90,{w:62,d:62,h:62,m:"acc",glow:1,mark:"e⁻",fs:15});
           const ep=part("rel3Orb","ep",180,90,{w:62,d:62,h:62,m:"bad",glow:1,mark:"e⁺",fs:15});
           B.push(em,ep); W.push({...link(bar,em),tone:"acc",arrow:1},{...link(bar,ep),tone:"bad",arrow:1});
           L.push(above(em,"0.511 MeV"),under(ep,"0.511 MeV"));
         }else{
           const pass=part("rel3Wave","ps",170,0,{col:"#f59e0b",waves:Math.round(3+S.eg*4),dir:1});
           B.push(pass); L.push(under(pass,"그냥 통과"));
         }
         return {B,W,L,V:[[180,0,185]]};
       }},
      {n:"남는 에너지",k:"직접 해보기",h:"남는 에너지는 속도가 돼요",
       b:`<p>빛 에너지가 1.022 MeV보다 크면 남는 에너지 <b>(E − 1.022) MeV</b>는 전자와 양전자의 운동에너지로 쓰여요.</p>`,
       c:S=>{
         const rem=S.ke-THR, each=rem/2, gam=1+each/ME, v=Math.sqrt(1-1/(gam*gam));
         return ctl(range("빛 에너지 E","ke",S.ke,1.022,3.022,0.2,f3(S.ke)+" MeV","1.022 MeV","3.022 MeV"))+`<p>${rem<0.01?"딱 문턱 에너지라 두 입자가 거의 멈춘 채 태어나요.":`입자 하나당 <b>${f3(each)} MeV</b>씩 나눠 가져 약 <b>${f3(v,2)}c</b>로 튕겨 나가요.`}</p>`;
       },
       r:`두 입자가 똑같이 에너지를 나눈다고 본 계산이에요. 실제로는 한쪽이 조금 더 가져갈 수도 있어요.`,
       scene:S=>{
         const rem=S.ke-THR, each=rem/2, gam=1+each/ME, v=Math.sqrt(1-1/(gam*gam)), dx=40+v*170;
         const bR=part("bar","br",-210,0,{w:54,d:54,h:90,m:"acc"});
         const bK=part("bar","bk",-210,0,{z:90,w:54,d:54,h:Math.max(2,rem*48),m:"sun"});
         const em=part("rel3Orb","em",-20+dx,-90,{w:60,d:60,h:60,m:"acc",glow:1,mark:"e⁻",fs:15});
         const ep=part("rel3Orb","ep",-20+dx,90,{w:60,d:60,h:60,m:"bad",glow:1,mark:"e⁺",fs:15});
         return {B:[bR,bK,em,ep],W:[{p:[[-15,0,30],[-20+dx-32,-90,30]],tone:"acc",arrow:1},{p:[[-15,0,30],[-20+dx-32,90,30]],tone:"bad",arrow:1}],
           L:[under(bR,"질량 1.022"),above(bK,rem<.01?"운동 0":`운동 +${f3(rem,1)}`,{tone:"sun"}),above(em,`${f3(v,2)}c`),under(ep,`${f3(v,2)}c`)],V:[[220,0,195]]};
       }},
      {n:"쌍소멸",k:"직접 해보기",h:"만나면 빛 두 줄기로 돌아가요",
       b:`<p>전자와 양전자가 만나면 질량이 빛으로 바뀌어요. 이걸 <b>쌍소멸</b>이라고 해요. 왜 빛이 꼭 <b>두 줄기</b>로 나올까요?</p>`,
       c:S=>ctl(picks("장면 보기","ann",["1. 다가옴","2. 만남","3. 빛 방출"],S.ann))+`<p>${["전자(e⁻)와 양전자(e⁺)가 천천히 마주 보고 다가와요.","만나는 순간 두 입자의 정지에너지 1.022 MeV가 빛으로 바뀌어요.","멈춰 있던 쌍의 총 운동량이 0이라, <b>0.511 MeV 빛 두 개가 정반대로</b> 날아가야 운동량이 0을 지켜요."][S.ann]}</p>`,
       r:`만약 빛이 한 줄기만 나오면 그 방향으로 운동량이 새로 생겨 버려, 운동량 보존 법칙에 어긋나요.`,
       scene:S=>{
         if(S.ann<2){
           const sp=S.ann===0?170:32;
           const em=part("rel3Orb","em",-sp,0,{w:68,d:68,h:68,m:"acc",glow:1,mark:"e⁻",fs:16});
           const ep=part("rel3Orb","ep",sp,0,{w:68,d:68,h:68,m:"bad",glow:1,mark:"e⁺",fs:16});
           return {B:[em,ep],W:S.ann===0?[{p:[[-120,0,34],[-40,0,34]],tone:"acc",arrow:1},{p:[[120,0,34],[40,0,34]],tone:"bad",arrow:1}]:[],
             L:[above(em,"전자 e⁻"),under(ep,"양전자 e⁺",{tone:"bad"})],V:[[-220,0,110],[220,0,110]]};
         }
         const fl=part("rel3Orb","fl",0,0,{w:44,d:44,h:44,kind:"sun",col:"#f5a623"});
         const w1=part("rel3Wave","w1",-175,0,{col:"#8b5cf6",waves:7,dir:-1});
         const w2=part("rel3Wave","w2",175,0,{col:"#8b5cf6",waves:7,dir:1});
         return {B:[fl,w1,w2],L:[above(w1,"0.511 MeV ←",{tone:"sun"}),under(w2,"→ 0.511 MeV",{tone:"sun"})],V:[[-240,0,110],[240,0,110]]};
       }},
      {n:"빛의 운동량",k:"직접 해보기",h:"질량이 없어도 운동량이 있어요",
       b:`<p>E² = (pc)² + (mc²)²에서 질량 m = 0을 넣으면 <b>E = pc</b>가 돼요. 그래서 빛도 물체를 미는 운동량 <b>p = E/c</b>를 가져요.</p>`,
       c:S=>{
         const [nm,mev,, ,desc]=PHOTS[S.pi];
         return ctl(picks("빛의 종류","pi",PHOTS.map(x=>x[0].split(" ")[0]),S.pi))+`<p><b>${nm}</b>: ${desc}</p>`;
       },
       r:`햇빛이 거대한 반사 돛을 계속 밀어 우주선을 가속하는 '태양 돛단배'가 바로 빛의 운동량을 써요.`,
       scene:S=>{
         const [,mev,col,wv]=PHOTS[S.pi];
         const beam=part("rel3Wave","bm",-150,0,{col,waves:wv,dir:1});
         const sail=part("pad","sl",80,0,{w:22,d:130,h:120,m:"sun"});
         const push=Math.min(180,Math.max(18,(Math.log10(mev)+7)*22));
         const br=part("bar","pb",220,0,{w:58,d:54,h:push,m:"acc",grow:1});
         return {B:[beam,sail,br],W:[{p:[[98,0,60],[165,0,60]],tone:"sun",arrow:1}],L:[under(beam,"빛의 운동량 p=E/c"),under(sail,"반사 돛"),above(br,"미는 힘 (로그 눈금)",{tone:"sun"})],V:[[220,0,195]]};
       }},
      {n:"광자 충돌",k:"직접 해보기",h:"빛 입자 둘이 마주치면요?",
       b:`<p>원자핵 없이 진공에서 <b>빛 입자 두 개</b>가 정면으로 부딪쳐도 쌍생성이 가능해요. 각각의 에너지를 조절해 보세요.</p>`,
       c:S=>ctl(range("광자 하나의 에너지","two",S.two,0.2,1.0,0.05,f3(S.two,2)+" MeV","0.2 MeV","1.0 MeV"))+`<p>두 광자 합계는 <b>${f3(S.two*2,2)} MeV</b>예요. ${S.two>=ME?"각각 0.511 MeV 이상이라 <b>전자와 양전자 한 쌍</b>이 생겨요!":"둘을 합쳐도 1.022 MeV가 안 돼서 입자가 생기지 않아요."}</p>`,
       r:`정면 충돌이라 두 광자의 운동량 합이 0이에요. 그래서 원자핵의 도움 없이도 에너지를 입자로 바꿀 수 있어요.`,
       scene:S=>{
         const ok=S.two>=ME, wv=Math.round(3+S.two*6);
         const w1=part("rel3Wave","l1",-210,0,{col:ok?"#8b5cf6":"#f59e0b",waves:wv,dir:1});
         const w2=part("rel3Wave","l2",210,0,{col:ok?"#8b5cf6":"#f59e0b",waves:wv,dir:-1});
         const B=[w1,w2], L=[above(w1,f3(S.two,2)+" MeV"),under(w2,f3(S.two,2)+" MeV")];
         if(ok){
           const em=part("rel3Orb","em",0,-135,{w:58,d:58,h:58,m:"acc",glow:1,mark:"e⁻",fs:15});
           const ep=part("rel3Orb","ep",0,135,{w:58,d:58,h:58,m:"bad",glow:1,mark:"e⁺",fs:15});
           B.push(em,ep); L.push(above(em,"전자 e⁻"),under(ep,"양전자 e⁺",{tone:"bad"}));
         }else{
           const mid=part("rel3Orb","md",0,0,{w:36,d:36,h:36,m:"steel",mark:"×",fs:16});
           B.push(mid); L.push(above(mid,"에너지 부족",{tone:"mute"}));
         }
         return {B,L,V:[[0,-150,90],[0,150,90]]};
       }},
      {n:"병원 PET",k:"개념",h:"쌍소멸로 몸속을 들여다봐요",
       b:`<p>병원 PET 검사에서는 양전자를 내는 약을 아주 조금 넣어요. 양전자가 주변 전자와 만나면 <b>0.511 MeV 빛 두 개</b>가 정반대로 날아가요.</p><p>둥근 검출기가 두 빛을 동시에 잡아, 빛이 나온 자리를 정확히 찾아내요.</p>`,
       r:`의료 영상 기기의 촬영 원리와 진단 활용은 medical 앱에서 더 자세히 다뤄요.`,
       scene:()=>{
         const ring=part("rel3Orb","pet",0,0,{w:210,d:210,h:96,kind:"ring",col:"#4a9f9b"});
         const src=part("rel3Orb","src",0,0,{z:24,w:34,d:34,h:34,kind:"sun",col:"#f5a623"});
         const mon=part("monitor","mn",240,0,{w:116,d:56,h:104,icon:"heart",c:"#ff6b57"});
         return {B:[ring,src,mon],W:[{p:[[-92,0,46],[92,0,46]],tone:"sun"},{...link(ring,mon),flow:go2(1.4,"green",2)}],
           L:[above(ring,"180° 동시 검출",{tone:"sun"}),under(ring,"PET 검출기 고리"),under(mon,"영상 복원")]};
       }}
    ]
  };
})();

/* ═════════ 4. 빛의 색이 변해요 (DOPPLER) ═════════ */
const DOPPLER=(()=>{
  const C0=299792458, f2=(v,n=2)=>Number(v.toFixed(n)).toString();
  const dop=b=>Math.sqrt((1+b)/(1-b)); // b>0: 다가올 때 진동수 배율
  // 파장(nm) → 대략의 RGB 색
  const nmCol=nm=>nm>740?"#991b1b":nm>620?"#e53935":nm>585?"#fb8c00":nm>560?"#eab308":nm>495?"#22c55e":nm>450?"#2563eb":nm>380?"#7c3aed":"#4c1d95";
  const nmName=nm=>nm>750?"적외선":nm>620?"빨강":nm>585?"주황":nm>560?"노랑":nm>495?"초록":nm>450?"파랑":nm>380?"보라":"자외선";
  const BETAS=[0.2,0.6,0.8];

  return {
    id:"reldoppler",title:"빛의 색이 변해요",sub:"움직이는 물체가 낸 소리와 빛의 파장이 어떻게 달라지는지 비교해 봐요.",
    legend:SIM,key:"도플러 효과 적색편이 청색편이 가로 도플러 파장 진동수 레이더",
    init:()=>({step:0,snd:0,who:0,beta:0,bi:1,dir:0,tv:0.6,kmh:100}),
    goals:[["움직임이 만드는 도플러 효과",0],["소리 도플러와 빛 도플러의 차이",1],["다가오면 청색편이, 멀어지면 적색편이",2],["식 √((1+β)/(1−β)) 계산하기",3],["가로 도플러와 일상 활용",4]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const u=[34,0,-34][S.snd], f=1000/(1-u/340); return [["구급차",["다가옴","정지","멀어짐"][S.snd],0],["들리는 소리",Math.round(f)+" Hz",1]]; }
      if(s===1) return [["상대 속도","0.6c 다가옴",0],["빛 진동수","정확히 2.00배",1]];
      if(s===2){ const lam=550/dop(S.beta); return [["속도",(S.beta>0?"+":"")+f2(S.beta)+"c",0],["관측 파장",Math.round(lam)+" nm",1],["색",nmName(lam),1]]; }
      if(s===3){ const b=BETAS[S.bi]*(S.dir?-1:1), k=dop(b); return [["β = v/c",BETAS[S.bi]+"",0],["진동수 f′/f",f2(k)+"배",1]]; }
      if(s===4){ const k=Math.sqrt(1-S.tv*S.tv); return [["가로 속도",f2(S.tv,1)+"c",0],["진동수 f′/f",f2(k,3)+"배",1]]; }
      if(s===5) return [["먼 은하 빛","붉은 쪽으로 이동",1]];
      const df=2*(S.kmh/3.6/C0)*1e10;
      return [["차 속도",S.kmh+" km/h",0],["되돌아온 변화",num(df)+" Hz",1]];
    },
    steps:[
      {n:"소리 도플러",k:"직접 해보기",h:"구급차 소리가 지나갈 때 달라져요",
       b:`<p>1,000 Hz 사이렌이 다가오면 파동이 뭉쳐 높게, 멀어지면 벌어져 낮게 들려요. 이걸 <b>도플러 효과</b>라고 해요.</p>`,
       c:S=>{
         const u=[34,0,-34][S.snd], f=Math.round(1000/(1-u/340));
         return ctl(picks("구급차 움직임","snd",["다가옴 (34 m/s)","정지","멀어짐 (34 m/s)"],S.snd))+`<p>듣는 사람에게는 <b>${f} Hz</b>로 들려요. ${["파동이 뭉쳐 소리가 높아졌어요.","원래 소리 그대로예요.","파동이 벌어져 소리가 낮아졌어요."][S.snd]}</p>`;
       },
       r:`음속 340 m/s 기준이에요. 음속의 10%로 다가오면 진동수가 약 11% 올라가요.`,
       scene:S=>{
         const sh=[-.5,0,.5][S.snd];
         const rip=part("rel3Wave","rp",-80,0,{w:210,d:160,h:36,kind:"ripples",waves:5,col:"#2563eb",shift:sh});
         const car=part("rel3Craft","cr",-80,0,{z:10,kind:"car",m:"bad"});
         const me=part("person","me",190,0,{h:64,m:"acc"});
         return {B:[rip,car,me],L:[above(car,["→ 다가옴","정지","← 멀어짐"][S.snd],{tone:"sun"}),under(me,`${Math.round(1000/(1-[34,0,-34][S.snd]/340))} Hz`)]};
       }},
      {n:"소리 vs 빛",k:"직접 해보기",h:"빛에는 공기가 없어요",
       b:`<p>소리는 공기가 있어 누가 움직이느냐에 따라 답이 달라요. 빛은 진공을 달려 <b>상대 속도만 같으면 결과가 같아요.</b></p>`,
       c:S=>ctl(picks("누가 0.6c로 움직일까요?","who",["광원이 다가옴","관찰자가 다가옴"],S.who))+`<p>어느 쪽이든 진동수는 <b>2.00배</b>예요. 소리는 음속 절반일 때 광원 이동 2배, 관찰자 이동 1.5배로 달라요.</p>`,
       r:`빛의 도플러에는 움직이는 광원의 시간 지연까지 함께 들어 있어요.`,
       scene:S=>{
         const src=part("rel3Craft","sr",-210,0,{burn:S.who?0:.8,m:"sun"});
         const wv=part("rel3Wave","wv",0,0,{col:"#2563eb",waves:8,dir:1});
         const obs=part("person","ob",210,0,{h:66,m:S.who?"sun":"acc"});
         return {B:[src,wv,obs],W:[S.who?{p:[[190,-60,30],[110,-60,30]],tone:"sun",arrow:1}:{p:[[-190,-60,30],[-110,-60,30]],tone:"sun",arrow:1}],
           L:[under(src,S.who?"정지 광원":"0.6c 광원"),above(wv,"둘 다 정확히 2.00배",{tone:"ok"}),under(obs,S.who?"0.6c 관찰자":"정지 관찰자")]};
       }},
      {n:"붉고 푸르게",k:"직접 해보기",h:"다가오면 푸르게, 멀어지면 붉게 변해요",
       b:`<p>초록빛(550 nm)을 쏘는 우주선이에요. 다가오면 파장이 짧아져 <b>청색편이</b>, 멀어지면 길어져 <b>적색편이</b>가 일어나요.</p>`,
       c:S=>{
         const lam=550/dop(S.beta);
         return ctl(range("우주선 속도 (양수=다가옴)","beta",S.beta,-0.4,0.4,0.05,(S.beta>0?"+":"")+f2(S.beta)+"c","0.4c 멀어짐","0.4c 다가옴"))+`<p>관측 파장은 약 <b>${Math.round(lam)} nm (${nmName(lam)})</b>예요. ${S.beta>0?"파장이 짧아져 푸른 쪽으로 밀렸어요.":S.beta<0?"파장이 길어져 붉은 쪽으로 밀렸어요.":"정지 상태라 원래 초록빛 그대로예요."}</p>`;
       },
       r:`가시광선은 약 380~750 nm예요. 속도가 더 빨라지면 눈으로 볼 수 없는 적외선이나 자외선으로 넘어가요.`,
       scene:S=>{
         const lam=550/dop(S.beta), col=nmCol(lam), wvN=Math.max(2,Math.min(10,Math.round(5*dop(S.beta))));
         const sh=part("rel3Craft","sh",-230,0,{burn:Math.abs(S.beta)*2,flip:S.beta<0?1:0,m:"acc"});
         const wv=part("rel3Wave","wv",0,0,{col,waves:wvN,dir:1});
         const ob=part("person","ob",230,0,{h:64,m:"navy"});
         return {B:[sh,wv,ob],L:[under(sh,S.beta===0?"정지":S.beta>0?`${f2(S.beta)}c 다가옴`:`${f2(-S.beta)}c 멀어짐`,{dy:68}),above(wv,`${Math.round(lam)} nm (${nmName(lam)})`,{tone:S.beta>0?"ok":S.beta<0?"bad":"sun",dy:-34}),under(ob,"관찰자")]};
       }},
      {n:"도플러 식",k:"직접 해보기",h:"√((1+β)/(1−β))로 계산해요",
       b:`<p>다가올 때 진동수 배율은 <b>√((1+β)/(1−β))</b>예요(β = v/c). 멀어지면 위아래가 뒤바뀌어요.</p>`,
       c:S=>{
         const b=BETAS[S.bi], k=dop(S.dir?-b:b);
         return ctl(picks("속도 β","bi",BETAS.map(x=>x+"c"),S.bi)+GAP+picks("방향","dir",["다가올 때","멀어질 때"],S.dir))+`<p>진동수 <b>${f2(k)}배</b>, 파장 <b>${f2(1/k)}배</b>예요.${b===0.6?" 0.6c는 딱 2배와 0.5배예요!":b===0.8?" 0.8c는 딱 3배와 1/3배예요!":""}</p>`;
       },
       r:`다가오는 배율과 멀어지는 배율을 곱하면 늘 1이에요.`,
       scene:S=>{
         const b=BETAS[S.bi], k=dop(S.dir?-b:b);
         const b0=part("bar","f0",-170,0,{w:68,d:60,h:60,m:"steel"});
         const wv=part("rel3Wave","wv",0,0,{col:S.dir?"#e53935":"#2563eb",waves:Math.max(2,Math.min(10,Math.round(4*k))),dir:1});
         const b1=part("bar","f1",180,0,{w:68,d:60,h:Math.max(14,k*60),m:S.dir?"bad":"acc",grow:1});
         return {B:[b0,wv,b1],L:[under(b0,"원래 f (1배)"),above(wv,S.dir?"적색편이":"청색편이",{tone:S.dir?"bad":"ok"}),above(b1,`관측 ${f2(k)}배`,{tone:"sun"})],V:[[180,0,210]]};
       }},
      {n:"가로 움직임",k:"직접 해보기",h:"옆으로 스쳐 가도 색이 변해요",
       b:`<p>소리는 눈앞을 정확히 가로질러 갈 때 높낮이가 안 변해요. 하지만 빛은 <b>시간 지연</b> 때문에 시계가 γ배 느려져 붉어져요(<b>가로 도플러</b>).</p>`,
       c:S=>{
         const k=Math.sqrt(1-S.tv*S.tv);
         return ctl(range("가로 속도","tv",S.tv,0,0.9,0.1,f2(S.tv,1)+"c","정지","0.9c"))+`<p>f′/f = 1/γ = <b>${f2(k,3)}배</b>예요. ${S.tv===0?"멈춰 있으면 변화가 없어요.":"가까워지지도 멀어지지도 않는데 진동수가 줄어 붉어져요."}</p>`;
       },
       r:`가로 도플러 효과는 1938년 아이브스-스틸웰 실험으로 확인됐어요. 시간 지연의 직접 증거예요.`,
       scene:S=>{
         const k=Math.sqrt(1-S.tv*S.tv), col=nmCol(550/k);
         const sh=part("rel3Craft","sh",-180,0,{burn:S.tv,m:"acc"});
         const ck=part("clock","ck",-180,-120,{w:62,d:62,h:74,t:Math.max(.08,k*.75)});
         const wv=part("rel3Wave","wv",10,0,{col,waves:Math.max(2,Math.round(6*k)),dir:1});
         const ob=part("person","ob",210,0,{h:64,m:"navy"});
         return {B:[ck,sh,wv,ob],W:[{p:[[-180,50,26],[-180,150,26]],tone:"sun",arrow:1}],
           L:[above(ck,`시계 속도 ${f2(k)}배`,{tone:"sun"}),under(sh,"옆으로 이동"),above(wv,`f′ = ${f2(k)}f`,{tone:S.tv?"bad":"mute"}),under(ob,"관찰자")]};
       }},
      {n:"먼 은하",k:"개념",h:"우주가 넓어지면 별빛이 붉어져요",
       b:`<p>멀리 있는 은하의 빛을 분광기로 펼쳐 보면, 원소마다 정해진 흡수선이 붉은 쪽으로 밀려 있어요.</p><p>멀리 있는 은하일수록 이 적색편이가 더 커요.</p>`,
       r:`우주 팽창과 은하 적색편이는 cosmos 앱에서 더 자세히 다뤄요.`,
       scene:()=>{
         const gal=part("rel3Orb","gl",-220,0,{w:104,d:104,h:104,kind:"sun",col:"#ef5350"});
         const wv=part("rel3Wave","wv",-10,0,{col:"#ef5350",waves:3,dir:1});
         const ear=part("globe","er",200,0,{w:88,d:88,h:112});
         return {B:[gal,wv,ear],L:[under(gal,"먼 은하"),above(wv,"늘어난 파장 (적색편이)",{tone:"bad"}),under(ear,"지구 관측")]};
       }},
      {n:"속도 총",k:"직접 해보기",h:"전파 도플러로 속도를 재요",
       b:`<p>속도 측정기는 10 GHz 전파를 쏘고, 달리는 차에서 <b>튕겨 돌아온 진동수 변화</b>(약 2v/c)로 속도를 계산해요.</p>`,
       c:S=>{
         const df=2*(S.kmh/3.6/C0)*1e10;
         return ctl(range("다가오는 차 속도","kmh",S.kmh,20,200,20,S.kmh+" km/h","20 km/h","200 km/h"))+`<p>전파 진동수가 <b>+${num(df)} Hz</b> 높아져 돌아와요. 100억 Hz에 비하면 아주 작지만 전자 회로로 정확히 잴 수 있어요.</p>`;
       },
       r:`기상 레이더로 비구름의 바람 속도를 재고, 우주 탐사선과 통신할 때도 도플러 이동을 보정해요.`,
       scene:S=>{
         const rd=part("rel3Craft","rd",-220,0,{kind:"radar",m:"sun"});
         const wv=part("rel3Wave","wv",-10,0,{col:"#2563eb",waves:Math.round(3+S.kmh/35),dir:-1});
         const car=part("rel3Craft","cr",200,0,{kind:"car",m:"acc"});
         return {B:[rd,wv,car],L:[under(rd,"속도 측정기"),above(wv,`+${num(2*(S.kmh/3.6/C0)*1e10)} Hz`,{tone:"sun"}),under(car,S.kmh+" km/h")]};
       }}
    ]
  };
})();

/* ═════════ 5. 왜 빛보다 빨리 못 가나요 (CAUSAL) ═════════ */
const CAUSAL=(()=>{
  const gam=v=>1/Math.sqrt(1-v*v), f2=(v,n=2)=>Number(v.toFixed(n)).toString();
  const KSPD=[0.6,0.8,0.9,0.99,0.999];
  const EVTS=[
    ["원뿔 안 (x=1, t=2)",1,2,"필요 속도 0.5c예요. 신호가 닿을 수 있어 A가 B의 원인이 될 수 있어요."],
    ["빛의 경계 (x=2, t=2)",2,2,"필요 속도 1.0c예요. 빛을 쏘면 정확히 B에 닿아요."],
    ["원뿔 밖 (x=3, t=2)",3,2,"필요 속도 1.5c예요. 어떤 신호도 닿지 못해 서로 영향을 줄 수 없어요."]
  ];
  // 시공간 좌표 (x: -2..3.5, t: -0.5..3) → 등각 화면 평면(x=-y 대각선 가로, z 세로)
  const st=(x,t)=>[-55+x*58,55-x*58,42+t*66];

  return {
    id:"causality",title:"왜 빛보다 빨리 못 가나요",sub:"광속을 넘으면 원인과 결과가 뒤바뀌는 까닭을 시공간 그림으로 확인해 봐요.",
    legend:SIM,key:"인과율 빛원뿔 광속 제한 초광속 그림자 정보 전달",
    init:()=>({step:0,ki:2,ei:0,obs:0,sig:0.8,deg:60}),
    goals:[["질량 물체의 에너지 장벽",1],["빛원뿔과 인과관계",2],["초광속 신호의 순서 뒤바뀜",3],["그림자·빛점과 정보 전달의 차이",5],["우주의 속도 제한인 인과율",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["질량 0 (빛)","정확히 c",0],["질량 > 0","언제나 c 미만",1]];
      if(s===1){ const v=KSPD[S.ki], k=gam(v)-1; return [["목표 속도",v+"c",0],["필요 운동에너지",f2(k)+" mc²",1]]; }
      if(s===2){ const [,x,t]=EVTS[S.ei], req=x/t; return [["필요 속도",f2(req)+"c",0],["영향 가능",req<=1?"가능해요":"불가능해요",1]]; }
      if(s===3){ const tp=gam(S.obs)*(1-S.obs*2); return [["우주선 속도",f2(S.obs,1)+"c",0],["우주선이 본 도착 시각",(tp>0?"+":"")+f2(tp)+"초",1]]; }
      if(s===4){ const tp=gam(0.8)*(1-0.8*S.sig); return [["신호 속도",f2(S.sig,1)+"c",0],["0.8c 우주선 시각",(tp>0?"+":"")+f2(tp)+"초",1]]; }
      if(s===5){ const vc=(384400*(S.deg*Math.PI/180))/299792.458; return [["빛점 속도",f2(vc)+"c",1],["정보 전달","없음",0]]; }
      return [["우주의 최고 속도","c (약 30만 km/s)",1]];
    },
    steps:[
      {n:"광속의 벽",k:"개념",h:"질량이 있으면 빛의 속도에 못 닿아요",
       b:`<p>질량이 없는 빛은 언제나 정확히 c로 달려요. 반면 질량이 있는 물체는 아무리 밀어도 c에 다가갈 뿐 닿지 못해요.</p><p>c는 단순한 빛의 속도가 아니라, <b>시공간 자체가 정해 둔 한계</b>예요.</p>`,
       r:`그 까닭은 에너지 문제뿐 아니라, 원인과 결과의 순서(인과율)를 지키기 위해서이기도 해요.`,
       scene:()=>{
         const wv=part("rel3Wave","lt",-70,-90,{col:"#f5a623",waves:6,dir:1});
         const sh=part("rel3Craft","sh",-110,90,{burn:1,m:"acc"});
         const wall=part("pad","wl",160,0,{w:16,d:240,h:120,m:"bad"});
         return {B:[wv,sh,wall],L:[above(wv,"질량 0 · 빛은 c",{tone:"sun"}),under(sh,"질량 있음 · c 미만"),above(wall,"광속 장벽 c",{tone:"bad"})]};
       }},
      {n:"끝없는 에너지",k:"직접 해보기",h:"마지막 0.01c가 가장 비싸요",
       b:`<p>속도가 c에 가까워지면 운동에너지 <b>(γ − 1)mc²</b>가 끝없이 커져요. 0.9c에서 0.999c까지 올려 보세요.</p>`,
       c:S=>{
         const v=KSPD[S.ki], k=gam(v)-1;
         return ctl(picks("목표 속도","ki",KSPD.map(x=>x+"c"),S.ki))+`<p>정지에너지의 <b>${f2(k)}배</b>만큼 운동에너지가 더 필요해요. ${v>=0.99?"속도는 조금 늘었는데 에너지는 몇 배씩 뛰어요.":"아직 c에서 멀어서 에너지가 크지 않아요."}</p>`;
       },
       r:`우주의 모든 에너지를 모아도 질량이 있는 입자 하나를 정확히 c까지 가속할 수 없어요.`,
       scene:S=>{
         const vals=KSPD.map(v=>gam(v)-1);
         const B=chart(vals,{sp:112,w:60,d:60,unit:185/vals.at(-1),id:"ke",tone:i=>i===S.ki?"sun":i>=3?"bad":"acc"});
         return {B,L:[...B.map((b,i)=>under(b,KSPD[i]+"c",{tone:i===S.ki?"sun":"mute",dy:58})),above(B[S.ki],`${f2(vals[S.ki])} mc²`,{tone:"sun",dy:-34})],V:[[224,0,210]]};
       }},
      {n:"빛원뿔",k:"직접 해보기",h:"빛원뿔 안만 서로 영향을 줘요",
       b:`<p>가로는 위치 x, 세로는 시간 t예요. 원점 A(0, 0)에서 빛이 퍼지는 45도 선 안쪽(<b>빛원뿔</b>)에 있는 사건만 A의 영향을 받아요.</p>`,
       c:S=>{
         const [,x,t,desc]=EVTS[S.ei];
         return ctl(picks("사건 B의 위치","ei",["원뿔 안","빛의 경계","원뿔 밖"],S.ei))+`<p>${desc}</p>`;
       },
       r:`빛원뿔 바깥은 빛보다 빨리 가야만 닿을 수 있는 영역이에요. 서로 원인이나 결과가 될 수 없어요.`,
       scene:S=>{
         const [,ex,et]=EVTS[S.ei], ok=ex<=et;
         const O=st(0,0), Lc=st(-2.2,2.2), Rc=st(2.6,2.6), axL=st(-2.2,0), axR=st(3.4,0), axT=st(0,2.8), Bp=st(ex,et);
         const oa=part("rel3Orb","ea",O[0],O[1],{z:O[2]-16,w:32,d:32,h:32,m:"acc",mark:"A",fs:13});
         const ob=part("rel3Orb","eb",Bp[0],Bp[1],{z:Bp[2]-18,w:36,d:36,h:36,m:ok?"green":"bad",glow:1,mark:"B",fs:14});
         return {B:[oa,ob],W:[
           {p:[axL,axR],tone:"solid",arrow:1},{p:[O,axT],tone:"solid",arrow:1},
           {p:[Lc,O,Rc],tone:"sun"},{p:[O,Bp],tone:ok?"acc":"bad",arrow:1}
         ],L:[
           {id:"lt",x:axT[0],y:axT[1],z:axT[2],dy:-22,text:"시간 t",tone:"mute"},
           {id:"lx",x:axR[0],y:axR[1],z:axR[2],dy:24,text:"위치 x",tone:"mute"},
           under(ob,ok?"영향 가능":"닿을 수 없음",{tone:ok?"ok":"bad",dy:30})
         ],V:[Lc,Rc,axR,axT]};
       }},
      {n:"순서 뒤바뀜",k:"직접 해보기",h:"빛보다 빠르면 결과가 먼저 일어나요",
       b:`<p>가짜 <b>2c 초광속 신호</b>를 A(0, 0)에서 쏴서 B(2광초, 1초)에 도착시켰어요. 지나가는 우주선에서 B의 시각 t′를 재 보세요.</p>`,
       c:S=>{
         const tp=gam(S.obs)*(1-S.obs*2);
         return ctl(range("관찰 우주선 속도 v","obs",S.obs,0,0.8,0.1,f2(S.obs,1)+"c","정지","0.8c"))+`<p>우주선 시계로 도착 시각은 <b>${(tp>0?"+":"")+f2(tp)}초</b>예요. ${tp<0?"<b>도착(B)이 발사(A)보다 먼저</b> 일어났어요! 원인과 결과가 뒤바뀌어요.":tp===0?"발사와 도착이 동시에 일어났어요. 더 올려 보세요.":"아직 발사가 먼저예요. 0.5c를 넘어 보세요."}</p>`;
       },
       r:`로런츠 변환 t′ = γ(t − vx/c²)에서 x = 2, t = 1을 넣었어요. v > 0.5c면 t′가 음수가 돼요.`,
       scene:S=>{
         const v=S.obs, tp=gam(v)*(1-2*v), flip=tp<0;
         const O=st(0,0), Bpt=st(2,1), Rc=st(2.2,2.2), Lc=st(-1.4,1.4), axT=st(0,2.4), axR=st(3.0,0);
         // 우주선의 동시선 t = v * x
         const simL=st(-1.2,-1.2*v), simR=st(2.6,2.6*v);
         const oa=part("rel3Orb","ea",O[0],O[1],{z:O[2]-15,w:30,d:30,h:30,m:"acc",mark:"A",fs:12});
         const ob=part("rel3Orb","eb",Bpt[0],Bpt[1],{z:Bpt[2]-18,w:36,d:36,h:36,m:flip?"bad":"sun",glow:1,mark:"B",fs:13});
         return {B:[oa,ob],W:[
           {p:[st(-1.4,0),axR],tone:"mute"},{p:[O,axT],tone:"solid",arrow:1},
           {p:[Lc,O,Rc],tone:"sun"},{p:[simL,simR],tone:"acc"},{p:[O,Bpt],tone:flip?"bad":"solid",arrow:1}
         ],L:[
           {id:"ls",x:simL[0],y:simL[1],z:simL[2],dy:24,text:"우주선 t′=0",tone:"mute"},
           above(ob,flip?`t′=${f2(tp)}초 (발사 전!)`:`t′=${tp>0?"+":""}${f2(tp)}초`,{tone:flip?"bad":"sun",dy:-26})
         ],V:[Lc,Rc,axR,axT,simL,simR]};
       }},
      {n:"안전한 신호",k:"직접 해보기",h:"빛 이하의 신호는 순서가 안 바뀌어요",
       b:`<p>0.8c로 달리는 우주선에서 보더라도, 신호 속도가 c 이하라면 도착 시각 t′는 늘 0보다 커요. 신호 속도를 바꿔 확인해 봐요.</p>`,
       c:S=>{
         const tp=gam(0.8)*(1-0.8*S.sig);
         return ctl(range("신호 속도 u","sig",S.sig,0.2,2.0,0.2,f2(S.sig,1)+"c","0.2c","2.0c"))+`<p>0.8c 우주선에서 본 도착 시각: <b>${(tp>0?"+":"")+f2(tp)}초</b>. ${S.sig<=1?"빛원뿔 안(u ≤ c)이라 <b>어느 관찰자에게도 A가 먼저</b>예요.":tp>0?"빛원뿔 밖이지만 0.8c 우주선에서는 아직 양수예요. 더 빠른 우주선에서는 뒤집혀요.":"빛원뿔 밖이라 순서가 뒤집혔어요!"}</p>`;
       },
       r:`u ≤ c이면 v < c인 모든 관찰자에서 vu/c² < 1이므로, t′ = γt(1 − vu/c²)가 언제나 양수예요.`,
       scene:S=>{
         const tp=gam(0.8)*(1-0.8*S.sig), inC=S.sig<=1;
         const O=st(0,0), Bpt=st(S.sig,1), Lc=st(-1.4,1.4), Rc=st(2.0,2.0), axT=st(0,2.3), simR=st(2.4,2.4*0.8);
         const oa=part("rel3Orb","ea",O[0],O[1],{z:O[2]-15,w:30,d:30,h:30,m:"acc",mark:"A",fs:12});
         const ob=part("rel3Orb","eb",Bpt[0],Bpt[1],{z:Bpt[2]-18,w:36,d:36,h:36,m:inC?"green":tp<0?"bad":"sun",glow:1,mark:"B",fs:13});
         return {B:[oa,ob],W:[
           {p:[st(-1.4,0),st(2.6,0)],tone:"mute"},{p:[O,axT],tone:"solid",arrow:1},
           {p:[Lc,O,Rc],tone:"sun"},{p:[O,simR],tone:"acc"},{p:[O,Bpt],tone:inC?"acc":"bad",arrow:1}
         ],L:[
           {id:"lc",x:Lc[0],y:Lc[1],z:Lc[2],dy:-22,text:"빛의 길 (c)",tone:"sun"},
           {id:"ls",x:simR[0],y:simR[1],z:simR[2],dy:-20,text:"0.8c 동시선",tone:"mute"},
           under(ob,inC?"안전 (원뿔 안)":tp<0?"순서 뒤집힘!":"원뿔 밖",{tone:inC?"ok":tp<0?"bad":"sun",dy:28})
         ],V:[Lc,Rc,st(2.6,0),axT,simR]};
       }},
      {n:"그림자 함정",k:"직접 해보기",h:"레이저 점은 빛보다 빨라도 괜찮아요",
       b:`<p>약 38만 km 떨어진 달을 향해 레이저를 흔들면, 달의 빛점이 c보다 빠르게 미끄러질 수 있어요. 왜 괜찮을까요?</p>`,
       c:S=>{
         const vc=(384400*(S.deg*Math.PI/180))/299792.458;
         return ctl(range("손목 돌리는 속도","deg",S.deg,10,120,10,S.deg+" 도/초","천천히","빠르게"))+`<p>빛점 속도는 약 <b>${f2(vc)}c</b>예요. ${vc>1?"지구에서 따로 온 빛이 차례로 닿을 뿐 <b>달 위 두 점 사이에 정보는 안 건너가요.</b>":"아직 c 미만이에요. 더 빠르게 돌려 보세요."}</p>`;
       },
       r:`가위 날 교차점이나 그림자 끝도 c를 넘을 수 있지만, 정보나 에너지를 나르지 못해요.`,
       scene:S=>{
         const vc=(384400*(S.deg*Math.PI/180))/299792.458;
         const las=part("rel3Craft","ls",-230,0,{kind:"radar",m:"bad"});
         const moon=part("pad","mn",170,0,{w:90,d:240,h:16,m:"steel"});
         const p1=part("rel3Orb","p1",170,-80,{z:16,w:34,d:34,h:34,m:"sun",glow:1});
         const p2=part("rel3Orb","p2",170,80,{z:16,w:34,d:34,h:34,m:"bad",glow:1});
         return {B:[las,moon,p1,p2],W:[
           {p:[[-178,0,34],[152,-80,32]],tone:"sun",flow:go2(1.2,"sun",2)},
           {p:[[-178,0,34],[152,80,32]],tone:"bad",flow:go2(1.2,"bad",2)},
           {p:[[170,-58,32],[170,58,32]],tone:"cut"}
         ],L:[under(las,"지구 레이저"),above(p1,`빛점 ${f2(vc)}c`,{tone:vc>1?"bad":"sun"}),under(moon,"달 표면 (정보 이동 없음)")]};
       }},
      {n:"인과율 속도",k:"개념",h:"광속은 우주의 정보 전달 한계예요",
       b:`<p>빛의 속도 c는 빛만의 규칙이 아니에요. 우주에서 <b>원인이 결과를 일으킬 수 있는 최고 속도</b>예요.</p><p>물체도, 전파도, 중력의 변화도 이 속도를 넘지 못해 우주의 순서가 지켜져요.</p>`,
       r:`중력파도 빛과 같은 속도 c로 퍼져요. 태양이 갑자기 사라져도 지구는 약 8분 뒤에야 변화를 알게 돼요.`,
       scene:()=>{
         const wv=part("rel3Wave","wv",-210,0,{col:"#f5a623",waves:6,dir:1});
         const pt=part("rel3Orb","pt",0,0,{w:74,d:74,h:74,m:"acc",mark:"m",fs:20});
         const sf=part("safe","sf",210,0,{icon:"shield",m:"green"});
         return {B:[wv,pt,sf],W:[link(wv,pt),link(pt,sf)],L:[under(wv,"빛·중력파 = c"),above(pt,"질량 입자 < c",{tone:"sun"}),under(sf,"인과율 보존")]};
       }}
    ]
  };
})();
