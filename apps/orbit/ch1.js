"use strict";
/* ═════════ 1장 돌고 있는 몸 ═════════ */

/* ───────── 새 부품 (orbit1) ─────────
   orbit1Spin 둥근 것이 돌거나 굴러요 · orbit1Body 사람, 고양이 · orbit1Tilt 기운 축(팽이, 지구, 하늘)
   부품 안에서는 가운데 바닥이 (0,0,0)이에요. 화면에서 반시계로 도는 것은 각도가 줄어드는 쪽이에요. */
{
  const D=Math.PI/180, F=v=>v.toFixed(1);
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k], mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], unit=a=>mul(a,1/(Math.hypot(...a)||1));
  const root=(w,d,s)=>`<g transform="translate(${P(w/2,d/2,0).map(F).join(" ")})">${s}</g>`;
  const poly=(q,fill,o="")=>`<polygon points="${pts(q)}" style="fill:${fill}" ${o}/>`;
  const path=(a,c,wd,o="")=>`<polyline class="i" points="${pts(a.map(q=>P(...q)))}" style="fill:none;stroke:${c};stroke-width:${wd}" ${o}/>`;
  const ball=(at,r,fill,o="")=>{ const [a,b]=P(...at); return `<circle cx="${F(a)}" cy="${F(b)}" r="${F(r)}" style="fill:${fill}" ${o}/>`; };
  const head=(a,b,c,s)=>{ const g=Math.atan2(b[1]-a[1],b[0]-a[0]), q=(dx,dy)=>[b[0]+Math.cos(g)*dx-Math.sin(g)*dy,b[1]+Math.sin(g)*dx+Math.cos(g)*dy]; return poly([q(s*.7,0),q(-s*.6,s*.62),q(-s*.6,-s*.62)],c,'class="n"'); };
  const arrow=(a,b,c,wd=5)=>Math.hypot(...add(b,a,-1))<3?"":path([a,b],c,wd)+head(P(...a),P(...b),c,wd*2.7);
  // 바닥과 나란한 둥근 화살표. a0에서 a1까지(도).
  const turn=(z,r,a0,a1,c,wd=4)=>{ const q=seq(25,i=>{ const t=(a0+(a1-a0)*i/24)*D; return [r*Math.cos(t),r*Math.sin(t),z]; }); return path(q,c,wd)+head(P(...q[22]),P(...q[24]),c,wd*3); };
  // n에 수직인 원. 각도가 늘면 n을 축으로 오른손 방향으로 돌아요.
  const basis=n=>{ const u=unit(Math.hypot(n[0],n[1])<1e-3?[1,0,0]:cross(n,[0,0,1])); return [u,mul(cross(n,u),-1)]; };
  const ring=(c,n,r,k=40)=>{ const [u,v]=basis(n); return seq(k,i=>{ const t=i/k*2*Math.PI; return add(add(c,u,r*Math.cos(t)),v,r*Math.sin(t)); }); };
  const hull=q=>{ const s=[...q].sort((a,b)=>a[0]-b[0]||a[1]-b[1]), side=l=>{ const h=[]; for(const c of l){ while(h.length>1&&(h.at(-1)[0]-h.at(-2)[0])*(c[1]-h.at(-2)[1])-(h.at(-1)[1]-h.at(-2)[1])*(c[0]-h.at(-2)[0])<=0) h.pop(); h.push(c); } h.pop(); return h; }; return [...side(s),...side(s.reverse())]; };
  const solid=(a3,fill,o="")=>poly(hull(a3.map(q=>P(...q))),fill,o);
  const axisOf=(t,a)=>[Math.sin(t*D)*Math.cos(a*D),Math.sin(t*D)*Math.sin(a*D),Math.cos(t*D)];
  const SUN="var(--sun-d)", ACC="var(--acc)", BAD="var(--bad)", GRN="#3b8152", INK="#35445f";

  /* ── 둥근 것 ── */
  // 바퀴 모양으로 굴러가는 것: at 가운데, kind 0 공 · 1 원통 · 2 고리 · 3 상자(미끄러짐), ang 돈 각도(라디안)
  const roller=(at,r,kind,ang,m)=>{
    const c=MAT[m], face=(dy,rr)=>seq(32,i=>{ const t=i/32*2*Math.PI; return [at[0]+rr*Math.cos(t),at[1]+dy,at[2]+rr*Math.sin(t)]; });
    const spoke=(dy,rr)=>path([[at[0],at[1]+dy,at[2]],[at[0]+rr*Math.cos(ang),at[1]+dy,at[2]-rr*Math.sin(ang)]],INK,4);
    if(kind===0){ const R=r*1.1; return ball(at,R,c[1])+ball(add(at,[-.25*r,-.25*r,.4*r]),R*.3,c[0],'class="n"')+spoke(0,r*.9)+ball(add(at,[r*.8*Math.cos(ang),0,-r*.8*Math.sin(ang)]),5,"#fff"); }
    if(kind===1) return solid([...face(-18,r),...face(18,r)],c[2])+poly(face(18,r).map(q=>P(...q)),c[0])+spoke(18,r*.9)+ball(add(at,[0,18,0]),4,INK);
    const out=face(14,r).map(q=>P(...q)), inn=face(14,r*.72).map(q=>P(...q)), d=a=>"M"+a.map(q=>q.map(F).join(" ")).join("L")+"Z";
    return solid([...face(-14,r),...face(14,r)],"none")+path([...face(-14,r),face(-14,r)[0]],c[2],3)+`<path d="${d(out)}${d(inn)}" fill-rule="evenodd" style="fill:${c[1]}"/>`+spoke(14,r*.72);
  };
  ART.orbit1Spin=(w,d,h,o)=>{
    let s="";
    if(o.kind==="ramp"){
      // 비탈 lanes: [{kind,f(0~1),r,m,lane}]
      const L=380, H=o.tall??130, X0=-190, len=Math.hypot(L,H), cs=L/len, sn=H/len, W=o.wide??130;
      s+=pg([[X0,-W,0],[X0+L,-W,0],[X0,-W,H]],"#b7c3d1")+pg([[X0,-W,H],[X0+L,-W,0],[X0+L,W,0],[X0,W,H]],"var(--pad-l,#dbe5ef)")+pg([[X0,W,H],[X0+L,W,0],[X0,W,0]],"#93a3b6")+cube(X0+L,-W,0,80,W*2,6,MAT.steel);
      s+=path([[X0,-W,H],[X0,W,H]],"#fff",5)+path([[X0+L-6*cs,-W,6*sn],[X0+L-6*cs,W,6*sn]],BAD,5);
      [...o.lanes].sort((a,b)=>a.lane-b.lane).forEach(q=>{ const r=q.r??26, run=q.f*(len-2*r)+r, at=[X0+run*cs+r*sn,q.lane,H-run*sn+r*cs];
        if(q.kind===3){ const c=MAT[q.m]; s+=solid([-1,1].flatMap(a=>[-1,1].flatMap(b=>[0,1].map(k=>add(add(add([X0+run*cs,q.lane,H-run*sn],[cs,0,-sn],a*r),[0,1,0],b*18),[sn,0,cs],k*r*1.4)))),c[1]); }
        else s+=roller(at,r,q.kind,run/r,q.m); });
    } else if(o.kind==="road"){
      const r=o.rad, at=-220+o.gone;
      s+=cube(-250,-40,-10,500,80,10,MAT.steel)+seq(11,i=>path([[-220+i*44,-40,0],[-220+i*44,40,0]],"#fff",3)).join("")+path([[-220,0,1],[at,0,1]],SUN,7)+roller([at,0,r],r,1,o.gone/r,"acc");
    } else if(o.kind==="table"){
      // 돌림판 위의 추. beads: [[거리, 각도(도), 크기]]
      const R=o.rad??130;
      s+=cyl(0,0,0,R*.3,8,MAT.steel)+cyl(0,0,8,R,8,MAT.white);
      const b=o.beads.map(([r,a,k],i)=>({at:[r*Math.cos((a+o.ang)*D),r*Math.sin((a+o.ang)*D)],k,i})).sort((a,b)=>a.at[0]+a.at[1]-b.at[0]-b.at[1]);
      s+=b.map(q=>path([[0,0,17],[...q.at,17]],INK,5)).join("")+cyl(0,0,16,9,34,MAT.navy);
      b.forEach(q=>s+=cyl(q.at[0],q.at[1],16,9+q.k*5,16+q.k*9,MAT[["sun","acc","violet"][q.i%3]]));
      s+=turn(6,R+26,70,-20,SUN)+turn(6,R+26,250,160,SUN);
    } else if(o.kind==="shape"){
      // 가운데 축으로 도는 모양: shape 0 막대 · 1 원판 · 2 고리, shift 막대의 축 위치(0 가운데 ~ 1 끝)
      const a=o.ang*D, R=o.rad??80, u=[Math.cos(a),Math.sin(a),0], v=[-Math.sin(a),Math.cos(a),0];
      s+=cyl(0,0,0,26,8,MAT.steel)+cyl(0,0,8,7,40,MAT.navy);
      if(o.shape===0){ const c=mul(u,(o.shift||0)*R), box=z=>[-1,1].flatMap(i=>[-1,1].map(j=>add(add([c[0],c[1],z],u,i*R),v,j*11))); s+=solid([...box(48),...box(62)],MAT[o.m||"acc"][2])+poly(box(62).sort((p,q)=>Math.atan2(p[1]-c[1],p[0]-c[0])-Math.atan2(q[1]-c[1],q[0]-c[0])).map(q=>P(...q)),MAT[o.m||"acc"][0]); }
      if(o.shape===1) s+=cyl(0,0,48,R,14,MAT[o.m||"sun"])+path([[0,0,63],add([0,0,63],u,R*.9)],INK,4);
      if(o.shape===2){ const c=MAT[o.m||"violet"], o1=ring([0,0,62],[0,0,1],R), o2=ring([0,0,62],[0,0,1],R-13), d=q=>"M"+q.map(x=>P(...x).map(F).join(" ")).join("L")+"Z";
        s+=[0,90,180,270].map(k=>path([[0,0,50],[R*Math.cos(a+k*D),R*Math.sin(a+k*D),55]],INK,3)).join("")+path([...ring([0,0,48],[0,0,1],R),ring([0,0,48],[0,0,1],R)[0]],c[2],5)+`<path d="${d(o1)}${d(o2)}" fill-rule="evenodd" style="fill:${c[1]}"/>`; }
      s+=ball([0,0,66],6,"#fff")+turn(4,R+28,75,-15,SUN)+turn(4,R+28,255,165,SUN);
    } else if(o.kind==="door"){
      // 경첩이 왼쪽에 있는 문. push 0~1 손잡이 위치, force 화살표 길이, swing 열린 각(도)
      const a=o.swing*D, u=[Math.cos(a)*.707,-Math.cos(a)*.707,0], n=[.707,.707,0], dir=unit(add(u,n,Math.tan(a))), nr=unit([-dir[1],dir[0],0]), back=nr[0]+nr[1]>0?nr:mul(nr,-1), W=220, H=170, hinge=[-78,78,0], at=(k,z)=>add(add(hinge,dir,k*W),[0,0,1],z);
      s+=cyl(hinge[0]-6,hinge[1]+6,0,9,H+12,MAT.navy)+poly([at(0,4),at(1,4),at(1,H),at(0,H)].map(q=>P(...q)),MAT.card[1])+poly([at(.12,24),at(.88,24),at(.88,H-24),at(.12,H-24)].map(q=>P(...q)),MAT.card[0]);
      const k=o.push; s+=ball(at(k,82),9,"#dfe6ee")+arrow(add(at(k,82),back,o.force+14),add(at(k,82),back,12),BAD,7)+path([at(0,0),at(k,0)],INK,3,'stroke-dasharray="4 7"');
    }
    return root(w,d,s);
  };

  /* ── 몸 ── */
  ART.orbit1Body=(w,d,h,o)=>{
    let s="";
    const skin="#f3d2b3";
    if(o.kind==="skater"){
      const a=o.ang*D, u=[Math.cos(a),Math.sin(a),0], reach=18+o.arm*125;
      s+=disc(0,0,0,150,"rgba(150,200,240,.28)",'class="n"')+turn(2,168,75,-25,SUN)+turn(2,168,255,155,SUN);
      s+=path([[-u[1]*13,u[0]*13,4],[0,0,66]],INK,13)+path([[u[1]*13,-u[0]*13,4],[0,0,66]],INK,13);
      const arm=k=>{ const hand=add([0,0,112],u,k*reach); return path([add([0,0,116],u,k*14),hand],MAT.acc[2],11)+ball(hand,9,skin); };
      const far=u[0]+u[1]>0?-1:1; s+=arm(far)+path([[0,0,68],[0,0,120]],ACC,34)+ball([0,0,150],17,skin)+path([[0,0,163],[-u[0]*9,-u[1]*9,166]],INK,10)+arm(-far);
    } else if(o.kind==="chair"){
      // 도는 의자에 앉아 바퀴를 든 사람. tip 바퀴 축 각도(0 위, 180 아래), ang 의자 각도
      const a=o.ang*D, t=o.tip*D, n=[Math.sin(t)*.707,-Math.sin(t)*.707,Math.cos(t)], c=[62,62,128];
      s+=cyl(0,0,0,52,9,MAT.steel)+cyl(0,0,9,9,42,MAT.navy)+cyl(0,0,51,42,11,MAT.violet)+[0,1,2,3].map(i=>path([[0,0,8],[60*Math.cos(a+i*Math.PI/2),60*Math.sin(a+i*Math.PI/2),3]],INK,6)).join("");
      s+=path([[0,0,66],[0,0,130]],MAT.green[1],34)+ball([0,0,160],18,skin)+path([[0,12,66],[34,46,62],[34,46,18]],INK,13)+path([[12,0,66],[46,34,62],[46,34,18]],INK,13);
      s+=path([[0,0,116],add(c,n,-26)],MAT.green[2],9)+path([[0,0,116],add(c,n,26)],MAT.green[2],9);
      const rim=ring(c,n,46); s+=path([add(c,n,-32),add(c,n,32)],INK,6)+path([...rim,rim[0]],"#24304a",9)+path([...rim,rim[0]],SUN,4)+[0,1,2,3].map(i=>path([c,rim[(((i*10+Math.round(o.ang/9))%40)+40)%40]],INK,2)).join("");
      s+=arrow(add(c,n,30),add(c,n,100),SUN,7)+(o.me>3?arrow([0,0,184],[0,0,184+o.me],ACC,8)+turn(3,100,70,-40,ACC,5):"");
    } else if(o.kind==="cat"){
      // front, rear: 앞뒤 몸이 비틀린 각(0이면 발이 아래), legs 앞뒤 다리 길이
      const u=[.707,-.707,0], v=[.707,.707,0], Z=o.high, part1=(k,ang,len,head1)=>{ const t=ang*D, down=add(mul([0,0,-1],Math.cos(t)),v,Math.sin(t)), mid=[0,0,Z], end=add(mid,u,k*68);
        let g=[.3,.95].map(f=>[-1,1].map(j=>{ const from=add(add(mid,u,k*68*f),down,10), to=add(add(from,down,len),add(mul(v,Math.cos(t)),[0,0,1],Math.sin(t)),j*12); return path([from,to],"#c77f35",10)+ball(to,6,"#fff"); }).join("")).join("");
        g+=path([mid,end],MAT.card[2],36)+path([add(mid,down,-9),add(end,down,-9)],"#e7a45a",9);
        if(head1){ const hc=add(add(end,u,k*22),down,-8); g+=[-1,1].map(j=>{ const e=add(add(hc,down,-18),v,j*13); return path([hc,e],MAT.card[2],9); }).join("")+ball(hc,22,MAT.card[1])+[-1,1].map(j=>ball(add(add(hc,v,j*8),u,8),3.5,INK,'class="n"')).join(""); }
        else g+=path([end,add(add(end,u,k*34),down,-22),add(add(end,u,k*40),down,-48)],MAT.card[2],9);
        return g; };
      s+=cube(-90,-90,-8,180,180,8,MAT.pad)+path([[0,0,0],[0,0,Z-40]],"var(--ink3,#8a99ad)",2,'stroke-dasharray="4 8"')+part1(-1,o.rear,o.legR,0)+part1(1,o.front,o.legF,1);
    } else if(o.kind==="diver"){
      const k=o.tuck, f=o.spin*D, u=[.707,-.707,0], down=(deg,len)=>[Math.sin(deg*D)*len,-Math.cos(deg*D)*len];
      const hip=[0,0], sh=[k*14,56-k*6], head1=[sh[0]+k*14,sh[1]+22-k*8], kn=down(k*140,52), ft=add2(kn,down(0,48)), hand=k>.3?[kn[0]*.7+ft[0]*.3,kn[1]*.7+ft[1]*.3]:[sh[0]+4,sh[1]+52*(1-k*2)];
      const all=[sh,head1,kn,ft,hip], mid=[0,1].map(i=>mean(all.map(q=>q[i])));
      const M=q=>{ const x=q[0]-mid[0], z=q[1]-mid[1], c=Math.cos(f), sn=Math.sin(f); return add([0,0,150+z*c-x*sn],u,x*c+z*sn); };
      s+=cube(-150,90,0,40,40,80,MAT.steel)+cube(-150,60,80,60,70,8,MAT.acc)+disc(0,0,0,130,"rgba(90,170,230,.3)",'class="n"');
      s+=path([M(hip),M(kn),M(ft)],"#c99b78",13)+path([M(hip),M(sh)],ACC,24)+path([M(sh),M(hand)],skin,9)+ball(M(head1),14,skin)+path([M([hip[0]-1,hip[1]+12]),M(hip)],INK,26);
    }
    return root(w,d,s);
  };
  const add2=(a,b)=>[a[0]+b[0],a[1]+b[1]];

  /* ── 기운 축 ── */
  // 팽이: 끝이 (0,0,z0). tilt 기운 각, azi 방위, ang 팽이 자체가 돈 각
  const topArt=(tilt,azi,ang,m,sc=1,z0=0)=>{
    const n=axisOf(tilt,azi), o=[0,0,z0], at=k=>add(o,n,k*sc), lo=ring(at(62),n,52*sc), hi=ring(at(74),n,52*sc), c=MAT[m], t=Math.round(((-ang%360)+360)%360/9)%40;
    return solid([o,...lo],c[2])+solid([...lo,...hi],c[1])+poly(hi.map(q=>P(...q)),c[0])+path([at(74),hi[t]],"#fff",7)+path([at(74),hi[(t+20)%40]],INK,5)+path([at(74),at(122)],INK,9)+ball(at(124),7,"#dfe6ee");
  };
  const globeArt=(c,R,n,ang,o={})=>{
    const [a,b]=P(...c), r=R*RX, front=q=>add(q,c,-1).reduce((x,y)=>x+y,0)>0;
    const half=(q,col,wd)=>q.map((x,i)=>{ const y=q[(i+1)%q.length]; return front(x)&&front(y)?path([x,y],col,wd):""; }).join("");
    let s=path([add(c,n,-R*1.55),add(c,n,-R*.6)],INK,5)+`<circle cx="${F(a)}" cy="${F(b)}" r="${F(r)}" style="fill:#7fb8e8"/>`;
    const [u,v]=basis(n);
    for(const [dl,lat] of [[0,35],[140,-15],[250,45]]){ const t=(dl+ang)*D, q=add(add(add(c,u,R*Math.cos(lat*D)*Math.cos(t)),v,R*Math.cos(lat*D)*Math.sin(t)),n,R*Math.sin(lat*D)); if(add(q,c,-1).reduce((x,y)=>x+y,0)>R*.5) s+=ball(q,R*.24,"#77bd8b",'class="n"'); }
    if(o.bulge){ const q=ring(c,n,R*1.12,48); s+=half(q,"#24304a",15)+half(q,SUN,11); } else s+=half(ring(c,n,R,48),"#fff",3);
    return s+path([add(c,n,R),add(c,n,R*1.75)],INK,5)+ball(add(c,n,R*1.75),7,BAD);
  };
  ART.orbit1Tilt=(w,d,h,o)=>{
    let s="";
    if(o.kind==="top"){
      s+=disc(0,0,-2,92,"rgba(120,140,170,.14)",'class="n"');
      if(o.trail) s+=path(o.trail,o.trailC||BAD,3.5);
      else if(o.circle){ const r=124*Math.sin(o.tilt*D), q=ring([0,0,124*Math.cos(o.tilt*D)],[0,0,1],r); if(r>8) s+=path([...q,q[0]],"var(--ink3,#8a99ad)",2,'stroke-dasharray="5 7"'); }
      s+=topArt(o.tilt,o.azi,o.ang,o.m||"acc");
      if(o.spinArrow) s+=turn(6,104,o.spinArrow>0?60:-30,o.spinArrow>0?-30:60,SUN,5)+turn(6,104,o.spinArrow>0?240:150,o.spinArrow>0?150:240,SUN,5);
      if(o.vec) s+=arrow([0,0,0],mul(axisOf(o.tilt,o.azi),o.vec),SUN,8);
      if(o.push>=0){ const tip=mul(axisOf(o.tilt,o.azi),124), a=o.push*D, dir=[Math.cos(a),Math.sin(a),0], mv=[Math.cos((o.push-90*o.sense)*D),Math.sin((o.push-90*o.sense)*D),0]; s+=arrow(add(tip,dir,-108),add(tip,dir,-14),BAD,8)+arrow(add(tip,mv,14),add(tip,mv,100),GRN,8); }
    } else if(o.kind==="vec"){
      // L 화살표에 작은 변화를 이어 붙여요. tilt, azi(지금), step(다음까지 각), trail
      const tip=a=>mul(axisOf(o.tilt,a),190), now=tip(o.azi), nxt=tip(o.azi-o.step), q=ring([0,0,190*Math.cos(o.tilt*D)],[0,0,1],190*Math.sin(o.tilt*D));
      s+=disc(0,0,-2,130,"rgba(120,140,170,.14)",'class="n"')+path([[0,0,0],[0,0,210]],INK,2,'stroke-dasharray="4 8"')+path([...q,q[0]],"var(--ink3,#8a99ad)",2,'stroke-dasharray="5 7"')+(o.done?path(seq(o.done*6+1,i=>tip(o.azi+o.step*(o.done-i/6))),SUN,5):"");
      s+=arrow([0,0,0],nxt,"#9fb1c6",6)+arrow([0,0,0],now,SUN,9)+arrow(now,nxt,BAD,7)+ball([0,0,0],9,INK);
    } else if(o.kind==="gimbal"){
      const a=o.yaw*D, u=[Math.cos(a),Math.sin(a),0], v=[-u[1],u[0],0], ax=axisOf(90,o.azi), side=[-ax[1],ax[0],0];
      const plate=z=>[-1,1].flatMap(i=>[-1,1].map(j=>add(add([0,0,z],u,i*105),v,j*75)));
      s+=solid([...plate(0),...plate(10)],MAT.steel[2])+solid(plate(10),MAT.steel[0])+path([add([0,0,11],u,40),add([0,0,11],u,96)],BAD,8)+cyl(0,0,10,10,26,MAT.navy);
      const outer=ring([0,0,120],side,86); s+=path([...outer,outer[0]],"#24304a",9)+path([...outer,outer[0]],"#b7c3d1",5);
      const c=[0,0,120]; s+=path([add(c,ax,-86),add(c,ax,86)],INK,6);
      const lo=ring(add(c,ax,-9),ax,54), hi=ring(add(c,ax,9),ax,54), t=Math.round(((o.ang%360)+360)%360/9)%40;
      s+=solid([...lo,...hi],MAT.sun[2])+poly(hi.map(q=>P(...q)),MAT.sun[0])+path([add(c,ax,9),hi[t]],INK,5)+arrow(add(c,ax,20),add(c,ax,140),BAD,7);
    } else if(o.kind==="wheel"){
      // 손에 든 바퀴. lean 축이 기운 각(도), force 버티는 힘의 화살표 길이
      const t=o.lean*D, ax=[Math.cos(t)*.707,-Math.cos(t)*.707,Math.sin(t)], c=[0,0,110], L=add(c,ax,-120), R=add(c,ax,120), rim=ring(c,ax,96), k=Math.round(((o.ang%360)+360)%360/9);
      s+=disc(0,0,0,110,"rgba(120,140,170,.14)",'class="n"')+path([L,R],INK,8)+path([...rim,rim[0]],"#24304a",15)+path([...rim,rim[0]],"#8290a8",7)+seq(8,i=>path([c,rim[(i*5+k)%40]],INK,2)).join("")+ball(c,9,SUN)+[L,R].map(q=>ball(q,14,"#f3d2b3")).join("");
      if(o.force>2){ const n=[.707,.707,0]; s+=arrow(add(R,n,14),add(R,n,14+o.force),BAD,8)+arrow(add(L,n,-14),add(L,n,-14-o.force),BAD,8); }
    } else if(o.kind==="globe"){
      const n=axisOf(o.tilt,o.azi), c=[0,0,o.lift??110];
      if(o.cone){ const rr=o.R*1.75*Math.sin(o.tilt*D), zz=c[2]+o.R*1.75*Math.cos(o.tilt*D), q=ring([0,0,zz],[0,0,1],rr); if(rr>6) s+=path([...q,q[0]],SUN,3,'stroke-dasharray="6 7"'); s+=path([c,[0,0,c[2]+o.R*2.05]],"var(--ink3,#8a99ad)",2.5,'stroke-dasharray="4 7"'); }
      s+=globeArt(c,o.R,n,o.ang||0,{bulge:o.bulge});
      if(o.pull){ const [u]=basis(n), up=unit(add([0,0,1],n,-n[2])), e=Math.hypot(up[0],up[1],up[2])>.5?unit([n[0],n[1],0]):[.707,-.707,0], near=add(c,unit(add(e,n,-e.reduce((x,y,i)=>x+y*n[i],0))),o.R*1.12), far=add(c,add(near,c,-1),-1); s+=arrow(add(near,e,12),add(near,e,12+o.pull*1.3),BAD,8)+arrow(add(far,e,-12),add(far,e,-12-o.pull*.55),BAD,6); }
    } else if(o.kind==="orbit"){
      // 태양 둘레의 지구. ang 지구 위치(도), turnAz 축 방위
      const R=200, q=ring([0,0,30],[0,0,1],R), at=[R*Math.cos(o.ang*D),R*Math.sin(o.ang*D),30], sun=()=>ball([0,0,30],38,"#ffd45e")+ball([0,0,30],48,"none",'stroke-dasharray="3 9"'), earth=()=>globeArt(at,34,axisOf(23.4,o.turnAz),0);
      s+=path([...q,q[0]],"var(--ink3,#8a99ad)",2.5,'stroke-dasharray="5 8"')+(at[0]+at[1]<0?earth()+sun():sun()+earth());
    } else if(o.kind==="sky"){
      // 별 지도. 가운데는 지구가 도는 길의 북극, 원은 자전축이 가리키는 길
      const R=150, at=(a,k=1)=>[R*k*Math.cos(a*D),R*k*Math.sin(a*D),8], q=seq(61,i=>at(i*6));
      s+=cyl(0,0,-8,R*1.3,8,MAT.navy)+path(q,"#8fa6cc",3,'stroke-dasharray="6 8"');
      s+=seq(46,i=>{ const r=rng(40+i); return ball([(r()-.5)*R*1.6,(r()-.5)*R*1.6,1],1.6+r()*1.4,"#dce7ff",'class="n"'); }).join("")+ball([0,0,2],4,"#8fa6cc",'class="n"');
      o.stars.forEach(([a,k,on])=>{ s+=ball(at(a,k),on?11:7,on?"#ffd45e":"#fff"); });
      const tip=at(o.ang); const [tx,ty]=P(...tip); s+=arrow([0,0,8],tip,BAD,5)+`<circle cx="${F(tx)}" cy="${F(ty)}" r="16" style="fill:none;stroke:${BAD};stroke-width:4"/>`;
    }
    return root(w,d,s);
  };
  SIZE.orbit1Spin=[220,220,100]; SIZE.orbit1Body=[190,190,190]; SIZE.orbit1Tilt=[200,200,160];
}

const [MOMINERT,ROLLRACE,ANGMOM,GYROTOP,PRECESS,EARTHPREC]=(()=>{
  const g=9.8, TAU=2*Math.PI, DEG=180/Math.PI;
  // 화면에서 (sx,sy) 자리의 바닥 점, 그 자리의 이름표와 부품
  const xy=(sx,sy=0)=>[(sx/C+2*sy)/2,(2*sy-sx/C)/2];
  const lab=(id,sx,sy,text,tone="mute")=>{ const [x,y]=xy(sx,sy); return {id,x,y,z:0,dy:0,text,tone}; };
  const put=(art,id,sx,sy,o={})=>part(art,id,...xy(sx,sy),{tone:"ghost",...o});
  const frame=(x0,x1,y0,y1)=>[[...xy(x0,y0),0],[...xy(x1,y0),0],[...xy(x0,y1),0],[...xy(x1,y1),0]];
  const f1=v=>(Math.round(v*10)/10).toFixed(1), f2=v=>v.toFixed(2);
  const spinAct=(S,dt,speed)=>{ S.a=(S.a-speed*dt*DEG)%360; };

  /* ═════ 1. 돌기 어려운 정도 ═════ */
  const inertia=(()=>{
    const Iw=r=>2*2*r*r;                       // 2kg 추 두 개
    const three=S=>[[S.m1,S.r1/10],[1,.4],[2,.2]], I3=S=>three(S).reduce((a,[m,r])=>a+m*r*r,0);
    const SH=[["막대",0,"ML²/12",2*1*1/12],["원판",1,"MR²/2",2*.25/2],["고리",2,"MR²",2*.25]];
    const rodI=s=>2/12+2*(s*.5)**2, DOOR=8, TQI=[.2,.5,1];
    const table1=(S,w)=>put("orbit1Spin",w||"tb",0,0,{kind:"table",ang:S.a,beads:[[S.r*135,20,2],[S.r*135,200,2]]});
    return {id:"moment-inertia",title:"돌기 어려운 정도",sub:"같은 무게라도 어디에 있느냐에 따라 돌리기가 달라져요.",legend:SIM,key:"관성 모멘트 돌림힘 토크 각가속도 moment of inertia",
      init:()=>({step:0,a:0,w:0,t:0,r:.8,m1:2,r1:6,sh:0,shift:0,F:10,arm:5,obj:1,hd:8}), enter:S=>{ S.a=20; S.w=S.t=0; },
      acts:{
        push:(S,dt)=>{ S.t+=dt; const al=4/Iw(S.r); S.w=al*Math.min(S.t,1); spinAct(S,dt,S.w); if(S.t>3){ S.t=0; return false; } },
        tq:(S,dt)=>{ S.t+=dt; const al=S.F*S.arm/10/TQI[S.obj]; S.w=al*Math.min(S.t,1); spinAct(S,dt,Math.min(S.w,14)); if(S.t>2.5){ S.t=0; return false; } },
        roll:(S,dt)=>{ spinAct(S,dt,1.6); }
      },
      goals:[["질량이 바깥이면 어려워요",0],["I = Σmr² 계산",1],["모양마다 다른 값",2],["축이 바뀌면 값도",3],["돌림힘과 각가속도",4],["손잡이 위치의 까닭",5]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["추의 거리",f1(S.r)+"m",0],["돌기 어려운 정도",f2(Iw(S.r))+" kg·m²",1]];
        if(s===1) return [["더한 값 I",f2(I3(S))+" kg·m²",1]];
        if(s===2) return [["질량",`2kg로 같아요`,0],["I",f2(SH[S.sh][3])+" kg·m²",1]];
        if(s===3) return [["가운데에서",S.shift*5+"cm",0],["I",f2(rodI(S.shift/10))+" kg·m²",1]];
        if(s===4) return [["돌림힘 τ",f1(S.F*S.arm/10)+" N·m",0],["각가속도 α",f1(S.F*S.arm/10/TQI[S.obj])+" rad/s²",1]];
        if(s===5) return [["경첩에서",S.hd*10+"cm",0],["필요한 힘",num(DOOR/(S.hd/10))+" N",1]];
        return [["밀기 어려움","질량 m",0],["돌리기 어려움","I",1]]; },
      steps:[
        {n:"옮기기",k:"직접 해보기",h:"추를 바깥으로 옮겨 봐요",
         b:`<p>아령을 몸 가까이 들면 몸을 돌리기 쉽고, 팔을 뻗으면 어려워요. 무게는 같은데 <b>어디에 있느냐</b>가 달라요.</p>`,
         c:S=>ctl(range("추가 축에서 떨어진 거리","r",S.r,.2,1,.1,f1(S.r)+"m","안쪽","바깥")+playBtn("push","같은 힘으로 1초 밀기",16))+`<p>돌기 어려운 정도가 가장 안쪽의 <b>약 ${Math.round(Iw(S.r)/Iw(.2))}배</b>예요. ${S.r>.5?"같은 힘으로 밀어도 천천히 돌아요.":S.r>.2?"안쪽으로 올수록 잘 돌아요.":"가장 잘 돌아요."}</p>`,
         r:`이 값을 <b>관성 모멘트</b>라고 하고 I로 써요. 여기서는 2kg 추 두 개만 따졌어요.`,
         scene:S=>({B:[table1(S)],L:[lab("t",0,-135,`2kg 추 두 개 · ${f1(S.r)}m`,"sun")],V:frame(-210,210,-160,130)})},
        {n:"더하기",k:"직접 해보기",h:"추마다 m × r²을 더해요",
         b:`<p>점처럼 작은 추라면 <b>질량 × 거리 × 거리</b>를 구해 모두 더해요. 식으로는 <b>I = Σmr²</b>예요.</p>`,
         c:S=>{ const a=three(S); return ctl(range("노란 추의 질량","m1",S.m1,1,4,1,S.m1+"kg","1kg","4kg")+range("노란 추의 거리","r1",S.r1,2,10,2,f1(S.r1/10)+"m","안쪽","바깥"))+table(["추","m × r²","값"],a.map(([m,r],i)=>[["노랑","파랑","보라"][i],`${m} × ${f1(r)}²`,`<b>${f2(m*r*r)}</b>`])); },
         scene:S=>{ const a=three(S); return {B:[put("orbit1Spin","tb",0,0,{kind:"table",ang:0,beads:a.map(([m,r],i)=>[r*135,[30,150,270][i],m])})],L:[lab("t",0,-140,`I = ${f2(I3(S))} kg·m²`,"sun")],V:frame(-210,210,-165,130)}; }},
        {n:"모양",k:"직접 해보기",h:"막대, 원판, 고리를 비교해요",
         b:`<p>셋 다 <b>2kg</b>이고 가장 먼 곳이 축에서 <b>50cm</b>예요. 가운데를 축으로 돌릴 때 어느 것이 가장 어려울까요?</p>`,
         c:S=>ctl(picks("모양","sh",SH.map(s=>s[0]),S.sh))+`<p>${SH[S.sh][0]}의 I는 <b>${SH[S.sh][2]} = ${f2(SH[S.sh][3])}</b>. ${["질량이 축 가까이부터 고르게 퍼져서 셋 중 가장 작아요.","속이 차 있어서 가운데 값이에요.","질량이 모두 가장자리에 있어서 가장 커요."][S.sh]}</p>`,
         r:`자전거 바퀴는 질량이 테두리 쪽에 많아서 고리에 가까워요.`,
         scene:S=>({B:SH.map((s,i)=>put("orbit1Spin","sh"+i,(i-1)*235,0,{kind:"shape",shape:s[1],ang:-20,rad:72,m:i===S.sh?"sun":"steel"})),L:SH.map((s,i)=>lab("l"+i,(i-1)*235,105,`${s[0]} ${f2(s[3])}`,i===S.sh?"sun":"mute"))})},
        {n:"축 위치",k:"직접 해보기",h:"같은 막대, 다른 축",
         b:`<p>길이 1m, 2kg 막대예요. 축을 <b>가운데에서 끝으로</b> 옮기면 먼 쪽 질량이 늘어나요.</p>`,
         c:S=>ctl(range("축의 위치","shift",S.shift,0,10,1,S.shift===0?"가운데":S.shift===10?"끝":`가운데에서 ${S.shift*5}cm`,"가운데","끝")+playBtn("roll","돌려 보기",16))+`<p>I는 <b>${f2(rodI(S.shift/10))}</b>. 가운데일 때의 <b>${f1(rodI(S.shift/10)/rodI(0))}배</b>예요.</p>`,
         r:`끝에서는 ML²/3, 가운데에서는 ML²/12예요. 딱 네 배 차이예요. 그래서 방망이도 잡는 곳에 따라 느낌이 달라요.`,
         scene:S=>({B:[put("orbit1Spin","rod",0,0,{kind:"shape",shape:0,shift:S.shift/10,ang:S.a-20,rad:95})],L:[lab("t",0,-150,"파란 막대, 흰 점이 축","sun")],V:frame(-250,250,-175,130)})},
        {n:"돌림힘",k:"직접 해보기",h:"돌림힘이 크면 빨리 빨라져요",legend:"힘은 축과 직각으로 주고 마찰은 뺀 계산이에요.",
         b:`<p><b>돌림힘</b> τ(토크)는 <b>힘 × 축에서의 거리</b>예요. <b>τ = Iα</b>로 빨라지는 정도 α가 정해져요.</p>`,
         c:S=>ctl(range("힘","F",S.F,2,20,2,S.F+"N","약하게","세게")+range("축에서 거리","arm",S.arm,1,8,1,f1(S.arm/10)+"m","가까이","멀리")+picks("돌릴 것 (I)","obj",TQI.map(String),S.obj)+playBtn("tq","돌려 보기",16))+`<p>α = ${f1(S.F*S.arm/10)} ÷ ${TQI[S.obj]} = <b>${f1(S.F*S.arm/10/TQI[S.obj])}</b></p>`,
         scene:S=>({B:[put("orbit1Spin","tq",0,0,{kind:"table",ang:S.a,beads:[[S.arm*15,30,(S.F/10)]].concat([[[45,75,115][S.obj],210,[1,2,3][S.obj]]])})],L:[lab("t",0,-140,"노랑: 힘 주는 곳 · 파랑: 돌릴 무게","sun")],V:frame(-210,210,-165,130)})},
        {n:"문 손잡이",k:"직접 해보기",h:"손잡이는 왜 끝에 있을까요?",legend:EX,
         b:`<p>이 문을 열려면 돌림힘이 <b>8 N·m</b> 필요하다고 해요. 미는 곳을 옮기며 필요한 힘을 봐요.</p>`,
         c:S=>ctl(range("경첩에서 미는 곳까지","hd",S.hd,1,8,1,S.hd*10+"cm","경첩 쪽","바깥쪽"))+`<p>8 ÷ ${f1(S.hd/10)} = <b>${num(DOOR/(S.hd/10))}N</b>의 힘이 필요해요. ${S.hd<4?"경첩 가까이를 밀면 아주 힘들어요.":"멀리서 밀수록 살살 밀어도 열려요."}</p>`,
         r:`그래서 손잡이는 경첩 반대쪽에 달아요. 긴 스패너가 편한 것도 같은 까닭이에요.`,
         scene:S=>({B:[put("orbit1Spin","door",0,60,{kind:"door",push:S.hd/8*.93,force:DOOR/(S.hd/10)*1.4,swing:0})],L:[lab("h",-135,115,"경첩"),lab("t",0,-160,`${num(DOOR/(S.hd/10))}N으로 밀어요`,"sun")],V:frame(-190,210,-180,150)})},
        {n:"짝 맞추기",k:"개념",h:"밀기와 돌리기는 닮았어요",
         b:`<p>‘힘과 운동’ 앱의 돌리는 힘과 원운동이 여기서는 <b>돌아가는 빠르기</b> 이야기로 이어져요.</p>${table(["곧게 밀기","돌리기"],[["힘 F","돌림힘 τ"],["질량 m","관성 모멘트 I"],["가속도 a","각가속도 α"],["<b>F = ma</b>","<b>τ = Iα</b>"]])}`,
         r:`다른 점이 하나 있어요. 질량은 그대로지만 I는 모양을 바꾸면 달라져요. 다음다음 레슨에서 써먹어요.`,
         scene:()=>({B:[put("orbit1Spin","rod",-170,0,{kind:"shape",shape:2,ang:0,rad:90}),part("pack","box",...xy(180,20),{w:100,d:90,h:80,m:"card"})],L:[lab("a",-170,110,"돌리기: I","sun"),lab("b",180,110,"곧게 밀기: m")]})}
      ]};
  })();

  /* ═════ 2. 굴러 내려오기 경주 ═════ */
  const race=(()=>{
    const K=[2/5,1/2,1,0], NM=["속이 찬 공","속이 찬 원통","속 빈 고리"], MM=["acc","sun","violet"], LEN=2, SIN=Math.sin(15/DEG);
    const T=k=>Math.sqrt(2*LEN*(1+k)/(g*SIN)), at=(t,k)=>Math.min(1,(t/T(k))**2), V=(h,k)=>Math.sqrt(2*g*h/(1+k));
    const lanes=(t,a)=>a.map(([kind,lane,m,r])=>({kind,lane,m,r,f:at(t,K[kind])}));
    const ramp=(list,o={})=>put("orbit1Spin","ramp",0,0,{kind:"ramp",lanes:list,...o});
    const view=()=>frame(-260,290,-285,170);
    const run=max=>(S,dt)=>{ S.t=Math.min(S.t+dt*.8,max); if(S.t>=max) return false; };
    const go=(name,S,max)=>playBtn(name,S.t>=max?"다시 출발":"출발",16);
    const restart=(name,max)=>(S,dt)=>{ if(S.t>=max) S.t=0; return run(max)(S,dt); };
    const KS=[0,2/5,1/2,2/3,1], KN=["0 (미끄럼)","0.4","0.5","0.67","1"];
    return {id:"roll-race",title:"굴러 내려오기 경주",sub:"비탈에서 공, 원통, 고리를 함께 놓으면 누가 먼저 올까요?",legend:"길이 2m, 기울기 15°인 비탈로 계산했고 공기 저항은 뺐어요.",key:"구르기 에너지 회전 운동 에너지 비탈 rolling",
      init:()=>({step:0,t:0,f:4,sh:0,guess:-1,hh:10,mass:3,rad:2,k:4,wr:3,dist:6}), enter:S=>{ S.t=0; S.guess=-1; },
      changed:(S,k)=>{ if(["guess","mass","rad","k"].includes(k)) S.t=0; },
      acts:{ one:restart("one",T(.4)), three:restart("three",T(1)), two:restart("two",T(.4)), kk:restart("kk",T(1)) },
      goals:[["미끄러지지 않고 구르기",0],["에너지가 둘로 나뉘어요",1],["순서 맞히기",2],["바닥 속도 계산",3],["무게·크기와 무관",4],["고리가 늦는 까닭",5],["바퀴 수 계산",7]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["지난 시간",f2(S.t)+"초",0],["내려온 거리",f1(at(S.t,.4)*LEN)+"m",1]];
        if(s===1) return [["남은 위치에너지",100-S.f*10+"%",0],["이동 + 회전",S.f*10+"%",1]];
        if(s===2) return [["시간",f2(S.t)+"초",0],["1등",S.t>=T(.4)?"공":"?",1]];
        if(s===3) return [["높이",f1(S.hh/10)+"m",0],["공의 바닥 속도",f2(V(S.hh/10,.4))+" m/s",1]];
        if(s===4) return [["파란 공",`1kg · 지름 10cm`,0],["노란 공",`${S.mass}kg · 지름 ${S.rad*5}cm`,1]];
        if(s===5) return [["모양 값 k",KN[S.k].split(" ")[0],0],["도착 시간",f2(T(KS[S.k]))+"초",1]];
        if(s===6) return [["회전 몫, 공","약 29%",0],["회전 몫, 고리","50%",1]];
        return [["간 거리",S.dist+"m",0],["바퀴 수",f1(S.dist/(TAU*S.wr/10))+"바퀴",1]]; },
      steps:[
        {n:"구르기",k:"직접 해보기",h:"비탈에서 공을 놓아 봐요",
         b:`<p>공이 미끄러지지 않으면 <b>바닥에 닿은 점은 그 순간 멈춰</b> 있어요. 그래서 내려간 만큼 꼭 맞춰 돌아요.</p>`,
         c:S=>ctl(go("one",S,T(.4)))+`<p>${S.t>=T(.4)?`2m를 <b>${f2(T(.4))}초</b>에 내려왔어요.`:"출발을 누르고 공의 흰 점이 도는 것을 봐요."}</p>`,
         r:`이렇게 구를 때는 속도 v, 반지름 R, 도는 빠르기 ω 사이에 v = ωR이 성립해요.`,
         scene:S=>({B:[ramp(lanes(S.t,[[0,0,"acc"]]),{wide:80})],L:[lab("s",-175,-250,"출발"),lab("e",150,150,"도착","sun")],V:view()})},
        {n:"에너지",k:"직접 해보기",h:"높이가 이동과 회전으로 바뀌어요",
         b:`<p>높은 곳의 공은 <b>위치에너지</b>를 가져요. 내려오면서 <b>앞으로 가는 에너지</b>와 <b>도는 에너지</b> 둘로 나뉘어요.</p>`,
         c:S=>ctl(range("내려온 정도","f",S.f,0,10,1,S.f*10+"%","꼭대기","바닥")+picks("무엇을 굴릴까요?","sh",["공","원통","고리"],S.sh))+`<p>${S.f?`바뀐 에너지 가운데 <b>${Math.round(K[S.sh]/(1+K[S.sh])*100)}%</b>가 회전으로 가요.`:"아직은 모두 위치에너지예요."}</p>`,
         r:`미끄러지지 않으면 닿은 점의 마찰력은 에너지를 빼앗지 않아요. 그래서 셋의 합이 그대로예요.`,
         scene:S=>{ const f=S.f/10, k=K[S.sh], v=[1-f,f/(1+k),f*k/(1+k)], nm=["위치","이동","회전"], B=v.map((q,i)=>part("bar","e"+i,...xy(300+i*110,70),{w:52,d:46,h:Math.max(3,q*220),m:["steel","acc","sun"][i]}));
           return {B:[ramp([{kind:S.sh,lane:0,m:MM[S.sh],f}],{wide:70}),...B],L:v.map((q,i)=>lab("l"+i,300+i*110,i%2?205:120,`${nm[i]} ${Math.round(q*100)}%`,i===2?"sun":"mute")),V:frame(-250,590,-270,225)}; }},
        {n:"예측",k:"직접 해보기",h:"누가 1등일지 먼저 골라요",
         b:`<p><b>속이 찬 공, 속이 찬 원통, 속 빈 고리</b>를 같은 선에서 함께 놓아요. 어느 것이 먼저 올까요?</p>`,
         c:S=>ctl(picks("내 예측","guess",["공","원통","고리"],S.guess)+GAP+go("three",S,T(1)))+`<p>${S.t>=T(1)?`공 ${f2(T(.4))}초, 원통 ${f2(T(.5))}초, 고리 ${f2(T(1))}초예요. ${S.guess===0?"<b>맞혔어요!</b>":S.guess>0?"<b>공</b>이 1등이었어요.":""}`:S.guess<0?"고른 다음 출발해 보세요.":`${["공","원통","고리"][S.guess]}에 걸었어요. 출발!`}</p>`,
         r:`파랑이 공, 노랑이 원통, 보라가 고리예요. 질량과 반지름은 셋이 같다고 했어요.`,
         scene:S=>({B:[ramp(lanes(S.t,[[0,-85,"acc"],[1,0,"sun"],[2,85,"violet"]]))],L:[lab("a",125,-60,"파랑 공"),lab("b",-30,-285,"노랑 원통","sun"),lab("c",-175,-5,"보라 고리")],V:view()})},
        {n:"속도",k:"직접 해보기",h:"바닥에서 속도를 계산해요",
         b:`<p>k = I/(mR²)라고 하면 바닥 속도는 <b>v = √(2gh / (1+k))</b>예요. 공은 k=0.4, 원통 0.5, 고리 1이에요.</p>`,
         c:S=>{ const h=S.hh/10; return ctl(range("비탈 높이 h","hh",S.hh,1,30,1,f1(h)+"m","낮게","높게"))+table(["모양","k","바닥 속도"],[0,1,2].map(i=>[["공","원통","고리"][i],K[i],`<b>${f2(V(h,K[i]))}</b> m/s`])); },
         r:`높이를 네 배로 하면 속도는 두 배예요. 식에 m과 R이 남지 않는 것도 눈여겨보세요.`,
         scene:S=>{ const h=S.hh/10, B=[0,1,2].map(i=>part("bar","v"+i,...xy((i-1)*170,90),{w:74,d:64,h:V(h,K[i])*14,m:MM[i]})); return {B,L:B.map((_,i)=>lab("l"+i,(i-1)*170,145,`${["공","원통","고리"][i]} ${f2(V(h,K[i]))}`,i?"mute":"sun")),V:frame(-240,240,-260,170)}; }},
        {n:"크기 바꿈",k:"직접 해보기",h:"무겁고 큰 공은 더 빠를까요?",
         b:`<p>파란 공은 그대로 두고 <b>노란 공</b>의 무게와 크기를 바꿔요. 둘 다 속이 찬 공이에요.</p>`,
         c:S=>ctl(range("노란 공의 무게","mass",S.mass,1,10,1,S.mass+"kg","1kg","10kg")+range("노란 공의 크기","rad",S.rad,1,4,1,`지름 ${S.rad*5}cm`,"작게","크게")+go("two",S,T(.4)))+`<p>${S.t>=T(.4)?"<b>나란히 도착!</b> 당김과 버팀이 같은 비율로 커져요.":"누가 먼저 올지 생각하고 출발해요."}</p>`,
         scene:S=>({B:[ramp([{kind:0,lane:-70,m:"acc",r:20,f:at(S.t,.4)},{kind:0,lane:70,m:"sun",r:[14,20,28,36][S.rad-1],f:at(S.t,.4)}])],L:[lab("a",120,-70,"파랑 1kg"),lab("b",-150,-5,`노랑 ${S.mass}kg`,"sun")],V:view()})},
        {n:"늦는 까닭",k:"직접 해보기",h:"돌리는 데 더 많이 써요",
         b:`<p>고리는 질량이 모두 바깥이라 돌리기 어려워요. 같은 높이의 에너지에서 <b>회전 몫이 크면 앞으로 갈 몫이 작아요</b>.</p>`,
         c:S=>ctl(picks("모양 값 k","k",KN,S.k)+GAP+go("kk",S,T(1)))+`<p>회전 몫 <b>${Math.round(KS[S.k]/(1+KS[S.k])*100)}%</b>, 도착까지 <b>${f2(T(KS[S.k]))}초</b>. ${["마찰 없이 미끄러지는 상자예요.","속이 찬 공이에요.","속이 찬 원통이에요.","얇은 속 빈 공이에요.","얇은 고리예요."][S.k]}</p>`,
         r:`순서를 정하는 것은 질량이 퍼진 모양 k예요. 왼쪽 파란 공은 비교용이에요.`,
         scene:S=>{ const k=KS[S.k]; return {B:[ramp([{kind:0,lane:70,m:"acc",f:at(S.t,.4)},{kind:[3,0,1,0,2][S.k],lane:-70,m:"violet",f:at(S.t,k)}])],L:[lab("a",-150,-5,"비교용 공"),lab("b",110,-80,["상자","공","원통","속 빈 공","고리"][S.k],"sun")],V:view()}; }},
        {n:"정리",k:"개념",h:"경주 결과를 한눈에 봐요",
         b:`<p>미끄러지지 않고 구를 때, <b>k가 작은 모양이 먼저</b> 와요.</p>${table(["모양","k","회전 몫"],[["속이 찬 공","0.4","약 29%"],["속이 찬 원통","0.5","약 33%"],["속 빈 고리","1","50%"]])}`,
         r:`반쯤 먹은 캔처럼 속이 따로 출렁이는 것은 이 표대로 움직이지 않아요.`,
         scene:()=>({B:[0,1,2].map(i=>put("orbit1Spin","c"+i,(i-1)*235,0,{kind:"shape",shape:[1,1,2][i],ang:-30,rad:68,m:MM[i]})),L:["공처럼 0.4","원통 0.5","고리 1"].map((t,i)=>lab("l"+i,(i-1)*235,105,t,i?"mute":"sun"))})},
        {n:"바퀴 수",k:"직접 해보기",h:"한 바퀴에 둘레만큼 가요",
         b:`<p>미끄러지지 않는 바퀴는 한 번 돌 때 <b>둘레 2πR</b>만큼 가요. 바퀴 수 = 거리 ÷ 둘레예요.</p>`,
         c:S=>ctl(range("바퀴 반지름","wr",S.wr,2,5,1,S.wr*10+"cm","작게","크게")+range("간 거리","dist",S.dist,0,10,1,S.dist+"m","0m","10m"))+`<p>${S.dist} ÷ (2 × 3.14 × ${f1(S.wr/10)}) = <b>${f1(S.dist/(TAU*S.wr/10))}바퀴</b></p>`,
         r:`자전거 속도계는 이 방법으로 거리를 재요. 그래서 바퀴 크기를 먼저 넣어 줘야 해요.`,
         scene:S=>({B:[put("orbit1Spin","road",0,30,{kind:"road",rad:S.wr*11,gone:S.dist*44})],L:[lab("a",-190,-45,"출발"),lab("b",0,-190,`${S.dist}m = ${f1(S.dist/(TAU*S.wr/10))}바퀴`,"sun")],V:frame(-260,260,-210,170)})}
      ]};
  })();

  /* ═════ 3. 각운동량 ═════ */
  const angmom=(()=>{
    const Is=r=>1.2+6*r*r, L0=Is(.8)*3;           // 몸 1.2 + 손끝 3kg 둘
    const om=r=>L0/Is(r), rev=w=>w/TAU;
    const loss=[["마찰이 거의 없음",0],["발끝으로 긁음",-1],["누가 밀어 줌",1]], Lt=(c,t)=>c===0?10:c<0?Math.max(0,10-t):10+t*.8;
    const Id=k=>14-10*k/10, LD=40, turns=k=>LD/Id(k)*1.2/TAU;
    const CAT=[["뒤집힌 채 떨어지기 시작해요.",180,180,30,30],["앞다리는 접고 뒷다리는 펴요. 앞은 많이, 뒤는 조금 반대로 돌아요.",20,205,12,40],["이번엔 앞다리를 펴고 뒷다리를 접어 뒤를 돌려요.",-12,15,40,12],["발부터 내려앉아요.",0,0,30,30]];
    const skater=(S,arm)=>put("orbit1Body","sk",0,40,{kind:"skater",arm,ang:S.a});
    return {id:"angular-momentum",title:"각운동량은 지켜져요",sub:"바깥에서 돌리는 힘이 없으면 도는 양은 그대로예요.",legend:SIM,key:"각운동량 보존 스케이터 L=Iω",
      init:()=>({step:0,a:0,I:2,w:3,arm:8,arm3:80,how:0,t:5,tip:0,cat:0,tuck:0,spin:0}), enter:S=>{ S.a=20; S.spin=0; },
      acts:{ a1:(S,dt)=>spinAct(S,dt,S.w), sk:(S,dt)=>spinAct(S,dt,om(S.arm/10)), ch:(S,dt)=>spinAct(S,dt,1.5*(1-Math.cos(S.tip*Math.PI/2))), dive:(S,dt)=>{ S.spin=(S.spin+LD/Id(S.tuck)*DEG*dt*.6)%360; } },
      goals:[["L = Iω",0],["팔을 모으면 빨라져요",1],["두 배 빠르게",2],["언제 지켜지나",3],["바퀴 뒤집기",4],["몸 모양으로 돌기",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["I",S.I+" kg·m²",0],["ω",S.w+" rad/s",0],["L = Iω",S.I*S.w+" kg·m²/s",1]];
        if(s===1) return [["I",f1(Is(S.arm/10)),0],["1초에",f2(rev(om(S.arm/10)))+"바퀴",1],["L",f1(L0),0]];
        if(s===2) return [["목표","처음의 2배",0],["지금",f2(om(S.arm3/100)/3)+"배",1]];
        if(s===3) return [["처음 L","10",0],["지금 L",f1(Lt(loss[S.how][1],S.t)),1]];
        if(s===4){ const c=[1,0,-1][S.tip]; return [["바퀴의 위쪽 몫",c*3+"",0],["사람의 몫",3-c*3+"",0],["합","3",1]]; }
        if(s===5) return [["전체 각운동량","거의 0",1]];
        return [["I",f1(Id(S.tuck))+" kg·m²",0],["1.2초에",f1(turns(S.tuck))+"바퀴",1]]; },
      steps:[
        {n:"도는 양",k:"직접 해보기",h:"도는 기세를 숫자로 나타내요",
         b:`<p>돌기 어려운 정도 I와 도는 빠르기 ω를 곱한 값이 <b>각운동량 L = Iω</b>예요. ‘도는 기세’라고 보면 돼요.</p>`,
         c:S=>ctl(range("관성 모멘트 I","I",S.I,1,5,1,S.I+" kg·m²","작게","크게")+range("각속도 ω","w",S.w,1,8,1,S.w+" rad/s","느리게","빠르게")+playBtn("a1","돌려 보기",16))+`<p>${S.I} × ${S.w} = <b>${S.I*S.w}</b>. 기둥 높이가 L이에요. ω는 6.28이면 1초에 한 바퀴예요.</p>`,
         scene:S=>({B:[put("orbit1Spin","disc",-70,30,{kind:"shape",shape:1,ang:S.a,rad:45+S.I*14}),part("bar","L",...xy(230,70),{w:46,d:40,h:S.I*S.w*6,m:"sun"})],L:[lab("a",-70,150,`원판 I = ${S.I}`),lab("b",230,125,`L = ${S.I*S.w}`,"sun")],V:frame(-210,290,-200,170)})},
        {n:"팔 모으기",k:"직접 해보기",h:"팔을 모으면 빨라져요",
         b:`<p>얼음 위 스케이터는 바깥에서 돌리는 힘이 거의 없어요. <b>L이 그대로</b>라서 I가 작아지면 ω가 커져요.</p>`,
         c:S=>ctl(range("팔 길이(축에서 손까지)","arm",S.arm,1,8,1,f1(S.arm/10)+"m","모음","뻗음")+playBtn("sk","돌려 보기",16))+`<p>ω = ${f1(L0)} ÷ ${f1(Is(S.arm/10))} = <b>${f1(om(S.arm/10))} rad/s</b>. 다 뻗었을 때의 ${f1(om(S.arm/10)/om(.8))}배예요.</p>`,
         r:`몸의 I를 1.2, 양손에 3kg씩 있다고 어림한 값이에요. 빨라지는 에너지는 팔을 당기는 근육이 내요.`,
         scene:S=>({B:[skater(S,S.arm/10)],L:[lab("t",0,-175,`1초에 ${f2(rev(om(S.arm/10)))}바퀴`,"sun")],V:frame(-220,220,-200,160)})},
        {n:"두 배 도전",k:"직접 해보기",h:"딱 두 배 빠르게 만들어요",
         b:`<p>팔을 <b>0.8m</b>로 뻗고 돌던 스케이터예요. 빠르기를 <b>두 배</b>로 만들 팔 길이를 찾아요.</p>`,
         c:S=>{ const k=om(S.arm3/100)/3; return ctl(range("팔 길이","arm3",S.arm3,10,80,1,S.arm3+"cm","모음","뻗음"))+`<p>I = <b>${f2(Is(S.arm3/100))}</b>, 처음 I는 ${f2(Is(.8))}. ${Math.abs(k-2)<.05?"<b>성공!</b> I를 절반으로 줄였어요.":k<2?"아직 모자라요. I를 처음의 절반까지 줄여 봐요.":"두 배를 넘었어요. 조금 뻗어 봐요."}</p>`; },
         r:`L이 같으니 ω를 두 배로 하려면 I를 절반으로 하면 돼요. 팔 길이를 절반으로 하는 것과는 달라요.`,
         scene:S=>({B:[skater(S,S.arm3/100)],L:[lab("t",0,-175,`처음의 ${f2(om(S.arm3/100)/3)}배`,Math.abs(om(S.arm3/100)/3-2)<.05?"ok":"sun")],V:frame(-220,220,-200,160)})},
        {n:"지키는 조건",k:"직접 해보기",h:"바깥 돌림힘이 없을 때만이에요",legend:EX,
         b:`<p>L이 지켜지는 조건은 <b>바깥에서 오는 돌림힘이 없을 때</b>예요. 상황을 바꿔 L의 변화를 봐요.</p>`,
         c:S=>ctl(picks("상황","how",loss.map(l=>l[0]),S.how)+GAP+range("시간","t",S.t,0,10,1,S.t+"초","처음","10초"))+`<p>${["L이 거의 그대로예요. 혼자서 팔을 움직여도 L은 안 변해요.","바닥이 반대로 돌리는 힘을 줘서 L이 줄어요.","밖에서 도는 쪽으로 밀어 L이 늘어요."][S.how]}</p>`,
         r:`돌림힘은 L이 1초에 변하는 양이에요. 0이면 L은 변하지 않아요.`,
         scene:S=>{ const c=loss[S.how][1], v=seq(11,i=>Lt(c,i)), B=chart(v,{sp:34,w:27,d:44,unit:9,id:"lt",lag:10,tone:i=>i===S.t?"sun":i>S.t?"steel":"acc"}); return {B,L:[above(B[S.t],`${S.t}초 · L = ${f1(v[S.t])}`,{tone:"sun"})],V:[[0,0,200]]}; }},
        {n:"바퀴 뒤집기",k:"직접 해보기",h:"의자에서 바퀴를 뒤집어요",
         b:`<p>도는 바퀴(위 방향 L = 3)를 들고 멈춘 의자에 앉았어요. 바퀴 축을 <b>뒤집으면</b> 무슨 일이 생길까요?</p>`,
         c:S=>ctl(picks("바퀴 축","tip",["위로","옆으로","아래로"],S.tip)+GAP+playBtn("ch","돌아가는 것 보기",16))+`<p>${["사람은 멈춰 있어요.","바퀴의 위쪽 몫이 0이 되어, 사람이 3을 가지고 돌아요.","바퀴가 −3이라 사람은 <b>+6</b>. 합은 여전히 3이에요."][S.tip]}</p>`,
         r:`의자는 세로축으로만 자유롭게 돌아요. 그래서 위아래 방향의 L만 지켜져요.`,
         scene:S=>({B:[put("orbit1Body","chair",0,60,{kind:"chair",tip:S.tip*90,ang:S.a,me:[0,45,90][S.tip]})],L:[lab("w",185,-55,"노랑: 바퀴의 L","sun"),...(S.tip?[lab("m",-170,-140,"파랑: 사람의 L")]:[])],V:frame(-250,280,-230,160)})},
        {n:"고양이",k:"개념",h:"고양이는 몸을 둘로 비틀어요",legend:"움직임을 네 장면으로 단순하게 그렸어요.",
         b:`<p>떨어지는 고양이는 전체 L이 거의 0이어도 뒤집혀요. <b>앞몸과 뒷몸의 I를 바꿔 가며</b> 비틀기 때문이에요.</p>`,
         c:S=>ctl(range("장면","cat",S.cat,0,3,1,`${S.cat+1} / 4`,"시작","착지"))+`<p>${CAT[S.cat][0]}</p>`,
         r:`다리를 접은 쪽은 I가 작아 많이 돌고, 편 쪽은 적게 돌아요. 실제 고양이는 허리도 크게 굽혀요.`,
         scene:S=>{ const [,front,rear,legF,legR]=CAT[S.cat]; return {B:[put("orbit1Body","cat",0,70,{kind:"cat",front,rear,legF,legR,high:[190,150,105,48][S.cat]})],L:[lab("f",130,-160,"앞몸","sun"),lab("r",-150,-160,"뒷몸")],V:frame(-210,210,-190,170)}; }},
        {n:"다이빙",k:"직접 해보기",h:"몸을 접으면 더 많이 돌아요",
         b:`<p>공중의 다이빙 선수는 뛸 때 얻은 L을 물에 닿을 때까지 가져가요. <b>몸을 접어</b> 보세요.</p>`,
         c:S=>ctl(range("몸을 접은 정도","tuck",S.tuck,0,10,1,S.tuck*10+"%","쭉 폄","둥글게")+playBtn("dive","공중에서 돌리기",16))+`<p>I가 <b>${f1(Id(S.tuck))}</b>이면 1.2초에 <b>${f1(turns(S.tuck))}바퀴</b>예요. 펴면 I가 커져서 회전이 느려지고, 그때 곧게 입수해요.</p>`,
         r:`I를 4~14, L을 40으로 어림했어요. 선수마다 달라요. 그림은 느리게 돌려요.`,
         scene:S=>({B:[put("orbit1Body","dv",0,60,{kind:"diver",tuck:S.tuck/10,spin:S.spin})],L:[lab("t",0,-185,`1.2초에 ${f1(turns(S.tuck))}바퀴`,"sun")],V:frame(-230,210,-210,170)})}
      ]};
  })();

  /* ═════ 4. 팽이는 왜 서 있을까 ═════ */
  const gyro=(()=>{
    const tiltOf=n=>n<=0?78:n<8?78-n*5:n<14?38-(n-8)*5:4;
    const DIR=[180,0,270,90], dirName=["왼쪽 아래","오른쪽 위","오른쪽 아래","왼쪽 위"];
    const PUSH=[["화면 오른쪽에서",150],["화면 왼쪽에서",-30]];
    const Iw=.1, tau=S=>Iw*TAU*S.n5*S.om/10;
    const top1=(id,o)=>put("orbit1Tilt",id,0,60,{kind:"top",...o});
    const BIKE=[["핸들을 돌려 바퀴를 몸 밑으로","넘어지는 쪽으로 핸들을 꺾으면 바퀴가 몸 아래로 들어가 다시 서요. <b>가장 큰 까닭</b>이에요."],["바퀴의 회전 효과","도는 앞바퀴가 기울면 핸들이 그쪽으로 조금 돌아가요. <b>돕지만 일부</b>예요."],["가만히 서 있기","멈춰 있으면 둘 다 거의 못 써요. 그래서 발을 디뎌야 해요."]];
    const SENS=[["우주선","빨리 도는 바퀴나 빛을 이용한 자이로로 <b>얼마나 돌았는지</b> 재요. 주변에 땅이 없어도 방향을 알 수 있어요."],["스마트폰","바퀴 대신 <b>아주 작게 떨리는 조각</b>이 있어요. 폰이 돌면 떨림이 옆으로 밀려 그걸 재요."]];
    return {id:"gyro-top",title:"팽이는 왜 서 있을까",sub:"빨리 도는 물건은 축의 방향을 잘 안 바꿔요.",legend:EX,key:"자이로스코프 오른손 법칙 각운동량 벡터",
      init:()=>({step:0,a:0,n:20,yaw:0,on:1,dirn:0,guess:-1,bike:0,n5:5,om:10,sens:0,push:0,sense:0}), enter:S=>{ S.a=0; S.guess=-1; },
      changed:(S,k)=>{ if(k==="dirn") S.guess=-1; },
      acts:{ sp:(S,dt)=>spinAct(S,dt,Math.min(S.n,9)), dr:(S,dt)=>{ S.a=(S.a+(S.dirn?1:-1)*150*dt)%360; } },
      goals:[["빠르면 서요",0],["축 방향 지키기",1],["오른손 규칙",2],["자전거의 까닭",3],["버티는 힘",4],["방향 재기",5],["90도 옆으로",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["회전","1초에 "+S.n+"바퀴",0],["상태",S.n<8?"넘어져요":S.n<14?"비틀거려요":"서 있어요",1]];
        if(s===1) return [["받침 돌린 각",S.yaw+"°",0],["축이 돌아간 각",(S.on?0:S.yaw)+"°",1]];
        if(s===2) return [["도는 방향",S.dirn?"시계":"반시계",0],["L 화살표",S.guess<0?"?":S.dirn?"아래":"위",1]];
        if(s===3) return [["자전거가 서는 까닭","여럿이에요",1]];
        if(s===4) return [["L",f1(Iw*TAU*S.n5)+" kg·m²/s",0],["버티는 돌림힘",f1(tau(S))+" N·m",1]];
        if(s===5) return [["재는 것","도는 빠르기",1]];
        return [["민 방향",PUSH[S.push][0].replace("에서",""),0],["움직인 방향","90° 옆",1]]; },
      steps:[
        {n:"느림과 빠름",k:"직접 해보기",h:"느리면 넘어지고 빠르면 서요",
         b:`<p>멈춘 팽이는 바로 쓰러져요. 빨리 돌수록 <b>각운동량</b>이 커서, 중력이 방향을 조금밖에 못 바꿔요.</p>`,
         c:S=>ctl(range("회전 빠르기","n",S.n,0,30,1,`1초에 ${S.n}바퀴`,"멈춤","빠르게")+playBtn("sp","돌려 보기",16))+`<p>${S.n<1?"돌지 않으니 그대로 쓰러졌어요.":S.n<8?"각운동량이 작아서 크게 기울며 넘어져요.":S.n<14?"서 있긴 한데 축이 비틀거려요.":"거의 곧게 서서 돌아요."}</p>`,
         r:`서는 데 필요한 빠르기는 팽이 모양마다 달라요. 여기 숫자는 예시예요.`,
         scene:S=>({B:[top1("top",{tilt:tiltOf(S.n),azi:-45,ang:S.a})],L:[lab("t",0,-135,S.n<8?"넘어져요":S.n<14?"비틀비틀":"꼿꼿해요",S.n<8?"bad":"sun")],V:frame(-190,190,-160,150)})},
        {n:"방향 지키기",k:"직접 해보기",h:"받침을 돌려도 축은 그대로",
         b:`<p>어느 쪽으로든 기울 수 있는 고리에 바퀴를 달았어요. 바닥의 받침을 돌리며 <b>빨간 축</b>을 봐요.</p>`,
         c:S=>ctl(picks("바퀴","on",["멈춤","빨리 돌기"],S.on)+GAP+range("받침 돌리기","yaw",S.yaw,0,90,5,S.yaw+"°","0°","90°"))+`<p>${S.on?"빨리 도는 바퀴의 축은 <b>같은 방향</b>을 가리켜요.":"멈춘 바퀴는 축받이의 작은 마찰에도 받침을 따라 돌아요."}</p>`,
         r:`이렇게 생긴 장치가 자이로스코프예요. 실제로는 마찰이 있어 오래 두면 축이 조금씩 틀어져요.`,
         scene:S=>({B:[put("orbit1Tilt","gm",0,70,{kind:"gimbal",yaw:S.yaw+10,azi:S.on?10:S.yaw+10,ang:S.on?S.yaw*7:0})],L:[lab("a",0,-165,S.on?"축은 제자리":"축이 따라 돌아요",S.on?"ok":"bad")],V:frame(-200,200,-190,170)})},
        {n:"오른손",k:"직접 해보기",h:"L은 어느 쪽을 가리킬까요?",
         b:`<p>오른손 네 손가락을 <b>도는 쪽</b>으로 감으면 엄지가 가리키는 쪽이 L의 방향이에요. 직접 정해 봐요.</p>`,
         c:S=>{ const up=S.dirn?1:0; return ctl(picks("위에서 볼 때 도는 방향","dirn",["반시계","시계"],S.dirn)+GAP+picks("L 화살표는?","guess",["위","아래"],S.guess)+playBtn("dr","돌려 보기",16))+`<p>${S.guess<0?"손을 감아 보고 골라요.":S.guess===up?"<b>맞아요.</b> 도는 방향을 바꾸면 화살표도 뒤집혀요.":"다시! 손가락을 도는 쪽으로 감아야 해요."}</p>`; },
         scene:S=>({B:[top1("top",{tilt:0,azi:0,ang:S.a,spinArrow:S.dirn?-1:1,vec:S.guess<0?0:S.dirn?-120:210,m:S.dirn?"violet":"acc"})],L:[lab("a",0,-195,S.guess<0?"위? 아래?":S.dirn?"L은 아래":"L은 위","sun")],V:frame(-190,190,-220,200)})},
        {n:"자전거",k:"직접 해보기",h:"달리는 자전거는 왜 안 넘어질까요?",legend:"까닭을 나눠 보는 개념 그림이에요.",
         b:`<p>바퀴가 돌아서라고만 하기 쉽지만 <b>그건 일부</b>예요. 까닭을 하나씩 골라 봐요.</p>`,
         c:S=>ctl(picks("까닭","bike",["핸들 조절","바퀴 회전","멈췄을 때"],S.bike))+`<p>${BIKE[S.bike][1]}</p>`,
         r:`회전 효과를 없앤 실험용 자전거도 스스로 설 수 있다는 연구가 있어요.`,
         scene:S=>({B:[put("orbit1Tilt","wh",-30,70,{kind:"wheel",lean:[14,-14,26][S.bike],ang:S.bike===2?0:40,force:S.bike===0?70:S.bike===1?26:0})],L:[lab("a",0,-190,BIKE[S.bike][0],S.bike===2?"bad":"sun")],V:frame(-250,250,-220,160)})},
        {n:"버티는 힘",k:"직접 해보기",h:"도는 바퀴를 기울여 봐요",legend:SIM,
         b:`<p>도는 바퀴의 축을 기울이면 <b>L의 방향이 바뀌어요</b>. 바꾸려면 돌림힘이 필요하고, 손에는 옆으로 버티는 힘이 느껴져요.</p>`,
         c:S=>ctl(range("바퀴 회전","n5",S.n5,0,10,1,`1초에 ${S.n5}바퀴`,"멈춤","빠르게")+range("축을 기울이는 빠르기","om",S.om,0,30,5,f1(S.om/10)+" rad/s","그대로","확"))+`<p>${f1(Iw*TAU*S.n5)} × ${f1(S.om/10)} = <b>${f1(tau(S))} N·m</b>. ${tau(S)===0?"돌지 않거나 기울이지 않으면 버티는 힘이 없어요.":"빨리 돌고 확 기울일수록 세져요."}</p>`,
         r:`바퀴의 I를 0.1 kg·m²로 어림했어요. 필요한 돌림힘은 L × (방향을 바꾸는 빠르기)예요.`,
         scene:S=>({B:[put("orbit1Tilt","wh",-10,70,{kind:"wheel",lean:S.om,ang:S.n5*13,force:tau(S)*4.5})],L:[lab("a",0,-190,`버티는 돌림힘 ${f1(tau(S))} N·m`,"sun")],V:frame(-260,260,-220,160)})},
        {n:"방향 재기",k:"개념",h:"우주선과 폰도 방향을 재요",
         b:`<p>돌았는지 알아채는 장치를 모두 <b>자이로</b>라고 불러요. 하지만 속의 생김새는 서로 달라요.</p>`,
         c:S=>ctl(picks("어디의 자이로?","sens",SENS.map(s=>s[0]),S.sens))+`<p>${SENS[S.sens][1]}</p>`,
         r:`작은 오차가 쌓이기 때문에 우주선은 별을, 폰은 중력과 자기장을 함께 보고 바로잡아요.`,
         scene:S=>({B:[S.sens?part("phone","ph",...xy(0,40),{w:110,d:50,h:200,icon:"loop",tone:"ghost"}):put("orbit1Tilt","gm",0,70,{kind:"gimbal",yaw:35,azi:-20,ang:0})],L:[lab("a",0,-190,S.sens?"떨리는 작은 조각":"도는 바퀴 자이로","sun")],V:frame(-200,200,-220,170)})},
        {n:"90도 옆",k:"직접 해보기",h:"밀면 옆으로 움직여요",legend:"천천히 살짝 밀 때를 단순하게 그렸어요.",
         b:`<p>돌고 있는 팽이 꼭대기를 <b>빨간 화살표</b>처럼 밀면, 축은 민 쪽이 아니라 <b>초록 화살표</b> 쪽으로 가요.</p>`,
         c:S=>ctl(picks("어디에서 밀까요?","push",PUSH.map(p=>p[0]),S.push)+GAP+picks("도는 방향","sense",["반시계","시계"],S.sense))+`<p>민 쪽에서 도는 방향으로 <b>90° 돌아간 쪽</b>으로 움직여요.</p>`,
         r:`돌림힘 방향으로 L이 더해지기 때문이에요. 다음 레슨의 세차예요.`,
         scene:S=>({B:[top1("top",{tilt:0,azi:0,ang:0,spinArrow:S.sense?-1:1,push:PUSH[S.push][1],sense:S.sense?-1:1})],L:[lab("a",S.push?-165:165,-85,"빨강: 민 힘"),lab("b",0,S.push===S.sense?45:-190,"초록: 움직임","ok")],V:frame(-220,220,-210,150)})}
      ]};
  })();

  /* ═════ 5. 세차 ═════ */
  const prec=(()=>{
    const M=.1, I=5e-5;                              // 100g 팽이
    const Om=(r,n)=>M*g*(r/100)/(I*TAU*n);
    const tri=S=>Om(S.rcm,S.rps);
    const spinNow=t=>40*Math.exp(-t/45);
    const NUT=[["가만히 놓기",0],["딱 맞게 밀며 놓기",1],["뒤로 툭 밀며 놓기",-1.2]];
    // 빠른 팽이의 근사: 세차 1에 흔들림 8번
    const path=(v0,end)=>{ const th=35/DEG, k=8, A=(1-v0)*Math.sin(th)/k; return seq(Math.max(2,Math.round(end*200)),i=>{ const t=i/(Math.max(2,Math.round(end*200))-1)*end*TAU, a=th+A*(1-Math.cos(k*t)), az=-45/DEG-(t-A*Math.sin(k*t)/Math.sin(th)); return [124*Math.sin(a)*Math.cos(az),124*Math.sin(a)*Math.sin(az),124*Math.cos(a)]; }); };
    const top1=(id,sx,o)=>put("orbit1Tilt",id,sx,60,{kind:"top",...o});
    return {id:"precession",title:"팽이의 비틀거림, 세차",sub:"기울어진 팽이는 쓰러지는 대신 축이 원을 그려요.",legend:SIM,key:"세차 운동 장동 precession nutation",
      init:()=>({step:0,a:0,az:-45,az2:-45,tilt:30,k:0,rcm:4,rps:30,fast:40,t:0,nut:0,q:0}), enter:S=>{ S.a=0; S.az=S.az2=-45; S.q=0; },
      changed:(S,k)=>{ if(k==="nut") S.q=0; },
      acts:{ go:(S,dt)=>{ S.az=(S.az-Om(4,30)*DEG*dt*.5)%360; spinAct(S,dt,9); },
        cmp:(S,dt)=>{ S.az=(S.az-Om(4,20)*DEG*dt*.5)%360; S.az2=(S.az2-Om(4,S.fast)*DEG*dt*.5)%360; spinAct(S,dt,9); },
        nu:(S,dt)=>{ S.q=Math.min(1,S.q+dt/5); if(S.q>=1) return false; } },
      goals:[["원을 그리는 축",0],["돌림힘과 ΔL 방향",1],["세차 속도 계산",2],["빠를수록 느린 세차",3],["느려지면 생기는 일",4],["세차와 장동",5]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["기운 각",S.tilt+"°",0],["축이 한 바퀴",S.tilt?f1(TAU/Om(4,30))+"초":"–",1]];
        if(s===1) return [["더한 횟수",S.k+"번",0],["축이 돈 각",S.k*30+"°",1]];
        if(s===2) return [["세차 속도 Ω",f2(tri(S))+" rad/s",1],["한 바퀴",f1(TAU/tri(S))+"초",0]];
        if(s===3) return [["파랑 (20바퀴)",f1(TAU/Om(4,20))+"초",0],[`노랑 (${S.fast}바퀴)`,f1(TAU/Om(4,S.fast))+"초",1]];
        if(s===4) return [["회전",`1초에 ${f1(spinNow(S.t))}바퀴`,0],["세차 한 바퀴",S.t<75?f1(TAU/Om(4,spinNow(S.t)))+"초":"–",1]];
        if(s===5) return [["큰 원","세차",0],["작은 끄덕임",S.nut===1?"없어요":"장동",1]];
        return [["팽이","약 1.5초",0],["지구","약 2만 6천 년",1]]; },
      steps:[
        {n:"기울이기",k:"직접 해보기",h:"팽이를 기울여 돌려요",
         b:`<p>기울어진 채 빨리 도는 팽이는 쓰러지지 않고 <b>축이 천천히 원</b>을 그려요. 이걸 <b>세차</b>라고 해요.</p>`,
         c:S=>ctl(range("기울이기","tilt",S.tilt,0,45,5,S.tilt+"°","똑바로","많이")+playBtn("go","돌려 보기",16))+`<p>${S.tilt?"점선 원을 따라 축 끝이 돌아요. 도는 방향과 세차 방향이 같아요.":"똑바로 서면 중력이 돌릴 팔이 없어서 원을 그리지 않아요."}</p>`,
         r:`100g 팽이가 1초에 30바퀴 돈다고 계산했어요. 그림은 절반 빠르기로 보여요.`,
         scene:S=>({B:[top1("top",0,{tilt:S.tilt,azi:S.az,ang:S.a,circle:1,spinArrow:1})],L:[lab("a",0,-145,S.tilt?"축이 원을 그려요":"꼿꼿하게 서요","sun")],V:frame(-190,190,-170,150)})},
        {n:"화살표 합",k:"직접 해보기",h:"돌림힘은 L을 옆으로 밀어요",
         b:`<p>중력의 돌림힘은 <b>옆 방향</b>이에요. 짧은 시간마다 그만큼(<b>빨간 ΔL = τΔt</b>)이 L에 더해져요.</p>`,
         c:S=>ctl(range("ΔL을 더한 횟수","k",S.k,0,12,1,S.k+"번","처음","한 바퀴"))+`<p>${S.k===12?"12번 더하니 한 바퀴 돌아왔어요.":"노란 L의 끝에 빨간 ΔL을 이으면 다음 L(회색)이 돼요."}</p><p>ΔL이 옆에서 붙으니 길이는 그대로, <b>방향만</b> 돌아요.</p>`,
         r:`실제로는 아주 잘게 이어져요. 여기서는 30°씩 크게 끊어 그렸어요.`,
         scene:S=>({B:[put("orbit1Tilt","vec",0,70,{kind:"vec",tilt:40,azi:-15-S.k*30,step:30,done:S.k})],L:[lab("a",-190,30,"노랑: 지금 L","sun"),lab("b",185,30,"빨강: ΔL","bad")],V:frame(-250,250,-200,160)})},
        {n:"속도 계산",k:"직접 해보기",h:"Ω = mgr / (Iω)",
         b:`<p>세차 속도 Ω는 <b>중력 돌림힘 mgr을 각운동량 Iω로 나눈 값</b>이에요. r은 끝에서 무게중심까지예요.</p>`,
         c:S=>ctl(range("무게중심 높이 r","rcm",S.rcm,2,6,1,S.rcm+"cm","낮게","높게")+range("회전","rps",S.rps,10,60,5,`1초에 ${S.rps}바퀴`,"느리게","빠르게"))+`<p>Ω = ${f2(M*g*S.rcm/100*1000)} ÷ ${f2(I*TAU*S.rps*1000)} = <b>${f2(tri(S))} rad/s</b></p>`,
         r:`0.1kg 팽이, I = 0.00005예요. 나눗셈의 두 수는 1000배로 적었어요.`,
         scene:S=>({B:[top1("top",0,{tilt:30,azi:-45,ang:0,circle:1}),part("bar","om",...xy(230,90),{w:46,d:40,h:tri(S)*12,m:"sun"})],L:[lab("a",0,-140,`무게중심 ${S.rcm}cm`),lab("b",230,140,`Ω ${f2(tri(S))}`,"sun")],V:frame(-190,290,-180,170)})},
        {n:"빠르기 비교",k:"직접 해보기",h:"빨리 돌수록 세차는 느려요",
         b:`<p>같은 팽이 둘이에요. 파랑은 1초에 20바퀴. <b>노랑의 회전</b>을 바꾸고 축이 도는 빠르기를 비교해요.</p>`,
         c:S=>ctl(range("노랑의 회전","fast",S.fast,10,60,5,`1초에 ${S.fast}바퀴`,"느리게","빠르게")+playBtn("cmp","함께 돌리기",16))+`<p>${S.fast===20?"둘이 똑같이 돌아요.":S.fast>20?`노랑의 세차가 <b>${f1(S.fast/20)}배 느려요.</b> L이 커서 방향이 덜 바뀌어요.`:`노랑의 세차가 <b>${f1(20/S.fast)}배 빨라요.</b>`}</p>`,
         r:`Ω는 ω에 반비례해요. 회전이 두 배면 세차는 절반이에요.`,
         scene:S=>({B:[top1("t1",-150,{tilt:30,azi:S.az,ang:S.a,circle:1}),top1("t2",150,{tilt:30,azi:S.az2,ang:S.a*2,circle:1,m:"sun"})],L:[lab("a",-150,135,"파랑 20바퀴"),lab("b",150,135,`노랑 ${S.fast}바퀴`,"sun")],V:frame(-260,260,-140,160)})},
        {n:"느려지면",k:"직접 해보기",h:"팽이가 지치면 크게 흔들려요",legend:EX,
         b:`<p>마찰 때문에 회전이 점점 느려져요. <b>L이 줄면 세차는 빨라지고</b>, 마지막에는 버티지 못해요.</p>`,
         c:S=>ctl(range("흐른 시간","t",S.t,0,90,5,S.t+"초","돌리자마자","90초"))+`<p>${S.t<30?"아직 힘차요. 축이 천천히 돌아요.":S.t<75?"축이 빨리 돌고, 기울기도 커졌어요.":"더 버티지 못하고 쓰러져요."}</p>`,
         r:`기울기가 커지는 데는 바닥 마찰과 끝 모양이 함께 작용해요. 그림의 각도는 예시예요.`,
         scene:S=>({B:[top1("top",0,{tilt:S.t<30?10:S.t<75?10+(S.t-30)*.8:78,azi:-45-S.t*11,ang:S.t*37,circle:S.t<75?1:0})],L:[lab("a",0,-145,`1초에 ${f1(spinNow(S.t))}바퀴`,S.t<75?"sun":"bad")],V:frame(-200,200,-170,160)})},
        {n:"장동",k:"직접 해보기",h:"작은 끄덕임은 장동이에요",legend:"빠른 팽이의 근사식을 쓰고 흔들림을 크게 그렸어요.",
         b:`<p>축 끝을 잘 보면 큰 원 위에 <b>작은 끄덕임</b>이 겹쳐요. 이게 <b>장동</b>이에요. 놓는 방법에 따라 모양이 달라요.</p>`,
         c:S=>ctl(picks("놓는 방법","nut",NUT.map(n=>n[0]),S.nut)+GAP+playBtn("nu",S.q?"다시 그리기":"자취 그리기",16))+`<p>${["잠깐 떨어졌다가 다시 올라오며 <b>뾰족한 자국</b>을 만들어요.","처음부터 세차 빠르기면 끄덕임 없이 <b>매끈한 원</b>이에요.","뒤로 밀면 <b>고리 모양</b>을 그리며 나아가요."][S.nut]}</p>`,
         scene:S=>{ const end=S.q||1, tr=path(NUT[S.nut][1],end), e=tr.at(-1); return {B:[top1("top",0,{tilt:Math.acos(e[2]/124)*DEG,azi:Math.atan2(e[1],e[0])*DEG,ang:S.q*700,trail:tr})],L:[lab("a",0,-145,NUT[S.nut][0],"sun")],V:frame(-190,190,-170,150)}; }},
        {n:"지구도 팽이",k:"개념",h:"지구도 기운 채 도는 팽이예요",
         b:`<p>지구도 <b>비스듬히 돌면서</b> 태양과 달의 끌림을 받아요. 그래서 축이 아주 천천히 세차를 해요.</p><p>팽이와 다른 점은 끌림이 축을 <b>세우려 해서</b>, 세차 방향이 자전과 반대라는 거예요.</p>`,
         r:`자세한 이야기는 바로 다음 레슨 ‘지구의 느린 팽이질’에서 해요.`,
         scene:()=>({B:[top1("top",-160,{tilt:25,azi:-45,ang:0,circle:1}),put("orbit1Tilt","gl",170,40,{kind:"globe",R:66,tilt:23.4,azi:-45,cone:1,bulge:1,lift:100})],L:[lab("a",-160,125,"팽이"),lab("b",170,125,"지구","sun")],V:frame(-280,280,-210,160)})}
      ]};
  })();

  /* ═════ 6. 지구 세차 ═════ */
  const earth=(()=>{
    const PERIOD=25800, ang=y=>360*(y-2000)/PERIOD;
    // 별: [이름, 가장 가까워지는 무렵의 해, 원에서 벗어난 비율]
    const STAR=[["투반",-2800,1],["북극성",2100,1.02],["알데라민",7500,1.1],["직녀성",14000,1.2]];
    const AZ0=-45, star=y=>STAR.map((s,i)=>[i,Math.abs(y-s[1])]).sort((a,b)=>a[1]-b[1])[0];
    const yearName=y=>y<0?`기원전 ${num(-y)}년`:`서기 ${y}년`;
    const gl=(id,o,sx=0,sy=60)=>put("orbit1Tilt",id,sx,sy,{kind:"globe",R:80,tilt:23.4,azi:AZ0,lift:105,...o});
    const MON=["3월","6월","9월","12월"];
    const drift=y=>y*(365.2564-365.2422);
    return {id:"earth-precession",title:"지구의 느린 팽이질",sub:"지구의 자전축은 약 2만 6천 년에 한 바퀴 원을 그려요.",legend:"각도와 햇수는 대략 값이에요.",key:"지구 세차 북극성 분점 밀란코비치",
      init:()=>({step:0,mon:1,shape:1,tl:23,yr:0,sky:2000,cy:0,dy:71,when:0,a:0}), enter:S=>{ S.a=0; },
      acts:{ ep:(S,dt)=>{ S.yr+=dt*3000; if(S.yr>=PERIOD){ S.yr=PERIOD; return false; } }, ep0:S=>{ S.yr=0; } },
      goals:[["23.4도 기울기",0],["부푼 적도를 당겨요",1],["2만 6천 년 한 바퀴",2],["바뀌는 북극성",3],["밀리는 별자리",4],["하루 어긋나는 햇수",5],["기후와의 연결",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["기울기","약 23.4°",0],["북반구",["봄","여름","가을","겨울"][S.mon],1]];
        if(s===1) return [["모양",S.shape?"적도가 부품":"완전한 공",0],["축을 돌리는 힘",S.shape&&S.tl?"있어요":"없어요",1]];
        if(s===2) return [["지난 햇수",num(S.yr)+"년",0],["축이 돈 각",num(S.yr/PERIOD*360)+"°",1]];
        if(s===3){ const [i,d]=star(S.sky); return [["해",yearName(S.sky),0],["가까운 밝은 별",d<2000?STAR[i][0]:"뚜렷한 별 없음",1]]; }
        if(s===4) return [["지난 햇수",num(S.cy*500)+"년",0],["밀린 각",f1(S.cy*500/PERIOD*360)+"°",1]];
        if(s===5) return [["햇수",num(S.dy)+"년",0],["어긋난 날",f1(drift(S.dy))+"일",1]];
        return [["가장 가까울 때",S.when?"북반구 여름 무렵":"1월 초 (북반구 겨울)",1]]; },
      steps:[
        {n:"기울기",k:"직접 해보기",h:"지구는 23.4도 기울어 돌아요",
         b:`<p>지구가 태양을 한 바퀴 도는 동안 자전축은 <b>거의 같은 방향</b>을 가리켜요. 달을 바꿔 확인해요.</p>`,
         c:S=>ctl(picks("몇 월 무렵?","mon",MON,S.mon))+`<p>${["어느 극도 태양 쪽으로 더 기울지 않아요.","북극 쪽이 태양을 향해 북반구가 여름이에요.","다시 어느 극도 더 기울지 않아요.","북극 쪽이 태양에서 멀어져 북반구가 겨울이에요."][S.mon]}</p>`,
         r:`1년 동안은 축 방향이 그대로처럼 보여요. 바뀌는 건 아주 긴 시간이 지난 뒤예요.`,
         scene:S=>{ const e=[135,45,-45,-135][S.mon], at=[200*Math.cos(e/DEG),200*Math.sin(e/DEG)], [sx,sy]=[(at[0]-at[1])*C,(at[0]+at[1])/2]; return {B:[put("orbit1Tilt","orb",0,40,{kind:"orbit",ang:e,turnAz:225})],L:[lab("s",0,75,"태양","sun"),lab("e",sx,sy+(S.mon===3?-80:90),`${MON[S.mon]} 지구`)],V:frame(-320,320,-160,220)}; }},
        {n:"부푼 적도",k:"직접 해보기",h:"태양과 달이 적도를 당겨요",legend:"부풀음과 힘의 차이는 크게 과장해 그렸어요.",
         b:`<p>지구는 돌기 때문에 적도가 <b>약 21km</b> 더 불룩해요. 가까운 쪽 불룩한 곳이 더 세게 끌려 축을 세우려 해요.</p>`,
         c:S=>ctl(picks("지구 모양","shape",["완전한 공","적도가 부품"],S.shape)+GAP+range("축 기울기","tl",S.tl,0,45,1,S.tl+"°","0°","45°"))+`<p>${!S.shape?"완전한 공이면 어느 쪽으로도 돌리는 힘이 남지 않아요.":!S.tl?"기울지 않으면 위아래가 똑같아 돌리는 힘이 없어요.":"양쪽 빨간 힘이 어긋나 <b>축을 세우려는 돌림힘</b>이 생겨요. 달의 몫이 태양의 두 배쯤이에요."}</p>`,
         scene:S=>({B:[gl("gl",{tilt:S.tl,azi:-45,bulge:S.shape,pull:S.shape&&S.tl?70:0},-60,70),put("orbit1Spin","sun",250,20,{kind:"shape",shape:1,ang:0,rad:30,m:"sun"})],L:[lab("s",250,85,"태양·달 쪽","sun"),lab("g",-60,165,S.shape?"적도가 불룩":"완전한 공")],V:frame(-230,310,-190,180)})},
        {n:"한 바퀴",k:"직접 해보기",h:"2만 6천 년에 한 바퀴 돌아요",
         b:`<p>당기는 힘에 밀려 축은 서지 않고 <b>옆으로 돌아요</b>. 시간을 직접 돌려 축 끝이 그리는 원을 봐요.</p>`,
         c:S=>ctl(range("지난 햇수","yr",Math.round(S.yr/100)*100,0,PERIOD,100,num(S.yr)+"년","지금","한 바퀴")+playBtn("ep","시간 빨리 감기",16)+act("ep0","처음으로",1))+`<p>${S.yr>=PERIOD-100?"한 바퀴 돌아 처음 방향이 됐어요.":"약 <b>72년에 1°</b>씩 움직여요. 기울기 23.4°는 이 동안 크게 안 변해요."}</p>`,
         r:`북쪽에서 보면 자전은 반시계, 세차는 시계 방향이에요.`,
         scene:S=>({B:[gl("gl",{azi:AZ0+S.yr/PERIOD*360,cone:1,bulge:1,ang:-S.yr*.7})],L:[lab("t",0,-200,"점선: 축 끝이 그리는 원","sun")],V:frame(-220,220,-230,170)})},
        {n:"북극성",k:"직접 해보기",h:"북극성도 바뀌어요",
         b:`<p>자전축이 가리키는 곳 가까이의 별이 <b>북극성</b>이에요. 해를 골라 축이 어디를 가리키는지 봐요.</p>`,
         c:S=>{ const [i,d]=star(S.sky); return ctl(range("해","sky",S.sky,-3000,15000,100,yearName(S.sky),"5천 년 전","1만 3천 년 뒤"))+`<p>${d<600?`<b>${STAR[i][0]}</b>이 북쪽 길잡이 별이에요.`:d<2000?`가장 가까운 밝은 별은 <b>${STAR[i][0]}</b>이지만 조금 떨어져 있어요.`:"축 가까이에 밝은 별이 없는 때예요."}</p>`; },
         r:`지금 북극성은 축에서 1°도 안 떨어져 있어요. 직녀성은 가장 가까워도 몇 도 떨어져요.`,
         scene:S=>{ const [n,d]=star(S.sky), at=a=>{ const x=150*Math.cos(a/DEG), y=150*Math.sin(a/DEG); return [(x-y)*C,(x+y)/2]; }; return {B:[put("orbit1Tilt","sky",0,20,{kind:"sky",ang:AZ0-90+ang(S.sky),stars:STAR.map((s,i)=>[AZ0-90+ang(s[1]),s[2],i===n&&d<2000?1:0])})],L:STAR.map((s,i)=>{ const [x,y]=at(AZ0-90+ang(s[1])); return lab("s"+i,x*1.5,y*1.45+20+(y<0?-14:14),s[0],i===n&&d<2000?"sun":"mute"); }),V:frame(-300,300,-190,210)}; }},
        {n:"별자리 밀림",k:"직접 해보기",h:"계절의 별자리가 밀려요",
         b:`<p>달력은 <b>계절에 맞춰</b> 있어요. 축이 돌면 같은 계절에 태양 뒤에 있는 별자리가 천천히 바뀌어요.</p>`,
         c:S=>ctl(range("지난 햇수","cy",S.cy,0,26,1,num(S.cy*500)+"년","지금","1만 3천 년"))+`<p>${f1(S.cy*500/PERIOD*360)}° 밀렸어요. 별자리 열두 칸(30°씩)으로 치면 <b>약 ${f1(S.cy*500/PERIOD*12)}칸</b>이에요. ${S.cy>=25?"여름밤 별자리와 겨울밤 별자리가 거의 뒤바뀌어요.":""}</p>`,
         r:`별자리 운세의 날짜가 지금 하늘과 한 칸쯤 어긋나 있는 것도 이 때문이에요.`,
         scene:S=>{ const d=S.cy*500/PERIOD*360, at=k=>[180*Math.cos(k/DEG),180*Math.sin(k/DEG)], B=seq(12,i=>part("pack","z"+i,...at(i*30),{w:30,d:30,h:14,m:i%3?"navy":"violet"})), m=at(-45+d), s=(q)=>[(q[0]-q[1])*C,(q[0]+q[1])/2]; const [mx,my]=s(m); return {B:[...B,part("bar","mk",...m,{w:20,d:20,h:80,m:"sun"}),put("orbit1Spin","sun",0,0,{kind:"shape",shape:1,ang:0,rad:36,m:"sun"})],L:[lab("s",0,75,"태양","sun"),lab("m",mx*1.2,my-100,"같은 계절의 배경","sun")],V:frame(-280,280,-230,160)}; }},
        {n:"하루 차이",k:"직접 해보기",h:"몇 년이면 하루가 어긋날까요?",
         b:`<p>별 기준 1년은 <b>365.2564일</b>, 계절 기준 1년은 <b>365.2422일</b>이에요. 차이는 약 20분이에요.</p>`,
         c:S=>ctl(range("햇수","dy",S.dy,1,710,10,num(S.dy)+"년","1년","약 700년"))+`<p>${num(S.dy)} × 0.0142일 = <b>${f1(drift(S.dy))}일</b>. ${Math.abs(drift(S.dy)-1)<.06?"약 <b>71년</b>에 하루가 어긋나요.":drift(S.dy)<1?"아직 하루가 안 돼요.":"하루를 넘게 어긋났어요."}</p>`,
         r:`우리 달력은 계절 쪽에 맞춰요. 그래서 계절은 제자리이고 별 쪽이 밀려 보여요.`,
         scene:S=>{ const d=drift(S.dy), n=seq(10,i=>i), B=n.map(i=>part("bar","d"+i,...xy((i-4.5)*52,40+0),{w:30,d:30,h:Math.max(3,Math.min(1,Math.max(0,d-i))*90),m:d>i?"sun":"steel"})); return {B,L:[lab("a",0,-110,`어긋남 ${f1(d)}일`,"sun"),lab("b",0,105,"기둥 하나가 하루")],V:frame(-290,290,-140,130)}; }},
        {n:"기후",k:"직접 해보기",h:"가장 가까운 계절이 바뀌어요",
         b:`<p>지금은 1월 초에 태양과 가장 가까워요. 세차로 <b>가까운 점에 오는 계절</b>이 바뀌고, 기후에도 영향을 줘요.</p>`,
         c:S=>ctl(picks("언제?","when",["지금","약 1만 년 뒤"],S.when))+`<p>${S.when?"가까운 점에서 북반구가 여름이에요. 북반구의 계절 차이가 지금보다 커지는 쪽이에요.":"가까운 점에서 북반구가 겨울이에요. 계절 차이를 조금 누그러뜨리는 쪽이에요."}</p>`,
         r:`궤도 방향도 함께 돌아 약 2만 1천 년 주기가 돼요. 기후 이야기는 ‘지구와 우주’ 앱에서 이어져요.`,
         scene:S=>({B:[put("orbit1Tilt","orb",0,40,{kind:"orbit",ang:-135,turnAz:S.when?45:225})],L:[lab("s",0,75,"태양","sun"),lab("e",0,-215,`가까운 점 · 북반구 ${S.when?"여름":"겨울"}`,"sun")],V:frame(-320,320,-240,200)})}
      ]};
  })();

  return [inertia,race,angmom,gyro,prec,earth];
})();
