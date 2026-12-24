"use strict";
/* ═════════ 2장: 원자 속 에너지 계단 ═════════
   기존 atom 레슨 확장(8단계) + 새 레슨 5개(BOX_, OSC, ORB, SPIN, PAULI, 각 7단계) */

/* ───────── 2장 전용 그림 부품 (최대 3개, quantum2 접두어) ───────── */
{
  const q=v=>v.toFixed(1), rad=a=>a*Math.PI/180;
  // 1) quantum2Coil: 3D 용수철 + 입자 (세로 용수철 또는 이원자 분자 진동)
  ART.quantum2Coil=(w,d,h,o)=>{
    const mode=o.mode||"vert", amp=o.amp||0, turns=o.coils||6;
    if(mode==="mol"){
      const cy=d/2, cz=h*.54, r1=Math.min(w*.13,h*.32), r2=Math.min(w*.15,h*.36);
      const x1=w*(.22-.07*amp), x2=w*(.78+.07*amp), m1=MAT[o.m||"acc"], m2=MAT[o.m2||"sun"];
      let s=disc(x1,cy,2,r1*.85,"rgba(20,30,50,.14)",NOL)+disc(x2,cy,2,r2*.85,"rgba(20,30,50,.14)",NOL);
      const sp=[];
      for(let i=0;i<=54;i++){
        const u=i/54, th=u*turns*Math.PI*2;
        sp.push([x1+r1*.7+(x2-x1-r1*.7-r2*.7)*u, cy+9*Math.cos(th), cz+9*Math.sin(th)]);
      }
      s+=line(sp,"var(--outline)",4.2)+line(sp,"#cfd8e3",2);
      const [a1,b1]=P(x1,cy,cz), [a2,b2]=P(x2,cy,cz);
      s+=`<circle cx="${q(a1)}" cy="${q(b1)}" r="${q(r1)}" style="fill:${m1[1]}"/>`
        +`<ellipse class="n" cx="${q(a1-r1*.28)}" cy="${q(b1-r1*.28)}" rx="${q(r1*.32)}" ry="${q(r1*.2)}" style="fill:rgba(255,255,255,.42)"/>`;
      s+=`<circle cx="${q(a2)}" cy="${q(b2)}" r="${q(r2)}" style="fill:${m2[1]}"/>`
        +`<ellipse class="n" cx="${q(a2-r2*.28)}" cy="${q(b2-r2*.28)}" rx="${q(r2*.32)}" ry="${q(r2*.2)}" style="fill:rgba(255,255,255,.42)"/>`;
      if(o.txt) s+=`<text x="${q(a1)}" y="${q(b1+1)}" font-size="14" style="fill:#fff">${esc(o.txt)}</text>`;
      if(o.txt2) s+=`<text x="${q(a2)}" y="${q(b2+1)}" font-size="14" style="fill:#23211d">${esc(o.txt2)}</text>`;
      return s;
    }
    const cx=w/2, cy=d/2, br=Math.min(w,d)*.24, m=MAT[o.m||"acc"];
    const z0=10, zTop=Math.max(36,Math.min(h-br-8,h*(.56+.22*amp)));
    let s=cyl(cx,cy,0,Math.min(w,d)*.36,z0,MAT.steel);
    const sp=[];
    for(let i=0;i<=60;i++){
      const u=i/60, th=u*turns*Math.PI*2, rr=Math.min(w,d)*.22*(u<.08||u>.92?.4:1);
      sp.push([cx+rr*Math.cos(th),cy+rr*Math.sin(th),z0+(zTop-z0)*u]);
    }
    s+=line(sp,"var(--outline)",4.4)+line(sp,"#dce4ee",2.1);
    const [a,b]=P(cx,cy,zTop+br*.78);
    s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(br)}" style="fill:${m[1]}"/>`
      +`<ellipse class="n" cx="${q(a-br*.28)}" cy="${q(b-br*.28)}" rx="${q(br*.32)}" ry="${q(br*.2)}" style="fill:rgba(255,255,255,.45)"/>`;
    if(o.txt) s+=`<text x="${q(a)}" y="${q(b+1)}" font-size="13" style="fill:${o.m==="sun"?"#23211d":"#fff"}">${esc(o.txt)}</text>`;
    return s;
  };
  SIZE.quantum2Coil=[92,92,165];

  // 2) quantum2Orb: 3D 전자구름 오비탈(1s, 2s, 2px, 2py, 2pz, 3d), 고전 궤도(bohr), 양자점(qd)
  ART.quantum2Orb=(w,d,h,o)=>{
    const kind=o.kind||"1s", cx=w/2, cy=d/2, cz=h*.52, sc=o.sc||1;
    const R=Math.min(w,d,h)*.4*sc, [ax,ay]=P(cx,cy,cz);
    let s=disc(cx,cy,2,Math.min(w,d)*.34,"rgba(120,135,165,.12)",NOL);
    if(kind==="qd"){
      const col=o.col||"#4f86f7";
      s+=`<circle class="n" cx="${q(ax)}" cy="${q(ay)}" r="${q(R*1.28)}" style="fill:${col};opacity:.2"/>`
        +`<circle cx="${q(ax)}" cy="${q(ay)}" r="${q(R)}" style="fill:${col}"/>`
        +`<ellipse class="n" cx="${q(ax-R*.28)}" cy="${q(ay-R*.28)}" rx="${q(R*.34)}" ry="${q(R*.22)}" style="fill:rgba(255,255,255,.45)"/>`;
      const hex=[];
      for(let i=0;i<6;i++){ const a=i*Math.PI/3; hex.push([q(ax+R*.62*Math.cos(a)),q(ay+R*.62*Math.sin(a))]); }
      s+=`<polygon class="i" points="${hex.map(u=>u.join(",")).join(" ")}" style="fill:none;stroke:rgba(255,255,255,.5);stroke-width:1.4"/>`;
      if(o.txt) s+=`<text x="${q(ax)}" y="${q(ay+1)}" font-size="14" style="fill:#fff">${esc(o.txt)}</text>`;
      return s;
    }
    if(kind==="bohr"){
      const ring=[];
      for(let i=0;i<=48;i++){ const t=i/48*Math.PI*2; ring.push([cx+R*Math.cos(t),cy+R*Math.sin(t),cz]); }
      s+=line(ring,"var(--acc)",2.4)+`<circle cx="${q(ax)}" cy="${q(ay)}" r="8" style="fill:var(--sun)"/>`;
      const ea=rad(o.ang||35), [ex,ey]=P(cx+R*Math.cos(ea),cy+R*Math.sin(ea),cz);
      s+=`<circle cx="${q(ex)}" cy="${q(ey)}" r="7" style="fill:var(--acc)"/>`;
      return s;
    }
    const r0=rng(kind.charCodeAt(0)*31+(kind.charCodeAt(1)||0)*17+(kind.charCodeAt(2)||0)*7);
    const drawNuc=()=>o.nuc===0?"":`<circle cx="${q(ax)}" cy="${q(ay)}" r="6" style="fill:var(--sun)"/>`;
    if(kind==="1s"||kind==="2s"){
      const c1=o.col||"var(--acc)";
      s+=`<circle class="n" cx="${q(ax)}" cy="${q(ay)}" r="${q(R*1.04)}" style="fill:${c1};opacity:.16"/>`
        +`<circle class="n" cx="${q(ax)}" cy="${q(ay)}" r="${q(R*.74)}" style="fill:${c1};opacity:.24"/>`
        +`<circle class="i" cx="${q(ax)}" cy="${q(ay)}" r="${q(R*1.04)}" style="fill:none;stroke:${c1};stroke-width:1.6;opacity:.65"/>`;
      if(kind==="2s"){
        s+=`<circle class="i" cx="${q(ax)}" cy="${q(ay)}" r="${q(R*.52)}" style="fill:none;stroke:var(--panel);stroke-width:3.5;opacity:.9"/>`
          +`<circle class="i" cx="${q(ax)}" cy="${q(ay)}" r="${q(R*.52)}" style="fill:none;stroke:var(--ink3);stroke-width:1.3;stroke-dasharray:4 4"/>`
          +`<circle class="n" cx="${q(ax)}" cy="${q(ay)}" r="${q(R*.34)}" style="fill:${c1};opacity:.42"/>`;
      } else {
        s+=`<circle class="n" cx="${q(ax)}" cy="${q(ay)}" r="${q(R*.42)}" style="fill:${c1};opacity:.35"/>`;
      }
      for(let i=0;i<42;i++){
        const u=r0(), rr=kind==="2s"?(i<14?R*.32*Math.sqrt(u):R*(.6+.4*Math.sqrt(u))):R*Math.sqrt(u);
        const th=r0()*Math.PI*2;
        s+=`<circle class="n" cx="${q(ax+rr*Math.cos(th))}" cy="${q(ay+rr*Math.sin(th))}" r="2.1" style="fill:${c1};opacity:.78"/>`;
      }
      return s+drawNuc();
    }
    // 2px, 2py, 2pz, 3d: 3D 축과 엽(lobe)을 회전하고 앞뒤 순서로 그려요
    const th=rad(o.ang||0), cs=Math.cos(th), sn=Math.sin(th);
    const rotZ=([u,v,z])=>[u*cs-v*sn,u*sn+v*cs,z];
    const axL=R*1.18;
    s+=line([[cx-axL,cy,cz],[cx+axL,cy,cz]],"var(--line2)",1.2)
      +line([[cx,cy-axL,cz],[cx,cy+axL,cz]],"var(--line2)",1.2)
      +line([[cx,cy,cz-axL],[cx,cy,cz+axL]],"var(--line2)",1.2);
    const lobes=[];
    if(kind==="2px") lobes.push([rotZ([1,0,0]),"var(--acc)"],[rotZ([-1,0,0]),"var(--sun)"]);
    else if(kind==="2py") lobes.push([rotZ([0,1,0]),"var(--acc)"],[rotZ([0,-1,0]),"var(--sun)"]);
    else if(kind==="2pz") lobes.push([[0,0,1],"var(--acc)"],[[0,0,-1],"var(--sun)"]);
    else { // 3d 네잎 클로버
      const k=.707;
      lobes.push([rotZ([k,k,0]),"var(--acc)"],[rotZ([-k,-k,0]),"var(--acc)"],[rotZ([k,-k,0]),"var(--sun)"],[rotZ([-k,k,0]),"var(--sun)"]);
    }
    const items=lobes.map(([v,col])=>({kind:"lobe",v,col,depth:v[0]+v[1]+v[2]}));
    items.push({kind:"nuc",depth:0});
    items.sort((a,b)=>a.depth-b.depth);
    for(const it of items){
      if(it.kind==="nuc"){ s+=drawNuc(); continue; }
      const dist=R*(kind==="3d"?.58:.62), lr=R*(kind==="3d"?.34:.42);
      const [lx,ly]=P(cx+it.v[0]*dist,cy+it.v[1]*dist,cz+it.v[2]*dist);
      const dx=lx-ax, dy=ly-ay, ang2=Math.atan2(dy,dx)*180/Math.PI;
      const rx=lr*1.12, ry=lr*.78;
      s+=`<g transform="translate(${q(lx)} ${q(ly)}) rotate(${q(ang2)})">`
        +`<ellipse class="n" rx="${q(rx*1.15)}" ry="${q(ry*1.15)}" style="fill:${it.col};opacity:.22"/>`
        +`<ellipse rx="${q(rx)}" ry="${q(ry)}" style="fill:${it.col};fill-opacity:.72;stroke:var(--outline);stroke-width:1.6"/>`
        +`<ellipse class="n" cx="${q(rx*.2)}" cy="${q(-ry*.24)}" rx="${q(rx*.34)}" ry="${q(ry*.2)}" style="fill:rgba(255,255,255,.35)"/>`
        +`</g>`;
    }
    return s;
  };
  SIZE.quantum2Orb=[150,150,150];

  // 3) quantum2Spin: 3D 전자 스핀(작은 팽이 / 자석)
  ART.quantum2Spin=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, cz=h*.5, r=Math.min(w,d)*.3;
    const deg=o.ang!==undefined?o.ang:(o.dir===-1?180:0);
    const a=rad(deg), vx=Math.sin(a), vz=Math.cos(a);
    const [sx,sy]=P(cx,cy,cz), dim=o.dim?1:0, op=dim?.36:1;
    let s=disc(cx,cy,2,r*.95,"rgba(20,30,50,.15)",NOL);
    const L1=r*1.55, L2=r*1.95;
    const tail=[cx-vx*L1,cy,cz-vz*L1], head=[cx+vx*L2,cy,cz+vz*L2];
    const [tx,ty]=P(...tail), [hx,hy]=P(...head);
    const g=Math.atan2(hy-ty,hx-tx), ah=11;
    const h1=[hx-Math.cos(g-.45)*ah,hy-Math.sin(g-.45)*ah];
    const h2=[hx-Math.cos(g+.45)*ah,hy-Math.sin(g+.45)*ah];
    const col=o.dir===-1||deg>90?"var(--sun-d)":"var(--acc)";
    s+=`<g opacity="${op}">`;
    // 뒤쪽 축
    s+=`<line class="i" x1="${q(tx)}" y1="${q(ty)}" x2="${q(sx)}" y2="${q(sy)}" style="stroke:${col};stroke-width:4"/>`;
    // 전자 본체 (자석 모드면 N/S 두 색)
    if(o.mag){
      const up=deg<=90;
      s+=`<circle cx="${q(sx)}" cy="${q(sy)}" r="${q(r)}" style="fill:${up?"#d9534f":"#3b7ddd"}"/>`
        +`<path class="n" d="M${q(sx-r)} ${q(sy)}A${q(r)} ${q(r)} 0 0 0 ${q(sx+r)} ${q(sy)}Z" style="fill:${up?"#3b7ddd":"#d9534f"}"/>`
        +`<circle class="i" cx="${q(sx)}" cy="${q(sy)}" r="${q(r)}" style="fill:none;stroke:var(--outline);stroke-width:1.9"/>`
        +`<text x="${q(sx)}" y="${q(sy-r*.42)}" font-size="11" style="fill:#fff">${up?"N":"S"}</text>`
        +`<text x="${q(sx)}" y="${q(sy+r*.48)}" font-size="11" style="fill:#fff">${up?"S":"N"}</text>`;
    } else {
      const m=o.dir===-1||deg>90?MAT.sun:MAT.acc;
      s+=`<circle cx="${q(sx)}" cy="${q(sy)}" r="${q(r)}" style="fill:${m[1]}"/>`
        +`<ellipse class="n" cx="${q(sx-r*.28)}" cy="${q(sy-r*.28)}" rx="${q(r*.32)}" ry="${q(r*.2)}" style="fill:rgba(255,255,255,.42)"/>`;
    }
    // 적도 회전 링
    if(o.ring!==0){
      const rot2=Math.atan2(hx-tx,ty-hy)*180/Math.PI;
      s+=`<g transform="translate(${q(sx)} ${q(sy)}) rotate(${q(rot2)})">`
        +`<ellipse class="i" rx="${q(r*1.28)}" ry="${q(r*.38)}" style="fill:none;stroke:var(--ink2);stroke-width:1.6;stroke-dasharray:5 3"/>`
        +`</g>`;
    }
    // 앞쪽 화살표
    s+=`<line class="i" x1="${q(sx)}" y1="${q(sy)}" x2="${q(hx)}" y2="${q(hy)}" style="stroke:${col};stroke-width:4.4"/>`
      +`<polygon points="${q(hx)},${q(hy)} ${q(h1[0])},${q(h1[1])} ${q(h2[0])},${q(h2[1])}" style="fill:${col};stroke:var(--outline);stroke-width:1.3"/>`;
    s+=`</g>`;
    if(o.bad) s+=ico("x","S",cx,cy,cz,r*1.7,"var(--bad)",4.2);
    return s;
  };
  SIZE.quantum2Spin=[96,96,130];
}

/* ═════════ 1. 기존 레슨 KEEP["atom"] 확장 (5단계 → 8단계) ═════════ */
{
  const E=n=>-13.6/(n*n), HC=1239.84;
  const fix=(x,n=2)=>Number(x.toFixed(n)).toString();
  const at=(x,z)=>[x,-x,z];
  const zOf=n=>20+22*(13.6+E(n));
  const waveH=(x0,y0,z0,len,cyc,amp,tone="sun")=>({p:seq(91,i=>[x0+len*i/90,y0-len*i/90,z0+amp*Math.sin(Math.PI*2*cyc*i/90)]),tone,over:1});
  const disk=(id,x,y,z,r,tone="acc")=>({id,x:x-r,y,z:z-r,w:2*r,d:6,h:2*r,tone,...WHEEL});

  // 6단계: 흡수선 (n=2에 있는 전자에 빛을 쏴서 딱 맞는 빛만 흡수!)
  const PH=[
    {nm:656,e:1.889,col:"#ea3434",name:"빨강 656",to:3},
    {nm:560,e:2.214,col:"#79c23b",name:"연두 560",to:0},
    {nm:486,e:2.550,col:"#00b7c9",name:"청록 486",to:4},
    {nm:434,e:2.856,col:"#6f58e8",name:"보라 434",to:5}
  ];
  // 7단계: 선 스펙트럼 (임의 두 계단 사이 뛰기)
  const band=nm=>nm<380?"자외선 (라이먼)":nm<=750?"가시광선 (발머)":"적외선 (파셴)";
  const bandCol=nm=>nm<380?"#9b6ef3":nm<455?"#6f58e8":nm<505?"#00b7c9":nm<700?"#ea3434":"#c96b4b";
  // 8단계: 별빛 분광 (수소, 헬륨, 나트륨의 대표 가시광선 파장 nm)
  const ELEM=[
    {name:"수소 (H)",lines:[410,434,486,656],cols:["#7b52d9","#5a6cf0","#00b7c9","#ea3434"],desc:"빨강(656 nm)과 청록(486 nm) 줄이 뚜렷해요."},
    {name:"헬륨 (He)",lines:[447,502,588,668],cols:["#5265e8","#20b98e","#f0b429","#d93838"],desc:"밝은 노랑(588 nm) 줄이 특징이에요."},
    {name:"나트륨 (Na)",lines:[589,590],cols:["#f4a825","#f09819"],desc:"노란빛 두 줄이 아주 가까이 붙어 있어요."}
  ];

  more(KEEP["atom"],{
    init:{ph:0,dn:1,lo:2,elPick:0},
    goals:[["딱 맞는 빛만 흡수해요",0],["계단 사이 파장 계산",1],["선 스펙트럼으로 원소 찾기",2]],
    steps:[
      {n:"흡수선",k:"직접 해보기",h:"딱 맞는 빛만 삼키고 올라가요",
       legend:"2층에 있는 전자에 여러 색의 빛을 쏘는 모습이에요.",
       b:`<p>전자가 올라갈 때는 <b>계단 간격과 딱 맞는 빛</b>만 삼켜요. 안 맞는 빛은 통과해요.</p>`,
       c:S=>{
         const p=PH[S.ph];
         return ctl(picks("비추는 빛 (nm)","ph",PH.map(x=>x.name),S.ph))
           +`<p>${fix(p.e,2)} eV. ${p.to?`2층→<b>${p.to}층</b> 점프! 이 색이 빠져 검은 <b>흡수선</b>이 돼요.`:"맞는 윗층이 없어 전자는 그대로고 빛은 지나가요."}</p>`;
       },
       r:`태양 빛의 검은 줄은 태양 겉기체가 자기 계단에 맞는 빛을 삼킨 흔적이에요.`,
       hud:S=>{ const p=PH[S.ph]; return [["빛 에너지",fix(p.e,2)+" eV",0],["전자 이동",p.to?`2층 → ${p.to}층`:"안 올라감",1]]; },
       scene:S=>{
         const p=PH[S.ph], end=k=>-28+24*k;
         const W=seq(5,i=>({p:[at(-88,zOf(i+1)),at(end(i+1),zOf(i+1))],tone:i+1===(p.to||2)?"sun":"solid"}));
         const curN=p.to||2, ex=end(curN);
         const B=[disk("electron",ex,-ex-3,zOf(curN),8)];
         W.push(waveH(-185,185,zOf(2),88,3.2,14,p.to?"sun":"acc"));
         if(p.to) W.push({p:[at(-24,zOf(2)),at(-24,zOf(p.to))],tone:"acc",over:1,arrow:1});
         else W.push(waveH(62,-62,zOf(2),115,4,14,"acc"));
         return {B,W,L:[
           {id:"absIn",x:-145,y:145,z:zOf(2),dy:-34,text:p.name,tone:"sun"},
           {id:"absLv",x:ex,y:-ex,z:zOf(curN),dy:-30,text:p.to?`n = ${p.to}로 점프!`:"n = 2 그대로",tone:p.to?"ok":"mute"},
           ...(p.to?[]:[{id:"absOut",x:120,y:-120,z:zOf(2),dy:32,text:"그냥 통과",tone:"mute"}])
         ],V:[at(-190,zOf(5)+20),at(175,zOf(1)-10)]};
       }},
      {n:"선 스펙트럼",k:"직접 해보기",h:"아무 계단이나 뛰어 보아요",
       legend:SIM,
       b:`<p>수소는 <b>자외선·가시광선·적외선</b>을 내요. 두 층을 골라 봐요.</p>`,
       c:S=>{
         const lo=S.lo, hi=lo+S.dn, dE=E(hi)-E(lo), lam=Math.round(HC/dE);
         return ctl(pickN("도착층","lo",[1,2,3],lo,"층")+pickN("출발 높이","dn",[1,2],S.dn,"칸 위"))
           +`<p>n=${hi} → ${lo}, ΔE = ${fix(dE,2)} eV → <b>${num(lam)} nm</b> (${band(lam)}).</p>`;
       },
       r:`띄엄띄엄 나타나는 이런 빛의 줄을 선 스펙트럼이라고 해요.`,
       hud:S=>{
         const lo=S.lo, hi=lo+S.dn, dE=E(hi)-E(lo), lam=Math.round(HC/dE);
         return [["에너지 차",fix(dE,2)+" eV",0],["파장",num(lam)+" nm",1],["영역",band(lam).split(" ")[0],0]];
       },
       scene:S=>{
         const lo=S.lo, hi=lo+S.dn, dE=E(hi)-E(lo), lam=Math.round(HC/dE);
         const end=k=>-24+24*k;
         const W=seq(5,i=>({p:[at(-92,zOf(i+1)),at(end(i+1),zOf(i+1))],tone:i+1===hi?"sun":i+1===lo?"acc":"solid"}));
         const B=[disk("electron",end(lo),-end(lo)-3,zOf(lo),8)];
         W.push({p:[at(-32,zOf(hi)),at(-32,zOf(lo))],tone:"acc",over:1,arrow:1});
         const cyc=Math.max(1.5,Math.min(7,1800/lam));
         W.push(waveH(58,-58,(zOf(hi)+zOf(lo))/2,130,cyc,16,"sun"));
         return {B,W,L:[
           {id:"spHi",x:-125,y:125,z:zOf(hi),dy:-22,text:`출발 n=${hi}`,tone:"sun"},
           {id:"spLo",x:-125,y:125,z:zOf(lo),dy:26,text:`도착 n=${lo}`,tone:"ok"},
           {id:"spW",x:122,y:-122,z:(zOf(hi)+zOf(lo))/2,dy:-36,text:`${num(lam)} nm`,tone:"sun"}
         ],V:[at(-150,zOf(5)+25),at(185,zOf(1)-15)]};
       }},
      {n:"별빛 분광",k:"직접 해보기",h:"빛의 줄무늬는 원소의 지문이에요",
       legend:"대표적인 가시광선 방출선의 위치를 단순하게 그렸어요.",
       b:`<p>원소마다 계단 높이가 달라 <b>빛의 줄무늬</b>도 달라요. 별빛만 보고 원소를 찾아요.</p>`,
       c:S=>{
         const el=ELEM[S.elPick];
         return ctl(picks("원소","elPick",["수소","헬륨","나트륨"],S.elPick))
           +`<p><b>${el.name}</b>: ${el.desc}</p>`;
       },
       r:`줄무늬로 물질 성분을 정밀하게 분석하는 분광은 분석화학(analysis) 앱에서 이어서 다뤄요.`,
       hud:S=>[["원소",ELEM[S.elPick].name,1],["대표 줄 수",ELEM[S.elPick].lines.length+"줄",0]],
       scene:S=>{
         const el=ELEM[S.elPick];
         const scr=part("pad","board",0,0,{w:380,d:90,h:12,m:"navy"});
         const B=[scr], L=[under(scr,"400 nm (보라)  ←   파장   →  700 nm (빨강)")];
         const W=[];
         el.lines.forEach((nm,i)=>{
           const x=-160+(nm-390)/300*320;
           B.push({id:"ln"+i,x:x-6,y:-32,z:12,w:12,d:64,h:96,tone:nm>610?"bad":nm>550?"sun":"acc",grow:1,delay:i*50});
         });
         const topX=-160+(el.lines[0]-390)/300*320;
         const endX=-160+(el.lines.at(-1)-390)/300*320;
         L.push({id:"elNm",x:0,y:0,z:205,dy:-20,text:`${el.name} 스펙트럼`,tone:"sun"});
         if(Math.abs(endX-topX)>70){
           L.push({id:"l1",x:topX,y:45,z:108,dy:0,text:el.lines[0]+" nm",tone:"mute"});
           L.push({id:"l2",x:endX,y:-45,z:108,dy:0,text:el.lines.at(-1)+" nm",tone:"mute"});
         } else {
           L.push({id:"l1",x:topX,y:32,z:108,dy:0,text:"589·590 nm",tone:"mute"});
         }
         return {B,W,L,V:[[-200,-60,225],[200,60,0]]};
       }}
    ]
  });
}

/* ═════════ 2. BOX_ (상자 속 입자, 7단계) ═════════ */
const BOX_=(()=>{
  // 전자 1D 무한 퍼텐셜 우물: E_n = n² * h² / (8 m_e L²)
  // C0 = h² / (8 m_e e) * 1e18 = 0.37603 eV·nm²
  const C0=0.37603;
  const En=(n,L)=>n*n*C0/(L*L);
  const fix=(x,d=2)=>Number(x.toFixed(d)).toString();
  // 양자점 모형 (반도체 밴드갭 1.75 eV + 구속 에너지 7.5 / d² eV)
  const QDS=[
    {d:2.5,name:"2.5 nm",col:"#4f6ef7",cname:"파랑"},
    {d:3.2,name:"3.2 nm",col:"#1cb5c9",cname:"청록"},
    {d:4.0,name:"4.0 nm",col:"#49b96f",cname:"초록"},
    {d:5.0,name:"5.0 nm",col:"#f09b2c",cname:"주황"},
    {d:6.0,name:"6.0 nm",col:"#e6483f",cname:"빨강"}
  ];
  const qdE=d=>1.75+7.5/(d*d), qdNm=d=>Math.round(1239.84/qdE(d));
  const at=(x,z)=>[x,-x,z];
  const wellScene=(L,n,ph,showProb,zBase=90)=>{
    const span=Math.round(120+L*70), half=span/2;
    const B=[
      {id:"wL",x:-half-20,y:-24,z:0,w:20,d:48,h:195,tone:"dark"},
      {id:"wR",x:half,y:-24,z:0,w:20,d:48,h:195,tone:"dark"},
      part("pad","floor",0,0,{w:span,d:54,h:8,m:"steel"})
    ];
    const amp=68*Math.cos(ph);
    const W=[{p:[[-half,0,zBase],[half,0,zBase]],tone:"mute",over:1}];
    if(showProb){
      W.push({p:seq(121,i=>{ const u=i/120; return [-half+span*u,0,12+135*Math.sin(Math.PI*n*u)**2]; }),tone:"sun",over:1});
    } else {
      W.push({p:seq(121,i=>{ const u=i/120; return [-half+span*u,0,zBase+amp*Math.sin(Math.PI*n*u)]; }),tone:"acc",over:1});
    }
    const ex=-half+span/(2*n), ez=showProb?12+135:zBase+amp;
    B.push({id:"el",x:ex-8,y:-3,z:Math.max(16,ez-8),w:16,d:6,h:16,tone:"sun",...WHEEL});
    return {B,W,half,span};
  };

  return {
    id:"particlebox",
    title:"상자 속 입자",
    sub:"좁은 상자에 전자를 가두면 왜 에너지가 계단처럼 딱딱 끊어질까요?",
    legend:SIM,
    key:"상자 속 입자 정상파 무한 퍼텐셜 우물 영점 에너지 양자점",
    init:()=>({step:0,n:1,L:1.0,ph:0,qd:2,zMode:1,wellW:1}),
    enter:S=>{ S.ph=0; },
    acts:{wave:(S,dt)=>{ S.ph+=dt*3.4; }},
    goals:[["갇힌 물결은 정상파",0],["허용되는 파장과 마디",1],["n²으로 커지는 에너지",2],["좁힐수록 커지는 에너지",3],["바닥에도 남은 영점 에너지",4],["양자점의 크기와 색",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["상태","양 끝이 고정됨",0],["파동","정상파",1]];
      if(s===1) return [["층 n",String(S.n),0],["파장 λ",fix(2/S.n,2)+" nm",1],["마디 수",(S.n-1)+"개",0]];
      if(s===2) return [["층 n",String(S.n),0],["에너지 Eₙ",fix(En(S.n,1),2)+" eV",1],["바닥의",S.n*S.n+"배",0]];
      if(s===3) return [["상자 너비 L",fix(S.L,1)+" nm",0],["바닥 에너지",fix(En(1,S.L),2)+" eV",1]];
      if(s===4) return [["방식",S.zMode?"양자 전자":"고전 구슬",0],["최소 에너지",S.zMode?fix(En(1,1),2)+" eV":"0 eV",1]];
      if(s===5){ const q=QDS[S.qd]; return [["양자점 지름",q.name,0],["빛 색",`${q.cname} (${qdNm(q.d)} nm)`,1]]; }
      const q=QDS[[0,2,4][S.wellW]];
      return [["우물 너비",q.name,0],["나오는 빛",q.cname,1]];
    },
    steps:[
      {n:"갇힌 물결",k:"개념",h:"양 끝이 막히면 정해진 물결만 살아요",
       legend:"양쪽 벽이 아주 높아 전자가 빠져나갈 수 없는 상자예요.",
       b:`<p>기타 줄을 튕기면 양 끝이 묶여 있어서 딱 맞는 모양으로만 흔들려요. 이런 물결을 <b>정상파</b>라고 해요.</p><p>전자를 좁은 상자에 가두면 전자의 물질파도 벽에서 0이 되어야 해요. 그래서 아무 물결이나 못 들어가요.</p>`,
       r:`상자 바깥으로 절대 못 나가는 이상적인 모형을 무한 퍼텐셜 우물이라고 해요. 양자역학에서 가장 기본이 되는 상자예요.`,
       scene:()=>{
         const {B,W}=wellScene(1.2,1,0,0,98);
         return {B,W,L:[{id:"b1",x:-115,y:0,z:195,dy:-28,text:"단단한 벽",tone:"mute"},under(B[2],"반파장 1개 (정상파)",{tone:"sun"})],V:[[-160,0,210],[160,0,0]]};
       }},
      {n:"허용 파장",k:"직접 해보기",h:"반파장이 정수 개 딱 들어가요",
       legend:"상자 너비 L = 1.0 nm예요. 재생으로 정상파 흔들림을 볼 수 있어요.",
       b:`<p>너비 L인 상자엔 반파장이 정수 개만 맞아요. 파장은 <b>λ = 2L ÷ n</b>뿐이에요.</p>`,
       c:S=>ctl(pickN("반파장 수 n","n",[1,2,3,4],S.n,"")+GAP+playBtn("wave","물결 흔들기",16))
         +`<p>파장 <b>${fix(2/S.n,2)} nm</b>, 안쪽 마디 <b>${S.n-1}개</b>예요.</p>`,
       r:`마디에선 전자를 찾을 확률이 0이에요. 파동이라서 나타나는 성질이에요.`,
       scene:S=>{
         const {B,W}=wellScene(1.2,S.n,S.ph,0,98);
         return {B,W,L:[{id:"wl",x:0,y:0,z:176,dy:-26,text:`n = ${S.n} · λ = ${fix(2/S.n,2)} nm`,tone:"sun"}],V:[[-160,0,210],[160,0,0]]};
       }},
      {n:"에너지 계산",k:"직접 해보기",h:"계단이 n²으로 껑충 넓어져요",
       legend:"L = 1.0 nm 상자에 갇힌 전자의 실제 계산값이에요.",
       b:`<p>상자 속 에너지는 <b>Eₙ = n²h² ÷ 8mL²</b>예요. 전자를 직접 올려 보세요.</p>`,
       c:S=>ctl(pickN("전자를 올릴 계단 n","n",[1,2,3,4],S.n,"층"))
         +`<p>E${S.n} = ${S.n}² × 0.376 ≈ <b>${fix(En(S.n,1),2)} eV</b>예요. ${S.n===1?"바닥이 약 0.38 eV예요.":"위로 갈수록 간격이 넓어져요."}</p>`,
       r:`수소는 위로 갈수록 좁아지지만, 상자는 반대로 간격이 3, 5, 7배로 넓어져요.`,
       scene:S=>{
         const zOf=k=>16+k*k*11.5;
         const B=[
           {id:"wL",x:-125,y:-22,z:0,w:18,d:44,h:215,tone:"dark"},
           {id:"wR",x:107,y:-22,z:0,w:18,d:44,h:215,tone:"dark"}
         ];
         const W=seq(4,i=>{ const k=i+1; return {p:[[-107,0,zOf(k)],[107,0,zOf(k)]],tone:k===S.n?"sun":"solid",over:1}; });
         W.push({p:seq(81,i=>{ const u=i/80; return [-107+214*u,0,zOf(S.n)+14*Math.sin(Math.PI*S.n*u)]; }),tone:"acc",over:1});
         B.push({id:"el",x:-8,y:-3,z:zOf(S.n)-8,w:16,d:6,h:16,tone:"sun",...WHEEL});
         return {B,W,L:[
           {id:"enL",x:-165,y:0,z:zOf(S.n),dy:0,text:`n = ${S.n}`,tone:"sun"},
           {id:"enR",x:175,y:0,z:zOf(S.n),dy:0,text:`${fix(En(S.n,1),2)} eV`,tone:"ok"}
         ],V:[[-190,0,225],[195,0,0]]};
       }},
      {n:"상자 너비",k:"직접 해보기",h:"상자를 좁히면 에너지가 크게 뛰어요",
       legend:"n = 1 바닥 상태 전자의 에너지를 L에 따라 계산했어요.",
       b:`<p>에너지 식의 분모에 <b>L²</b>이 있어요. 상자를 좁게 만들면 전자의 물결이 더 꽉 눌려서 에너지가 확 올라가요.</p>`,
       c:S=>ctl(range("상자 너비 L","L",S.L,0.5,2.0,0.1,fix(S.L,1)+" nm","0.5 nm (좁음)","2.0 nm (넓음)"))
         +`<p>바닥 에너지는 <b>${fix(En(1,S.L),2)} eV</b>예요. ${S.L<=0.7?"너비가 반으로 줄면 에너지는 4배가 돼요!":S.L>=1.6?"넓을수록 물결이 느슨해져 에너지가 아주 작아져요.":"상자를 더 좁히거나 넓혀 보세요."}</p>`,
       r:`전자를 좁은 곳에 가둘수록 더 세게 요동쳐요. 이 성질은 3장에서 배우는 불확정성 원리와도 이어져요.`,
       scene:S=>{
         const {B,W}=wellScene(S.L,1,0,0,90);
         const bar=part("bar","eb",230,0,{w:54,d:54,h:Math.max(8,En(1,S.L)*115),m:S.L<0.8?"bad":"sun",grow:1});
         return {B:[...B,bar],W,L:[
           {id:"wTxt",x:0,y:0,z:196,dy:-24,text:`너비 ${fix(S.L,1)} nm`,tone:"mute"},
           above(bar,`${fix(En(1,S.L),2)} eV`,{tone:S.L<0.8?"bad":"sun"})
         ],V:[[-170,0,215],[260,0,210]]};
       }},
      {n:"영점 에너지",k:"직접 해보기",h:"바닥에서도 0이 아니에요",
       legend:"L = 1.0 nm 상자에서 고전 구슬과 양자 전자를 비교했어요.",
       b:`<p>고전 구슬은 바닥에서 0으로 멈춰요. 하지만 양자 전자는 <b>n = 0이 될 수 없어요</b>.</p>`,
       c:S=>ctl(picks("입자","zMode",["고전 구슬","양자 전자"],S.zMode))
         +`<p>${S.zMode?"n = 0이면 물결이 사라져요. 최소 <b>0.38 eV</b>가 남아요.":"고전 구슬은 바닥에서 속력과 에너지가 0이에요."}</p>`,
       r:`바닥에서도 남는 최소 에너지를 영점 에너지라고 해요. 식혀도 안 멈춰요.`,
       scene:S=>{
         const B=[
           {id:"wL",x:-135,y:-22,z:0,w:18,d:44,h:175,tone:"dark"},
           {id:"wR",x:117,y:-22,z:0,w:18,d:44,h:175,tone:"dark"},
           part("pad","floor",0,0,{w:234,d:54,h:8,m:"steel"})
         ];
         const W=[{p:[[-117,0,10],[117,0,10]],tone:"mute",over:1}];
         if(S.zMode){
           W.push({p:seq(81,i=>[-117+234*i/80,0,58+52*Math.sin(Math.PI*i/80)]),tone:"acc",over:1});
           B.push({id:"el",x:-9,y:-3,z:102,w:18,d:6,h:18,tone:"sun",...WHEEL});
         } else {
           B.push({id:"el",x:-9,y:-3,z:10,w:18,d:6,h:18,tone:"acc",...WHEEL});
         }
         return {B,W,L:[
           {id:"zL",x:0,y:0,z:S.zMode?132:56,dy:-28,text:S.zMode?"최소 E₁ = 0.38 eV":"에너지 0 (정지)",tone:S.zMode?"sun":"ok"}
         ],V:[[-155,0,190],[155,0,0]]};
       }},
      {n:"양자점 색",k:"직접 해보기",h:"크기만으로 빛의 색을 바꿔요",
       legend:"반도체 나노 결정의 구속 모형으로 계산한 예시예요.",
       b:`<p><b>양자점</b>은 전자를 가두는 수 nm 반도체 알갱이예요. 크기를 바꿔 색을 골라 봐요.</p>`,
       c:S=>{
         const q=QDS[S.qd];
         return ctl(picks("양자점 지름 (nm)","qd",QDS.map(x=>String(x.d)),S.qd))
           +`<p><b>${fix(qdE(q.d),2)} eV → ${qdNm(q.d)} nm (${q.cname})</b>. ${S.qd<2?"작을수록 파란빛이 나와요.":S.qd>2?"클수록 빨간빛이 나와요.":"중간 크기라 초록빛이에요."}</p>`;
       },
       r:`같은 재료라도 크기만 조절해 색을 바꿔요. QLED 화면에 쓰여요.`,
       scene:S=>{
         const q=QDS[S.qd], sc=.48+S.qd*.14;
         const dot=part("quantum2Orb","qd",-115,0,{kind:"qd",sc,col:q.col,txt:q.name});
         const bar=part("bar","eb",170,0,{w:64,d:64,h:Math.round(qdE(q.d)*54),m:S.qd<2?"acc":S.qd===2?"green":S.qd===3?"sun":"bad",grow:1});
         const W=[{p:seq(61,i=>[-25+140*i/60,0,78+14*Math.sin(Math.PI*2*(3.8-S.qd*.45)*i/60)]),tone:"sun",over:1}];
         return {B:[dot,bar],W,L:[
           under(dot,`양자점 ${q.name}`),
           above(bar,`${q.cname} ${qdNm(q.d)} nm`,{tone:"sun"})
         ],V:[[-200,0,180],[220,0,180]]};
       }},
      {n:"반도체 우물",k:"직접 해보기",h:"얇은 층을 쌓아 빛의 색을 설계해요",
       legend:"우물 폭에 따라 방출 색이 달라지는 원리를 단순하게 그렸어요.",
       b:`<p>반도체 층을 나노미터 두께로 샌드위치처럼 쌓으면 전자가 갇히는 <b>양자 우물</b>이 돼요. LED와 레이저가 이 원리로 색을 맞춰요.</p>`,
       c:S=>{
         const idx=[0,2,4][S.wellW], q=QDS[idx];
         return ctl(picks("우물 층 두께","wellW",["얇게 (파랑)","중간 (초록)","두껍게 (빨강)"],S.wellW))
           +`<p>우물을 ${["얇게 만들면 에너지 간격이 커져 파란빛","중간 두께로 맞추면 초록빛","두껍게 만들면 간격이 좁아져 빨간빛"][S.wellW]}이 나와요.</p>`;
       },
       r:`반도체에서 전자가 흐르고 다이오드와 트랜지스터가 작동하는 자세한 원리는 회로(circuit) 앱에서 이어서 다뤄요.`,
       scene:S=>{
         const idx=[0,2,4][S.wellW], q=QDS[idx], tw=[26,44,64][S.wellW];
         const c1=part("pad","s1",-140,0,{w:70,d:96,h:120,m:"navy"});
         const mid=part("pad","sm",0,0,{w:tw,d:96,h:120,m:S.wellW===0?"acc":S.wellW===1?"green":"bad"});
         const c2=part("pad","s2",140,0,{w:70,d:96,h:120,m:"navy"});
         const scr=part("monitor","mon",265,0,{w:92,d:48,h:96,icon:"bolt",c:q.col});
         return {B:[c1,mid,c2,scr],W:[{...link(c2,scr),flow:go2(1.2,S.wellW===0?"acc":S.wellW===1?"green":"bad",2)}],L:[
           under(c1,"바깥 반도체"),
           above(mid,`우물 (${q.cname})`,{tone:"sun"}),
           under(scr,"LED 빛")
         ],V:[[-190,0,155],[320,0,130]]};
       }}
    ]
  };
})();

/* ═════════ 3. OSC (양자 용수철, 7단계) ═════════ */
const OSC=(()=>{
  const H=6.62607015e-34, EV=1.602176634e-19, C=2.99792458e8;
  const fix=(x,d=2)=>Number(x.toFixed(d)).toString();
  // 진동수 f (단위: 10^13 Hz) -> hf (eV)
  const hfEV=f13=>H*f13*1e13/EV;
  const MOLS=[
    {name:"일산화탄소 (CO)",f:6.43,a:"C",b:"O",m1:"navy",m2:"bad"},
    {name:"염화수소 (HCl)",f:8.66,a:"H",b:"Cl",m1:"acc",m2:"green"},
    {name:"수소 분자 (H₂)",f:12.48,a:"H",b:"H",m1:"acc",m2:"acc"}
  ];
  // 에르미트 다항식 H_n(u)와 정규화 확률 밀도 |ψ_n(u)|²
  const fact=n=>{ let r=1; for(let i=2;i<=n;i++) r*=i; return r; };
  const hermite=(n,u)=>{
    if(n===0) return 1;
    if(n===1) return 2*u;
    let h0=1, h1=2*u;
    for(let k=2;k<=n;k++){ const h2=2*u*h1-2*(k-1)*h0; h0=h1; h1=h2; }
    return h1;
  };
  const psi2=(n,u)=>{
    const h=hermite(n,u);
    return (h*h*Math.exp(-u*u))/(Math.pow(2,n)*fact(n)*Math.sqrt(Math.PI));
  };
  const QNS=[0,1,2,4,8];

  return {
    id:"qosc",
    title:"양자 용수철",
    sub:"용수철 위에서 흔들리는 입자는 에너지 계단 간격이 모두 똑같아요.",
    legend:SIM,
    key:"양자 조화 진동자 용수철 영점 에너지 적외선 분자 진동 에르미트",
    init:()=>({step:0,n:0,f:6,mol:0,scale:0,qn:0,ph:0}),
    enter:S=>{ S.ph=0; },
    acts:{osc:(S,dt)=>{ S.ph+=dt*4; }},
    goals:[["용수철 위의 입자",0],["똑같은 계단 간격 hf",1],["바닥의 영점 에너지 ½hf",2],["분자 진동과 적외선",3],["큰 용수철이 매끄러운 까닭",5],["고전과 양자 확률 비교",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["운동","제자리 왕복",0],["모형","조화 진동자",1]];
      if(s===1){ const de=hfEV(6); return [["계단 n",String(S.n),0],["에너지",(S.n+0.5)+" hf",1],["간격 ΔE",fix(de,2)+" eV",0]]; }
      if(s===2){ const de=hfEV(S.f); return [["진동수 f",S.f+"×10¹³ Hz",0],["영점 에너지 ½hf",fix(de/2,3)+" eV",1]]; }
      if(s===3){ const m=MOLS[S.mol], de=hfEV(m.f), um=C/(m.f*1e13)*1e6; return [["간격 hf",fix(de,2)+" eV",1],["흡수 빛",fix(um,2)+" μm (적외선)",0]]; }
      if(s===4){ const de=hfEV(S.f); return [["간격 hf",fix(de,2)+" eV",1],["E"+S.n,fix((S.n+.5)*de,2)+" eV",0]]; }
      if(s===5) return S.scale?[["진동수","2 Hz",0],["한 칸 간격","1.3×10⁻³³ J",1]]:[["진동수","6.4×10¹³ Hz",0],["한 칸 간격","0.27 eV",1]];
      const n=QNS[S.qn];
      return [["상태 n",String(n),0],["가장 흔한 곳",n===0?"한가운데":"점점 양 끝쪽",1]];
    },
    steps:[
      {n:"용수철 입자",k:"개념",h:"제자리로 돌아오려는 힘 속의 입자",
       legend:"양쪽으로 당겨도 가운데로 끌어당기는 모형이에요.",
       b:`<p>그네나 용수철에 매달린 추는 밀면 늘 제자리로 돌아와요. 이런 움직임을 <b>조화 진동자</b>라고 해요.</p><p>분자 속 두 원자도 보이지 않는 용수철로 이어진 것처럼 떨어요. 양자 세계에서는 이 진동 에너지도 계단처럼 끊어져요.</p>`,
       r:`어떤 물체든 안정한 자리 근처에서 아주 작게 흔들릴 때는 용수철 모형으로 잘 설명돼요.`,
       scene:()=>{
         const sp=part("quantum2Coil","sp",-120,0,{amp:.2,m:"acc",txt:"e⁻"});
         const ml=part("quantum2Coil","ml",140,0,{w:190,d:76,h:96,mode:"mol",amp:.35,m:"acc",m2:"sun",txt:"C",txt2:"O"});
         return {B:[sp,ml],L:[under(sp,"용수철 입자"),under(ml,"분자 진동")],V:[[-180,0,180],[240,0,120]]};
       }},
      {n:"같은 간격",k:"직접 해보기",h:"계단 간격이 늘 hf로 같아요",
       legend:"진동수 f = 6×10¹³ Hz(hf ≈ 0.25 eV)일 때의 계단이에요.",
       b:`<p>양자 용수철의 에너지는 <b>Eₙ = (n + ½)hf</b>예요. 전자를 직접 올려 보세요.</p>`,
       c:S=>ctl(pickN("계단 번호 n","n",[0,1,2,3,4],S.n,""))
         +`<p><b>${S.n+0.5} hf</b> (${fix((S.n+.5)*hfEV(6),2)} eV). ${S.n===0?"n = 0부터 시작해요.":"어느 층이나 간격이 <b>1 hf</b>로 같아요."}</p>`,
       r:`수소는 좁아지고 상자는 넓어지지만, 용수철만 간격이 똑같아요.`,
       scene:S=>{
         const zOf=k=>24+k*38;
         const sp=part("quantum2Coil","sp",-185,0,{amp:-.4+S.n*.22,m:"acc",txt:"n="+S.n});
         const W=[
           {p:seq(61,i=>{ const u=(i-30)/30; return [105+u*120,0,10+u*u*195]; }),tone:"mute",over:1},
           ...seq(5,k=>{ const hw=Math.sqrt((zOf(k)-10)/195)*120; return {p:[[105-hw,0,zOf(k)],[105+hw,0,zOf(k)]],tone:k===S.n?"sun":"solid",over:1}; })
         ];
         const B=[sp,{id:"el",x:97,y:-3,z:zOf(S.n)-8,w:16,d:6,h:16,tone:"sun",...WHEEL}];
         return {B,W,L:[
           under(sp,"용수철 상태"),
           {id:"lvL",x:255,y:0,z:zOf(S.n),dy:0,text:`n=${S.n} (${S.n+0.5}hf)`,tone:"sun"}
         ],V:[[-235,0,210],[295,0,0]]};
       }},
      {n:"바닥 에너지",k:"직접 해보기",h:"n = 0에도 ½hf가 남아요",
       legend:SIM,
       b:`<p>가장 낮은 n = 0 계단도 에너지가 0이 아니라 <b>½hf</b>예요. 진동수가 높을수록 바닥 에너지도 커져요.</p>`,
       c:S=>ctl(range("진동수 f","f",S.f,2,12,1,S.f+"×10¹³ Hz","느리게","빠르게"))
         +`<p>바닥의 <b>영점 에너지</b>는 <b>${fix(hfEV(S.f)/2,3)} eV</b>예요. ${S.f>=10?"용수철이 뻣뻣할수록 바닥에서도 세게 떨어요.":"온도를 낮춰도 이 바닥 아래로는 내려갈 수 없어요."}</p>`,
       r:`그래서 액체 헬륨은 일반 대기압에서 절대영도 가까이 식혀도 영점 진동 때문에 고체로 얼지 않아요.`,
       scene:S=>{
         const z0=18+S.f*10;
         const sp=part("quantum2Coil","sp",-130,0,{amp:-.25,m:"sun",txt:"½hf"});
         const bar=part("bar","zp",115,0,{w:64,d:64,h:Math.max(12,S.f*14),m:"acc",grow:1});
         const W=[{p:[[45,0,10],[185,0,10]],tone:"bad",over:1}];
         return {B:[sp,bar],W,L:[
           under(sp,"n = 0 바닥"),
           above(bar,`½hf = ${fix(hfEV(S.f)/2,3)} eV`,{tone:"sun"}),
           under(bar,"에너지 0선 위")
         ],V:[[-190,0,190],[180,0,190]]};
       }},
      {n:"분자 진동",k:"직접 해보기",h:"분자는 적외선을 먹고 떨어요",
       legend:"대표적인 이원자 분자의 진동수로 계산한 값이에요.",
       b:`<p>분자 진동의 계단 간격 <b>hf</b>는 <b>적외선</b> 빛의 에너지와 딱 맞아요.</p>`,
       c:S=>{
         const m=MOLS[S.mol], de=hfEV(m.f), um=C/(m.f*1e13)*1e6;
         return ctl(picks("분자","mol",["CO","HCl","H₂"],S.mol)+GAP+playBtn("osc","진동 보기",16))
           +`<p>간격 <b>${fix(de,2)} eV</b>, 파장 <b>${fix(um,2)} μm</b> 적외선을 흡수해요.</p>`;
       },
       r:`대기 속 이산화탄소가 적외선을 흡수하는 것도 분자 진동 계단 덕분이에요.`,
       scene:S=>{
         const m=MOLS[S.mol], amp=Math.sin(S.ph)*.85;
         const ml=part("quantum2Coil","ml",45,0,{w:210,d:80,h:104,mode:"mol",amp,m:m.m1,m2:m.m2,txt:m.a,txt2:m.b});
         const W=[{p:seq(61,i=>[-240+150*i/60,0,58+14*Math.sin(Math.PI*2*(m.f/3)*i/60+S.ph)]),tone:"bad",over:1}];
         return {B:[ml],W,L:[
           {id:"irL",x:-165,y:0,z:85,dy:-26,text:"적외선 빛",tone:"bad"},
           under(ml,`${m.name} · ${fix(hfEV(m.f),2)} eV`,{tone:"sun"})
         ],V:[[-250,0,130],[170,0,0]]};
       }},
      {n:"간격 계산",k:"직접 해보기",h:"진동수와 층으로 에너지를 구해요",
       legend:SIM,
       b:`<p>진동수 f와 계단 번호 n을 함께 바꿔 보며 <b>Eₙ = (n + ½)hf</b> 값을 직접 계산해 봐요.</p>`,
       c:S=>{
         const de=hfEV(S.f), en=(S.n+.5)*de;
         return ctl(range("진동수 f","f",S.f,2,12,1,S.f+"×10¹³ Hz","2","12")+pickN("계단 n","n",[0,1,2,3],S.n,""))
           +`<p>(${S.n} + 0.5) × ${fix(de,2)} eV = <b>${fix(en,2)} eV</b>. 진동수가 두 배면 계단 간격도 정확히 두 배예요.</p>`;
       },
       scene:S=>{
         const de=hfEV(S.f), B=seq(4,k=>part("bar","ob"+k,-150+k*100,0,{w:62,d:62,h:Math.max(10,(k+.5)*de*95),m:k===S.n?"sun":"acc",grow:1}));
         return {B,L:[
           above(B[S.n],`n=${S.n} · ${fix((S.n+.5)*de,2)} eV`,{tone:"sun"}),
           ...B.map((b,k)=>under(b,"n="+k))
         ],V:[[-180,0,210],[180,0,210]]};
       }},
      {n:"큰 용수철",k:"직접 해보기",h:"큰 용수철이 매끄러운 까닭",
       legend:"에너지 0.01 J인 2 Hz 용수철과 CO 분자를 비교했어요.",
       b:`<p>책상 위 용수철에도 E = (n + ½)hf가 통해요. 왜 계단처럼 안 보일까요?</p>`,
       c:S=>ctl(picks("용수철","scale",["분자 용수철","책상 용수철"],S.scale))
         +`<p>${S.scale?"한 칸이 <b>1.3×10⁻³³ J</b>뿐이에요. 0.01 J이면 n ≈ <b>7.5×10³⁰</b>이라 매끄러워요.":"분자는 진동수가 높아 0.27 eV 간격이 뚜렷해요."}</p>`,
       r:`h가 6.63×10⁻³⁴ J·s로 아주 작아 큰 물체에선 계단이 안 보여요.`,
       scene:S=>{
         const sp=part("quantum2Coil","sp",-160,0,{w:S.scale?116:74,d:S.scale?116:74,h:S.scale?175:125,m:S.scale?"steel":"acc",txt:S.scale?"2Hz":"CO"});
         const cnt=S.scale?18:4;
         const W=seq(cnt,i=>({p:[[20,0,18+i*(155/(cnt-1))],[220,0,18+i*(155/(cnt-1))]],tone:S.scale?"mute":"sun",over:1}));
         return {B:[sp],W,L:[
           under(sp,S.scale?"큰 용수철":"분자"),
           {id:"scL",x:120,y:0,z:188,dy:-24,text:S.scale?"계단이 너무 촘촘해요":"계단 간격이 뚜렷해요",tone:S.scale?"mute":"sun"}
         ],V:[[-210,0,200],[240,0,0]]};
       }},
      {n:"분포 비교",k:"직접 해보기",h:"바닥은 가운데, 큰 n은 양 끝",
       legend:"파란 선은 양자 확률 |ψₙ|², 노란 선은 같은 에너지의 고전 확률이에요.",
       b:`<p>고전 용수철은 <b>양 끝</b>에서 오래 머물러요. 양자 용수철과 n별로 비교해 봐요.</p>`,
       c:S=>{
         const n=QNS[S.qn];
         return ctl(picks("양자수 n","qn",QNS.map(String),S.qn))
           +`<p>${n===0?"바닥(n = 0)은 <b>한가운데</b>가 가장 높아요. 고전과 반대예요!":n<4?`봉우리가 <b>${n+1}개</b>로 나뉘고 양 끝이 커져요.`:"n이 크면 양 끝 봉우리가 높아져 고전 U자와 닮아요."}</p>`;
       },
       r:`n이 아주 커지면 양자 평균이 고전과 닮아 가요(대응 원리).`,
       scene:S=>{
         const n=QNS[S.qn], turn=Math.sqrt(2*n+1), uMax=Math.max(3.2,turn+1.4), span=380, k=n>=4?340:240;
         const qPts=seq(141,i=>{
           const u=-uMax+2*uMax*i/140;
           return [-span/2+span*i/140,0,16+psi2(n,u)*k];
         });
         const cPts=[];
         for(let i=1;i<100;i++){
           const u=-turn*.96+2*turn*.96*i/100;
           const x=(u/uMax)*(span/2);
           const pCl=1/(Math.PI*Math.sqrt(Math.max(.04,turn*turn-u*u)));
           cPts.push([x,0,16+Math.min(185,pCl*k)]);
         }
         const B=[part("pad","axis",0,0,{w:400,d:36,h:8,m:"steel"})];
         const W=[{p:qPts,tone:"acc",over:1},{p:cPts,tone:"sun",over:1}];
         return {B,W,L:[
           {id:"qLb",x:0,y:0,z:195,dy:-26,text:`n = ${n} 양자 확률`,tone:"sun"},
           under(B[0],"← 왼쪽 끝      가운데      오른쪽 끝 →")
         ],V:[[-210,0,220],[210,0,0]]};
       }}
    ]
  };
})();

/* ═════════ 4. ORB (전자가 있을 만한 곳, 7단계) ═════════ */
const ORB=(()=>{
  const fix=(x,d=2)=>Number(x.toFixed(d)).toString();
  // 수소 1s 반지름 확률 분포 P(r) ∝ (r/a0)² exp(-2r/a0), a0 = 0.0529 nm
  const A0=0.0529;
  const radialP=r=>{ const u=r/A0; return 4*u*u*Math.exp(-2*u); };
  const ORBS=[
    {id:"1s",name:"1s (공)",desc:"어느 방향이나 똑같은 둥근 공 모양이에요."},
    {id:"2s",name:"2s (겹공)",desc:"안과 밖 두 겹의 공 사이에 확률이 0인 껍질이 있어요."},
    {id:"2px",name:"2pₓ (x축)",desc:"x축 양쪽으로 아령처럼 뻗은 모양이에요."},
    {id:"2py",name:"2pᵧ (y축)",desc:"y축 양쪽으로 뻗은 아령 모양이에요."},
    {id:"2pz",name:"2p_z (위아래)",desc:"위아래(z축)로 뻗은 아령 모양이에요."}
  ];
  const LN=["s","p","d","f"];
  const kindFor=(n,l,m)=>l===0?(n===1?"1s":"2s"):l===1?(m<0?"2px":m===0?"2pz":"2py"):"3d";

  return {
    id:"orbital",
    title:"전자가 있을 만한 곳",
    sub:"전자는 길 따라 돌지 않고 확률 구름으로 퍼져 있어요.",
    legend:"색이 진하고 점이 많을수록 전자를 찾을 확률이 높은 곳이에요.",
    key:"오비탈 전자구름 확률 밀도 양자수 n l m 주껍질 2n²",
    init:()=>({step:0,r:5,orb:2,ang:25,qn:2,ql:1,qm:0,shN:2,szN:1,bond:1}),
    changed:(S,k)=>{
      if(k==="qn"){ if(S.ql>=S.qn) S.ql=S.qn-1; if(Math.abs(S.qm)>S.ql) S.qm=0; }
      if(k==="ql"){ if(Math.abs(S.qm)>S.ql) S.qm=0; }
    },
    goals:[["궤도가 아닌 구름",0],["반지름별 확률 밀도",1],["s와 p 오비탈 모양",2],["양자수 n·l·m의 역할",3],["주껍질의 최대 전자 수 2n²",4],["껍질과 원자 크기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["고전 그림","정해진 궤도",0],["양자 그림","확률 구름",1]];
      if(s===1){ const r=S.r*.01; return [["거리 r",fix(r,2)+" nm",0],["상대 발견 확률",Math.round(radialP(r)/radialP(A0)*100)+"%",1]]; }
      if(s===2) return [["오비탈",ORBS[S.orb].name,1],["관찰 각도",S.ang+"°",0]];
      if(s===3) return [["양자수",`n=${S.qn}, l=${S.ql}, m=${S.qm}`,1],["모양",S.qn+LN[S.ql],0]];
      if(s===4) return [["주껍질 n",String(S.shN),0],["오비탈 수",S.shN*S.shN+"개",0],["최대 전자",2*S.shN*S.shN+"개",1]];
      if(s===5) return [["층 n",String(S.szN),0],["평균 반지름",`${S.szN*S.szN}배`,1],["에너지",fix(-13.6/(S.szN*S.szN),2)+" eV",0]];
      return [["두 수소 거리",["멀어요","알맞아요","너무 가까워요"][S.bond],1]];
    },
    steps:[
      {n:"궤도와 구름",k:"개념",h:"행성처럼 길 따라 돌지 않아요",
       b:`<p>교과서에서 흔히 보는 동그란 길(궤도)은 옛 그림이에요. 전자는 파동이라서 딱 정해진 선 위로 돌지 않아요.</p><p>대신 어디서 발견될지 알려 주는 <b>오비탈</b>(전자구름)로 퍼져 있어요.</p>`,
       r:`오비탈의 경계는 보통 전자를 90% 확률로 찾을 수 있는 범위를 잘라 보여 줘요.`,
       scene:()=>{
         const b=part("quantum2Orb","bohr",-140,0,{kind:"bohr",ang:40});
         const c=part("quantum2Orb","cld",140,0,{kind:"1s"});
         return {B:[b,c],L:[under(b,"옛 그림: 정해진 궤도"),under(c,"양자 그림: 확률 구름",{tone:"sun"})],V:[[-220,0,170],[220,0,0]]};
       }},
      {n:"확률 밀도",k:"직접 해보기",h:"핵에서 얼마나 떨어진 곳이 흔할까요?",
       legend:"수소 1s 상태에서 핵으로부터 거리 r에 있는 껍질에서 찾을 확률이에요.",
       b:`<p>핵 바로 옆은 부피가 아주 작아요. 반지름 r인 <b>껍질 전체</b>에서 찾을 확률을 봐요.</p>`,
       c:S=>{
         const r=S.r*.01, rel=Math.round(radialP(r)/radialP(A0)*100);
         return ctl(range("핵에서의 거리 r","r",S.r,1,16,1,fix(r,2)+" nm","가까이","멀리"))
           +`<p>최대 대비 <b>${rel}%</b>. ${Math.abs(S.r-5)<=1?"<b>0.053 nm (보어 반지름)</b> 부근이 가장 흔해요!":S.r<4?"핵 가까이엔 껍질 넓이가 작아 확률이 줄어요.":"멀어지면 구름이 옅어져요."}</p>`;
       },
       r:`확률 밀도에 껍질 넓이 4πr²을 곱하면 0.053 nm에서 최대가 돼요.`,
       scene:S=>{
         const r=S.r*.01, sc=Math.min(1.25,.25+S.r*.065);
         const cl=part("quantum2Orb","cld",-140,0,{kind:"1s",sc:1});
         const pts=seq(81,i=>{ const rr=(i+1)*.0022; return [30+i*3,0,16+radialP(rr)*210]; });
         const px=30+(r/.0022-1)*3, pz=16+radialP(r)*210;
         const mark={id:"mk",x:px-7,y:-3,z:pz-7,w:14,d:6,h:14,tone:"sun",...WHEEL};
         return {B:[cl,mark],W:[{p:pts,tone:"acc",over:1},{p:[[30,0,16],[270,0,16]],tone:"mute",over:1}],L:[
           under(cl,"수소 1s 구름"),
           {id:"pk",x:px,y:0,z:pz,dy:-30,text:`r=${fix(r,2)} nm`,tone:"sun"}
         ],V:[[-220,0,180],[285,0,180]]};
       }},
      {n:"s·p 모양",k:"직접 해보기",h:"오비탈을 직접 돌려 보아요",
       legend:"파랑과 노랑은 파동의 부호가 반대인 두 쪽을 나타내요.",
       b:`<p><b>s</b>는 공 모양, <b>p</b>는 아령 모양이에요. 고르고 돌려 보세요.</p>`,
       c:S=>ctl(picks("오비탈","orb",["1s","2s","2pₓ","2pᵧ","2p_z"],S.orb)+range("각도","ang",S.ang,0,180,15,S.ang+"°","0°","180°"))
         +`<p>${ORBS[S.orb].desc}</p>`,
       r:`p 오비탈 셋은 서로 직각이에요. 두 색은 파동의 +와 − 부호예요.`,
       scene:S=>{
         const o=ORBS[S.orb];
         const ob=part("quantum2Orb","ob",0,0,{w:210,d:210,h:210,kind:o.id,ang:S.ang});
         return {B:[ob],L:[above(ob,o.name,{tone:"sun",dy:-18})],V:[[-130,0,225],[130,0,0]]};
       }},
      {n:"양자수 n·l·m",k:"직접 해보기",h:"세 숫자가 오비탈의 주소예요",
       legend:"양자수 규칙: l은 0부터 n−1까지, m은 −l부터 +l까지예요.",
       b:`<p>아파트 층·호수처럼 <b>n(크기), l(모양), m(방향)</b>이 오비탈을 정해요.</p>`,
       c:S=>{
         const ls=seq(S.qn,i=>`${i}(${LN[i]})`), ms=seq(2*S.ql+1,i=>i-S.ql);
         return ctl(pickN("크기 n","qn",[1,2,3],S.qn,"")+picks("모양 l","ql",ls,S.ql)+pickN("방향 m","qm",ms,S.qm,""))
           +`<p>주소 (<b>${S.qn}, ${S.ql}, ${S.qm}</b>) → <b>${S.qn}${LN[S.ql]}</b>. 방향은 ${2*S.ql+1}가지예요.</p>`;
       },
       scene:S=>{
         const ob=part("quantum2Orb","ob",-90,0,{w:190,d:190,h:190,kind:kindFor(S.qn,S.ql,S.qm),ang:30});
         const c1={id:"cardN",x:115,y:-35,z:110,w:118,d:42,h:44,face:`n = ${S.qn}`,tone:"acc"};
         const c2={id:"cardL",x:115,y:-35,z:58,w:118,d:42,h:44,face:`l = ${S.ql} (${LN[S.ql]})`,tone:"sun"};
         const c3={id:"cardM",x:115,y:-35,z:6,w:118,d:42,h:44,face:`m = ${S.qm}`,tone:""};
         return {B:[ob,c1,c2,c3],L:[under(ob,`${S.qn}${LN[S.ql]} 오비탈`,{tone:"sun"})],V:[[-200,0,205],[245,0,0]]};
       }},
      {n:"껍질 개수",k:"직접 해보기",h:"주껍질마다 최대 2n²개 들어가요",
       legend:"오비탈 하나에 전자 둘(위·아래 스핀)까지 들어가요.",
       b:`<p>n번 껍질의 오비탈은 <b>n²개</b>, 전자는 둘씩 들어가 최대 <b>2n²개</b>예요.</p>`,
       c:S=>{
         const n=S.shN, subs=seq(n,l=>`${n}${LN[l]}(${2*l+1})`).join("+");
         return ctl(pickN("주껍질 n","shN",[1,2,3,4],n,""))
           +`<p>오비탈 ${subs} = <b>${n*n}개</b> → 전자 최대 <b>${2*n*n}개</b>예요.</p>`;
       },
       r:`1껍질 2개, 2껍질 8개, 3껍질 18개, 4껍질 32개가 2n² 규칙이에요.`,
       scene:S=>{
         const B=seq(4,i=>{ const k=i+1; return part("bar","sh"+k,-165+i*110,0,{w:68,d:68,h:10+2*k*k*5.5,m:k===S.shN?"sun":"acc",grow:1}); });
         return {B,L:[
           ...B.map((b,i)=>under(b,`n=${i+1}`)),
           above(B[S.shN-1],`오비탈 ${S.shN*S.shN} · 전자 ${2*S.shN*S.shN}`,{tone:"sun"})
         ],V:[[-205,0,210],[205,0,210]]};
       }},
      {n:"크기와 에너지",k:"직접 해보기",h:"n이 클수록 구름이 넓어져요",
       legend:"수소 원자의 평균 반지름은 n²에 비례해요(그림은 보기 쉽게 줄였어요).",
       b:`<p>주양자수 n이 커지면 전자가 핵에서 더 멀리 퍼져 <b>원자 크기</b>가 커져요. 핵의 당김이 약해져 에너지도 0에 가까워져요.</p>`,
       c:S=>ctl(pickN("주양자수 n","szN",[1,2,3],S.szN,""))
         +`<p>n = ${S.szN}일 때 반지름은 바닥의 <b>${S.szN*S.szN}배</b>, 에너지는 <b>${fix(-13.6/(S.szN*S.szN),2)} eV</b>예요. ${S.szN===3?"구름이 아주 넓어져 바깥 전자일수록 떼어 내기 쉬워요.":"n을 올려 구름 크기를 비교해 보세요."}</p>`,
       scene:S=>{
         const sc=[.48,.78,1.1][S.szN-1];
         const ob=part("quantum2Orb","sz",-70,0,{w:200,d:200,h:200,kind:S.szN===1?"1s":"2s",sc});
         const bar=part("bar","en",180,0,{w:64,d:64,h:18+(13.6-13.6/(S.szN*S.szN))*12,m:"sun",grow:1});
         return {B:[ob,bar],L:[
           under(ob,`n = ${S.szN} (크기 ${S.szN*S.szN}배)`),
           above(bar,`E = ${fix(-13.6/(S.szN*S.szN),2)} eV`,{tone:"sun"})
         ],V:[[-180,0,215],[230,0,200]]};
       }},
      {n:"구름의 겹침",k:"직접 해보기",h:"전자구름이 겹치면 원자가 붙어요",
       legend:"두 수소 원자의 1s 구름이 가까워지는 모습을 단순하게 그렸어요.",
       b:`<p>두 원자가 다가오면 바깥쪽 전자구름이 서로 겹쳐요. 두 핵 사이에 전자가 머물면 <b>화학 결합</b>이 만들어져요.</p>`,
       c:S=>ctl(picks("두 원자 사이 거리","bond",["멀리 떨어짐","알맞은 거리 (결합)","너무 가까움 (반발)"],S.bond))
         +`<p>${["아직 구름이 닿지 않아 따로 놀아요.","두 1s 구름이 알맞게 겹쳐 수소 분자(H₂)로 묶여요!","두 원자핵(+)이 너무 가까워져 서로 세게 밀어내요."][S.bond]}</p>`,
       r:`오비탈 겹침과 여러 가지 화학 결합의 자세한 이야기는 화학(chem) 앱에서 이어서 다뤄요.`,
       scene:S=>{
         const dx=[145,62,38][S.bond];
         const a=part("quantum2Orb","h1",-dx,0,{w:150,d:150,h:150,kind:"1s",col:S.bond===2?"var(--bad)":"var(--acc)"});
         const b=part("quantum2Orb","h2",dx,0,{w:150,d:150,h:150,kind:"1s",col:S.bond===2?"var(--bad)":"var(--acc)"});
         return {B:[a,b],L:[
           {id:"bd",x:0,y:0,z:155,dy:-26,text:["따로 있음","구름이 겹쳐 결합!","핵끼리 반발!"][S.bond],tone:["mute","ok","bad"][S.bond]}
         ],V:[[-230,0,180],[230,0,0]]};
       }}
    ]
  };
})();

/* ═════════ 5. SPIN (전자의 작은 팽이, 7단계) ═════════ */
const SPIN=(()=>{
  const fix=(x,d=2)=>Number(x.toFixed(d)).toString();
  // 보어 마그네톤 μ_B = 5.78838e-5 eV/T, ΔE = 2 μ_B B (g≈2)
  const MUB=5.78838e-5;
  // 양성자 자기회전비 γ/2π = 42.58 MHz/T
  const GAMMA_P=42.58, MRIS=[1.5,3.0,7.0];
  const simMeas=(ang,n,seed)=>{
    const r=rng(seed+ang*13+n), pUp=Math.cos(ang*Math.PI/360)**2;
    let up=0, last=1;
    for(let i=0;i<n;i++){ last=r()<pUp?1:-1; if(last>0) up++; }
    return {up,dn:n-up,last,pUp};
  };

  return {
    id:"spin",
    title:"전자의 작은 팽이",
    sub:"전자는 아주 작은 자석처럼 굴고, 방향을 재면 늘 위·아래 둘뿐이에요.",
    legend:SIM,
    key:"스핀 spin 자기장 제이만 슈테른 게를라흐 MRI",
    init:()=>({step:0,dir:0,ang:90,cnt:0,seed:11,B:2.0,zeeman:1,sg:1,mriIdx:0}),
    enter:S=>{ S.cnt=0; },
    acts:{
      one:S=>{ S.cnt++; S.seed+=7; },
      ten:S=>{ S.cnt+=20; S.seed+=19; },
      clear:S=>{ S.cnt=0; S.seed=11; }
    },
    goals:[["자석처럼 구는 전자",0],["위·아래 두 가지 방향",1],["재면 늘 둘 중 하나",2],["자기장 속 에너지 갈라짐",3],["두 줄로 갈라진 원자 빔",5],["MRI와 핵스핀",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["성질","고유 자기 모멘트",1],["이름","스핀 (spin)",0]];
      if(s===1) return [["스핀 방향",S.dir?"아래 (↓)":"위 (↑)",1],["값",S.dir?"−½ ħ":"+½ ħ",0]];
      if(s===2){
        const m=S.cnt?simMeas(S.ang,S.cnt,S.seed):{up:0,dn:0,pUp:Math.cos(S.ang*Math.PI/360)**2};
        return [["이론 위 확률",pct(m.pUp),0],["측정 (위 / 아래)",`${m.up} / ${m.dn}`,1]];
      }
      if(s===3){ const de=2*MUB*S.B*1e6; return [["자기장 B",fix(S.B,1)+" T",0],["갈라짐 ΔE",num(de)+" μeV",1]]; }
      if(s===4) return [["자기장",S.zeeman?"켬":"끔",0],["계단 줄 수",S.zeeman?"2줄로 갈라짐":"1줄",1]];
      if(s===5) return [["예측/결과",S.sg?"실제 양자 실험":"고전 자석 예측",0],["화면 무늬",S.sg?"딱 두 줄":"긴 띠 하나",1]];
      const mb=MRIS[S.mriIdx];
      return [["MRI 자기장",fix(mb,1)+" T",0],["공명 라디오파",fix(GAMMA_P*mb,1)+" MHz",1]];
    },
    steps:[
      {n:"작은 자석",k:"개념",h:"전자는 아주 작은 자석 같아요",
       legend:"화살표는 전자의 스핀 방향을 뜻해요.",
       b:`<p>전자는 전하만 가진 게 아니라, 아주 작은 막대자석처럼 N극과 S극 성질도 가져요. 이 고유한 성질을 <b>스핀</b>이라고 해요.</p><p>작은 팽이에 비유하지만, 실제로 공처럼 빙글빙글 도는 것은 아니에요.</p>`,
       r:`전자를 진짜 팽이처럼 돌린다고 계산하면 표면 속력이 빛보다 빨라져 버려요. 스핀은 입자 본래의 양자 성질이에요.`,
       scene:()=>{
         const sp=part("quantum2Spin","sp",0,0,{w:130,d:130,h:170,dir:1,mag:1});
         return {B:[sp],L:[above(sp,"작은 자석 같은 전자",{tone:"sun"}),under(sp,"고유 스핀")],V:[[-120,0,190],[120,0,0]]};
       }},
      {n:"두 가지 방향",k:"직접 해보기",h:"스핀은 위 아니면 아래예요",
       legend:"한 축을 정해 쟀을 때 나타나는 두 상태예요.",
       b:`<p>전자의 스핀을 한 방향(예: 세로 축)으로 재면 <b>위(↑, +½)</b>와 <b>아래(↓, −½)</b>, 딱 두 가지 값만 나와요.</p>`,
       c:S=>ctl(picks("스핀 상태","dir",["위 (↑, +½)","아래 (↓, −½)"],S.dir))
         +`<p>${S.dir?"아래 방향 스핀(−½ ħ)이에요. 자석의 N극과 S극 방향이 반대로 뒤집혀요.":"위 방향 스핀(+½ ħ)이에요. 가운데 값이 없이 딱 두 상태만 허용돼요."}</p>`,
       scene:S=>{
         const sp=part("quantum2Spin","sp",0,0,{w:135,d:135,h:175,dir:S.dir?-1:1,mag:1});
         return {B:[sp],L:[above(sp,S.dir?"스핀 아래 (↓)":"스핀 위 (↑)",{tone:"sun"})],V:[[-120,0,195],[120,0,0]]};
       }},
      {n:"위·아래 둘뿐",k:"직접 해보기",h:"기울여 쟀는데도 둘 중 하나뿐이에요",
       legend:"세로 축으로 쟀을 때 위가 나올 확률은 cos²(θ/2)예요.",
       b:`<p>기울인 전자를 세로 자석으로 재 봐요. 중간 값이 나올까요?</p>`,
       c:S=>{
         const m=S.cnt?simMeas(S.ang,S.cnt,S.seed):{up:0,dn:0,last:0,pUp:Math.cos(S.ang*Math.PI/360)**2};
         return ctl(pickN("준비 각도 θ","ang",[0,60,90,120,180],S.ang,"°")+GAP+act("ten","20번 재기"))
           +`<p>이론 위 <b>${pct(m.pUp)}</b>. ${S.cnt?`위 ${m.up} · 아래 ${m.dn}번! 중간 값은 없어요.`:"눌러서 결과를 쌓아 보세요."}</p>`;
       },
       r:`90°라도 ‘옆’이 아니라 위 50% · 아래 50%로 갈라져요.`,
       scene:S=>{
         const m=S.cnt?simMeas(S.ang,S.cnt,S.seed):{up:0,dn:0,last:0};
         const sp=part("quantum2Spin","prep",-180,0,{ang:S.ang,mag:0});
         const tot=Math.max(1,S.cnt);
         const bU=part("bar","bu",70,0,{w:64,d:64,h:10+(m.up/tot)*140,m:"acc",grow:1});
         const bD=part("bar","bd",210,0,{w:64,d:64,h:10+(m.dn/tot)*140,m:"sun",grow:1});
         return {B:[sp,bU,bD],W:[link(sp,bU,{at:-50})],L:[
           under(sp,`준비 ${S.ang}°`),
           above(bU,`위(↑) ${m.up}번`,{tone:m.last>0?"ok":"mute"}),
           above(bD,`아래(↓) ${m.dn}번`,{tone:m.last<0?"sun":"mute"})
         ],V:[[-235,0,185],[255,0,185]]};
       }},
      {n:"자기장 갈라짐",k:"직접 해보기",h:"자기장 속에서 에너지가 갈라져요",
       legend:"전자 스핀 에너지 차 ΔE = 2μ_B B를 실제로 계산했어요.",
       b:`<p>자기장을 걸면 스핀 방향에 따라 에너지가 <b>위아래로 갈라져요</b>.</p>`,
       c:S=>{
         const de=2*MUB*S.B*1e6;
         return ctl(range("자기장 세기 B","B",S.B,0,5,0.5,fix(S.B,1)+" T","0 T","5 T"))
           +`<p>에너지 차 <b>${num(de)} μeV</b>. ${S.B===0?"0 T에선 둘의 에너지가 같아요.":"자기장이 셀수록 더 벌어져요."}</p>`;
       },
       r:`전자는 음전하라 자기장과 나란한 아래 스핀 쪽 에너지가 더 낮아요.`,
       scene:S=>{
         const gap=S.B*16, zMid=96;
         const spU=part("quantum2Spin","su",-120,0,{z:Math.max(4,zMid+gap-55),dir:1,mag:1,w:80,d:80,h:110});
         const spD=part("quantum2Spin","sd",120,0,{z:Math.max(4,zMid-gap-55),dir:-1,mag:1,w:80,d:80,h:110});
         const W=[
           {p:[[-190,0,zMid+gap],[-50,0,zMid+gap]],tone:"acc",over:1},
           {p:[[50,0,zMid-gap],[190,0,zMid-gap]],tone:"sun",over:1}
         ];
         return {B:[spU,spD],W,L:[
           {id:"suL",x:-120,y:0,z:zMid+gap+66,dy:-22,text:"↑ 높은 에너지",tone:"mute"},
           {id:"sdL",x:120,y:0,z:zMid-gap+66,dy:-22,text:"↓ 낮은 에너지",tone:"sun"}
         ],V:[[-210,0,220],[210,0,0]]};
       }},
      {n:"갈라진 계단",k:"직접 해보기",h:"자기장을 켜면 빛 줄도 갈라져요",
       legend:"자기장 속 에너지 갈라짐(제이만 효과)을 단순하게 그렸어요.",
       b:`<p>자기장을 걸면 스핀 때문에 <b>에너지 계단이 둘로</b> 갈라져 빛의 줄도 나뉘어요.</p>`,
       c:S=>ctl(picks("자기장","zeeman",["끔 (0 T)","켬"],S.zeeman))
         +`<p>${S.zeeman?"계단이 둘로 갈라져 빛도 <b>두 줄</b>로 나와요.":"자기장이 없으면 빛이 한 줄로만 보여요."}</p>`,
       r:`제이만 효과예요. 별빛의 갈라진 줄로 태양 흑점 자기장을 재요.`,
       scene:S=>{
         const z1=36, z2=142, d=S.zeeman?22:0;
         const W=[
           {p:[[-165,0,z1],[35,0,z1]],tone:"solid",over:1},
           {p:[[-165,0,z2+d],[35,0,z2+d]],tone:"acc",over:1},
           ...(S.zeeman?[{p:[[-165,0,z2-d],[35,0,z2-d]],tone:"sun",over:1}]:[]),
           {p:[[-95,0,z2+d],[-95,0,z1]],tone:"acc",over:1,arrow:1},
           ...(S.zeeman?[{p:[[-35,0,z2-d],[-35,0,z1]],tone:"sun",over:1,arrow:1}]:[])
         ];
         const B=[
           {id:"sp1",x:145,y:-24,z:10,w:18,d:48,h:130,tone:"acc",grow:1},
           ...(S.zeeman?[{id:"sp2",x:185,y:-24,z:10,w:18,d:48,h:130,tone:"sun",grow:1}]:[])
         ];
         return {B,W,L:[
           {id:"zT",x:-65,y:0,z:z2+d,dy:-28,text:S.zeeman?"계단이 둘로 갈라짐":"계단 1개",tone:"sun"},
           {id:"zS",x:165,y:0,z:150,dy:-24,text:S.zeeman?"빛 줄 2개":"빛 줄 1개",tone:S.zeeman?"ok":"mute"}
         ],V:[[-185,0,195],[225,0,0]]};
       }},
      {n:"두 줄 실험",k:"직접 해보기",h:"원자 빔이 딱 두 줄로 갈라졌어요",
       legend:"1922년 슈테른-게를라흐 실험을 단순하게 그렸어요.",
       b:`<p>은 원자를 불균일 자석 사이로 쐈어요. 고전 생각대로 <b>긴 띠</b>가 나올까요?</p>`,
       c:S=>ctl(picks("화면 비교","sg",["고전 예측","실제 결과"],S.sg))
         +`<p>${S.sg?"가운데가 비고 <b>딱 두 줄</b>만 찍혔어요! 스핀이 두 값뿐인 증거예요.":"고전 생각대로라면 위아래로 매끄러운 띠가 생겨야 했어요."}</p>`,
       r:`은 원자는 맨 바깥 전자 1개의 스핀이 자석 성질을 정해 두 줄이 뚜렷해요.`,
       scene:S=>{
         const src=part("safe","oven",-245,0,{w:64,d:58,h:66,m:"navy",icon:"bolt"});
         const magN={id:"mN",x:-55,y:-34,z:115,w:92,d:68,h:48,face:"N",tone:"bad"};
         const magS={id:"mS",x:-55,y:-34,z:12,w:92,d:68,h:48,face:"S",tone:"acc"};
         const scr={id:"scr",x:180,y:-55,z:0,w:16,d:110,h:170,tone:"dark"};
         const B=[src,magN,magS,scr];
         const W=[{p:[[-210,0,75],[-55,0,86]],tone:"sun",over:1}];
         if(S.sg){
           W.push({p:[[37,0,88],[178,0,136]],tone:"acc",over:1,arrow:1},{p:[[37,0,84],[178,0,42]],tone:"sun",over:1,arrow:1});
           B.push({id:"d1",x:172,y:-12,z:126,w:12,d:24,h:20,tone:"acc"},{id:"d2",x:172,y:-12,z:32,w:12,d:24,h:20,tone:"sun"});
         } else {
           for(let i=0;i<5;i++) W.push({p:[[37,0,86],[178,0,38+i*24]],tone:"mute",over:1});
           B.push({id:"d1",x:172,y:-12,z:34,w:12,d:24,h:106,tone:"sun"});
         }
         return {B,W,L:[
           under(src,"은 원자 발사"),
           above(magN,"불균일 자석",{tone:"mute"}),
           above(scr,S.sg?"딱 두 줄!":"긴 띠 (예측)",{tone:S.sg?"ok":"sun"})
         ],V:[[-280,0,195],[220,0,0]]};
       }},
      {n:"MRI의 원리",k:"직접 해보기",h:"수소 핵의 스핀을 뒤집어 봐요",
       legend:"수소 원자핵(양성자)의 공명 진동수 f = 42.58 × B MHz로 계산했어요.",
       b:`<p><b>수소 원자핵</b>도 스핀을 가져요. MRI는 자기장에서 갈라진 핵스핀에 라디오파를 쏴요.</p>`,
       c:S=>{ const mb=MRIS[S.mriIdx]; return ctl(picks("MRI 자기장","mriIdx",MRIS.map(v=>v+" T"),S.mriIdx))
         +`<p>${fix(mb,1)} T에서 공명 주파수는 <b>${fix(GAMMA_P*mb,1)} MHz</b>예요. 조직마다 신호가 달라 몸속이 보여요.</p>`; },
       r:`MRI로 몸속 단면 영상을 만드는 원리는 의학(medical) 앱에서 이어서 다뤄요.`,
       scene:S=>{
         const mb=MRIS[S.mriIdx];
         const sp=part("quantum2Spin","hp",-155,0,{w:105,d:105,h:145,dir:1,mag:1});
         const mon=part("monitor","mon",155,0,{w:135,d:60,h:115,data:[.2,.25,.85,.45,.6,.3,.25,.2],st:"ok"});
         const cyc=mb*1.2;
         const W=[{p:seq(61,i=>[-85+165*i/60,0,75+16*Math.sin(Math.PI*2*cyc*i/60)]),tone:"sun",over:1}];
         return {B:[sp,mon],W,L:[
           under(sp,"수소 핵스핀"),
           {id:"rf",x:0,y:0,z:110,dy:-26,text:`${fix(GAMMA_P*mb,1)} MHz 라디오파`,tone:"sun"},
           under(mon,"신호 측정")
         ],V:[[-215,0,175],[235,0,145]]};
       }}
    ]
  };
})();

/* ═════════ 6. PAULI (같은 자리에는 한 명, 7단계) ═════════ */
const PAULI=(()=>{
  // 1~12번 원소 (H ~ Mg) 전자 배치: 1s(2), 2s(2), 2p(6: 3방), 3s(2)
  const EL=[
    null,
    {sym:"H",name:"수소",sh:[1]},
    {sym:"He",name:"헬륨",sh:[2]},
    {sym:"Li",name:"리튬",sh:[2,1]},
    {sym:"Be",name:"베릴륨",sh:[2,2]},
    {sym:"B",name:"붕소",sh:[2,3]},
    {sym:"C",name:"탄소",sh:[2,4]},
    {sym:"N",name:"질소",sh:[2,5]},
    {sym:"O",name:"산소",sh:[2,6]},
    {sym:"F",name:"플루오린",sh:[2,7]},
    {sym:"Ne",name:"네온",sh:[2,8]},
    {sym:"Na",name:"나트륨",sh:[2,8,1]},
    {sym:"Mg",name:"마그네슘",sh:[2,8,2]}
  ];
  // 6개 오비탈 방(1s, 2s, 2px, 2py, 2pz, 3s)에 n개 전자를 훈트 규칙대로 채우기
  const fillBoxes=n=>{
    const b=[[],[],[],[],[],[]]; // 각 칸에 1(위) 또는 -1(아래)
    const order=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[3,1],[4,1],[2,-1],[3,-1],[4,-1],[5,1],[5,-1]];
    for(let i=0;i<Math.min(n,12);i++) b[order[i][0]].push(order[i][1]);
    return b;
  };
  const PAIR=[
    {a:3,b:11,title:"리튬(3)과 나트륨(11)",why:"둘 다 맨 바깥 껍질에 전자가 <b>1개</b>라 물과 격하게 반응해요."},
    {a:2,b:10,title:"헬륨(2)과 네온(10)",why:"둘 다 바깥 껍질이 <b>가득 차서</b> 다른 원자와 거의 반응하지 않아요."},
    {a:4,b:12,title:"베릴륨(4)과 마그네슘(12)",why:"둘 다 맨 바깥 전자가 <b>2개</b>인 알칼리 토금속이에요."}
  ];

  return {
    id:"pauli",
    title:"같은 자리에는 한 명",
    sub:"전자가 같은 자리를 피하는 규칙 덕분에 원자가 크기를 갖고 물질이 단단해요.",
    legend:"화살표 위(↑)와 아래(↓)는 서로 반대인 스핀을 뜻해요.",
    key:"파울리 배타 원리 오비탈 전자 배치 주기율표 축퇴압 백색왜성",
    init:()=>({step:0,cnt:2,elN:6,per:1,pair:0,star:1,solid:1}),
    acts:{
      addE:S=>{ S.elN=S.elN<12?S.elN+1:1; },
      subE:S=>{ if(S.elN>1) S.elN--; }
    },
    goals:[["파울리 배타 원리",0],["오비탈 하나에 전자 둘까지",1],["낮은 계단부터 직접 채우기",2],["주기율표의 2·8·8 규칙",3],["바깥 껍질과 성질",4],["별과 물질을 지탱하는 힘",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["규칙","같은 상태 불가",1],["대상","전자 (페르미온)",0]];
      if(s===1) return [["넣은 전자",S.cnt+"개",0],["결과",S.cnt<=2?"들어갈 수 있어요":"3개째 불가!",1]];
      if(s===2){ const e=EL[S.elN]; return [["원자 번호",`${S.elN}번 ${e.name}(${e.sym})`,1],["껍질 배치",e.sh.join(" · "),0]]; }
      if(s===3) return [["주기",(S.per+1)+"주기",0],["들어가는 원소",[2,8,8][S.per]+"개",1]];
      if(s===4){ const p=PAIR[S.pair]; return [["비교",`${EL[p.a].sym} · ${EL[p.b].sym}`,0],["바깥 전자",EL[p.a].sh.at(-1)+"개 (같음)",1]]; }
      if(s===5) return [["압축 정도",["여유","보통","매우 좁음"][S.star],0],["버티는 힘",["작음","큼","아주 큼 (축퇴압)"][S.star],1]];
      return [["규칙",S.solid?"배타 원리 있음":"배타 원리 없음 (가정)",0],["물질 상태",S.solid?"단단한 부피":"바닥으로 붕괴",1]];
    },
    steps:[
      {n:"배타 원리",k:"개념",h:"같은 지정석에는 전자 한 개뿐이에요",
       b:`<p>영화관 지정석 하나에 두 사람이 동시에 앉을 수 없듯, 두 전자는 <b>모든 양자 상태(n, l, m, 스핀)</b>가 똑같을 수 없어요.</p><p>이 규칙을 <b>파울리 배타 원리</b>라고 해요. 빛 알갱이(광자)는 한곳에 몰릴 수 있지만 전자는 안 돼요.</p>`,
       r:`전자·양성자·중성자처럼 배타 원리를 따르는 입자를 페르미온, 광자처럼 겹칠 수 있는 입자를 보손이라고 해요.`,
       scene:()=>{
         const seat=part("pad","seat",0,0,{w:250,d:110,h:18,m:"navy"});
         const s1=part("quantum2Spin","s1",-62,0,{z:18,w:80,d:80,h:110,dir:1});
         const s2=part("quantum2Spin","s2",62,0,{z:18,w:80,d:80,h:110,dir:-1});
         return {B:[seat,s1,s2],L:[under(seat,"같은 오비탈 (n, l, m)"),above(s1,"↑ 가능",{tone:"ok"}),above(s2,"↓ 반대 스핀",{tone:"sun"})],V:[[-160,0,170],[160,0,0]]};
       }},
      {n:"둘까지 가능",k:"직접 해보기",h:"오비탈 하나에 전자 둘까지예요",
       b:`<p>오비탈 하나는 공간이 같아요. 스핀이 위·아래 둘뿐이라 <b>최대 2개</b>만 들어가요.</p>`,
       c:S=>ctl(pickN("넣을 전자 수","cnt",[1,2,3],S.cnt,"개"))
         +`<p>${["전자 1개는 편하게 들어가요.","둘째는 <b>반대 스핀(↓)</b>으로 짝을 이뤄요.","셋째는 자리가 없어 <b>튕겨 나가요!</b> 다음 방으로 가야 해요."][S.cnt-1]}</p>`,
       r:`그래서 오비탈 수 n²에 2를 곱한 2n²이 껍질의 정원이에요.`,
       scene:S=>{
         const seat=part("pad","seat",0,0,{w:280,d:110,h:18,m:S.cnt===3?"bad":"navy"});
         const B=[seat,part("quantum2Spin","s1",-70,0,{z:18,w:80,d:80,h:110,dir:1})];
         if(S.cnt>=2) B.push(part("quantum2Spin","s2",55,0,{z:18,w:80,d:80,h:110,dir:-1}));
         if(S.cnt===3) B.push(part("quantum2Spin","s3",185,0,{z:64,w:80,d:80,h:110,dir:1,dim:1,bad:1}));
         return {B,L:[
           under(seat,"1s 오비탈 (정원 2명)"),
           ...(S.cnt===3?[{id:"no3",x:185,y:0,z:182,dy:-24,text:"자리 없음!",tone:"bad"}]:[{id:"ok3",x:0,y:0,z:140,dy:-24,text:`${S.cnt} / 2명 착석`,tone:"ok"}])
         ],V:[[-170,0,205],[240,0,0]]};
       }},
      {n:"직접 채우기",k:"직접 해보기",h:"낮은 방부터 전자를 채워 봐요",
       legend:"1s → 2s → 2p(3방) → 3s 순서로 전자를 직접 채워 봐요.",
       b:`<p>전자는 낮은 방부터 채우고, 둘이 차면 <b>다음 방</b>으로 올라가요.</p>`,
       c:S=>{
         const e=EL[S.elN];
         return ctl(range("전자 수 (원자 번호)","elN",S.elN,1,12,1,`${S.elN}개 (${e.sym})`,"1 (H)","12 (Mg)"))
           +`<p><b>${S.elN}번 ${e.name}</b>: 껍질 <b>${e.sh.join(", ")}개</b>. ${S.elN>=5&&S.elN<=7?"2p 세 방엔 빈 방부터 하나씩 차요.":"이전 방이 차면 위층이 열려요."}</p>`;
       },
       r:`빈 방부터 하나씩 채우는 규칙을 훈트 규칙이라고 해요.`,
       scene:S=>{
         const boxes=fillBoxes(S.elN);
         const pos=[[-210,0,8,"1s"],[-115,0,50,"2s"],[-10,0,98,"2p"],[75,0,98,"2p"],[160,0,98,"2p"],[255,0,148,"3s"]];
         const B=[], L=[];
         pos.forEach(([x,y,z,nm],i)=>{
           const full=boxes[i].length===2, has=boxes[i].length>0;
           const box={id:"bx"+i,x:x-34,y:y-24,z,w:68,d:48,h:34,face:boxes[i].map(v=>v>0?"↑":"↓").join(" ")||"·",tone:full?"acc":has?"sun":""};
           B.push(box);
           if(i===3) L.push(above(box,"2p (3방)",{dy:-44,tone:boxes[2].length?"sun":"mute"}));
           else if(i!==2&&i!==4) L.push(under(box,nm,{tone:has?"sun":"mute"}));
         });
         const e=EL[S.elN];
         L.push({id:"elNm",x:-20,y:0,z:195,dy:-24,text:`${S.elN}번 ${e.name} (${e.sym})`,tone:"sun"});
         return {B,L,V:[[-260,0,210],[300,0,0]]};
       }},
      {n:"주기율표 줄",k:"직접 해보기",h:"껍질이 찰 때마다 새 줄이에요",
       legend:"1·2·3주기 원소가 채우는 오비탈을 보여 줘요.",
       b:`<p>주기율표 줄 길이는 2, 8, 8이에요. 배타 원리가 <b>껍질 정원</b>을 정하기 때문이에요.</p>`,
       c:S=>ctl(picks("주기","per",["1주기 (2)","2주기 (8)","3주기 (8)"],S.per))
         +`<p>${["1s 방에 전자 2개(H, He)가 차면 첫 줄이 끝나요.","2s(2)와 2p(6)를 합쳐 8개(Li~Ne)가 둘째 줄이에요.","3s(2)와 3p(6)로 8개(Na~Ar)가 채워져요."][S.per]}</p>`,
       r:`줄 길이가 2, 8, 8, 18로 바뀌는 건 오비탈 개수 덕분이에요.`,
       scene:S=>{
         const cnts=[2,8,8][S.per], names=[["H","He"],["Li","Be","B","C","N","O","F","Ne"],["Na","Mg","Al","Si","P","S","Cl","Ar"]][S.per];
         const sp=cnts===2?130:66, x0=-(cnts-1)*sp/2;
         const B=seq(cnts,i=>({id:"pe"+i,x:x0+i*sp-24,y:-24,z:0,w:48,d:48,h:44+(i===cnts-1?36:0),face:names[i],tone:i===cnts-1?"sun":"acc",grow:1,delay:i*35}));
         return {B,L:[
           above(B.at(-1),"껍질 가득 (안정)",{tone:"sun"}),
           {id:"pT",x:0,y:65,z:0,dy:26,text:`${S.per+1}주기: ${cnts}개 원소`,tone:"mute"}
         ],V:[[-265,0,120],[265,0,0]]};
       }},
      {n:"껍질과 성질",k:"직접 해보기",h:"바깥 전자 수가 같으면 닮았어요",
       legend:"세로줄(족)이 같은 두 원소의 전자 껍질을 비교했어요.",
       b:`<p>반응은 <b>맨 바깥 전자</b>가 맡아요. 바깥 전자 수가 같으면 성질이 비슷해요.</p>`,
       c:S=>{
         const p=PAIR[S.pair];
         return ctl(picks("닮은 원소","pair",["Li · Na","He · Ne","Be · Mg"],S.pair))
           +`<p>${p.why}</p>`;
       },
       r:`주기율표와 원소별 화학 결합은 화학(chem) 앱에서 이어서 다뤄요.`,
       scene:S=>{
         const p=PAIR[S.pair], e1=EL[p.a], e2=EL[p.b];
         const mk=(e,cx,id)=>{
           const B=[], L=[];
           e.sh.forEach((cnt,k)=>{
             B.push({id:id+k,x:cx-48,y:-36,z:k*46,w:96,d:72,h:38,face:`${k+1}껍질: ${cnt}개`,fs:16,tone:k===e.sh.length-1?"sun":"acc"});
           });
           L.push({id:"nm_"+id,x:cx,y:0,z:e.sh.length*46+20,dy:-20,text:`${e.name} (${e.sym})`,tone:"sun"});
           return {B,L};
         };
         const a=mk(e1,-140,"a"), b=mk(e2,140,"b");
         return {B:[...a.B,...b.B],L:[...a.L,...b.L],V:[[-210,0,185],[210,0,0]]};
       }},
      {n:"별을 지탱함",k:"직접 해보기",h:"죽은 별이 무너지지 않게 버텨 줘요",
       legend:"백색왜성 내부에서 전자가 눌릴 때 생기는 양자 압력을 표현했어요.",
       b:`<p>태양 같은 별이 연료를 다 쓰면 중력이 별을 꽉 눌러요. 그래도 <b>배타 원리</b> 때문에 전자들이 한곳에 겹치지 못해 버텨 줘요.</p>`,
       c:S=>ctl(picks("별이 눌린 정도","star",["여유 있음","강하게 눌림","백색왜성 밀도"],S.star))
         +`<p>${["아직 전자들이 낮은 계단에 넉넉히 들어 있어요.","공간이 좁아지면 배타 원리 때문에 전자들이 높은 에너지 계단으로 밀려 올라가요.","이때 생기는 강한 바깥 압력(<b>전자 축퇴압</b>)이 중력을 막아 백색왜성을 지탱해요."][S.star]}</p>`,
       r:`질량이 태양의 약 1.4배(찬드라세카르 한계)를 넘으면 이 힘도 버티지 못해 중성자별이나 블랙홀로 무너져요.`,
       scene:S=>{
         const sc=[1.05,.82,.62][S.star];
         const st=part("quantum2Orb","star",-115,0,{w:175,d:175,h:175,kind:"qd",sc,col:["#f0b429","#7cc4ff","#d6e8ff"][S.star],txt:"별"});
         const pBar=part("bar","pr",155,0,{w:66,d:66,h:[36,96,172][S.star],m:S.star===2?"acc":"sun",grow:1});
         return {B:[st,pBar],W:[link(st,pBar)],L:[
           under(st,["보통 크기","압축 중","지구만 한 크기"][S.star]),
           above(pBar,["작은 압력","커지는 압력","전자 축퇴압!"][S.star],{tone:"sun"})
         ],V:[[-215,0,200],[210,0,200]]};
       }},
      {n:"단단한 물질",k:"직접 해보기",h:"손이 책상을 뚫지 않는 까닭",
       legend:"배타 원리가 있을 때와 없을 때를 견준 생각 실험이에요.",
       b:`<p>원자 안은 텅 비었는데 책상은 단단해요. <b>배타 원리</b>가 전자 겹침을 막기 때문이에요.</p>`,
       c:S=>ctl(picks("규칙","solid",["배타 원리 없음","배타 원리 있음"],S.solid))
         +`<p>${S.solid?"껍질마다 차곡차곡 쌓여 원자가 부피를 지켜요. 겹치지 못해 단단히 밀어내요.":"없다면 전자가 모두 1s 바닥으로 몰려 원자가 쪼그라들었을 거예요."}</p>`,
       r:`바닥에 서고 컵을 쥐는 일상의 단단함도 배타 원리 덕분이에요.`,
       scene:S=>{
         if(S.solid){
           const a=part("quantum2Orb","a1",-105,0,{w:155,d:155,h:155,kind:"2s",sc:1});
           const b=part("quantum2Orb","a2",105,0,{w:155,d:155,h:155,kind:"2s",sc:1});
           return {B:[a,b],W:[{p:[[-22,0,80],[22,0,80]],tone:"sun",over:1}],L:[
             above(a,"껍질 부피 유지",{tone:"ok"}),
             under(b,"겹침 거부 → 단단함",{tone:"sun"})
           ],V:[[-195,0,185],[195,0,0]]};
         }
         const a=part("quantum2Orb","a1",-42,0,{w:155,d:155,h:155,kind:"1s",sc:.42,col:"var(--bad)"});
         const b=part("quantum2Orb","a2",42,0,{w:155,d:155,h:155,kind:"1s",sc:.42,col:"var(--bad)"});
         return {B:[a,b],L:[
           {id:"colL",x:0,y:0,z:125,dy:-24,text:"모두 1s 바닥으로 붕괴!",tone:"bad"}
         ],V:[[-195,0,185],[195,0,0]]};
       }}
    ]
  };
})();
