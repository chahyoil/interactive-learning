"use strict";
/* ═════════ 3장 공의 길: 날고 돌고 튀기 ═════════ */

/* ───────── 3장 전용 그림 부품 (sport3*) ───────── */
(()=>{
  const q=v=>v.toFixed(1);
  // 1) 스포츠 공 · 셔틀콕 (kind: base|soccer|tennis|ping|golf|basket|shuttle|plain, spin: top|back|ccw|cw, sq: 0~0.35)
  ART.sport3Ball=(w,d,h,o)=>{
    const k=o.kind||"base", sq=o.sq||0, [cx,cy]=P(w/2,d/2,h/2), r=Math.min(w,d,h)*.46;
    if(k==="shuttle"){
      const ang=(o.ang||0)*Math.PI/180, ca=Math.cos(ang), sa=Math.sin(ang);
      const tx=(u,v)=>[cx+u*ca-v*sa, cy+u*sa+v*ca];
      const sk=[tx(-r*1.15,-r*.62),tx(r*.18,-r*.28),tx(r*.18,r*.28),tx(-r*1.15,r*.62)];
      const band=[tx(r*.12,-r*.29),tx(r*.34,-r*.31),tx(r*.34,r*.31),tx(r*.12,r*.29)];
      const cork=tx(r*.46,0), r1=tx(-r*1.05,-r*.22), r2=tx(r*.12,-r*.1), r3=tx(-r*1.05,r*.22), r4=tx(r*.12,r*.1);
      return `<polygon points="${pts(sk)}" style="fill:#f3f6fa"/>`
        +`<polyline class="i" points="${pts([r1,r2])}" style="fill:none;stroke:#9fb0c4;stroke-width:1.3"/>`
        +`<polyline class="i" points="${pts([r3,r4])}" style="fill:none;stroke:#9fb0c4;stroke-width:1.3"/>`
        +`<polygon points="${pts(band)}" style="fill:var(--bad)"/>`
        +`<circle cx="${q(cork[0])}" cy="${q(cork[1])}" r="${q(r*.34)}" style="fill:#fffdf8"/>`;
    }
    const rx=r*(1+sq*.55), ry=r*(1-sq*.9), cy2=cy+r*sq*.8;
    const cols={base:["#fffdf8","#e3ddd1"],soccer:["#ffffff","#dfe6ef"],tennis:["#d8eb4e","#b3c92c"],ping:["#f7a440","#db7e1d"],golf:["#fbfdff","#dbe3ee"],basket:["#e57a35","#b85418"],plain:[MAT[o.m||"sun"][0],MAT[o.m||"sun"][1]]}[k]||["#fffdf8","#e3ddd1"];
    let s=`<ellipse cx="${q(cx)}" cy="${q(cy2)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:${cols[0]}"/>`
      +`<path class="n" d="M${q(cx-rx*.55)} ${q(cy2+ry*.62)}A${q(rx)} ${q(ry)} 0 0 0 ${q(cx+rx*.72)} ${q(cy2-ry*.55)}A${q(rx*.95)} ${q(ry*.95)} 0 0 1 ${q(cx-rx*.55)} ${q(cy2+ry*.62)}Z" style="fill:${cols[1]};opacity:.65"/>`
      +`<ellipse class="n" cx="${q(cx-rx*.3)}" cy="${q(cy2-ry*.32)}" rx="${q(rx*.24)}" ry="${q(ry*.15)}" style="fill:#fff;opacity:.7"/>`;
    if(k==="base"){
      s+=`<path class="i" d="M${q(cx-rx*.48)} ${q(cy2-ry*.62)}Q${q(cx-rx*.06)} ${q(cy2)} ${q(cx-rx*.48)} ${q(cy2+ry*.62)}" style="fill:none;stroke:#c83c2b;stroke-width:1.8"/>`
        +`<path class="i" d="M${q(cx+rx*.48)} ${q(cy2-ry*.62)}Q${q(cx+rx*.06)} ${q(cy2)} ${q(cx+rx*.48)} ${q(cy2+ry*.62)}" style="fill:none;stroke:#c83c2b;stroke-width:1.8"/>`;
    } else if(k==="soccer"){
      const pt=Array.from({length:5},(_,i)=>{ const a=-Math.PI/2+i*Math.PI*2/5; return [cx+Math.cos(a)*rx*.34,cy2+Math.sin(a)*ry*.34]; });
      s+=`<polygon points="${pts(pt)}" style="fill:#24304a"/>`
        +pt.map(([px,py])=>`<line class="i" x1="${q(px)}" y1="${q(py)}" x2="${q(cx+(px-cx)*2.1)}" y2="${q(cy2+(py-cy2)*2.1)}" style="stroke:#24304a;stroke-width:1.3"/>`).join("");
    } else if(k==="tennis"){
      s+=`<path class="i" d="M${q(cx-rx*.62)} ${q(cy2-ry*.52)}Q${q(cx)} ${q(cy2+ry*.08)} ${q(cx+rx*.62)} ${q(cy2-ry*.52)}" style="fill:none;stroke:#ffffff;stroke-width:2.1"/>`
        +`<path class="i" d="M${q(cx-rx*.56)} ${q(cy2+ry*.62)}Q${q(cx)} ${q(cy2+ry*.16)} ${q(cx+rx*.56)} ${q(cy2+ry*.62)}" style="fill:none;stroke:#ffffff;stroke-width:2.1"/>`;
    } else if(k==="golf"){
      for(const [dx,dy] of [[-.35,-.25],[0,-.35],[.35,-.2],[-.45,.15],[-.1,.05],[.28,.12],[-.2,.42],[.18,.42]])
        s+=`<circle class="n" cx="${q(cx+dx*rx)}" cy="${q(cy2+dy*ry)}" r="${q(Math.max(1.3,r*.09))}" style="fill:#b9c6d6"/>`;
    } else if(k==="basket"){
      s+=`<line class="i" x1="${q(cx-rx*.92)}" y1="${q(cy2)}" x2="${q(cx+rx*.92)}" y2="${q(cy2)}" style="stroke:#2b1f18;stroke-width:1.5"/>`
        +`<line class="i" x1="${q(cx)}" y1="${q(cy2-ry*.92)}" x2="${q(cx)}" y2="${q(cy2+ry*.92)}" style="stroke:#2b1f18;stroke-width:1.5"/>`
        +`<path class="i" d="M${q(cx-rx*.52)} ${q(cy2-ry*.72)}Q${q(cx-rx*.18)} ${q(cy2)} ${q(cx-rx*.52)} ${q(cy2+ry*.72)}" style="fill:none;stroke:#2b1f18;stroke-width:1.4"/>`
        +`<path class="i" d="M${q(cx+rx*.52)} ${q(cy2-ry*.72)}Q${q(cx+rx*.18)} ${q(cy2)} ${q(cx+rx*.52)} ${q(cy2+ry*.72)}" style="fill:none;stroke:#2b1f18;stroke-width:1.4"/>`;
    }
    // 회전 방향 화살표 (공이 +x 오른쪽 아래로 날아갈 때 기준)
    const sp=o.spin;
    if(sp==="top"||sp==="back"){
      const rr=r*1.32, cw=sp==="top";
      const sx=cx+Math.cos(cw?-2.25:0.55)*rr, sy=cy2+Math.sin(cw?-2.25:0.55)*rr;
      const ex=cx+Math.cos(cw?0.35:-2.05)*rr, ey=cy2+Math.sin(cw?0.35:-2.05)*rr;
      const ta=cw?0.35+Math.PI/2:-2.05-Math.PI/2;
      const ah=[[ex,ey],[ex+Math.cos(ta+2.5)*9,ey+Math.sin(ta+2.5)*9],[ex+Math.cos(ta-2.5)*9,ey+Math.sin(ta-2.5)*9]];
      s+=`<path class="i" d="M${q(sx)} ${q(sy)}A${q(rr)} ${q(rr)} 0 0 ${cw?1:0} ${q(ex)} ${q(ey)}" style="fill:none;stroke:var(--bad);stroke-width:3"/>`
        +`<polygon points="${pts(ah)}" style="fill:var(--bad);stroke:var(--bad)"/>`;
    } else if(sp==="ccw"||sp==="cw"){
      const rx2=r*1.45, ry2=r*.66, ccw=sp==="ccw";
      const sa=ccw?1.9:-1.9, ea=ccw?-2.0:2.0;
      const sx=cx+Math.cos(sa)*rx2, sy=cy2+Math.sin(sa)*ry2;
      const ex=cx+Math.cos(ea)*rx2, ey=cy2+Math.sin(ea)*ry2;
      const dx=ccw?Math.sin(ea)*rx2:-Math.sin(ea)*rx2, dy=ccw?-Math.cos(ea)*ry2:Math.cos(ea)*ry2;
      const ta=Math.atan2(dy,dx);
      const ah=[[ex,ey],[ex+Math.cos(ta+2.5)*9,ey+Math.sin(ta+2.5)*9],[ex+Math.cos(ta-2.5)*9,ey+Math.sin(ta-2.5)*9]];
      s+=`<path class="i" d="M${q(sx)} ${q(sy)}A${q(rx2)} ${q(ry2)} 0 1 ${ccw?0:1} ${q(ex)} ${q(ey)}" style="fill:none;stroke:var(--acc);stroke-width:3"/>`
        +`<polygon points="${pts(ah)}" style="fill:var(--acc);stroke:var(--acc)"/>`;
    }
    return s;
  };
  SIZE.sport3Ball=[44,44,44];

  // 2) 스포츠 구조물 (kind: goal|fence|flag|net|racket|wall|dome)
  ART.sport3Prop=(w,d,h,o)=>{
    const k=o.kind||"goal";
    if(k==="goal"){
      let s=pg([[0,0,0],[w,0,0],[w,0,h*.85],[0,0,h]],"rgba(255,255,255,.22)")
        +pg([[w,0,0],[w,d,0],[w,d,h*.85],[w,0,h*.85]],"rgba(255,255,255,.28)")
        +pg([[0,0,h],[w,0,h*.85],[w,d,h*.85],[0,d,h]],"rgba(255,255,255,.18)");
      for(let i=1;i<5;i++) s+=line([[w,d*i/5,0],[w,d*i/5,h*.85]],"rgba(120,135,155,.55)",1.2);
      for(let i=1;i<4;i++) s+=line([[w,0,h*.85*i/4],[w,d,h*.85*i/4]],"rgba(120,135,155,.55)",1.2);
      s+=line([[0,0,0],[0,0,h],[0,d,h],[0,d,0]],"#fffdf8",6)+line([[0,0,0],[0,0,h],[0,d,h],[0,d,0]],"var(--outline)",1.8)
        +line([[0,0,h],[w,0,h*.85],[w,0,0]],"#dfe6ee",3)+line([[0,d,h],[w,d,h*.85],[w,d,0]],"#dfe6ee",3)+line([[w,0,h*.85],[w,d,h*.85]],"#dfe6ee",3);
      return s;
    }
    if(k==="fence"){
      let s=cube(w*.35,0,0,10,d,h*.88,MAT.green)+cube(w*.35,0,h*.88,10,d,h*.12,MAT.sun);
      if(o.text) s+=word(o.text,"R",w*.35+10,d/2,h*.45,16,"#fff");
      return s;
    }
    if(k==="flag"){
      const r=Math.min(w,d)*.44, dr=o.dir??1;
      let s=disc(w/2,d/2,1,r,"#55a66d")+disc(w/2,d/2,2,4.5,"#24304a")+line([[w/2,d/2,2],[w/2,d/2,h]],"#fffdf8",3.2)+line([[w/2,d/2,2],[w/2,d/2,h]],"var(--outline)",1.2);
      const tip=dr===2?[w/2,d/2+28,h-12]:dr===-2?[w/2,d/2-28,h-12]:[w/2+dr*28,d/2,h-12];
      s+=pg([[w/2,d/2,h],[w/2,d/2,h-22],tip],o.m==="acc"?"var(--acc)":"var(--bad)");
      return s;
    }
    if(k==="net"){
      let s=pg([[w/2,0,h*.15],[w/2,d,h*.15],[w/2,d,h],[w/2,0,h]],"rgba(255,255,255,.35)");
      for(let i=1;i<7;i++) s+=line([[w/2,d*i/7,h*.15],[w/2,d*i/7,h]],"rgba(60,75,95,.5)",1.1);
      for(let i=1;i<3;i++) s+=line([[w/2,0,h*(.15+.85*i/3)],[w/2,d,h*(.15+.85*i/3)]],"rgba(60,75,95,.5)",1.1);
      s+=line([[w/2,0,h],[w/2,d,h]],"#fff",4)+cyl(w/2,2,0,4,h+4,MAT.navy)+cyl(w/2,d-2,0,4,h+4,MAT.navy);
      return s;
    }
    if(k==="racket"){
      const tl=o.tilt||"flat", [cx,cy]=P(w/2,d/2,h*.55), ang=tl==="top"?-32:tl==="back"?38:0;
      const head=o.sty==="tennis"
        ?`<ellipse cx="${q(cx)}" cy="${q(cy)}" rx="22" ry="29" style="fill:rgba(255,255,255,.25);stroke:var(--acc);stroke-width:4.5"/>`
          +`<line class="i" x1="${q(cx-15)}" y1="${q(cy)}" x2="${q(cx+15)}" y2="${q(cy)}" style="stroke:#6a7890;stroke-width:1.2"/>`
          +`<line class="i" x1="${q(cx)}" y1="${q(cy-24)}" x2="${q(cx)}" y2="${q(cy+24)}" style="stroke:#6a7890;stroke-width:1.2"/>`
          +`<rect x="${q(cx-4)}" y="${q(cy+27)}" width="8" height="24" rx="3" style="fill:#35445f"/>`
        :`<ellipse cx="${q(cx)}" cy="${q(cy)}" rx="22" ry="24" style="fill:var(--bad)"/>`
          +`<rect x="${q(cx-5)}" y="${q(cy+22)}" width="10" height="22" rx="3" style="fill:#d6b27b"/>`;
      return `<g transform="rotate(${ang} ${q(cx)} ${q(cy)})">${head}</g>`;
    }
    if(k==="wall"){
      let s=cube(w*.2,0,0,w*.6,d,4,MAT.green);
      for(let i=0;i<3;i++) s+=man(w/2,d*(.18+i*.32),4,h*.9,"navy");
      return s;
    }
    // dome
    const [a,b]=P(w/2,d/2,10), rx=w*.62, ry=h*.85;
    return cube(0,0,0,w,d,10,MAT.steel)+`<path d="M${q(a-rx)} ${q(b)}A${q(rx)} ${q(ry)} 0 0 1 ${q(a+rx)} ${q(b)}Z" style="fill:rgba(160,195,230,.36);stroke:#47607a;stroke-width:2.5"/>`
      +`<path class="i" d="M${q(a-rx*.45)} ${q(b)}A${q(rx*.45)} ${q(ry*.96)} 0 0 1 ${q(a+rx*.45)} ${q(b)}" style="fill:none;stroke:rgba(71,96,122,.45);stroke-width:1.6"/>`;
  };
  SIZE.sport3Prop=[80,120,90];

  // 3) 바람 자루 · 고도 게이지 · 높이 자 (kind: sock|alt|ruler)
  ART.sport3Wind=(w,d,h,o)=>{
    const k=o.kind||"sock";
    if(k==="ruler"){
      const lv=Math.max(0,Math.min(1,o.lvl??.5)), mz=6+lv*(h-14);
      let s=cube(w*.2,d*.2,0,w*.6,d*.6,6,MAT.steel)+cube(w*.42,d*.42,6,8,8,h-6,MAT.white);
      for(let i=1;i<=5;i++) s+=line([[w*.42,d*.42,6+(h-10)*i/5],[w*.42+16,d*.42,6+(h-10)*i/5]],"#35445f",1.6);
      s+=cube(w*.22,d*.22,mz-4,w*.56,d*.56,8,MAT.sun);
      return s;
    }
    if(k==="alt"){
      const lv=Math.max(0,Math.min(1,o.lvl??.5)), cols=["#4d88c8","#73a9de","#a5cbe9","#d5e8f7"];
      let s=cube(0,0,0,w,d,6,MAT.green);
      for(let i=0;i<4;i++) s+=cube(6,6,6+i*(h-10)/4,w-12,d-12,(h-10)/4-1,[cols[i],cols[i],cols[i]]);
      const mz=8+lv*(h-18);
      s+=cube(-4,d*.25,mz-4,w+8,d*.5,8,MAT.sun);
      return s;
    }
    // windsock
    const wd=o.wdir||"tail", str=Math.max(0,Math.min(1,o.str??.7)), mx=w/2, my=d/2;
    let s=cyl(mx,my,0,12,6,MAT.steel)+line([[mx,my,6],[mx,my,h]],"var(--outline)",4.2)+line([[mx,my,6],[mx,my,h]],"#dfe6ee",1.8);
    const dv={tail:[1,0],head:[-1,0],left:[0,-1],right:[0,1],calm:[.2,0]}[wd]||[1,0];
    const len=18+str*34, drop=(1-str)*26+4;
    const p0=[mx,my,h-3], p1=[mx+dv[0]*len*.5,my+dv[1]*len*.5,h-3-drop*.4], p2=[mx+dv[0]*len,my+dv[1]*len,h-3-drop];
    s+=pg([[p0[0],p0[1],p0[2]+7],[p1[0],p1[1],p1[2]+5],[p1[0],p1[1],p1[2]-5],[p0[0],p0[1],p0[2]-7]],"var(--bad)")
      +pg([[p1[0],p1[1],p1[2]+5],[p2[0],p2[1],p2[2]+3],[p2[0],p2[1],p2[2]-3],[p1[0],p1[1],p1[2]-5]],"#fffdf8");
    return s;
  };
  SIZE.sport3Wind=[60,60,110];
})();

/* ───────── 1. 공이 그리는 포물선 (PROJECTILE) ───────── */
const PROJECTILE=(()=>{
  const G=9.8, V0=20, deg2r=d=>d*Math.PI/180;
  const calc=(v,deg,h0=0)=>{
    const r=deg2r(deg), vx=v*Math.cos(r), vz=v*Math.sin(r);
    const T=(vz+Math.sqrt(vz*vz+2*G*h0))/G, R=vx*T, H=h0+(vz*vz)/(2*G), tTop=vz/G;
    return {vx,vz,T,R,H,tTop};
  };
  const arcPts=(v,deg,h0,sx,sz,x0=-250,n=24)=>{
    const {vx,vz,T}=calc(v,deg,h0);
    return seq(n+1,i=>{ const t=T*i/n; return [x0+vx*t*sx,0,Math.max(4,4+(h0+vz*t-.5*G*t*t)*sz)]; });
  };
  const posAt=(v,deg,h0,frac,sx,sz,x0=-250)=>{
    const {vx,vz,T}=calc(v,deg,h0), t=T*frac;
    return [x0+vx*t*sx, 0, Math.max(4,4+(h0+vz*t-.5*G*t*t)*sz)];
  };
  const SPORTS=[
    ["포환던지기",14,41,2,"plain","어깨 높이(약 2m)에서 밀어 올려 45°보다 조금 낮은 41° 안팎이 유리해요."],
    ["농구 자유투",7.5,52,2,"basket","림을 위에서 넓게 보려면 50°가 넘는 높은 각도로 부드럽게 올려야 해요."],
    ["야구 내야 송구",30,15,1.6,"base","멀리보다 빨리 닿아야 해서 15° 안팎으로 낮고 빠르게 던져요."],
    ["배구 높은 토스",11,70,2.2,"soccer","공격수가 타이밍을 맞출 시간을 벌려고 70° 안팎으로 높이 띄워요."]
  ];
  return {
    id:"projectile",title:"공이 그리는 포물선",sub:"던진 공은 가로와 세로의 두 움직임이 합쳐져 날아가요.",
    legend:"공기 저항이 없는 단순 모형으로 계산한 예시예요.",
    key:"포물선 발사각도 45도 체공시간 최고점 쌍둥이각도",
    init:()=>({step:0,deg:45,t:.58,run:0,deg2:30,v:20,ak:1,h0:2,deg3:42,sp:0}),
    enter:S=>{ S.t=.58; S.run=0; },
    changed:(S,k)=>{ if(k==="deg"){ S.t=.58; S.run=0; } },
    acts:{fly:(S,dt)=>{ if(!S.run){ S.t=0; S.run=1; return; } S.t=Math.min(1,S.t+dt*.7); if(S.t>=1){ S.run=0; return false; } }},
    goals:[["가로와 세로를 따로 보기",0],["각도에 따라 바뀌는 거리",1],["같은 거리의 두 각도",3],["최고점과 체공 시간 계산",4],["던지는 높이와 종목별 궤적",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["가로 속도","일정해요",0],["세로 속도","중력으로 변해요",1]];
      if(s===1||s===2){ const a=calc(V0,S.deg); return [["발사 각도",S.deg+"°",0],["날아간 거리",a.R.toFixed(1)+"m",1],["체공 시간",a.T.toFixed(2)+"초",0]]; }
      if(s===3){ const a=calc(V0,S.deg2), b=calc(V0,90-S.deg2); return [[S.deg2+"° 거리",a.R.toFixed(1)+"m",1],[(90-S.deg2)+"° 거리",b.R.toFixed(1)+"m",1]]; }
      if(s===4){ const dg=[30,45,60][S.ak], a=calc(S.v,dg); return [["최고 높이",a.H.toFixed(1)+"m",1],["체공 시간",a.T.toFixed(2)+"초",0]]; }
      if(s===5){ const a=calc(14,S.deg3,S.h0), best=Math.round(Math.atan(14/Math.sqrt(196+2*G*S.h0))*180/Math.PI); return [["날아간 거리",a.R.toFixed(1)+"m",1],["가장 먼 각도","약 "+best+"°",0]]; }
      const [,v,d,h0]=SPORTS[S.sp], a=calc(v,d,h0); return [["추천 각도","약 "+d+"°",1],["체공 시간",a.T.toFixed(2)+"초",0]];
    },
    steps:[
      {n:"가로와 세로",k:"개념",h:"던진 공은 두 움직임이 합쳐져요",
       b:`<p>앞으로 미끄러지는 스케이트와 아래로 떨어지는 사과가 동시에 일어난다고 생각해 봐요. 공의 길은 가로와 세로를 따로 떼어 보면 쉬워요.</p><p>공기가 없다면 가로 속도는 일정하고, 세로만 중력에 끌려 <b>포물선</b>을 그려요.</p>`,
       r:`힘과 운동(motion) 앱의 ‘던진 공의 길’에서 중력이 속도를 바꾸는 원리를 더 볼 수 있어요.`,
       scene:()=>{
         const pad=part("pad","fl",0,0,{w:580,d:130,h:6}), p=part("person","th",-255,0,{h:54,m:"acc"});
         const pts5=seq(5,i=>posAt(V0,45,0,(i+1)/6,11,10,-230));
         const bs=pts5.map((q,i)=>part("sport3Ball","b"+i,q[0],0,{z:q[2],w:30,d:30,h:30,kind:"base"}));
         const drops=pts5.map(q=>({p:[[q[0],0,6],[q[0],0,q[2]]],tone:"mute",over:1}));
         return {B:[pad,p,...bs],W:[{p:arcPts(V0,45,0,11,10,-230),tone:"acc",over:1},...drops],L:[under(p,"던지는 곳"),above(bs[2],"최고점",{tone:"sun"}),{id:"g",x:200,y:0,z:6,dy:42,text:"가로 간격은 늘 같아요",tone:"mute"}],V:[[-260,-70,0],[260,70,150]]};
       }},
      {n:"각도 조절",k:"직접 해보기",h:"어느 각도로 던져야 가장 멀리 갈까요?",
       b:`<p>초속 <b>20m</b>로 공을 던져 봐요. 각도를 바꾸며 공이 떨어지는 자리를 살펴보세요.</p>`,
       c:S=>{ const a=calc(V0,S.deg); return ctl(range("던지는 각도","deg",S.deg,15,75,5,S.deg+"°","낮게 15°","높게 75°")+playBtn("fly","공 던지기",16))+`<p>거리 <b>${a.R.toFixed(1)}m</b>, 최고 높이 ${a.H.toFixed(1)}m예요. ${S.deg===45?"공기가 없을 때 <b>45°</b>가 가장 멀리 날아가요!":S.deg<45?"낮아서 금방 땅에 닿아요. 각도를 조금 올려 보세요.":"높이 뜨지만 앞으로 덜 나가요. 각도를 낮춰 보세요."}</p>`; },
       scene:S=>{
         const a=calc(V0,S.deg), pad=part("pad","fl",0,0,{w:580,d:130,h:6}), p=part("person","th",-250,0,{h:54,m:"acc"});
         const bp=posAt(V0,S.deg,0,S.t,11.2,9,-230), ball=part("sport3Ball","ball",bp[0],0,{z:bp[2],w:34,d:34,h:34,kind:"base"});
         const lx=-230+a.R*11.2, fg=part("sport3Prop","fg",lx,0,{z:6,w:50,d:50,h:66,kind:"flag",dir:1});
         return {B:[pad,p,fg,ball],W:[{p:arcPts(V0,S.deg,0,11.2,9,-230),tone:"acc",over:1}],L:[under(p,S.deg+"°"),above(fg,a.R.toFixed(1)+"m",{tone:"sun"})],V:[[-260,-70,0],[270,70,195]]};
       }},
      {n:"45도의 비밀",k:"직접 해보기",h:"가로 속도와 체공 시간의 균형이에요",
       b:`<p>날아간 거리는 <b>가로 속도 × 체공 시간</b>이에요. 각도를 바꾸면 두 막대가 서로 반대로 움직여요.</p>`,
       c:S=>{ const a=calc(V0,S.deg); return ctl(range("던지는 각도","deg",S.deg,15,75,5,S.deg+"°","15°","75°"))+`<p>가로 <b>${a.vx.toFixed(1)}m/s</b> × 시간 <b>${a.T.toFixed(2)}초</b> = <b>${a.R.toFixed(1)}m</b>. ${S.deg===45?"둘 다 적당히 커서 곱한 값이 최대예요.":S.deg<45?"가로는 빠르지만 떠 있는 시간이 짧아요.":"오래 떠 있지만 앞으로 가는 속도가 느려요."}</p>`; },
       r:`높이와 거리가 같은 땅에서 공기가 없다고 할 때만 45°가 최대예요.`,
       scene:S=>{
         const a=calc(V0,S.deg), b1=part("bar","vx",-195,0,{w:68,d:60,h:Math.max(8,a.vx*8),m:"acc",grow:1}), b2=part("bar","tm",0,0,{w:68,d:60,h:Math.max(8,a.T*38),m:"teal",grow:1}), b3=part("bar","rn",195,0,{w:76,d:64,h:Math.max(8,a.R*4.2),m:S.deg===45?"sun":"navy",grow:1});
         return {B:[b1,b2,b3],L:[above(b1,`가로 ${a.vx.toFixed(1)}m/s`),under(b1,"가로 속도"),above(b2,`시간 ${a.T.toFixed(2)}초`),under(b2,"체공 시간"),above(b3,`거리 ${a.R.toFixed(1)}m`,{tone:S.deg===45?"sun":"mute"})],V:[[-240,-60,0],[240,60,190]]};
       }},
      {n:"쌍둥이 각도",k:"직접 해보기",h:"두 각도가 똑같은 자리에 떨어져요",
       b:`<p>합이 <b>90°</b>인 두 각도(예: 30°와 60°)로 같은 세기로 던지면, 신기하게도 <b>같은 거리</b>에 떨어져요.</p>`,
       c:S=>{ const d1=S.deg2, d2=90-d1, a=calc(V0,d1), b=calc(V0,d2); return ctl(range("첫 번째 각도","deg2",S.deg2,15,75,5,`${d1}°와 ${d2}°`,"15°","75°"))+`<p>둘 다 <b>${a.R.toFixed(1)}m</b>에 떨어져요. ${d1===45?"45°는 짝도 45°라 길이 하나뿐이에요.":`낮은 ${Math.min(d1,d2)}°는 ${Math.min(a.T,b.T).toFixed(2)}초 만에 빨리 닿고, 높은 ${Math.max(d1,d2)}°는 ${Math.max(a.T,b.T).toFixed(2)}초 동안 떠 있어요.`}</p>`; },
       r:`야구 외야 송구는 빨리 닿는 낮은 각도가 유리하고, 축구 로빙 패스는 수비 머리를 넘기려 높은 각도를 써요.`,
       scene:S=>{
         const d1=S.deg2, d2=90-d1, a=calc(V0,d1), pad=part("pad","fl",0,0,{w:580,d:130,h:6}), p=part("person","th",-250,0,{h:54,m:"acc"});
         const lx=-230+a.R*11.2, fg=part("sport3Prop","fg",lx,0,{z:6,w:48,d:48,h:62,kind:"flag",dir:1});
         const lo=Math.min(d1,d2), hi=Math.max(d1,d2);
         const p1=posAt(V0,lo,0,.38,11.2,8.5,-230), p2=posAt(V0,hi,0,.52,11.2,8.5,-230);
         const b1=part("sport3Ball","b1",p1[0],0,{z:p1[2],w:30,d:30,h:30,kind:"base"}), b2=part("sport3Ball","b2",p2[0],0,{z:p2[2],w:30,d:30,h:30,kind:"tennis"});
         const L=[under(fg,`둘 다 ${a.R.toFixed(1)}m`,{tone:"sun"}),under(b1,lo+"°",{tone:"mute"})];
         if(d1!==45) L.push(above(b2,hi+"°",{tone:"sun"}));
         return {B:[pad,p,fg,b1,...(d1===45?[]:[b2])],W:[{p:arcPts(V0,d1,0,11.2,8.5,-230),tone:"acc",over:1},{p:arcPts(V0,d2,0,11.2,8.5,-230),tone:"sun",over:1}],L,V:[[-260,-70,0],[270,70,195]]};
       }},
      {n:"높이와 시간",k:"직접 해보기",h:"최고점과 체공 시간을 계산해요",
       b:`<p>세로 속도만 알면 최고 높이(<b>v<sub>세로</sub>² ÷ 2g</b>)와 체공 시간(<b>2v<sub>세로</sub> ÷ g</b>)을 바로 구해요.</p>`,
       c:S=>{ const dg=[30,45,60][S.ak], a=calc(S.v,dg); return ctl(range("던지는 속도","v",S.v,10,30,5,S.v+"m/s","10m/s","30m/s")+picks("각도","ak",["30°","45°","60°"],S.ak))+`<p>세로 속도 ${a.vz.toFixed(1)}m/s → 최고 높이 <b>${a.H.toFixed(1)}m</b>, 체공 <b>${a.T.toFixed(2)}초</b>예요. 속도를 2배로 올리면 시간은 2배지만 높이는 <b>4배</b>가 돼요.</p>`; },
       scene:S=>{
         const dg=[30,45,60][S.ak], a=calc(S.v,dg), pad=part("pad","fl",-30,0,{w:460,d:120,h:6});
         const rl=part("sport3Wind","rl",-210,0,{z:6,w:52,d:52,h:155,kind:"ruler",lvl:Math.min(1,a.H/35)});
         const ck=part("clock","ck",230,0,{w:72,d:72,h:84,t:Math.min(.95,a.T/6)});
         const ap=posAt(S.v,dg,0,.5,5.2,4.4,-170), b=part("sport3Ball","b0",ap[0],0,{z:ap[2],w:34,d:34,h:34,kind:"base"});
         return {B:[pad,rl,b,ck],W:[{p:arcPts(S.v,dg,0,5.2,4.4,-170),tone:"acc",over:1}],L:[above(rl,`높이 ${a.H.toFixed(1)}m`,{tone:"sun"}),under(ck,`체공 ${a.T.toFixed(2)}초`)],V:[[-240,-70,0],[270,70,180]]};
       }},
      {n:"던지는 높이",k:"직접 해보기",h:"높은 곳에서 던지면 45도가 아니에요",
       b:`<p>포환은 땅이 아니라 <b>어깨 높이</b>에서 밀어요. 초속 14m로 던질 때 높이와 각도를 바꿔 보세요.</p>`,
       c:S=>{ const a=calc(14,S.deg3,S.h0), best=Math.round(Math.atan(14/Math.sqrt(196+2*G*S.h0))*180/Math.PI); return ctl(pickN("출발 높이","h0",[0,2,6,12],S.h0,"m")+GAP+range("던지는 각도","deg3",S.deg3,25,50,1,S.deg3+"°","25°","50°"))+`<p>거리 <b>${a.R.toFixed(1)}m</b>예요. 출발이 높을수록 떨어지는 시간이 이미 확보돼서, <b>약 ${best}°</b>처럼 조금 낮춰야 더 멀리 가요.</p>`; },
       r:`실제 포환던지기 선수들도 45°가 아니라 대략 40~42° 안팎으로 밀어 올려요.`,
       scene:S=>{
         const a=calc(14,S.deg3,S.h0), pad=part("pad","fl",20,0,{w:540,d:120,h:6});
         const ph=Math.max(4,S.h0*7), st=part("bar","st",-220,0,{z:6,w:60,d:60,h:ph,m:"steel"}), p=part("person","th",-220,0,{z:6+ph,h:46,m:"acc"});
         const lx=-200+a.R*13, fg=part("sport3Prop","fg",lx,0,{z:6,w:46,d:46,h:60,kind:"flag",dir:1});
         const bp=posAt(14,S.deg3,S.h0,.55,13,7,-200), b=part("sport3Ball","b0",bp[0],0,{z:bp[2],w:30,d:30,h:30,kind:"plain",m:"navy"});
         return {B:[pad,st,p,fg,b],W:[{p:arcPts(14,S.deg3,S.h0,13,7,-200),tone:"acc",over:1}],L:[under(st,`높이 ${S.h0}m`),above(fg,a.R.toFixed(1)+"m",{tone:"sun"})],V:[[-250,-70,0],[270,70,180]]};
       }},
      {n:"종목별 궤적",k:"직접 해보기",h:"종목마다 알맞은 포물선이 달라요",
       b:`<p>모든 운동이 ‘가장 멀리’를 노리지는 않아요. 목표에 따라 고르는 각도가 달라져요.</p>`,
       c:S=>ctl(picks("종목 고르기","sp",SPORTS.map(x=>x[0]),S.sp))+`<p><b>${SPORTS[S.sp][0]}</b>(약 ${SPORTS[S.sp][2]}°): ${SPORTS[S.sp][5]}</p>`,
       r:`여기에 다음 레슨에서 배울 공기 저항까지 더하면, 실제 경기의 궤적에 훨씬 가까워져요.`,
       scene:S=>{
         const [,v,d,h0,bk]=SPORTS[S.sp], a=calc(v,d,h0), sx=420/Math.max(10,a.R), sz=Math.min(18,125/Math.max(3,a.H));
         const pad=part("pad","fl",0,0,{w:560,d:130,h:6}), p=part("person","th",-235,0,{z:6,h:52,m:"acc"});
         const bp=posAt(v,d,h0,.55,sx,sz,-215), b=part("sport3Ball","spb",bp[0],0,{z:bp[2],w:36,d:36,h:36,kind:bk,m:"navy"});
         const tg=part("sport3Prop","tg",215,0,{z:6,w:56,d:70,h:66,kind:S.sp===3?"net":S.sp===2?"fence":"flag",dir:1});
         return {B:[pad,p,tg,b],W:[{p:arcPts(v,d,h0,sx,sz,-215),tone:"sun",over:1}],L:[under(p,`${d}°`),above(b,SPORTS[S.sp][0],{tone:"sun"})],V:[[-260,-70,0],[260,70,180]]};
       }}
    ]
  };
})();

/* ───────── 2. 공기가 붙잡아요 (AIRDRAG) ───────── */
const AIRDRAG=(()=>{
  const G=9.8;
  // k = 0.5 * rho * Cd * A / m (해수면 예시 값, m^-1)
  const BALLS=[
    {n:"포환",k:.00045,kind:"plain",m:"navy",note:"무겁고 작아서 공기가 거의 못 붙잡아요."},
    {n:"야구공",k:.0064,kind:"base",m:"white",note:"빠르게 던지면 공기가 비거리를 크게 줄여요."},
    {n:"축구공",k:.0135,kind:"soccer",m:"white",note:"부피가 커서 속도가 붙을수록 저항이 커요."},
    {n:"테니스공",k:.020,kind:"tennis",m:"sun",note:"가볍고 겉면에 털이 있어 공기가 잘 걸려요."},
    {n:"탁구공",k:.134,kind:"ping",m:"sun",note:"속이 비어 아주 가벼워서 금방 느려져요."},
    {n:"셔틀콕",k:.24,kind:"shuttle",m:"white",note:"깃털이 넓고 가벼워 낙하산처럼 뚝 떨어져요."}
  ];
  const sim=memo((v0,deg,k)=>{
    const r=deg*Math.PI/180, dt=.01;
    let x=0, z=0, vx=v0*Math.cos(r), vz=v0*Math.sin(r), t=0, H=0;
    const pts=[[0,0]];
    for(let i=0;i<1500;i++){
      const sp=Math.hypot(vx,vz), ax=-k*sp*vx, az=-G-k*sp*vz;
      vx+=ax*dt; vz+=az*dt; x+=vx*dt; z+=vz*dt; t+=dt;
      if(z>H) H=z;
      if(z<0){ const f=(pts.at(-1)[1])/(pts.at(-1)[1]-z); x=pts.at(-1)[0]+(x-pts.at(-1)[0])*f; pts.push([x,0]); break; }
      if(i%3===0) pts.push([x,z]);
    }
    return {R:x,H,T:t,pts};
  });
  const sample=(arr,f)=>{ const idx=Math.min(arr.length-1,Math.max(0,Math.floor(f*(arr.length-1)))); return arr[idx]; };
  const to3d=(pts,sx,sz,x0=-240)=>pts.map(([x,z])=>[x0+x*sx,0,6+z*sz]);
  const rhoPct=alt=>Math.exp(-alt/8500);
  return {
    id:"air-drag",title:"공기가 붙잡아요",sub:"현실에서는 공기가 공을 붙잡아 궤적이 크게 달라져요.",
    legend:"단순화한 공기 저항 모형으로 계산한 예시예요.",
    key:"공기저항 속도제곱 셔틀콕 탁구공 최적각도 공기밀도",
    init:()=>({step:0,spd:20,drag:1,v0:35,bk:3,deg:35,alt:0,cmp:1,t:.62,run:0}),
    enter:S=>{ S.t=.62; S.run=0; },
    changed:(S,k)=>{ if(k==="drag"||k==="v0"){ S.t=.62; S.run=0; } },
    acts:{fly:(S,dt)=>{ if(!S.run){ S.t=0; S.run=1; return; } S.t=Math.min(1,S.t+dt*.65); if(S.t>=1){ S.run=0; return false; } }},
    goals:[["공기 저항의 정체",0],["속도의 제곱에 비례",1],["저항 켜고 끄기 비교",2],["가볍고 큰 공의 감속",3],["45도보다 낮은 최적 각도",4],["공기 밀도와 종목 공 비교",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["공의 방향","앞으로",0],["공기 저항","반대 방향",1]];
      if(s===1){ const f=(S.spd/10)**2; return [["공의 속도",S.spd+"m/s",0],["공기 저항",f.toFixed(1)+"배 (10m/s 기준)",1]]; }
      if(s===2){ const vac=sim(S.v0,40,0), air=sim(S.v0,40,BALLS[1].k); return [["공기 없을 때",vac.R.toFixed(1)+"m",0],["공기 있을 때",air.R.toFixed(1)+"m",1]]; }
      if(s===3){ const b=BALLS[[0,1,4,5][S.bk]], a=sim(30,40,b.k); return [["선택한 공",b.n,0],["30m/s 비거리",a.R.toFixed(1)+"m",1]]; }
      if(s===4){ const a=sim(35,S.deg,BALLS[2].k); return [["발사 각도",S.deg+"°",0],["날아간 거리",a.R.toFixed(1)+"m",1]]; }
      if(s===5){ const rp=rhoPct(S.alt), a=sim(38,38,BALLS[1].k*rp); return [["공기 밀도",Math.round(rp*100)+"%",0],["예시 비거리",a.R.toFixed(1)+"m",1]]; }
      const b=BALLS[S.cmp], a=sim(30,38,b.k); return [[b.n,a.R.toFixed(1)+"m",1],["포환 대비",Math.round(a.R/sim(30,38,BALLS[0].k).R*100)+"%",0]];
    },
    steps:[
      {n:"공기라는 벽",k:"개념",h:"보이지 않지만 공기가 공을 밀어요",
       b:`<p>물속에서 손을 빠르게 휘저으면 묵직하게 걸려요. 공기도 눈에만 안 보일 뿐, 수많은 알갱이가 공 앞을 막아 서요.</p><p>공이 나아가는 반대쪽으로 붙잡는 이 힘을 <b>공기 저항</b>이라고 해요.</p>`,
       r:`공 뒤쪽에는 공기가 흩어지며 소용돌이(후류)가 생겨 공을 뒤로 잡아당겨요.`,
       scene:()=>{
         const b=part("sport3Ball","b0",0,0,{z:55,w:92,d:92,h:92,kind:"base"});
         const W=[
           {p:[[-230,0,100],[-70,0,100]],tone:"acc",arrow:1,over:1},
           {p:[[230,-30,105],[70,-30,105]],tone:"bad",flow:go2(1.1,"bad",3),over:1},
           {p:[[230,0,98],[70,0,98]],tone:"bad",flow:go2(1.1,"bad",3),over:1},
           {p:[[230,30,90],[70,30,90]],tone:"bad",flow:go2(1.1,"bad",3),over:1}
         ];
         return {B:[b],W,L:[{id:"go",x:-160,y:0,z:120,dy:-16,text:"공이 가는 방향",tone:"sun"},{id:"dr",x:170,y:0,z:120,dy:-16,text:"공기가 미는 힘",tone:"bad"}],V:[[-240,-80,0],[240,80,170]]};
       }},
      {n:"속도의 제곱",k:"직접 해보기",h:"빠를수록 저항은 제곱으로 커져요",
       b:`<p>공이 2배 빨라지면 1초에 부딪히는 공기 알갱이도 2배, 한 번 부딪힐 때 세기도 2배가 돼요. 그래서 저항은 <b>속도의 제곱</b>으로 커져요.</p>`,
       c:S=>{ const r=(S.spd/10)**2; return ctl(range("공의 속도","spd",S.spd,10,40,5,S.spd+"m/s","천천히","빠르게"))+`<p>초속 10m일 때보다 속도는 <b>${(S.spd/10).toFixed(1)}배</b>지만, 공기 저항은 <b>${r.toFixed(1)}배</b>예요. ${S.spd>=35?"아주 빠를 때는 공기가 거대한 벽처럼 느껴져요.":"속도를 2배(20m/s)나 3배(30m/s)로 올려 보세요."}</p>`; },
       scene:S=>{
         const vs=[10,20,30,40], B=chart(vs.map(v=>(v/10)**2),{x:-90,sp:126,w:62,d:58,unit:11,id:"sq",tone:i=>vs[i]===S.spd?"bad":"acc"});
         const ball=part("sport3Ball","sb",-265,0,{z:20,w:56,d:56,h:56,kind:"base"});
         const curH=((S.spd/10)**2)*11;
         return {B:[ball,...B],L:[under(ball,`${S.spd}m/s`),...B.map((b,i)=>above(b,`${(vs[i]/10)**2}배`,{tone:vs[i]===S.spd?"bad":"sun"})),...B.map((b,i)=>under(b,`${vs[i]}m/s`,{tone:vs[i]===S.spd?"":"mute"}))],V:[[-295,-60,0],[320,80,Math.max(195,curH+40)]]};
       }},
      {n:"켜고 끄기",k:"직접 해보기",h:"공기 저항을 켜고 꺼 보세요",
       b:`<p>야구공을 40°로 쳤을 때 공기가 없는 궤적과 있는 궤적을 겹쳐 봐요.</p>`,
       c:S=>{ const vac=sim(S.v0,40,0), air=sim(S.v0,40,BALLS[1].k), diff=vac.R-air.R; return ctl(picks("공기 저항","drag",["없음 (진공)","있음 (현실)"],S.drag)+GAP+range("치는 속도","v0",S.v0,20,40,5,S.v0+"m/s","20m/s","40m/s")+playBtn("fly","공 날리기",16))+`<p>공기 없을 때 ${vac.R.toFixed(1)}m, 있을 때 <b>${air.R.toFixed(1)}m</b>로 <b>${diff.toFixed(1)}m</b>나 줄었어요. 공기가 있으면 떨어지는 쪽이 더 가파른 비대칭 모양이 돼요.</p>`; },
       scene:S=>{
         const vac=sim(S.v0,40,0), air=sim(S.v0,40,BALLS[1].k), actSim=S.drag?air:vac;
         const sx=480/Math.max(40,vac.R), sz=Math.min(4.2,135/Math.max(10,vac.H));
         const pad=part("pad","fl",0,0,{w:580,d:130,h:6}), p=part("person","th",-255,0,{z:6,h:50,m:"acc"});
         const pt=sample(actSim.pts,S.t), ball=part("sport3Ball","b0",-240+pt[0]*sx,0,{z:6+pt[1]*sz,w:32,d:32,h:32,kind:"base"});
         const f1=part("sport3Prop","f1",-240+vac.R*sx,-20,{z:6,w:42,d:42,h:54,kind:"flag",dir:1,m:"acc"});
         const f2=part("sport3Prop","f2",-240+air.R*sx,22,{z:6,w:42,d:42,h:54,kind:"flag",dir:1});
         return {B:[pad,p,f1,f2,ball],W:[{p:to3d(vac.pts,sx,sz),tone:S.drag?"mute":"acc",over:1},{p:to3d(air.pts,sx,sz),tone:S.drag?"bad":"mute",over:1}],L:[above(f1,`진공 ${vac.R.toFixed(0)}m`,{tone:S.drag?"mute":"sun"}),under(f2,`공기 ${air.R.toFixed(0)}m`,{tone:S.drag?"bad":"mute"})],V:[[-260,-70,0],[270,70,180]]};
       }},
      {n:"무게와 크기",k:"직접 해보기",h:"가볍고 넓을수록 빨리 느려져요",
       b:`<p>초속 <b>30m</b>, 40°로 똑같이 쳐도 공의 무게와 넓이에 따라 감속이 확 달라져요.</p>`,
       c:S=>{ const b=BALLS[[0,1,4,5][S.bk]], a=sim(30,40,b.k); return ctl(picks("공 고르기","bk",[0,1,4,5].map(i=>BALLS[i].n),S.bk))+`<p><b>${b.n}</b>은 <b>${a.R.toFixed(1)}m</b> 날아가요. ${b.note}</p>`; },
       r:`공기 저항은 단면적에 비례하고, 버티는 관성은 질량에 비례해요. 그래서 가볍고 넓은 셔틀콕이 가장 급격히 꺾여요.`,
       scene:S=>{
         const b=BALLS[[0,1,4,5][S.bk]], a=sim(30,40,b.k), vac=sim(30,40,0);
         const sx=480/vac.R, sz=130/vac.H, pad=part("pad","fl",0,0,{w:580,d:130,h:6}), p=part("person","th",-255,0,{z:6,h:50,m:"acc"});
         const pt=sample(a.pts,.65), ball=part("sport3Ball","mb",-240+pt[0]*sx,0,{z:6+pt[1]*sz,w:40,d:40,h:40,kind:b.kind,m:b.m,ang:b.kind==="shuttle"?48:0});
         const fg=part("sport3Prop","fg",-240+a.R*sx,0,{z:6,w:44,d:44,h:56,kind:"flag",dir:1});
         return {B:[pad,p,fg,ball],W:[{p:to3d(vac.pts,sx,sz),tone:"mute",over:1},{p:to3d(a.pts,sx,sz),tone:"sun",over:1}],L:[above(ball,b.n,{tone:"sun"}),under(fg,a.R.toFixed(1)+"m")],V:[[-260,-70,0],[270,70,180]]};
       }},
      {n:"낮아진 최적각",k:"직접 해보기",h:"실제로는 45도보다 낮게 던져요",
       b:`<p>공기가 있으면 높이 띄울수록 오래 붙잡혀 속도를 잃어요. 축구공을 초속 <b>35m</b>로 찰 때 가장 먼 각도를 찾아보세요.</p>`,
       c:S=>{ const a=sim(35,S.deg,BALLS[2].k), a45=sim(35,45,BALLS[2].k); return ctl(range("발사 각도","deg",S.deg,20,55,5,S.deg+"°","낮게 20°","높게 55°"))+`<p>${S.deg}°로 차면 <b>${a.R.toFixed(1)}m</b>예요. ${a.R>a45.R+0.05?`45°(${a45.R.toFixed(1)}m)보다 더 멀리 날아가요! 저항 때문에 <b>35~40°</b> 부근이 최대예요.`:S.deg===45?"진공에서는 최고였지만, 공기 속에서는 더 낮은 각도(35~40°)가 이겨요.":"35°와 40° 부근과 비교해 보세요."}</p>`; },
       r:`공기 저항이 아주 큰 공(탁구공·셔틀콕)일수록 최적 발사 각도는 30° 아래까지 더 낮아져요.`,
       scene:S=>{
         const angs=[25,30,35,40,45,50], rs=angs.map(d=>sim(35,d,BALLS[2].k).R), mx=Math.max(...rs);
         const B=chart(rs,{sp:84,w:56,d:58,unit:155/mx,id:"oa",tone:i=>angs[i]===S.deg?"sun":rs[i]===mx?"acc":"navy"});
         return {B,L:B.map((b,i)=>above(b,`${angs[i]}°`,{tone:angs[i]===S.deg?"sun":"mute"})),V:[[-250,-60,0],[250,60,195]]};
       }},
      {n:"공기 밀도",k:"직접 해보기",h:"높은 곳은 공기가 옅어 덜 잡혀요",
       b:`<p>산 위로 올라갈수록 공기가 희박해져 <b>공기 밀도</b>가 줄어요. 밀도가 낮아지면 공기 저항도 같은 비율로 줄어들어요.</p>`,
       c:S=>{ const rp=rhoPct(S.alt), a0=sim(38,38,BALLS[1].k), a=sim(38,38,BALLS[1].k*rp); return ctl(range("해발 고도","alt",S.alt,0,2000,500,num(S.alt)+"m","바닷가 0m","고지대 2,000m"))+`<p>공기 밀도가 해수면의 <b>${Math.round(rp*100)}%</b>로 줄어 비거리가 <b>${a.R.toFixed(1)}m</b>예요. ${S.alt?`바닷가보다 <b>+${(a.R-a0.R).toFixed(1)}m</b> 더 날아갔어요.`:"고도를 올려 공기 밀도 변화를 보세요."}</p>`; },
       r:`기온이 높거나 습도가 올라가도 공기가 조금 가벼워져 저항이 살짝 줄어요.`,
       scene:S=>{
         const rp=rhoPct(S.alt), a0=sim(38,38,BALLS[1].k), a=sim(38,38,BALLS[1].k*rp), sx=4.3, sz=4.3;
         const pad=part("pad","fl",30,0,{w:500,d:120,h:6}), g=part("sport3Wind","al",-260,0,{w:56,d:56,h:130,kind:"alt",lvl:S.alt/2000});
         const fg=part("sport3Prop","fg",-195+a.R*sx,0,{z:6,w:42,d:42,h:54,kind:"flag",dir:1});
         const pt=sample(a.pts,.6), ball=part("sport3Ball","b0",-195+pt[0]*sx,0,{z:6+pt[1]*sz,w:32,d:32,h:32,kind:"base"});
         return {B:[g,pad,fg,ball],W:[{p:to3d(a0.pts,sx,sz,-195),tone:"mute",over:1},{p:to3d(a.pts,sx,sz,-195),tone:"acc",over:1}],L:[above(g,`밀도 ${Math.round(rp*100)}%`,{tone:"sun"}),under(fg,a.R.toFixed(1)+"m")],V:[[-290,-70,0],[270,70,175]]};
       }},
      {n:"종목 공 비교",k:"직접 해보기",h:"똑같이 쳐도 공마다 거리가 달라요",
       b:`<p>여섯 종목의 공을 모두 초속 <b>30m</b>, 38°로 날렸을 때 거리를 한눈에 비교해 봐요.</p>`,
       c:S=>{ const b=BALLS[S.cmp], a=sim(30,38,b.k); return ctl(picks("자세히 볼 공","cmp",BALLS.map(x=>x.n),S.cmp))+`<p><b>${b.n}</b>: 예시 비거리 <b>${a.R.toFixed(1)}m</b>. ${b.note}</p>`; },
       r:`배드민턴 코트가 작고 야구 외야가 넓은 까닭이 바로 공의 공기 저항 차이에 있어요.`,
       scene:S=>{
         const rs=BALLS.map(b=>sim(30,38,b.k).R), mx=rs[0];
         const B=BALLS.map((b,i)=>part("bar","c"+i,-225+i*90,0,{w:52,d:50,h:Math.max(8,rs[i]/mx*160),m:i===S.cmp?"sun":"acc",grow:1}));
         const bs=BALLS.map((b,i)=>part("sport3Ball","k"+i,-225+i*90,82,{w:36,d:36,h:36,kind:b.kind,m:b.m}));
         return {B:[...B,...bs],L:[above(B[S.cmp],`${BALLS[S.cmp].n} ${rs[S.cmp].toFixed(1)}m`,{tone:"sun"}),...bs.map((b,i)=>under(b,BALLS[i].n,{tone:i===S.cmp?"":"mute"}))],V:[[-270,-60,0],[270,120,195]]};
       }}
    ]
  };
})();

/* ───────── 3. 바람과 높은 곳 (WINDALT) ───────── */
const WINDALT=(()=>{
  const G=9.8, K_BASE=.0064, K_GOLF=.0048;
  const sim3d=memo((v0,deg,k0,wx,wy,alt,aimDeg=0)=>{
    const r=deg*Math.PI/180, ar=aimDeg*Math.PI/180, k=k0*Math.exp(-alt/8500), dt=.012;
    let x=0, y=0, z=0, vh=v0*Math.cos(r), vx=vh*Math.cos(ar), vy=vh*Math.sin(ar), vz=v0*Math.sin(r), t=0;
    const pts=[[0,0,0]];
    for(let i=0;i<1500;i++){
      const rx=vx-wx, ry=vy-wy, rz=vz, sp=Math.hypot(rx,ry,rz);
      vx+=-k*sp*rx*dt; vy+=-k*sp*ry*dt; vz+=(-G-k*sp*rz)*dt;
      x+=vx*dt; y+=vy*dt; z+=vz*dt; t+=dt;
      if(z<0){ const p=pts.at(-1), f=p[2]/(p[2]-z); x=p[0]+(x-p[0])*f; y=p[1]+(y-p[1])*f; pts.push([x,y,0]); break; }
      if(i%3===0) pts.push([x,y,z]);
    }
    return {R:x,Y:y,T:t,pts};
  });
  const to3=(pts,sx,sy,sz,x0=-230)=>pts.map(([x,y,z])=>[x0+x*sx,y*sy,6+z*sz]);
  const samp=(arr,f)=>arr[Math.min(arr.length-1,Math.max(0,Math.floor(f*(arr.length-1))))];
  const PARKS=[
    {n:"바다빛 구장",alt:10,wx:-4,wy:0,kind:"fence",desc:"해발 10m 바닷가라 공기가 짙고 맞바람이 불어 홈런이 잘 안 나와요."},
    {n:"들판 파크",alt:100,wx:0,wy:0,kind:"fence",desc:"바람이 잔잔하고 높이도 평범해 기준이 되는 구장이에요."},
    {n:"하늘고원 구장",alt:1600,wx:3,wy:0,kind:"fence",desc:"해발 1,600m로 공기가 옅고 뒷바람까지 겹쳐 타구가 훨씬 멀리 가요."},
    {n:"바람언덕 골프장",alt:400,wx:0,wy:6,kind:"flag",desc:"언덕 옆바람이 강해 정면으로 치면 공이 크게 옆으로 밀려요."}
  ];
  const MISSIONS=[
    {n:"맞바람 6m/s",alt:0,wx:-6,wy:0,goal:130,hint:"맞바람이 세서 평소보다 강하게 쳐야 그린에 닿아요."},
    {n:"옆바람 9m/s",alt:0,wx:0,wy:9,goal:130,hint:"오른쪽(+y)으로 밀리니 왼쪽을 향해 겨눠야 해요."},
    {n:"고지대 + 뒷바람",alt:1600,wx:4,wy:0,goal:130,hint:"공기가 옅고 뒷바람이 밀어주니 부드럽게 쳐야 안 넘어가요."}
  ];
  const POW=[["부드럽게",50],["보통",55],["강하게",59]], AIM=[["왼쪽 조준",-4.5],["정면",0],["오른쪽 조준",4.5]];
  return {
    id:"wind-altitude",title:"바람과 높은 곳",sub:"같은 힘으로 쳐도 날씨와 구장 높이에 따라 홈런이 갈려요.",
    legend:"단순화한 바람·공기 밀도 모형으로 계산한 예시예요.",
    key:"맞바람 뒷바람 옆바람 상대속도 고지대 구장 실내구장",
    init:()=>({step:0,wind:0,cross:4,alt:1200,pk:0,io:0,ms:0,pw:1,am:1,t:.62,run:0}),
    enter:S=>{ S.t=.62; S.run=0; },
    changed:(S,k)=>{ if(k==="wind"){ S.t=.62; S.run=0; } if(k==="ms"){ S.pw=1; S.am=1; } },
    acts:{fly:(S,dt)=>{ if(!S.run){ S.t=0; S.run=1; return; } S.t=Math.min(1,S.t+dt*.7); if(S.t>=1){ S.run=0; return false; } }},
    goals:[["공이 느끼는 상대 속도",0],["맞바람과 뒷바람 효과",1],["옆바람에 휘는 공",2],["고지대와 구장 예시",3],["실내와 야외 경기 차이",5],["날씨에 맞춰 조준하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["공 속도","30m/s",0],["뒷바람 6m/s 때","상대 24m/s",1]];
      if(s===1){ const a=sim3d(46,32,K_BASE,S.wind,0,0); return [["바람",S.wind>0?`뒷바람 ${S.wind}m/s`:S.wind<0?`맞바람 ${-S.wind}m/s`:"없음",0],["타구 거리",a.R.toFixed(1)+"m (담장 110m)",1]]; }
      if(s===2){ const a=sim3d(54,22,K_GOLF,0,S.cross,0); return [["옆바람",S.cross===0?"없음":`${Math.abs(S.cross)}m/s`,0],["옆으로 밀림",`${a.Y>=0?"오른쪽 ":"왼쪽 "}${Math.abs(a.Y).toFixed(1)}m`,1]]; }
      if(s===3){ const a=sim3d(42,32,K_BASE,0,0,S.alt), rp=Math.round(Math.exp(-S.alt/8500)*100); return [["공기 밀도",rp+"%",0],["타구 거리",a.R.toFixed(1)+"m",1]]; }
      if(s===4){ const p=PARKS[S.pk], a=sim3d(42,32,K_BASE,p.wx,p.wy,p.alt); return [["구장",p.n,0],["예시 비거리",a.R.toFixed(1)+"m",1]]; }
      if(s===5) return [["구장",S.io?"실내 돔구장":"야외 구장",0],["바람 영향",S.io?"거의 없음":"크게 변해요",1]];
      const m=MISSIONS[S.ms], a=sim3d(POW[S.pw][1],22,K_GOLF,m.wx,m.wy,m.alt,AIM[S.am][1]), d=Math.hypot(a.R-m.goal,a.Y);
      return [["목표 그린","130m 정면",0],["핀까지 오차",d.toFixed(1)+"m",1]];
    },
    steps:[
      {n:"상대 속도",k:"개념",h:"공이 느끼는 바람이 중요해요",
       b:`<p>자전거를 탈 때 뒤에서 바람이 불면 얼굴에 스치는 바람이 약해져요. 공도 똑같아요.</p><p>공기 저항은 공 자체 속도가 아니라, 공과 바람의 차이인 <b>상대 속도</b>로 정해져요.</p>`,
       r:`공이 초속 30m로 날 때 맞바람 6m/s를 만나면 초속 36m의 바람을, 뒷바람 6m/s면 초속 24m의 바람을 느껴요.`,
       scene:()=>{
         const b1=part("sport3Ball","b1",-120,-75,{z:45,w:46,d:46,h:46,kind:"base"});
         const b2=part("sport3Ball","b2",-120,75,{z:45,w:46,d:46,h:46,kind:"base"});
         const w1=part("sport3Wind","w1",150,-75,{w:54,d:54,h:100,kind:"sock",wdir:"head",str:.85});
         const w2=part("sport3Wind","w2",150,75,{w:54,d:54,h:100,kind:"sock",wdir:"tail",str:.85});
         return {B:[b1,b2,w1,w2],W:[{p:[[110,-75,68],[-70,-75,68]],tone:"bad",arrow:1,flow:go2(1,"bad",3),over:1},{p:[[-70,75,68],[110,75,68]],tone:"acc",arrow:1,flow:go2(1.4,"green",2),over:1}],L:[above(b1,"맞바람: 더 세게 잡힘",{tone:"bad"}),under(b2,"뒷바람: 덜 잡힘",{tone:"ok"})],V:[[-180,-120,0],[200,130,130]]};
       }},
      {n:"맞바람·뒷바람",k:"직접 해보기",h:"바람 방향에 따라 홈런이 갈려요",
       b:`<p>야구 타구(초속 46m, 32° 예시)가 <b>110m</b> 담장을 넘길지, 바람을 바꿔 확인해 보세요.</p>`,
       c:S=>{ const a=sim3d(46,32,K_BASE,S.wind,0,0), hr=a.R>=110; return ctl(range("바람 세기","wind",S.wind,-10,10,2,S.wind>0?`뒷바람 +${S.wind}m/s`:S.wind<0?`맞바람 ${-S.wind}m/s`:"바람 없음","맞바람","뒷바람")+playBtn("fly","타구 날리기",16))+`<p>비거리 <b>${a.R.toFixed(1)}m</b>로 ${hr?"<b>담장을 넘겼어요(홈런)!</b>":"담장(110m) 앞에서 잡혀요."} 바람이 10m/s만 바뀌어도 비거리가 크게 달라져요.</p>`; },
       scene:S=>{
         const a=sim3d(46,32,K_BASE,S.wind,0,0), a0=sim3d(46,32,K_BASE,0,0,0), sx=3.4, sz=3.5;
         const pad=part("pad","fl",10,0,{w:550,d:150,h:6}), fn=part("sport3Prop","fn",-230+110*sx,0,{z:6,w:24,d:130,h:42,kind:"fence",text:"110m"});
         const ws=part("sport3Wind","ws",210,-115,{w:50,d:50,h:96,kind:"sock",wdir:S.wind>0?"tail":S.wind<0?"head":"calm",str:Math.abs(S.wind)/10});
         const pt=samp(a.pts,S.t), ball=part("sport3Ball","bb",-230+pt[0]*sx,0,{z:6+pt[2]*sz,w:30,d:30,h:30,kind:"base"});
         return {B:[pad,ws,fn,ball],W:[{p:to3(a0.pts,sx,1,sz),tone:"mute",over:1},{p:to3(a.pts,sx,1,sz),tone:a.R>=110?"sun":"acc",over:1}],L:[above(fn,a.R>=110?`홈런! ${a.R.toFixed(0)}m`:`${a.R.toFixed(0)}m`,{tone:a.R>=110?"sun":"mute"}),above(ws,S.wind>0?"뒷바람":S.wind<0?"맞바람":"무풍",{tone:"mute"})],V:[[-260,-140,0],[270,100,175]]};
       }},
      {n:"옆바람",k:"직접 해보기",h:"옆에서 불면 공이 옆으로 밀려요",
       b:`<p>골프 공을 정면 135m 그린을 향해 쳤어요. 옆바람이 불면 공이 공중에서 점점 옆으로 휘어요.</p>`,
       c:S=>{ const a=sim3d(54,22,K_GOLF,0,S.cross,0); return ctl(range("옆바람","cross",S.cross,-8,8,2,S.cross===0?"바람 없음":(S.cross>0?"오른쪽 ":"왼쪽 ")+Math.abs(S.cross)+"m/s","왼쪽으로","오른쪽으로"))+`<p>${S.cross===0?"바람이 없어 <b>핀 정면</b>에 떨어졌어요.":`공이 <b>${S.cross>0?"오른쪽":"왼쪽"}으로 ${Math.abs(a.Y).toFixed(1)}m</b>나 밀렸어요. 공중에 오래 뜰수록 바람을 오래 맞아 더 크게 벗어나요.`}</p>`; },
       scene:S=>{
         const a=sim3d(54,22,K_GOLF,0,S.cross,0), a0=sim3d(54,22,K_GOLF,0,0,0), sx=3.1, sy=5.2, sz=3.2;
         const pad=part("pad","fl",10,0,{w:540,d:240,h:6}), fl=part("sport3Prop","fg",-220+135*sx,0,{z:6,w:56,d:56,h:68,kind:"flag",dir:S.cross>0?2:S.cross<0?-2:0});
         const ws=part("sport3Wind","ws",-210,-120,{w:50,d:50,h:95,kind:"sock",wdir:S.cross>0?"right":S.cross<0?"left":"calm",str:Math.abs(S.cross)/8});
         const pt=samp(a.pts,.62), ball=part("sport3Ball","gb",-220+pt[0]*sx,pt[1]*sy,{z:6+pt[2]*sz,w:28,d:28,h:28,kind:"golf"});
         return {B:[pad,ws,fl,ball],W:[{p:to3(a0.pts,sx,sy,sz,-220),tone:"mute",over:1},{p:to3(a.pts,sx,sy,sz,-220),tone:"sun",over:1}],L:[under(fl,"목표 핀",{tone:"ok"}),above(ball,S.cross===0?"정면":`${Math.abs(a.Y).toFixed(1)}m 밀림`,{tone:Math.abs(a.Y)>4?"bad":"sun"})],V:[[-260,-140,0],[260,140,165]]};
       }},
      {n:"높은 구장",k:"직접 해보기",h:"고지대에서는 공이 더 멀리 날아가요",
       b:`<p>높은 도시에 지은 구장은 공기가 옅어요. 해발 고도에 따른 공기 밀도 어림식으로 비거리를 계산해 봐요.</p>`,
       c:S=>{ const a0=sim3d(42,32,K_BASE,0,0,0), a=sim3d(42,32,K_BASE,0,0,S.alt), rp=Math.round(Math.exp(-S.alt/8500)*100); return ctl(range("구장 높이","alt",S.alt,0,2000,400,num(S.alt)+"m","0m","2,000m"))+`<p>공기 밀도는 해수면의 <b>${rp}%</b>예요. 같은 스윙으로 <b>${a.R.toFixed(1)}m</b> 날아가, 해수면보다 <b>+${(a.R-a0.R).toFixed(1)}m</b> 늘었어요.</p>`; },
       r:`고지대에서는 공기 밀도가 낮아 변화구도 평소보다 덜 휘어요. 그래서 투수들이 고전하기도 해요.`,
       scene:S=>{
         const a0=sim3d(42,32,K_BASE,0,0,0), a=sim3d(42,32,K_BASE,0,0,S.alt), sx=3.6, sz=3.8;
         const g=part("sport3Wind","ag",-260,0,{w:56,d:56,h:132,kind:"alt",lvl:S.alt/2000});
         const pad=part("pad","fl",40,0,{w:490,d:130,h:6}), fn=part("sport3Prop","fn",-180+110*sx,0,{z:6,w:24,d:110,h:40,kind:"fence",text:"110m"});
         const pt=samp(a.pts,.65), ball=part("sport3Ball","bb",-180+pt[0]*sx,0,{z:6+pt[2]*sz,w:30,d:30,h:30,kind:"base"});
         return {B:[g,pad,fn,ball],W:[{p:to3(a0.pts,sx,1,sz,-180),tone:"mute",over:1},{p:to3(a.pts,sx,1,sz,-180),tone:"acc",over:1}],L:[above(g,`해발 ${num(S.alt)}m`,{tone:"sun"}),under(fn,`${a.R.toFixed(1)}m`)],V:[[-290,-80,0],[270,80,175]]};
       }},
      {n:"구장 비교",k:"직접 해보기",h:"지어낸 구장 네 곳을 겨뤄 봐요",
       b:`<p>바람과 높이가 다른 가상의 구장 네 곳에서 똑같은 힘으로 쳤을 때 결과를 비교해요.</p>`,
       c:S=>{ const p=PARKS[S.pk], a=sim3d(42,32,K_BASE,p.wx,p.wy,p.alt); return ctl(picks("구장 고르기","pk",PARKS.map(x=>x.n),S.pk))+`<p>비거리 <b>${a.R.toFixed(1)}m</b>${p.wy?`, 옆 밀림 <b>${Math.abs(a.Y).toFixed(1)}m</b>`:""}. ${p.desc}</p>`; },
       scene:S=>{
         const p=PARKS[S.pk], a=sim3d(42,32,K_BASE,p.wx,p.wy,p.alt), sx=3.5, sy=4.5, sz=3.5;
         const pad=part("pad","fl",20,0,{w:500,d:180,h:6}), g=part("sport3Wind","ag",-260,-40,{w:52,d:52,h:115,kind:"alt",lvl:p.alt/2000});
         const ws=part("sport3Wind","ws",-260,80,{w:50,d:50,h:92,kind:"sock",wdir:p.wx>0?"tail":p.wx<0?"head":p.wy>0?"right":"calm",str:Math.min(1,Math.hypot(p.wx,p.wy)/8)});
         const tg=part("sport3Prop","tg",-185+110*sx,0,{z:6,w:p.kind==="flag"?54:24,d:p.kind==="flag"?54:120,h:p.kind==="flag"?66:42,kind:p.kind,text:"110m",dir:p.wy?2:1});
         const pt=samp(a.pts,.68), ball=part("sport3Ball","bb",-185+pt[0]*sx,pt[1]*sy,{z:6+pt[2]*sz,w:30,d:30,h:30,kind:p.kind==="flag"?"golf":"base"});
         return {B:[g,ws,pad,tg,ball],W:[{p:to3(a.pts,sx,sy,sz,-185),tone:"sun",over:1}],L:[above(g,`해발 ${num(p.alt)}m`,{tone:"mute"}),above(tg,`${p.n} · ${a.R.toFixed(0)}m`,{tone:"sun"})],V:[[-290,-110,0],[260,120,175]]};
       }},
      {n:"실내와 야외",k:"개념",h:"지붕이 있으면 바람이 사라져요",
       b:`<p>실내 돔구장은 바람과 비가 없어 공의 길이 일정해요. 반대로 야외 구장은 바람 방향을 매 순간 읽어야 해요.</p><p>다만 지붕이 있어도 구장이 놓인 <b>해발 고도</b>는 그대로라, 고지대 실내에서도 공기는 옅어요.</p>`,
       r:`실내 돔구장이라도 냉난방 바람이 약하게 흐를 수 있어, 공이 아주 가벼운 배드민턴은 민감하게 반응해요.`,
       scene:()=>{
         const dm=part("sport3Prop","dm",-155,0,{w:160,d:130,h:105,kind:"dome"});
         const op=part("pad","op",155,0,{w:170,d:130,h:8}), ws=part("sport3Wind","ws",210,-35,{z:8,w:48,d:48,h:90,kind:"sock",wdir:"right",str:.85});
         const b1=part("sport3Ball","b1",-155,0,{z:36,w:32,d:32,h:32,kind:"shuttle"}), b2=part("sport3Ball","b2",125,25,{z:40,w:32,d:32,h:32,kind:"shuttle",ang:20});
         return {B:[dm,op,ws,b1,b2],W:[{p:[[-215,0,46],[-95,0,46]],tone:"acc",over:1},{p:[[90,-10,50],[150,35,34],[205,60,16]],tone:"bad",over:1}],L:[under(dm,"실내: 바람 일정",{tone:"ok"}),under(op,"야외: 바람 변수",{tone:"sun"})],V:[[-250,-90,0],[260,100,145]]};
       }},
      {n:"날씨 맞추기",k:"직접 해보기",h:"오늘 날씨에 맞게 공을 보내 보세요",
       b:`<p>목표는 정면 <b>130m</b> 그린(반지름 6m)이에요. 날씨를 보고 힘과 방향을 조절해 안착시켜 보세요.</p>`,
       c:S=>{
         const m=MISSIONS[S.ms], a=sim3d(POW[S.pw][1],22,K_GOLF,m.wx,m.wy,m.alt,AIM[S.am][1]), d=Math.hypot(a.R-m.goal,a.Y), ok=d<=6;
         return ctl(picks("날씨 조건","ms",MISSIONS.map(x=>x.n),S.ms)+picks("치는 힘","pw",POW.map(x=>x[0]),S.pw)+picks("겨누는 방향","am",AIM.map(x=>x[0]),S.am))+`<p>${ok?`<b>성공!</b> 핀에서 ${d.toFixed(1)}m 떨어진 그린에 안착했어요.`:`핀에서 <b>${d.toFixed(1)}m</b> 벗어났어요(거리 ${a.R.toFixed(0)}m, 옆 ${a.Y>=0?"오른쪽 ":"왼쪽 "}${Math.abs(a.Y).toFixed(0)}m). ${m.hint}`}</p>`;
       },
       scene:S=>{
         const m=MISSIONS[S.ms], a=sim3d(POW[S.pw][1],22,K_GOLF,m.wx,m.wy,m.alt,AIM[S.am][1]), d=Math.hypot(a.R-m.goal,a.Y), ok=d<=6;
         const sx=3.1, sy=5, sz=3.1, pad=part("pad","fl",10,0,{w:540,d:230,h:6});
         const fl=part("sport3Prop","fg",-220+m.goal*sx,0,{z:6,w:62,d:62,h:70,kind:"flag",dir:m.wy?2:m.wx>0?1:m.wx<0?-1:0,m:ok?"acc":"bad"});
         const ws=part("sport3Wind","ws",-210,-120,{w:48,d:48,h:92,kind:"sock",wdir:m.wx<0?"head":m.wx>0?"tail":m.wy>0?"right":"calm",str:.85});
         const ball=part("sport3Ball","gb",-220+a.R*sx,a.Y*sy,{z:8,w:28,d:28,h:28,kind:"golf"});
         return {B:[pad,ws,fl,ball],W:[{p:to3(a.pts,sx,sy,sz,-220),tone:ok?"acc":"bad",over:1}],L:[above(fl,ok?"그린 안착!":"목표 130m",{tone:ok?"ok":"sun"}),under(ws,m.n,{tone:"mute"})],V:[[-260,-140,0],[260,140,165]]};
       }}
    ]
  };
})();

/* ───────── 4. 돌아가는 공이 휘어요 (MAGNUS) ───────── */
const MAGNUS=(()=>{
  // 일관된 좌표 규칙 (+x 전진, +z 위, -y 왼쪽(화면 오른쪽 위), +y 오른쪽(화면 왼쪽 아래))
  // 공의 앞면이 돌아가는 방향으로 마그누스 힘이 작용해요!
  const DIRS=[
    {n:"위 회전",sub:"앞면이 아래로",spin:"top",fast:"아래쪽",go:"아래로 뚝 떨어져요",vec:[0,0,-65],ans:1},
    {n:"아래 회전",sub:"앞면이 위로",spin:"back",fast:"위쪽",go:"위로 떠올라 덜 떨어져요",vec:[0,0,65],ans:0},
    {n:"반시계 회전",sub:"앞면이 왼쪽(-y)",spin:"ccw",fast:"왼쪽",go:"왼쪽으로 휘어요",vec:[0,-95,0],ans:2},
    {n:"시계 회전",sub:"앞면이 오른쪽(+y)",spin:"cw",fast:"오른쪽",go:"오른쪽으로 휘어요",vec:[0,95,0],ans:3}
  ];
  const PITCHES=[
    {n:"포심 직구",spin:"back",dy:0,dz:22,desc:"아래 회전(백스핀)이 위로 밀어 올려, 중력보다 덜 떨어지며 떠오르는 느낌을 줘요."},
    {n:"커브볼",spin:"top",dy:-18,dz:-44,desc:"강한 위 회전이 공을 아래로 잡아당겨 홈플레이트 앞에서 뚝 떨어져요."},
    {n:"슬라이더",spin:"ccw",dy:-42,dz:-10,desc:"옆 회전(우완 기준 반시계)이 공을 왼쪽(타자 바깥쪽)으로 날카롭게 휘게 해요."}
  ];
  const ANS_NAMES=["위로","아래로","왼쪽으로","오른쪽으로"];
  const curve3=(dy,dz,n=20)=>seq(n+1,i=>{ const f=i/n; return [-220+f*440, dy*f*f, 75+dz*f*f]; });
  return {
    id:"magnus",title:"돌아가는 공이 휘어요",sub:"공이 돌면서 날아가면 공기의 흐름이 달라져 옆이나 아래로 휘어요.",
    legend:"회전과 휘는 방향을 보여 주는 단순 모형 예시예요.",
    key:"마그누스힘 회전 커브볼 슬라이더 포심 직구 무회전 너클볼",
    init:()=>({step:0,dir:2,qz:0,ans:-1,rpm:1500,pt:1,err:0,t:.65,run:0}),
    enter:S=>{ S.t=.65; S.run=0; S.ans=-1; },
    changed:(S,k)=>{ if(k==="qz") S.ans=-1; if(k==="rpm"||k==="pt"){ S.t=.65; S.run=0; } },
    acts:{fly:(S,dt)=>{ if(!S.run){ S.t=0; S.run=1; return; } S.t=Math.min(1,S.t+dt*.75); if(S.t>=1){ S.run=0; return false; } }},
    goals:[["한쪽 공기가 빨라지는 까닭",0],["회전별 휘는 방향 규칙",1],["회전 보고 방향 맞히기",2],["회전수와 야구 변화구",3],["무회전 공과 회전 실수",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["공기 빠른 쪽","압력이 낮아요",1],["휘는 방향","압력 낮은 쪽",0]];
      if(s===1) return [["회전",DIRS[S.dir].n,0],["휘는 쪽",ANS_NAMES[DIRS[S.dir].ans],1]];
      if(s===2){ const d=DIRS[S.qz]; return [["문제",`${S.qz+1} / 4`,0],["결과",S.ans<0?"골라 보세요":S.ans===d.ans?"정답!":"다시 생각해 봐요",1]]; }
      if(s===3){ const cm=Math.round(S.rpm/3000*45); return [["회전수",num(S.rpm)+"rpm",0],["예시 휘는 폭",cm+"cm",1]]; }
      if(s===4){ const p=PITCHES[S.pt]; return [["구종",p.n,0],["주된 움직임",["덜 떨어짐","아래로 뚝","옆으로 휘어짐"][S.pt],1]]; }
      if(s===5) return [["회전수","거의 0rpm",0],["궤적","불규칙하게 흔들림",1]];
      return [["목표","낮은 왼쪽 구석",0],["결과",S.err===2?"정확히 꽂혔어요!":"목표를 벗어났어요",1]];
    },
    steps:[
      {n:"한쪽이 빨라요",k:"개념",h:"공이 돌면 양쪽 공기 속도가 달라져요",
       b:`<p>앞으로 날아가는 공이 돌면, 공의 한쪽 표면은 공기와 같은 쪽으로 돌아 공기가 쑥 빨라지고, 반대쪽은 맞서서 느려져요.</p><p>공기가 빠른 쪽은 압력이 낮아져 공이 그쪽으로 휘어요. 이걸 <b>마그누스 힘</b>이라고 해요.</p>`,
       r:`쉽게 외우는 법이 있어요. ‘공의 앞면이 돌아가는 쪽’으로 공이 휜다고 기억하면 모든 방향이 한 번에 풀려요.`,
       scene:()=>{
         const b=part("sport3Ball","mb",0,0,{z:55,w:96,d:96,h:96,kind:"base",spin:"ccw"});
         const W=[
           {p:[[210,-52,95],[-210,-52,95]],tone:"acc",flow:go2(.8,"acc",4),over:1},
           {p:[[210,58,95],[-210,58,95]],tone:"bad",flow:go2(2.4,"bad",2),over:1},
           {p:[[0,-40,95],[0,-165,95]],tone:"sun",arrow:1,over:1}
         ];
         return {B:[b],W,L:[{id:"f",x:-110,y:-105,z:110,dy:-12,text:"공기 빠름 · 압력 낮음",tone:"ok"},{id:"sl",x:120,y:95,z:110,dy:22,text:"공기 느림",tone:"bad"},{id:"mg",x:45,y:-155,z:115,dy:-16,text:"마그누스 힘",tone:"sun"}],V:[[-220,-180,0],[220,140,175]]};
       }},
      {n:"휘는 방향",k:"직접 해보기",h:"어느 쪽으로 돌면 어디로 휠까요?",
       b:`<p>공이 왼쪽 위에서 오른쪽 아래(+x)로 날아가요. 회전 방향을 바꾸며 공이 휘는 쪽을 확인해 보세요.</p>`,
       c:S=>{ const d=DIRS[S.dir]; return ctl(picks("회전 방향","dir",DIRS.map(x=>x.n),S.dir))+`<p><b>${d.n}</b>(${d.sub}): ${d.fast} 공기가 더 빨라져서 공이 <b>${d.go}</b></p>`; },
       scene:S=>{
         const d=DIRS[S.dir], p=part("person","pt",-240,0,{h:54,m:"acc"});
         const pts=curve3(d.vec[1],d.vec[2]), mid=pts[11], end=pts.at(-1);
         const b=part("sport3Ball","mb",mid[0],mid[1],{z:mid[2],w:52,d:52,h:52,kind:"base",spin:d.spin});
         const tg=part("pad","tg",220,0,{w:70,d:150,h:6});
         return {B:[p,tg,b],W:[{p:[[-220,0,75],[220,0,75]],tone:"mute",over:1},{p:pts,tone:"sun",arrow:1,over:1}],L:[under(p,"던지는 쪽"),above(b,d.n,{tone:"sun"}),{id:"ed",x:end[0],y:end[1],z:end[2],dy:d.ans===1?26:-28,text:ANS_NAMES[d.ans],tone:"ok"}],V:[[-260,-120,0],[260,120,175]]};
       }},
      {n:"방향 맞히기",k:"직접 해보기",h:"회전을 보고 휘는 쪽을 맞혀 보세요",
       b:`<p>그림 속 공에 그려진 <b>화살표 회전 방향</b>을 보고, 공이 어느 쪽으로 휠지 맞혀 보세요.</p>`,
       c:S=>{ const d=DIRS[S.qz], ok=S.ans===d.ans; return ctl(picks("문제","qz",["1번","2번","3번","4번"],S.qz)+GAP+picks("어느 쪽으로 휠까요?","ans",ANS_NAMES,S.ans))+`<p>${S.ans<0?"공의 앞면이 어느 쪽으로 돌아가는지 살펴보고 골라 보세요.":ok?`<b>맞아요!</b> ${d.n}(${d.sub})이라 ${d.fast} 압력이 낮아져 <b>${ANS_NAMES[d.ans]}</b> 휘어요.`:`아쉬워요. 공의 앞면이 돌아가는 방향을 다시 봐요. <b>${ANS_NAMES[d.ans]}</b> 휘어요.`}</p>`; },
       scene:S=>{
         const d=DIRS[S.qz], b=part("sport3Ball","qb",-140,0,{z:65,w:72,d:72,h:72,kind:"base",spin:d.spin});
         const show=S.ans>=0, pts=curve3(d.vec[1],d.vec[2]), end=pts.at(-1);
         const pad=part("pad","tg",220,0,{w:70,d:150,h:6});
         const W=show?[{p:[[-100,0,90],[220,0,90]],tone:"mute",over:1},{p:seq(16,i=>{ const f=i/15; return [-100+f*320,d.vec[1]*f*f,90+d.vec[2]*f*f]; }),tone:S.ans===d.ans?"acc":"bad",arrow:1,over:1}]:[{p:[[-90,0,90],[80,0,90]],tone:"mute",arrow:1,over:1}];
         return {B:[b,pad],W,L:[under(b,"앞(+x)으로 비행"),...(show?[{id:"rs",x:220,y:d.vec[1],z:90+d.vec[2],dy:d.ans===1?26:-28,text:ANS_NAMES[d.ans],tone:S.ans===d.ans?"ok":"bad"}]:[{id:"q",x:190,y:0,z:95,dy:-12,text:"어디로 휠까?",tone:"sun"}])],V:[[-200,-120,0],[260,120,185]]};
       }},
      {n:"회전수",k:"직접 해보기",h:"빨리 돌릴수록 더 크게 휘어요",
       b:`<p>야구 마운드에서 홈까지(약 18.4m) 초속 35m로 던질 때, <b>회전수(rpm)</b>가 휘는 폭을 키워요.</p>`,
       c:S=>{ const cm=Math.round(S.rpm/3000*45); return ctl(range("분당 회전수","rpm",S.rpm,0,3000,500,num(S.rpm)+"rpm","0rpm","3,000rpm")+playBtn("fly","공 던지기",16))+`<p>회전수 ${num(S.rpm)}rpm일 때 예시 휘는 폭은 <b>${cm}cm</b>예요. ${S.rpm===0?"회전이 없으면 옆으로 휘지 않고 곧게 가요.":S.rpm>=2500?"홈플레이트 폭(약 43cm)만큼 크게 휘어 타자가 맞히기 어려워요.":"회전수를 더 높여 궤적 변화를 보세요."}</p>`; },
       scene:S=>{
         const dy=-(S.rpm/3000)*105, pts=curve3(dy,0), pt=pts[Math.min(pts.length-1,Math.floor(S.t*(pts.length-1)))];
         const pad=part("pad","fl",0,0,{w:540,d:180,h:6}), p=part("person","pt",-235,0,{z:6,h:52,m:"acc"});
         const hp=part("pad","hp",220,0,{z:6,w:42,d:48,h:4,m:"white"});
         const b=part("sport3Ball","mb",pt[0],pt[1],{z:pt[2],w:34,d:34,h:34,kind:"base",spin:S.rpm?"ccw":"none"});
         return {B:[pad,p,hp,b],W:[{p:[[-220,0,75],[220,0,75]],tone:"mute",over:1},{p:pts,tone:"acc",over:1}],L:[under(p,"투수"),under(hp,"홈플레이트"),{id:"cm",x:220,y:dy,z:75,dy:-28,text:`${Math.round(S.rpm/3000*45)}cm 휨`,tone:"sun"}],V:[[-260,-130,0],[260,110,155]]};
       }},
      {n:"야구 변화구",k:"직접 해보기",h:"커브와 슬라이더는 회전축이 달라요",
       b:`<p>야구 투수는 손가락으로 공을 채는 방향을 바꿔 <b>직구·커브·슬라이더</b>를 만들어요.</p>`,
       c:S=>{ const p=PITCHES[S.pt]; return ctl(picks("구종 고르기","pt",PITCHES.map(x=>x.n),S.pt)+GAP+playBtn("fly","투구 보기",16))+`<p><b>${p.n}</b>: ${p.desc}</p>`; },
       r:`실제 직구는 중력 때문에 아래로 떨어지지만, 아래 회전이 낙하를 줄여 타자 눈에는 덜 떨어져 보여요.`,
       scene:S=>{
         const p=PITCHES[S.pt], pts=curve3(p.dy*2.2,p.dz*1.2), pt=pts[Math.min(pts.length-1,Math.floor(S.t*(pts.length-1)))];
         const pad=part("pad","fl",0,0,{w:540,d:180,h:6}), th=part("person","pt",-235,0,{z:6,h:52,m:"acc"});
         const zn={id:"zn",x:210,y:-34,z:32,w:12,d:68,h:76,tone:"ghost"};
         const b=part("sport3Ball","mb",pt[0],pt[1],{z:pt[2],w:34,d:34,h:34,kind:"base",spin:p.spin});
         return {B:[pad,th,zn,b],W:[{p:[[-220,0,75],[220,0,75]],tone:"mute",over:1},{p:pts,tone:"sun",over:1}],L:[under(th,p.n),above(zn,"스트라이크 존",{tone:"mute"})],V:[[-260,-120,0],[260,120,165]]};
       }},
      {n:"무회전 공",k:"개념",h:"회전이 없으면 오히려 흔들려요",
       b:`<p>회전을 거의 없앤 공(야구 <b>너클볼</b>, 축구 <b>무회전 슛</b>)은 곧게 날아갈 것 같지만, 공중에서 좌우로 불규칙하게 흔들려요.</p><p>공 뒤쪽에서 떨어져 나가는 공기 소용돌이가 한쪽으로 치우쳐 번갈아 생기기 때문이에요.</p>`,
       r:`야구공의 실밥이나 축구공의 이음새가 공기 흐름을 깨뜨려, 투수나 키커 자신도 어디로 튈지 정확히 알기 어려워요.`,
       scene:()=>{
         const r=rng(31), pad=part("pad","fl",0,0,{w:540,d:170,h:6}), p=part("person","pt",-235,0,{z:6,h:52,m:"acc"});
         const pts=seq(21,i=>{ const f=i/20, wob=Math.sin(f*Math.PI*3.2)*38*(f)+Math.cos(f*Math.PI*5)*14*(f); return [-220+f*440,wob,72+Math.sin(f*Math.PI*2.5)*22*f]; });
         const mid=pts[11], b=part("sport3Ball","kb",mid[0],mid[1],{z:mid[2],w:40,d:40,h:40,kind:"base"});
         const gl=part("sport3Prop","gl",215,0,{z:6,w:44,d:110,h:84,kind:"goal"});
         return {B:[pad,p,gl,b],W:[{p:[[-220,0,72],[220,0,72]],tone:"mute",over:1},{p:pts,tone:"bad",over:1}],L:[above(b,"회전 없음 · 흔들림!",{tone:"bad"}),under(p,"무회전 투구")],V:[[-260,-110,0],[260,110,150]]};
       }},
      {n:"회전 실수",k:"직접 해보기",h:"방향을 틀리면 엉뚱한 곳으로 가요",
       b:`<p>목표는 스트라이크 존의 <b>왼쪽 바깥 구석(-y)</b>이에요. 회전을 잘못 주면 어떻게 될지 직접 골라 보세요.</p>`,
       c:S=>{ const d=DIRS[S.err], ok=S.err===2; return ctl(picks("어떤 회전을 줄까요?","err",DIRS.map(x=>x.n),S.err))+`<p>${ok?"<b>정확해요!</b> 반시계 회전이 공을 왼쪽 구석으로 휘게 했어요.":`<b>목표를 벗어났어요.</b> ${d.n}을 줘서 공이 <b>${ANS_NAMES[d.ans]}</b> 쏠렸어요. 반시계 회전과 비교해 보세요.`}</p>`; },
       scene:S=>{
         const d=DIRS[S.err], ok=S.err===2, pts=curve3(d.vec[1],d.vec[2]*.7), end=pts.at(-1);
         const pad=part("pad","fl",0,0,{w:540,d:190,h:6}), p=part("person","pt",-235,0,{z:6,h:52,m:"acc"});
         const tgt={id:"tg",x:212,y:-115,z:48,w:18,d:44,h:44,tone:ok?"acc":"sun"};
         const b=part("sport3Ball","mb",end[0],end[1],{z:end[2],w:36,d:36,h:36,kind:"base",spin:d.spin});
         return {B:[pad,p,tgt,b],W:[{p:pts,tone:ok?"acc":"bad",arrow:1,over:1}],L:[above(tgt,ok?"정확히 꽂힘!":"목표 구석",{tone:ok?"ok":"sun"}),under(p,d.n)],V:[[-260,-140,0],[260,130,175]]};
       }}
    ]
  };
})();

/* ───────── 5. 감아차기와 탁구 (SPINSPORT) ───────── */
const SPINSPORT=(()=>{
  const KICKS=[
    {n:"가운데 (무회전)",spin:"none",dy:0,desc:"회전이 없어 공이 곧장 날아가요."},
    {n:"오른쪽 뒤 (반시계)",spin:"ccw",dy:-88,desc:"오른발 안쪽으로 감아 차면 반시계 회전이 걸려 왼쪽(-y)으로 휘어요."},
    {n:"왼쪽 뒤 (시계)",spin:"cw",dy:88,desc:"바깥쪽이나 왼발 안쪽으로 차면 시계 회전이 걸려 오른쪽(+y)으로 휘어요."}
  ];
  const fkPts=(aim,sp,n=22)=>{
    const aRad=aim*Math.PI/180, vy0=Math.tan(aRad)*420, curve=-sp*34;
    return seq(n+1,i=>{ const f=i/n; return [-230+f*450, vy0*f+curve*f*f, 12+Math.sin(f*Math.PI)*46]; });
  };
  const fkResult=(aim,sp)=>{
    const pts=fkPts(aim,sp), mid=pts[11], end=pts.at(-1);
    const hitWall=mid[1]>-58&&mid[1]<18&&mid[2]<64;
    const goal=!hitWall&&end[1]>-65&&end[1]<65;
    return {pts,hitWall,goal,end};
  };
  const TT=[
    {n:"드라이브 (위 회전)",tilt:"top",spin:"top",desc:"라켓을 아래에서 위로 쓸어 올리면 위 회전이 걸려 공이 빠르게 뚝 떨어지고 튀어 나가요."},
    {n:"커트 (아래 회전)",tilt:"back",spin:"back",desc:"라켓을 위에서 아래로 깎으면 아래 회전이 걸려 공이 오래 뜨고 닿은 뒤 속도가 뚝 줄어요."},
    {n:"밀기 (무회전)",tilt:"flat",spin:"none",desc:"라켓 면을 세워 정면으로 밀면 회전 없이 평범한 포물선으로 날아가요."}
  ];
  const TENNIS_ST=[
    {n:"탑스핀 (위 회전)",spin:"top",desc:"네트 위를 높이 넘겨도 아래로 꺾여 들어가고, 바운드 뒤 높이 튀어 올라요."},
    {n:"플랫 (무회전)",spin:"none",desc:"직선에 가깝게 빠르게 날아가지만, 네트에 걸리거나 아웃될 위험이 커요."},
    {n:"슬라이스 (아래 회전)",spin:"back",desc:"공이 낮게 길게 뜨며 넘어가고, 바닥에 닿은 뒤 낮게 깔려 미끄러져요."}
  ];
  const MASSES=[
    {n:"탁구공",g:2.7,kind:"ping",bend:96,desc:"2.7g으로 아주 가벼워 작은 회전에도 공기 중에서 확 휘어요."},
    {n:"테니스공",g:58,kind:"tennis",bend:58,desc:"적당한 무게와 겉면 털 덕분에 탑스핀과 슬라이스가 잘 먹혀요."},
    {n:"축구공",g:430,kind:"soccer",bend:44,desc:"무겁지만 표면적이 넓고 비행 거리가 길어 프리킥에서 크게 휘어요."},
    {n:"볼링공",g:6000,kind:"plain",bend:4,desc:"약 6kg이라 공기 중에서는 거의 안 휘고, 레인 바닥 마찰로 휘어요."}
  ];
  const tsDist=rpm=>{
    // 테니스 28m/s, 9°, 높이 1.1m -> 탑스핀 증가 시 낙하 가속 커짐
    const gEff=9.8+rpm/3000*14, r=9*Math.PI/180, vx=28*Math.cos(r), vz=28*Math.sin(r);
    const T=(vz+Math.sqrt(vz*vz+2*gEff*1.1))/gEff;
    return {R:vx*T,T,gEff,vx,vz};
  };
  return {
    id:"spin-sports",title:"감아차기와 탁구",sub:"축구, 탁구, 테니스, 골프까지 모두 회전으로 공의 길을 다스려요.",
    legend:"회전 효과를 보여 주는 단순화한 예시 모형이에요.",
    key:"감아차기 프리킥 수비벽 탁구 드라이브 커트 테니스 탑스핀 슬라이스 골프 딤플",
    init:()=>({step:0,kk:1,aim:0,sp:0,tt:0,trpm:1800,ts:0,ms:0,t:.68,run:0}),
    enter:S=>{ S.t=.68; S.run=0; },
    changed:(S,k)=>{ if(k==="kk"||k==="aim"||k==="sp"){ S.t=.68; S.run=0; } },
    acts:{fly:(S,dt)=>{ if(!S.run){ S.t=0; S.run=1; return; } S.t=Math.min(1,S.t+dt*.75); if(S.t>=1){ S.run=0; return false; } }},
    goals:[["축구 감아차기 회전",0],["수비벽 돌아 골 넣기",1],["탁구 위·아래 회전",2],["테니스 탑스핀과 슬라이스",3],["골프 공 홈(딤플)의 역할",5],["종목별 회전 효과 차이",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["차는 곳",KICKS[S.kk].n,0],["휘는 쪽",["직진","왼쪽(-y)","오른쪽(+y)"][S.kk],1]];
      if(s===1){ const r=fkResult(S.aim,S.sp); return [["조준",S.aim>0?`오른쪽 +${S.aim}°`:S.aim<0?`왼쪽 ${S.aim}°`:"정면",0],["결과",r.goal?"골인!":r.hitWall?"수비벽 막힘":"골대 벗어남",1]]; }
      if(s===2) return [["기술",TT[S.tt].n,1],["공의 회전",["위 회전","아래 회전","무회전"][S.tt],0]];
      if(s===3){ const a=tsDist(S.trpm), ok=a.R<=23.8; return [["탑스핀",num(S.trpm)+"rpm",0],["낙하 거리",`${a.R.toFixed(1)}m (${ok?"인!":"아웃"})`,1]]; }
      if(s===4) return [["타법",TENNIS_ST[S.ts].n,1],["바운드 높이",["높게 튐","보통","낮게 깔림"][S.ts],0]];
      if(s===5) return [["매끈한 공","약 110m (예시)",0],["홈 있는 공","약 210m (예시)",1]];
      const m=MASSES[S.ms]; return [[m.n,m.g+"g (예시)",0],["공기 중 휨",m.bend>70?"아주 큼":m.bend>30?"큼":"거의 없음",1]];
    },
    steps:[
      {n:"감아차기",k:"직접 해보기",h:"공의 어느 쪽을 차면 감아질까요?",
       b:`<p>공의 한가운데가 아니라 <b>옆구리</b>를 감아 차면 강한 옆 회전이 걸려요.</p>`,
       c:S=>{ const k=KICKS[S.kk]; return ctl(picks("차는 위치","kk",KICKS.map(x=>x.n),S.kk)+GAP+playBtn("fly","공 차기",16))+`<p>${k.desc}</p>`; },
       scene:S=>{
         const k=KICKS[S.kk], pts=seq(21,i=>{ const f=i/20; return [-220+f*430,k.dy*f*f,14+Math.sin(f*Math.PI)*52]; });
         const pt=pts[Math.min(pts.length-1,Math.floor(S.t*(pts.length-1)))];
         const pad=part("pad","fl",0,0,{w:550,d:210,h:6}), p=part("person","kc",-240,0,{z:6,h:52,m:"acc"});
         const gl=part("sport3Prop","gl",220,0,{z:6,w:54,d:136,h:78,kind:"goal"});
         const b=part("sport3Ball","sb",pt[0],pt[1],{z:pt[2],w:34,d:34,h:34,kind:"soccer",spin:k.spin});
         return {B:[pad,p,gl,b],W:[{p:[[-220,0,18],[210,0,18]],tone:"mute",over:1},{p:pts,tone:"sun",over:1}],L:[under(p,"키커"),above(gl,"골대",{tone:"mute"})],V:[[-260,-130,0],[270,130,145]]};
       }},
      {n:"수비벽 넘기",k:"직접 해보기",h:"수비벽을 돌아 골문으로 넣어 보세요",
       b:`<p>수비수 세 명이 가운데를 막고 있어요. 벽 바깥쪽(오른쪽)을 겨눈 뒤 <b>반시계 회전</b>을 걸어 감아 보세요.</p>`,
       c:S=>{ const r=fkResult(S.aim,S.sp); return ctl(range("겨누는 방향","aim",S.aim,-12,12,4,S.aim>0?`오른쪽 +${S.aim}°`:S.aim<0?`왼쪽 ${S.aim}°`:"정면","왼쪽","오른쪽")+range("옆 회전","sp",S.sp,-3,3,1,S.sp>0?`반시계 +${S.sp}`:S.sp<0?`시계 ${-S.sp}`:"무회전","시계(오른쪽 휨)","반시계(왼쪽 휨)")+playBtn("fly","프리킥 차기",16))+`<p>${r.goal?"<b>멋진 골인!</b> 수비벽 바깥으로 출발해 안쪽으로 감겨 들어갔어요.":r.hitWall?"<b>수비벽에 막혔어요.</b> 오른쪽(+8~12°)으로 비켜 찬 뒤 반시계 회전을 걸어 보세요.":"<b>골대를 벗어났어요.</b> 조준 각도와 회전 세기의 균형을 맞춰 보세요."}</p>`; },
       scene:S=>{
         const r=fkResult(S.aim,S.sp), lastIdx=r.hitWall?11:r.pts.length-1, drawPts=r.pts.slice(0,lastIdx+1);
         const pt=drawPts[Math.min(drawPts.length-1,Math.floor(S.t*(drawPts.length-1)))];
         const pad=part("pad","fl",0,0,{w:550,d:210,h:6}), p=part("person","kc",-245,0,{z:6,h:52,m:"acc"});
         const wl=part("sport3Prop","wl",0,-20,{z:6,w:34,d:76,h:60,kind:"wall"});
         const gl=part("sport3Prop","gl",225,0,{z:6,w:52,d:132,h:78,kind:"goal"});
         const b=part("sport3Ball","sb",pt[0],pt[1],{z:pt[2],w:32,d:32,h:32,kind:"soccer",spin:S.sp>0?"ccw":S.sp<0?"cw":"none"});
         return {B:[pad,p,wl,gl,b],W:[{p:drawPts,tone:r.goal?"acc":"bad",over:1}],L:[above(wl,"수비벽",{tone:"mute"}),above(gl,r.goal?"골인!":r.hitWall?"막힘":"빗나감",{tone:r.goal?"ok":"bad"})],V:[[-260,-130,0],[270,130,150]]};
       }},
      {n:"탁구 회전",k:"직접 해보기",h:"라켓을 스치는 방향이 회전을 정해요",
       b:`<p>탁구공은 아주 가벼워 라켓을 <b>스치는 방향</b>만 바꿔도 궤적이 확 달라져요.</p>`,
       c:S=>ctl(picks("탁구 기술","tt",TT.map(x=>x.n),S.tt))+`<p>${TT[S.tt].desc}</p>`,
       r:`강한 커트(아래 회전) 공을 그대로 대면 라켓에서 공이 아래로 뚝 떨어져 네트에 걸려요. 그래서 라켓 면을 살짝 열어 받아쳐요.`,
       scene:S=>{
         const t=TT[S.tt], pad=part("pad","tb",0,0,{w:520,d:150,h:12,m:"acc"});
         const nt=part("sport3Prop","nt",0,0,{z:12,w:18,d:150,h:32,kind:"net"});
         const rk=part("sport3Prop","rk",-225,0,{z:24,w:56,d:56,h:64,kind:"racket",sty:"ping",tilt:t.tilt});
         const arc=S.tt===0?seq(18,i=>{ const f=i/17; return [-195+f*330,0,50+Math.sin(f*Math.PI)*56-f*f*38]; })
           :S.tt===1?seq(18,i=>{ const f=i/17; return [-195+f*400,0,50+Math.sin(f*Math.PI)*48-f*f*10]; })
           :seq(18,i=>{ const f=i/17; return [-195+f*365,0,50+Math.sin(f*Math.PI)*44-f*f*22]; });
         const end=arc.at(-1), bounce=S.tt===0?[end,[end[0]+105,0,66]]:S.tt===1?[end,[end[0]+45,0,52]]:[end,[end[0]+75,0,60]];
         const mid=arc[9], b=part("sport3Ball","pb",mid[0],0,{z:mid[2],w:30,d:30,h:30,kind:"ping",spin:t.spin});
         return {B:[pad,rk,nt,b],W:[{p:arc,tone:"sun",over:1},{p:bounce,tone:S.tt===0?"bad":"acc",arrow:1,over:1}],L:[under(rk,["위로 쓸기","아래로 깎기","정면 밀기"][S.tt]),above(b,["뚝 떨어짐","길게 뜸","보통"][S.tt],{tone:"sun"})],V:[[-260,-90,0],[265,90,155]]};
       }},
      {n:"테니스 탑스핀",k:"직접 해보기",h:"세게 쳐도 라인 안에 떨어지는 비결",
       b:`<p>테니스 코트 길이(<b>23.8m</b>) 안에서 공을 초속 28m로 세게 쳤어요. 탑스핀 회전수를 올려 공을 코트 안에 넣어 보세요.</p>`,
       c:S=>{ const a=tsDist(S.trpm), ok=a.R<=23.8; return ctl(range("탑스핀 회전수","trpm",S.trpm,0,3000,600,num(S.trpm)+"rpm","무회전","강한 탑스핀"))+`<p>낙하 거리 <b>${a.R.toFixed(1)}m</b> → ${ok?"<b>인(IN)!</b> 위 회전이 공을 아래로 끌어내려 코트 안에 꽂혔어요.":"<b>아웃(OUT)!</b> 회전이 부족해 베이스라인(23.8m)을 넘겼어요."}</p>`; },
       scene:S=>{
         const a=tsDist(S.trpm), ok=a.R<=23.8, sx=15.5, sz=15, x0=-210;
         const pad=part("pad","ct",0,0,{w:520,d:150,h:6,m:"green"}), nt=part("sport3Prop","nt",x0+11.9*sx,0,{z:6,w:18,d:150,h:28,kind:"net"});
         const pts=seq(22,i=>{ const t=a.T*i/21; return [x0+a.vx*t*sx,0,6+Math.max(0,(1.1+a.vz*t-.5*a.gEff*t*t)*sz)]; });
         const mid=pts[11], b=part("sport3Ball","tb",mid[0],0,{z:mid[2],w:32,d:32,h:32,kind:"tennis",spin:S.trpm?"top":"none"});
         const bl=x0+23.8*sx;
         return {B:[pad,nt,b],W:[{p:[[bl,-70,7],[bl,70,7]],tone:"solid",over:1},{p:pts,tone:ok?"acc":"bad",over:1}],L:[above(b,`${num(S.trpm)}rpm`,{tone:"sun"}),{id:"ln",x:bl,y:70,z:8,dy:26,text:ok?"라인 안 (IN)":"라인 밖 (OUT)",tone:ok?"ok":"bad"}],V:[[-250,-90,0],[270,95,155]]};
       }},
      {n:"탑스핀·슬라이스",k:"직접 해보기",h:"아래 회전은 낮고 길게 깔려요",
       b:`<p>테니스에서는 위 회전(탑스핀)과 아래 회전(슬라이스)을 번갈아 써서 상대의 박자를 흔들어요.</p>`,
       c:S=>ctl(picks("테니스 타법","ts",TENNIS_ST.map(x=>x.n),S.ts))+`<p><b>${TENNIS_ST[S.ts].n}</b>: ${TENNIS_ST[S.ts].desc}</p>`,
       scene:S=>{
         const t=TENNIS_ST[S.ts], pad=part("pad","ct",0,0,{w:520,d:150,h:6,m:"green"}), nt=part("sport3Prop","nt",-20,0,{z:6,w:18,d:150,h:30,kind:"net"});
         const arc=S.ts===0?seq(16,i=>{ const f=i/15; return [-220+f*340,0,34+Math.sin(f*Math.PI)*78-f*f*28]; })
           :S.ts===1?seq(16,i=>{ const f=i/15; return [-220+f*370,0,34+Math.sin(f*Math.PI)*34-f*f*28]; })
           :seq(16,i=>{ const f=i/15; return [-220+f*390,0,34+Math.sin(f*Math.PI)*24-f*f*28]; });
         const e=arc.at(-1), bnc=S.ts===0?[e,[e[0]+95,0,98]]:S.ts===1?[e,[e[0]+95,0,58]]:[e,[e[0]+105,0,28]];
         const b=part("sport3Ball","tb",arc[7][0],0,{z:arc[7][2],w:34,d:34,h:34,kind:"tennis",spin:t.spin});
         return {B:[pad,nt,b],W:[{p:arc,tone:"acc",over:1},{p:bnc,tone:"sun",arrow:1,over:1}],L:[above(b,t.n,{tone:"sun"}),{id:"bn",x:bnc[1][0],y:0,z:bnc[1][2],dy:-20,text:["높게 튐","보통 바운드","낮게 깔림"][S.ts],tone:"ok"}],V:[[-250,-90,0],[275,90,160]]};
       }},
      {n:"골프 공의 홈",k:"개념",h:"매끈한 공보다 홈 있는 공이 멀리 가요",
       b:`<p>골프 공 표면의 수많은 작은 홈을 <b>딤플</b>이라고 해요. 홈이 공기층을 표면에 오래 붙잡아 뒤쪽 소용돌이를 줄여 줘요.</p><p>그 덕분에 공기 저항이 크게 줄고 백스핀 양력도 잘 생겨, 매끈한 공보다 훨씬 멀리(예시: 약 2배 가까이) 날아가요.</p>`,
       r:`공이 아주 천천히 날 때는 홈이 오히려 저항을 늘릴 수 있어요. 골프 스윙처럼 빠른 속도대에서 큰 효과를 내요.`,
       scene:()=>{
         const pad=part("pad","fl",0,0,{w:550,d:150,h:6,m:"green"});
         const sm=seq(18,i=>{ const f=i/17; return [-230+f*220,25,8+Math.sin(f*Math.PI)*54]; });
         const dm=seq(22,i=>{ const f=i/21; return [-230+f*440,-25,8+Math.sin(f*Math.PI)*92]; });
         const b1=part("sport3Ball","g1",sm[10][0],25,{z:sm[10][2],w:32,d:32,h:32,kind:"plain",m:"white"});
         const b2=part("sport3Ball","g2",dm[12][0],-25,{z:dm[12][2],w:48,d:48,h:48,kind:"golf",spin:"back"});
         const fg=part("sport3Prop","fg",215,-25,{z:6,w:46,d:46,h:62,kind:"flag",dir:1});
         return {B:[pad,fg,b1,b2],W:[{p:sm,tone:"bad",over:1},{p:dm,tone:"acc",over:1}],L:[under(b1,"매끈한 공 · 약 110m",{tone:"bad"}),above(b2,"딤플 공 · 약 210m",{tone:"ok"})],V:[[-260,-90,0],[260,90,165]]};
       }},
      {n:"종목별 차이",k:"직접 해보기",h:"같은 회전도 공에 따라 효과가 달라요",
       b:`<p>마그누스 힘은 공기에서 오기 때문에, 공이 <b>가벼울수록</b> 같은 힘으로도 궤적이 훨씬 크게 꺾여요.</p>`,
       c:S=>{ const m=MASSES[S.ms]; return ctl(picks("공 고르기","ms",MASSES.map(x=>x.n),S.ms))+`<p><b>${m.n}</b>(예시 약 ${m.g}g): ${m.desc}</p>`; },
       scene:S=>{
         const m=MASSES[S.ms], pts=seq(18,i=>{ const f=i/17; return [-210+f*420,-m.bend*f*f,45]; });
         const pad=part("pad","fl",0,0,{w:520,d:180,h:6}), pt=pts[11];
         const b=part("sport3Ball","mb",pt[0],pt[1],{z:pt[2],w:46,d:46,h:46,kind:m.kind,m:"navy",spin:"ccw"});
         const bar=part("bar","ms",-220,70,{w:46,d:46,h:Math.max(10,Math.log10(m.g+1)*42),m:"steel",grow:1});
         return {B:[pad,bar,b],W:[{p:[[-210,0,45],[210,0,45]],tone:"mute",over:1},{p:pts,tone:m.bend>30?"sun":"acc",arrow:1,over:1}],L:[above(bar,`무게 ${m.g}g`),above(b,m.bend>70?"크게 휘어요":m.bend>30?"잘 휘어요":"거의 직진",{tone:"sun"})],V:[[-260,-125,0],[260,120,165]]};
       }}
    ]
  };
})();

/* ───────── 6. 공이 튀어 오르는 높이 (BOUNCE) ───────── */
const BOUNCE=(()=>{
  const G=9.8;
  const BALLS=[
    {n:"탁구공",e:.85,kind:"ping",desc:"단단하고 가벼운 껍질이 탄성 있게 펴져 랠리가 경쾌해요."},
    {n:"농구공",e:.80,kind:"basket",desc:"공기압 덕분에 일정하게 튀어 드리블 리듬을 맞추기 좋아요."},
    {n:"테니스공",e:.74,kind:"tennis",desc:"속에 압축 공기가 들어 있어 코트에서 알맞은 높이로 튀어요."},
    {n:"야구공",e:.55,kind:"base",desc:"너무 잘 튀면 타구가 지나치게 멀리 나가 규격으로 반발을 제한해요."},
    {n:"스쿼시공",e:.45,kind:"plain",desc:"일부러 잘 안 튀게 만들어 좁은 실내 코트에서 랠리를 이어가요."}
  ];
  const FLOORS=[
    {n:"나무 마루",e:.80,m:"card",desc:"단단하고 탄력이 좋아 농구·배구에 널리 써요."},
    {n:"하드 코트",e:.76,m:"acc",desc:"단단한 아스팔트 표면이라 반발이 비교적 일정해요."},
    {n:"클레이(흙)",e:.66,m:"sun",desc:"표면 흙이 충격을 일부 흡수해 속도가 줄고 높이가 낮아져요."},
    {n:"잔디",e:.58,m:"green",desc:"풀과 흙이 푹신해 공 에너지를 꽤 흡수해요."},
    {n:"모래",e:.25,m:"off",desc:"모래 알갱이가 흩어지며 에너지를 거의 다 빼앗아 잘 안 튀어요."}
  ];
  // 연속 바운드 경로 생성 (0~1 시간 비율 -> 위치)
  const multiPath=e=>{
    const peaks=seq(6,k=>200*Math.pow(e,2*k));
    const durs=peaks.map((h,k)=>k===0?Math.sqrt(2*(h/100)/G):2*Math.sqrt(2*(h/100)/G));
    const tot=durs.reduce((a,b)=>a+b,0);
    return {peaks,durs,tot};
  };
  const bouncePos=(e,frac)=>{
    const {peaks,durs,tot}=multiPath(e);
    let rem=frac*tot, x=-230, z=0, sq=0;
    const vx=460/tot;
    x=-230+vx*frac*tot;
    for(let k=0;k<peaks.length;k++){
      const d=durs[k];
      if(rem<=d||k===peaks.length-1){
        const u=Math.min(1,Math.max(0,rem/d));
        if(k===0) z=peaks[0]*(1-u*u);
        else z=peaks[k]*4*u*(1-u);
        if(z<8) sq=.25*(1-z/8);
        break;
      }
      rem-=d;
    }
    return {x,z:6+z*.75,sq};
  };
  const bounceTrail=e=>seq(65,i=>{ const p=bouncePos(e,i/64); return [p.x,0,p.z]; });
  return {
    id:"bounce",title:"공이 튀어 오르는 높이",sub:"공이 바닥에 부딪혀 되튀는 높이는 반발 계수로 계산할 수 있어요.",
    legend:"반발 계수 모형으로 계산한 예시 값이에요.",
    key:"반발계수 e제곱 에너지손실 공기압 바닥재질 연속바운드",
    init:()=>({step:0,h0:200,e:8,bk:1,fl:0,psi:100,me:8,cmp:0,t:.45,run:0}),
    enter:S=>{ S.t=.45; S.run=0; },
    changed:(S,k)=>{ if(k==="h0"||k==="e"||k==="me"){ S.t=.45; S.run=0; } },
    acts:{
      drop:(S,dt)=>{ if(!S.run){ S.t=0; S.run=1; return; } S.t=Math.min(1,S.t+dt*.75); if(S.t>=1){ S.run=0; return false; } },
      hop:(S,dt)=>{ if(!S.run){ S.t=0; S.run=1; return; } S.t=Math.min(1,S.t+dt*.42); if(S.t>=1){ S.run=0; return false; } }
    },
    goals:[["찌그러짐과 반발 계수 e",0],["높이는 e²에 비례",1],["공마다 다른 반발 기준",2],["바닥 재질과 공기압의 영향",3],["연속 바운드와 종목 비교",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["반발 계수 e","튀는 속도 ÷ 닿는 속도",1],["범위","0 ~ 1 미만",0]];
      if(s===1){ const e=S.e/10, h1=S.h0*e*e; return [["반발 계수 e",e.toFixed(1),0],["튀어 오른 높이",`${Math.round(h1)}cm (${Math.round(e*e*100)}%)`,1]]; }
      if(s===2){ const b=BALLS[S.bk], h1=Math.round(200*b.e*b.e); return [[b.n,`e ≈ ${b.e.toFixed(2)}`,0],["200cm 낙하 뒤",h1+"cm",1]]; }
      if(s===3){ const f=FLOORS[S.fl], h1=Math.round(200*f.e*f.e); return [[f.n,`e ≈ ${f.e.toFixed(2)}`,0],["튀어 오른 높이",h1+"cm",1]]; }
      if(s===4){ const e=Math.min(.86,.38+.42*(S.psi/100)), h1=Math.round(180*e*e); return [["공기압",S.psi+"%",0],["예시 높이",h1+"cm",1]]; }
      if(s===5){ const e=S.me/10, h3=Math.round(200*Math.pow(e,6)); return [["반발 계수 e",e.toFixed(1),0],["3번째 튀김",h3+"cm",1]]; }
      const p=[BALLS[0],BALLS[2],BALLS[1]][S.cmp]; return [[p.n,`e ≈ ${p.e.toFixed(2)}`,0],["1회 높이 비율",Math.round(p.e*p.e*100)+"%",1]];
    },
    steps:[
      {n:"찌그러짐",k:"개념",h:"공이 튀는 순간 에너지를 일부 잃어요",
       b:`<p>공이 바닥에 닿으면 잠깐 찌그러졌다가 다시 펴지며 튀어 올라요. 이때 에너지 일부가 열과 소리로 빠져나가 원래 높이까지는 못 올라가요.</p><p>부딪힌 뒤 속도가 얼마나 남았는지를 <b>반발 계수(e)</b>라고 해요.</p>`,
       r:`e = 튀는 속도 ÷ 닿는 속도예요. 1이면 에너지 손실이 전혀 없고(현실엔 없어요), 0이면 진흙처럼 철퍼덕 붙어요.`,
       scene:()=>{
         const pad=part("pad","fl",0,0,{w:540,d:140,h:8,m:"card"});
         const b1=part("sport3Ball","b1",-180,0,{z:125,w:44,d:44,h:44,kind:"basket"});
         const b2=part("sport3Ball","b2",0,0,{z:8,w:46,d:46,h:46,kind:"basket",sq:.34});
         const b3=part("sport3Ball","b3",180,0,{z:84,w:44,d:44,h:44,kind:"basket"});
         return {B:[pad,b1,b2,b3],W:[{p:[[-180,0,120],[-180,0,40]],tone:"acc",arrow:1,over:1},{p:[[180,0,32],[180,0,82]],tone:"sun",arrow:1,over:1}],L:[above(b1,"떨어짐",{tone:"mute"}),under(b2,"찌그러짐 · 열 발생",{tone:"bad"}),above(b3,"조금 낮게 튐",{tone:"sun"})],V:[[-240,-80,0],[240,80,185]]};
       }},
      {n:"높이는 e²",k:"직접 해보기",h:"속도가 e배면 높이는 e²배예요",
       b:`<p>높이는 속도의 제곱에 비례해요. 그래서 속도가 <b>e배</b>로 줄면, 튀어 오르는 높이는 <b>e²배</b>가 돼요.</p>`,
       c:S=>{ const e=S.e/10, h1=S.h0*e*e, vin=Math.sqrt(2*G*S.h0/100), vout=vin*e; return ctl(range("떨어뜨린 높이","h0",S.h0,100,200,20,S.h0+"cm","100cm","200cm")+range("반발 계수 e","e",S.e,3,9,1,e.toFixed(1),"0.3","0.9")+playBtn("drop","떨어뜨리기",16))+`<p>닿을 때 ${vin.toFixed(1)}m/s → 튈 때 <b>${vout.toFixed(1)}m/s</b>. 높이는 ${S.h0} × ${e.toFixed(1)}² = <b>${Math.round(h1)}cm</b>(${Math.round(e*e*100)}%)예요.</p>`; },
       scene:S=>{
         const e=S.e/10, h1=S.h0*e*e, sc=.75, pad=part("pad","fl",0,0,{w:500,d:130,h:8,m:"card"});
         const r1=part("bar","h0",-170,0,{z:8,w:52,d:50,h:S.h0*sc,m:"steel"}), r2=part("bar","h1",170,0,{z:8,w:52,d:50,h:Math.max(8,h1*sc),m:"sun",grow:1});
         let bz, sq=0;
         if(S.t<.45){ const u=S.t/.45; bz=S.h0*sc*(1-u*u); }
         else if(S.t<.55){ bz=0; sq=.32*Math.sin((S.t-.45)/.1*Math.PI); }
         else { const u=(S.t-.55)/.45; bz=h1*sc*(1-(1-u)*(1-u)); }
         const b=part("sport3Ball","bb",0,0,{z:8+bz,w:44,d:44,h:44,kind:"basket",sq});
         return {B:[pad,r1,r2,b],L:[above(r1,`출발 ${S.h0}cm`,{tone:"mute"}),above(r2,`도달 ${Math.round(h1)}cm`,{tone:"sun"})],V:[[-230,-70,0],[230,70,195]]};
       }},
      {n:"공마다 달라요",k:"직접 해보기",h:"종목별 공은 반발 기준이 따로 있어요",
       b:`<p>모두 <b>200cm</b>에서 떨어뜨렸을 때 예시 높이예요. 경기 규칙은 공이 너무 잘 튀거나 안 튀지 않게 범위를 정해 둬요.</p>`,
       c:S=>{ const b=BALLS[S.bk], h1=Math.round(200*b.e*b.e); return ctl(picks("공 고르기","bk",BALLS.map(x=>x.n),S.bk))+`<p><b>${b.n}</b>(예시 e≈${b.e.toFixed(2)}): <b>${h1}cm</b>까지 튀어 올라요. ${b.desc}</p>`; },
       scene:S=>{
         const pad=part("pad","fl",0,0,{w:550,d:130,h:8,m:"steel"});
         const bars=BALLS.map((b,i)=>part("bar","g"+i,-200+i*100,0,{z:8,w:42,d:42,h:Math.max(10,200*b.e*b.e*.82),m:i===S.bk?"sun":"acc",grow:1}));
         const bs=BALLS.map((b,i)=>part("sport3Ball","k"+i,-200+i*100,0,{z:8+200*b.e*b.e*.82+4,w:34,d:34,h:34,kind:b.kind,m:"navy"}));
         return {B:[pad,...bars,...bs],L:[above(bs[S.bk],`${BALLS[S.bk].n} ${Math.round(200*BALLS[S.bk].e**2)}cm`,{tone:"sun"}),...bars.map((b,i)=>under(b,BALLS[i].n,{tone:i===S.bk?"":"mute"}))],V:[[-260,-70,0],[260,80,195]]};
       }},
      {n:"바닥 재질",k:"직접 해보기",h:"같은 공도 바닥이 다르면 높이가 달라요",
       b:`<p>반발 계수는 공 혼자 정하지 않고, <b>공과 바닥의 짝</b>으로 정해져요. 바닥이 푹신할수록 에너지를 더 빼앗겨요.</p>`,
       c:S=>{ const f=FLOORS[S.fl], h1=Math.round(200*f.e*f.e); return ctl(picks("바닥 고르기","fl",FLOORS.map(x=>x.n),S.fl))+`<p><b>${f.n}</b>(예시 e≈${f.e.toFixed(2)}): 200cm에서 <b>${h1}cm</b>로 튀어요. ${f.desc}</p>`; },
       r:`테니스 메이저 대회가 하드·클레이·잔디 코트마다 경기 양상이 다른 이유도 바운드 높이와 속도 차이 때문이에요.`,
       scene:S=>{
         const f=FLOORS[S.fl], h1=200*f.e*f.e, pad=part("pad","fl",0,0,{w:460,d:160,h:14,m:f.m});
         const rl=part("sport3Wind","rl",-175,0,{z:14,w:52,d:52,h:165,kind:"ruler",lvl:h1/200});
         const b=part("sport3Ball","tb",20,0,{z:14+h1*.72,w:46,d:46,h:46,kind:"tennis"});
         return {B:[pad,rl,b],W:[{p:[[20,0,14],[20,0,14+h1*.72]],tone:"sun",arrow:1,over:1}],L:[above(b,`${Math.round(h1)}cm`,{tone:"sun"}),under(pad,f.n)],V:[[-240,-90,0],[240,90,195]]};
       }},
      {n:"공기압과 온도",k:"직접 해보기",h:"바람을 덜 넣으면 공이 덜 튀어요",
       b:`<p>농구공 안의 <b>공기압</b>이 낮으면 바닥에 닿을 때 크게 찌그러지며 고무에서 열 손실이 커져요.</p>`,
       c:S=>{ const e=Math.min(.86,.38+.42*(S.psi/100)), h1=Math.round(180*e*e); return ctl(range("공기압 (적정 100%)","psi",S.psi,40,120,10,S.psi+"%","물렁 40%","빵빵 120%"))+`<p>180cm에서 떨어뜨리면 <b>${h1}cm</b>(예시 e≈${e.toFixed(2)})까지 튀어요. ${S.psi<80?"바람이 빠져 크게 찌그러지고 잘 안 튀어요.":S.psi>110?"아주 잘 튀지만 손에 닿을 때 너무 딱딱해 다루기 어려워요.":"적정 압력이라 드리블하기 가장 안정적이에요."}</p>`; },
       r:`추운 겨울 야외에서는 공 안의 공기가 수축해 압력이 내려가고 겉면도 굳어 평소보다 덜 튀어요.`,
       scene:S=>{
         const e=Math.min(.86,.38+.42*(S.psi/100)), h1=180*e*e, sq=Math.max(.08,.42-(S.psi/120)*.34);
         const pad=part("pad","fl",0,0,{w:500,d:140,h:8,m:"card"});
         const g=part("bar","ps",-180,0,{z:8,w:48,d:48,h:S.psi*1.1,m:S.psi<80?"bad":S.psi>110?"sun":"acc",grow:1});
         const b1=part("sport3Ball","sq",0,0,{z:8,w:48,d:48,h:48,kind:"basket",sq});
         const b2=part("sport3Ball","hi",175,0,{z:8+h1*.8,w:44,d:44,h:44,kind:"basket"});
         return {B:[pad,g,b1,b2],L:[above(g,`압력 ${S.psi}%`,{tone:"mute"}),under(b1,"닿는 순간"),above(b2,`${Math.round(h1)}cm`,{tone:"sun"})],V:[[-240,-80,0],[240,80,190]]};
       }},
      {n:"연속 바운드",k:"직접 해보기",h:"튀길 때마다 같은 비율로 줄어요",
       b:`<p>200cm에서 떨어뜨린 공을 가만히 두면, 튀길 때마다 높이가 <b>e²배</b>씩 곱해지며 계단처럼 줄어들어요.</p>`,
       c:S=>{ const e=S.me/10, {peaks}=multiPath(e); return ctl(range("반발 계수 e","me",S.me,5,9,1,e.toFixed(1),"0.5","0.9")+playBtn("hop","연속 튀기기",16))+`<p>높이 변화: 200 → <b>${Math.round(peaks[1])}</b> → <b>${Math.round(peaks[2])}</b> → <b>${Math.round(peaks[3])}cm</b>. 높이뿐 아니라 튀는 간격도 <b>e배</b>씩 짧아져 ‘통, 통, 토토톡’ 소리가 나요.</p>`; },
       scene:S=>{
         const e=S.me/10, pad=part("pad","fl",0,0,{w:540,d:130,h:8,m:"card"});
         const p=bouncePos(e,S.t), b=part("sport3Ball","hb",p.x,0,{z:p.z,w:34,d:34,h:34,kind:"basket",sq:p.sq});
         return {B:[pad,b],W:[{p:bounceTrail(e),tone:"acc",over:1}],L:[{id:"st",x:-220,y:0,z:160,dy:-16,text:"200cm 출발",tone:"mute"},{id:"b3",x:175,y:0,z:110,dy:-16,text:`3회 뒤 ${Math.round(200*Math.pow(e,6))}cm`,tone:"sun"}],V:[[-260,-70,0],[260,70,185]]};
       }},
      {n:"세 종목 비교",k:"직접 해보기",h:"탁구·테니스·농구는 왜 반발이 다를까요?",
       b:`<p>세 종목의 공을 200cm에서 떨어뜨려 <b>1회·2회·3회</b> 튀어 오르는 높이를 나란히 비교해 봐요.</p>`,
       c:S=>{
         const list=[BALLS[0],BALLS[2],BALLS[1]], curB=list[S.cmp];
         const rows=list.map(x=>[`<b>${x.n}</b>`,x.e.toFixed(2),`${Math.round(200*x.e**2)}cm`,`${Math.round(200*x.e**6)}cm`]);
         return ctl(picks("비교할 공","cmp",list.map(x=>x.n),S.cmp))+table(["공","e(예시)","1회","3회"],rows)+`<p><b>${curB.n}</b>: ${curB.desc}</p>`;
       },
       scene:S=>{
         const list=[BALLS[0],BALLS[2],BALLS[1]], B=[], L=[];
         list.forEach((x,i)=>{
           const y=(i-1)*105, sel=i===S.cmp;
           [1,2,3].forEach((k,j)=>{
             const h=Math.max(8,200*Math.pow(x.e,2*k)*.8);
             B.push(part("bar",`m${i}_${j}`,-110+j*120,y,{w:44,d:36,h,m:sel?"sun":"acc",grow:1}));
           });
           const b=part("sport3Ball","sb"+i,-235,y,{w:38,d:38,h:38,kind:x.kind});
           B.push(b); L.push(under(b,x.n,{tone:sel?"sun":"mute"}));
         });
         return {B,L,V:[[-270,-150,0],[210,160,180]]};
       }}
    ]
  };
})();
