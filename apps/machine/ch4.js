"use strict";
/* ═════════ 4장 자동차가 달리고 멈추기 ═════════
   새 부품 셋:
   machine4Car   기울고, 꺾이고, 찌그러지는 자동차. k:"car"(기본) | "seat"(앉은 인형)
   machine4Wheel 방향을 튼 바퀴와 브레이크. k:"tyre" | "rotor" | "drum" | "hand"
   machine4Road  굽이치는 길. su:"dry|wet|snow|ice", hs 높이 목록, of 줄무늬 위치, prof 윤곽을 주면 물 */
{
  // 면마다 바깥 방향을 구해, 보이는 면만 뒤에서 앞으로 그려요
  const nrm=q=>{ let a=0,b=0,c=0; q.forEach((p,i)=>{ const r=q[(i+1)%q.length]; a-=(p[1]-r[1])*(p[2]+r[2]); b-=(p[2]-r[2])*(p[0]+r[0]); c-=(p[0]-r[0])*(p[1]+r[1]); }); const l=Math.hypot(a,b,c)||1; return [a/l,b/l,c/l]; };
  const mesh=F=>F.map(f=>({...f,n:nrm(f.q),k:mean(f.q.map(p=>p[0]+p[1]+p[2]))})).filter(f=>f.n[0]+f.n[1]+f.n[2]>.015).sort((a,b)=>a.k-b.k).map(f=>pg(f.q,typeof f.c==="string"?f.c:f.c[f.n[2]>.6?0:f.n[1]>=f.n[0]?1:2],f.s||"")+(f.on||"")).join("");
  const id3=p=>p, thin='style="stroke-width:.6"', hair=s=>s.replace(/style="fill:([^"]*)"/g,'style="fill:$1;stroke-width:.6"');
  // (x,z) 윤곽을 y0에서 y1까지 밀어낸 면들. ons: {면 번호, a: 앞, b: 뒤}에 덧그릴 그림
  const sweep=(p0,y0,y1,c,T=id3,ons={})=>{ let A=0; p0.forEach((a,i)=>{ const b=p0[(i+1)%p0.length]; A+=a[0]*b[1]-b[0]*a[1]; }); const p=A<0?[...p0].reverse():p0, t=(q,y)=>T([q[0],y,q[1]]);
    return [{q:p.map(q=>t(q,y1)),c,on:ons.a},{q:[...p].reverse().map(q=>t(q,y0)),c,on:ons.b},...p.map((a,i)=>{ const b=p[(i+1)%p.length]; return {q:[t(a,y1),t(a,y0),t(b,y0),t(b,y1)],c,on:ons[i]}; })]; };
  const dec=(q,T,f,s=NOL)=>pg(q.map(T),f,s);
  // 바퀴: (u 앞쪽, v 축, z). 가운데가 원점, T로 옮기고 돌려요
  const tyre=(r,t,o,T)=>{ const a=(o.a||0)*Math.PI/180, sq=o.sq||0, lo=-r+sq*r*.5, R=(k,n=26)=>ringP(0,0,r*k,n).map(([u,z])=>[u,Math.max(z,lo)]);
    const hub=(v,m)=>{ const L=(q)=>q.map(([u,z])=>[u*1,v,z]), at=(q,f,s)=>dec(L(q),T,f,s); let s=at(R(.68),o.st==="bad"?"#e59b8d":"#cfd6de","")+at(R(.57),"#5d6976"); for(let i=0;i<5;i++){ const h=m*a+i*1.2566, c=Math.cos(h), e=Math.sin(h), n=r*.085; s+=at([[-e*n,c*n],[c*r*.62-e*n*1.3,e*r*.62+c*n*1.3],[c*r*.62+e*n*1.3,e*r*.62-c*n*1.3],[e*n,-c*n]],"#eef2f6",'class="k"'); } return s+at(R(.15,14),o.hub||"var(--acc)",""); };
    const F=sweep(R(1),-t/2,t/2,o.m==="snow"?MAT.teal:MO.rubber,T,{a:hub(t/2,-1),b:hub(-t/2,-1)}); return F.map((f,i)=>i>1?{...f,s:thin}:f); };
  const wheel=(r,t,o,T)=>hair(mesh(tyre(r,t,o,T)));
  const yaw=(th,cx,cy,cz=0)=>{ const c=Math.cos(th*Math.PI/180), s=Math.sin(th*Math.PI/180); return ([x,y,z])=>[cx+x*c-y*s,cy+x*s+y*c,cz+z]; };

  const car=(w,d,h,o)=>{
    const L=o.len||w, B=o.wid||d*.86, m=mm(o,"acc"), r=L*.092, cr=o.cr||0, pit=o.pit||0, rol=o.rol||0, hv=o.hv||0, G=yaw(o.th||0,w/2,d/2);
    const T=([x,y,z])=>G([x,y,z+hv+pit*x+rol*y]), X=k=>(k-.5)*L, Z=k=>k*h;
    const D=([k,z])=>{ let u=k,v=z; if(cr&&k>.74){ const e=(k-.74)/.26; u=.74+(k-.74)*(1-.54*cr); if(z>.45) v+=cr*.2*Math.sin(Math.PI*Math.min(1,e*1.05))*(k>.9?.4:1); } return [X(u),Z(v)]; };
    const pr=[[1,.28],[.985,.5],[.92,.545],[.86,.577],[.8,.6],[.66,.96],[.33,.96],[.2,.58],[.02,.52],[0,.28]].map(D), hy=B/2, gl="#cfe4f5", yy=y=>q=>T([q[0],y,q[1]]);
    const sideOn=y=>{ const t=yy(y), P2=(a,f,s="")=>pg(a.map(q=>t(D(q))),f,s); let s=P2([[.25,.6],[.355,.9],[.49,.9],[.49,.6]],gl)+P2([[.52,.6],[.52,.9],[.645,.9],[.755,.6]],gl); for(const k of [.2,.8]) s+=pg(ringP(X(k)-(k>.5?cr*L*.02:0),r*.98,r*1.2,22).filter(q=>q[1]>=Z(.28)-.1).map(q=>t(q)),"#222932",NOL); s+=P2([[0,.4],[.035,.4],[.035,.5],[.018,.5]],o.brk?"#ff5a45":"#a8443a",'class="k"')+P2([[.93-cr*.02,.4],[.988,.4],[.982,.49],[.93-cr*.02,.49]],"#fff2c2",'class="k"'); if(o.text) s+=word(o.text,"F",...t([X(.5),Z(.44)]),o.fs||h*.16); return s; };
    const quad=(a,b,f,y0,y1)=>pg([[...a],[...b]].flatMap(([k,z],i)=>i?[T([...pt(k,z,y1)]),T([...pt(k,z,y0)])]:[T([...pt(k,z,y0)]),T([...pt(k,z,y1)])]),f); function pt(k,z,y){ const q=D([k,z]); return [q[0],y*hy,q[1]]; }
    const ons={a:sideOn(hy),b:sideOn(-hy),0:quad([.997,.32],[.989,.45],"#fff2c2",-.88,-.55)+quad([.997,.32],[.989,.45],"#fff2c2",.55,.88),4:quad([.785,.638],[.672,.93],"#b7d3ea",-.84,.84),6:quad([.316,.92],[.215,.625],"#b7d3ea",-.82,.82),8:quad([.017,.49],[.006,.36],o.brk?"#ff5a45":"#a8443a",-.9,-.55)+quad([.017,.49],[.006,.36],o.brk?"#ff5a45":"#a8443a",.55,.9)};
    const fz=o.fz||0, bz=o.bz||0, W=(k,y,st,z,tag)=>{ const c=Math.cos(st*Math.PI/180), s=Math.sin(st*Math.PI/180), x0=X(k)-(k>.5?cr*L*.02:0); return wheel(r,B*.18,{a:o.a||0,sq:o.sq,hub:o.hot===tag?"var(--bad)":undefined,st:o.hot===tag?"bad":""},([u,v,q])=>G([x0+u*c-v*s,y+u*s+v*c,r+z+q])); };
    const th=(o.th||0)*Math.PI/180, near=Math.cos(th)-Math.sin(th)>0?1:-1, front=Math.cos(th)+Math.sin(th)>0, set=s=>{ const A=[W(.8,s*hy*.93,s>0?(o.sr||0):(o.sl||0),fz,s>0?"fr":"fl"),W(.2,s*hy*.93,0,bz,s>0?"rr":"rl")]; return (front?A.reverse():A).join(""); };
    const body=mesh(sweep(pr,-hy,hy,m,T,ons)); return set(-near)+(o.gh?`<g opacity="${o.gh}">${body}</g>`:body)+set(near);
  };

  // 앉은 인형: go 앞으로 나간 정도(그림 좌표), nod 고개, bag 0~1, belt 0|1, gap 머리 받침과의 틈, tau 띠가 팽팽하면 1
  const seat=(w,d,h,o)=>{ const k=h/170, y0=d*.18, y1=d*.82, go=(o.go||0), hd=o.head??go, sk=MO.brass, S=(p,a,b,c)=>ext(p.map(q=>[q[0]*k,q[1]*k]),a,b,c);
    const cap=(a,b,r,n=8)=>{ const t=Math.atan2(b[1]-a[1],b[0]-a[0]), P=[]; for(let i=0;i<=n;i++) P.push([a[0]+Math.cos(t+Math.PI/2+i*Math.PI/n)*r,a[1]+Math.sin(t+Math.PI/2+i*Math.PI/n)*r]); for(let i=0;i<=n;i++) P.push([b[0]+Math.cos(t-Math.PI/2+i*Math.PI/n)*r,b[1]+Math.sin(t-Math.PI/2+i*Math.PI/n)*r]); return P; };
    const hip=[72+go*.45,48], sh=[56+go*1,100+(-go*.1)], hc=[62+hd,128-go*.12-(o.nod||0)*.12], knee=[122+go*.35,54], ft=[150,18], rx=36-(o.gap||0);
    let s=S([[14,8],[104,8],[112,34],[26,36]],0,d,MAT.navy)+S(cap([24,34],[rx-4,104],13),0,d,MAT.navy)+S([[rx-9,116],[rx+1,116],[rx+3,148],[rx-7,150]],d*.18,d*.82,o.rest===0?MAT.off:MAT.navy);
    if(o.dash!==0) s+=S([[196,20],[w/k-2,20],[w/k-2,96],[206,92],[190,70]],0,d,MAT.steel)+S(cap([168,74],[182,106],5),d*.12,d*.88,MO.rubber);
    s+=S(cap(knee,ft,9),y0,y1,MAT.steel)+S(cap(hip,knee,12),y0,y1,MAT.steel)+S(cap(hip,sh,17),y0,y1,sk);
    if(o.bag) s+=S(ringP(172-34*o.bag,96+6*o.bag,44*o.bag,26).map(([x,z])=>[172-34*o.bag+(x-172+34*o.bag)*.78,z]),d*.08,d*.92,MAT.white);
    s+=S(cap([(sh[0]+hc[0])/2,(sh[1]+hc[1])/2-3],[(sh[0]+hc[0])/2+1,(sh[1]+hc[1])/2+3],6),d*.38,d*.62,sk)+S(ringP(hc[0],hc[1],16.5,24),d*.24,d*.76,sk);
    const Y=d*.76, dot=(a,b,f)=>pg([[0,0],...seq(9,i=>[Math.cos(a+(b-a)*i/8)*7,Math.sin(a+(b-a)*i/8)*7])].map(q=>[(hc[0]+q[0])*k,Y,(hc[1]+q[1])*k]),f,NOL); for(let i=0;i<4;i++) s+=dot(i*Math.PI/2,(i+1)*Math.PI/2,i%2?"#fff":"#1c232c");
    s+=S(cap([sh[0]+6,sh[1]-6],[sh[0]+34+go*.2,sh[1]-34],6.5),y1,y1+d*.12,sk)+S(cap([sh[0]+34+go*.2,sh[1]-34],[Math.max(sh[0]+60,o.bag?0:150+go*.2),sh[1]-20],6),y1,y1+d*.12,sk);
    if(o.belt){ const c=o.tau?"var(--bad)":"#e8a33a", q=(a,b)=>line([[a[0]*k,b,a[1]*k]],"",0); s+=line([[(sh[0]-9)*k,y1+1,(sh[1]+14)*k],[(sh[0]+18)*k,y1+1,(sh[1]-14)*k],[(hip[0]+15)*k,y1+1,(hip[1]+8)*k]],"var(--line-art,#1d2736)",9)+line([[(sh[0]-9)*k,y1+1,(sh[1]+14)*k],[(sh[0]+18)*k,y1+1,(sh[1]-14)*k],[(hip[0]+15)*k,y1+1,(hip[1]+8)*k]],c,6)+line([[(hip[0]-12)*k,y1+1,(hip[1]-4)*k],[(hip[0]+16)*k,y1+1,(hip[1]+10)*k]],"var(--line-art,#1d2736)",9)+line([[(hip[0]-12)*k,y1+1,(hip[1]-4)*k],[(hip[0]+16)*k,y1+1,(hip[1]+10)*k]],c,6)+line([[(sh[0]-9)*k,y1+1,(sh[1]+14)*k],[14*k,y1+1,132*k]],c,5); }
    return s; };

  const heat=t=>{ t=Math.max(0,Math.min(1,t)); const f=(a,b)=>Math.round(a+(b-a)*t); return [`rgb(${f(223,255)},${f(230,150)},${f(238,96)})`,`rgb(${f(196,246)},${f(206,98)},${f(217,50)})`,`rgb(${f(147,190)},${f(163,58)},${f(182,34)})`]; };
  Object.assign(ART,{
    machine4Car:(w,d,h,o)=>o.k==="seat"?seat(w,d,h,o):car(w,d,h,o),
    machine4Wheel(w,d,h,o){ const x=w/2,z=h/2,r=w/2.1,a=(o.a||0)*Math.PI/180;
      // 디스크 브레이크: g 틈(0이면 꽉 잡음), ht 뜨거운 정도(0~1)
      if(o.k==="rotor"){ const H=heat(o.ht||0), g=(o.g??1)*d*.1, ya=d*.44, yb=d*.56; let s=ext([[x+r*.12,z+r*.42],[x+r*.72,z+r*.42],[x+r*.72,z+r*1.02],[x+r*.12,z+r*1.02]],ya-g-d*.16,ya-g,MAT.sun)+hair(ext(ringP(x,z,r,36),ya,yb,H)); s+=face(x,z,r*.55,yb,H[2],"")+hair(ext(ringP(x,z,r*.5,26),yb,yb+d*.08,MAT.steel))+face(x,z,r*.17,yb+d*.08,"#2a313b"); for(let i=0;i<5;i++) s+=face(x+Math.cos(a+i*1.2566)*r*.34,z+Math.sin(a+i*1.2566)*r*.34,r*.055,yb+d*.08,"#5d6976",""); for(let i=0;i<18;i++){ const t=a+i*Math.PI/9, e=.66+(i%3)*.1; s+=pg(ringP(x+Math.cos(t)*r*e,z+Math.sin(t)*r*e,r*.028,8).map(q=>[q[0],yb,q[1]]),"#39424e",NOL); }
        const pad=[[x+r*.12,z+r*.42],[x+r*.72,z+r*.42],[x+r*.72,z+r*.96],[x+r*.12,z+r*.96]]; s+=ext(pad,yb+g,yb+g+d*.12,MAT.sun); s+=cube(x+r*.04,ya-d*.3,z+r*1.06,r*.78,d*.92,r*.2,mm(o,"bad")); return s+ext([[x+r*.3,z+r*.5],[x+r*.56,z+r*.5],[x+r*.62,z+r*1.06],[x+r*.24,z+r*1.06]],d*.9,d*1.02,mm(o,"bad")); }
      // 드럼 브레이크: g 틈(0이면 안벽에 닿음)
      if(o.k==="drum"){ const H=heat(o.ht||0), g=(o.g??1)*r*.07, q=(o.st==="busy"); let s=hair(ext(ringP(x,z,r,36),d*.2,d*.9,H))+face(x,z,r*.88,d*.9,"#39424e",""); const arc=(m)=>{ const P=[]; for(let i=0;i<=12;i++){ const t=-1.15+2.3*i/12; P.push([x+m*(g*-1+Math.cos(t)*r*.86),z+Math.sin(t)*r*.86]); } for(let i=12;i>=0;i--){ const t=-1.15+2.3*i/12; P.push([x+m*(g*-1+Math.cos(t)*r*.62),z+Math.sin(t)*r*.62]); } return P; };
        const Y=d*.9; for(const m of [1,-1]){ const p=arc(m); s+=pg(p.map(q=>[q[0],Y,q[1]]),"#b7c3d1")+pg([...p.slice(0,13),...[...p.slice(0,13)].reverse().map(([u,v])=>[x+(u-x)*.92,z+(v-z)*.92])].map(q=>[q[0],Y,q[1]]),"var(--sun)"); }
        s+=pg([[x-r*.3,z+r*.62],[x+r*.3,z+r*.62],[x+r*.3,z+r*.82],[x-r*.3,z+r*.82]].map(q=>[q[0],Y,q[1]]),"var(--bad)")+line([[x-r*.3+g*-1,Y,z+r*.72],[x-r*.46+g,Y,z+r*.72]],"#eef2f6",5)+line([[x+r*.3+g,Y,z+r*.72],[x+r*.46-g,Y,z+r*.72]],"#eef2f6",5)+line(seq(15,i=>[x-r*.44+i*r*.063,Y,z-r*.42+(i%2?r*.05:-r*.05)]),"#eef2f6",2.4)+face(x,z,r*.2,Y,"#cfd6de",""); for(let i=0;i<5;i++) s+=face(x+Math.cos(a+i*1.2566)*r*.94,z+Math.sin(a+i*1.2566)*r*.94,r*.035,Y,"#5d6976",""); return s; }
      // 핸들
      if(o.k==="hand"){ let s=hair(ext(ringP(x,z,r,36),d*.3,d*.8,MO.rubber))+face(x,z,r*.84,d*.8,"var(--stage)",""); for(const t of [0,Math.PI,-Math.PI/2]){ const c=Math.cos(a+t), e=Math.sin(a+t), n=r*.09; s+=pg([[x-e*n,z+c*n],[x+c*r*.86-e*n,z+e*r*.86+c*n],[x+c*r*.86+e*n,z+e*r*.86-c*n],[x+e*n,z-c*n]].map(q=>[q[0],d*.8,q[1]]),"#5d6976"); } s+=hair(ext(ringP(x,z,r*.27,22),d*.8,d*1.05,mm(o,"acc"))); return s+pg(ringP(x+Math.cos(a+Math.PI/2)*r*.92,z+Math.sin(a+Math.PI/2)*r*.92,r*.07,10).map(q=>[q[0],d*.8,q[1]]),"var(--sun)"); }
      // 방향을 튼 바퀴: th 꺾인 각도, a 구른 각도, tw 폭
      const th=(o.th||0)*Math.PI/180, c=Math.cos(th), s=Math.sin(th), R=h/2; return wheel(R,o.tw||w*.36,o,([u,v,q])=>[w/2+u*c-v*s,d/2+u*s+v*c,R+q]); },
    machine4Road(w,d,h,o){ if(o.prof) return ext(o.prof,0,d,["rgba(150,208,246,.62)","rgba(84,160,222,.55)","rgba(58,128,196,.6)"]); const C4={dry:["#7b8590","#5d6671","#49515b"],wet:["#5f7288","#47586b","#364453"],snow:["#f4f8fc","#d5dfe9","#bccad8"],ice:["#cfe9f7","#a6cfe4","#86b4cc"]}, m=C4[o.su||"dry"], hs=o.hs, n=hs?hs.length-1:1, H=i=>h+(hs?hs[i]:0), T=t=>{ const u=Math.max(0,Math.min(1,t/w))*n, i=Math.min(n-1,Math.floor(u)); return hs?h+hs[i]+(hs[i+1]-hs[i])*(u-i):h; };
      let s=pg([[0,d,0],...seq(n+1,i=>[i*w/n,d,H(i)]),[w,d,0]],m[1])+pg([[w,0,0],[w,d,0],[w,d,H(n)],[w,0,H(n)]],m[2]); s+=pg([...seq(n+1,i=>[i*w/n,0,H(i)]),...seq(n+1,i=>[w-i*w/n,d,H(n-i)])],m[0],hs?thin:""); if(o.skid) for(const y of [.24,.72]) s+=pg([[o.skid[0],d*y,h],[o.skid[1],d*y,h],[o.skid[1],d*(y+.07),h],[o.skid[0],d*(y+.07),h]],"rgba(20,24,30,.55)",NOL);
      if(o.lane!==0){ const g=o.dash||46, of=((o.of||0)%g+g)%g, ln=o.su==="snow"||o.su==="ice"?"rgba(90,110,130,.35)":"rgba(255,255,255,.85)"; for(let x=of-g;x<w;x+=g){ const a=Math.max(0,x), b=Math.min(w,x+g*.5); if(b-a>1) for(const y of (o.lanes||[.5])) s+=pg([[a,d*y-d*.012,T(a)],[b,d*y-d*.012,T(b)],[b,d*y+d*.012,T(b)],[a,d*y+d*.012,T(a)]],ln,NOL); } }
      if(o.su==="wet"&&!hs) for(let i=0;i<5;i++) s+=disc(w*(.12+i*.19),d*(i%2?.24:.76),h,d*.07,"rgba(190,220,245,.35)",NOL); return s; }
  });
  Object.assign(SIZE,{machine4Car:[180,84,76],machine4Wheel:[90,90,90],machine4Road:[600,110,6]});
}

const BRAKE=(()=>{
  const pc=x=>Math.round(x*100)+"%";
  const gr=9.8, M=1500, ro=(v,k=0)=>v.toLocaleString("ko-KR",{maximumFractionDigits:k,minimumFractionDigits:0});
  const E=v=>.5*M*(v/3.6)**2/1000, water=v=>E(v)/(4.186*80);
  const SU=["dry","wet","snow"], ROAD=["마른 길","젖은 길","눈길"], MU=[.8,.5,.25];
  const react=S=>S.v5/3.6*[1,2][S.rt], brakeD=S=>(S.v5/3.6)**2/(2*MU[S.su]*gr);
  // 달리다 t초 뒤 간 거리(반응 시간 동안은 그대로 달려요)
  const at5=(S,t)=>{ const v=S.v5/3.6, a=MU[S.su]*gr, r=[1,2][S.rt], u=Math.max(0,Math.min(v/a,t-r)); return v*Math.min(t,r)+v*u-a*u*u/2; };
  // 미끄러진 정도(슬립)에 따른 붙잡는 힘
  const mu=(s,D=.9,c=1.55)=>D*Math.sin(c*Math.atan(9*s)), SIDE=.08;
  const fx=s=>{ const k=Math.hypot(s,SIDE); return mu(k)*s/k; }, fy=s=>{ const k=Math.hypot(s,SIDE); return mu(k)*SIDE/k; }, FX=Math.max(...seq(101,i=>fx(i/100)));
  const abs=memo((su,on)=>{ const D=[.9,.55,.25][su], cc=[1.55,1.72,1.55][su], m=375, I=1.2, R=.3, dt=.0005, out=[]; let v=25,w=25,T=0,t=0,d=0,rel=0,lock=0; while(v>.3&&t<20){ const s=Math.max(0,(v-w)/v), f=mu(s,D,cc)*m*gr; if(on){ if(s>.22) rel=1; else if(s<.07) rel=0; T+=(rel?-14000:7000)*dt; } else T+=7000*dt; T=Math.max(0,Math.min(2600,T)); v-=f/m*dt; w=Math.max(0,Math.min(v,w+(f*R-T)/I*R*dt)); if(w<=0) lock+=dt; d+=v*dt; if(Math.round(t/dt)%40===0) out.push([v,w]); t+=dt; } out.push([0,0]); return {out,d,t,lock}; });
  const PW=(M*gr*Math.sin(Math.atan(.1))-M*gr*.012-.5*1.2*.65*(60/3.6)**2)*60/3.6;
  const temp=memo((min,en)=>{ let T=20; for(let i=0;i<min*60;i++) T+=(PW*(en?.4:1)-40*(T-20))/18400; return T; }), bite=T=>T<300?1:Math.max(.4,1-(T-300)/400);
  const spinC=S=>`${S.w<=0?"멈췄어요. 다시 돌려 보세요.":S.pr?`양쪽 패드가 <b>${ro(S.pr*1000)}N</b>씩 눌러서, 바퀴를 ${ro(torque(S))}N·m의 힘으로 붙들어요.`:"패드가 닿지 않아 바퀴가 그대로 돌아요. 세기를 올려 보세요."}`;
  const torque=S=>2*.4*S.pr*1000*.12;
  const chain=S=>{ const a=S.ft, b=a*4, c=b*(S.bo?1:4), pa=c/4e-4, d=pa*28e-4; return [a,b,c,d,pa]; };
  return {id:"brake",title:"멈추는 힘",sub:"달리던 차를 세우면, 그 많던 기운은 어디로 갈까요?",legend:SIM,key:"브레이크 디스크 드럼 캘리퍼 패드 ABS 제동 거리 공주 거리 페이드 부스터 마찰열",
    init:()=>({step:0,v:60,q:1,a:0,pr:3,w:60,ht:0,ft:100,bo:0,v5:50,su:0,rt:0,t5:-1,sl:15,s7:1,on:1,t7:0,mi:5,en:0}),
    enter:S=>{ S.q=1; S.w=60; S.ht=0; S.a=0; S.t5=-1; S.t7=0; },
    changed:(S,k)=>{ if(k==="v") S.q=1; if("v5 su rt".includes(k)) S.t5=-1; if(k==="s7"||k==="on") S.t7=0; },
    acts:{
      heat:(S,dt)=>{ if(S.q<=0) S.q=1; const v=S.v/3.6; S.q=Math.max(0,S.q-7*dt/v); S.a+=S.q*v*dt*60; return S.q>0; },
      spin:(S,dt)=>{ if(S.w<=0){ S.w=60; S.ht=0; } const w0=S.w; S.w=Math.max(0,S.w-torque(S)/34*.3*3.6*dt); S.ht=Math.min(1,S.ht+(w0*w0-S.w*S.w)/3600*.8); S.a+=S.w*dt*5; return S.w>0; },
      stop5:(S,dt)=>{ const T=[1,2][S.rt]+S.v5/3.6/(MU[S.su]*gr); if(S.t5<0||S.t5>=T) S.t5=0; S.t5=Math.min(T,S.t5+dt*1.4); return S.t5<T; },
      roll:(S,dt)=>{ S.a+=dt*150; },
      abs:(S,dt)=>{ const A=abs(S.s7,S.on), T=A.out.length-1; if(S.t7>=T) S.t7=0; S.t7=Math.min(T,S.t7+dt*(S.s7===2?60:32)); S.a+=A.out[Math.floor(S.t7)][1]*dt*22; S.b=(S.b||0)+A.out[Math.floor(S.t7)][0]*dt*9; return S.t7<T; }},
    goals:[["움직임이 열로 바뀌기",0],["원판을 집는 디스크",1],["안에서 미는 드럼",2],["발 힘이 커지는 길",3],["멈추는 거리 재기",4],["바퀴가 잠기면",5],["ABS가 하는 일",6],["뜨거우면 덜 들어요",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["지금 빠르기",ro(S.v*S.q)+"km/h",0],["움직이는 기운",ro(E(S.v*S.q))+"kJ",1]]; if(s===1||s===2) return [["바퀴 빠르기",ro(S.w)+"km/h",0],["붙드는 힘",ro(torque(S))+"N·m",1]];
      if(s===3){ const c=chain(S); return [["밟은 힘",ro(c[0])+"N",0],["원판을 누르는 힘",ro(c[3])+"N",1]]; } if(s===4) return [["멈출 때까지",ro(react(S)+brakeD(S))+"m",1]]; if(s===5) return [["미끄러진 정도",S.sl+"%",0],["멈추는 힘",pc(fx(S.sl/100)/FX),1]];
      if(s===6){ const A=abs(S.s7,S.on), [v,w]=A.out[Math.floor(S.t7)]; return [["차 빠르기",ro(v*3.6)+"km/h",0],["바퀴 빠르기",ro(w*3.6)+"km/h",1]]; } const T=temp(S.mi,S.en); return [["브레이크 온도",`약 ${ro(T)}°C`,1],["듣는 정도",pc(bite(T)),T>300?1:0]]; },
    steps:[
      {n:"열로 바꾸기",k:"직접 해보기",h:"멈추면 브레이크가 뜨거워져요",
       b:`<p>손을 비비면 따뜻해지죠. 브레이크도 똑같아요. 달리는 차의 기운(<b>운동 에너지</b>)을 문질러서 <b>열</b>로 바꿔요.</p>`,
       c:S=>ctl(range("달리는 빠르기","v",S.v,20,120,10,S.v+"km/h","천천히","빨리")+GAP+playBtn("heat","브레이크 밟기",16))+`<p>1.5톤 차가 ${S.v}km/h로 달리면 <b>${ro(E(S.v))}kJ</b>예요. 물 ${ro(water(S.v),1)}L를 20도에서 100도까지 데울 만한 열이에요.</p>`,
       r:`빠르기가 두 배면 기운은 네 배예요. 전기차와 하이브리드차는 일부를 전기로 되돌려 담아요.`,
       scene:S=>{ const e=E(S.v*S.q), t=E(S.v)-e, r=part("machine4Road","rd",-90,70,{w:430,d:120,h:6,z:-6,of:-S.a*.9}), c=part("machine4Car","car",-90,70,{a:S.a,brk:S.q<1?1:0,pit:S.q<1&&S.q>0?-.03:0,m:"acc"}), d=part("machine4Wheel","dk",-170,-150,{k:"rotor",w:100,d:50,h:100,a:-S.a,g:S.q<1?0:1,ht:t/833}), b1=part("bar","e1",105,-110,{w:52,d:52,h:4+e*.17,m:"acc"}), b2=part("bar","e2",250,-110,{w:52,d:52,h:4+t*.17,m:"bad"}); return {B:[r,c,d,b1,b2],L:[under(d,"브레이크"),above(b1,ro(e)+"kJ"),under(b1,"움직임"),above(b2,ro(t)+"kJ",{tone:t?"bad":"mute"}),under(b2,"열")],V:[[105,-110,150],[250,-110,150]]}; }},
      {n:"디스크",k:"직접 해보기",h:"도는 원판을 양쪽에서 집어요",
       b:`<p>자전거 브레이크를 닮았어요. 바퀴와 함께 도는 <b>디스크</b>를, 집게(<b>캘리퍼</b>)가 두 <b>패드</b>로 꽉 집어요.</p>`,
       c:S=>ctl(range("집는 세기","pr",S.pr,0,10,1,S.pr?S.pr+"단계":"놓음","놓음","세게")+GAP+playBtn("spin","바퀴 돌리기",16))+`<p>${spinC(S)}</p>`,
       r:`원판이 바깥에 드러나 있어서 바람에 빨리 식어요. 구멍이나 속 빈 틈으로 바람을 더 통하게 하기도 해요.`,
       scene:S=>{ const d=part("machine4Wheel","dk",0,0,{k:"rotor",w:230,d:84,h:230,a:-S.a,g:S.pr?0:1,ht:S.ht}); return {B:[d],L:[{id:"l1",x:0,y:60,z:0,dy:44,text:S.ht>.4?"뜨거워진 디스크":"디스크",tone:S.ht>.4?"bad":"mute"},{id:"l2",x:120,y:0,z:240,dy:-6,text:"캘리퍼",tone:"mute"},{id:"l3",x:110,y:60,z:130,dy:20,text:S.pr?"패드가 닿음":"패드가 떨어짐",tone:S.pr?"sun":"mute"}],V:[[-140,0,0],[180,0,260],[0,120,0]]}; }},
      {n:"드럼",k:"직접 해보기",h:"통 안에서 밖으로 밀어요",
       b:`<p>이번에는 반대예요. 도는 통(<b>드럼</b>) 안에서 반달 모양 <b>슈</b> 두 개가 벌어지며 안벽을 문질러요.</p>`,
       c:S=>ctl(range("미는 세기","pr",S.pr,0,10,1,S.pr?S.pr+"단계":"놓음","놓음","세게")+GAP+playBtn("spin","바퀴 돌리기",16))+`<p>${S.w<=0?"멈췄어요. 다시 돌려 보세요.":S.pr?"위쪽 작은 통이 슈를 양옆으로 밀고 있어요. 발을 떼면 용수철이 도로 오므려요.":"슈가 오므라져 있어 드럼이 자유롭게 돌아요."}</p>`,
       r:`슈 하나는 도는 힘에 말려들어 저절로 더 세게 물려요. 대신 속에 갇힌 열이 늦게 식어서, 승용차는 앞바퀴에 디스크를 써요.`,
       scene:S=>{ const d=part("machine4Wheel","dr",-30,0,{k:"drum",w:230,d:60,h:230,a:-S.a,g:S.pr?0:1,ht:S.ht*.6}), k=part("machine4Wheel","dk",240,-60,{k:"rotor",w:96,d:46,h:96,a:-S.a,g:S.pr?0:1,ht:S.ht}); return {B:[d,k],L:[{id:"l1",x:-30,y:30,z:226,dy:-24,text:"도는 드럼",tone:"mute"},{id:"l2",x:-134,y:30,z:115,dy:0,text:S.pr?"슈가 벌어짐":"슈",tone:S.pr?"sun":"mute"},{id:"l3",x:-30,y:30,z:0,dy:46,text:"드럼 브레이크",tone:"mute"},under(k,"디스크와 견주기")],V:[[-160,0,0],[100,0,250]]}; }},
      {n:"발 힘 키우기",k:"직접 해보기",h:"발끝의 힘이 몇십 배로 커져요",
       b:`<p>비결은 세 번 키우기예요. <b>지렛대</b> 페달, 공기 힘을 빌리는 <b>부스터</b>, 좁은 통에서 넓은 통으로 미는 <b>기름</b>이에요.</p>`,
       c:S=>{ const c=chain(S); return ctl(range("발로 밟는 힘","ft",S.ft,50,200,10,S.ft+"N","살짝","꾹")+picks("부스터","bo",["일하는 중","꺼짐"],S.bo))+`<p>${S.ft}N(약 ${ro(S.ft/gr)}kg 무게)이 <b>${ro(c[3])}N</b>으로, <b>${ro(c[3]/c[0])}배</b>가 됐어요.${S.bo?" 부스터가 없으면 네 배 더 세게 밟아야 해요.":""}</p>`; },
       r:`페달 4배, 부스터 4배, 기름통 넓이 7배로 본 예시예요. 부스터가 꺼져도 더 세게 밟으면 서요.`,
       scene:S=>{ const c=chain(S), k=(S.ft-50)/150, p=[-300+28*k,40], q=[-318,190], j=[-318+(p[0]+318)*.3,190-150*.3];
         const B=[prism("pv",[[-332,182],[-304,182],[-304,206],[-332,206]],{y:-14,t:36,tone:"dark"}),rod("pd",q,p,{width:12,y:0,t:12,tone:""}),prism("fp",[[p[0]-26,p[1]-6],[p[0]+8,p[1]-6],[p[0]+8,p[1]+8],[p[0]-26,p[1]+8]],{y:-12,t:36,tone:"sun"}),rod("ps",j,[-212,146],{width:8,y:0,t:10,tone:""}),
           {id:"bs",x:-212,y:-50,z:90,w:46,d:112,h:112,axis:"x",p:circleP(),tone:S.bo?"":"acc"},{id:"ms",x:-166,y:-12,z:128,w:92,d:36,h:36,axis:"x",p:circleP(),tone:"dark"}], cy=part("cylinderO","cy",110,0,{w:84,d:84,h:120,s:.2+k*.7,f:1}), d=part("machine4Wheel","dk",265,0,{k:"rotor",w:120,d:60,h:120,g:.2,ht:k*.4,a:20});
         return {B:[...B,cy,d],L:[{id:"a",x:p[0],y:0,z:p[1],dy:34,text:`발 ${ro(c[0])}N`,tone:"sun"},{id:"b",x:-300,y:0,z:206,dy:-26,text:`지렛대 ${ro(c[1])}N`,tone:"mute"},{id:"c",x:-130,y:0,z:206,dy:-22,text:S.bo?`부스터 없이 ${ro(c[2])}N`:`부스터 ${ro(c[2])}N`,tone:S.bo?"bad":"mute"},{id:"e",x:110,y:0,z:120,dy:-30,text:`기름이 밀기 ${ro(c[3])}N`,tone:"sun"},under(d,"패드가 집기")],W:[{p:[[-70,0,140],[-20,0,140],[-20,0,10],[62,0,10]],tone:"road",flow:go2(1.4,"sun",3)},{...link(cy,d,{z:10}),flow:null}],V:[[-330,0,230],[320,0,0]]}; }},
      {n:"멈추는 거리",k:"직접 해보기",h:"밟자마자 서는 차는 없어요",
       b:`<p>보고 밟기까지 그대로 달린 <b>공주 거리</b>에, 밟은 뒤 더 간 <b>제동 거리</b>를 더해야 해요.</p>`,
       c:S=>ctl(range("빠르기","v5",S.v5,30,100,10,S.v5+"km/h","30","100")+picks("길","su",ROAD,S.su)+picks("밟기까지","rt",["1초","2초 (한눈팔 때)"],S.rt)+GAP+playBtn("stop5","위험을 본 순간부터",16))+`<p>${ro(react(S))}m + ${ro(brakeD(S))}m = <b>${ro(react(S)+brakeD(S))}m</b>. 빠르기가 두 배면 제동 거리는 네 배예요.</p>`,
       scene:S=>{ const k=2.55, x0=-250, r=react(S), b=brakeD(S), t=S.t5<0?0:S.t5, x=at5(S,t)*k, s=S.t5<0||S.t5>=0, R=part("machine4Road","rd",30,20,{w:720,d:120,h:6,z:-6,su:SU[S.su]}), c=part("machine4Car","car",x0-42+x,20,{w:92,d:46,h:40,a:x*3.2,brk:t>[1,2][S.rt]?1:0,pit:t>[1,2][S.rt]&&x<(r+b)*k-1?-.05:0});
         const m1=part("bar","m1",x0+r*k/2,112,{w:Math.max(2,r*k),d:26,h:8,m:"sun"}), m2=part("bar","m2",x0+r*k+b*k/2,112,{w:Math.max(2,b*k),d:26,h:8,m:"acc"}), e=x0+(r+b)*k;
         return {B:[R,c,m1,m2],L:[{id:"r",x:x0+r*k/2,y:125,z:0,dy:30,text:`생각하는 동안 ${ro(r)}m`,tone:"sun"},{id:"b",x:x0+r*k+b*k/2,y:125,z:0,dy:66,text:`밟은 뒤 ${ro(b)}m`,tone:"mute"},{id:"e",x:e,y:-60,z:0,dy:-34,text:`${ro(r+b)}m에서 멈춤`,tone:"bad"}],W:[{p:[[e,-40,1],[e,80,1]],tone:"bad",over:1}],V:[[-330,20,60],[390,20,30]]}; }},
      {n:"잠기면",k:"직접 해보기",h:"바퀴가 멈춰 버리면 미끄러져요",
       b:`<p>바퀴는 땅보다 <b>조금 천천히</b> 돌 때 가장 잘 버텨요. 너무 세게 밟아 바퀴가 멈춰 버리면(<b>잠김</b>) 고무가 땅 위를 그냥 미끄러져요.</p>`,
       c:S=>ctl(range("미끄러진 정도","sl",S.sl,0,100,5,S.sl+"%","땅과 똑같이","완전히 잠김")+GAP+playBtn("roll","달리기",16))+`<p>${S.sl===0?"미끄러짐이 전혀 없으면 멈추는 힘도 없어요. 그냥 굴러갈 뿐이에요.":S.sl<=10?"조금만 미끄러져도 힘이 빠르게 커져요.":S.sl<=30?"멈추는 힘이 <b>거의 가장 큰</b> 자리예요. 핸들도 아직 들어요.":S.sl<100?"멈추는 힘이 줄고, 옆으로 버티는 힘은 더 크게 줄었어요.":"완전히 잠겼어요. 옆으로 버티는 힘이 거의 없어 <b>핸들을 돌려도 그대로 미끄러져요.</b>"}</p>`,
       scene:S=>{ const s=S.sl/100, r=part("machine4Road","rd",-100,30,{w:440,d:110,h:6,z:-6,of:-S.a*1.35,skid:s>.5?[0,205]:undefined}), w=part("machine4Wheel","wh",-100,30,{w:170,d:80,h:170,tw:52,a:S.a*(1-s),st:s>=1?"bad":""}), a=fx(s)/FX, b=fy(s)/fy(0), b1=part("bar","e1",165,-70,{w:48,d:48,h:4+a*130,m:"acc"}), b2=part("bar","e2",305,-70,{w:48,d:48,h:4+b*130,m:"sun"}); return {B:[r,w,b1,b2],L:[above(w,s>=1?"잠긴 바퀴":s?"땅보다 느리게":"땅과 똑같이",{tone:s>=1?"bad":"mute"}),above(b1,pc(a)),under(b1,"멈추는 힘"),above(b2,pc(b),{tone:"sun"}),under(b2,"옆으로 버티는 힘",{dy:62})],V:[[165,-70,140],[305,-70,140]]}; }},
      {n:"ABS",k:"직접 해보기",h:"풀었다 조였다, 잠기지 않게 해요",
       b:`<p>바퀴가 잠기려 하면 <b>살짝 풀고</b>, 구르면 다시 조여요. 1초에도 여러 번 해 주는 장치가 <b>ABS</b>예요.</p>`,
       c:S=>{ const A=abs(S.s7,1), N=abs(S.s7,0); return ctl(picks("길","s7",ROAD,S.s7)+picks("ABS","on",["없음","있음"],S.on)+GAP+playBtn("abs","90km/h에서 꽉 밟기",16))+`<p>${ro((S.on?A:N).d)}m 만에 멈춰요. ${S.on?"바퀴가 계속 굴러서 <b>핸들로 피할 수 있어요.</b>":"바퀴가 잠겨 있어서 핸들이 듣지 않아요."} (${S.on?`없으면 ${ro(N.d)}m`:`있으면 ${ro(A.d)}m`})</p>`; },
       r:`페달이 드르륵 떨려도 꾹 밟아요. 자갈길이나 깊은 눈에서는 더 길게 미끄러질 수도 있어요.`,
       scene:S=>{ const A=abs(S.s7,S.on), i=Math.floor(S.t7), [v,w]=A.out[i], n=abs(S.s7,0).out.length, mo=part("monitor","mo",-160,-60,{w:270,d:60,h:190}), X=mo.x, Y=mo.y+60*.55, pt=(k,j)=>[X+270*(.08+.84*j/n),Y,190*(.27+.62*A.out[j][k]/26)], ln=(k)=>{ const p=[]; for(let j=0;j<=i;j+=2) p.push(pt(k,j)); p.push(pt(k,i)); return p; };
         const r=part("machine4Road","rd",190,70,{w:260,d:110,h:6,z:-6,su:SU[S.s7],of:-(S.b||0)*4}), wh=part("machine4Wheel","wh",190,70,{w:120,d:70,h:120,tw:40,a:S.a*3,st:v>1&&w<.3?"bad":""}); return {B:[mo,r,wh],L:[{id:"key",x:-230,y:0,z:0,dy:40,text:"노랑은 바퀴, 파랑은 차",tone:"mute"},above(wh,v>1&&w<.3?"잠겼어요!":v<=.3?"멈춤":"구르는 중",{tone:v>1&&w<.3?"bad":"ok"})],W:i?[{p:ln(1),tone:"sun",over:1},{p:ln(0),tone:"acc",over:1}]:[],V:[[190,70,150],[320,70,0]]}; }},
      {n:"뜨거우면",k:"직접 해보기",h:"긴 내리막에서는 밀릴 수 있어요",
       b:`<p>내리막에서 브레이크만 계속 밟으면 식을 틈이 없어요. 너무 뜨거워진 패드는 덜 붙들어요. 이걸 <b>페이드</b>라고 해요.</p>`,
       c:S=>{ const T=temp(S.mi,S.en); return ctl(range("내려온 시간","mi",S.mi,0,15,1,S.mi+"분","0분","15분")+picks("늦추는 방법","en",["브레이크만","엔진 브레이크도"],S.en))+`<p>${S.mi===0?"이제 막 내려가기 시작했어요. 아직 차가워요.":T>300?`약 ${ro(T)}도예요. 페달은 똑같이 밟았는데 <b>듣는 힘이 ${pc(bite(T))}</b>로 줄었어요.`:S.en?`낮은 기어로 엔진이 함께 버텨 줘서 약 ${ro(T)}도에 머물러요.`:`약 ${ro(T)}도예요. 아직 잘 듣지만 점점 뜨거워져요.`}</p>`; },
       r:`브레이크 기름이 끓어 거품이 생기면 페달이 푹 꺼지기도 해요. 긴 내리막에서는 낮은 기어로 내려가고, 이상하면 안전한 곳에서 식혀요.`,
       scene:S=>{ const T=temp(S.mi,S.en), u=S.mi/15, L=400, sl=.2, z=i=>(1-i)*L*sl, r=part("machine4Road","rd",-110,40,{w:L,d:110,h:14,hs:seq(9,i=>z(i/8)),of:-S.mi*30}), x=-240+u*230, cx=x-(-110-L/2), c=part("machine4Car","car",x,40,{w:130,d:70,h:58,z:14+z(cx/L),pit:-sl,fz:-sl*39,bz:sl*39,a:S.mi*200,brk:1}), d=part("machine4Wheel","dk",175,-70,{k:"rotor",w:140,d:66,h:140,g:0,ht:(T-20)/420}), b=part("bar","tp",300,-70,{w:40,d:40,h:4+T*.3,m:T>300?"bad":"sun"}); return {B:[r,c,d,b],L:[under(d,T>300?"너무 뜨거워요":"브레이크",{tone:T>300?"bad":"mute"}),above(b,`${ro(T)}°C`,{tone:T>300?"bad":"sun"}),{id:"sl",x:-110,y:95,z:0,dy:34,text:"100m에 10m 내려가는 길",tone:"mute"}],V:[[300,-70,150],[-310,40,110]]}; }}
    ]};
})();

const STEER=(()=>{
  const pc=x=>Math.round(x*100)+"%";
  const D2R=Math.PI/180, WB=2.64, TR=1.6, ro=(v,k=0)=>v.toLocaleString("ko-KR",{maximumFractionDigits:k});
  const way=S=>S.hh===0?"똑바로":`${S.hh<0?"왼쪽":"오른쪽"} ${Math.abs(S.hh)}°`;
  const din=R=>Math.atan(WB/(R-TR/2))/D2R, dout=R=>Math.atan(WB/(R+TR/2))/D2R;
  // 조향비: 100km/h로 2초 달리면 옆으로 얼마나 갈까
  const RT=[8,16,24], V3=100/3.6, rad3=S=>S.h3?WB/Math.tan(S.h3/RT[S.rt]*D2R):1e9, side3=(S,t)=>{ const R=rad3(S); return R*(1-Math.cos(V3*t/R)); }, go3=(S,t)=>{ const R=rad3(S); return R*Math.sin(V3*t/R); };
  // 바퀴를 돌리는 데 드는 힘을 핸들 가장자리의 힘으로
  const need=v=>(1500+4500*Math.exp(-v/12))*.0075/.19, help=(v,off)=>off?0:.85*Math.exp(-v/90);
  // 조향축이 앞을 짚어 생기는 되돌리는 힘
  const V5=[0,20,60], back=(d,v)=>850*(v/3.6)**2/WB*.04*d;
  const K6=[.0028,0,-.002], N6=["언더스티어","중립","오버스티어"], R6=S=>60*(WB+K6[S.ch]*(S.v6/3.6)**2)/WB;
  // 앞뒤 바퀴가 옆으로 버티는 힘을 계산하는 자동차 모의실험 (72km/h)
  const esc=memo((kind,on)=>{ const m=1500,I=2500,a=1.2,b=1.44,Ca=80000,Ff=m*9.8*b/WB,Fr=m*9.8*a/WB,mf=kind?.9:.32,mr=kind?.45:.9,v=20,dt=.002,out=[]; let vy=0,r=0,x=0,y=0,th=0; for(let i=0;i<=1150;i++){ if(i%5===0) out.push([x,y,th/D2R,Math.atan(vy/v)/D2R]); const de=4*D2R*Math.min(1,i*dt/.4), Y1=mf*Ff*Math.tanh(Ca*(de-(vy+a*r)/v)/(mf*Ff)), Y2=mr*Fr*Math.tanh(Ca*-(vy-b*r)/v/(mr*Fr)), ref=Math.min(v*de/(WB+.0025*v*v),.6*9.8/v), M=on?Math.max(-6000,Math.min(6000,-80000*(r-ref))):0; vy+=((Y1+Y2)/m-v*r)*dt; r+=(a*Y1-b*Y2+M)/I*dt; th+=r*dt; x+=(v*Math.cos(th)-vy*Math.sin(th))*dt; y+=(v*Math.sin(th)+vy*Math.cos(th))*dt; } return out; });
  const want=(()=>{ const out=[]; let x=0,y=0,th=0; for(let i=0;i<=1150;i++){ if(i%5===0) out.push([x,y,th/D2R]); const de=4*D2R*Math.min(1,i*.002/.4); th+=Math.min(20*de/(WB+.0025*400),.6*9.8/20)*.002; x+=20*Math.cos(th)*.002; y+=20*Math.sin(th)*.002; } return out; })();
  const ribbon=(id,pt,w,o={})=>{ const L=[],R=[]; pt.forEach((p,i)=>{ const a=pt[Math.max(0,i-1)], b=pt[Math.min(pt.length-1,i+1)], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1, n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2]; L.push([p[0]+n[0],p[1]+n[1]]); R.unshift([p[0]-n[0],p[1]-n[1]]); }); return prism(id,[...L,...R],{axis:"z",z:-6,t:5,tone:"dark thin",...o}); };
  return {id:"steer",title:"방향 바꾸기",sub:"핸들을 돌리면 바퀴까지 무슨 일이 이어질까요?",legend:SIM,key:"핸들 스티어링 조향 랙 피니언 애커먼 조향비 파워 스티어링 MDPS 캐스터 언더스티어 오버스티어 ESC 차체 자세 제어",
    init:()=>({step:0,hh:-35,R:6,f:2.2,h3:4,rt:1,t3:2,v4:0,as:0,a4:0,q4:0,v5:1,d5:25,a:0,ch:0,v6:50,t6:1,k7:1,on:0,t7:230}),
    enter:S=>{ S.f=2.2; S.t3=2; S.a4=S.q4=0; S.d5=25; S.a=0; S.t6=1; S.t7=230; },
    changed:(S,k)=>{ if(k==="v5") S.d5=25; if(k==="k7"||k==="on") S.t7=230; if(k==="ch"||k==="v6") S.t6=1; if(k==="h3"||k==="rt") S.t3=2; },
    acts:{
      circle:(S,dt)=>{ S.f-=dt*5/S.R; S.a+=dt*400; },
      lane:(S,dt)=>{ if(S.t3>=2) S.t3=0; S.t3=Math.min(2,S.t3+dt*.9); S.a+=dt*600; return S.t3<2; },
      turn:(S,dt)=>{ S.q4+=dt; S.a4=75*Math.sin(S.q4*1.6); },
      free:(S,dt)=>{ if(S.d5<.1) S.d5=25; const v=V5[S.v5], d=S.d5*D2R, f=back(d,v)-30; S.a+=v*dt*14; if(f>0) S.d5=Math.max(0,S.d5-f/900/D2R*dt); if(v===0) return false; return f>1; },
      curve:(S,dt)=>{ if(S.t6>=1) S.t6=0; S.t6=Math.min(1,S.t6+dt*S.v6/3.6/94); S.a+=dt*S.v6*14; return S.t6<1; },
      skid:(S,dt)=>{ if(S.t7>=230) S.t7=0; S.t7=Math.min(230,S.t7+dt*75); S.a+=dt*700; return S.t7<230; }},
    goals:[["톱니로 바퀴 밀기",0],["안쪽 바퀴가 더 꺾이는 까닭",1],["핸들과 바퀴의 비율",2],["힘을 보태 주는 모터",3],["저절로 펴지는 핸들",4],["앞이 밀리고 뒤가 밀리고",5],["자세를 잡아 주는 장치",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["핸들",way(S),1]]; if(s===1) return [["안쪽 바퀴",ro(din(S.R),1)+"°",1],["바깥 바퀴",ro(dout(S.R),1)+"°",0]]; if(s===2) return [["바퀴가 꺾인 각도",ro(S.h3/RT[S.rt],2)+"°",0],["2초 뒤 옆으로",ro(side3(S,2),1)+"m",1]];
      if(s===3){ const n=need(S.v4), k=help(S.v4,S.as); return [["내 손",ro(n*(1-k))+"N",1],["모터",ro(n*k)+"N",0]]; } if(s===4) return [["빠르기",V5[S.v5]+"km/h",0],["꺾인 각도",ro(S.d5)+"°",1]]; if(s===5) return [["도는 반지름",ro(R6(S))+"m",1]]; const p=esc(S.k7,S.on)[Math.floor(S.t7)]; return [["차가 옆으로 미끄러진 각도",ro(Math.abs(p[3]))+"°",1]]; },
    steps:[
      {n:"랙과 피니언",k:"직접 해보기",h:"도는 톱니가 긴 톱니를 밀어요",
       b:`<p>핸들 축 끝에는 작은 톱니바퀴(<b>피니언</b>)가 있어요. 이것이 돌면 막대에 새긴 톱니(<b>랙</b>)가 옆으로 밀리고, 막대 끝이 두 바퀴를 함께 틀어요.</p>`,
       c:S=>ctl(range("핸들","hh",S.hh,-90,90,5,way(S),"왼쪽","오른쪽"))+`<p>${S.hh===0?"막대가 한가운데 있어요. 두 바퀴가 똑바로 앞을 봐요.":`막대가 옆으로 밀려 두 바퀴가 <b>${S.hh<0?"왼쪽":"오른쪽"}</b>을 봐요.`}</p>`,
       r:`한눈에 보이게 크게 꺾어 그렸어요. 진짜 차는 핸들을 한 바퀴 넘게 돌려야 바퀴가 이만큼 꺾여요.`,
       scene:S=>{ const h=-S.hh, rp=21.7, X=rp*h*D2R, A=60, d=Math.asin(Math.max(-1,Math.min(1,X/A))), T=8, pit=2*Math.PI*rp/T, wx=235, wy=-55;
         const teeth=[]; for(let i=-6;i<6;i++){ const u=X+(i+.5)*pit; teeth.push([u-pit*.32,52],[u-pit*.13,60],[u+pit*.13,60],[u+pit*.32,52]); } const rack=prism("rk",[[X-118,40],...[[X-118,52]],...teeth,[X+118,52],[X+118,40]],{y:-12,t:24,tone:"thin"});
         const bar=(id,a,b,w,o)=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1, n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2]; return prism(id,[[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]],{axis:"z",z:42,t:8,...o}); };
         const E=s=>[s*wx+A*Math.sin(d)-s*26,wy+A*Math.cos(d)], B=[rack,part("gearO","pn",0,0,{w:50,d:26,h:50,z:55,T,a:h+22.5+90,m:"sun"}),{id:"col",x:-6,y:-6,z:104,w:12,d:12,h:62,...CYL,tone:"dark thin"},part("machine4Wheel","hd",0,0,{k:"hand",w:130,d:26,h:130,z:160,a:h})];
         for(const s of [-1,1]) B.push(part("machine4Wheel","w"+s,s*wx,wy,{w:96,d:96,h:96,tw:36,th:-90-d/D2R}),bar("ar"+s,[s*wx-s*26,wy],E(s),12,{tone:"dark thin"}),bar("tr"+s,[X+s*116,0],E(s),8,{tone:"sun thin"}));
         return {B,L:[{id:"a",x:0,y:0,z:290,dy:-24,text:"핸들",tone:"mute"},{id:"b",x:62,y:0,z:92,dy:0,text:"피니언",tone:"sun"},{id:"c",x:0,y:12,z:40,dy:34,text:"랙",tone:"mute"},{id:"d",x:wx,y:0,z:0,dy:60,text:h===0?"똑바로":h>0?"왼쪽으로":"오른쪽으로",tone:h?"ok":"mute"}],V:[[-300,-60,0],[300,60,0]]}; }},
      {n:"안쪽이 더",k:"직접 해보기",h:"두 앞바퀴는 다르게 꺾여요",
       b:`<p>모퉁이를 돌 때 네 바퀴는 <b>같은 점</b>을 두고 돌아요. 안쪽 바퀴는 더 작은 원을 그리니 더 많이 꺾여야 해요. 이 짜임을 <b>애커먼 조향</b>이라고 해요.</p>`,
       c:S=>ctl(range("도는 반지름","R",S.R,4,9,.5,S.R+"m","좁게","넓게")+GAP+playBtn("circle","빙 돌기",16))+`<p>안쪽은 <b>${ro(din(S.R),1)}도</b>, 바깥쪽은 <b>${ro(dout(S.R),1)}도</b>예요. ${S.R<=5?"좁게 돌수록 차이가 커져요.":S.R>=8?"넓게 돌면 거의 같아져요.":"똑같이 꺾으면 한쪽 바퀴가 끌려요."}</p>`,
       r:`막대를 비스듬히 달아서, 핸들 하나로도 두 각도가 알아서 다르게 나와요. 빨리 달리는 차는 조금 다르게 맞추기도 해요.`,
       scene:S=>{ const k=26, f=S.f, u=[Math.cos(f),Math.sin(f)], hd=[u[1],-u[0]], R=S.R*k, rear=[u[0]*R,u[1]*R], L=WB*k/.6, c=[rear[0]+hd[0]*.3*L,rear[1]+hd[1]*.3*L], ax=(s,fr)=>[rear[0]+hd[0]*fr*WB*k-s*u[0]*TR*k/2,rear[1]+hd[1]*fr*WB*k-s*u[1]*TR*k/2];
         const th=Math.atan2(hd[1],hd[0])/D2R, car=part("machine4Car","car",c[0],c[1],{w:130,d:130,h:46,len:L,wid:48,th,sl:-din(S.R),sr:-dout(S.R),a:S.a}), ring=r=>seq(61,i=>[Math.cos(i*Math.PI/30)*r,Math.sin(i*Math.PI/30)*r,0]), i1=ax(1,1), o1=ax(-1,1), z=10, m=(S.R+1)*1.3*k;
         return {B:[part("bar","o",0,0,{w:16,d:16,h:8,m:"bad"}),car],L:[{id:"o",x:-u[0]*40,y:-u[1]*40,z:0,dy:0,text:"도는 중심",tone:"bad"},{id:"i",x:i1[0]*.7,y:i1[1]*.7,z,dy:i1[0]+i1[1]>0?38:-38,text:`안쪽 ${ro(din(S.R))}°`,tone:"sun"},{id:"u",x:o1[0]*.7,y:o1[1]*.7,z,dy:i1[0]+i1[1]>0?-38:38,text:`바깥 ${ro(dout(S.R))}°`,tone:"mute"}],W:[{p:ring(Math.hypot(...i1)),tone:"mute"},{p:ring(Math.hypot(...o1)),tone:"mute"},{p:[[0,0,z],[...i1,z]],tone:"sun",over:1},{p:[[0,0,z],[...o1,z]],tone:"acc",over:1},{p:[[0,0,z],[...ax(-1,0),z]],tone:"solid",over:1}],V:seq(8,j=>[Math.cos(j*Math.PI/4)*m,Math.sin(j*Math.PI/4)*m,0])}; }},
      {n:"조향비",k:"직접 해보기",h:"핸들을 살짝, 바퀴는 더 살짝",legend:"100km/h로 2초 달리고, 바퀴가 미끄러지지 않는다고 보고 계산했어요.",
       b:`<p>핸들 각도가 바퀴 각도의 몇 배인지가 <b>조향비</b>예요. 빨리 달릴 때 차가 휙 꺾이지 않게 해 줘요.</p>`,
       c:S=>ctl(range("핸들 각도","h3",S.h3,0,6,1,S.h3+"°","똑바로","살짝")+picks("조향비","rt",RT.map(r=>r+" : 1"),S.rt)+GAP+playBtn("lane","2초 달리기",16))+`<p>${S.h3?`옆으로 <b>${ro(side3(S,2),1)}m</b> 옮겨 갔어요. ${side3(S,2)>5.2?"차로를 하나 넘게 벗어났어요!":side3(S,2)>1.75?"옆 차로로 넘어갔어요.":"차로 안에 있어요."}`:"핸들이 똑바르면 똑바로 가요."} 바퀴를 35도 꺾으려면 핸들은 ${ro(35*RT[S.rt]/360,1)}바퀴예요.</p>`,
       r:`승용차는 대체로 14~18 대 1쯤이에요.`,
       scene:S=>{ const k=10.4, x0=-290, y0=-30, t=S.t3, pth=seq(21,i=>{ const q=t*i/20; return [x0+go3(S,q)*k,y0+side3(S,q)*k,1]; }), e=pth[20], th=t*V3/rad3(S)/D2R; return {B:[part("machine4Road","rd",20,y0,{w:680,d:112,h:6,z:-6,lanes:[.333,.667]}),part("machine4Car","car",e[0],e[1],{w:74,d:74,h:28,len:64,wid:28,th,a:S.a,sl:S.h3/RT[S.rt]*4,sr:S.h3/RT[S.rt]*4})],L:[{id:"s",x:x0,y:60,z:0,dy:20,text:"출발",tone:"mute"},{id:"e",x:e[0],y:e[1],z:28,dy:-34,text:S.h3?`옆으로 ${ro(side3(S,t),1)}m`:"똑바로",tone:side3(S,t)>5.2?"bad":side3(S,t)>1.75?"sun":"ok"},{id:"w",x:20,y:y0-56,z:0,dy:-26,text:"차로 폭 3.5m",tone:"mute"}],W:t>0?[{p:pth,tone:"sun",over:1}]:[],V:[[-330,30,40],[330,60,0]]}; }},
      {n:"힘 보태기",k:"직접 해보기",h:"무거운 앞바퀴를 모터가 함께 돌려요",legend:EX,
       b:`<p>멈춰 선 차는 고무를 땅에 비비며 틀어서 무거워요. 요즘 차는 <b>전기 모터</b>가 함께 돌려 줘요.</p>`,
       c:S=>{ const n=need(S.v4), k=help(S.v4,S.as); return ctl(range("빠르기","v4",S.v4,0,100,10,S.v4+"km/h","멈춤","100")+picks("모터","as",["켜짐","꺼짐"],S.as)+GAP+playBtn("turn","핸들 돌리기",16))+`<p>내 손은 <b>${ro(n*(1-k))}N</b>(약 ${ro(n*(1-k)/9.8)}kg을 드는 힘)만 써요. ${S.as?S.v4<20?"모터 없이 천천히 돌리려면 아주 무거워요.":"모터 없이도 달릴 때는 훨씬 가벼워요.":S.v4<30?"느릴수록 모터가 많이 도와요.":"빠를 때는 적게 도와서 핸들이 묵직하고 안정돼요."}</p>`; },
       r:`모터가 멈춰도 핸들이 바퀴와 이어져 있어, 무겁지만 돌릴 수 있는 차가 대부분이에요.`,
       scene:S=>{ const n=need(S.v4), k=help(S.v4,S.as), a=S.a4, h=part("machine4Wheel","hd",-215,20,{k:"hand",w:150,d:28,h:150,z:20,a}), g=part("gearO","g1",-20,20,{w:110,d:24,h:110,z:26,T:20,a}), m=part("gearO","g2",-20+71.7,20,{w:55,d:24,h:55,z:53.5,T:10,a:-2*a+18,m:S.as?"iron":"sun",st:S.as?"off":""}), mt={id:"mo",x:28,y:-62,z:57,w:48,d:66,h:48,...WHEEL,tone:S.as?"":"acc"}, b1=part("bar","e1",185,-60,{w:50,d:50,h:4+n*(1-k)*.6,m:"sun"}), b2=part("bar","e2",285,-60,{w:50,d:50,h:4+n*k*.6,m:"acc"}); return {B:[h,g,m,mt,b1,b2],L:[{id:"a",x:-215,y:34,z:20,dy:40,text:"핸들",tone:"mute"},{id:"b",x:-20,y:34,z:26,dy:34,text:"핸들 축의 톱니",tone:"mute"},{id:"c",x:52,y:-40,z:110,dy:-22,text:S.as?"쉬는 모터":"돕는 모터",tone:S.as?"mute":"ok"},above(b1,ro(n*(1-k))+"N",{tone:"sun"}),under(b1,"내 손"),above(b2,ro(n*k)+"N"),under(b2,"모터")],W:[{p:[[-140,20,95],[-72,20,95]],tone:"road"}],V:[[185,-60,150],[285,-60,150]]}; }},
      {n:"저절로 펴짐",k:"직접 해보기",h:"손을 놓으면 바퀴가 앞을 봐요",
       b:`<p>쇼핑 카트 바퀴는 밀면 저절로 뒤로 따라오죠. 자동차도 바퀴를 트는 축이 땅과 만나는 점보다 <b>바퀴가 닿는 곳이 뒤</b>에 있어요. 그래서 달리면 똑바로 펴져요.</p>`,
       c:S=>{ const v=V5[S.v5], f=back(S.d5*D2R,v); return ctl(picks("빠르기","v5",V5.map(q=>q+"km/h"),S.v5)+GAP+playBtn("free","핸들에서 손 놓기",16))+`<p>${v===0?"서 있으면 되돌리는 힘이 없어요. 눌러도 그대로예요.":f<=31?`되돌리는 힘이 마찰보다 작아져 <b>${ro(S.d5,1)}도</b>에서 멈췄어요.`:`바퀴를 펴는 힘이 <b>${ro(f)}N·m</b>예요. 빨리 달릴수록 세져요.`}</p>`; },
       r:`이 축의 기울기를 캐스터 각이라고 해요. 자전거 앞바퀴도 같아요. 달릴 때 정말로 핸들을 놓으면 안 돼요.`,
       scene:S=>{ const r=part("machine4Road","rd",-10,20,{w:460,d:150,h:6,z:-6,of:-S.a*1.9,lane:1,lanes:[.12]}), w=part("machine4Wheel","wh",-20,20,{w:200,d:200,h:200,tw:62,a:S.a,th:S.d5}); return {B:[r,w],L:[{id:"a",x:-70,y:20,z:270,dy:-22,text:"바퀴를 트는 축",tone:"sun"},{id:"b",x:38,y:76,z:0,dy:52,text:"축이 짚는 곳",tone:"sun"},{id:"c",x:-80,y:92,z:0,dy:44,text:"바퀴가 닿는 곳",tone:"mute"},{id:"d",x:150,y:-40,z:0,dy:-70,text:S.d5<1?"똑바로 펴졌어요":`${ro(S.d5)}° 꺾임`,tone:S.d5<5?"ok":"bad"}],W:[{p:[[-70,20,270],[38,20,0]],tone:"sun",over:1},{p:[[-20,20,1],[-20,92,1]],tone:"solid",over:1},{p:[[38,20,1],[38,76,1]],tone:"sun",over:1}],V:[[-240,20,0],[220,20,0],[0,-60,250]]}; }},
      {n:"밀리는 바퀴",k:"직접 해보기",h:"생각보다 크게, 또는 작게 돌아요",
       b:`<p>앞이 밀리면 크게 돌고(<b>언더스티어</b>), 뒤가 밀리면 안으로 말려요(<b>오버스티어</b>).</p>`,
       c:S=>ctl(picks("차의 성격","ch",N6,S.ch)+range("빠르기","v6",S.v6,20,60,5,S.v6+"km/h","20","60")+GAP+playBtn("curve","같은 핸들로 돌기",16))+`<p>${S.ch===1?"빠르기가 달라도 늘 <b>60m</b> 원을 그려요.":`60m용 핸들인데 <b>${ro(R6(S))}m</b> 원을 그려요. ${S.v6<=25?"느릴 때는 거의 차이가 없어요.":S.ch?"더 빨리 가면 뒤가 돌아 버릴 수 있어요.":"빠를수록 바깥으로 더 밀려요."}`}</p>`,
       r:`승용차는 대개 약한 언더스티어로 맞춰요.`,
       scene:S=>{ const k=3.7, o=[-190,160], ar=(R,n,e=1)=>seq(n+1,i=>{ const q=94*e*i/n/R; return [o[0]+Math.sin(q)*R*k,o[1]-(1-Math.cos(q))*R*k,0]; }), R=R6(S), p=ar(R,24,Math.max(.01,S.t6)), e=p[24], th=-94*S.t6/R/D2R, sl=S.ch===2?-(60/R-1)*22*S.t6:0, st=-WB/60/D2R*6; return {B:[ribbon("cv",ar(60,30),66),part("machine4Car","car",e[0],e[1],{w:104,d:104,h:42,len:92,wid:42,th:th+sl,a:S.a,sl:st,sr:st,m:S.ch===1?"acc":S.ch?"bad":"sun"})],L:[{id:"e",x:e[0],y:e[1],z:42,dy:-40,text:S.ch===1?"길 그대로":S.ch?"안으로 말려듦":"바깥으로 밀림",tone:S.ch===1||S.v6<=25?"ok":S.ch?"bad":"sun"},{id:"s",x:o[0],y:o[1],z:0,dy:48,text:"똑같이 꺾은 핸들",tone:"mute"}],W:[{p,tone:S.ch===1?"acc":S.ch?"bad":"sun",over:1}],V:[[o[0]-40,o[1]+20,0],[o[0]+285,o[1],0],[o[0]+270,o[1]-280,0]]}; }},
      {n:"자세 잡기",k:"직접 해보기",h:"바퀴 하나만 살짝 잡아 줘요",
       b:`<p>차가 도는 빠르기를 센서가 재요. 핸들과 어긋나면 컴퓨터가 <b>바퀴 하나씩 따로</b> 브레이크를 잡아 차를 돌려놓아요. 이게 <b>ESC</b>예요.</p>`,
       c:S=>ctl(picks("미끄러운 쪽","k7",["앞바퀴","뒷바퀴"],S.k7)+picks("ESC","on",["꺼짐","켜짐"],S.on)+GAP+playBtn("skid","모퉁이 돌기",16))+`<p>${S.on?S.k7?"뒤가 돌아가려 하자 <b>바깥 앞바퀴</b>를 잡아 차를 바로 세웠어요.":"앞이 밀리자 <b>안쪽 뒷바퀴</b>를 잡아 차를 안쪽으로 돌렸어요.":S.k7?"뒷바퀴가 밀리며 차가 팽그르르 돌았어요.":"핸들을 꺾었는데도 바깥으로 밀려 나갔어요."}</p>`,
       r:`미끄러운 길의 한계까지 늘려 주지는 못해요. 모퉁이에 들어가기 전에 늦추는 게 먼저예요.`,
       scene:S=>{ const k=7.2, o=[-230,120], A=esc(S.k7,S.on), i=Math.floor(S.t7), q=p=>[o[0]+p[0]*k,o[1]-p[1]*k,1], p=[]; for(let j=0;j<=i;j+=5) p.push(q(A[j])); p.push(q(A[i])); const e=q(A[i]), on=S.on&&i>30, bad=!S.on&&i>90, st=-12; return {B:[ribbon("cv",want.filter((_,j)=>j%10===0).map(q),92),part("machine4Car","car",e[0],e[1],{w:104,d:104,h:42,len:92,wid:42,th:-A[i][2],a:S.a,sl:st,sr:st,hot:on?(S.k7?"fr":"rl"):"",brk:on?1:0})],L:[{id:"e",x:e[0],y:e[1],z:42,dy:-44,text:on?(S.k7?"바깥 앞바퀴를 잡음":"안쪽 뒷바퀴를 잡음"):bad?(S.k7?"차가 돌아요!":"바깥으로 밀려요!"):"모퉁이 들어가기",tone:on?"ok":bad?"bad":"mute"},{id:"s",x:o[0],y:o[1],z:0,dy:62,text:"가려던 길",tone:"mute"}],W:[{p,tone:S.on?"acc":"bad",over:1}],V:[[o[0]-40,o[1]+40,0],[o[0]+340,o[1],0],[o[0]+330,o[1]-240,40]]}; }}
    ]};
})();

const SUSPEN=(()=>{
  const pc=x=>Math.round(x*100)+"%";
  const gr=9.8, ro=(v,k=0)=>v.toLocaleString("ko-KR",{maximumFractionDigits:k});
  // 바퀴 하나와 그 위에 얹힌 차체: 용수철, 댐퍼, 타이어까지 넣은 모의실험. 0.01초마다 [차체, 바퀴, 길, 차체 가속도, 땅을 누르는 힘]
  const quarter=({ks=20000,c=1500,ms=300,mu=40,kt=200000,T=4,road})=>{ let xs=0,vs=0,xu=0,vu=0; const dt=.0005, st=(ms+mu)*gr, out=[], n=Math.round(T/dt); for(let i=0;i<=n;i++){ const y=road(i*dt), F=ks*(xu-xs)+c*(vu-vs), N=Math.max(0,st+kt*(y-xu)), as=F/ms; if(i%20===0) out.push([xs,xu,y,as,N/st]); vs+=as*dt; vu+=(N-st-F)/mu*dt; xs+=vs*dt; xu+=vu*dt; } return out; };
  const rms=a=>Math.sqrt(mean(a.map(v=>v*v)));
  // 1: 용수철만 / 3: 감쇠 비율
  const W0=8.16, free=(z,t)=>{ if(z<1){ const w=W0*Math.sqrt(1-z*z); return Math.exp(-z*W0*t)*(Math.cos(w*t)+z*W0/w*Math.sin(w*t)); } if(z===1) return Math.exp(-W0*t)*(1+W0*t); const q=W0*Math.sqrt(z*z-1), a=-z*W0+q, b=-z*W0-q; return (a*Math.exp(b*t)-b*Math.exp(a*t))/(a-b); };
  const calmAt=memo(z=>{ let t=8; while(t>0&&Math.abs(free(z,t))<.05) t-=.01; return t; }), swings=memo(z=>{ let n=0, up=false; for(let t=0;t<8;t+=.005){ const v=free(z,t); if(v<-.05&&!up){ n++; up=true; } if(v>.05) up=false; } return n; });
  // 4: 빨래판 길 (물결 1.5m, 높이 위아래 1cm)
  const CN=["약함","알맞음","너무 셈"], CC=[200,1500,5000], wash=memo((c,v)=>{ const f=v/3.6/1.5, a=quarter({c:CC[c],T:5,road:t=>.01*Math.sin(2*Math.PI*f*t)*Math.min(1,t)}), n=Math.round(Math.max(1,Math.floor(2*f))/f*100), o=a.slice(-n); return {o,f,air:o.filter(q=>q[4]<=0).length/o.length,shake:rms(o.map(q=>q[3])),low:Math.min(...o.map(q=>q[4]))}; });
  // 5: 울퉁불퉁한 길 (80km/h)
  const bumpy=(()=>{ const r=rng(21), w=seq(26,i=>({f:.25*Math.pow(1.17,i),p:r()*6.283})); return t=>w.reduce((s,q)=>s+.0042/Math.pow(q.f,1.02)*Math.sin(2*Math.PI*q.f*t+q.p)*Math.min(1,t),0); })();
  const stiff=memo(k=>{ const o=quarter({ks:k*1000,c:2*.3*Math.sqrt(k*1000*300),T:9,road:bumpy}).slice(100); return {o,shake:rms(o.map(q=>q[3])),sag:70*gr/(k*1000)*100}; });
  // 6: 모퉁이에서 기울기
  const roll=S=>1200*gr*S.g6*.45/(45000+(S.bar?32000:0)-1200*gr*.45)*180/Math.PI;
  // 7: 과속방지턱 (길이 3.6m, 높이 10cm). 앞바퀴와 뒷바퀴를 따로 계산해요
  const hump=x=>x>0&&x<3.6?.1*Math.sin(Math.PI*x/3.6):0, over=memo(v=>{ const u=v/3.6, a=quarter({T:16/u,road:t=>hump(u*t-4.5)}); return {a,up:Math.max(...a.map(q=>q[3]))/gr,down:Math.min(...a.map(q=>q[3]))/gr,low:Math.min(...a.map(q=>q[4]))}; });
  const trace=(mo,f,n,W)=>{ const Y=mo.y+mo.d*.55, p=seq(n+1,i=>[mo.x+mo.w*(.08+.84*i/n),Y,mo.z+mo.h*(.58+.3*f(i/n))]); return {p,over:1,...W}; };
  return {id:"suspension",title:"덜컹임을 삼키는 법",sub:"울퉁불퉁한 길에서도 차 안이 잔잔한 까닭은요?",legend:SIM,key:"서스펜션 현가장치 스프링 용수철 댐퍼 쇼바 쇼크 업소버 감쇠비 스태빌라이저 안티롤바 과속방지턱 승차감",
    init:()=>({step:0,m1:300,t1:4,v2:40,s2:1,z:.3,t3:0,c4:0,v4:60,t4:0,k5:20,t5:0,g6:.4,bar:0,v7:30,t7:.12}),
    enter:S=>{ S.t1=4; S.t3=S.t4=S.t5=0; S.s2=1; S.t7=.12; },
    changed:(S,k)=>{ if(k==="z") S.t3=0; if(k==="c4"||k==="v4") S.t4=0; if(k==="v7") S.t7=.12; },
    acts:{
      bounce:(S,dt)=>{ S.t1+=dt; }, push:(S,dt)=>{ if(S.s2<=0) S.s2=1; S.s2=Math.max(0,S.s2-S.v2/20*dt); return S.s2>0; },
      drop:(S,dt)=>{ if(S.t3>=3) S.t3=0; S.t3=Math.min(3,S.t3+dt); return S.t3<3; }, wash:(S,dt)=>{ S.t4+=dt*22; }, ride:(S,dt)=>{ S.t5+=dt*70; },
      over:(S,dt)=>{ if(S.t7>=1) S.t7=0; S.t7=Math.min(1,S.t7+dt*S.v7/3.6/16*(S.v7>30?.6:.9)); return S.t7<1; }},
    goals:[["용수철만 있으면",0],["기운을 빼앗는 댐퍼",1],["알맞게 멈추기",2],["바퀴를 땅에 붙이기",3],["부드러움과 단단함",4],["기울어짐을 막는 막대",5],["과속방지턱 넘기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["1초에",ro(Math.sqrt(20000/S.m1)/2/Math.PI,1)+"번 출렁",1]]; if(s===1) return [["버티는 힘",ro(15*S.v2)+"N",1],["20cm 눌러 빼앗은 기운",ro(3*S.v2)+"J",0]]; if(s===2) return [["출렁인 횟수",swings(S.z)+"번",0],["잔잔해질 때까지",ro(calmAt(S.z),1)+"초",1]];
      if(s===3){ const w=wash(S.c4,S.v4); return [["바퀴가 뜬 시간",pc(w.air),w.air?1:0],["차 안의 흔들림",ro(w.shake,1)+"m/s²",0]]; } if(s===4){ const q=stiff(S.k5); return [["차 안의 흔들림",ro(q.shake,1)+"m/s²",1],["네 명 타면",ro(q.sag,1)+"cm 내려앉음",0]]; }
      if(s===5) return [["기울어진 각도",ro(roll(S),1)+"°",1]]; const o=over(S.v7); return [["위로 미는 힘",`몸무게의 ${pc(o.up)}`,1],["타이어가 뜨나요?",o.low<=0?"잠깐 떠요":"붙어 있어요",o.low<=0?1:0]]; },
    steps:[
      {n:"용수철만",k:"직접 해보기",h:"한 번 튕기면 멈추지 않아요",
       b:`<p>바퀴와 차체 사이에 <b>용수철</b>을 넣으면 덜컹임이 부드러워져요. 그런데 눌렸다 튀어 오른 용수철은 침대처럼 계속 출렁거려요.</p>`,
       c:S=>ctl(range("바퀴 하나가 받치는 무게","m1",S.m1,200,400,25,S.m1+"kg","가볍게","무겁게")+GAP+playBtn("bounce","눌렀다 놓기",16))+`<p>1초에 <b>${ro(Math.sqrt(20000/S.m1)/2/Math.PI,1)}번</b> 출렁여요. ${S.m1<260?"가벼우면 빠르게 까딱거려요.":S.m1>340?"무거우면 느리게 너울거려요.":"무게를 바꾸면 빠르기도 달라져요."} ${S.t1>9?`${ro(S.t1-4)}초가 지났는데도 거의 그대로예요.`:""}</p>`,
       r:`용수철은 받은 기운을 모았다가 되돌려 줄 뿐, 없애지는 못해요.`,
       scene:S=>{ const w=Math.sqrt(20000/S.m1), y=-Math.cos(w*S.t1)*Math.exp(-.004*w*S.t1), rest=172-(S.m1-200)*.16, H=rest+y*34, sp=part("springO","sp",-150,20,{w:110,d:110,h:H,s:1,n:7}), sl={id:"sl",x:-215,y:-45,z:H,w:130,d:130,h:14,tone:"dark"}, wt=part("weightO","wt",-150,20,{w:92,d:76,h:78,z:H+14,text:S.m1+"kg",fs:20}), mo=part("monitor","mo",150,-20,{w:250,d:60,h:180});
         const f=k=>{ const t=S.t1-4+k*4; return -Math.cos(w*t)*Math.exp(-.004*w*t); };
         return {B:[sp,sl,wt,mo],L:[under(sp,"용수철"),under(mo,"차체의 높이 (4초 동안)")],W:[trace(mo,f,90,{tone:"sun"})],V:[[-150,20,305],[290,0,0]]}; }},
      {n:"댐퍼",k:"직접 해보기",h:"기름이 좁은 구멍을 지나게 해요",
       b:`<p>주사기를 빨리 누를수록 뻑뻑하죠? <b>댐퍼</b>도 같아요. 기름이 피스톤의 작은 구멍을 억지로 지나면서 출렁이는 기운을 <b>열</b>로 바꿔요.</p>`,
       c:S=>ctl(range("누르는 빠르기","v2",S.v2,5,100,5,`1초에 ${S.v2}cm`,"천천히","빨리")+GAP+playBtn("push","꾹 누르기",16))+`<p>버티는 힘은 <b>${ro(15*S.v2)}N</b>이에요. ${S.v2<=20?"천천히 누르면 거의 힘이 들지 않아요.":S.v2>=70?"빨리 누르니 돌처럼 버텨요.":"두 배 빨리 누르면 두 배로 버텨요."}</p>`,
       r:`용수철은 눌린 길이만큼 버티고, 댐퍼는 움직이는 빠르기만큼 버텨요. 그래서 둘을 함께 써요. 눌릴 때와 펴질 때의 세기는 보통 다르게 맞춰요.`,
       scene:S=>{ const z=40+S.s2*120, q=(id,x,w,o={})=>({id,x,y:36,z,w,d:12,h:26,tone:"dark thin",...o}), half=(r,n=18)=>seq(n+1,i=>[Math.cos(Math.PI+i*Math.PI/n)*r,36+Math.sin(Math.PI+i*Math.PI/n)*r*.8]), tube=prism("tb",[...half(98),...half(82).reverse()],{axis:"z",z:0,t:240,tone:"dark thin"}), oil=prism("oi",half(80),{axis:"z",z:8,t:216,tone:"sun thin"}), rod0={id:"rd",x:-11,y:36,z:z+26,w:22,d:12,h:250-z+S.s2*90,tone:"thin"}, top={id:"tp",x:-60,y:12,z:276+S.s2*90,w:120,d:60,h:14,tone:"dark"}, b=part("bar","fr",230,-40,{w:56,d:56,h:4+S.v2*1.5,m:"bad"}); const mv=playing?.name==="push";
         return {B:[tube,oil,q("p1",-80,44),q("p2",-24,48),q("p3",36,44),rod0,{...top,z:z+26+rod0.h},b],L:[{id:"a",x:-100,y:36,z:60,dy:0,text:"기름",tone:"sun"},{id:"b",x:98,y:36,z:z+13,dy:0,text:"구멍 난 피스톤",tone:"mute"},above(b,ro(15*S.v2)+"N",{tone:"bad"}),under(b,"버티는 힘")],W:[-30,30].map(x=>({p:[[x,50,z-22],[x,50,z+58]],tone:mv||S.s2<1?"acc":"mute",arrow:1,over:1})),V:[[0,30,400],[-120,36,0],[230,-40,160]]}; }},
      {n:"알맞게",k:"직접 해보기",h:"너무 약해도, 너무 세도 안 돼요",
       b:`<p>댐퍼의 세기를 <b>감쇠비</b>로 나타내요. 0이면 끝없이 출렁이고, 1이면 한 번도 출렁이지 않고 돌아와요.</p>`,
       c:S=>ctl(range("감쇠비","z",S.z,.05,1.5,.05,ro(S.z,2),"출렁출렁","뻑뻑")+GAP+playBtn("drop","눌렀다 놓기",16))+`<p>${S.z<.2?`<b>${swings(S.z)}번</b>이나 출렁여요. 배를 탄 것 같아요.`:S.z<=.45?"한두 번 만에 잦아들어요. <b>승용차는 대개 이 근처</b>예요.":S.z<=1?`빨리 잔잔해져요. 대신 뻑뻑해서 잔충격이 더 올라와요.`:"되돌아오는 데 오히려 더 오래 걸려요. 다음 턱을 만나기 전에 못 돌아올 수도 있어요."}</p>`,
       scene:S=>{ const x=-free(S.z,S.t3), H=190+(S.t3?x:-1)*46, s=(H/230-.62)/.38, d=part("damperO","dp",-160,20,{w:100,d:100,h:230,s,spring:1,n:7}), sl={id:"sl",x:-225,y:-45,z:H,w:130,d:130,h:14,tone:"dark"}, c=part("weightO","wt",-160,20,{w:88,d:72,h:70,z:H+14,text:"차체"}), mo=part("monitor","mo",140,-20,{w:270,d:60,h:190}), f=k=>-free(S.z,k*3), i=S.t3/3, Y=mo.y+33, pt=[mo.x+mo.w*(.08+.84*i),Y,mo.h*(.58+.3*f(i))];
         return {B:[d,sl,c,mo],L:[under(d,"용수철과 댐퍼"),under(mo,"3초 동안의 높이"),{id:"n",x:pt[0],y:pt[1],z:pt[2],dy:-24,text:ro(S.t3,1)+"초",tone:"sun"}],W:[trace(mo,()=>0,1,{tone:"mute"}),trace(mo,f,90,{tone:swings(S.z)>3?"bad":"acc"})],V:[[-160,20,320],[290,0,0]]}; }},
      {n:"땅에 붙이기",k:"직접 해보기",h:"바퀴가 뜨면 아무것도 못 해요",legend:"물결 1.5m인 빨래판 길을 달리는 모의실험이에요. 아주 느리게 보여 줘요.",
       b:`<p>바퀴가 뜨면 멈출 수도, 돌 수도 없어요. 댐퍼는 <b>바퀴를 땅에 붙여 두는</b> 일도 해요.</p>`,
       c:S=>{ const w=wash(S.c4,S.v4); return ctl(picks("댐퍼 세기","c4",CN,S.c4)+range("빠르기","v4",S.v4,20,80,20,S.v4+"km/h","20","80")+GAP+playBtn("wash","빨래판 길 달리기",16))+`<p>${w.air>0?`전체 시간의 <b>${pc(w.air)}</b> 동안 바퀴가 떠 있어요.`:w.shake>3?"바퀴는 붙어 있지만 <b>덜컹임이 차 안까지</b> 그대로 올라와요.":`바퀴가 늘 땅에 붙어 있어요.`}</p>`; },
       r:`닳은 댐퍼로 거친 길을 달리면 멈추는 거리도 길어져요.`,
       scene:S=>{ const w=wash(S.c4,S.v4), i=Math.floor(S.t4)%w.o.length, q=w.o[i], k=640, x0=-60, W=460, per=170, ph=S.v4/3.6/1.5*(5+.0-(w.o.length-1)/100+i/100), hs=seq(47,j=>10+6.4*Math.sin(2*Math.PI*(ph+((x0-W/2+j*10)-x0)/per))), y=16+k*.01*Math.sin(2*Math.PI*ph), gap=Math.max(0,q[1]-q[2]-.0167), zz=y+gap*k, wh=part("machine4Wheel","wh",x0,30,{w:128,d:80,h:128,tw:44,z:zz,a:ph*360*.9,sq:gap?0:Math.min(.5,(q[2]-q[1]+.0167)*9)}), top=218+q[0]*k, z1=zz+118, sp=part("damperO","dp",x0,30,{w:58,d:58,h:top-z1,z:z1,s:1,spring:1,n:5});
         const r=part("machine4Road","rd",x0,30,{w:W,d:110,h:8,hs,lane:0}), sl={id:"sl",x:x0-90,y:-35,z:top,w:180,d:120,h:30,tone:"acc",face:"차체"}, b=part("bar","ld",270,-60,{w:54,d:54,h:4+Math.min(2.6,q[4])*52,m:q[4]<=0?"bad":"sun"}); return {B:[r,wh,sp,sl,b],L:[{id:"g",x:x0+90,y:80,z:zz+20,dy:0,text:gap>0?"떴어요!":"붙어 있음",tone:gap>0?"bad":"ok"},under(b,"땅을 누르는 힘"),{id:"bv",x:270,y:-60,z:b.h,dy:-24,text:pc(q[4]),tone:q[4]<=0?"bad":"sun"}],V:[[x0,-30,290],[330,-60,0],[x0-W/2,85,0]]}; }},
      {n:"부드러움",k:"직접 해보기",h:"푹신하면 편하지만 많이 처져요",legend:"거친 길을 80km/h로 달리는 모의실험이에요. 위아래 움직임은 크게 그렸어요.",
       b:`<p>무른 용수철은 덜컹임을 잘 삼켜요. 대신 사람이 타면 푹 내려앉고, 모퉁이와 급정거에서 많이 쏠려요. 단단하면 거꾸로예요.</p>`,
       c:S=>{ const q=stiff(S.k5); return ctl(range("용수철 단단함","k5",S.k5,10,45,5,S.k5+"kN/m","무르게","단단하게")+GAP+playBtn("ride","거친 길 달리기",16))+`<p>차 안의 흔들림은 <b>${ro(q.shake,1)}m/s²</b>, 네 명이 타면 <b>${ro(q.sag,1)}cm</b> 내려앉아요. ${S.k5<=15?"편한 차에 어울려요.":S.k5>=35?"빠르게 달리는 차에 어울려요.":"둘을 적당히 나눠 가졌어요."}</p>`; },
       r:`공기를 넣고 빼는 용수철이나 세기가 바뀌는 댐퍼로, 달릴 때마다 성격을 바꾸는 차도 있어요.`,
       scene:S=>{ const q=stiff(S.k5), n=q.o.length, i=Math.floor(S.t5)%n, at=j=>q.o[Math.max(0,Math.min(n-1,j))], lag=12, sc=420, go=S.t5>0, f=go?at(i):[0,0,0], b=go?at(i-lag):[0,0,0], dp=q.sag*2.1, x0=-90, L=230, WBu=L*.6, hs=seq(41,j=>{ const u=(j/40-.5)*440, t=i+(u-WBu/2)/WBu*lag; return go?14+at(Math.round(t))[2]*sc:14; }), r=part("machine4Road","rd",x0,40,{w:440,d:130,h:8,hs,lane:0}), c=part("machine4Car","car",x0,40,{w:L,d:100,h:92,z:22,hv:8-dp+(f[0]+b[0])/2*sc,pit:(f[0]-b[0])*sc/WBu,fz:f[2]*sc,bz:b[2]*sc,a:S.t5*14});
         const b1=part("bar","e1",180,-70,{w:52,d:52,h:4+q.shake*70,m:"bad"}), b2=part("bar","e2",305,-70,{w:52,d:52,h:4+q.sag*17,m:"sun"}); return {B:[r,c,b1,b2],L:[above(b1,ro(q.shake,1)+"m/s²",{tone:"bad"}),under(b1,"흔들림"),above(b2,ro(q.sag,1)+"cm",{tone:"sun"}),under(b2,"내려앉음")],V:[[180,-70,150],[305,-70,140],[x0-220,105,0],[x0,-20,130]]}; }},
      {n:"기울기 막기",k:"직접 해보기",h:"좌우 바퀴를 막대로 이어요",legend:"기울기는 잘 보이게 세 배로 그렸어요. 숫자는 작은 모형으로 계산한 값이에요.",
       b:`<p>모퉁이를 돌면 차체가 바깥으로 기울어요. 두 바퀴를 <b>스태빌라이저 바</b>라는 막대로 이으면, 막대가 비틀리며 버텨서 덜 기울어요.</p>`,
       c:S=>ctl(range("옆으로 쏠리는 세기","g6",S.g6,0,.7,.1,S.g6?`중력의 ${pc(S.g6)}`:"직진","직진","급한 모퉁이")+picks("막대","bar",["없음","있음"],S.bar))+`<p>${S.g6?`차체가 <b>${ro(roll(S),1)}도</b> 기울었어요. ${S.bar?`막대가 없으면 ${ro(roll({...S,bar:0}),1)}도예요.`:`막대를 달면 ${ro(roll({...S,bar:1}),1)}도로 줄어요.`}`:"똑바로 달리면 기울지 않아요."}</p>`,
       r:`두 바퀴가 함께 오르내릴 때는 막대가 그냥 따라 돌 뿐이라 승차감을 거의 해치지 않아요. 한쪽만 턱을 밟으면 반대쪽도 조금 흔들려요.`,
       scene:S=>{ const a=roll(S)*3*Math.PI/180, tl=y=>Math.tan(a)*y, x0=0, wh=s=>part("machine4Wheel","w"+s,x0,s*150,{w:112,d:60,h:112,tw:44}), sp=s=>{ const top=176-tl(s*88); return part("springO","s"+s,x0,s*88,{w:58,d:58,h:top-52,z:52,s:1,n:5}); }, Q=[[-140,176],[140,176],[140,206],[112,212],[84,262],[-84,262],[-112,212],[-140,206]].map(([y,z])=>[y,z-tl(y)]), y0=Math.min(...Q.map(q=>q[0])), z0=Math.min(...Q.map(q=>q[1])), dy=280, dz=Math.max(...Q.map(q=>q[1]))-z0;
         const body={id:"bd",x:x0-50,y:y0,z:z0,w:100,d:dy,h:dz,axis:"x",p:Q.map(([y,z])=>[(y-y0)/dy-.5,(z-z0)/dz-.5]),tone:"acc"}, ax={id:"ax",x:x0-14,y:-140,z:44,w:28,d:280,h:10,tone:"dark thin"}, zb=s=>88-tl(s*92)*.9, fr=(id,L,tone)=>{ const V=L.map(([y,z])=>[y,z-tl(y)]), a=Math.min(...V.map(q=>q[0])), b=Math.min(...V.map(q=>q[1])), d=Math.max(...V.map(q=>q[0]))-a, h=Math.max(...V.map(q=>q[1]))-b; return {id,x:x0+51,y:a,z:b,w:4,d,h,axis:"x",p:V.map(([y,z])=>[(y-a)/d-.5,(z-b)/h-.5]),tone}; };
         return {B:[wh(-1),wh(1),ax,sp(-1),sp(1),body,fr("ws",[[-92,216],[92,216],[74,254],[-74,254]],"dark thin"),...[-1,1].map(s=>fr("hl"+s,[[s*108-18,184],[s*108+18,184],[s*108+18,200],[s*108-18,200]],"sun thin"))],L:[{id:"r",x:x0,y:0,z:270,dy:-26,text:S.g6?`${ro(roll(S),1)}° 기울어짐`:"반듯함",tone:roll(S)>3?"bad":"ok"},{id:"o",x:x0+40,y:150,z:0,dy:58,text:S.g6?"바깥쪽: 더 눌림":"한쪽 바퀴",tone:"mute"},...(S.bar?[{id:"b",x:x0+96,y:0,z:60,dy:36,text:"비틀리는 막대",tone:"sun"}]:[])],W:S.bar?[{p:[[x0+20,-108,50],[x0+84,-92,zb(-1)-30],[x0+84,92,zb(1)-30],[x0+20,108,50]],tone:"sun",over:1}]:[],V:[[x0,-200,0],[x0,210,0],[x0,0,300],[x0+140,0,0]]}; }},
      {n:"턱 넘기",k:"직접 해보기",h:"과속방지턱을 얼마로 넘을까요?",legend:"길이 3.6m, 높이 10cm인 턱을 넘는 모의실험이에요. 턱은 높게 그렸어요.",
       b:`<p>이제 다 모였어요. 앞바퀴가 먼저, 뒷바퀴가 나중에 오르며 차가 꾸벅 인사해요. 빠르기를 바꿔 가며 넘어 보세요.</p>`,
       c:S=>{ const o=over(S.v7); return ctl(range("빠르기","v7",S.v7,10,60,10,S.v7+"km/h","10","60")+GAP+playBtn("over","턱 넘기",16))+`<p>좌석이 몸무게의 <b>${pc(o.up)}</b>만큼 더 밀어 올렸다가, 내려올 때 <b>${pc(-o.down)}</b>만큼 가벼워져요. ${-o.down>=1?"몸이 붕 떠요!":S.v7<=20?"부드럽게 넘었어요.":S.v7<=30?"꽤 출렁였어요.":"거의 떠오를 만큼 튀어요."}</p>`; },
       r:`이 턱은 일부러 천천히 가게 만든 거예요. 턱 앞에서 미리 늦추고, 넘는 동안은 브레이크를 풀어 주면 더 부드러워요.`,
       scene:S=>{ const o=over(S.v7).a, n=o.length, k=40, kz=165, X=S.t7*16, bk=Math.max(0,Math.floor(2.64/(S.v7/3.6)*100)), i=Math.min(n-1,Math.floor(S.t7*(n-1))), at=j=>j<0?[0,0,0,0,1]:o[j], f=at(i), b=at(i-bk), x0=-310, L=4.4*k, hs=seq(77,j=>hump(j/4-7.5)*kz), r=part("machine4Road","rd",-60,40,{w:19*k,d:120,h:8,hs,lane:0}), cx=x0-10+X*k-.3*L, c=part("machine4Car","car",cx,40,{w:L,d:82,h:74,z:8,hv:(f[0]+b[0])/2*kz,pit:(f[0]-b[0])*kz/(.6*L),fz:f[1]*kz,bz:b[1]*kz,a:X*150});
         return {B:[r,c],L:[{id:"c",x:cx,y:40,z:90,dy:-34,text:f[4]<=0||b[4]<=0?"바퀴가 떴어요!":Math.abs(f[3])<.4&&Math.abs(b[3])<.4?"잔잔해요":f[3]>0?"앞이 솟구쳐요":"앞이 내려가요",tone:f[4]<=0||b[4]<=0?"bad":"sun"},{id:"h",x:-320+6.3*k,y:104,z:0,dy:34,text:"높이 10cm 턱",tone:"mute"}],V:[[-430,40,60],[330,40,0],[200,-20,120]]}; }}
    ]};
})();

const TIRE=(()=>{
  const pc=x=>Math.round(x*100)+"%";
  const gr=9.8, ro=(v,k=0)=>v.toLocaleString("ko-KR",{maximumFractionDigits:k});
  const load=S=>(1400+70*S.pp)*gr/4, area=S=>load(S)/240000*1e4, PSI=35;
  const RD=["마른 길","젖은 길","눈길"], SU=["dry","wet","snow"], MU=[.9,.55,.25], want=S=>Math.hypot(S.bk,S.cn);
  // 수막: 물에 뜨기 시작하는 빠르기는 6.35×√공기압(kPa), 홈이 품지 못한 물만 바퀴를 밀어 올린다고 본 단순한 모형
  const VP=6.35*Math.sqrt(240), lift=(v,wd,tr)=>Math.min(1,(v/VP)**2)*Math.min(1,Math.max(0,wd-.3*tr)/2.5), TD=[7,1.6], WD=[1,3];
  const gas=T=>(PSI+14.7)*(273+T)/293-14.7;
  // 바퀴 폭을 따라 땅을 누르는 정도 (평균은 1)
  const spread=(P,u)=>Math.max(.05,1+(P/100-1)*1.2*(1-3*u*u));
  // 60km/h에서 힘을 끊고 굴러가기: 0.5초마다 [거리, 빠르기]
  const RK=["권장 공기압","바람 빠진 타이어","기차 쇠바퀴"], CR=[.010,.0123,.002], coast=memo(k=>{ let v=60/3.6,x=0; const out=[]; for(let i=0;v>0&&i<9000;i++){ if(i%10===0) out.push([x,v]); v-=(CR[k]*gr+.5*1.2*.65*v*v/1500)*.05; x+=Math.max(0,v)*.05; } out.push([x,0]); return out; });
  // 60km/h에서 멈추는 거리: 여름, 사계절, 겨울 타이어의 대략 값
  const WT=["여름용","사계절용","겨울용"], grip=(k,T)=>T<=0?[.14,.2,.28][k]:[.62+.012*(T-7),.63+.005*(T-7),.62-.001*(T-7)][k], far=(k,T)=>(60/3.6)**2/(2*gr*grip(k,T));
  const wet80=t=>(80/3.6)**2/(2*gr*.55*(1-lift(80,2,t)));
  return {id:"tire",title:"타이어",sub:"1.5톤짜리 차를 땅에 붙잡아 두는 건 손바닥만 한 고무 네 조각이에요.",legend:SIM,key:"타이어 접지면 마찰원 수막현상 하이드로플래닝 공기압 TPMS 구름 저항 겨울용 스노 타이어 트레드 마모 한계선",
    init:()=>({step:0,pp:1,bk:.4,cn:.4,su:0,v3:80,td:1,wd:1,a:0,P:100,T5:-10,k6:0,t6:0,T7:-5,k7:0,tr:3}),
    enter:S=>{ S.a=0; S.t6=0; }, changed:(S,k)=>{ if(k==="k6") S.t6=0; },
    acts:{ roll:(S,dt)=>{ S.a+=dt*S.v3*4; }, coast:(S,dt)=>{ const n=coast(S.k6).length-1; if(S.t6>=n) S.t6=0; S.a+=coast(S.k6)[Math.floor(S.t6)][1]*dt*26; S.t6=Math.min(n,S.t6+dt*38); return S.t6<n; }},
    goals:[["손바닥만 한 접지면",0],["붙잡는 힘 나눠 쓰기",1],["홈과 수막현상",2],["알맞은 공기압",3],["추우면 줄어드는 공기압",4],["굴러갈 때 잃는 기운",5],["겨울 타이어",6],["닳은 정도 보기",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["바퀴 하나가 받치는 힘",ro(load(S))+"N",0],["땅에 닿은 넓이",ro(area(S))+"cm²",1]]; if(s===1) return [["쓰는 힘",pc(want(S)/MU[S.su]),want(S)>MU[S.su]?1:0],["한계",`중력의 ${pc(MU[S.su])}`,1]];
      if(s===2) return [["물이 받쳐 든 무게",pc(lift(S.v3,WD[S.wd],TD[S.td])),1],["밀어낼 물",`1초에 ${ro(.19*WD[S.wd]*S.v3/3.6)}L`,0]]; if(s===3) return [["공기압",`권장의 ${S.P}%`,1]]; if(s===4) return [["바깥 온도",S.T5+"°C",0],["공기압",ro(gas(S.T5),1)+"psi",1]];
      if(s===5){ const A=coast(S.k6), q=A[Math.floor(S.t6)]; return [["지금 빠르기",ro(q[1]*3.6)+"km/h",0],["굴러간 거리",ro(q[0])+"m",1]]; } if(s===6) return [["멈추는 거리",`약 ${ro(far(S.k7,S.T7))}m`,1]]; return [["홈 깊이",ro(S.tr,1)+"mm",S.tr<=1.6?1:0],["젖은 길에서",ro(wet80(S.tr))+"m",1]]; },
    steps:[
      {n:"접지면",k:"직접 해보기",h:"땅에 닿는 건 손바닥만 해요",
       b:`<p>큰 차가 땅과 만나는 곳은 네 군데뿐이에요. 이 자국을 <b>접지면</b>이라고 해요. 달리고, 서고, 도는 일을 모두 여기서 해요.</p>`,
       c:S=>ctl(range("탄 사람","pp",S.pp,0,5,1,S.pp+"명","빈 차","5명"))+`<p>바퀴 하나의 자국은 약 <b>${ro(area(S))}cm²</b>예요. 엽서 한 장(약 150cm²)${Math.abs(area(S)-150)<6?"만 해요.":area(S)>150?"보다 조금 넓어요.":"보다 조금 작아요."} ${S.pp>2?"무거워지면 더 눌려서 자국이 길어져요.":""}</p>`,
       r:`눌린 힘을 공기압으로 나누면 넓이가 나와요. 무게를 버티는 건 고무가 아니라 대부분 속에 든 공기예요.`,
       scene:S=>{ const A=area(S), L=A/19*4.6, c=part("machine4Car","car",-150,-30,{w:220,d:110,h:92,z:8,sq:.1+S.pp*.05,hv:-S.pp}), f=part("pad","fl",-150,-30,{w:270,d:150,h:8}), g=part("pad","gl",190,60,{w:230,d:240,h:8}), m=[]; for(const x of [-1,1]) for(const y of [-1,1]) m.push({id:`p${x}${y}`,x:190+x*52-L/2,y:60+y*54-44,z:8,w:L,d:87,h:4,tone:"dark thin",p:[[-.5,-.4],[-.4,-.5],[.4,-.5],[.5,-.4],[.5,.4],[.4,.5],[-.4,.5],[-.5,.4]],axis:"z"}); return {B:[f,c,g,...m],L:[above(c,S.pp?`${S.pp}명 탔어요`:"빈 차",{tone:"mute"}),{id:"a",x:242,y:6,z:12,dy:-56,text:`${ro(A)}cm²`,tone:"sun"},under(g,"바닥에 남은 자국",{dy:92})],V:[[-290,-30,60],[320,60,0]]}; }},
      {n:"힘의 한계",k:"직접 해보기",h:"서는 힘과 도는 힘을 나눠 써요",
       b:`<p>버틸 수 있는 힘의 한계가 <b>마찰원</b>이에요. 멈추며 돌면 힘을 나눠 써요.</p>`,
       c:S=>ctl(range("멈추는 힘","bk",S.bk,0,1,.1,pc(S.bk),"없음","세게")+range("도는 힘","cn",S.cn,0,1,.1,pc(S.cn),"없음","세게")+picks("길","su",RD,S.su))+`<p>${want(S)>MU[S.su]?"원 밖으로 나갔어요. <b>미끄러져요!</b>":want(S)>MU[S.su]*.85?"한계가 코앞이에요.":"아직 여유가 있어요."}</p>`,
       r:`그래서 모퉁이 전에 미리 늦춰요.`,
       scene:S=>{ const k=175, u=MU[S.su], bad=want(S)>u, e=[-S.bk*k,-S.cn*k], D=(id,r,h,z,tone)=>({id,x:-r,y:-r,z,w:2*r,d:2*r,h,...CYL,tone}), w=part("machine4Wheel","wh",178,-168,{w:100,d:80,h:100,tw:36,z:-8}), cp={id:"cp",x:-22,y:-13,z:4,w:44,d:26,h:3,tone:"dark thin"}; return {B:[part("machine4Road","rd",-10,-10,{w:460,d:400,h:6,z:-14,su:SU[S.su],lane:0}),D("lim",u*k,6,-2,bad?"bad thin":"acc thin"),cp,w],L:[{id:"b",x:-230,y:0,z:0,dy:-6,text:`멈추는 힘 ${pc(S.bk)}`,tone:"mute"},{id:"c",x:0,y:-218,z:0,dy:-6,text:`도는 힘 ${pc(S.cn)}`,tone:"mute"},{id:"l",x:u*k*.71,y:u*k*.71,z:0,dy:26,text:bad?"미끄러져요!":"여기까지 버텨요",tone:bad?"bad":"ok"}],W:[{p:[[0,0,7],[-200,0,7]],tone:"mute",over:1},{p:[[0,0,7],[0,-190,7]],tone:"mute",over:1},...(S.bk&&S.cn?[{p:[[e[0],0,8],[...e,8],[0,e[1],8]],over:1}]:[]),...(want(S)?[{p:[[0,0,8],[...e,8]],tone:bad?"bad":"sun",arrow:1,over:1}]:[])],V:[[-250,0,0],[0,-240,0],[220,0,0],[0,190,0]]}; }},
      {n:"물 위에 뜨기",k:"직접 해보기",h:"홈은 물이 빠져나갈 길이에요",legend:"공기압 240kPa, 홈이 품지 못한 물만 바퀴를 든다고 본 단순한 모형이에요.",
       b:`<p>젖은 길에서 홈은 물을 옆으로 빼내요. 물이 미처 못 빠지면 바퀴가 물 위에 떠요. 이걸 <b>수막현상</b>이라고 해요.</p>`,
       c:S=>{ const l=lift(S.v3,WD[S.wd],TD[S.td]); return ctl(range("빠르기","v3",S.v3,40,120,10,S.v3+"km/h","40","120")+picks("타이어","td",["새것 7mm","닳음 1.6mm"],S.td)+picks("고인 물","wd",["1mm","3mm"],S.wd)+GAP+playBtn("roll","달리기",16))+`<p>${l>.8?"거의 떠 있어요. 핸들도 브레이크도 안 들어요!":l>.3?`무게의 <b>${pc(l)}</b>를 물이 받쳐 들었어요. 위험해요.`:l>0?"조금 들렸지만 아직 땅을 붙잡고 있어요.":"홈이 물을 모두 받아 냈어요."}</p>`; },
       scene:S=>{ const wd=WD[S.wd], tr=TD[S.td], l=lift(S.v3,wd,tr), hw=wd*3, z=l*22, x0=-20, r=part("machine4Road","rd",0,30,{w:560,d:150,h:6,z:-6,su:"wet",lane:0}), R=92, w=part("machine4Wheel","wh",x0,30,{w:R*2,d:100,h:R*2,tw:70,z,a:S.a,sq:l>.5?0:.08}); const X0=x0+10-l*85, film=part("machine4Road","fm",(X0+270)/2,30,{w:270-X0,d:104,h:hw+12+l*12,prof:[[0,0],[270-X0,0],[270-X0,hw],[x0+120-X0,hw],[x0+84-X0,hw+12+l*12],[x0+40-X0,Math.max(2,z+4)],[4,Math.max(1,z*.6)]]}), out=l<.8?[[x0+20,74],[x0-20,82]]:[];
         return {B:[r,film,w,...seq(3,i=>({id:"dp"+i,x:x0+96+i*22+((S.a*1.3+i*40)%50)*.7,y:20+i*16,z:12+i*9+S.v3*.18,w:7,d:7,h:7,tone:"acc thin"}))],L:[{id:"a",x:x0,y:66,z:0,dy:66,text:l>.8?"물 위에 떴어요":l>.3?"뜨기 시작했어요":"땅에 닿아 있어요",tone:l>.8?"bad":l>.3?"sun":"ok"},{id:"b",x:200,y:30,z:hw,dy:-50,text:`고인 물 ${wd}mm`,tone:"mute"}],W:out.map(([x,y])=>({p:[[x,y,4],[x-26,y+52,4]],tone:"acc",arrow:1,over:1})),V:[[x0,30,215],[-290,30,0],[290,30,0]]}; }},
      {n:"공기압",k:"직접 해보기",h:"가운데가 뜨거나, 양옆이 뜨거나",legend:EX,
       b:`<p>바람이 모자라면 양옆만, 너무 많으면 가운데만 땅을 눌러요. 알맞아야 <b>바닥 전체</b>가 고루 닿아요. 기둥은 자리마다 누르는 힘이에요.</p>`,
       c:S=>ctl(range("공기압","P",S.P,60,140,10,`권장의 ${S.P}%`,"모자람","너무 많음"))+`<p>${S.P<=80?"<b>양옆이 먼저 닳고</b>, 많이 접혔다 펴지며 뜨거워져요. 오래 달리면 터질 수도 있어요.":S.P>=120?"<b>가운데가 먼저 닳고</b>, 닿는 넓이가 줄어 덜 붙잡아요. 통통 튀기도 해요.":"고루 닿아요. 붙잡는 힘도 좋고 고르게 닳아요."}</p>`,
       r:`권장 공기압은 타이어 옆면이 아니라 운전석 문 안쪽 스티커에 적혀 있어요. 타이어가 식었을 때 재요.`,
       scene:S=>{ const n=9, sp=21, B=seq(n,i=>{ const u=(i-4)/4, p=spread(S.P,u); return part("bar","b"+i,-84+i*sp,105,{w:17,d:36,h:4+p*42,m:p>1.35?"bad":p<.6?"off":"sun"}); }), w=part("machine4Wheel","wh",0,-50,{w:230,d:180,h:180,tw:176,th:90,sq:Math.max(0,(110-S.P)/100)}); return {B:[w,...B],L:[{id:"t",x:0,y:-50,z:180,dy:-26,text:S.P<=80?"납작해졌어요":S.P>=120?"빵빵해요":"알맞아요",tone:S.P<=80||S.P>=120?"bad":"ok"},{id:"l",x:-96,y:125,z:0,dy:34,text:"바깥쪽",tone:"mute"},{id:"m",x:0,y:125,z:0,dy:34,text:"가운데",tone:"mute"},{id:"r",x:96,y:125,z:0,dy:34,text:"안쪽",tone:"mute"}],V:[[-120,105,100],[120,105,100],[0,-120,190]]}; }},
      {n:"추운 아침",k:"직접 해보기",h:"추워지면 바람이 줄어요",legend:"20°C에서 35psi로 맞춘 뒤, 부피가 그대로라고 보고 계산했어요.",
       b:`<p>새지 않아도 공기는 차가워지면 덜 밀어요. 그래서 추운 아침에 <b>공기압 경고등</b>이 켜지곤 해요.</p>`,
       c:S=>{ const g=gas(S.T5); return ctl(range("바깥 온도","T5",S.T5,-20,40,5,S.T5+"°C","한겨울","한여름"))+`<p>35psi로 맞춘 타이어가 <b>${ro(g,1)}psi</b>가 됐어요. ${S.T5===20?"맞춘 그대로예요.":g<PSI*.86?`${ro((1-g/PSI)*100)}%나 줄었어요. 채워 주어야 해요.`:g<PSI?"조금 줄었어요.":"더워지면 올라가요. 뜨거운 타이어의 바람을 빼면 안 돼요."}</p>`; },
       r:`10도 떨어질 때마다 약 1.7psi씩 줄어요. 권장값보다 20~25%쯤 낮아지면 경고등이 켜지는 차가 많아요.`,
       scene:S=>{ const g=gas(S.T5), low=g<PSI*.86, r=part("machine4Road","rd",-120,40,{w:330,d:140,h:6,z:-6,su:S.T5<=0?"snow":"dry"}), w=part("machine4Wheel","wh",-120,40,{w:170,d:90,h:170,tw:62,sq:Math.max(0,(PSI-g)/PSI*1.1)}), m=part("monitor","mo",120,-70,{w:170,d:60,h:140,text:ro(g,1)+"psi",fs:32,st:low?"bad":"ok"}), tb={id:"tb",x:262,y:-20,z:0,w:44,d:44,h:26,...CYL,tone:"bad"}, tc={id:"tc",x:273,y:-9,z:26,w:22,d:22,h:20+(S.T5+20)*2,...CYL,tone:"bad thin"}, tg={id:"tg",x:273,y:-9,z:26+tc.h,w:22,d:22,h:150-tc.h,...CYL,tone:"thin"}; return {B:[r,w,m,tb,tc,tg],L:[above(w,low?"조금 주저앉음":"탱탱함",{tone:low?"bad":"ok"}),under(m,low?"바람을 채워 주세요":"공기압",{tone:low?"bad":"mute"}),{id:"t",x:284,y:2,z:176,dy:-22,text:S.T5+"°C",tone:S.T5<=0?"acc":"mute"}],V:[[284,0,200]]}; }},
      {n:"구르는 저항",k:"직접 해보기",h:"고무가 눌렸다 펴지며 기운을 잃어요",legend:"60km/h에서 힘을 끊고, 공기 저항까지 넣어 계산했어요.",
       b:`<p>바퀴가 돌 때마다 고무는 눌렸다 펴져요. 그때마다 기운이 조금씩 <b>열</b>이 돼요. 이걸 <b>구름 저항</b>이라고 해요.</p>`,
       c:S=>{ const A=coast(S.k6).at(-1)[0]; return ctl(picks("바퀴","k6",RK,S.k6)+GAP+playBtn("coast","힘 끊고 굴러가기",16))+`<p>멈출 때까지 <b>약 ${ro(A)}m</b> 굴러가요. ${["물렁한 고무라서 언젠가 저절로 서요.",`바람이 빠지면 더 많이 눌려서 ${ro(coast(0).at(-1)[0]-A)}m 덜 가요. 연료도 더 들어요.`,"쇠는 거의 눌리지 않아요. 같은 무게를 훨씬 적은 힘으로 끌 수 있어요."][S.k6]}</p>`; },
       r:`그렇다고 쇠바퀴를 달 수는 없어요. 물렁한 고무라서 길을 꽉 붙잡고 덜컹임도 줄여 주거든요.`,
       scene:S=>{ const A=coast(S.k6), q=A[Math.floor(S.t6)], k=.176, x0=-270, R=part("machine4Road","rd",20,90,{w:640,d:90,h:6,z:-6,lane:S.k6===2?0:1}), c=part("machine4Car","car",x0+q[0]*k,90,{w:84,d:50,h:38,a:S.a,m:S.k6===2?"steel":"acc"}), w=part("machine4Wheel","wh",-90,-120,{w:150,d:90,h:150,tw:54,a:S.a,sq:[.16,.5,0][S.k6],st:S.k6===1?"bad":""}), e=RK.map((_,i)=>x0+42+coast(i).at(-1)[0]*k); return {B:[R,c,w],L:[above(w,["조금 눌려요","많이 눌려요","안 눌려요"][S.k6],{tone:S.k6===1?"bad":"mute"}),{id:"d",x:x0+q[0]*k,y:90,z:40,dy:-28,text:`${ro(q[0])}m`,tone:"sun"},...[1,2].map(i=>i===1?{id:"f",x:(e[0]+e[1])/2,y:140,z:0,dy:44,text:"고무바퀴는 여기쯤",tone:S.k6<2?"ok":"mute"}:{id:"g",x:e[2],y:140,z:0,dy:18,text:"쇠바퀴는 여기쯤",tone:S.k6===2?"ok":"mute"})],W:[{p:[[-90,-68,1],[-90,20,1]],tone:"mute"},...e.map((x,i)=>({p:[[x,46,1],[x,134,1]],tone:i===S.k6?"bad":"mute",over:1}))],V:[[-300,90,60],[340,90,60]]}; }},
      {n:"겨울 타이어",k:"직접 해보기",h:"추워도 말랑한 고무가 있어요",legend:"60km/h에서 멈추는 거리예요. 타이어와 길마다 다른 값을 대표로 하나 잡은 어림이에요.",
       b:`<p>여름용 고무는 추우면 지우개가 얼듯 딱딱해져요. <b>겨울용</b>은 추워도 말랑하고, 잔칼집이 많아 눈을 움켜쥐어요.</p>`,
       c:S=>{ const d=far(S.k7,S.T7), best=argmax([0,1,2].map(k=>-far(k,S.T7))); return ctl(range("기온","T7",S.T7,-15,30,5,S.T7+"°C","눈 오는 날","한여름")+picks("타이어","k7",WT,S.k7))+`<p>${S.T7<=0?"눈길":"마르지 않은 길"}에서 <b>약 ${ro(d)}m</b> 가요. ${best===S.k7?"지금 날씨에 가장 잘 서요.":d-far(best,S.T7)<1?"다른 타이어와 거의 같아요.":`이 날씨에는 ${WT[best]}이 약 ${ro(d-far(best,S.T7))}m 먼저 서요.`}</p>`; },
       r:`기온이 7도 아래로 내려갈 무렵 겨울용으로 바꾸라고 흔히 권해요. 앞뒤 네 개를 함께 바꿔요. 겨울용도 얼음판에서는 미끄러져요.`,
       scene:S=>{ const k=4.3, x0=-215, sn=S.T7<=0, B=[part("machine4Road","rd",20,20,{w:600,d:290,h:6,z:-6,su:sn?"snow":"wet",lanes:[.333,.667]})], L=[]; WT.forEach((t,i)=>{ const y=-76+i*96, d=far(i,S.T7), on=i===S.k7; B.push(part("machine4Wheel","w"+i,x0-20,y,{w:62,d:46,h:62,tw:26,m:i===2?"snow":""}),part("bar","b"+i,x0+20+d*k/2,y,{w:d*k,d:24,h:on?14:6,m:on?"sun":"steel"})); L.push({id:"l"+i,x:x0+20+d*k,y,z:14,dy:-20,text:`${t} ${ro(d)}m`,tone:on?"sun":"mute"}); }); const d=far(S.k7,S.T7); return {B,L,V:[[x0+20+101*k+40,-76,30],[-290,0,60]]}; }},
      {n:"닳은 정도",k:"직접 해보기",h:"홈이 얕아지면 바꿀 때예요",legend:"물 2mm가 고인 길을 80km/h로 달리다 멈추는 거리예요. 단순한 모형으로 계산했어요.",
       b:`<p>홈 바닥에는 높이 1.6mm짜리 작은 턱(<b>마모 한계선</b>)이 숨어 있어요. 고무가 닳아 이 턱과 높이가 같아지면 꼭 바꿔야 해요.</p>`,
       c:S=>ctl(range("남은 홈 깊이","tr",S.tr,1,8,.2,ro(S.tr,1)+"mm","거의 닳음","새것"))+`<p>젖은 길에서 약 <b>${ro(wet80(S.tr))}m</b> 만에 서요. ${S.tr<=1.6?`한계선에 닿았어요. 새것보다 ${ro(wet80(S.tr)-wet80(8))}m 더 미끄러져요.`:S.tr<=3?"아직 한계는 아니지만 빗길에서 벌써 길어져요.":"홈이 물을 잘 받아 내요."}</p>`,
       r:`100원 동전을 거꾸로 꽂아 이순신 장군의 감투가 반쯤 보이면 바꿀 때라고 흔히 알려져 있어요. 한쪽만 닳았다면 정렬도 점검해요.`,
       scene:S=>{ const u=17, H=S.tr*u, base={id:"bs",x:-200,y:-70,z:0,w:290,d:150,h:26,tone:"dark"}, bl=seq(4,i=>({id:"k"+i,x:-200+i*78,y:-70,z:26,w:56,d:150,h:H,tone:"dark"})), wb=seq(3,i=>({id:"m"+i,x:-143+i*78,y:48,z:26,w:20,d:32,h:Math.min(1.6,S.tr)*u,tone:S.tr<=1.6?"bad thin":"sun thin"})), co={id:"co",x:18,y:-62,z:26,w:9,d:126,h:126,axis:"x",p:circleP(),tone:"thin"}, b=part("bar","br",240,-40,{w:56,d:56,h:4+wet80(S.tr)*1.7,m:S.tr<=1.6?"bad":"acc"}); return {B:[base,...bl,...wb,co,b],L:[{id:"a",x:-55,y:80,z:26,dy:46,text:`홈 ${ro(S.tr,1)}mm`,tone:"mute"},{id:"w",x:-200,y:-70,z:26+H,dy:-24,text:S.tr<=1.6?"한계선과 같은 높이!":"노란 턱이 한계선",tone:S.tr<=1.6?"bad":"sun"},above(b,ro(wet80(S.tr))+"m"),under(b,"빗길에서 멈추기"),{id:"c",x:22,y:0,z:152,dy:-18,text:"100원 동전",tone:"mute"}],V:[[-200,-70,190],[240,-40,170],[-55,80,0],[18,0,160]]}; }}
    ]};
})();

const CRASH=(()=>{
  const pc=x=>Math.round(x*100)+"%";
  const gr=9.8, ro=(v,k=0)=>v.toLocaleString("ko-KR",{maximumFractionDigits:k}), V1=[30,50,80];
  const gOf=(v,d)=>(v/3.6)**2/2/d/gr, fall=v=>(v/3.6)**2/2/gr;
  // 앞쪽이 d미터 찌그러지며 고르게 느려진다고 본 충돌. ms까지 찌그러진 길이(미터)
  const D2=[.15,.6], crush=(v,d,t)=>{ const u=v/3.6, T=2*d/u; t=Math.max(0,Math.min(T,t/1000)); return u*t-u*u/4/d*t*t; };
  // 몸무게 75kg인 사람을 덩어리 하나로 본 모의실험. 1ms마다 [앞으로 나간 거리, 받는 세기(g)]
  // belt 0 안 맴, 1 그냥 벨트(6cm 헐거움), 2 당겨 주고 조금 풀어 주는 벨트(에어백이 있으면 더 일찍 풀어 줘요)
  const occ=memo((v,belt,bag)=>{ const V=v/3.6, d=.012*v, ac=V*V/2/d, dt=.0001, out=[]; let vc=V, vo=V, s=0, pk=0, mx=0, hit=0, end=0, bk=0; for(let i=0;i<=1600;i++){ const t=i*dt; let F=0; if(!end){ vc=Math.max(0,vc-ac*dt); if(belt){ const b=Math.min(belt===2?(bag?7000:11000):1e9,Math.max(0,s-(belt===1?.06:0))*90000); F+=b; bk=Math.max(bk,b); } if(bag&&t>.045) F+=Math.min(8000,Math.max(0,s-.12)*40000); if(s>.5){ F+=(s-.5)*700000; hit=1; } vo-=F/75*dt; s=Math.max(0,s+(vo-vc)*dt); if(t>.02&&vo<=vc) end=1; } pk=Math.max(pk,F/75/gr); mx=Math.max(mx,s); if(i%10===0) out.push([s,F/75/gr]); } return {out,pk,mx,hit,bk:bk/1000}; });
  // 받쳐 주는 자리: 0.1초 동안 고르게 빨라지는 의자 (뒤에서 받혀 16km/h만큼 떠밀림)
  const AR=16/3.6/.1, touch=c=>Math.sqrt(2*c/100/AR);
  // 센서가 본 흔들림 (g, ms마다)
  const CS=[["턱 밟기",t=>t<8?6:t<16?-5:t<24?2:0],["급브레이크",()=>.9],["주차장 콩",t=>t<60?8/3.6/.06/gr*Math.PI/2*Math.sin(Math.PI*t/60):0],["벽에 50km/h",t=>t<86?16.4:0]];
  const sumV=memo(k=>{ const a=seq(121,t=>CS[k][1](t)); return a.map((_,i)=>Math.max(0,a.slice(Math.max(0,i-50),i).reduce((x,y)=>x+y,0)*gr*.001*3.6)); }), fire=S=>sumV(S.cs).findIndex(v=>v>=S.lim);
  const peak=(...a)=>{ const o=occ(...a); return argmax(o.out.map(q=>q[1])); };
  const seat=(x,y,o)=>part("machine4Car","st",x,y,{k:"seat",w:330,d:110,h:230,...o});
  const phase=t=>t<15?["센서가 재는 중","mute"]:t<20?["펴기로 결정!","sun"]:t<50?["부풀어요","sun"]:t<62?["다 부풀었어요","ok"]:["바람을 빼며 받아 줘요","ok"];
  return {id:"crash",title:"부딪혀도 지키기",sub:"막을 수 없는 충돌이라면, 차는 그 짧은 순간에 무엇을 할까요?",legend:SIM,key:"충돌 안전 크럼플 존 안전벨트 프리텐셔너 로드 리미터 에어백 머리 받침 헤드레스트 가속도 센서 자동 긴급 제동",
    init:()=>({step:0,d1:20,v1:1,t1:-.4,z2:1,t2:120,b3:1,t3:160,t4:55,c5:8,t5:90,cs:3,lim:10,v7:50,b7:1,g7:1,t7:160}),
    enter:S=>{ S.t1=-.4; S.t2=120; S.t3=peak(50,S.b3,0); S.t4=55; S.t5=90; S.t7=peak(S.v7,S.b7?2:0,S.g7); },
    changed:(S,k)=>{ if(k==="z2") S.t2=120; if(k==="b3") S.t3=peak(50,S.b3,0); if(k==="c5") S.t5=90; if("v7 b7 g7".includes(k)) S.t7=peak(S.v7,S.b7?2:0,S.g7); if(k==="d1"||k==="v1") S.t1=-.4; },
    acts:{
      bump:(S,dt)=>{ if(S.t1>=1) S.t1=-1; S.t1=Math.min(1,S.t1+dt*1.1); return S.t1<1; },
      crash:(S,dt)=>{ if(S.t2>=120) S.t2=-90; S.t2=Math.min(120,S.t2+dt*70); return S.t2<120; },
      belt:(S,dt)=>{ if(S.t3>=160) S.t3=0; S.t3=Math.min(160,S.t3+dt*50); return S.t3<160; },
      bag:(S,dt)=>{ if(S.t4>=150) S.t4=0; S.t4=Math.min(150,S.t4+dt*35); return S.t4<150; },
      rear:(S,dt)=>{ if(S.t5>=90) S.t5=0; S.t5=Math.min(90,S.t5+dt*30); return S.t5<90; },
      all:(S,dt)=>{ if(S.t7>=160) S.t7=0; S.t7=Math.min(160,S.t7+dt*50); return S.t7<160; }},
    goals:[["멈추는 거리와 힘",0],["찌그러지는 앞, 버티는 가운데",1],["당겼다 풀어 주는 벨트",2],["에어백의 짧은 시간표",3],["머리 받침의 자리",4],["센서가 판단하는 법",5],["함께 일하는 장치들",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["느려지는 세기",`중력의 ${ro(gOf(V1[S.v1],S.d1/100))}배`,1]]; if(s===1) return [["부딪힌 뒤",`${ro(Math.max(0,S.t2))}ms`,0],["느려지는 세기",`중력의 ${ro(gOf(50,D2[S.z2]))}배`,1]]; if(s===2){ const o=occ(50,S.b3,0); return [["가장 센 순간",`중력의 ${ro(o.pk)}배`,1],["몸이 나간 거리",ro(o.mx*100)+"cm",0]]; }
      if(s===3) return [["부딪힌 뒤",`${ro(S.t4)}ms`,1]]; if(s===4) return [["머리가 닿기까지",ro(touch(S.c5)*1000)+"ms",0],["그때 부딪는 빠르기",ro(AR*touch(S.c5)*3.6,1)+"km/h",1]]; if(s===5){ const f=fire(S); return [["모인 빠르기 변화",ro(Math.max(...sumV(S.cs)),1)+"km/h",0],["에어백",f<0?"그대로":f+"ms에 펴짐",1]]; } const o=occ(S.v7,S.b7?2:0,S.g7); return [["가장 센 순간",`중력의 ${ro(o.pk)}배`,1],["띠가 누른 힘",S.b7?ro(o.bk,1)+"kN":"없음",0]]; },
    steps:[
      {n:"거리와 힘",k:"직접 해보기",h:"천천히 멈출수록 덜 아파요",
       b:`<p>달걀도 방석 위에서는 덜 깨지죠. <b>멈추는 거리</b>가 길수록 받는 힘이 줄어요.</p>`,
       c:S=>ctl(range("멈추는 거리","d1",S.d1,10,100,10,S.d1+"cm","딱딱하게","푹신하게")+picks("빠르기","v1",V1.map(v=>v+"km/h"),S.v1)+GAP+playBtn("bump","쿵 부딪히기",16))+`<p>${ro(fall(V1[S.v1]),1)}m 높이에서 떨어진 빠르기예요. 60kg인 사람을 <b>${ro(60*gr*gOf(V1[S.v1],S.d1/100)/1000,1)}kN</b>으로 붙잡아야 해요.</p>`,
       r:`거리가 두 배면 힘은 반이에요. 안전 장치들은 이 거리를 벌어 줘요.`,
       scene:S=>{ const kN=60*gr*gOf(V1[S.v1],S.d1/100)/1000, w=S.d1*1.5, X=170, q=S.t1<0?0:S.t1*(2-S.t1), L=130, nose=S.t1<0?X-w+S.t1*150:X-w*(1-q*.94), c=part("machine4Car","car",nose-L/2,30,{w:L,d:74,h:58,a:nose*2.6,pit:S.t1>=0&&S.t1<1?-.03:0}), cx=Math.max(nose+1,X-w), cu=part("bar","cu",(cx+X-2)/2,30,{w:Math.max(2,X-2-cx),d:104,h:36,m:"sun"}), wl={id:"wl",x:X,y:-40,z:0,w:30,d:140,h:100,tone:"ghost"}, b=part("bar","f",300,-110,{w:50,d:50,h:4+kN*1.15,m:"bad"}), r=part("machine4Road","rd",-60,30,{w:500,d:130,h:6,z:-6,lane:0});
         return {B:[r,c,cu,wl,b],L:[{id:"c",x:X-w/2,y:82,z:0,dy:44,text:`멈추는 거리 ${S.d1}cm`,tone:"sun"},above(b,ro(kN,1)+"kN",{tone:"bad"}),under(b,"붙잡는 힘")],V:[[-300,30,60],[300,-110,185],[200,95,0]]}; }},
      {n:"구겨지는 앞",k:"직접 해보기",h:"앞은 구겨지고, 가운데는 버텨요",
       b:`<p>차 앞쪽은 일부러 접히게 만들어요(<b>크럼플 존</b>). 앞이 구겨지며 거리를 벌어 주고, 사람이 앉은 가운데는 단단하게 버텨요.</p>`,
       c:S=>{ const d=D2[S.z2]; return ctl(picks("차의 앞쪽","z2",["딱딱함 15cm","찌그러짐 60cm"],S.z2)+GAP+playBtn("crash","50km/h로 벽에 (느리게)",16))+`<p>멈추는 데 <b>${ro(2*d/(50/3.6)*1000)}ms</b>, 세기는 중력의 <b>${ro(gOf(50,d))}배</b>예요. ${S.z2?"시간이 네 배로 늘어 세기가 4분의 1이 됐어요.":"차는 멀쩡해 보여도 안에 탄 사람은 훨씬 세게 멈춰요."}</p>`; },
       r:`낡은 차가 단단해서 안전하다는 말은 오해예요. 그래프의 두 네모는 넓이가 같아요. 벽은 속이 보이게 그렸어요.`,
       scene:S=>{ const d=D2[S.z2], X=130, L=200, x=S.t2<0?S.t2/1000*13.9*44*2.2:crush(50,d,S.t2)*44, cr=S.t2<0?0:crush(50,d,S.t2)/.6, c=part("machine4Car","car",X-L/2+x,50,{w:L,d:92,h:84,cr,a:x*2,pit:cr>.3?-.02:0,m:S.z2?"acc":"steel"}), wl={id:"wl",x:X,y:-30,z:0,w:34,d:160,h:112,tone:"ghost"}, r=part("machine4Road","rd",-120,50,{w:500,d:140,h:6,z:-6,lane:0}), mo=part("monitor","mo",-60,-190,{w:250,d:60,h:150}), Y=mo.y+33, P2=(ms,g)=>[mo.x+250*(.08+.84*ms/120),Y,150*(.27+.6*g/72)], sq=k=>{ const T=2*D2[k]/(50/3.6)*1000, g=gOf(50,D2[k]); return [P2(0,0),P2(0,g),P2(T,g),P2(T,0)]; };
         return {B:[r,c,wl,mo],L:[{id:"z",x:X-L/2+x-14,y:50,z:84,dy:-26,text:cr>.02?"버티는 가운데":"달려가는 중",tone:"ok"},{id:"f",x:X-14,y:100,z:0,dy:48,text:cr>.9?"60cm 구겨짐":cr>.02?`${ro(cr*60)}cm`:"앞쪽",tone:"sun"},{id:"m",x:190,y:-190,z:90,dy:0,text:"세기와 시간",tone:"mute"}],W:[{p:sq(1-S.z2),tone:"mute",over:1},{p:sq(S.z2),tone:S.z2?"sun":"bad",over:1}],V:[[-330,50,60],[190,100,0],[-60,-190,170]]}; }},
      {n:"안전벨트",k:"직접 해보기",h:"꽉 당겼다가, 조금 풀어 줘요",legend:"사람을 덩어리 하나로 본 단순한 모형이에요. 다칠 위험을 나타내는 값은 아니에요.",
       b:`<p>차가 멈춰도 몸은 그대로 날아가요. 요즘 벨트는 부딪히는 순간 <b>헐거움을 당겨 없애고</b>, 너무 세지면 <b>조금 풀어 주며</b> 버텨요.</p>`,
       c:S=>{ const o=occ(50,S.b3,0); return ctl(picks("벨트","b3",["안 맴","그냥 벨트","당기고 풀기"],S.b3)+GAP+playBtn("belt","50km/h 충돌 (느리게)",16))+`<p>${S.b3===0?`앞쪽에 그대로 부딪혔어요. 중력의 <b>${ro(o.pk)}배</b>나 돼요.`:S.b3===1?`몸은 지켰지만 헐거운 만큼 늦게, <b>세게</b> 붙잡혔어요.`:`처음부터 고르게 붙잡아서 중력의 <b>${ro(o.pk)}배</b>로 줄었어요.`}</p>`; },
       r:`띠는 가슴뼈와 골반뼈를 지나야 해요. 배 위로 올라오거나 꼬이지 않게, 두꺼운 외투는 벗고 매요. 뒷자리도 꼭 매요.`,
       scene:S=>{ const o=occ(50,S.b3,0), q=o.out[Math.floor(S.t3)], go=q[0]*112, b=part("bar","g",240,-60,{w:52,d:52,h:4+Math.min(150,q[1])*1.05,m:q[1]>60?"bad":"sun"}), pk=o.hit&&q[0]>.5; return {B:[seat(-70,40,{go,head:go*1.12,nod:go*.6,belt:S.b3?1:0,tau:q[1]>4&&S.b3?1:0}),b],L:[{id:"a",x:-120+go,y:40,z:215,dy:-22,text:pk?"앞에 부딪혔어요!":S.t3<8?"부딪히는 순간":q[1]>1?"벨트가 붙잡아요":"몸이 앞으로 가요",tone:pk?"bad":q[1]>1?"ok":"mute"},above(b,`${ro(q[1])}배`,{tone:q[1]>60?"bad":"sun"}),under(b,"중력과 견준 세기")],V:[[-235,95,0],[240,-60,175],[-70,40,235]]}; }},
      {n:"에어백",k:"직접 해보기",h:"눈 깜박할 사이보다 먼저 펴져요",legend:"시간은 앞쪽 충돌의 대략 값이에요. 차와 충돌마다 달라요.",
       b:`<p>센서가 충돌을 알아채면 작은 화약 장치가 순식간에 기체를 만들어 주머니를 채워요. 머리가 닿을 때는 <b>벌써 바람이 빠지는 중</b>이라 푹신해요.</p>`,
       c:S=>ctl(range("부딪힌 뒤","t4",Math.round(S.t4),0,150,5,Math.round(S.t4)+"ms","0","150ms")+GAP+playBtn("bag","아주 느리게 보기",16))+`<p><b>${phase(S.t4)[0]}</b>${S.t4>=15&&S.t4<20?"":"."} ${S.t4<20?"1000분의 몇 초 만에 정해야 해요.":S.t4<50?"약 1000분의 30초 만에 다 부풀어요.":S.t4<62?"이제 머리가 다가와요.":"뒤쪽 구멍으로 기체가 새어 나가요."}</p>`,
       r:`벨트를 함께 매야 해요. 핸들에서 25cm 넘게 떨어져 앉고, 켜진 에어백 앞에 뒤보기 아기 시트를 놓으면 안 돼요.`,
       scene:S=>{ const t=S.t4, o=occ(50,2,1).out, go=o[Math.floor(Math.min(160,t))][0]*112, bag=t<20?0:t<50?Math.sin((t-20)/30*Math.PI/2):Math.max(.62,1-Math.max(0,t-62)/90*.38), p=phase(t), X=u=>-190+u*2.55, ln=(a,b,tone)=>({p:[[X(a),150,2],[X(b),150,2]],tone,over:1}); return {B:[seat(-20,20,{go,head:go*1.1,nod:go*.5,belt:1,tau:t>8&&t<100?1:0,bag}),{id:"mk",x:X(t)-7,y:143,z:0,w:14,d:14,h:26,tone:"sun"}],L:[{id:"p",x:40,y:20,z:225,dy:-20,text:p[0],tone:p[1]},{id:"t0",x:X(0),y:150,z:0,dy:26,text:"0",tone:"mute"},{id:"t1",x:X(50),y:150,z:0,dy:26,text:"50ms",tone:"mute"},{id:"t2",x:X(100),y:150,z:0,dy:26,text:"100ms",tone:"mute"},{id:"t3",x:X(150),y:150,z:0,dy:26,text:"150ms",tone:"mute"}],W:[ln(0,20,"solid"),ln(20,50,"bad"),ln(50,150,"acc")],V:[[-200,75,0],[X(150),150,0],[-20,20,235]]}; }},
      {n:"머리 받침",k:"직접 해보기",h:"뒤에서 받히면 머리가 뒤처져요",legend:"뒤에서 받혀 0.1초 동안 16km/h만큼 빨라진다고 보고 계산했어요.",
       b:`<p>의자가 몸을 앞으로 밀면 머리만 제자리에 남아 목이 꺾여요. <b>머리 받침</b>이 가까울수록 머리를 빨리 받아 줘요.</p>`,
       c:S=>ctl(range("뒤통수와의 틈","c5",S.c5,2,12,1,S.c5+"cm","가까이","멀리")+GAP+playBtn("rear","뒤에서 쿵 (느리게)",16))+`<p>머리는 <b>${ro(touch(S.c5)*1000)}ms</b> 뒤에 ${ro(AR*touch(S.c5)*3.6,1)}km/h로 받침에 닿아요. ${S.c5<=4?"목이 거의 꺾이지 않아요.":S.c5<=8?"그동안 목이 조금 꺾여요.":"그동안 목이 많이 꺾여요. 받침을 당겨 주세요."}</p>`,
       r:`받침 윗부분을 머리 꼭대기 높이에 맞추고, 뒤통수에 되도록 가깝게 둬요. 베개가 아니라 안전 장치예요.`,
       scene:S=>{ const t=Math.min(touch(S.c5),S.t5/1000), lag=50*AR*t*t, sc=1.7, hit=S.t5/1000>=touch(S.c5); return {B:[seat(20,20,{w:230,h:230,dash:0,go:0,head:-lag*sc,nod:lag*.9,gap:S.c5*sc-6.5,belt:1}),part("machine4Road","rd",20,20,{w:330,d:170,h:6,z:-6,lane:0})],L:[{id:"h",x:-10,y:20,z:222,dy:-58,text:hit?"받침이 받아 줬어요":S.t5?"머리가 뒤처져요":"부딪히는 순간",tone:hit?"ok":"bad"},{id:"g",x:-150,y:20,z:170,dy:0,text:`틈 ${S.c5}cm`,tone:"mute"},{id:"p",x:-170,y:20,z:50,dy:-28,text:"뒤에서 밀림",tone:"mute"}],W:[{p:[[-200,20,40],[-105,20,40]],tone:"bad",arrow:1,over:1}],V:[[-220,20,50],[190,60,0],[-10,20,290]]}; }},
      {n:"센서의 판단",k:"직접 해보기",h:"턱인지 충돌인지 어떻게 알까요?",legend:"판단 규칙과 흔들림은 설명을 위해 단순하게 만든 예시예요.",
       b:`<p>작은 센서가 느려지는 세기를 1초에 수천 번 재요. 컴퓨터는 짧은 시간 동안 <b>빠르기가 얼마나 변했는지</b> 모아서, 선을 넘으면 에어백을 펴요.</p>`,
       c:S=>{ const f=fire(S), bad=S.cs===3?f<0||f>30:f>=0; return ctl(picks("무슨 일이?","cs",CS.map(c=>c[0]),S.cs)+range("펴는 기준","lim",S.lim,4,34,2,S.lim+"km/h","예민하게","둔하게"))+`<p>${f<0?S.cs===3?"<b>큰 충돌인데 펴지 않았어요!</b> 기준이 너무 둔해요.":"펴지 않았어요. 벨트만으로 넉넉해요.":S.cs===3?f>30?`${f}ms에야 폈어요. <b>너무 늦어요.</b>`:`${f}ms 만에 알아챘어요.`:"<b>펼 일이 아닌데 폈어요.</b> 기준이 너무 예민해요."}</p>`; },
       scene:S=>{ const v=sumV(S.cs), f=fire(S), on=f>=0, sn=part("chip","sn",-270,0,{w:66,d:66,h:24,icon:"bell",m:"steel"}), cp=part("chip","cp",-130,0,{w:92,d:92,m:on?"bad":"sun",icon:on?"bolt":"eye"}), mo=part("monitor","mo",60,-90,{w:240,d:60,h:180}), Y=mo.y+33, pt=(t,u)=>[mo.x+240*(.08+.84*t/120),Y,180*(.27+.62*Math.min(1,u/36))], st=part("machine4Car","st",215,90,{k:"seat",w:190,d:70,h:132,belt:1,bag:on?1:0,go:on?16:0}); return {B:[sn,cp,mo,st],L:[under(sn,"센서"),under(cp,"판단하는 컴퓨터"),{id:"l",x:mo.x+240,y:Y,z:pt(0,S.lim)[2],dy:0,text:"펴는 기준",tone:"mute"},{id:"r",x:215,y:125,z:0,dy:62,text:on?"에어백이 펴짐":"그대로",tone:on?"bad":"ok"}],W:[{...link(sn,cp),flow:go2(.8,"sun",2)},{p:[[-75,0,2],[10,0,2],[10,90,2],[110,90,2]],tone:"road",flow:on?go2(1,"bad",2):null},{p:[pt(0,S.lim),pt(120,S.lim)],tone:"mute",over:1},{p:v.map((u,t)=>pt(t,u)),tone:on?"bad":"sun",over:1}],V:[[60,-90,190],[-300,0,0],[310,120,0]]}; }},
      {n:"함께",k:"직접 해보기",h:"하나라도 빠지면 틈이 생겨요",legend:"사람을 덩어리 하나로 본 단순한 모형이에요. 다칠 위험을 나타내는 값은 아니에요.",
       b:`<p>찌그러지는 앞쪽이 시간을 벌고, 벨트가 몸을 잡고, 에어백이 머리와 가슴을 받쳐요. 빠르기와 장치를 바꿔 보세요.</p>`,
       c:S=>{ const o=occ(S.v7,S.b7?2:0,S.g7); return ctl(range("빠르기","v7",S.v7,20,60,10,S.v7+"km/h","20","60")+picks("벨트","b7",["안 맴","맴"],S.b7)+picks("에어백","g7",["없음","있음"],S.g7)+GAP+playBtn("all","부딪히기 (느리게)",16))+`<p>${o.hit?`앞에 부딪혀 중력의 <b>${ro(o.pk)}배</b>예요. ${!S.b7&&S.g7?"벨트 없이는 에어백도 다 막지 못해요.":S.b7?"벨트가 풀리다가 끝까지 나갔어요.":""}`:`중력의 <b>${ro(o.pk)}배</b>로 고르게 멈췄어요.${S.b7&&S.g7?` 에어백이 힘을 나눠 받아서 띠는 ${ro(o.bk,1)}kN까지만 눌러요.`:S.b7?" 머리는 에어백 없이 앞으로 크게 숙여져요.":""}`}</p>`; },
       scene:S=>{ const o=occ(S.v7,S.b7?2:0,S.g7), t=S.t7, q=o.out[Math.floor(t)], go=q[0]*112, cr=Math.min(1,crush(S.v7,.012*S.v7,t)/.6), bag=S.g7?(t<20?0:t<50?Math.sin((t-20)/30*Math.PI/2):Math.max(.62,1-Math.max(0,t-62)/90*.38)):0, c=part("machine4Car","car",130,-200,{w:150,d:70,h:62,cr}), wl={id:"wl",x:206-cr*21,y:-250,z:0,w:22,d:104,h:76,tone:"ghost"}, b=part("bar","g",285,-50,{w:52,d:52,h:4+Math.min(150,o.pk)*1.05,m:o.pk>60?"bad":"green"});
         return {B:[c,wl,seat(20,80,{go,head:go*1.1,nod:go*.55,belt:S.b7,tau:S.b7&&q[1]>4?1:0,bag}),b],L:[{id:"a",x:-30+go,y:80,z:215,dy:-22,text:q[0]>.5?"앞에 부딪혔어요!":t<8?"부딪히는 순간":S.b7||S.g7?"붙잡아 줘요":"몸이 날아가요",tone:q[0]>.5?"bad":S.b7||S.g7?"ok":"bad"},above(b,`${ro(o.pk)}배`,{tone:o.pk>60?"bad":"ok"}),under(b,"가장 센 순간")],V:[[232,-250,76],[-145,135,0],[285,-50,170],[20,80,240]]}; }}
    ]};
})();
