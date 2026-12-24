"use strict";
/* ═════════ 6장 매일 쓰는 기계 ═════════ */
/* 자전거. view가 없으면 전체, "drive" 체인과 톱니, "wheel" 바퀴살, "free" 뒷바퀴 속 걸쇠 */
{ const D=Math.PI/180, INK="var(--line-art,#1d2736)", tb=(p,c,w)=>line(p,INK,w+3)+line(p,c,w), arcP=(x,z,r,a,b,n=20)=>Array.from({length:n+1},(_,i)=>{ const t=(a+(b-a)*i/n)*D; return [x+Math.cos(t)*r,z+Math.sin(t)*r]; });
  // 두 톱니를 감싸는 체인: 큰 쪽(x1)이 오른쪽. go는 체인이 지나간 길이
  const chain=(x1,z1,R,x2,z2,r,to,go,lw,c="#8a96a3")=>{ const b=Math.atan2(z2-z1,x2-x1)/D, f=Math.acos((R-r)/Math.hypot(x2-x1,z2-z1))/D, p=[...arcP(x1,z1,R,b+f,b+360-f,30),...arcP(x2,z2,r,b-f,b+f,18)]; p.push(p[0]); const q=p.map(([x,z])=>to(x,z)); return line(q,INK,lw+2.6)+line(q,c,lw)+line(q,"#eef2f6",lw*.42,`stroke-dasharray="${lw*.9} ${lw*1.1}" stroke-dashoffset="${go.toFixed(1)}"`); };
  const bike=(w,d,h,o)=>{
    const yc=d/2, X0=70, X1=214, r=48, Z=4, hz=Z+r, BX=134, BZ=hz-8, tilt=(o.tilt||0)*D, nose=(o.nose||0)*D, lean=(o.lean||0)*D, st=(o.steer||0)*D, a=-(o.pedal||0)*D, wa=-(o.wheel||0);
    const M=(x,y,z,front)=>{ if(front&&st){ const u=x-205, v=y-yc; x=205+u*Math.cos(st)-v*Math.sin(st); y=yc+u*Math.sin(st)+v*Math.cos(st); }
      if(lean){ const v=y-yc, u=z-Z; y=yc+v*Math.cos(lean)+u*Math.sin(lean); z=Z+u*Math.cos(lean)-v*Math.sin(lean); }
      if(nose){ const u=x-X1, v=z-Z; x=X1+u*Math.cos(nose)+v*Math.sin(nose); z=Z-u*Math.sin(nose)+v*Math.cos(nose); }
      if(tilt){ const u=x-X0, v=z-Z; x=X0+u*Math.cos(tilt)-v*Math.sin(tilt); z=Z+u*Math.sin(tilt)+v*Math.cos(tilt); } return [x,y,z+(o.up||0)]; };
    const T=(p,c,k,f)=>tb(p.map(q=>M(q[0],q[2]??yc,q[1],f)),c,k), dot=(x,z,q,y,c,f)=>pg(ringP(x,z,q,16).map(p=>M(p[0],y,p[1],f)),c);
    let s="";
    // 길: 지나간 만큼 흰 줄이 뒤로 가요
    if(tilt){ const e=Math.tan(tilt)*w; s+=ext([[0,0],[w,0],[w,Z+(o.up||0)+Math.tan(tilt)*(w-X0)],[0,Math.max(1,Z+(o.up||0)-Math.tan(tilt)*X0)]],4,d-4,["#c3ccd6","#98a4b1","#76838f"]); } else if(o.road!==0) s+=cube(0,0,0,w,d,Z,["#aeb8c3","#8a96a3","#76838f"]);
    if(o.road!==0){ const g=52, off=((o.go||0)%g+g)%g, U=(x,y)=>{ if(!tilt) return [x,y,Z]; const u=x-X0; return [x,y,Z+(o.up||0)+Math.tan(tilt)*u]; }; for(let x=-off;x<w;x+=g){ const p=Math.max(2,x), q=Math.min(w-2,x+24); if(q-p>2) s+=pg([U(p,yc-3),U(q,yc-3),U(q,yc+3),U(p,yc+3)],"#fff",NOL); } }
    if(o.wind) for(let i=0;i<7;i++){ const z=[66,92,118,146,172,198,222][i], L=16+o.wind*60, x=w-((o.go||0)*1.6+i*83)%(w-20); const q=Math.max(4,x-L); if(x-q>4) s+=line([[x,d*.08+(i%3)*4,z],[q,d*.08+(i%3)*4,z]],"var(--acc)",2.6,'stroke-opacity=".75"'); }
    const wheel=(x,front)=>{ let g=""; const R=q=>arcP(x,hz,q,0,360,40).map(p=>M(p[0],yc,p[1],front)); for(let i=0;i<14;i++){ const t=(wa+i*360/14)*D, u=t+(i%2?.5:-.5); g+=line([M(x+Math.cos(u)*6,yc+(i%4<2?4:-4),hz+Math.sin(u)*6,front),M(x+Math.cos(t)*(r-7),yc,hz+Math.sin(t)*(r-7),front)],i?"#7d8a98":"var(--sun)",i?1.3:3.4); } g+=line(R(r-3),INK,9.500)+line(R(r-3),"#4a525d",6.500)+line(R(r-8),"#dfe6ee",2.600)+dot(x,hz,6,yc+4,"#cfd6de",front); return g; };
    const foot=t=>[BX+Math.cos(t)*24,BZ+Math.sin(t)*24], hip=[102,150], A=(o.pose===undefined?56:56-40*o.pose)*D, sh=[hip[0]+Math.cos(A)*76,hip[1]+Math.sin(A)*76], hand=[200,144];
    const joint=([x1,z1],[x2,z2],L1,L2,sg)=>{ const dx=x2-x1, dz=z2-z1, q=Math.min(Math.hypot(dx,dz),L1+L2-.1), k=(L1*L1-L2*L2+q*q)/(2*q), hh=Math.sqrt(Math.max(0,L1*L1-k*k)); return [x1+dx/q*k-sg*dz/q*hh,z1+dz/q*k+sg*dx/q*hh]; };
    const leg=(t,y,c)=>{ const f=foot(t), an=[f[0]-5,f[1]+7], kn=joint(hip,an,69,66,1); return T([[...hip,y],[...kn,y]],c,15)+T([[...kn,y],[...an,y]],"#f3d2b3",10)+T([[an[0]-4,an[1]-3,y],[f[0]+12,f[1]+3,y]],"#fff",7); };
    const crank=(t,y)=>{ const f=foot(t); return T([[BX,BZ,y],[...f,y]],"#dfe6ee",5)+T([[f[0]-8,f[1],y+(y>yc?5:-5)],[f[0]+8,f[1],y+(y>yc?5:-5)]],"#4a525d",5); };
    const fr=c=>c||"var(--acc)", F=fr(), arm=y=>T([[...sh,y*.4+yc*.6],[...joint(sh,hand,44,46,-1),y],[...hand,y]],"var(--sun)",9);
    if(o.rider) s+=arm(yc-17);
    s+=crank(a+Math.PI,yc-12); if(o.rider) s+=leg(a+Math.PI,yc-15,"#4a5b79");
    s+=wheel(X0,0);
    s+=T([[X0,hz],[104,122]],F,4.500)+T([[X0,hz],[BX,BZ]],F,5)+T([[104,122],[191,128]],F,7)+T([[BX,BZ],[197,112]],F,8)+T([[BX,BZ],[101,134]],F,7)+T([[101,134],[99,143]],"#dfe6ee",4)+T([[84,146],[116,146]],"#4a525d",8);
    s+=wheel(X1,1)+T([[191,130],[197,110],[X1,hz]],F,6,1)+T([[191,130],[188,140],[200,144]],"#dfe6ee",5,1)+T([[200,144,yc-20],[200,144,yc+20]],"#4a525d",6,1);
    if(o.pads) s+=T([[X1-10,hz+r+4],[X1+2,hz+r+2]],"var(--bad)",7,1);
    const R=(o.F||44)*.5, q=(o.R||22)*.5, cy=yc+9, G=(x,z,rr,n,an,c)=>pg(gearPts(x,z,rr,n,an).map(p=>M(p[0],cy,p[1])),c);
    s+=G(X0,hz,q,Math.round((o.R||22)*.7),wa,"#cfd6de")+G(BX,BZ,R,24,a/D,"#d9a94c")+dot(BX,BZ,R*.6,cy,"#f3d797")+chain(BX,BZ,R+1,X0,hz,q+1,(x,z)=>M(x,cy+1,z),(o.pedal||0)*D*R,4,o.hot?"var(--sun)":"#8a96a3");
    if(o.rider){ s+=T([hip,sh],"var(--sun)",27)+T([[84,146],[112,146]],"#4a525d",5); const u=[sh[0]+Math.cos(A*.5+.9)*21,sh[1]+Math.sin(A*.5+.9)*21], m=M(u[0],yc,u[1]), [px,pz]=P(...m), y1=u[0]+0; s+=`<circle cx="${px.toFixed(1)}" cy="${pz.toFixed(1)}" r="14" style="fill:#f3d2b3"/><path d="M${(px-15).toFixed(1)} ${(pz-2).toFixed(1)}A15 15 0 0 1 ${(px+15).toFixed(1)} ${(pz-2).toFixed(1)}Q${px.toFixed(1)} ${(pz-9).toFixed(1)} ${(px-15).toFixed(1)} ${(pz-2).toFixed(1)}Z" style="fill:var(--bad)"/>`; }
    s+=crank(a,yc+15); if(o.rider) s+=leg(a,yc+19,"#5b6c8a")+arm(yc+17);
    return s; };
  const drive=(w,d,h,o)=>{ const x1=w-115, z1=h/2, x2=78, z2=h/2+12, k=1.45, R=(o.F||44)*k, q=(o.R||22)*k, a=-(o.pedal||0), b=a*(o.F||44)/(o.R||22), t=a*D, L=86, y=d*.6;
    const arm=(u,Y,front)=>{ const f=[x1+Math.cos(u)*L,z1+Math.sin(u)*L]; return ext([[-6,-8],[6,-8],[5,L+5],[-5,L+5]].map(([m,n])=>[x1+Math.cos(u)*n-Math.sin(u)*m,z1+Math.sin(u)*n+Math.cos(u)*m]),Y,Y+5,MO.rod)+cube(f[0]-13,front?Y+5:Y-14,f[1]-5,26,14,10,MO.rubber); };
    return arm(t+Math.PI,14)+ext(gearPts(x2,z2,q,o.R||22,b),y-8,y,MO.iron)+face(x2,z2,q*.62,y,"#e3e9f0","")+pg(ringP(x2+Math.cos(b*D)*q*.8,z2+Math.sin(b*D)*q*.8,3.600,12).map(p=>[p[0],y,p[1]]),"var(--sun)")+ext(ringP(x2,z2,7),y,y+7,MAT.steel)
      +ext(gearPts(x1,z1,R,o.F||44,a),y-8,y,MO.brass)+[0,1,2,3,4].map(i=>{ const u=(a+36+i*72)*D; return face(x1+Math.cos(u)*R*.58,z1+Math.sin(u)*R*.58,R*.2,y,"#8a6420",""); }).join("")
      +chain(x1,z1,R+1,x2,z2,q+1,(x,z)=>[x,y+1,z],-t*R,7)+ext(ringP(x1,z1,13),y,y+9,MAT.steel)+arm(t,y+9,1); };
  // 바퀴살: ten은 살마다 당기는 힘(처음 힘에 대한 비율)
  const spokes=(w,d,h,o)=>{ const x=w/2, r=w*.44, z=r+8, y=d/2, n=o.ten.length, R=(q,k=60)=>arcP(x,z,q,0,360,k).map(([u,v])=>[u,y,v]); let s=cube(0,0,0,w,d,6,["#aeb8c3","#8a96a3","#76838f"]); s+=ext(ringP(x,z,8),y-16,y-10,MAT.steel);
    o.ten.forEach((v,i)=>{ const t=(o.turn+i*360/n)*D, u=t+(i%4<2?.7:-.7), c=v<=.02?"var(--bad)":v<.95?"var(--sun)":"#5f7186"; const a=[x+Math.cos(u)*13,i%2?y+11:y-11,z+Math.sin(u)*13], b=[x+Math.cos(t)*(r-13),y,z+Math.sin(t)*(r-13)], m=v<=.02?[(a[0]+b[0])/2+7,y,(a[2]+b[2])/2]:null; s+=line(m?[a,m,b]:[a,b],c,v<=.02?2.4:1.4+2.4*v); });
    s+=line(R(r-3),INK,17)+line(R(r-3),"#4a525d",13)+line(R(r-12),INK,8)+line(R(r-12),"#dfe6ee",5.500); const t=o.turn*D; s+=pg(ringP(x+Math.cos(t)*(r-12),z+Math.sin(t)*(r-12),4,12).map(p=>[p[0],y+3,p[1]]),"var(--sun)");
    return s+ext(ringP(x,z,16),y+6,y+12,MAT.steel)+ext(ringP(x,z,7),y+12,y+22,MO.rod)+(o.kg?tb([[x,y+22,z+76],[x,y+22,z+14]],"var(--bad)",6)+pg([[x-11,y+22,z+24],[x+11,y+22,z+24],[x,y+22,z+7]],"var(--bad)"):""); };
  // 한쪽으로만 미는 걸쇠: inA 페달 쪽 각도, outA 바퀴 쪽 각도 (앞으로 도는 쪽이 +)
  const free=(w,d,h,o)=>{ const x=w/2, z=h/2, R=w*.4, N=24, pit=360/N, y=d*.55, f=t=>R*.72+R*.1*((((t-o.outA)%pit)+pit)%pit)/pit, at=(t,r)=>[x+Math.cos(-t*D+Math.PI/2)*r,z+Math.sin(-t*D+Math.PI/2)*r], poly=p=>p.map(([u,v],i)=>{ const q=P(u,y,v); return (i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1); }).join("")+"Z"; let s="";
    for(let i=0;i<12;i++){ const t=o.outA+i*30; s+=tb([[...at(t,R*.9),0],[...at(t+(i%2?9:-9),R*1.24),0]].map(q=>[q[0],y-9,q[1]]),"#cfd6de",3); }
    s+=ext(ringP(x,z,R,40),y-14,y-2,MO.iron); const inn=[]; for(let i=0;i<N;i++) for(const k of [.02,.5,.98]) inn.push(at(o.outA+(i+k)*pit,R*.72+R*.1*k));
    s+=pg(inn.map(q=>[q[0],y-2,q[1]]),"#2b3643",NOL)+ext(ringP(x,z,R*.5),y-4,y+3,MO.brass)+`<path d="${poly(ringP(x,z,R,48))}${poly(inn)}" fill-rule="evenodd" style="fill:#aab6c3"/>`+pg(ringP(...at(o.outA+4,R*.9),4.500,12).map(q=>[q[0],y,q[1]]),"#fff");
    for(let i=0;i<3;i++){ const t=o.inA+i*120, tip=f(t-.01), a=at(t-34,R*.46), b=at(t-24,R*.56), c=at(t-1,tip-1.500), e=at(t-1,tip-R*.13), g=at(t-20,R*.4); s+=pg([a,b,c,e,g].map(q=>[q[0],y+4,q[1]]),o.push?"var(--sun)":"var(--sun-l)")+pg(ringP(...at(t-29,R*.47),3.400,10).map(q=>[q[0],y+5,q[1]]),"#2a313b"); }
    return s+ext(ringP(x,z,R*.24),y+4,y+12,MAT.steel)+pg(ringP(...at(o.inA+60,R*.37),4.500,12).map(q=>[q[0],y+4,q[1]]),"#fff")+face(x,z,R*.12,y+12,"#2a313b"); };
  ART.machine6Bike=(w,d,h,o)=>({drive,wheel:spokes,free}[o.view]||bike)(w,d,h,o); SIZE.machine6Bike=[290,70,165]; }
/* 자물쇠. view: "pin"(핀 자물쇠를 반으로 자른 모습), "key"(열쇠), "disc"(숫자 원판), "latch"(걸쇠), "elec"(전자 자물쇠) */
{ const D=Math.PI/180, INK="var(--line-art,#1d2736)", W=262, SH=110, AX=70, UPL=40, BR=["#f3d797","#dcb466","#ab7f2c"];
  const px=(i,n)=>W/2+(i-(n-1)/2)*(n>5?38:44), cutZ=c=>86-6*c;
  // 열쇠 윗선: 핀 자리마다 평평한 홈, 사이는 비탈
  const prof=cs=>{ const n=cs.length, p=[[16,46],[34,Math.min(88,cutZ(cs[0])+14)]]; cs.forEach((c,i)=>{ const x=px(i,n), z=cutZ(c); if(i) p.push([(px(i-1,n)+x)/2,Math.min(92,Math.max(z,cutZ(cs[i-1]))+9)]); p.push([x-6,z],[x+6,z]); }); p.push([W-12,92],[W+8,92]); return p.sort((a,b)=>a[0]-b[0]); };
  const topAt=(p,x)=>{ if(x<p[0][0]) return 0; for(let i=1;i<p.length;i++) if(x<=p[i][0]){ const [a,b]=p[i-1],[c,e]=p[i]; return b+(e-b)*(x-a)/Math.max(.01,c-a); } return 92; };
  // 핀마다 [아래 핀, 마스터 핀, 위 핀]의 [바닥, 꼭대기]와 선을 가로막는지
  const stack=o=>{ const p=o.cuts?prof(o.cuts):null, off=(1-(o.s??1))*200, n=o.L.length; return o.L.map((L,i)=>{ const b=Math.max(52,p?topAt(p,px(i,n)-off):0), m=(o.M||[])[i]||0, z=[b,b+L,b+L+m,b+L+m+UPL]; const seg=[[z[0],z[1],0],[z[1],z[2],1],[z[2],z[3],2]].filter(q=>q[1]-q[0]>.1); return {seg,bad:seg.some(q=>q[0]<SH-.6&&q[1]>SH+.6)}; }); };
  const keyArt=(cs,off,a,Y,m=MO.iron)=>{ const c=Math.cos(a*D), s=Math.sin(a*D), T=([x,z],t=0)=>[x+off,Y+(z-AX)*s+t*c,AX+(z-AX)*c-t*s], bl=[...prof(cs),[W+8,40],[30,40]], R=(x,z,r)=>ringP(x,z,r,26), body=[...bl]; let g="";
    const bow=R(W+50,AX-3,40), hole=R(W+58,AX-3,14), f=q=>q.map((u,i)=>{ const v=P(...u); return (i?"L":"M")+v[0].toFixed(1)+" "+v[1].toFixed(1); }).join("")+"Z"; g+=pg(body.map(q=>T(q,-5)),m[2])+`<path d="${f(bow.map(q=>T(q,-5)))}${f(hole.map(q=>T(q,-5)))}" fill-rule="evenodd" style="fill:${m[2]}"/>`; g+=pg(body.map(q=>T(q)),m[0])+`<path d="${f(bow.map(q=>T(q)))}${f(hole.map(q=>T(q)))}" fill-rule="evenodd" style="fill:${m[1]}"/>`+line([T([36,49]),T([W+4,49])],m[2],3); return g; };
  const pin=(w,d,h,o)=>{ const a=o.a||0, c=Math.cos(a*D), n=o.L.length, Y=d, st=stack(o), Z=z=>AX+(z-AX)*c, PW=n>5?16:20; let s=cube(0,0,0,W,d,196,BR)+onF(4,4,W-8,188,Y,"#e7c988",'class="k"');
    // 도는 통(실린더)과 앞쪽 반원
    s+=pg(Array.from({length:21},(_,i)=>{ const t=Math.PI/2+i*Math.PI/20; return [W,d+Math.cos(t)*40,AX+Math.sin(t)*40]; }),"#f8e6bb")+pg(Array.from({length:21},(_,i)=>{ const t=Math.PI/2+i*Math.PI/20; return [W,d+Math.cos(t)*30,AX+Math.sin(t)*30]; }),"#e8cb8a",NOL);
    s+=onF(8,30,W-8,80,Y,a>4?"#fbefd2":"#f8e6bb",""); s+=pg([[14,Y,Z(40)],[W,Y,Z(40)],[W,Y,Z(96)],[14,Y,Z(96)]],"#6b5630",NOL);
    if(!o.nopin) st.forEach((q,i)=>{ const x=px(i,n)-PW/2; s+=onF(x-1.500,SH,PW+3,78,Y,"#6b5630",NOL)+pg([[x-1.500,Y,Z(52)],[x+PW+1.500,Y,Z(52)],[x+PW+1.500,Y,Z(SH)],[x-1.500,Y,Z(SH)]],"#6b5630",NOL); });
    if(o.cuts) s+=keyArt(o.cuts,(1-(o.s??1))*200,a,Y+1,o.km?MAT[o.km]:MO.iron);
    if(!o.nopin) st.forEach((q,i)=>{ const x=px(i,n)-PW/2; let top=0; q.seg.forEach(([b,t,k])=>{ let u=b, v=t; if(a>4){ if(k===2){ u=SH; v=SH+t-b; } else if(t<=SH+1){ u=Z(b); v=Z(t); } else { u=SH; v=SH+t-b; } } if(k===2) top=v; const col=q.bad&&b<SH-.6&&t>SH+.6?"var(--bad)":["var(--sun)","#7fc7a0","#c3ccd6"][k]; const sharp=k===0?[[x,Y+2,v],[x+PW,Y+2,v],[x+PW,Y+2,u+Math.min(6,(v-u)*.4)],[x+PW*.65,Y+2,u],[x+PW*.35,Y+2,u],[x,Y+2,u+Math.min(6,(v-u)*.4)]]:[[x,Y+2,v],[x+PW,Y+2,v],[x+PW,Y+2,u],[x,Y+2,u]]; s+=pg(sharp,col)+line([[x+PW*.28,Y+2.500,u+8],[x+PW*.28,Y+2.500,v-3]].map(p=>[p[0],p[1],Math.max(u+1,p[2])]),"rgba(255,255,255,.6)",2.400); });
      const p=[]; for(let j=0;j<=10;j++) p.push([x+(j%2?PW-3:3),Y+2,top+1+(187-top)*j/10]); s+=line(p,INK,4)+line(p,"#eef2f6",2); });
    return s+line([[4,Y+3,SH],[W-4,Y+3,SH]],o.nopin||st.every(q=>!q.bad)?"#3b8152":"var(--bad)",3.200,'stroke-dasharray="9 6"'); };
  const key=(w,d,h,o)=>keyArt(o.cuts,-12,0,d*.6,o.m?MAT[o.m]:MO.iron);
  const disc3=(w,d,h,o)=>{ const n=o.dg.length, R=52, zc=62, Y=d-10, gap=w/n, all=o.dg.every((v,i)=>v===o.code[i]), dz=all?0:21, by=zc+R+dz; let s="";
    for(let i=0;i<n;i++){ const x=gap*(i+.5), off=(o.dg[i]-o.code[i])*36, p=[]; for(let k=0;k<=50;k++){ const t=(90-14-off-k*332/50)*D; p.push([x+Math.cos(t)*R,zc+Math.sin(t)*R]); } const q=(r,g)=>{ const t=(90-off+g)*D; return [x+Math.cos(t)*r,zc+Math.sin(t)*r]; }; p.push(q(R*.74,14),q(R*.74,-14)); s+=ext(p,10,Y,o.dg[i]===o.code[i]?MO.brass:MO.iron); for(let k=0;k<10;k++){ const t=(-90+(k-o.dg[i])*36)*D; s+=(k===o.dg[i]?pg(ringP(x+Math.cos(t)*R*.52,zc+Math.sin(t)*R*.52,8.500,18).map(q=>[q[0],Y+.3,q[1]]),"#fff"):"")+word(String(k),"F",x+Math.cos(t)*R*.52,Y+.5,zc+Math.sin(t)*R*.52,k===o.dg[i]?15:12,"#1c2940"); } s+=ext(ringP(x,zc,7),Y,Y+6,MAT.steel); }
    s+=cube(0,18,by+(all?2:0),w,16,16,all?MAT.green:MAT.steel); for(let i=0;i<n;i++){ const x=gap*(i+.5); s+=cube(x-7,18,by-15+(all?2:0),14,16,16,all?MAT.green:MAT.steel); } return s; };
  // 위에서 본 모양을 z로 세운 기둥
  const extZ=(p,z0,z1,m)=>{ let A=0; p.forEach((a,i)=>{ const b=p[(i+1)%p.length]; A+=a[0]*b[1]-b[0]*a[1]; }); const q=A<0?[...p].reverse():p; let s=""; q.map((a,i)=>[a,q[(i+1)%q.length]]).filter(([a,b])=>b[1]-a[1]-(b[0]-a[0])>.01).sort((u,v)=>u[0][0]+u[0][1]+u[1][0]+u[1][1]-v[0][0]-v[0][1]-v[1][0]-v[1][1]).forEach(([a,b])=>s+=pg([[...a,z0],[...b,z0],[...b,z1],[...a,z1]],-(b[0]-a[0])>b[1]-a[1]?m[1]:m[2])); return s+pg(q.map(a=>[...a,z1]),m[0]); };
  const latch=(w,d,h,o)=>{ const dy=o.dy, r=o.r, F=26, T=42, dw=MO.wood, fm=["#dfe6ee","#b7c3d1","#93a3b6"]; let s=extZ([[196,0],[290,0],[290,48],[196,48]],0,T,fm)+extZ([[196,48],[290,48],[290,78],[196,78]],0,F-8,["#4a5563","#76838f","#5f6b78"])+extZ([[232,48],[290,48],[290,78],[232,78]],F-8,T,fm);
    const bolt=o.dead?[[112-r,51+dy],[218-r,51+dy],[218-r,75+dy],[112-r,75+dy]]:[[112-r,50+dy],[186-r,50+dy],[212-r,76+dy],[112-r,76+dy]];
    const door=()=>{ let g=extZ([[0,24+dy],[180,24+dy],[180,102+dy],[0,102+dy]],0,F,dw)+onT(38,46+dy,142,34,F,"#5b4524",'class="k"'); if(!o.dead){ const p=[]; for(let i=0;i<=12;i++) p.push([42+(70-r)*i/12,63+dy+(i%2?9:-9),F+4]); g+=line(p,INK,6)+line(p,"#eef2f6",3.200); }
      return g+extZ(bolt,F,T,o.dead?MO.iron:MAT.sun)+extZ(Array.from({length:18},(_,i)=>{ const t=i*20*D; return [22+Math.cos(t)*12,63+dy+Math.sin(t)*12]; }),F,F+12,MAT.steel)+line([[22,63+dy,F+13],[22+Math.cos((o.turn||0)*D)*26,63+dy+Math.sin((o.turn||0)*D)*26,F+13]],INK,8)+line([[22,63+dy,F+13],[22+Math.cos((o.turn||0)*D)*26,63+dy+Math.sin((o.turn||0)*D)*26,F+13]],"#cfd6de",5); };
    const lip=extZ([[196,78],[290,78],[290,100],[196,100]],0,T,["#eef2f6","#b7c3d1","#93a3b6"]); return dy>26?s+lip+door():s+door()+lip; };
  const arcF=(x,z,r,a,b)=>Array.from({length:19},(_,i)=>{ const t=(a+(b-a)*i/18)*D; return [x+Math.cos(t)*r,arcF.Y,z+Math.sin(t)*r*1.15]; });
  const elec=(w,d,h,o)=>{ const Y=d, off=o.pw===0; arcF.Y=d+1; let s=cube(0,0,0,108,d,h,MAT.navy)+onF(12,h-46,84,32,Y,"#101a30",'class="k"')+word(o.text||"","F",54,Y+1,h-30,o.fs||17,o.ok?"#7fe0a4":o.st==="bad"?"#ff8d7c":"#cfe0f2"); if(o.who===2){ s+=pg(ringP(54,h-108,36,30).map(q=>[q[0],Y,q[1]]),"#1c2940"); for(let i=1;i<6;i++) s+=line(arcF(54,h-108-(i>3?3:0),i*5.600,205-i*4,-25+i*4),off?"#6b7280":"#7cc4ff",2.600); } else [1,2,3,4,5,6,7,8,9,"*",0,"#"].forEach((k,i)=>{ const x=15+(i%3)*28, z=h-78-Math.floor(i/3)*28; s+=onF(x,z,22,22,Y,off?"#8c949f":o.lit===k?"var(--sun)":"#dfe6ee",'class="k"')+word(String(k),"F",x+11,Y+1,z+11,13,"#1c2940"); });
    if(o.who===1) s+=cube(20,Y+8,h-128,70,4,46,MAT.acc)+onF(26,h-116,18,14,Y+12,"var(--sun)",'class="k"')+line([[52,Y+12.500,h-122],[82,Y+12.500,h-122]],"#fff",2.400); const t=o.t||0, x=124, gx=x+76, gz=88, R=27, tr=(1-t)*36; s+=cube(x,0,0,w-x-40,d-26,h,MAT.white)+onF(x+5,6,w-x-50,h-12,d-26,"#e4eaf1",'class="k"')+cube(x+8,d-26,h-62,44,22,40,off?MAT.off:MAT.acc)+word("모터","F",x+30,d-3.500,h-42,14,"#fff")+line([[x+52,d-14,h-42],[gx,d-14,h-42],[gx,d-14,gz+18]],INK,6)+line([[x+52,d-14,h-42],[gx,d-14,h-42],[gx,d-14,gz+18]],"#c3ccd6",3);
    s+=ext(gearPts(gx,gz,R,14,tr/R/D),d-22,d-8,MO.brass)+face(gx,gz,7,d-8,"#2a313b",""); const rk=[[x+8+tr,30]]; const n=11; for(let i=0;i<n;i++) rk.push([x+10+tr+i*12.100,52],[x+16+tr+i*12.100,60]); rk.push([x+10+tr+n*12.100,52],[w-46+tr,52],[w-46+tr,30]); return s+ext(rk,d-22,d-8,MO.iron); };
  ART.machine6Lock=(w,d,h,o)=>({key,disc:disc3,latch,elec}[o.view]||pin)(w,d,h,o); Object.assign(ART.machine6Lock,{stack,cutZ,SH}); SIZE.machine6Lock=[350,80,200]; }
/* 재봉틀. view: 없음(전체), "cut"(속), "loop"(고리가 실을 낚는 곳), "needle"(바늘 견주기), "feed"(톱니), "seam"(땀을 자른 모습), "time"(한 바퀴 시간표). th는 축의 각도(0 바늘이 맨 위) */
{ const D=Math.PI/180, INK="var(--line-art,#1d2736)", UP="#e39b2d", LO="#3f7fd0", th2=(p,c,w=3.4)=>line(p,INK,w+2.2)+line(p,c,w), m360=a=>((a%360)+360)%360;
  const CLOTH=["#f1d9dc","#dba9b0","#bd8790"], CLOTH2=["#dbe9d6","#adcaa3","#87a87d"], CREAM=["#ffffff","#e9edf2","#cdd5de"];
  const MOV={ tip:t=>45*(1+Math.cos(t*D)), hook:t=>90-2*(t-212), take:t=>{ t=m360(t); if(t<60) t+=360; return t<=290?.5+.5*Math.cos((t-60)/230*Math.PI):.5-.5*Math.cos((t-290)/130*Math.PI); }, feed:t=>{ const u=m360(t-290); return u<130?{y:.5-.5*Math.cos(u/130*Math.PI),z:Math.min(1,Math.sin(u/130*Math.PI)*1.6)}:{y:.5+.5*Math.cos((u-130)/230*Math.PI),z:-Math.min(1,Math.sin((u-130)/230*Math.PI)*1.6)}; } };
  const needle=(x,y,tip,top,eye,k=1)=>ext([[x-2.6*k,top],[x-2.6*k,tip+12*k],[x,tip],[x+2.6*k,tip+12*k],[x+2.6*k,top]],y-2,y+2,MO.rod)+pg(ringP(x,eye,1.700*k,10).map(q=>[q[0],y+2,q[1]]),"#1d2736",NOL);
  const whole=(w,d,h,o)=>{ const m=MAT.acc, t=o.th||0, tip=30+22*(1+Math.cos(t*D)), nx=62, ny=44, tk=MOV.take(t), hot=o.hot, H=(k,c)=>hot===k?"var(--bad)":c; let s=cube(0,0,0,w,d,34,CREAM);
    s+=onT(12,8,150,d-16,34,"#d5dbe2")+pg([[20,-6+6,35],[126,0,35],[126,d-6,35],[20,d-6,35]],hot==="cloth"?"var(--bad-l)":CLOTH[0]); const L=o.len||9, off=(m360(t)/360)*L; for(let y=ny-off-2;y>4;y-=L) s+=line([[nx,y,35.500],[nx,y-L*.62,35.500]],LO,2.600);
    s+=cube(214,18,34,66,54,96,CREAM)+onF(226,58,42,40,72,"#d3e3f3",'class="k"')+pg(ringP(247,78,13,20).map(q=>[q[0],72,q[1]]),"#fff")+line([[247,72.500,78],[247+Math.sin(.6)*10,72.500,78+Math.cos(.6)*10]],INK,2.400)+onF(228,44,38,7,72,"#c4ccd6",'class="k"');
    s+=cube(28,18,122,252,54,46,m)+cube(30,18,92,62,54,30,CREAM)+onF(110,136,120,16,72,"rgba(255,255,255,.35)")+cyl(150,44,168,12,24,["#f7d08c",UP,"#b9771c"])+disc(150,44,192,3,"#2a313b",NOL)+line([[138,48,186],[108,60,169],[88,72,166]],UP,2.200);
    const zt=106+tk*46; s+=onF(68,102,8,60,72,"#24303f",'class="k"')+cube(66,72,zt-4,12,5,8,hot==="take"?MAT.bad:MAT.steel)+pg(ringP(46,132,10,20).map(q=>[q[0],72,q[1]]),H("ten","#dfe6ee"))+pg(ringP(46,132,4,12).map(q=>[q[0],73,q[1]]),"#8a96a3");
    s+=th2([[88,72,166],[46,73,142],[46,73,122],[72,77,zt],[nx,60,94]],UP,1.800);
    s+=cube(nx-4,ny-4,tip+42,8,8,Math.max(2,92-tip-42),MAT.steel)+needle(nx,ny,tip,tip+42,tip+7)+line([[nx,60,92],[nx,ny+3,tip+8]],UP,1.800)+cube(nx+7,ny-3,38,4,6,54,MAT.steel)+pg([[nx-11,ny-10,38],[nx+13,ny-10,38],[nx+13,ny+14,38],[nx+3,ny+14,38],[nx+3,ny,38],[nx-3,ny,38],[nx-3,ny+14,38],[nx-11,ny+14,38]],"#cfd6de");
    if(hot==="feed") s+=onT(nx-10,ny+16,22,10,36,"var(--bad)",""); if(hot==="needle") s+=pg(ringP(nx,tip+20,17,24).map(q=>[q[0],ny+4,q[1]]),"none",'stroke-dasharray="4 4"'); s+=onF(24,8,76,20,d,hot==="hook"?"var(--bad)":"#c4ccd6",'class="k"');
    const cy=45,cz=146,R=q=>ringP(cy,cz,q,28); const yz=(p,x)=>p.map(q=>[x,q[0],q[1]]); s+=pg([...yz(R(27),280)],"#4a525d")+pg(yz(R(27),292),"#6a7480"); for(let i=0;i<3;i++){ const a=(-t+i*120)*D; s+=pg(yz(ringP(cy+Math.cos(a)*16,cz+Math.sin(a)*16,6,14),292),i?"#4a525d":"var(--sun)"); } return s+pg(yz(R(6),293),"#cfd6de"); };
  // 속 모습: 판 위 천, 아래 고리와 북(밑실)
  const cut=(w,d,h,o)=>{ const t=o.th, y=30, cx=120, cz=62, R=44, pl=120, tip=76+MOV.tip(t), eye=tip+12, tk=MOV.take(t), fd=MOV.feed(t), u=m360(t-212), ph=MOV.hook(t)*D, hp=[cx+Math.cos(ph)*(R+3),cz+Math.sin(ph)*(R+3)]; let s="";
    const end=u<8?null:u<90?hp:u<208?[cx+Math.sin((u-90)/118*Math.PI)*22,cz-R-3+(pl-cz+R+3)*(.5-.5*Math.cos((u-90)/118*Math.PI))]:null; if(end) s+=th2([[cx-3,y-20,pl],[end[0],y-20,end[1]]],UP);
    s+=ext(ringP(cx,cz,R-4,36),6,y-8,["#8b97a5","#6d7986","#596573"]); const a=[]; for(let i=0;i<=24;i++){ const v=ph+(i/24)*4.6; a.push([cx+Math.cos(v)*(R+(i===0?5:3)),cz+Math.sin(v)*(R+(i===0?5:3))]); } for(let i=24;i>=0;i--){ const v=ph+.16+(i/24)*4.4; a.push([cx+Math.cos(v)*(R-7),cz+Math.sin(v)*(R-7)]); }
    s+=ext(a,y-10,y-3,MO.iron)+pg([[hp[0],y-2.500,hp[1]],...[.12,.3].map(k=>[cx+Math.cos(ph+k)*(R+4),y-2.500,cz+Math.sin(ph+k)*(R+4)]),[cx+Math.cos(ph+.3)*(R-6),y-2.500,cz+Math.sin(ph+.3)*(R-6)]],"var(--bad)");
    s+=ext(ringP(cx,cz,27),y-8,y+2,MAT.steel)+pg(ringP(cx,cz,20).map(q=>[q[0],y+2,q[1]]),LO)+pg(ringP(cx,cz,7).map(q=>[q[0],y+3,q[1]]),"#dfe6ee")+th2([[cx+18,y+4,cz+8],[cx+16,y+4,cz+30],[cx+2,y+2,pl]],LO,2.800);
    if(end) s+=th2([[cx+3,y+8,pl],[end[0],y+8,end[1]]],UP);
    s+=cube(0,0,pl,cx-14,d,8,MAT.steel)+cube(cx+14,0,pl,w-cx-14,d,8,MAT.steel); const fy=(1-fd.y)*16, fz=pl+3+fd.z*7; for(const x of [cx-34,cx+22]) s+=cube(x,4+fy,fz-4,12,20,8,MO.brass);
    s+=cube(10,2,pl+9,w-20,d-4,5,CLOTH2)+cube(10,2,pl+14,w-20,d-4,5,CLOTH)+line([[cx,4,pl+20],[cx,y-8,pl+20]],UP,3.200,'stroke-dasharray="9 5"');
    const lv=[70,206+tk*52]; s+=ext(ringP(38,232,13),y-4,y+4,MAT.steel)+pg(ringP(38,232,5,12).map(q=>[q[0],y+4,q[1]]),"#8a96a3")+th2([[14,y+5,h-6],[34,y+5,244],[38,y+6,219],[lv[0],y+5,lv[1]]],UP)+ext([[cx+34,234],[cx+34,240],[lv[0]-6,lv[1]+4],[lv[0]-6,lv[1]-4]],y-6,y,o.hot==="take"?MAT.bad:MO.iron)+pg(ringP(lv[0],lv[1],5,14).map(q=>[q[0],y+1,q[1]]),"#fff");
    const back=th2(tip<pl?[[cx+4,y-5,pl+16],[cx+(u<30?4+Math.sin(u/30*Math.PI)*12:4),y-7,(pl+eye)/2],[cx,y-3,eye]]:[[cx,y-3,eye],[cx,y-9,pl+20]],UP);
    return s+back+cube(cx-9,y-9,tip+72,18,18,Math.max(4,h-tip-72),MAT.steel)+needle(cx,y,tip,tip+74,eye,1.8)+th2([[lv[0],y+5,lv[1]],[cx-6,y+10,Math.max(eye+50,196)],[cx,y+3,eye]],UP); };
  // 바늘이 조금 올라가면 뒤쪽 실이 불룩해져요. r: 올라온 거리(mm), hx: 고리 끝 자리(0~1), got: 낚았는지
  const loop=(w,d,h,o)=>{ const x=w*.5, y=d*.72, k=11, tip=16+o.r*k, eye=tip+30, pl=h-46, L=(pl-eye), sag=Math.sqrt(3*8*Math.max(0,o.r)/8)*k*1.3, hx=-10+o.hx*(w-16), ht=88, Y2=y-24; let s="";
    const bk=Array.from({length:13},(_,i)=>{ const q=i/12; return [x+4,y-4-sag*Math.sin(Math.PI*Math.min(1,q*1.05)),eye+L*q]; }); const pull=o.got?Math.max(0,hx-52-x):0; const P2=pull?bk.map((q,i)=>[q[0]+pull*Math.sin(Math.PI*i/12)**2,q[1],q[2]+(ht-q[2])*.25*Math.sin(Math.PI*i/12)]):bk;
    const hook=ext([[hx,ht],[hx-46,ht+13],[hx-120,ht+16],[hx-120,ht-20],[hx-46,ht-14]].map(([a,b])=>[Math.max(-24,a),b]),Y2-4,Y2+3,o.got?MAT.sun:MO.iron); const behind=o.got||sag>28;
    s+=cube(0,0,pl,w,d,9,MAT.steel)+cube(0,0,pl+9,w,d,11,CLOTH2)+cube(0,0,pl+20,w,d,11,CLOTH);
    return (behind?th2(P2,UP,5)+hook:hook+th2(P2,UP,5))+ext([[x-9,h],[x-9,tip+26],[x,tip],[x+9,tip+26],[x+9,h]],y-6,y+4,MO.rod)+line([[x,y+4.500,h-6],[x,y+4.500,eye]],"#8a96a3",7)+th2([[x,y+5,h],[x,y+5,eye]],UP,5)+pg(ringP(x,eye,5,14).map(q=>[q[0],y+5,q[1]]),"#1d2736")+s; };
  const two=(w,d,h,o)=>{ const z0=h*.42, T=14, y=d-8, drop=o.dn*158, one=(x,hand)=>{ const tip=z0+40-drop, top=tip+118, eye=hand?top-13:tip+17, u=z0+T; let s=cube(x-70,0,z0,140,d-16,T,CLOTH2)+(hand?"":cube(x-10,y-10,top-2,20,20,Math.max(3,Math.min(46,h-top)),MAT.steel));
      const nd=ext([[x-7,top],[x-7,tip+24],[x,tip],[x+7,tip+24],[x+7,top]],y-4,y+4,MO.rod)+pg(ringP(x,eye,3.800,12).map(q=>[q[0],y+4,q[1]]),"#1d2736"), Y=y+5; const hole=pg([[x-9,d-16,z0+T],[x+9,d-16,z0+T],[x+9,d-16,z0],[x-9,d-16,z0]],"#87a87d",NOL);
      const t=hand?(eye>u?[[x,Y,eye],[x+17,Y,Math.min(h-4,eye+22)],[x+34,Y,u+20],[x+50,Y-12,u+3]]:[[x,Y,eye],[x+12,Y,u],[x+34,Y,u+16],[x+50,Y-12,u+3]]):[[x+3,Y,Math.min(h-6,top+10)],[x,Y,eye]];
      return s+hole+(!hand&&eye<z0?th2([[x+8,y-5,u+2],[x+11,y-5,(z0+eye)/2],[x+2,y,eye]],UP):"")+nd+th2(t,UP,4)+(hand?"":""); }; return one(74,1)+one(w-74,0); };
  // 톱니: 네모난 길을 그리며 천을 밀어요
  const feed=(w,d,h,o)=>{ const f=MOV.feed(o.th), dn=o.drop?-9:0, L=o.len, pl=70, x0=w*.5, k=Math.floor((o.th-290)/360), u=o.th-290-k*360, sh=o.drop?0:(k+(u<130?f.y:1))*L, fx=x0-54+(f.y-.5)*L, tip=pl-34+MOV.tip(o.th)*.86, y=d*.66, e=d*.56; let s="";
    s+=ext([[fx+20,0],[fx+34,0],[fx+34,pl-24+f.z*7+dn],[fx+20,pl-24+f.z*7+dn]],y-14,y+2,MO.iron); const g=[[fx,pl-24]]; for(let i=0;i<9;i++) g.push([fx+i*12,pl-9],[fx+i*12+9,pl]); g.push([fx+108,pl-9],[fx+108,pl-24]); s+=ext(g.map(([a,b])=>[a,b+f.z*7+dn]),y-22,y+6,MO.brass);
    s+=cube(0,0,pl-7,x0-78,d*.7,8,MAT.steel)+cube(x0+78,0,pl-7,w-x0-78,d*.7,8,MAT.steel)+cube(0,0,pl+3,w,e,6,CLOTH2)+cube(0,0,pl+9,w,e,6,CLOTH); for(let i=0;i<40;i++){ const a=x0+6+((sh%L)+L)%L+i*L-0, b=a+L*.72; if(b>w-3||o.drop) break; s+=line([[a,e-7,pl+15.500],[b,e-7,pl+15.500]],UP,3.600); }
    for(let i=0;i<8;i++){ const a=((sh+i*44)%(w))+4; if(a<w-8) s+=onF(a,pl+10.500,3,3,e,"#fff"); }
    const foot=ext([[x0-52,pl+14],[x0+52,pl+14],[x0+66,pl+26],[x0+60,pl+28],[x0+48,pl+20],[x0+24,pl+20],[x0+24,h-30],[x0+14,h-30],[x0+14,pl+20],[x0-52,pl+20]],e-24,e-16,MAT.steel); return s+foot+cube(x0-5,y-9,tip+88,18,18,Math.max(4,h-tip-88),MAT.steel)+needle(x0+4,y,tip,tip+90,tip+8,1.6)+th2([[x0+4,y+3,tip+88],[x0+4,y+3,tip+8]],UP,2.400); };
  // 땀을 옆에서 자른 모습. kind 0 홈질, 1 두 줄 땀, 2 사슬땀. kz: 매듭이 놓인 높이(-1 아래, 0 가운데, 1 위), cut: 끊긴 자리
  const seam=(w,d,h,o)=>{ const n=o.n, L=o.L||(w-40)/n, z=16, T=17, y=d+1, k=z+T+(o.kz||0)*T*.96, top=z+2*T+4, bot=z-4, gap=o.cut?(o.kind===1?1:o.kind===0?3:99):0, c0=Math.floor(n/2)-(o.kind===0?1:0), dead=i=>gap&&i>=c0&&i<c0+gap, op=o.cut&&o.kind!==1; let s=cube(0,0,z,w,d,T,CLOTH2)+cube(0,0,z+T,w,d,T,CLOTH);
    if(op){ const a=20+c0*L, b=o.kind===0?a+3*L:w; s+=pg([[a,y,z+T],[(a+b)/2,y,z+T+(o.kind===0?5:7)],[b,y,z+T+(o.kind===0?0:7)],[b,y,z+T-(o.kind===0?0:7)],[(a+b)/2,y,z+T-5]],"#1d2736",NOL); }
    for(let i=0;i<n;i++){ if(dead(i)) continue; const a=20+i*L, b=a+L; s+=line([[a+2,d*.5,z+2*T+.5],[b-2,d*.5,z+2*T+.5]],UP,3);
      if(o.kind===0) s+=i%2?th2([[a,y,top],[a+3,y,bot],[b-3,y,bot],[b,y,top]],UP,4):th2([[a,y,top],[b,y,top]],UP,4);
      else if(o.kind===1){ const wv=o.loose?6:0; s+=th2([[a,y,k-1],[a+2,y,bot],[a+L/2,y,bot-(o.loose===2?7:0)],[b-2,y,bot],[b,y,k-1]],LO,4)+th2([[a,y,k+1],[a+3,y,top],[a+L/2,y,top+(o.loose===1?7:0)],[b-3,y,top],[b,y,k+1]],UP,4)+pg(ringP(a,k,4.500,12).map(q=>[q[0],y,q[1]]),"#fff"); if(i===n-1||dead(i+1)) s+=pg(ringP(b,k,4.500,12).map(q=>[q[0],y,q[1]]),"#fff"); }
      else s+=th2([[a,y,top],[b-3,y,top],[b-2,y,bot]],UP,4)+th2([[a+2,y,top],[a+3,y,bot],[a+L*.5,y,bot-7],[b+2,y,bot-7],[b+4,y,bot],[a+L*.5,y,bot+0]],UP,4); }
    if(o.cut) s+=th2(o.kind===1?[[20+c0*L,y,top+2],[20+c0*L+5,y,top+13]]:[[20+c0*L,y,top],[20+c0*L+8,y,top+15],[20+c0*L+17,y,top+9]],UP,4); return s; };
  const time=(w,d,h,o)=>{ const R=[["바늘",[[0,94,"위",0],[94,266,"천 속",1],[266,360,"",0]]],["고리",[[212,302,"실 낚기",1]]],["실채기",[[290,360,"당기기",1],[0,60,"",1]]],["톱니",[[290,360,"천 밀기",1],[0,60,"",1]]]], x0=72, W=w-x0-12, g=(h-26)/4, X=t=>x0+W*t/360; let s=cube(0,0,0,w,d,h,CREAM);
    R.forEach(([n,q],i)=>{ const z=h-20-(i+1)*g+6; s+=word(n,"F",38,d,z+g*.36,16,"#1c2940")+onF(x0,z,W,g*.72,d,"#dde3ea"); q.forEach(([a,b,t,on])=>{ const live=o.th>=a&&o.th<b&&on; s+=onF(X(a),z,X(b)-X(a),g*.72,d,on?(live?"var(--sun)":"#a9b9ca"):"#eef2f6",'class="k"')+(t?word(t,"F",(X(a)+X(b))/2,d,z+g*.36,X(b)-X(a)<70?13.500:15.500,on?"#1c2940":"#6d7986"):""); }); });
    [0,90,180,270].forEach(t=>s+=word(t+"°","F",X(t)+(t?0:8),d,h-12,12,"#6d7986")); return s+line([[X(o.th),d+1,4],[X(o.th),d+1,h-20]],"var(--bad)",3.200); };
  ART.machine6Sew=(w,d,h,o)=>({cut,loop,needle:two,feed,seam,time}[o.view]||whole)(w,d,h,o); ART.machine6Sew.MOV=MOV; SIZE.machine6Sew=[300,90,200]; }
/* 세탁기. view: 없음(드럼 세탁기 앞모습), "top"(통돌이 속), "drum"(드럼을 크게), "tub"(매달린 통), "tube"(물 높이 재는 관), "cup"(헹굼물) */
{ const D=Math.PI/180, INK="var(--line-art,#1d2736)", CC=["#e8836f","#f2bd55","#7fb6e8","#8fcf9f","#b79be0","#f3f5f8"], WHITE=["#ffffff","#e9edf2","#cdd5de"], WAT="rgba(92,160,226,.62)";
  const blob=(x,z,r,rot,c,Y)=>pg(Array.from({length:18},(_,i)=>{ const t=i*20*D, q=r*(1+.17*Math.sin(3*t+c)+.1*Math.cos(2*t+c*2)); return [x+Math.cos(t+rot*D)*q,Y,z+Math.sin(t+rot*D)*q]; }),CC[c%6])+line([[x-Math.cos(rot*D)*r*.45,Y,z-Math.sin(rot*D)*r*.45],[x,Y,z+r*.12],[x+Math.cos(rot*D)*r*.45,Y,z+Math.sin(rot*D)*r*.45]],"rgba(29,39,54,.45)",1.500);
  const chord=(x,z,R,k,Y,c)=>{ if(k<=0) return ""; const zz=-R+2*R*Math.min(.98,k), t=Math.asin(zz/R), p=[]; for(let i=0;i<=20;i++){ const u=Math.PI-t+(Math.PI+2*t)*i/20; p.push([x+Math.cos(u)*R,Y,z+Math.sin(u)*R]); } return pg(p,c,NOL)+line([p[0],p.at(-1)],"#d6eafc",2.200); };
  // 드럼 속: a 도는 각도(시계 방향이 +), cl [[x,z,돌림,색],…] (반지름을 1로 본 자리), water 0~1
  const inside=(x,z,R,o,Y)=>{ const a=-(o.a||0); let s=face(x,z,R,Y,"#aebac7",""); for(const [q,n] of [[.9,20],[.62,13],[.34,7]]) for(let i=0;i<n;i++){ const t=(a+i*360/n+q*30)*D; s+=face(x+Math.cos(t)*R*q,z+Math.sin(t)*R*q,R*.028,Y,"#5d6b7b"); }
    for(let i=0;i<3;i++){ const t=(a+i*120)*D, at=(u,r)=>[x+Math.cos(t+u)*r,Y,z+Math.sin(t+u)*r]; s+=pg([at(-.2,R*.985),at(-.07,R*.76),at(.07,R*.76),at(.2,R*.985)],i?"#dfe6ee":"var(--sun)"); }
    s+=chord(x,z,R,o.water||0,Y,WAT); for(const [u,v,r,c] of o.cl||[]) s+=blob(x+u*R,z+v*R,R*(o.size||.19),r,c,Y); if(o.ring) for(let i=0;i<22;i++){ const t=(a+i*360/22)*D, q=1-.13*(1+.25*Math.sin(i*2.1)); s+=blob(x+Math.cos(t)*R*q,z+Math.sin(t)*R*q,R*.135,i*16,i,Y); }
    if(o.lump) { const t=(a-90)*D; for(const [u,q,c] of [[-.24,.8,0],[.2,.8,2],[0,.68,1]]) s+=blob(x+Math.cos(t+u)*R*q,z+Math.sin(t+u)*R*q,R*.2*Math.sqrt(o.lump),40*c,c,Y); } return s; };
  const ann=(x,z,R,r,Y,c)=>{ const f=p=>p.map((q,i)=>{ const v=P(q[0],Y,q[1]); return (i?"L":"M")+v[0].toFixed(1)+" "+v[1].toFixed(1); }).join("")+"Z"; return `<path d="${f(ringP(x,z,R,44))}${f(ringP(x,z,r,44))}" fill-rule="evenodd" style="fill:${c}"/>`; };
  const front=(w,d,h,o)=>{ const x=w/2+(o.dx||0), z=h*.42, R=w*.3; let s=cube(8,8,0,w-16,d-12,8,MAT.navy)+cube(0,0,8,w,d,h-8,o.m?mat(o):WHITE)+onF(8,h*.82,w*.34,h*.13,d,"#e4eaf1",'class="k"')+line([[w*.13,d+.5,h*.855],[w*.3,d+.5,h*.855]],"#8a96a3",3)+onF(w*.62,h*.835,w*.32,h*.1,d,"#1c2940",'class="k"')+word(o.text||"","F",w*.78,d+.5,h*.885,o.fs||15,"#7fe0a4")+pg(ringP(w*.51,h*.885,h*.042,20).map(q=>[q[0],d+.5,q[1]]),MAT.steel[0]);
    s+=ext(ringP(x,z,R*1.24,40),d,d+7,["#eef2f6","#c3ccd6","#98a4b1"])+inside(x,z,R,o,d+7)+ann(x,z,R*1.24,R,d+7.500,"#dfe6ee"); return s+ext([[x+R*1.05,z-11],[x+R*1.2,z-11],[x+R*1.2,z+11],[x+R*1.05,z+11]],d+7,d+12,MAT.navy)+line([[x-R*.62,d+8,z+R*.5],[x-R*.25,d+8,z+R*.76]],"rgba(255,255,255,.8)",5); };
  const drum=(w,d,h,o)=>{ const x=w/2, z=h/2, R=w*.4; let s="";
    if(o.spin) for(let i=0;i<16;i++){ const t=(-(o.a||0)+i*22.5+7)*D, k=((o.a*1.7+i*37)%100)/100, r1=R*(1.06+k*.12), r2=r1+R*(.03+.07*o.spin), sw=-.12*o.spin; s+=line([[x+Math.cos(t)*r1,d,z+Math.sin(t)*r1],[x+Math.cos(t+sw)*r2,d,z+Math.sin(t+sw)*r2]],"#4c97dc",3.400); }
    s=ext(ringP(x,z,R*1.05,44),0,d-6,MO.iron)+s+inside(x,z,R,o,d-6)+ann(x,z,R*1.05,R,d-5.500,"#dfe6ee"); if(o.path) s+=line(o.path.map(([u,v])=>[x+u*R,d-4,z+v*R]),"var(--bad)",3,'stroke-dasharray="7 6"'); if(o.hot) s+=blob(x+o.hot[0]*R,z+o.hot[1]*R,R*(o.size||.19),o.hot[2],0,d-3)+pg(ringP(x+o.hot[0]*R,z+o.hot[1]*R,R*.27,24).map(q=>[q[0],d-2,q[1]]),"none",'stroke-dasharray="5 4" style="stroke:var(--bad)"'); return s; };
  const spring2=(x,z0,z1,y)=>{ const n=9, p=[[x,y,z0]]; for(let i=1;i<n;i++) p.push([x+(i%2?7:-7),y,z0+(z1-z0)*i/n]); p.push([x,y,z1]); return line(p,INK,5.500)+line(p,"#dfe6ee",2.800); };
  const tub=(w,d,h,o)=>{ const dx=o.dx||0, dz=o.dz||0, x=w/2+dx, z=h*.47+dz, R=w*.29, Y=d-10; let s=pg([[0,0,0],[w,0,0],[w,0,h],[0,0,h]],"#dbe2ea")+cube(0,0,0,w,d,9,MAT.steel);
    s+=pg([[0,0,h],[0,d,h],[0,d,9],[0,0,9]],"#c5cfda"); for(const k of [-1,1]) s+=line([[w/2+k*w*.3,Y,9],[x+k*R*.62,Y,z-R*.86]],INK,13)+line([[w/2+k*w*.3,Y,9],[(w/2+k*w*.3+x+k*R*.62)/2,Y,(9+z-R*.86)/2]],"#466a93",9.500)+line([[(w/2+k*w*.3+x+k*R*.62)/2,Y,(9+z-R*.86)/2],[x+k*R*.62,Y,z-R*.86]],"#eef2f6",5);
    s+=ext(ringP(x,z,R*1.2,44),12,Y-4,["#eef2f6","#b9c5d2","#8f9dac"])+inside(x,z,R,o,Y-3)+ann(x,z,R*1.2,R,Y-2.500,"#cfd8e2"); if(o.block) s+=ext([[x-R*.75,z+R*1.12],[x+R*.75,z+R*1.12],[x+R*.6,z+R*1.48],[x-R*.6,z+R*1.48]],Y-30,Y+3,["#d3d0c8","#a9a59b","#827e75"]);
    for(const k of [-1,1]) s+=spring2(w/2+k*w*.36,z+R*.72,h-8,Y).replace(/$/,"")+line([[w/2+k*w*.36,Y,z+R*.72],[x+k*R*1.02,Y,z+R*.6]],INK,5);
    return s+line([[0,d,9],[0,d,h],[w,d,h],[w,d,0]],INK,2.200)+line([[0,0,h],[w,0,h],[w,d,h]],INK,2.200)+line([[w,0,h],[w,0,9]],INK,1.200); };
  const topw=(w,d,h,o)=>{ const x=w/2, y=d/2, r=Math.min(w,d)*.4, z0=26, H=h*.7, a=o.a||0, wz=z0+H*(o.water||0); let s=cube(0,0,0,w,d,z0-8,WHITE)+pg([[0,0,z0-8],[w,0,z0-8],[w,0,z0+H+14],[0,0,z0+H+14]],"#e2e8ef")+pg([[0,0,z0-8],[0,d,z0-8],[0,d,z0+H+14],[0,0,z0+H+14]],"#cfd8e2");
    const [px,pz]=P(x,y,0), rx=r*RX, ry=r*RY, f=v=>v.toFixed(1); s+=`<path d="M${f(px-rx)} ${f(pz-z0-H)}V${f(pz-z0)}A${f(rx)} ${f(ry)} 0 0 0 ${f(px+rx)} ${f(pz-z0)}V${f(pz-z0-H)}Z" style="fill:#b4c0cd"/>`+disc(x,y,z0,r,"#8d9bab");
    for(let i=0;i<4;i++){ const t=(a+i*90)*D, n=.22; s+=pg([[x+Math.cos(t-n)*9,y+Math.sin(t-n)*9,z0+12],[x+Math.cos(t)*r*.82,y+Math.sin(t)*r*.82,z0+5],[x+Math.cos(t+n)*r*.7,y+Math.sin(t+n)*r*.7,z0+3]],i?"#dfe6ee":"var(--sun)"); } s+=cyl(x,y,z0+3,9,12,MAT.steel);
    const L=[]; for(let i=0;i<7;i++){ const t=(a*.6+i*51.4)*D, q=r*(.42+.24*(i%2)), z=z0+16+(wz-z0-30)*(.5+.5*Math.sin(t*1.3+i)); L.push([x+Math.cos(t)*q,y+Math.sin(t)*q,z,i,t]); } L.sort((u,v)=>u[0]+u[1]-v[0]-v[1]).forEach(([u,v,z,i,t])=>{ const [m,n]=P(u,v,z); s+=`<ellipse cx="${f(m)}" cy="${f(n)}" rx="15" ry="10" transform="rotate(${f(t/D%360)} ${f(m)} ${f(n)})" style="fill:${CC[i%6]}"/>`; });
    if(o.water) s+=`<path class="n" d="M${f(px-rx)} ${f(pz-wz)}V${f(pz-z0)}A${f(rx)} ${f(ry)} 0 0 0 ${f(px+rx)} ${f(pz-z0)}V${f(pz-wz)}A${f(rx)} ${f(ry)} 0 0 1 ${f(px-rx)} ${f(pz-wz)}Z" style="fill:rgba(92,160,226,.32)"/>`+disc(x,y,wz,r,"rgba(150,200,245,.5)")+[.35,.6,.82].map((k,i)=>{ const p=Array.from({length:14},(_,j)=>{ const t=(a+i*110+j*13)*D; return [x+Math.cos(t)*r*k,y+Math.sin(t)*r*k,wz+1]; }); return line(p,"#fff",2.200,'stroke-opacity=".8"'); }).join("");
    s+=`<ellipse class="i" cx="${f(px)}" cy="${f(pz-z0-H)}" rx="${f(rx)}" ry="${f(ry)}" style="fill:none;stroke-width:3"/><path class="i" d="M${f(px-rx)} ${f(pz-z0-H)}V${f(pz-z0)}M${f(px+rx)} ${f(pz-z0-H)}V${f(pz-z0)}" style="fill:none;stroke-width:1.600"/>`; return s+cube(0,0,z0+H+14,w,24,20,WHITE)+onF(w*.55,z0+H+19,w*.35,11,24,"#1c2940",'class="k"'); };
  // 물 높이 재기: lv 물 높이(cm), top 목표(cm), leak 관이 샘
  const tube=(w,d,h,o)=>{ const k=6.2, z0=26, W=134, Y=d, wz=z0+o.lv*k, on=o.on, pr=o.leak?0:Math.min(1,o.lv/30), tx=W+34, up=z0+34*k; let s=cube(0,0,0,tx+36,d,8,MAT.steel)+cube(0,0,z0-8,W,d,8,MAT.steel);
    s+=pg([[0,0,z0-8],[W,0,z0-8],[W,0,z0+215],[0,0,z0+215]],"#d3dce6")+(o.lv>0?cube(3,3,z0,W-6,d-3,o.lv*k,["#a9d2f6","rgba(92,160,226,.75)","rgba(60,122,190,.75)"]):"")+line([[0,Y,z0],[0,Y,z0+215]],INK,3)+line([[W,Y,z0],[W,Y,z0+215],[W,0,z0+215]],INK,3)+line([[0,Y,z0+215],[0,0,z0+215],[W,0,z0+215]],INK,2);
    for(let c=0;c<=30;c+=10) s+=line([[4,Y+.5,z0+c*k],[16,Y+.5,z0+c*k]],INK,2)+word(c+"cm","F",36,Y+1,z0+c*k+(c?0:6),13,"#1c2940"); s+=line([[W-52,Y+1,z0+o.goal*k],[W-4,Y+1,z0+o.goal*k]],"var(--bad)",4);
    // 관: 아래는 물, 위는 갇힌 공기
    const wt=o.leak?wz:z0+o.lv*k*.16, pipe=(p,c,q)=>line(p,c,q), full=[[W-2,Y,z0+8],[tx,Y,z0+8],[tx,Y,up]]; s+=pipe(full,INK,17)+pipe(full,o.leak?"#e9edf2":`rgba(${255-pr*20},${226-pr*70},${170-pr*90},1)`,13)+(o.lv>0?pipe([[W-2,Y,z0+8],[tx,Y,z0+8],[tx,Y,Math.max(z0+9,Math.min(up-10,wt+8))]],"#5ca0e2",13):""); if(o.leak) s+=line([[tx+8,Y,z0+150],[tx+22,Y,z0+156]],"var(--bad)",3)+line([[tx+8,Y,z0+144],[tx+24,Y,z0+143]],"var(--bad)",3);
    const mz=up+4+pr*13; s+=cube(tx-34,Y-26,up,68,26,46,MAT.white)+onF(tx-27,up+6,54,34,Y,"#24303f",'class="k"')+line([[tx-27,Y+1,up+8],[tx-14,Y+1,mz+3],[tx+14,Y+1,mz+3],[tx+27,Y+1,up+8]],"var(--sun)",4)+line([[tx,Y+1,mz+4],[tx,Y+1,mz+12]],"#dfe6ee",4)+pg(ringP(tx+17,up+32,4.500,12).map(q=>[q[0],Y+1,q[1]]),on?"#5fe08a":"#ffc94d");
    if(!on) s+=line([[W*.34,Y*.5,h-4],[W*.34,Y*.5,wz+2]],"#4c97dc",9)+line([[W*.34,Y*.5,h-4],[W*.34,Y*.5,wz+2]],"#a9d2f6",4,'stroke-dasharray="14 9"'); s+=cube(W*.34-14,Y*.5-10,h-22,28,20,22,on?MAT.green:MAT.acc); return s; };
  const cup=(w,d,h,o)=>{ const n=o.n, r=rngC(7+(o.k||0)); let s=cube(3,3,0,w-6,d-6,h*.72,[`rgba(150,200,245,.5)`,"rgba(110,170,230,.42)","rgba(80,140,205,.45)"]); for(let i=0;i<n;i++) s+=pg(ringP(9+r()*(w-18),9+r()*(h*.72-18),4.300,10).map(q=>[q[0],d-2,q[1]]),"var(--sun)"); const e=[[0,d,h],[0,d,0],[w,d,0],[w,d,h]]; return s+line(e,INK,2.200)+line([[w,d,0],[w,0,0],[w,0,h]],INK,1.800)+pg([[0,0,h],[w,0,h],[w,d,h],[0,d,h]],"rgba(255,255,255,.25)"); };
  const rngC=q=>()=>{ q=(q*16807+11)%2147483647; return q/2147483647; };
  ART.machine6Wash=(w,d,h,o)=>({top:topw,drum,tub,tube,cup}[o.view]||front)(w,d,h,o); SIZE.machine6Wash=[190,110,220]; }

const BIKE=(()=>{
  const G=9.8, F=44, RT=[34,22,16,11], AROUND=2.1, RW=AROUND/2/Math.PI, CR=.17, MASS=75, DEG=Math.PI/180, per=t=>F/t*AROUND;
  const pushKg=(slope,t)=>MASS*G*(Math.sin(Math.atan(slope/100))+.005)*RW*(F/t)/CR/G;             // 두 페달에 고르게 준다고 본 평균 힘
  const VC=Math.sqrt(G*1/1.6), CDA=[.5,.32], air=(v,p)=>.5*1.2*CDA[p]*v**3, roll=v=>.005*MASS*G*v;
  const body=b=>b?{lf:.68,h:1}:{lf:.6,h:1.1}, limit=b=>{ const q=body(b); return q.lf/q.h; }, front=(a,b)=>{ const q=body(b); return (1-q.lf+a*q.h); };
  const SP=32, tens=(kg,pre,turn)=>{ const w=[], s=[]; for(let i=0;i<SP;i++){ let u=((turn+i*360/SP+90)%360+540)%360-180; w.push(Math.exp(-((u/17)**2))); s.push(Math.cos(u*DEG)); } const k=w.reduce((a,v,i)=>a+v*s[i],0); return w.map(v=>Math.max(0,1-kg*v/k/pre)); };
  const bk=(o={},x=0,y=0)=>part("machine6Bike","bike",x,y,o), at=(b,x,y,z)=>[b.x+x,b.y+y,b.z+z];
  const tag=(id,p,text,to,tone="mute")=>({L:{id,x:p[0],y:p[1],z:p[2],dy:0,text,tone},W:{over:1,tone:"mute",p:[p,to]}});
  const until=S=>{ const d=S.until?performance.now()-S.until:-1; if(d>0) S.until=0; return d>0&&d<900; };
  const reset=S=>{ S.t=0; S.ph=4*DEG; S.w=0; S.log=[4]; S.down=0; };
  return {id:"bike",title:"자전거",sub:"다리 힘을 바퀴로 옮기고, 넘어지지 않고, 멈추는 방법이에요.",legend:SIM,key:"체인 기어비 스프로킷 변속기 바퀴살 프리휠 공기저항 균형 브레이크",
    init:()=>({step:0,pd:0,wh:0,dist:0,r:1,slope:6,g:0,kg:40,pre:0,turn:0,v:15,lock:0,dec:6,back:0,kmh:25,pose:0,mode:0,ai:0,ao:0,click:0,t:0,ph:4*DEG,w:0,log:[4],down:0,until:0}),
    enter:S=>{ S.until=[0,7].includes(S.step)?performance.now()+4000:0; S.pd=S.wh=S.dist=S.turn=S.ai=S.ao=S.click=S.mode=0; S.r=1; S.g=S.step===2?0:S.g; reset(S); },
    changed:(S,k)=>{ if(k==="v"||k==="lock") reset(S); },
    acts:{spin:(S,dt)=>{ if(until(S)) return false; S.pd+=dt*80; S.dist+=dt*80/360*2*AROUND; },
      drive:(S,dt)=>{ S.pd+=dt*120; }, climb:(S,dt)=>{ const p=dt*90; S.pd+=p; S.dist+=p/360*per(RT[S.g]); },
      wheel:(S,dt)=>{ S.turn-=dt*40; }, ride:(S,dt)=>{ if(S.down||S.t>5) return false; for(let i=0;i<5;i++){ const v=S.v/3.6, k=S.lock?0:1.6, q=dt/5; S.w+=(G*Math.sin(S.ph)-v*v*k*S.ph-.45*v*k*S.w)*q; S.ph+=S.w*q; } S.t+=dt; S.dist+=dt*S.v/3.6; S.pd+=dt*S.v*8; S.log.push(S.ph/DEG); if(Math.abs(S.ph)>38*DEG){ S.ph=Math.sign(S.ph)*62*DEG; S.down=1; return false; } }, nudge:reset,
      wind:(S,dt)=>{ S.dist+=dt*S.kmh/3.6*.35; S.pd+=dt*S.kmh*8; },
      free:(S,dt)=>{ if(until(S)) return false; const da=dt*[110,0,-70][S.mode], fr=dt*(S.mode?110:0), P=15; if(S.mode===0){ const g=((S.ao-S.ai)%P+P)%P, m=Math.max(0,da-g); S.ai+=da; S.ao+=m; } else { const a=Math.floor((S.ao-S.ai)/P+1e-6); S.ai+=da; S.ao+=fr; S.click+=Math.floor((S.ao-S.ai)/P+1e-6)-a; } }},
    goals:[["체인이 힘을 옮기는 길",0],["기어비로 가는 거리",1],["언덕에서 가벼운 기어",2],["바퀴살이 버티는 법",3],["넘어지지 않는 까닭",4],["브레이크와 앞으로 쏠림",5],["공기가 막는 힘",6],["페달 따로 바퀴 따로",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["페달",(S.pd/360).toFixed(1)+"바퀴",0],["뒷바퀴",(S.pd/180).toFixed(1)+"바퀴",1],["간 거리",(S.pd/180*AROUND).toFixed(1)+"m",1]];
      if(s===1) return [["기어비",(F/RT[S.r]).toFixed(1),0],["페달 한 바퀴",per(RT[S.r]).toFixed(1)+"m",1],["뒷바퀴",(F/RT[S.r]).toFixed(1)+"바퀴",0]];
      if(s===2) return [["언덕",S.slope+"%",0],["페달을 미는 힘",`약 ${pushKg(S.slope,RT[S.g]).toFixed(0)}kg 무게`,1]];
      if(s===3) return [["바퀴에 실린 무게",S.kg+"kg",0],["가장 느슨한 살",Math.round(Math.min(...tens(S.kg,[100,30][S.pre],S.turn))*100)+"%",1]];
      if(s===4) return [["빠르기",`시속 ${S.v}km`,0],["기울기",Math.abs(S.ph/DEG).toFixed(0)+"°",1]];
      if(s===5){ const f=Math.min(1,front(S.dec/10,S.back)); return [["앞바퀴가 받는 몫",Math.round(f*100)+"%",1],["뒷바퀴가 받는 몫",Math.round((1-f)*100)+"%",0]]; }
      if(s===6){ const v=S.kmh/3.6; return [["공기를 가르는 데",num(air(v,S.pose))+"W",1],["바퀴가 구르는 데",num(roll(v))+"W",0]]; }
      return [["페달",["앞으로","멈춤","뒤로"][S.mode],0],["딸깍",S.click+"번",1]]; },
    steps:[
      {n:"힘의 길",k:"직접 해보기",h:"발에서 바퀴까지 따라가 봐요",auto:["spin",16],
       b:`<p>페달을 밟으면 앞 톱니가 돌고, <b>체인</b>이 뒤 톱니를 당겨 뒷바퀴를 굴려요. 체인은 두 톱니의 이를 똑같은 수만큼 넘겨요.</p>`,
       c:S=>ctl(playBtn("spin","페달 돌리기",16)+GAP+range("페달 각도","pd",Math.round(S.pd%720),0,720,5,Math.round(S.pd%360)+"°","처음","두 바퀴"))+`<p>앞 톱니 44개, 뒤 톱니 22개예요. 앞이 한 바퀴 돌면 이 44개가 넘어가니 뒤는 <b>두 바퀴</b> 돌아요.</p>`,
       r:`기름을 잘 친 체인은 힘의 95% 넘게를 바퀴로 전해요. 녹슬거나 흙이 끼면 더 많이 잃어요.`,
       scene:S=>{ const b=bk({pedal:Math.round(S.pd%360*10)/10,wheel:Math.round(S.pd*2%360*10)/10,go:Math.round(S.pd/180*AROUND*141%5200),hot:1}), a=tag("t1",at(b,20,60,185),"뒤 톱니 22개",at(b,66,44,62)), c=tag("t2",at(b,220,70,10),"앞 톱니 44개",at(b,146,46,44)); return {B:[b],L:[a.L,c.L],W:[a.W,c.W],V:[at(b,0,0,200)]}; }},
      {n:"기어 고르기",k:"직접 해보기",h:"뒤 톱니가 작으면 멀리 가요",
       b:`<p>앞 톱니 수를 뒤 톱니 수로 나눈 값이 <b>기어비</b>예요. 뒤 톱니를 바꾸면 페달 한 바퀴에 가는 거리가 달라져요.</p>`,
       c:S=>ctl(picks("뒤 톱니","r",RT.map(t=>t+"개"),S.r)+GAP+playBtn("drive","돌려 보기",16))+`<p>44 ÷ ${RT[S.r]} = ${(F/RT[S.r]).toFixed(2)}, 바퀴 둘레 2.1m를 곱하면 <b>${per(RT[S.r]).toFixed(1)}m</b>예요. 1분에 70번 돌리면 시속 ${(per(RT[S.r])*70*60/1000).toFixed(0)}km로 가요.</p>`,
       r:`체인을 옆 톱니로 옮겨 주는 장치가 변속기예요. 돌고 있어야 체인이 잘 옮겨 가요.`,
       scene:S=>{ const b=part("machine6Bike","bike",-10,-110,{view:"drive",w:370,d:60,h:200,pedal:Math.round(S.pd%360*10)/10*1,R:RT[S.r]}), B=RT.map((t,i)=>({...part("bar","run"+i,0,55+i*46,{w:per(t)*36,d:24,h:12,m:i===S.r?"sun":"steel"}),x:-190})); return {B:[b,...B],L:[...B.map((q,i)=>({id:"r"+i,x:q.x+q.w+44,y:q.y+12,z:6,dy:0,text:`${RT[i]}개 ${per(RT[i]).toFixed(1)}m`,tone:i===S.r?"sun":"mute"}))]}; }},
      {n:"언덕",k:"직접 해보기",h:"가벼운 기어는 힘을 덜어 줘요",
       b:`<p>언덕에서는 몸과 자전거의 무게(모두 75kg)까지 끌어올려요. 기어를 바꿔 보세요.</p>`,
       c:S=>{ const k=pushKg(S.slope,RT[S.g]); return ctl(range("언덕","slope",S.slope,0,12,1,S.slope+"%","평지","가파름")+GAP+picks("뒤 톱니","g",RT.map(t=>t+"개"),S.g)+GAP+playBtn("climb","올라가기",16))+`<p>페달을 평균 <b>${k.toFixed(0)}kg</b> 무게로 밀어요. 한 바퀴에 ${per(RT[S.g]).toFixed(1)}m 가니, 가벼울수록 <b>더 많이</b> 돌려야 해요.${k>45?" 오래 버티기 어려운 힘이에요.":k>25?" 꽤 힘들어요.":" 할 만해요."}</p>`; },
       scene:S=>{ const v=RT.map(t=>pushKg(S.slope,t)), tl=Math.atan(S.slope/100)/DEG, b=bk({h:290,rider:1,tilt:Math.round(tl*10)/10,up:S.slope?9:0,pedal:Math.round(S.pd%360*10)/10,wheel:Math.round(S.pd*F/RT[S.g]%360),go:Math.round(S.dist*141),R:RT[S.g]},-90,-70), B=chart(v,{x:-30,y:125,sp:118,w:46,d:46,unit:2.1,id:"pf",lag:0,tone:i=>i===S.g?(v[i]>45?"bad":"sun"):"steel"}); return {B:[b,...B],L:B.flatMap((q,i)=>[above(q,v[i].toFixed(0)+"kg",{tone:i===S.g?"sun":"mute"}),under(q,RT[i]+"개")]),V:[[206,125,150]]}; }},
      {n:"바퀴살",k:"직접 해보기",h:"가는 살이 어떻게 버틸까요?",legend:"살 32개, 무게가 바닥 쪽 살에 몰린다고 본 간단한 모형이에요.",
       b:`<p>가는 철사는 누르면 휘지만 당기면 아주 세요. 그래서 살을 처음부터 <b>팽팽하게 당겨</b> 놓아요. 무게가 실리면 바닥 쪽 살이 조금 느슨해질 뿐이에요.</p>`,
       c:S=>{ const m=Math.min(...tens(S.kg,[100,30][S.pre],S.turn)); return ctl(range("실린 무게","kg",S.kg,0,100,10,S.kg+"kg","빈 자전거","무거운 짐")+GAP+picks("처음 당겨 둔 힘","pre",["팽팽하게","느슨하게"],S.pre)+GAP+playBtn("wheel","굴리기",16))+`<p>${m<=.02?"<b>살이 헐거워졌어요.</b> 당기는 힘이 남지 않으면 버티지 못하고 바퀴가 휘어요.":S.kg?`바닥 쪽 살도 처음의 <b>${Math.round(m*100)}%</b>로 당기고 있어요.`:"모든 살이 똑같이 당겨요."}</p>`; },
       scene:S=>{ const ten=tens(S.kg,[100,30][S.pre],S.turn).map(v=>Math.round(v*100)/100), b=part("machine6Bike","bike",0,0,{view:"wheel",w:270,d:70,h:250,ten,turn:Math.round(S.turn*10)/10,kg:S.kg}); return {B:[b],L:[...(S.kg?[{id:"kg",x:b.x+135,y:b.y+57,z:222,dy:-14,text:S.kg+"kg",tone:"bad"}]:[]),{id:"lo",x:b.x+135,y:b.y+70,z:0,dy:62,text:Math.min(...ten)<=.02?"살이 헐거움":S.kg?"바닥 쪽이 느슨해짐":"모두 팽팽함",tone:Math.min(...ten)<=.02?"bad":"mute"}]}; }},
      {n:"균형",k:"직접 해보기",h:"왜 가고 있으면 안 넘어질까요?",legend:"기운 만큼 핸들을 꺾는다고 본 간단한 모형이에요.",
       b:`<p>넘어지려는 쪽으로 <b>핸들을 조금 꺾으면</b> 바퀴가 몸 밑으로 다시 들어와요. 손바닥에 빗자루를 세울 때 손을 옮기는 것과 같아요.</p>`,
       c:S=>ctl(range("빠르기","v",S.v,3,25,1,`시속 ${S.v}km`,"아주 천천히","빨리")+GAP+picks("핸들","lock",["꺾을 수 있음","꽉 잠금"],S.lock)+GAP+(S.down||S.t>5?act("nudge","다시 톡 밀기"):playBtn("ride","톡 밀고 달리기",16)))+`<p>${S.down?`${S.t.toFixed(1)}초 만에 넘어졌어요. ${S.lock?"빨라도 핸들을 못 꺾으면 소용없어요.":"느리면 꺾어도 바퀴가 옆으로 조금밖에 못 가요."}`:S.t>5?"<b>다시 섰어요.</b> 실제 자전거는 손을 놓아도 기운 쪽으로 핸들이 저절로 조금 꺾여요.":S.t?"기울기가 어떻게 바뀌는지 보세요.":`이 모형에서는 시속 ${Math.ceil(VC*3.6)}km쯤부터 다시 서요.`}</p>`,
       scene:S=>{ const dg=S.ph/DEG, b=bk({h:260,rider:1,lean:Math.round(dg*10)/10,steer:S.lock||S.down?0:Math.round(Math.max(-35,Math.min(35,dg*1.6))*10)/10,go:Math.round(S.dist*141),pedal:Math.round(S.pd%360),wheel:Math.round(S.dist/AROUND*360%360)},-120,20), bd={id:"board",x:70,y:-110,z:40,w:230,d:8,h:150}, n=300, X=i=>bd.x+10+(bd.w-20)*Math.min(1,i/n), Z=v=>bd.z+75+Math.max(-40,Math.min(40,v))*1.6, pt=S.log.filter((_,i)=>i%3===0).map((v,i)=>[X(i*3*5*60/Math.max(1,S.log.length-1)*Math.min(1,S.t/5)),bd.y+9,Z(v)]); if(pt.length<2) pt.push([X(1),bd.y+9,Z(4)]);
         return {B:[b,bd],L:[{id:"bt",x:bd.x+115,y:bd.y,z:190,dy:-46,text:"기울기 (5초 동안)",tone:"mute"},{id:"st",x:b.x+145,y:b.y+70,z:0,dy:62,text:S.down?"넘어짐":S.t>5?"다시 섰어요":`시속 ${S.v}km`,tone:S.down?"bad":S.t>5?"ok":"sun"}],W:[{over:1,tone:"mute",p:[[bd.x+8,bd.y+9,Z(0)],[bd.x+bd.w-8,bd.y+9,Z(0)]]},{over:1,tone:S.down?"bad":"sun",p:pt}],V:[at(b,0,270,0),at(b,0,-120,120)]}; }},
      {n:"멈추기",k:"직접 해보기",h:"세게 멈추면 앞으로 쏠려요",
       b:`<p>멈출 때 몸은 계속 앞으로 가려고 해요. 그래서 무게가 <b>앞바퀴</b>로 옮겨 가요. 뒷바퀴가 가벼워지면 뒤 브레이크는 잘 안 들어요.</p>`,
       c:S=>{ const a=S.dec/10, m=limit(S.back); return ctl(range("멈추는 세기","dec",S.dec,0,8,.5,a?`1초에 시속 ${(a*G*3.6).toFixed(0)}km씩`:"안 멈춤","살살","아주 세게")+GAP+picks("몸","back",["평소대로","뒤로 낮게 빼기"],S.back))+`<p>${a>m?"<b>뒷바퀴가 들렸어요!</b> 앞바퀴를 넘어 고꾸라질 수 있어요.":a>.25?`뒷바퀴에는 ${Math.round((1-front(a,S.back))*100)}%만 남았어요. 이 세기로 멈추는 힘은 거의 앞 브레이크에서 나와요.`:"아직 두 바퀴가 무게를 넉넉히 나눠 받아요."}</p>`; },
       r:`마른 길에서도 앞 브레이크를 갑자기 꽉 잡으면 위험해요. 두 브레이크를 함께, 조금씩 세게 잡아요.`,
       scene:S=>{ const a=S.dec/10, m=limit(S.back), f=Math.min(1,front(a,S.back)), nose=a>m?Math.min(26,8+(a-m)*90):0, b=bk({h:260,rider:1,pose:S.back?.35:.1,nose:Math.round(nose),pads:S.dec>0?1:0,pedal:20},0,-60), c=(id,x,k)=>part("bar",id,x,150,{w:46,d:46,h:Math.max(4,k*110),m:k<.06?"bad":id==="ff"?"sun":"steel"}), B=[c("fr",-75,1-f),c("ff",69,f)]; return {B:[b,...B],L:[above(B[0],`뒤 ${Math.round((1-f)*100)}%`,{tone:1-f<.06?"bad":"mute"}),above(B[1],`앞 ${Math.round(f*100)}%`,{tone:"sun"})],W:[],V:[at(b,300,0,250)]}; }},
      {n:"공기",k:"직접 해보기",h:"빨라질수록 공기가 막아요",
       b:`<p>평지에서 빨리 달릴 때 가장 크게 막는 것은 <b>공기</b>예요. 여기에 드는 일률은 빠르기의 <b>세제곱</b>으로 커져요.</p>`,
       c:S=>{ const v=S.kmh/3.6, a=air(v,S.pose), t=a+roll(v); return ctl(range("빠르기","kmh",S.kmh,10,45,5,`시속 ${S.kmh}km`,"느긋하게","선수처럼")+GAP+picks("자세","pose",["세운 몸","숙인 몸"],S.pose)+GAP+playBtn("wind","달리기",16))+`<p>모두 <b>${num(t)}W</b>, 그중 ${Math.round(a/t*100)}%가 공기 몫이에요. ${t>250?"보통 사람은 오래 버티기 어려운 힘이에요.":"두 배 빨라지면 공기 몫은 여덟 배예요."}</p>`; },
       scene:S=>{ const v=S.kmh/3.6, w=[air(v,S.pose),roll(v)], b=bk({h:260,rider:1,pose:S.pose,wind:Math.round((S.kmh-10)/35*100)/100,go:Math.round(S.dist*141),pedal:Math.round(S.pd%360),wheel:Math.round(S.dist*171%360)},-60,-60), B=[part("bar","w0",20,130,{w:52,d:52,h:Math.max(4,w[0]*.32),m:"acc"}),part("bar","w1",130,130,{w:52,d:52,h:Math.max(4,w[1]*.32),m:"steel"})]; return {B:[b,...B],L:[above(B[0],`공기 ${num(w[0])}W`),above(B[1],`바닥 ${num(w[1])}W`,{tone:"mute"})],V:[[20,130,190]]}; }},
      {n:"따로 돌기",k:"직접 해보기",h:"발을 멈춰도 바퀴는 돌아요",auto:["free",16],
       b:`<p>뒷바퀴 속에는 <b>한쪽으로만 미는 걸쇠</b>가 있어요. 앞으로 밟으면 걸쇠가 톱니를 밀고, 발을 멈추면 톱니 위를 미끄러져요.</p>`,
       c:S=>ctl(picks("페달","mode",["앞으로 밟기","멈추기","뒤로 돌리기"],S.mode)+GAP+playBtn("free","움직이기",16))+`<p>${["걸쇠가 톱니에 걸려 바퀴를 함께 밀어요.","바퀴만 돌아요. 걸쇠가 톱니를 넘을 때마다 <b>딸깍</b> 소리가 나요.","뒤로 돌려도 걸리지 않아서 바퀴는 그대로 앞으로 가요."][S.mode]}</p>`,
       r:`이 부품을 프리휠이라고 해요. 내리막에서 들리는 ‘따르르’ 소리가 이 걸쇠 소리예요. 프리휠이 없는 자전거는 바퀴가 도는 동안 페달도 계속 돌아요.`,
       scene:S=>{ const b=part("machine6Bike","bike",0,0,{view:"free",w:280,d:60,h:280,inA:Math.round(S.ai*10)/10,outA:Math.round(S.ao*10)/10,push:S.mode===0?1:0}), a=tag("f1",at(b,300,60,60),"바퀴와 이어진 톱니",at(b,232,33,100)), c=tag("f2",at(b,-20,60,60),"페달과 이어진 걸쇠",at(b,118,38,122),"sun"); return {B:[b],L:[a.L,c.L],W:[a.W,c.W]}; }}
    ]};
})();

const SEWING=(()=>{
  const MOV=ART.machine6Sew.MOV, m360=a=>((a%360)+360)%360, WHEN=[.4,2.2,4.6], WHENT=["너무 일찍","알맞게","너무 늦게"], good=r=>r>=.8&&r<=3, STITCH=["홈질","두 줄 땀","사슬땀"], SPM=[200,600,1000];
  const sew=(o={},x=0,y=0)=>part("machine6Sew","sew",x,y,o), at=(b,x,y,z)=>[b.x+x,b.y+y,b.z+z], hx=S=>Math.max(0,Math.min(1,.5+(S.rise-WHEN[S.when])*.22)), got=S=>good(WHEN[S.when])&&S.rise>=WHEN[S.when];
  const tag=(id,p,text,to,tone="mute")=>({L:{id,x:p[0],y:p[1],z:p[2],dy:0,text,tone},W:{over:1,tone:"mute",p:[p,to]}});
  const until=S=>{ const d=S.until?performance.now()-S.until:-1; if(d>0) S.until=0; return d>0&&d<900; }, r1=v=>Math.round(v*10)/10;
  const phase=t=>{ t=m360(t); return t<60?"실채기가 실을 당겨 땀을 조여요. 톱니도 천을 마저 밀어요.":t<94?"바늘이 천을 향해 내려가요. 톱니는 천 아래로 숨었어요.":t<180?"바늘이 천을 뚫고 내려가며 윗실을 데려가요.":t<212?"바늘이 조금 올라가요. 실이 느슨해져 고리 모양으로 불룩해져요.":t<302?"<b>고리가 윗실을 낚아</b> 밑실이 든 북 둘레로 돌려요.":"바늘이 천에서 빠졌어요. 실채기가 올라가고 톱니가 천을 밀어요."; };
  const FIX=[["땀이 건너뛰어요","needle","바늘","바늘이 휘었거나 덜 끼워졌는지 봐요. 고리가 실을 못 낚는 거예요."],["천 밑에 실이 뭉쳐요","take","실채기","윗실이 실채기에서 빠졌는지 봐요. 느슨한 윗실이 아래에 쌓여요."],["윗실이 자꾸 끊겨요","ten","실 조절기","윗실을 너무 세게 조이지 않았는지, 실이 어디 걸리지 않았는지 봐요."],["천이 안 움직여요","feed","톱니","톱니가 내려가 있거나 땀 길이가 0인지 봐요."],["덜컥거리며 걸려요","hook","북과 고리","전원을 끄고 북을 꺼내 끼인 실과 먼지를 치워요."]];
  return {id:"sewing",title:"재봉틀",sub:"바늘, 고리, 톱니가 순서를 맞춰 실 두 줄을 엮어요.",legend:"부품이 움직이는 때는 흔한 재봉틀을 본뜬 모형으로 계산했어요.",key:"본봉 북집 밑실 윗실 노루발 톱니 실채기 장력",
    init:()=>({step:0,kind:1,cut:0,dn:0,when:1,rise:0,T:0,drop:0,mm:3,spm:1,ten:5,fix:0,until:0}),
    enter:S=>{ S.rise=0; S.dn=0; S.cut=0; S.T=S.step===3?180:0; S.until=S.step===3||S.step===4?performance.now()+4200:0; }, changed:(S,k)=>{ if(k==="when") S.rise=0; if(k==="th") S.T=S.th; },
    acts:{dive:(S,dt)=>{ if(S.dn>=1) S.dn=0; S.dn=Math.min(1,S.dn+dt*.6); return S.dn<1; }, catch:(S,dt)=>{ if(S.rise>=6) S.rise=0; S.rise=Math.min(6,S.rise+dt*2.4); return S.rise<6; },
      spin:(S,dt)=>{ if(until(S)) return false; S.T+=dt*90; S.th=Math.round(m360(S.T)); }, sew:(S,dt)=>{ S.T+=dt*[240,420,700][S.spm]; }},
    goals:[["실 두 줄로 엮는 땀",0],["끝에 구멍이 난 바늘",1],["고리가 실을 낚는 때",2],["한 바퀴의 시간표",3],["천을 미는 톱니",4],["땀 길이와 빠르기",5],["윗실과 밑실의 힘겨루기",6],["증상으로 부품 찾기",7]],
    hud:S=>{ const s=S.step, t=m360(S.T); if(s===0) return [["땀",STITCH[S.kind],1],["쓰는 실",S.kind===1?"두 줄":"한 줄",0]]; if(s===1) return [["바늘 깊이",Math.round(S.dn*100)+"%",0]]; if(s===2) return [["바늘이 올라온 거리",S.rise.toFixed(1)+"mm",0],["결과",S.rise<WHEN[S.when]?"기다리는 중":got(S)?"낚았어요":"놓쳤어요",1]];
      if(s===3) return [["축의 각도",Math.round(t)+"°",0],["고리","두 배로 돌아요",1]]; if(s===4) return [["지은 땀",Math.floor(S.T/360)+"개",0],["천이 간 거리",S.drop?"0mm":`약 ${(Math.max(0,S.T/360)*2.5).toFixed(0)}mm`,1]];
      if(s===5) return [["10cm에 드는 땀",num(100/S.mm)+"개",0],["1m 박는 시간",num(1000/S.mm/SPM[S.spm]*60)+"초",1]]; if(s===6) return [["매듭 자리",Math.abs(S.ten-5)<2?"천 사이":S.ten>5?"천 위":"천 아래",1]]; return [["살펴볼 곳",FIX[S.fix][2],1]]; },
    steps:[
      {n:"두 줄 땀",k:"직접 해보기",h:"재봉틀은 실을 두 줄 써요",
       b:`<p>손바느질은 실 한 줄이 천을 들락날락해요. 재봉틀은 <b>윗실</b>과 <b>밑실</b>이 천 사이에서 서로 걸려요. 천을 옆에서 자른 모습이에요.</p>`,
       c:S=>ctl(picks("땀 고르기","kind",STITCH,S.kind)+GAP+picks("실","cut",["멀쩡함","한 곳 끊음"],S.cut))+`<p>${S.cut?["한 줄뿐이라, 끊긴 자리부터 실이 미끄러져 벌어지기 쉬워요.","끊긴 땀 하나만 풀렸어요. 옆 땀은 매듭이 따로 붙잡아서 <b>당장은 버텨요.</b>","고리를 고리로 잡는 땀이라, 끊긴 곳에서 끝까지 주르륵 풀릴 수 있어요."][S.kind]:["한 땀은 위, 한 땀은 아래로 가요.","노란 실이 윗실, 파란 실이 밑실이에요. 흰 점에서 서로 걸려요.","실 한 줄로 고리를 만들고, 다음 고리로 앞 고리를 잡아요."][S.kind]}</p>`,
       r:`사슬땀은 쌀자루 입구처럼 나중에 쉽게 뜯어야 하는 곳에 써요.`,
       scene:S=>{ const b=sew({view:"seam",w:330,d:110,h:64,n:8,kind:S.kind,cut:S.cut}); return {B:[b],L:[{id:"up",x:b.x+60,y:b.y+110,z:58,dy:-44,text:S.kind===1?"윗실":"실 한 줄",tone:"sun"},...(S.kind===1?[{id:"dn",x:b.x+100,y:b.y+110,z:0,dy:34,text:"밑실",tone:""}]:[]),{id:"cl",x:b.x+330,y:b.y+30,z:34,dy:-56,text:"천 두 장",tone:"mute"}],V:[at(b,60,110,130)]}; }},
      {n:"바늘 끝",k:"직접 해보기",h:"구멍이 뾰족한 끝에 있어요",
       b:`<p>손바늘은 구멍이 뒤에 있어 바늘이 <b>통째로</b> 빠져나가야 실이 따라와요. 재봉틀 바늘은 구멍이 <b>끝</b>에 있어서 조금만 들어가도 돼요.</p>`,
       c:S=>ctl(range("바늘 깊이","dn",Math.round(S.dn*100)/100,0,1,.05,Math.round(S.dn*100)+"%","천 위","깊이")+GAP+playBtn("dive","내려 보기",16))+`<p>${S.dn<.3?"둘 다 아직 천 위에 있어요.":S.dn<.95?"재봉틀 바늘은 <b>벌써 실을 천 아래로</b> 데려갔어요. 손바늘의 실은 아직 위에 있어요.":"손바늘도 이제야 실이 천을 지나요. 재봉틀은 이미 다시 올라갈 차례예요."}</p>`,
       r:`바늘이 기계에 붙은 채 오르내리기만 하면 되니, 1분에 수백 땀을 지을 수 있어요.`,
       scene:S=>{ const b=sew({view:"needle",w:330,d:80,h:300,dn:Math.round(S.dn*100)/100}); return {B:[b],L:[{id:"n1",x:b.x+20,y:b.y+80,z:120,dy:34,text:"손바늘",tone:"mute"},{id:"n2",x:b.x+200,y:b.y+80,z:120,dy:40,text:"재봉틀 바늘",tone:"sun"}]}; }},
      {n:"낚아채기",k:"직접 해보기",h:"고리는 언제 지나가야 할까요?",
       b:`<p>바늘이 맨 아래에서 조금 올라가면 뒤쪽 실이 <b>불룩</b>해져요. 그 틈으로 뾰족한 <b>고리</b>가 지나가며 실을 낚아요.</p>`,
       c:S=>ctl(picks("고리가 지나가는 때","when",WHENT,S.when)+GAP+range("바늘이 올라온 거리","rise",r1(S.rise),0,6,.2,S.rise.toFixed(1)+"mm","맨 아래","위로")+GAP+playBtn("catch","움직이기",16))+`<p>${S.rise<WHEN[S.when]?"고리 끝이 다가오고 있어요.":["실이 아직 덜 불룩해서 고리가 <b>스쳐 지나갔어요.</b> 땀이 하나 비어요.","고리가 불룩한 실 속으로 쏙 들어가 <b>실을 낚았어요.</b>","바늘구멍이 고리보다 위로 올라가 버려 <b>못 낚았어요.</b>"][S.when]}</p>`,
       scene:S=>{ const b=sew({view:"loop",w:270,d:120,h:250,r:Math.round(S.rise*20)/20,hx:Math.round(hx(S)*100)/100,got:got(S)?1:0}); return {B:[b],L:[{id:"h",x:b.x+40,y:b.y+120,z:10,dy:44,text:"고리 끝",tone:S.rise<WHEN[S.when]?"mute":got(S)?"ok":"bad"},{id:"c",x:b.x+250,y:b.y+100,z:240,dy:-24,text:"천",tone:"mute"}]}; }},
      {n:"시간표",k:"직접 해보기",h:"한 바퀴 안에 모두 맞물려요",auto:["spin",16],
       b:`<p>축 하나가 바늘, 고리, 실채기, 톱니를 모두 움직여요. 그래서 빨라져도 순서가 어긋나지 않아요. 고리는 축보다 <b>두 배</b> 빨리 돌아요.</p>`,
       c:S=>ctl(range("축의 각도","th",Math.round(m360(S.T)),0,359,1,Math.round(m360(S.T))+"°","바늘이 맨 위","한 바퀴")+GAP+playBtn("spin","천천히 돌리기",16))+`<p>${phase(S.T)}</p>`,
       r:`첫 땀을 지을 때는 옆의 둥근 손바퀴를 손으로 돌려 이 순서를 천천히 볼 수 있어요.`,
       scene:S=>{ const t=r1(m360(S.T)), b=sew({view:"cut",w:240,d:60,h:300,th:t},-120,0), c=part("machine6Sew","tm",190,-120,{view:"time",w:310,d:12,h:176,z:40,th:Math.round(t)}); return {B:[b,c],L:[{id:"bb",x:b.x+120,y:b.y+60,z:0,dy:26,text:"고리와 북(밑실)",tone:"mute"},{id:"tt",x:c.x+190,y:c.y,z:216,dy:-26,text:"한 바퀴 시간표",tone:"mute"}]}; }},
      {n:"톱니",k:"직접 해보기",h:"톱니가 천을 한 걸음씩 밀어요",auto:["spin",16],
       b:`<p>천 밑의 톱니는 <b>올라와서, 밀고, 내려가서, 돌아와요.</b> 바늘이 천에서 빠져 있을 때만 밀어서 바늘이 휘지 않아요.</p>`,
       c:S=>ctl(picks("톱니","drop",["올림","내림"],S.drop)+GAP+playBtn("spin","돌리기",16))+`<p>${S.drop?"톱니가 천에 닿지 않아요. 바늘만 같은 자리를 오르내려서, 손으로 천을 움직여 <b>자유롭게 수를 놓을 때</b> 써요.":m360(S.T)>=290||m360(S.T)<60?"톱니가 올라와 천을 <b>밀고 있어요.</b> 바늘은 천 밖에 있어요.":"톱니가 천 아래로 내려가 제자리로 돌아가요. 천은 멈춰 있어요."}</p>`,
       r:`위에서 천을 눌러 주는 발은 노루발이에요. 눌러 줘야 톱니가 천을 붙잡고 밀 수 있어요. 천은 손으로 당기지 말고 방향만 잡아 줘요.`,
       scene:S=>{ const b=sew({view:"feed",w:330,d:80,h:230,th:r1(S.T%36000),len:30,drop:S.drop}); return {B:[b],L:[{id:"fd",x:b.x+165,y:b.y+80,z:20,dy:44,text:S.drop?"내려간 톱니":"톱니",tone:"sun"},{id:"ft",x:b.x+240,y:b.y+60,z:100,dy:-44,text:"노루발",tone:"mute"}],W:S.drop?[]:[{over:1,arrow:1,tone:"acc",p:[at(b,250,86,60),at(b,320,86,60)]}]}; }},
      {n:"길이와 속도",k:"직접 해보기",h:"촘촘하면 튼튼하고 오래 걸려요",
       b:`<p>톱니가 한 번에 미는 거리가 <b>땀 길이</b>예요. 땀 길이에 1분 동안의 땀 수를 곱하면 천이 가는 속도예요.</p>`,
       c:S=>ctl(range("땀 길이","mm",S.mm,1,5,.5,S.mm+"mm","촘촘","성글게")+GAP+picks("1분에","spm",SPM.map(v=>v+"땀"),S.spm)+GAP+playBtn("sew","박기",16))+`<p>${S.mm}mm × ${SPM[S.spm]}땀 = 1분에 <b>${num1(S.mm*SPM[S.spm]/1000)}m</b>. ${S.mm<=1.5?"아주 촘촘해서 잘못 박으면 뜯기 어려워요.":S.mm>=4?"나중에 뜯을 시침질에 어울려요.":"옷을 이을 때 흔히 쓰는 길이예요."}</p>`,
       scene:S=>{ const b=sew({th:Math.round(S.T%360),len:S.mm*3.2},-10,-100), c=part("machine6Sew","seam",20,125,{view:"seam",w:340,d:60,h:64,n:Math.floor(30/S.mm),L:S.mm*10,kind:1}); return {B:[b,c],L:[{id:"mm",x:c.x+170,y:c.y+60,z:0,dy:36,text:`3cm에 ${Math.floor(30/S.mm)}땀`,tone:"sun"}]}; }},
      {n:"실의 세기",k:"직접 해보기",h:"윗실과 밑실이 줄다리기해요",
       b:`<p>매듭이 천 <b>사이</b>에 숨으면 두 실의 힘이 맞은 거예요. 한쪽이 더 세면 매듭이 그쪽으로 끌려가요.</p>`,
       c:S=>ctl(range("윗실을 조인 정도","ten",S.ten,1,9,1,String(S.ten),"느슨","팽팽"))+`<p>${S.ten<4?"윗실이 약해서 매듭이 <b>천 아래로</b> 끌려갔어요. 밑면에 노란 실 고리가 보여요.":S.ten<=6?"매듭이 천 사이에 숨었어요. 위아래가 똑같이 예뻐요.":"윗실이 세서 매듭이 <b>천 위로</b> 올라왔어요. 윗면에 파란 점이 보이고 천이 울 수 있어요."}</p>`,
       r:`보통은 윗실의 조절기를 돌려 맞춰요. 천 두께와 실이 바뀌면 자투리 천에 먼저 박아 봐요.`,
       scene:S=>{ const v=S.ten-5, k=Math.abs(v)<2?v*.15:Math.sign(v)*Math.min(1,.35+(Math.abs(v)-1)*.22), b=sew({view:"seam",w:330,d:110,h:64,n:7,kind:1,kz:Math.round(k*100)/100,loose:v<=-2?2:v>=2?1:0}); return {B:[b],L:[{id:"u",x:b.x+330,y:b.y+70,z:50,dy:-46,text:v>=2?"윗실이 더 셈":"윗실",tone:"sun"},{id:"d",x:b.x+60,y:b.y+110,z:0,dy:44,text:v<=-2?"밑실이 더 셈":"밑실",tone:""}],V:[at(b,60,110,120)]}; }},
      {n:"고장 찾기",k:"직접 해보기",h:"증상을 보고 부품을 찾아요",
       b:`<p>재봉틀이 말썽일 때는 <b>어느 순서에서 어긋났는지</b> 떠올려 보면 살펴볼 곳이 보여요.</p>`,
       c:S=>ctl(picks("무슨 일이 생겼나요?","fix",FIX.map(f=>f[0]),S.fix))+`<p>${FIX[S.fix][3]}</p>`,
       r:`가장 쉽고 자주 통하는 방법은 윗실을 빼서 처음부터 다시 거는 것과 새 바늘로 바꾸는 것이에요. 손을 넣기 전에는 꼭 전원을 꺼요.`,
       scene:S=>{ const [,h,t]=FIX[S.fix], b=sew({w:300,d:90,h:200,hot:h,th:40}), to={needle:[62,50,56],take:[72,78,150],ten:[46,74,132],feed:[62,66,38],hook:[62,90,18]}[h], g=tag("fx",at(b,-30,110,{needle:80,take:190,ten:160,feed:60,hook:20}[h]),t,at(b,...to),"bad"); return {B:[b],L:[g.L],W:[g.W],V:[at(b,-50,110,190)]}; }}
    ]};
})();

const WASHER=(()=>{
  const G=9.8, RAD=.25, DEG=Math.PI/180, om=n=>n/60*2*Math.PI, NC=60/2/Math.PI*Math.sqrt(G/RAD), gs=n=>om(n)**2*RAD/G, K=.77;
  // 벽에 실려 올라갔다가 떨어지는 옷의 길 (반지름을 1로, 시계 방향으로 돌아요)
  const fall=memo(n=>{ const w=om(n), q=(n/NC)**2; if(q>=1) return {stick:1,T:60/n,path:[],drop:0}; const ps=Math.asin(q), th=Math.PI-ps, x0=Math.cos(th), z0=Math.sin(th), vx=w*Math.sin(th), vz=-w*Math.cos(th), g=G/RAD, p=[[x0,z0]]; let t=0, x=x0, z=z0, top=z0; do{ t+=.002; x=x0+vx*t; z=z0+vz*t-g*t*t/2; top=Math.max(top,z); p.push([x,z]); }while(x*x+z*z<1||t<.01); const hit=Math.atan2(z,x); let c=hit-(-Math.PI-ps); while(c<0) c+=2*Math.PI; while(c>2*Math.PI) c-=2*Math.PI; return {path:p,tf:t,tc:c/w,T:t+c/w,hit,w,ps,top,drop:(top-z)*RAD*100}; });
  const where=(n,t)=>{ const f=fall(n), a=om(n)*t; if(f.stick){ const u=-Math.PI/2-a; return [Math.cos(u)*K,Math.sin(u)*K,-a/DEG]; } const s=((t%f.T)+f.T)%f.T; if(s<f.tc){ const u=f.hit-f.w*s; return [Math.cos(u)*K,Math.sin(u)*K,-a/DEG]; } const p=f.path[Math.min(f.path.length-1,Math.round((s-f.tc)/.002))]; return [p[0]*K,p[1]*K,-a/DEG]; };
  const r2=v=>Math.round(v*100)/100, load=(n,t,k=5)=>seq(k,i=>[...where(n,t+i*fall(n).T/k).map(r2),i]).map(q=>[q[0],q[1],Math.round(q[2]%360),q[3]]);
  const shake=(n,m,blk)=>{ const M=blk?60:35, k=60*(2*Math.PI*3.5)**2, wn=Math.sqrt(k/M), q=om(n)/wn; return m*.22/M*1000*q*q/Math.sqrt((1-q*q)**2+(.5*q)**2); }, tug=(n,m)=>m*.22*om(n)**2/G;
  const GOAL=[10,16,24], LEFT=[4,10], rinse=(n,L)=>L/(L+40/n);
  const FOUR=["물","세제","온도","움직임"], WAYS=[["보통 빨래",[25,25,25,25],"넷이 골고루 일해요. 하나를 줄이면 다른 것이 그만큼 더 일해야 해요."],["찬물로",[23,27,8,42],"온도가 하던 몫을 <b>더 오래 움직여서</b> 채워요. 찬물에도 잘 녹는 세제를 써요."],["니트 살살",[40,36,14,10],"세게 두드리면 줄어들어요. <b>물을 넉넉히</b>, 순한 세제로 살짝만 움직여요."],["물 아끼기",[10,24,30,36],"드럼 세탁기 방식이에요. 적은 물 대신 <b>떨어뜨려 두드리고</b> 조금 데워요."],["기름때",[17,38,32,13],"세제가 기름을 붙잡고, 따뜻한 물이 기름을 무르게 해요. 먼저 <b>담가 두면</b> 좋아요."]];
  const wm=(o={},x=0,y=0)=>part("machine6Wash","wm",x,y,o), at=(b,x,y,z)=>[b.x+x,b.y+y,b.z+z], until=S=>{ const d=S.until?performance.now()-S.until:-1; if(d>0) S.until=0; return d>0&&d<900; };
  return {id:"washer",title:"세탁기",sub:"떨어뜨려 두드리고, 빨리 돌려 짜고, 떨림을 달래요.",legend:SIM,key:"드럼 통돌이 탈수 원심력 균형추 수위 센서 세제 헹굼 공진",
    init:()=>({step:0,kind:0,a:0,t:.3,n:45,rpm:800,bn:600,lump:1,blk:1,goal:1,leak:0,lv:0,way:0,rin:2,dry:0,until:0}),
    enter:S=>{ S.until=S.step<2?performance.now()+4200:0; S.lv=0; S.t=.3; S.a=0; if(S.step===1) S.n=45; }, changed:(S,k)=>{ if(k==="goal"||k==="leak") S.lv=0; if(k==="n") S.t=.3; if(k==="pos") S.t=S.pos/100*fall(45).T; },
    acts:{turn:(S,dt)=>{ if(until(S)) return false; S.a+=dt*(S.kind?150:130); S.t+=dt*.45; }, tumble:(S,dt)=>{ if(until(S)) return false; S.t+=dt*.4; S.pos=Math.round((S.t/fall(45).T%1)*100); }, roll:(S,dt)=>{ S.t+=dt*.5; },
      spin:(S,dt)=>{ S.a+=dt*S.rpm*.55; }, shake:(S,dt)=>{ S.a+=dt*(150+S.bn*.5); }, fill:(S,dt)=>{ const top=S.leak?31:GOAL[S.goal]; if(S.lv>=top) S.lv=0; S.lv=Math.min(top,S.lv+dt*7); return S.lv<top; }},
    goals:[["누운 통과 선 통",0],["들어 올려 떨어뜨리기",1],["너무 빠르면 벽에 붙음",2],["탈수 때 걸리는 힘",3],["쏠림과 떨림 달래기",4],["물 높이를 재는 법",5],["때를 떼는 네 가지",6],["나눠 헹구면 더 깨끗함",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["도는 모양",S.kind?"선 통":"누운 통",1],["물",S.kind?"옷이 잠길 만큼":"바닥에 조금",0]]; if(s===1) return [["드럼 빠르기","1분에 45바퀴",0],["떨어지는 높이",`약 ${fall(45).drop.toFixed(0)}cm`,1]];
      if(s===2) return [["벽에 누르는 힘",`중력의 ${(gs(S.n)).toFixed(1)}배`,0],["떨어지는 높이",fall(S.n).stick?"안 떨어져요":`약 ${fall(S.n).drop.toFixed(0)}cm`,1]]; if(s===3) return [["벽에 누르는 힘",`중력의 약 ${num(gs(S.rpm))}배`,1]];
      if(s===4){ const m=[.2,2][S.lump]; return [["한쪽으로 당기는 힘",`약 ${num(tug(S.bn,m))}kg 무게`,0],["흔들리는 폭",`약 ${shake(S.bn,m,S.blk).toFixed(1)}mm`,1]]; } if(s===5) return [["물 높이",S.lv.toFixed(0)+"cm",0],["관 속 공기",S.leak?"샘":`${(S.lv*.0967).toFixed(1)}% 더 눌림`,1]];
      if(s===6) return [["가장 일하는 것",FOUR[argmax(WAYS[S.way][1])],1]]; return [["쓴 물","40L",0],["남은 세제",(rinse(S.rin,LEFT[S.dry])**S.rin*100).toFixed(1)+"%",1]]; },
    steps:[
      {n:"두 가지 통",k:"직접 해보기",h:"누워서 돌까요, 서서 돌까요?",auto:["turn",16],
       b:`<p><b>드럼 세탁기</b>는 누운 통을 돌려 옷을 떨어뜨리고, <b>통돌이</b>는 선 통 바닥의 날개로 물살을 일으켜요.</p>`,
       c:S=>ctl(picks("세탁기","kind",["드럼","통돌이"],S.kind)+GAP+playBtn("turn","돌려 보기",16))+`<p>${S.kind?"옷이 물에 떠서 서로 비벼져요. 물이 많이 들지만 빨래 시간이 짧은 편이에요. 옷이 엉키기도 해요.":"물이 바닥에 조금만 있어도 돼요. 물을 아끼는 대신 빨래 시간이 긴 편이에요."}</p>`,
       r:`드럼 세탁기의 문은 물이 새지 않게 고무로 둘러싸여 있고, 물이 차 있는 동안에는 잠겨요.`,
       scene:S=>{ const b=S.kind?part("machine6Wash","wt",0,0,{view:"top",w:190,d:170,h:230,a:Math.round(S.a%3600),water:.72}):wm({w:200,d:120,h:235,a:Math.round(om(45)*S.t/DEG%360),cl:load(45,S.t),water:.14,text:"세탁"}); return {B:[b],L:[under(b,S.kind?"통돌이 (속을 보이게 자름)":"드럼 세탁기")]}; }},
      {n:"떨어뜨리기",k:"직접 해보기",h:"들어 올렸다가 툭 떨어뜨려요",auto:["tumble",16],
       b:`<p>드럼 안쪽 턱이 젖은 옷을 들어 올려요. 꼭대기 가까이 가면 옷이 벽에서 떨어져 <b>아래 물에 부딪혀요.</b> 빨래판에 두드리는 것과 같아요.</p>`,
       c:S=>{ const f=fall(45), s=((S.t%f.T)+f.T)%f.T; return ctl(range("옷 하나 따라가기","pos",Math.round(s/f.T*100),0,99,1,s<f.tc?"올라가는 중":"떨어지는 중","바닥","다시 바닥")+GAP+playBtn("tumble","천천히 돌리기",16))+`<p>${s<f.tc?"벽에 실려 올라가요. 턱이 있어서 미끄러지지 않아요.":`벽에서 떨어졌어요. <b>${f.drop.toFixed(0)}cm쯤</b> 떨어지며 물과 세제가 옷 속을 뚫고 지나가요.`}</p>`; },
       r:`지름 50cm 드럼으로 계산했어요. 실제 옷은 서로 엉겨서 이보다 어지럽게 움직여요.`,
       scene:S=>{ const n=45, p=where(n,S.t).map(r2), b=wm({view:"drum",w:290,d:70,h:290,a:Math.round(om(n)*S.t/DEG%360),cl:load(n,S.t).slice(1),hot:[p[0],p[1],Math.round(p[2]%360)],path:fall(n).path.filter((_,i)=>i%6===0).map(q=>[r2(q[0]*K),r2(q[1]*K)]),water:.13}); return {B:[b],L:[{id:"way",x:b.x+290,y:b.y+70,z:250,dy:-50,text:"떨어지는 길",tone:"bad"}]}; }},
      {n:"너무 빠르면",k:"직접 해보기",h:"빨리 돌수록 좋을까요?",
       b:`<p>드럼이 빨라지면 옷이 바깥으로 쏠려 벽에 눌려요. 이 힘이 중력보다 커지면 꼭대기에서도 안 떨어져요.</p>`,
       c:S=>{ const f=fall(S.n); return ctl(range("1분에 도는 수","n",S.n,20,80,5,S.n+"바퀴","천천히","빨리")+GAP+playBtn("roll","돌리기",16))+`<p>${f.stick?"<b>벽에 딱 붙었어요.</b> 두드려지지 않아 때가 잘 안 빠져요.":S.n<35?"조금 올라가다 굴러 내려요. 두드리는 힘이 약해요.":`높이 올라갔다가 ${f.drop.toFixed(0)}cm쯤 떨어져요. 두드리기 좋아요.`}</p>`; },
       r:`꼭대기에서 붙는 빠르기는 √(중력 ÷ 반지름)으로 정해져요. 지름 50cm면 1분에 ${NC.toFixed(0)}바퀴예요. 드럼이 크면 더 느린 빠르기에서도 붙어요.`,
       scene:S=>{ const f=fall(S.n), b=wm({view:"drum",w:290,d:70,h:290,a:Math.round(om(S.n)*S.t/DEG%360),cl:load(S.n,S.t,6),path:f.stick?null:f.path.filter((_,i)=>i%6===0).map(q=>[r2(q[0]*K),r2(q[1]*K)]),water:f.stick?.05:.13}); return {B:[b],L:[{id:"st",x:b.x+290,y:b.y+70,z:250,dy:-50,text:f.stick?"벽에 붙음":S.n<35?"굴러 내림":"떨어지며 두드림",tone:f.stick?"bad":S.n<35?"mute":"ok"}]}; }},
      {n:"탈수",k:"직접 해보기",h:"이번에는 일부러 붙여요",
       b:`<p>탈수 때는 아주 빨리 돌려요. 옷은 드럼 벽이 막아 주지만 <b>물은 구멍으로 빠져나가요.</b> 누르는 힘은 빠르기의 제곱으로 커져요.</p>`,
       c:S=>ctl(range("1분에 도는 수","rpm",S.rpm,400,1400,100,num(S.rpm)+"바퀴","약하게","세게")+GAP+playBtn("spin","탈수하기",16))+`<p>중력의 <b>약 ${num(gs(S.rpm))}배</b>예요. 7.7g인 500원 동전이 ${(gs(S.rpm)*7.7/1000).toFixed(1)}kg처럼 벽을 눌러요.${S.rpm>=1200?" 물은 더 빠지지만 구김과 소리도 커져요.":""}</p>`,
       r:`빠르기를 두 배로 하면 누르는 힘은 네 배예요. 그래서 구겨지기 쉬운 옷은 탈수를 약하게 해요.`,
       scene:S=>{ const b=wm({view:"drum",w:310,d:70,h:310,a:Math.round(S.a%3600),ring:1,spin:r2(.3+(S.rpm-400)/1000*.9)}); return {B:[b],L:[{id:"wa",x:b.x+310,y:b.y+70,z:250,dy:-50,text:"구멍으로 나가는 물",tone:""},{id:"g",x:b.x+155,y:b.y+70,z:0,dy:50,text:`중력의 약 ${num(gs(S.rpm))}배`,tone:"sun"}]}; }},
      {n:"덜덜덜",k:"직접 해보기",h:"한쪽으로 쏠리면 흔들려요",legend:"통과 스프링을 간단히 본뜬 모형으로 계산했어요.",
       b:`<p>빨래가 한쪽에 뭉치면 돌 때마다 통을 그쪽으로 당겨요. 그래서 통을 <b>스프링과 댐퍼</b>에 매달고 <b>무거운 추</b>를 달아요.</p>`,
       c:S=>ctl(range("1분에 도는 수","bn",S.bn,100,1200,50,num(S.bn)+"바퀴","빨래","탈수")+GAP+`<div class="picks"><button type="button" data-set="lump" data-val="0" aria-pressed="${S.lump===0}">고르게 퍼짐</button><button type="button" data-set="lump" data-val="1" aria-pressed="${S.lump===1}">2kg 뭉침</button></div>`+GAP+picks("무게 추","blk",["없음","있음"],S.blk)+GAP+playBtn("shake","돌리기",16))+`<p>${S.lump&&S.bn>=150&&S.bn<=350?"<b>출렁임이 가장 커지는 빠르기</b>예요. 스프링의 박자와 맞아떨어져요.":!S.lump?"고르게 퍼지면 거의 안 흔들려요.":S.bn>350?"폭은 줄었지만 당기는 힘은 계속 커져요.":"아직 천천히 돌아 덜 흔들려요."}</p>`,
       scene:S=>{ const m=[.2,2][S.lump], A=Math.min(24,shake(S.bn,m,S.blk)*1.15), q=S.bn>240?Math.PI:0, u=-(S.a-0)*DEG-Math.PI/2+q, b=wm({view:"tub",w:270,d:90,h:290,a:Math.round(S.a%360*10)/10,lump:S.lump?1:.18,ring:S.lump?0:1,block:S.blk,dx:Math.round(Math.cos(u)*A*10)/10,dz:Math.round(Math.sin(u)*A*10)/10}); return {B:[b],L:[{id:"s1",x:b.x+270,y:b.y+40,z:290,dy:-22,text:"스프링",tone:"mute"},{id:"s2",x:b.x+30,y:b.y+90,z:0,dy:36,text:"댐퍼",tone:"mute"},...(S.blk?[{id:"s3",x:b.x+122,y:b.y+90,z:262,dy:-24,text:"무게 추",tone:"sun"}]:[])]}; }},
      {n:"물 높이",k:"직접 해보기",h:"물은 언제 멈출까요?",
       b:`<p>통 바닥에 가는 관이 이어져 있어요. 물이 차오르면 관 속 <b>갇힌 공기가 눌리고</b>, 그 힘이 위쪽 막을 밀어 스위치를 눌러요.</p>`,
       c:S=>ctl(picks("받을 물","goal",GOAL.map(v=>v+"cm"),S.goal)+GAP+picks("관","leak",["멀쩡함","공기가 샘"],S.leak)+GAP+playBtn("fill","물 받기",16))+`<p>${S.leak?S.lv>=31?"물이 찼는데도 막이 안 움직였어요. <b>넘침을 막는 다른 장치</b>가 물을 껐어요.":"공기가 새면 눌리지 않아서 물이 얼마나 찼는지 몰라요.":S.lv>=GOAL[S.goal]?"막이 스위치를 눌러 <b>물이 멈췄어요.</b> 물에 전기 장치가 닿지 않아 안전해요.":"물 10cm마다 바깥 공기보다 1%쯤 더 눌려요."}</p>`,
       scene:S=>{ const on=S.lv>=(S.leak?31:GOAL[S.goal])?1:0, b=wm({view:"tube",w:206,d:90,h:290,lv:Math.round(S.lv*10)/10,goal:GOAL[S.goal],leak:S.leak,on}); return {B:[b],L:[{id:"m",x:b.x+150,y:b.y+90,z:286,dy:-30,text:"막과 스위치",tone:on&&!S.leak?"ok":"sun"},{id:"p",x:b.x+206,y:b.y+90,z:110,dy:0,text:S.leak?"새는 관":"갇힌 공기",tone:S.leak?"bad":"mute"},{id:"v",x:b.x+30,y:b.y,z:290,dy:-26,text:on?"물 잠금":"물 받는 중",tone:on?"ok":""}]}; }},
      {n:"네 가지 힘",k:"직접 해보기",h:"때는 넷이 힘을 합쳐 떼요",legend:EX,
       b:`<p>빨래는 <b>물, 세제, 온도, 움직임</b>이 함께 해요. 막대는 넷이 때를 떼는 데 나눠 맡은 몫을 어림한 그림이에요.</p>`,
       c:S=>ctl(picks("어떻게 빨까요?","way",WAYS.map(w=>w[0]),S.way))+`<p>${WAYS[S.way][2]}</p>`,
       r:`세제를 정해진 양보다 많이 넣어도 더 깨끗해지지 않아요. 거품이 옷을 받쳐 덜 두드려지고, 헹구기도 어려워져요.`,
       scene:S=>{ const v=WAYS[S.way][1], b=wm({w:150,d:90,h:176,cl:load(45,.3+S.way*.13),water:.1+v[0]/200,text:["표준","냉수","울","절약","불림"][S.way],fs:12},-20,-110), B=chart(v,{x:-165,y:95,sp:112,w:62,d:62,unit:3.2,id:"f",lag:0,tone:i=>["acc","violet","bad","sun"][i]}); return {B:[b,...B],L:B.map((q,i)=>above(q,FOUR[i],{tone:v[i]===Math.max(...v)?"sun":"mute"})),V:[[171,95,150]]}; }},
      {n:"헹굼",k:"직접 해보기",h:"한 번에 많이, 여러 번 조금씩?",
       b:`<p>옷에 밴 물에는 세제가 남아 있어요. <b>같은 40L</b>를 몇 번에 나눠 헹구면 좋을까요? 노란 점이 남은 세제예요.</p>`,
       c:S=>{ const p=rinse(S.rin,LEFT[S.dry])**S.rin*100, one=rinse(1,LEFT[S.dry])*100; return ctl(range("나눠 헹구는 횟수","rin",S.rin,1,4,1,S.rin+"번","한 번에","나눠서")+GAP+picks("헹굼 전에 탈수","dry",["잘 짜기","덜 짜기"],S.dry))+`<p>${num1(40/S.rin)}L씩 ${S.rin}번이면 세제가 <b>${p.toFixed(1)}%</b> 남아요.${S.rin>1?` 한 번에 다 쓰면 ${one.toFixed(1)}%가 남아요.`:" 나눠서도 해 보세요."}</p>`; },
       r:`그래서 세탁기는 헹굼 사이에도 탈수를 해요. 옷에 남는 물을 4L와 10L로 놓고 계산했어요.`,
       scene:S=>{ const q=rinse(S.rin,LEFT[S.dry]), B=seq(S.rin+1,i=>part("machine6Wash","c"+i,(i-S.rin/2)*128,0,{view:"cup",w:88,d:88,h:120,n:Math.max(i?1:0,Math.round(100*q**i)),k:i,delay:i*80})); return {B,L:B.flatMap((b,i)=>[above(b,`${Math.round(1000*q**i)/10}%`,{tone:i===S.rin?"sun":"mute"}),under(b,i?i+"번 헹굼":"빤 뒤")])}; }}
    ]};
})();

const LOCKPIN=(()=>{
  const {stack,cutZ,SH}=ART.machine6Lock, KEY=[2,4,1,3,0], WRONG=[KEY,[2,3,1,3,0],[4,1,3,0,2]], pinL=c=>c.map(v=>SH-cutZ(v));
  const lk=(o={},x=0,y=0)=>part("machine6Lock","lk",x,y,{L:pinL(KEY),...o}), at=(b,x,y,z)=>[b.x+x,b.y+y,b.z+z], r1=v=>Math.round(v*10)/10;
  const tag=(id,p,text,to,tone="mute")=>({L:{id,x:p[0],y:p[1],z:p[2],dy:0,text,tone},W:{over:1,tone:"mute",p:[p,to]}});
  const badAt=o=>stack({L:pinL(KEY),...o}).map((q,i)=>q.bad?i+1:0).filter(Boolean), fits=o=>!badAt(o).length;
  // 이웃한 홈의 깊이 차이가 k-3을 넘으면 깎을 수 없다고 보고 센 열쇠 수
  const usable=memo((n,k)=>{ let v=Array(k).fill(1); for(let i=1;i<n;i++) v=v.map((_,b)=>v.reduce((a,x,c)=>a+(Math.abs(b-c)<=k-3?x:0),0)); return v.reduce((a,b)=>a+b); });
  const sample=memo((n,k,q)=>{ const r=rng(q*17+n*5+k), a=[Math.floor(r()*k)]; while(a.length<n){ const v=Math.floor(r()*k); if(Math.abs(v-a.at(-1))<=k-3) a.push(v); } return a.map(v=>v*5/(k-1)); });
  const CODE=[3,7,2], MK=[1,3,0,4,2], ROOM=[[3,3,2,1,2],[1,5,2,4,0]], KEYS=[ROOM[0],ROOM[1],MK], KN=["101호 열쇠","102호 열쇠","마스터열쇠"];
  const mlock=i=>({L:ROOM[i].map((c,j)=>SH-Math.max(cutZ(c),cutZ(MK[j]))),M:ROOM[i].map((c,j)=>Math.abs(cutZ(c)-cutZ(MK[j])))}), nOpen=i=>2**ROOM[i].filter((c,j)=>c!==MK[j]).length;
  const need=(dy,dead)=>{ if(dead) return 34; if(dy<=2||dy>=50) return 0; return Math.max(0,186+Math.min(26,50-dy)-196); };
  const WAY=[["번호","비밀번호는 <b>아는 것</b>이에요. 누가 어깨너머로 보면 새어 나가요."],["카드","카드가 상자에 자기만의 비밀로 계산한 답을 보내요. <b>가진 것</b>이라 잃어버리면 그 카드만 지우면 돼요."],["지문","<b>내 몸</b>을 봐요. 잊지 않지만, 새어 나가도 바꿀 수 없어서 다른 방법과 함께 써요."]];
  const guess=n=>10**n/5*3/60/24;                                            // 5번 틀리면 3분 쉬는 자물쇠를 끝까지 다 눌러 보는 날수
  const reset=S=>{ S.s=0; S.an=0; };
  return {id:"pinlock",title:"자물쇠와 열쇠",sub:"핀, 원판, 걸쇠가 길을 막고 맞는 열쇠만 길을 터 줘요.",legend:"핀 자리는 열쇠 홈의 높이로 실제 계산했어요.",key:"핀 텀블러 실린더 마스터키 걸쇠 데드볼트 도어록 비밀번호",
    init:()=>({step:0,pin:1,tw:0,s:0,an:0,k:1,n:5,dep:1,dg:[3,6,0],lk:0,mk:0,cl:0,kind:0,hold:0,bump:0,th:0,way:0,num:4,t:0,pw:1,ps:0}),
    enter:S=>{ reset(S); S.tw=S.step===0?30:0; S.dg=[3,6,0]; S.cl=0; S.hold=S.bump=S.th=0; S.t=0; S.pw=1; S.ps=0; }, changed:(S,k)=>{ if(["k","lk","mk"].includes(k)) S.an=0; if(k==="ps") S.s=S.ps/100, S.an=0; if(k==="kind"){ S.cl=S.hold=S.bump=S.th=0; } if(k==="pw"||k==="way") S.t=0;
      if(k==="cl"){ S.bump=0; const stuck=S.kind?S.th:S.shut&&!S.hold; if(stuck&&S.shut&&S.cl<100){ S.cl=100; S.bump=1; } if(S.kind&&S.th&&!S.shut&&S.cl>60){ S.cl=60; S.bump=2; } S.shut=S.cl>=98; } },
    acts:{open:(S,dt)=>{ if(S.s>=1&&S.an>=75) reset(S); if(S.s<1) S.s=Math.min(1,S.s+dt*.55); else S.an=Math.min(75,S.an+dt*70); S.ps=Math.round(S.s*100); return S.an<75; },
      twist:(S,dt)=>{ const ok=fits({cuts:WRONG[S.k]}); if(S.an>=75) S.an=0; S.an+=dt*70; if(!ok&&S.an>=3){ S.an=3; return false; } return S.an<75; }, mtwist:(S,dt)=>{ const ok=fits({...mlock(S.lk),cuts:KEYS[S.mk]}); if(S.an>=75) S.an=0; S.an+=dt*70; if(!ok&&S.an>=3){ S.an=3; return false; } return S.an<75; },
      d0:S=>{ S.dg=S.dg.map((v,i)=>i===0?(v+1)%10:v); }, d1:S=>{ S.dg=S.dg.map((v,i)=>i===1?(v+1)%10:v); }, d2:S=>{ S.dg=S.dg.map((v,i)=>i===2?(v+1)%10:v); },
      knob:S=>{ if(S.kind) S.th=S.th?0:1; else S.hold=S.hold?0:1; S.bump=0; }, run:(S,dt)=>{ if(!S.pw) return false; if(S.t>=1){ S.t=0; } S.t=Math.min(1,S.t+dt*.8); return S.t<1; }},
    goals:[["핀이 막는 원리",0],["열쇠가 줄을 맞추는 순간",1],["한 핀만 어긋나도",2],["열쇠의 가짓수",3],["숫자 자물쇠의 원판",4],["마스터열쇠",5],["저절로 잠기는 걸쇠",6],["전자 자물쇠의 다른 점",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["통이 돈 각도",(S.pin?Math.min(3,S.tw):S.tw)+"°",1],["막는 핀",S.pin?"5개":"없음",0]]; if(s===1) return [["들어간 정도",Math.round(S.s*100)+"%",0],["선을 막는 핀",badAt({cuts:KEY,s:S.s}).length+"개",1]]; if(s===2) return [["선을 막는 핀",badAt({cuts:WRONG[S.k]}).length+"개",1],["통이 돈 각도",Math.round(S.an)+"°",0]];
      if(s===3) return [["모든 조합",big(DEP(S)**S.n)+"가지",0],["깎을 수 있는 것",big(usable(S.n,DEP(S)))+"가지",1]]; if(s===4) return [["맞은 원판",S.dg.filter((v,i)=>v===CODE[i]).length+" / 3",1],["모든 번호","1,000가지",0]];
      if(s===5) return [["문",["101호","102호"][S.lk],0],["선을 막는 핀",badAt({...mlock(S.lk),cuts:KEYS[S.mk]}).length+"개",1]]; if(s===6) return [["문",S.cl>=98?"닫힘":"열림",0],[S.kind?"빗장":"걸쇠",S.kind?(S.th?"나와 있음":"들어가 있음"):S.hold?"손잡이가 당김":"스프링이 밀고 있음",1]]; return [["여는 방법",WAY[S.way][0],0],["빗장",S.t>=1?"열림":"잠김",1]]; },
    steps:[
      {n:"막는 핀",k:"직접 해보기",h:"핀이 왜 자물쇠를 막을까요?",
       b:`<p>자물쇠를 반으로 잘랐어요. 아래의 밝은 <b>통</b>이 돌아야 문이 열려요. 그런데 스프링이 누르는 핀이 통과 몸통 사이에 <b>걸쳐</b> 있어요.</p>`,
       c:S=>ctl(picks("핀","pin",["빼기","넣기"],S.pin)+GAP+range("통 돌려 보기","tw",S.tw,0,80,5,S.tw+"°만큼","그대로","힘껏"))+`<p>${!S.pin?S.tw?"막는 것이 없어서 그냥 돌아요. 핀이 없으면 자물쇠가 아니에요.":"핀이 없어요. 돌려 보세요.":S.tw?"조금 움직이다 <b>핀에 걸렸어요.</b> 위쪽 핀이 경계선을 가로막고 있어요.":"핀이 있어요. 돌려 보세요."}</p>`,
       r:`이런 자물쇠를 핀 텀블러 자물쇠라고 해요. 핀을 쓰는 생각은 수천 년 전 나무 자물쇠에도 있었어요.`,
       scene:S=>{ const b=lk({w:300,nopin:S.pin?0:1,a:S.pin?0:S.tw}), g=tag("sh",at(b,-20,80,240),"경계선",at(b,20,83,SH),S.pin?"bad":"ok"), p=S.pin?tag("up",at(b,290,60,215),"위 핀과 스프링",at(b,232,82,150)):null; return {B:[b],L:[g.L,...(p?[p.L]:[]),{id:"tg",x:b.x+130,y:b.y+80,z:0,dy:42,text:"도는 통",tone:"mute"}],W:[g.W,...(p?[p.W]:[])],V:[at(b,290,60,215)]}; }},
      {n:"열쇠 넣기",k:"직접 해보기",h:"열쇠가 핀을 꼭 맞게 들어요",
       b:`<p>열쇠를 밀어 넣으면 핀들이 열쇠 등을 타고 오르내려요. 끝까지 들어가면 핀이 나뉜 자리가 모두 <b>경계선</b>에 나란히 서요.</p>`,
       c:S=>ctl(range("열쇠 밀어 넣기","ps",Math.round(S.s*100),0,100,5,Math.round(S.s*100)+"%","밖","끝까지")+GAP+playBtn("open","넣고 돌리기",16))+`<p>${S.s>=1?S.an>10?"아래 핀은 통과 함께 돌고, 위 핀은 몸통에 남아요. <b>열렸어요.</b>":"핀이 모두 나란해요. 이제 통이 돌 수 있어요.":`아직 핀 ${badAt({cuts:KEY,s:S.s}).length}개가 선을 막고 있어요.`}</p>`,
       r:`통이 돌아가 있는 동안에는 아래 핀이 위로 비켜날 자리가 없어요. 그래서 열쇠는 제자리로 돌려야 빠져요.`,
       scene:S=>{ const b=lk({w:560,cuts:KEY,s:Math.round(S.s*200)/200,a:Math.round(S.an)}); return {B:[b],L:[{id:"st",x:b.x+130,y:b.y+80,z:0,dy:42,text:S.an>10?"열림":S.s>=1?"모두 나란함":"막힘",tone:S.s>=1?"ok":"bad"}]}; }},
      {n:"맞는 열쇠",k:"직접 해보기",h:"한 칸만 달라도 안 돌아요",
       b:`<p>열쇠의 홈 깊이는 핀 길이와 짝이에요. 홈이 얕으면 아래 핀이 선을 넘고, 깊으면 위 핀이 선에 걸려요.</p>`,
       c:S=>{ const b=badAt({cuts:WRONG[S.k]}); return ctl(picks("열쇠","k",["짝이 맞는 열쇠","한 칸 다른 열쇠","옆집 열쇠"],S.k)+GAP+playBtn("twist","돌려 보기",16))+`<p>${b.length?`빨간 핀 ${b.length}개(왼쪽부터 ${b.join(", ")}번째)가 막고 있어요.${b.length===1?" <b>하나만 어긋나도</b> 안 돌아요.":""}`:S.an>10?"핀이 모두 나란해서 돌아요.":"핀이 모두 나란해요. 돌려 보세요."}</p>`; },
       r:`열쇠를 똑같이 깎으면 똑같이 열려요. 열쇠 사진을 함부로 올리면 안 되는 까닭이에요.`,
       scene:S=>{ const b=lk({w:360,cuts:WRONG[S.k],a:Math.round(S.an*10)/10>4?Math.round(S.an):0}), n=badAt({cuts:WRONG[S.k]}).length; return {B:[b],L:[{id:"st",x:b.x+130,y:b.y+80,z:0,dy:42,text:n?`핀 ${n}개가 막음`:S.an>10?"열림":"모두 나란함",tone:n?"bad":"ok"}]}; }},
      {n:"가짓수",k:"직접 해보기",h:"열쇠는 몇 가지나 될까요?",legend:"막대는 한 칸 높아질 때마다 10배씩 커지는 눈금이에요.",
       b:`<p>핀마다 고를 수 있는 깊이를 <b>핀 수만큼 곱해요.</b> 다만 이웃한 홈의 깊이가 너무 다르면 비탈이 가팔라 깎을 수 없어요.</p>`,
       c:S=>{ const k=DEP(S), u=usable(S.n,k); return ctl(range("핀 수","n",S.n,4,7,1,S.n+"개","적게","많이")+GAP+picks("홈 깊이","dep",["5단계","7단계","10단계"],S.dep))+`<p>${Array(S.n).fill(k).join(" × ")} = ${num(k**S.n)}가지인데, 깎을 수 있는 것은 <b>${num(u)}가지</b>(${Math.round(u/k**S.n*100)}%)예요.</p>`; },
       r:`이웃한 깊이 차이를 “단계 수 − 3”칸까지로 보고 셌어요. 실제로는 더 적어요.`,
       scene:S=>{ const k=DEP(S), ks=[1,2,3].map(q=>{ const [w,d,h]=[372,30,120]; return part("machine6Lock","ky"+q,-60+q*14,-170+q*92,{view:"key",w,d,h,cuts:sample(S.n,k,q),m:["sun","steel","acc"][q-1]}); }), f=Math.log10; const B=[part("bar","all",250,-20,{w:50,d:50,h:f(k**S.n)*24,m:"steel"}),part("bar","use",250,85,{w:50,d:50,h:f(usable(S.n,k))*24,m:"sun"})]; return {B:[...ks,...B],L:[above(B[0],`모두 ${big(k**S.n)}`,{tone:"mute"}),above(B[1],`가능 ${big(usable(S.n,k))}`,{tone:"sun"})],V:[[250,-20,190]]}; }},
      {n:"숫자 원판",k:"직접 해보기",h:"홈이 나란해야 빗장이 빠져요",
       b:`<p>숫자 자물쇠는 원판마다 <b>홈이 하나</b>씩 있어요. 이 자물쇠의 번호는 3, 7, 2예요. 원판을 돌려 번호를 맞춰 보세요.</p>`,
       c:S=>ctl(`<div class="lb">원판 한 칸 돌리기</div><div class="picks">${S.dg.map((v,i)=>`<button type="button" data-act="d${i}" aria-pressed="${v===CODE[i]}">${["왼쪽","가운데","오른쪽"][i]} ${v}</button>`).join("")}</div>`)+`<p>${(m=>m===3?"홈 세 개가 모두 위에 모여 <b>빗장이 쏙 내려왔어요.</b> 이제 고리가 빠져요.":`맞은 원판이 ${m}개예요. 홈이 하나라도 딴 데 있으면 빗장이 원판에 걸려요.`)(S.dg.filter((v,i)=>v===CODE[i]).length)}</p>`,
       r:`원판이 하나 늘 때마다 번호는 열 배가 돼요. 세 개면 1,000가지, 네 개면 10,000가지예요. 생일이나 1234처럼 뻔한 번호는 피해요.`,
       scene:S=>{ const all=S.dg.every((v,i)=>v===CODE[i]), b=part("machine6Lock","ds",0,0,{view:"disc",w:350,d:60,h:160,dg:S.dg,code:CODE}); return {B:[b],L:[{id:"bar",x:b.x+30,y:b.y+30,z:all?132:154,dy:-32,text:all?"빗장이 빠짐":"빗장",tone:all?"ok":"mute"},{id:"rd",x:b.x+175,y:b.y+60,z:0,dy:46,text:"맨 아래 숫자가 지금 번호",tone:"mute"}]}; }},
      {n:"마스터열쇠",k:"직접 해보기",h:"열쇠 하나로 여러 문을 열어요",
       b:`<p>어떤 핀 사이에 <b>얇은 핀</b>을 하나 더 넣으면 나뉘는 자리가 둘이 돼요. 방 열쇠에도, 마스터열쇠에도 줄이 맞아요.</p>`,
       c:S=>{ const b=badAt({...mlock(S.lk),cuts:KEYS[S.mk]}); return ctl(picks("자물쇠","lk",["101호 문","102호 문"],S.lk)+GAP+picks("열쇠","mk",KN,S.mk)+GAP+playBtn("mtwist","돌려 보기",16))+`<p>${b.length?`안 열려요. 핀 ${b.length}개가 막아요.`:S.mk===2?"마스터열쇠는 <b>두 문을 모두</b> 열어요.":"자기 방 열쇠라 열려요."} 이 문은 얇은 핀 때문에 맞는 높이의 짝이 ${nOpen(S.lk)}가지로 늘었어요.</p>`; },
       scene:S=>{ const o=mlock(S.lk), b=lk({w:360,...o,cuts:KEYS[S.mk],km:["acc","violet","sun"][S.mk],a:S.an>4?Math.round(S.an):0}), n=badAt({...o,cuts:KEYS[S.mk]}).length, i=o.M.findIndex(v=>v>0), g=tag("mp",at(b,-10,80,240),"얇은 핀",at(b,43+44*i,84,SH+(S.mk===2?-4:4)),"mute"); return {B:[b],L:[g.L,{id:"st",x:b.x+130,y:b.y+80,z:0,dy:42,text:n?`${KN[S.mk]}: 막힘`:`${KN[S.mk]}: 열림`,tone:n?"bad":"ok"}],W:[g.W]}; }},
      {n:"걸쇠",k:"직접 해보기",h:"문은 어떻게 저절로 잠길까요?",
       b:`<p>비스듬한 <b>걸쇠</b>는 문틀에 닿으면 밀려 들어갔다가, 구멍을 만나면 스프링이 다시 내밀어요. 반대쪽은 납작해서 당겨도 안 빠져요.</p>`,
       c:S=>ctl(picks("종류","kind",["비스듬한 걸쇠","네모 빗장"],S.kind)+GAP+range("문 닫기","cl",S.cl,0,100,2,S.cl>=98?"닫힘":S.cl+"%","열림","닫힘")+GAP+act("knob",S.kind?(S.th?"열쇠로 빗장 넣기":"열쇠로 빗장 내밀기"):S.hold?"손잡이 놓기":"손잡이 돌리기",1))+`<p>${S.bump===1?`<b>걸려서 안 열려요.</b> ${S.kind?"열쇠로 빗장을 넣어야 해요.":"손잡이를 돌려 걸쇠를 당겨야 해요."}`:S.bump===2?"빗장을 내민 채로는 문틀에 부딪혀 안 닫혀요.":S.kind?S.cl>=98?S.th?"빗장이 구멍 깊이 들어갔어요.":"닫혔지만 아직 안 잠겼어요.":"네모 빗장은 저절로 안 잠겨요. 대신 스프링이 없어 밀어도 안 들어가요.":S.cl>=98?S.hold?"걸쇠를 당기고 있어서 문을 열 수 있어요.":"<b>찰칵!</b> 걸쇠가 구멍에 들어갔어요.":S.cl>30?"걸쇠가 문틀에 밀려 들어가요.":"슬라이더를 밀어 문을 닫아 보세요."}</p>`,
       scene:S=>{ const dy=r1((100-S.cl)*.8), r=S.kind?(S.th?0:34):Math.max(S.hold?28:0,need(dy,0)), b=part("machine6Lock","lt",0,0,{view:"latch",w:300,d:182,h:72,dy,r:r1(r),dead:S.kind,turn:S.kind?(S.th?90:0):S.hold?50:0}); return {B:[b],L:[{id:"dr",x:b.x+20,y:b.y+102+dy,z:0,dy:40,text:"문 (위에서 자른 모습)",tone:"mute"},{id:"fr",x:b.x+270,y:b.y+10,z:42,dy:-44,text:"문틀",tone:"mute"},{id:"bt",x:b.x+150-r,y:b.y+40+dy,z:42,dy:-50,text:S.kind?"네모 빗장":"걸쇠",tone:S.bump?"bad":"sun"}],V:[at(b,0,190,0)]}; }},
      {n:"전자 자물쇠",k:"직접 해보기",h:"누구인지 확인하고 모터로 열어요",legend:"다섯 번 틀릴 때마다 3분 쉰다고 보고, 누르는 시간은 빼고 계산했어요.",
       b:`<p>핀 대신 <b>작은 컴퓨터</b>가 맞는지 따지고, 맞으면 모터가 톱니를 돌려 빗장을 당겨요.</p>`,
       c:S=>ctl(picks("여는 방법","way",WAY.map(w=>w[0]),S.way)+GAP+(S.way?"":range("번호 자릿수","num",S.num,4,8,1,S.num+"자리","짧게","길게")+GAP)+picks("건전지","pw",["다 씀","넉넉함"],S.pw)+GAP+playBtn("run","열기",16))+`<p>${!S.pw?"모터가 안 돌아요. 그래서 비상 열쇠나 바깥 전원 자리를 둬요.":S.way?WAY[S.way][1]:`5번 틀리면 3분 쉬게 하면, ${S.num}자리를 다 눌러 보는 데 <b>${(d=>d>=730?`약 ${big(d/365)}년`:`약 ${num(d)}일`)(guess(S.num))}</b>이 걸려요.`}</p>`,
       scene:S=>{ const b=part("machine6Lock","el",0,0,{view:"elec",w:300,d:70,h:200,t:Math.round(S.t*100)/100,pw:S.pw,who:S.way,ok:S.t>0?1:0,text:!S.pw?"":S.t>0?"확인":["＊".repeat(Math.min(6,S.num)),"카드","지문"][S.way],fs:S.t>0||S.way?17:12}); return {B:[b],L:[{id:"kp",x:b.x+20,y:b.y+70,z:0,dy:36,text:"확인하는 쪽",tone:"mute"},{id:"mo",x:b.x+215,y:b.y+70,z:0,dy:36,text:S.t>=1?"빗장이 빠짐":"빗장을 움직이는 쪽",tone:S.t>=1?"ok":"sun"}]}; }}
    ]};
  function DEP(S){ return [5,7,10][S.dep]; }
})();
