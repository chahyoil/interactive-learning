"use strict";
/* ═════════ 5장: 하늘을 나는 기계 ═════════ */
{ // ───── 이 장에서 쓰는 부품 셋: 여객기, 헬리콥터, 몸통 자른 모습. 면을 빛 방향에 맞춰 칠해서 둥글게 보여요
  const D=Math.PI/180, TAU=2*Math.PI, RGB={white:[246,248,251],steel:[190,202,215],iron:[146,158,172],acc:[84,113,144],sun:[238,176,76],bad:[208,86,66],dark:[58,68,84],glass:[156,196,228],rubber:[70,77,88],green:[100,178,122],violet:[150,122,206],off:[176,183,192]};
  const mixC=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,t))), col=c=>RGB[c]||c;
  const shade=(c,n)=>{ const b=.8+.22*n[2]+.05*n[1]-.13*n[0]; return `rgb(${col(c).map(v=>Math.round(Math.max(0,Math.min(255,v*b)))).join()})`; };
  const mid=q=>[0,1,2].map(i=>q.reduce((s,v)=>s+v[i],0)/q.length), I=v=>v;
  const poly=(q,f,s,w)=>`<polygon points="${pts(q)}" style="fill:${f};stroke:${s};stroke-width:${w};stroke-linejoin:round"/>`;
  // 면 목록 {p:꼭짓점, c:색, r:안쪽 점}을 돌려 놓고(T) 뒤쪽부터 그려요
  const mesh=(F,T=I,line=3)=>{ const L=[]; for(const f of F){ const q=f.p.map(T), c=mid(q), r=T(f.r); let n=[0,0,0]; q.forEach((a,i)=>{ const b=q[(i+1)%q.length]; n[0]+=(a[1]-b[1])*(a[2]+b[2]); n[1]+=(a[2]-b[2])*(a[0]+b[0]); n[2]+=(a[0]-b[0])*(a[1]+b[1]); }); const m=Math.hypot(...n)||1; n=n.map(v=>v/m); if(n.reduce((s,v,i)=>s+v*(c[i]-r[i]),0)<0) n=n.map(v=>-v); if(n[0]+n[1]+n[2]<.004) continue; L.push({q:q.map(v=>P(...v)),f:shade(f.c,n),k:c[0]+c[1]+c[2]}); }
    L.sort((a,b)=>a.k-b.k); return (line?L.map(o=>poly(o.q,"none","var(--outline)",line)).join(""):"")+L.map(o=>poly(o.q,o.f,o.f,.7)).join(""); };
  // 둥근 통: 자리마다 [x, y, z, 가로 반지름, 세로 반지름]
  const loft=(st,n,c)=>{ const R=st.map(([x,y,z,a,b=a])=>Array.from({length:n},(_,j)=>{ const t=j/n*TAU; return [x,y+Math.cos(t)*a,z+Math.sin(t)*b]; })), F=[]; for(let i=0;i<st.length-1;i++) for(let j=0;j<n;j++){ const k=(j+1)%n; F.push({p:[R[i][j],R[i+1][j],R[i+1][k],R[i][k]],c:typeof c==="function"?c(i,(j+.5)/n):c,r:[(st[i][0]+st[i+1][0])/2,(st[i][1]+st[i+1][1])/2,(st[i][2]+st[i+1][2])/2]}); }
    const e=(i,k)=>F.push({p:R[i],c:typeof c==="function"?c(Math.min(i,st.length-2),.25):c,r:[st[k][0],st[k][1],st[k][2]]}); e(0,1); e(st.length-1,st.length-2); return F; };
  // 얇은 판: 윗면 꼭짓점과 두께 방향
  const slab=(q,t,c)=>{ const u=q.map(v=>v.map((a,i)=>a+t[i])), r=mid([...q,...u]), F=[{p:q,c,r},{p:u,c,r}]; q.forEach((a,i)=>{ const j=(i+1)%q.length; F.push({p:[a,q[j],u[j],u[i]],c,r}); }); return F; };
  // 두 점을 잇는 막대
  const tube=(A,B,rad,c,n=8)=>{ const v=B.map((b,i)=>b-A[i]), L=Math.hypot(...v)||1, e=v.map(a=>a/L), a=Math.abs(e[2])<.8?[0,0,1]:[1,0,0], cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]; let u=cr(e,a); const m=Math.hypot(...u); u=u.map(x=>x/m); const w=cr(e,u), R=[A,B].map(o=>Array.from({length:n},(_,j)=>{ const t=j/n*TAU; return o.map((x,i)=>x+(u[i]*Math.cos(t)+w[i]*Math.sin(t))*rad); })), r=mid([A,B]), F=[{p:R[0],c,r},{p:R[1],c,r}]; for(let j=0;j<n;j++){ const k=(j+1)%n; F.push({p:[R[0][j],R[1][j],R[1][k],R[0][k]],c,r}); } return F; };
  const wheelY=(x,y,z,r,t)=>[...tube([x,y-t/2,z],[x,y+t/2,z],r,"rubber",16),...tube([x,y+t/2,z],[x,y+t/2+.6,z],r*.5,"steel",10)];

  // 여객기(코가 +x). pit 고개 든 각도, yaw 옆으로 돌린 각도, bank 기울임, gear 0~1 바퀴 내림, fl 플랩 각도, slt 1이면 슬랫, spl 0~1 스포일러, rvs 0~1 역추진, swp 날개 젖힘, ws 날개 크기, heat 0~1 앞쪽이 달아오름
  ART.machine5Plane=(w,d,h,o)=>{
    const s=w/300, g=o.gear??0, zc=(o.fly?h/2/s:50), dg=v=>(v||0)*D, a=dg(o.pit), b=dg(o.yaw), r=dg(o.bank), ca=Math.cos(a), sa=Math.sin(a), cb=Math.cos(b), sb=Math.sin(b), cr=Math.cos(r), sr=Math.sin(r), z0=o.fly?0:-50;
    const T=([x,y,z])=>{ [y,z]=[y*cr-z*sr,y*sr+z*cr]; [x,z]=[-5+(x+5)*ca-(z-z0)*sa,z0+(x+5)*sa+(z-z0)*ca]; [x,y]=[x*cb-y*sb,x*sb+y*cb]; return [w/2+x*s,d/2+y*s,(z+zc)*s]; };
    const acc=o.m||"acc", W=o.ws||1, H=o.heat||0, sw=Math.tan(dg(o.swp??27)), hot=[214,74,48], B0="white", sk=(c,k)=>H?mixC(col(c),hot,H*k):c, M=(F,l)=>mesh(F,T,l??3);
    const span=124*Math.sqrt(W), le=y=>38-(y-14)*sw, ch=y=>(62-44*(y-14)/(span-14))*Math.sqrt(W), zw=y=>-9+(y-14)*.09;
    const wing=q=>{ const pt=(y,f,dz=0)=>[le(y)-ch(y)*f,q*y,zw(y)+dz], f=o.fl||0, A=[14,span].map(y=>y), F=slab([pt(A[0],0),pt(A[1],0),pt(A[1],f?.8:1),pt(A[0],f?.8:1)],[0,0,-4],sk("steel",.55)); let s1=M(F);
      if(f){ const k=f*D, fp=(y,e)=>{ const c=ch(y)*.3, X=le(y)-ch(y)*(.8+f/40*.1); return [X-c*e*Math.cos(k),q*y,zw(y)-2-c*e*Math.sin(k)]; }; const G=slab([fp(17,0),fp(span*.72,0),fp(span*.72,1),fp(17,1)],[0,0,-2.5],"sun"); s1=M(G,2.4)+s1; }
      if(o.slt){ const G=slab([[le(20)+7,q*20,zw(20)-4],[le(span*.93)+6,q*span*.93,zw(span)-4],[le(span*.93)+1,q*span*.93,zw(span)],[le(20)+1,q*20,zw(20)]],[0,0,-2.5],"sun"); s1+=M(G,2.4); }
      if(o.spl) for(const [y0,y1] of [[28,46],[50,68]]){ const k=o.spl*52*D, sp=(y,e)=>[pt(y,.55)[0]-13*e*Math.cos(k),q*y,zw(y)+1+13*e*Math.sin(k)]; s1+=M(slab([sp(y0,0),sp(y1,0),sp(y1,1),sp(y0,1)],[0,0,-1.5],"bad"),2.4); }
      return s1; };
    const eng=q=>{ const y=q*50, x=le(50)-2, z=-24, k=o.rvs||0; let F=M(loft([[x-4-k*9,y,z,8.5],[x+12-k*9,y,z,11]],14,acc)); if(k) F+=M(tube([x+12-k*9,y,z],[x+14,y,z],7,"dark",12),1.5); F+=M(loft([[x+14,y,z,11.5],[x+26,y,z,12.5],[x+36,y,z,11]],14,o.efail&&q===o.efail?"off":acc)); const c=[x+36.4,y,z]; F+=M([{p:Array.from({length:14},(_,j)=>[c[0],y+Math.cos(j/14*TAU)*9.4,z+Math.sin(j/14*TAU)*9.4]),c:"dark",r:[x,y,z]}],1); for(let j=0;j<6;j++){ const t=(o.a||0)*D+j/6*TAU; F+=M([{p:[[c[0]+.4,y,z],[c[0]+.4,y+Math.cos(t)*8.6,z+Math.sin(t)*8.6],[c[0]+.4,y+Math.cos(t+.42)*8.6,z+Math.sin(t+.42)*8.6]],c:"steel",r:[x,y,z]}],0); } return F; };
    const leg=(x,y,top,R)=>{ const z=-50+R; if(!g) return ""; const zz=top+(z-top)*g; return M(tube([x,y,top],[x,y,zz],2,"iron",6),2)+M([...wheelY(x-(R>7?7:0),y+3,zz,R,5),...(R>7?wheelY(x+8,y+3,zz,R,5):[])],2); };
    const stab=q=>M(slab([[-112,q*7,9],[-128,q*46,12],[-141,q*46,12],[-140,q*7,9]],[0,0,-3],sk("steel",.3)));
    const st=[[-152,0,9,1.5],[-138,0,8,6],[-112,0,5,11.5],[-82,0,1.5,15.5],[-52,0,0,17],[92,0,0,17],[116,0,-1.5,15],[134,0,-4,10.5],[146,0,-6,5],[151,0,-7,1.2]];
    const body=loft(st,20,(i,t)=>{ const u=(i-4)/4; const c=i<8&&t>.55&&t<.95?"acc":B0; return H?mixC(col(B0),hot,H*[.1,.12,.14,.16,.2,.42,.7,.9,1][i]):c==="acc"?mixC(RGB.acc,RGB.white,.25):c; });
    let q=leg(-6,-26,-14,9)+eng(-1)+wing(-1)+stab(-1)+leg(112,0,-10,6.5)+M(body,3.4);
    const win=(x0,x1,t0,t1,c,R=17.2)=>{ const f=(x,t)=>[x,Math.cos(t*D)*R,Math.sin(t*D)*R]; return poly([f(x0,t0),f(x1,t0),f(x1,t1),f(x0,t1)].map(v=>P(...T(v))),c,"none",0); };
    const seen=T([0,17,4]), ax=T([0,0,0]); if(seen[0]-ax[0]+seen[1]-ax[1]+seen[2]-ax[2]>0) for(let i=0;i<17;i++) q+=win(-70+i*10,-65+i*10,14,31,"#4c6785");
    const cw=[[122,13.4,1.2],[134,10.4,-4+1],[131,6.5,5.6],[121,9.5,10]].map(v=>v); q+=poly(cw.map(v=>P(...T(v))),"#35445f","none",0)+poly([[122,8.4,10.6],[132,5.4,5.9],[132,-5.4,5.9],[122,-8.4,10.6]].map(v=>P(...T(v))),"#2c3950","none",0);
    q+=M(slab([[-96,1.8,13],[-124,1.8,60],[-142,1.8,60],[-140,1.8,10]],[0,-3.6,0],sk(acc,.3)))+stab(1);
    return q+leg(-6,26,-14,9)+eng(1)+wing(1); };

  // 헬리콥터(코가 +x). a 날개 각도(커질수록 위에서 볼 때 시계 반대로 돌아요), tilt 원판을 앞으로 기울임, yaw 몸통이 돌아간 각도, pit 몸통 숙임, col 날개 비틀기, ta 꼬리 날개 각도, nb 날개 수, disk 1이면 도는 자리 표시
  // kind: 0 하나+꼬리, 1 앞뒤, 2 위아래, 3 양옆 / hub:1이면 날개 뿌리를 크게(col 한꺼번에, cyc 돌아가는 쪽만)
  const rotor=(T,c,R,a,n,th,tx,o={})=>{ const tl=tx*D, B=[], pt=(r,ps,dz=0)=>{ const X=Math.cos(ps)*r, Y=Math.sin(ps)*r; return T([c[0]+X*Math.cos(tl)+dz*Math.sin(tl),c[1]+Y,c[2]-X*Math.sin(tl)+dz*Math.cos(tl)]); };
    let s=o.disk?poly(Array.from({length:44},(_,i)=>P(...pt(R,i/44*TAU))),o.fill||"rgba(120,160,200,.18)","rgba(90,120,150,.55)",1.4):""; const bl=[]; for(let i=0;i<n;i++){ const ps=-(a*D)+i*TAU/n, C2=o.ch||9, t=th*D, e=(r,k)=>{ const u=C2*k*Math.cos(t), z=C2*k*Math.sin(t), X=Math.cos(ps)*r+Math.sin(ps)*u, Y=Math.sin(ps)*r-Math.cos(ps)*u; return [c[0]+X*Math.cos(tl)+z*Math.sin(tl),c[1]+Y,c[2]-X*Math.sin(tl)+z*Math.cos(tl)]; };
      bl.push({k:Math.cos(ps)+Math.sin(ps),s:mesh(slab([e(R*.12,.5),e(R,.5),e(R,-.5),e(R*.12,-.5)],[0,0,-2],o.c||"dark"),T,2.2)+mesh(slab([e(R*.93,.5),e(R,.5),e(R,-.5),e(R*.93,-.5)],[0,0,-2.1],"sun"),T,0)}); }
    bl.sort((u,v)=>u.k-v.k); return s+bl.filter(b=>b.k<0).map(b=>b.s).join("")+mesh(tube([c[0],c[1],c[2]-5],[c[0],c[1],c[2]+4],7,"iron",10),T,2)+bl.filter(b=>b.k>=0).map(b=>b.s).join(""); };
  ART.machine5Heli=(w,d,h,o)=>{ if(o.hub) return hubArt(w,d,h,o); const s=w/320, K=o.kind||0, b=(o.yaw||0)*D, a=(o.pit||0)*D, cb=Math.cos(b), sb=Math.sin(b), ca=Math.cos(a), sa=Math.sin(a), n=o.nb||2, A=o.a||0, m=o.m||"acc";
    const T=([x,y,z])=>{ [x,z]=[x*ca+(z-60)*sa,60-x*sa+(z-60)*ca]; return [w/2+(x*cb-y*sb)*s,d/2+(x*sb+y*cb)*s,z*s]; }, M=(F,l=3)=>mesh(F,T,l), parts=[], add=(at,str)=>{ const q=T(at); parts.push([q[0]+q[1]+q[2]*.4,str]); };
    const gl=(i,t)=>i>=(K===1?4:2)&&t>.02&&t<.48?"glass":m;
    let q=""; for(const y of [-24,24]) q+=M([...tube([-44,y,3],[56,y,3],2.4,"iron",6)],2.2)+M([...tube([-22,y,3],[-18,y*.6,26],2,"iron",6),...tube([26,y,3],[22,y*.6,24],2,"iron",6)],2);
    if(K===1){ add([0,0,40],M(loft([[-104,0,52,10,14],[-92,0,46,22,24],[-60,0,44,25,26],[40,0,44,25,26],[74,0,42,24,24],[96,0,37,16,16],[106,0,34,4,4]],16,gl))); add([-90,0,80],M(slab([[-76,8,64],[-84,6,96],[-104,6,96],[-108,8,56]],[0,-14,0],m))); add([72,0,70],M(tube([66,0,62],[66,0,78],8,m,10))); }
    else add([10,0,40],M(loft([[-60,0,52,6,8],[-42,0,48,18,20],[-15,0,45,25,26],[16,0,43,26,26],[40,0,39,22,22],[56,0,35,13,13],[63,0,33,3.5,3.5]],16,gl)));
    if(K===0||K===2){ add([-100,0,52],M(loft([[-154,0,60,3.4],[-52,0,52,8]],10,m))); add([-150,0,66],M(slab([[-138,1.5,56],[-152,1.5,88],[-164,1.5,88],[-160,1.5,46]],[0,-3,0],m))+M(slab([[-112,16,58],[-112,-16,58],[-124,-16,58],[-124,16,58]],[0,0,-2],m),2.4)); }
    if(K===0){ const R=o.tr===0?0:22; if(R){ let t=M(tube([-150,2,62],[-150,9,62],3,"iron",8),2); for(let i=0;i<2;i++){ const p=(o.ta??A*4)*D+i*Math.PI, e=(r,k)=>[-150+Math.cos(p)*r-Math.sin(p)*k,8,62+Math.sin(p)*r+Math.cos(p)*k]; t+=M(slab([e(3,2.6),e(R,2.6),e(R,-2.6),e(3,-2.6)],[0,1.5,0],o.tst==="bad"?"bad":"dark"),1.8); } add([-150,20,62],poly(Array.from({length:24},(_,i)=>P(...T([-150+Math.cos(i/24*TAU)*R,9,62+Math.sin(i/24*TAU)*R]))),"rgba(120,160,200,.2)","rgba(90,120,150,.5)",1)+t); } }
    if(K===3){ q+=""; add([0,-40,60],M(slab([[14,-14,66],[14,-84,70],[-10,-84,70],[-10,-14,66]],[0,0,-4],m))+M(tube([2,-84,56],[2,-84,86],7,"steel",10))); add([0,60,60],M(slab([[14,14,66],[14,84,70],[-10,84,70],[-10,14,66]],[0,0,-4],m))+M(tube([2,84,56],[2,84,86],7,"steel",10))); add([-90,0,50],M(loft([[-120,0,58,3],[-52,0,52,8]],10,m))+M(slab([[-104,26,60],[-104,-26,60],[-120,-26,60],[-120,26,60]],[0,0,-2],m),2.4)); }
    q+=parts.sort((u,v)=>u[0]-v[0]).map(v=>v[1]).join(""); const ro={disk:o.disk}, th=o.col??8, tx=o.tilt||0, mast=(x,z)=>M(tube([x,0,66],[x,0,z],3.4,"steel",8),2);
    if(K===0) return q+mast(0,88)+rotor(T,[0,0,90],o.R||132,A,n,th,tx,ro);
    if(K===1) return q+rotor(T,[-92,0,100],88,A,3,th,tx,ro)+rotor(T,[66,0,82],88,-A+60,3,-th,tx,ro);
    if(K===2) return q+mast(0,110)+rotor(T,[0,0,86],112,A,3,th,tx,ro)+rotor(T,[0,0,110],112,-A+60,3,-th,tx,ro);
    return q+rotor(T,[2,-84,88],66,A,3,th,tx,ro)+rotor(T,[2,84,88],66,-A+60,3,-th,tx,ro); };
  // 날개 뿌리: 비틀림 판(아래 멈춘 판, 위 도는 판), 밀대, 날개
  const hubArt=(w,d,h,o)=>{ const s=w/300, A=(o.a||0)*D, co=o.col||0, cy=o.cyc||0, T=([x,y,z])=>[w/2+x*s,d/2+y*s,z*s], zs=(r,f)=>66+co*1.2-cy*1.2*r/37*Math.cos(f-22.4*D), M=(F,l=2.6)=>mesh(F,T,l);
    const ring=(r,f,dz=0)=>[Math.cos(f)*r,Math.sin(f)*r,zs(r,f)+dz], plate=(r,dz,t,c)=>{ const U=Array.from({length:28},(_,i)=>ring(r,i/28*TAU,dz)); return M(slab(U,[0,0,-t],c)); }, parts=[];
    let q=M(tube([0,0,0],[0,0,10],46,"off",24)); const rods=[0,120,240].map(t=>{ const f=(t+45)*D, e=ring(37,f,-6); return [e[0]+e[1],M(tube([e[0],e[1],10],e,3.2,"sun",8),2)]; }).sort((a,b)=>a[0]-b[0]), mast=(a,b)=>M(tube([0,0,a],[0,0,b],8,"steel",12));
    q+=rods.filter(r=>r[0]<0).map(r=>r[1]).join("")+mast(10,zs(0,0)-6)+rods.filter(r=>r[0]>=0).map(r=>r[1]).join("")+plate(48,0,8,"iron")+plate(42,9,8,"acc")+mast(zs(0,0)+9,150);
    for(let i=0;i<2;i++){ const ps=-A+i*Math.PI, th=(co-cy*Math.sin(ps))*2*D, L=140, e=(r,k)=>{ const u=30*k*Math.cos(th), z=30*k*Math.sin(th); return [Math.cos(ps)*r+Math.sin(ps)*u,Math.sin(ps)*r-Math.cos(ps)*u,150+z]; };
      const horn=e(14,1.13), low=[horn[0],horn[1],ring(37,ps-67.6*D,9)[2]], hi=(co-cy*Math.sin(ps)), c=o.show?mixC(col("steel"),col(hi>co+.5?"sun":hi<co-.5?"acc":"steel"),Math.min(1,Math.abs(hi-co)/3.5)):"steel";
      const sec=[[.5,0],[.42,3.4],[.15,5.2],[-.2,3.6],[-.5,.4],[-.2,-2],[.2,-2.6],[.42,-2]], pf=(r,[k,z])=>{ const b=e(r,k); return [b[0],b[1],b[2]+z]; }, F=[], ref=e((52+L)/2,0); sec.forEach((v,j)=>{ const u=sec[(j+1)%8]; F.push({p:[pf(52,v),pf(L,v),pf(L,u),pf(52,u)],c,r:ref}); }); F.push({p:sec.map(v=>pf(L,v)),c:"sun",r:ref},{p:sec.map(v=>pf(52,v)),c,r:ref});
      parts.push([Math.cos(ps)+Math.sin(ps),M(tube([Math.cos(ps)*8,Math.sin(ps)*8,150],[Math.cos(ps)*54,Math.sin(ps)*54,150],7,"iron",10))+M(tube(low,[horn[0],horn[1],horn[2]],2.6,"bad",8),2)+M(tube(horn,e(26,.1),3.4,"iron",6),2)+M(F)]); }
    parts.sort((a,b)=>a[0]-b[0]); return q+parts[0][1]+M(tube([0,0,140],[0,0,160],15,"dark",14))+parts[1][1]; };

  // 비행기 몸통 한 토막(자른 면이 앞). sq 0 둥긂~1 네모, puff 0~1 부푼 정도, wall 벽 두께, ppl 사람 수, air 안쪽 색, crack 0~1
  ART.machine5Tube=(w,d,h,o)=>{ const R=Math.min(d,h)/2-4, cy=d/2, cz=h/2, n=48, sq=o.sq||0, pf=o.puff||0, t=o.wall||6, X0=0, X1=w, f=(k,r)=>{ const a=k/n*TAU, c=Math.cos(a), s=Math.sin(a), q=.9/Math.pow(Math.pow(Math.abs(c),14)+Math.pow(Math.abs(s),14),1/14), m=(1-sq)*(1+pf*.03)+sq*(q+(1.05-q)*pf*.55); return [cy+c*(R*m-r),cz+s*(R*m-r)]; };
    const ring=(x,r)=>Array.from({length:n},(_,k)=>[x,...f(k,r)]), F=[], a=ring(X0,0), b=ring(X1,0), ref=[w/2,cy,cz]; for(let k=0;k<n;k++){ const j=(k+1)%n; F.push({p:[a[k],b[k],b[j],a[j]],c:o.st==="bad"?mixC(RGB.white,RGB.bad,.35):"white",r:[w/2,cy,cz]}); }
    let q=mesh(F,I,3.4); const nw=o.win??Math.floor(w/46), zw=cz+R*.18, yw=z=>{ const k=Math.asin(Math.max(-1,Math.min(1,(z-cz)/R)))/TAU*n; return f(k,0)[0]; }; for(let i=0;i<nw;i++){ const x=w*(i+.5)/nw, g=ringP(0,0,1,16).map(([u,v])=>[x+Math.sign(u)*Math.pow(Math.abs(u),o.wsq?.2:.7)*10,zw+Math.sign(v)*Math.pow(Math.abs(v),o.wsq?.2:.7)*13]).map(([X,z])=>[X,yw(z)+.5,z]); q+=poly(g.map(v=>P(...v)),"#58748f","var(--outline)",1.6); }
    if(o.crack) for(let i=0;i<nw;i++){ const x=w*(i+.5)/nw, L=o.crack*20; for(const [u,v] of [[1,1],[-1,-1]]) if((i+(u>0?0:1))%2===0||o.crack>.6){ const p=[0,.35,.7,1].map((e,j)=>{ const z=zw+v*(12+e*L*.8); return P(x+u*(9+e*L)+(j%2?2:-2),yw(z)+.8,z); }); q+=`<polyline points="${pts(p)}" style="fill:none;stroke:var(--bad-d);stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round"/>`; } }
    q+=poly(ring(X1,0).map(v=>P(...v)),"#aab8c7","var(--outline)",2); const inn=ring(X1,t); q+=poly(inn.map(v=>P(...v)),o.air||"#dcecf8","var(--outline)",1.6);
    if(o.plain) return q; const zf=cz-R*.3, half=(()=>{ let m=0; for(const v of inn) if(Math.abs(v[2]-zf)<R*.12) m=Math.max(m,v[1]-cy); return m-1; })(); q+=pg([[X1,cy-half,zf],[X1,cy+half,zf],[X1,cy+half,zf-6],[X1,cy-half,zf-6]],"#76838f",NOL);
    const np=o.ppl??4; for(let i=0;i<np;i++){ const y=cy-half*.74+i*(half*1.48)/Math.max(1,np-1); q+=pg([[X1,y-R*.14,zf],[X1,y+R*.14,zf],[X1,y+R*.14,zf+R*.52],[X1,y-R*.14,zf+R*.52]],"#8e9fb3",NOL); q+=man(X1,y,zf,R*.62,o.pst||["acc","sun","green","violet"][i%4]); }
    for(let i=0;i<3;i++) q+=pg([[X1,cy-R*.36+i*R*.26,cz-R*.72],[X1,cy-R*.14+i*R*.26,cz-R*.72],[X1,cy-R*.14+i*R*.26,cz-R*.46],[X1,cy-R*.36+i*R*.26,cz-R*.46]],["#d6b27b","#8e72c9","#c97e53"][i]); return q; };
  Object.assign(SIZE,{machine5Plane:[300,260,130],machine5Heli:[320,300,120],machine5Tube:[150,190,190]});
}

{ // ───── 날개가 뜨는 이유: 날개 끝 소용돌이
  const AREA=15240, half=ar=>Math.sqrt(ar*AREA)/2, eff=S=>S.asp*(S.wl?1.15:1), cdi=S=>.25/(Math.PI*.9*eff(S)), cost=S=>cdi(S)/.5*100;   // 양력 계수 0.5일 때, 무게에 견준 저항(%)
  const TS=[["사각 연",3],["여객기",9],["글라이더",20]];
  more(KEEP["wing"],{init:{asp:6,wl:0,sp:0},acts:{swirl:(S,dt)=>{ S.sp+=dt; }},goals:[["날개 끝 소용돌이와 긴 날개",0]],steps:[
    {n:"날개 끝",k:"직접 해보기",h:"날개 끝에서는 공기가 새어 돌아요",legend:"날개 넓이와 뜨는 힘은 그대로 두고 계산했어요. 다른 저항은 뺐어요.",
     b:`<p>아래의 눌린 공기가 날개 끝을 돌아 위로 새요. 그래서 <b>소용돌이</b>가 생기고 뒤로 끌려요.</p>`,
     c:S=>ctl(range("날개의 길쭉한 정도","asp",S.asp,4,20,1,`폭의 ${S.asp}배`,"짧고 넓게","길고 좁게")+picks("날개 끝","wl",["그냥 두기","위로 접기"],S.wl)+playBtn("swirl","바람 불기",16))+`<p>${S.asp<8?"짧으면 소용돌이가 커요.":S.asp<14?"여객기 날개가 이쯤이에요.":"길면 새는 몫이 작지만 튼튼하게 만들기 어려워요."} ${S.wl?"끝을 접으면 더 줄어요.":""}</p>`,
     r:`위로 접힌 날개 끝을 윙렛이라고 해요.`,
     hud:S=>[["소용돌이가 끄는 힘",`무게의 ${cost(S).toFixed(1)}%`,1],["날개 길이",`폭의 ${S.asp}배`,0]],
     scene:S=>{ const z=120, b=half(S.asp), c=AREA/(2*b), x0=-c*.3, amp=9+260/eff(S)*.62, B=[prism("wingP",[[x0,-b],[x0+c*.72,-b],[x0+c,0],[x0+c*.72,b],[x0,b],[x0-c*.16,0]],{axis:"z",z:z-8,t:7,tone:"acc"}),
         prism("body",[[-140,z+10],[-118,z+24],[-70,z+30],[-48,z+48],[-6,z+48],[20,z+32],[150,z+24],[150,z+12],[60,z],[-110,z]],{y:-16,t:32}),prism("win",[[-64,z+32],[-46,z+45],[-10,z+45],[-10,z+32]],{y:17,t:2,tone:"dark thin"}),
         prism("fin",[[112,z+25],[140,z+66],[156,z+66],[150,z+25]],{y:-4,t:8,tone:"acc"}),prism("tail",[[118,17],[128,62],[146,62],[148,17]],{axis:"z",z:z+14,t:6,tone:"acc"})], W=[], X1=x0+c*.72;
       if(S.wl) for(const s of [-1,1]) B.push(prism("wl"+s,[[x0+c*.1,z-3],[x0+c*.72,z-3],[x0+c*.82,z+22],[x0+c*.45,z+22]],{y:s>0?b:b*-1-4,t:4,tone:"sun"}));
       const at=(s,u)=>{ const r=amp*Math.min(1,u/90), f=u/17; return [X1+u,s*(b-amp*.35)+s*r*Math.cos(f),z+r*Math.sin(f)]; };
       for(const s of [-1,1]){ W.push({over:1,tone:S.asp<8?"bad":"sun",p:seq(60,i=>at(s,i*3.7))}); for(let i=0;i<5;i++){ const u=(i*44+S.sp*90)%218, q=at(s,u); B.push({id:`bd${s}${i}`,x:q[0]-5,y:q[1]-5,z:q[2]-5,w:10,d:10,h:10,...WHEEL,p:circleP(12),tone:"sun thin"}); } }
       return {B,W,L:[{id:"st",x:X1+150,y:b,z,dy:amp+30,text:"뒤로 남는 소용돌이",tone:S.asp<8?"bad":"sun"}],V:[[-150,0,z],[X1+225,-b-20,z],[X1+225,b+20,z],[0,0,z+80],[-60,280,40],[-60,-280,z]]}; }}
  ]});
}

{ // ───── 제트엔진: 시동 걸기, 날 때 알뜰함
  const J=KEEP["jet"], ENG=J.steps[0].scene, BYP=J.steps[5].scene, T1=16, cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  // 시동: 바깥 힘으로 25%까지(5초), 불이 붙으면 60%까지 스스로
  const rpm=t=>t<5?25*(1-(1-t/5)**2):25+35*(1-Math.cos(Math.min(1,(t-5)/9)*Math.PI))/2, lit=t=>t>=5, free=t=>rpm(t)>=50;
  const V0=928, KIND=[["제트만",0],["큰 팬",10],["프로펠러",60]], out=(k,v)=>Math.sqrt(v*v+V0*V0/(1+KIND[k][1])), good=(k,v)=>v?2*v/(v+out(k,v)):0;   // 공기 1kg마다 같은 에너지를 줄 때
  const prop=(()=>{ const p=[]; for(let i=0;i<4;i++) for(const [f,r] of [[-.42,.09],[-.13,.3],[-.1,.5],[.1,.5],[.05,.3],[.42,.09]]){ const t=(i+f*.5)*Math.PI/2; p.push([Math.cos(t)*r,Math.sin(t)*r]); } return p; })();
  const board=(id,x,y,w,h,vals,tone)=>({B:{id,x:x-w/2,y:y-7,z:0,w,d:14,h,tone:"dark"},W:[{over:1,tone:"mute",p:[[x-w/2+10,y+8,h-10],[x-w/2+10,y+8,10],[x+w/2-10,y+8,10]]},...(vals.length>1?[{over:1,tone,p:vals.map(([u,v])=>[x-w/2+10+u*(w-20),y+8,10+Math.max(0,Math.min(1,v))*(h-24)])}]:[])]});
  more(J,{init:{su:0,kd:1,fv:850},acts:{start:(S,dt)=>{ if(S.su>=T1) S.su=0; S.su=Math.min(T1,S.su+dt*1.7); S.a+=dt*rpm(S.su)*.09; return S.su<T1; }},goals:[["멈춘 엔진에 시동 걸기",0],["나는 빠르기에 맞는 엔진 고르기",1]],steps:[
    {n:"시동 걸기",k:"직접 해보기",h:"처음 한 바퀴는 남이 돌려 줘요",legend:"시간과 회전수는 대략의 예시예요. 엔진마다 달라요.",
     b:`<p>멈춘 엔진은 공기를 누르지 못해 불을 붙일 수 없어요. 꼬리의 작은 엔진이나 공항의 장비가 <b>먼저 돌려 줘요.</b></p>`,
     c:S=>{ const t=S.su; return ctl(range("지난 시간","su",Math.round(t*2)/2,0,T1,.5,num(t)+"초","처음","16초")+GAP+playBtn("start","시동 걸기",16))+`<p>${t===0?"조용히 멈춰 있어요. 단추를 눌러 시동을 걸어 보세요.":!lit(t)?"바깥에서 온 힘이 축을 돌려요. 아직 연료는 넣지 않아요.":!free(t)?"공기가 충분히 들어와서 연료를 넣고 <b>불꽃을 튀겼어요.</b> 터빈이 함께 돌리기 시작해요.":t<14?"터빈의 힘이 충분해서 도와주던 장치를 <b>떼었어요.</b>":"이제 연료만 넣어 주면 스스로 계속 돌아요."}</p>`; },
     r:`너무 천천히 도는데 연료를 넣으면 식혀 줄 공기가 모자라 터빈이 상할 수 있어요. 그래서 순서를 지켜요.`,
     hud:S=>[["축의 빠르기",num(rpm(S.su))+"%",1],["불",lit(S.su)?"붙었어요":"꺼짐",lit(S.su)?1:0],["도와주는 힘",S.su===0?"대기":free(S.su)?"뗐어요":"돌리는 중",0]],
     scene:S=>{ const t=S.su, e=ENG({...S,step:0}), on=lit(t), W=[], L=[], z=e.zc; e.B.forEach(b=>{ if(b.id==="burn") b.tone=on?"bad":""; else if(/^tb/.test(b.id)) b.tone=on?"sun":""; else if(/^(fan|cp)/.test(b.id)) b.tone=rpm(t)>2?"acc":""; });
       if(!free(t)){ if(t>0) W.push({tone:"acc thick",arrow:1,over:1,p:[[-126,90,z+90],[-126,24,z+52]]}); L.push({id:"ap",x:-126,y:90,z:z+90,dy:-22,text:"바깥에서 돌려 주는 힘"}); } if(on){ W.push({tone:"sun",arrow:1,over:1,p:[[9,0,z+130],[9,0,z+48]]}); L.push({id:"fu",x:9,y:0,z:z+130,dy:-18,text:"연료와 불꽃",tone:"sun"}); const k=(rpm(t)-25)/35; for(const y of [-14,14]) W.push({tone:"bad",arrow:1,over:1,p:[[225,y,z],[245+k*90,y,z]]}); }
       const m=board("mn",70,190,180,112,seq(49,i=>i/48*T1).filter(v=>v<=t).map(v=>[v/T1,rpm(v)/66]),"sun"); return {B:[...e.B,m.B],W:[...W,...m.W],L:[...L,{id:"ml",x:70,y:190,z:0,dy:58,text:`축의 빠르기 ${num(rpm(t))}%`,tone:"mute"}],V:[...e.V,[-126,90,z+110],[9,0,z+160],[345,0,z],[150,230,0]]}; }},
    {n:"어울리는 엔진",k:"직접 해보기",h:"뿜는 빠르기가 나는 빠르기와 비슷해야 알뜰해요",legend:"안쪽 엔진의 에너지를 손실 없이 나눠 준다고 본 간단한 계산이에요.",
     b:`<p>뒤로 뿜은 바람이 나는 빠르기보다 훨씬 빠르면, 남은 빠르기는 <b>허공에 버려져요.</b></p>`,
     c:S=>{ const v=S.fv/3.6, g=good(S.kd,v); return ctl(picks("바람을 만드는 방법","kd",KIND.map(k=>k[0]),S.kd)+range("나는 빠르기","fv",S.fv,100,1000,50,`시속 ${S.fv}km`,"느리게","빠르게")+GAP+playBtn("spin","돌리기",16))+`<p>에너지의 <b>${num(g*100)}%</b>가 앞으로 가는 데 쓰여요. ${S.kd===2?(S.fv>700?"하지만 이렇게 빠르면 날개 끝이 소리 속도에 닿아 실제로는 힘을 크게 잃어요.":"느린 비행기나 짧은 길에 잘 어울려요."):S.kd===1?(S.fv<400?"느릴 때는 프로펠러가 더 알뜰해요.":"빠른 여객기에는 큰 팬이 알맞아요."):"아주 빨리 나는 비행기가 아니면 버리는 몫이 커요."}</p>`; },
     hud:S=>{ const v=S.fv/3.6; return [["나는 빠르기",`초속 ${num(v)}m`,0],["뿜는 빠르기",`초속 ${num(out(S.kd,v))}m`,0],["앞으로 가는 데 쓴 몫",num(good(S.kd,v)*100)+"%",1]]; },
     scene:S=>{ const v=S.fv/3.6, o=out(S.kd,v), e=BYP({...S,step:5,bp:S.kd===1?10:0}), up=S.kd===2?62:0, B=e.B.map(b=>({...b,z:b.z+up})), z=e.zc+up; if(up){ const i=B.findIndex(b=>b.id==="fan"), R=128; B[i]={id:"fan",x:-262,y:-R,z:z-R,w:9,d:2*R,h:2*R,axis:"x",p:prop,rot:S.a*.9%(2*Math.PI),tone:"dark"}; B.push({id:"hub",x:-280,y:-17,z:z-17,w:44,d:34,h:34,axis:"x",p:circleP(),tone:"sun"}); }
       const y=S.kd===1?104:S.kd===2?92:0, len=q=>q*.17, W=[{tone:"acc thick",arrow:1,over:1,p:[[-300-len(v),0,z],[-300,0,z]]},...(S.kd?[-y,y]:[-9,9]).map(q=>({tone:(o>v*1.8?"bad":"sun")+" thick",arrow:1,over:q>0,p:[[S.kd?70:225,q,z],[(S.kd?70:225)+len(o)*1.0,q,z]]}))];
       return {B,W,L:[{id:"vi",x:-300-len(v),y:0,z,dy:-26,text:`맞바람 ${num(v)}m/s`},{id:"vo",x:(S.kd?70:225)+len(o),y:S.kd?y:9,z,dy:34,text:`뿜는 바람 ${num(o)}m/s`,tone:o>v*1.8?"bad":"sun"}],V:[[-355,0,z],[-262,0,z+130],[-262,130,z],[390,0,z]]}; }}
  ]});
}

const GEARUP=(()=>{
  const D=Math.PI/180, G=9.8, R0=1.225, AREA=125, kmh=v=>num(v*3.6), cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  // 가장 크게 띄울 수 있는 계수(플랩 각도에 따라), 떠오르는 빠르기(가장 느린 빠르기의 1.2배)
  const CLM=f=>1.5+1.3*Math.pow(f/40,.7), vs=(m,f,A=AREA,r=R0)=>Math.sqrt(2*m*1e3*G/(r*A*CLM(f))), vlof=(m,A,r)=>1.2*vs(m,15,A,r);
  const pull=(v,m,r,n)=>{ const q=.5*r*v*v*AREA; return (n*105e3*Math.pow(r/R0,.8)*(1-.0022*v)-q*(n<2?.09:.07)-.02*Math.max(0,m*1e3*G-q*.5))/m/1e3; };
  const run=memo((m,r,n,v0,s0)=>{ const V=vlof(m,AREA,r), tr=[]; let v=v0,s=s0,t=0,k=0; while(v<V&&s<9000){ if(k++%10===0) tr.push([t,s,v]); v+=pull(v,m,r,n)*.02; s+=v*.02; t+=.02; } tr.push([t,s,v]); return {V,s,t,tr}; });
  const at=(tr,t)=>{ let i=tr.findIndex(p=>p[0]>t); if(i<0) return tr.at(-1); if(!i) return tr[0]; const a=tr[i-1],b=tr[i],f=(t-a[0])/(b[0]-a[0]); return [t,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]; };
  const PLACE=[["바닷가 15℃",1.225],["한여름 35℃",1.146],["높은 산 2,400m",.92]];
  // V1: 75톤, 고장 난 속도 k(km/h)에서 멈추기와 한 엔진으로 계속 가기
  const upTo=memo(k=>{ let v=0,s=0; while(v<k/3.6){ v+=pull(v,75,R0,2)*.02; s+=v*.02; } return s; }), stopD=k=>upTo(k)+k/3.6*2+(k/3.6)**2/6, goD=k=>run(75,R0,1,k/3.6,upTo(k)).s, LEN=2500, vEnd=vlof(75,AREA,R0)*3.6;
  // 착륙 충격: 한쪽 다리에 30톤, 눌리면 단단해지는 기체와 좁은 구멍을 지나는 기름
  const drop=memo((v0,ab)=>{ const M=30e3, W=M*G, L=.6, tr=[]; let x=0,v=v0,t=0,top=0,xm=0,up=0,off=0; for(let k=0;t<2.4;k++){ let F=0; if(x>0){ if(ab){ const u=Math.min(x,L*.98); F=80e3*Math.pow(L/(L-u),1.1)+(v>0?25e3*v*v+30e3*v:90e3*v); } else F=W/.07*x+20e3*v; } F=Math.max(0,F); if(k%10===0) tr.push([t,x,F/W]); v+=(W*Math.min(1,t/2.5)-F)/M*.001; x+=v*.001; top=Math.max(top,F/W); xm=Math.max(xm,x); up=Math.min(up,x); t+=.001; } return {tr,top,xm,up:-up}; });
  // 멈추기: 58톤, 초속 68m에서
  const halt=memo((sp,rv,bk,wet)=>{ const M=58e3, tr=[]; let v=68,s=0,t=0,k=0; while(v>.5&&s<4000){ if(k++%10===0) tr.push([t,s,v]); const q=.5*R0*v*v*AREA; v-=(q*(sp?.13:.07)+(rv&&v>30?70e3:0)+(bk?(wet?.12:.32):.02)*Math.max(0,M*G-q*(sp?.1:.9)))/M*.02; s+=v*.02; t+=.02; } tr.push([t,s,v]); return {tr,s,long:s>=4000}; });
  const plane=(id,x,y,k,o={})=>part("machine5Plane",id,x,y,{w:Math.round(300*k),d:Math.round(260*k),h:Math.round(130*k),...o});
  const box=(id,x,y,z,w,d,h,o={})=>({id,x,y,z,w,d,h,...o}), pill=(id,x,y,z,dy,text,tone)=>({id,x,y,z,dy,text,tone});
  const strip=(y,d,x0,x1,o={})=>box(o.id||"rw",x0,y-d/2,-8,x1-x0,d,8,{tone:"dark thin"}), dash=(y,x0,x1,off,n=7,z=0)=>seq(n,i=>{ const w=(x1-x0)/n, x=x0+(((i*w-off)%(x1-x0))+(x1-x0))%(x1-x0); return box("ds"+i,x,y-3,z,Math.max(4,Math.min(w*.5,x1-x)),6,1,{tone:"thin"}); });
  const arrow=(p,tone)=>({over:1,arrow:1,tone:tone+" thick",p});
  const flag=(id,x,y,tone)=>[box(id,x-2,y-2,0,4,4,46,{tone:"dark thin"}),box(id+"f",x+2,y-1,28,26,3,18,{tone:tone+" thin"})];
  // 날개 자른 모습: 앞이 왼쪽
  const foil=(x0,x1,t,cam=.05)=>{ const c=x1-x0, U=[], L=[]; for(let i=0;i<=18;i++){ const u=(1-Math.cos(i/18*Math.PI))/2, h=5*t*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1036*u**4)*c, m=cam*4*u*(1-u)*c; U.push([x0+u*c,m+h]); L.unshift([x0+u*c,m-h]); } return [...U,...L.slice(0,-1)]; };
  const spin=(pt,a,[cx,cz],dx=0,dz=0)=>pt.map(([x,z])=>[cx+(x-cx)*Math.cos(a)+(z-cz)*Math.sin(a)+dx,cz-(x-cx)*Math.sin(a)+(z-cz)*Math.cos(a)+dz]);
  const drag=f=>{ const c=2*60e3*G/(R0*AREA*(1.3*vs(60,f))**2); return .022+.06*Math.pow(f/40,1.5)+c*c/(Math.PI*.8*9.5); };
  const legD=u=>{ const q=.5*R0*83*83*AREA; return q*(.054+.02*(1-u/100)); };
  const board=(id,x,y,w,h,vals,tone)=>({B:{id,x:x-w/2,y:y-7,z:0,w,d:14,h,tone:"dark"},W:[{over:1,tone:"mute",p:[[x-w/2+10,y+8,h-10],[x-w/2+10,y+8,10],[x+w/2-10,y+8,10]]},...(vals.length>1?[{over:1,tone,p:vals.map(([u,v])=>[x-w/2+10+u*(w-20),y+8,10+Math.max(0,Math.min(1,v))*(h-24)])}]:[])]});
  return {id:"takeoff",title:"뜨고 내리는 순간",sub:"무거운 비행기가 땅을 떠나고, 다시 부드럽게 내려앉기까지예요.",legend:"70톤 안팎인 두 엔진 여객기를 본뜬 어림 계산이에요.",key:"이륙 착륙 플랩 슬랫 활주로 V1 결심 속도 랜딩기어 올레오 스포일러 역추진 옆바람 크랩",
    init:()=>({step:0,m:70,ws:125,v:0,dist:0,hh:0,a:0,f:15,m3:70,pl:0,t3:0,k:240,gu:0,dir:1,sk:2,ab:1,t6:0,sp:1,rv:0,bk:1,wet:0,t7:0,cw:30,t8:0}),
    enter:S=>{ S.v=S.dist=S.hh=S.t3=S.t6=S.t7=S.t8=0; S.gu=0; S.dir=1; },
    changed:(S,k)=>{ if(k==="m"||k==="ws") S.v=S.dist=S.hh=0; if(k==="m3"||k==="pl") S.t3=0; if(k==="sk"||k==="ab") S.t6=0; if(k==="wet") S.t7=0; if(k==="cw") S.t8=0; },
    acts:{
      go:(S,dt)=>{ const V=vlof(S.m,S.ws,R0); if(S.hh>=95) S.v=S.dist=S.hh=0; S.v+=dt*12; S.dist+=S.v*dt*5; S.a+=dt*700; if(S.v>V) S.hh=Math.min(95,S.hh+dt*(20+(S.v-V)*8)); return S.hh<95; },
      roll:(S,dt)=>{ const T=run(S.m3,PLACE[S.pl][1],2,0,0).t; if(S.t3>=T+5) S.t3=0; S.t3+=dt*8; S.a+=dt*700; if(S.t3>=T+5){ S.t3=T+5; return false; } },
      fold:(S,dt)=>{ if(S.gu>=100) S.dir=-1; if(S.gu<=0) S.dir=1; S.gu=cl(S.gu+S.dir*dt*42,0,100); return S.gu>0&&S.gu<100; },
      land:(S,dt)=>{ if(S.t6>=2.3) S.t6=-.45; if(S.t6===0) S.t6=-.45; S.t6=Math.min(2.3,S.t6+dt*.5); return S.t6<2.3; },
      tsp:S=>{ S.sp=S.sp?0:1; S.t7=0; }, trv:S=>{ S.rv=S.rv?0:1; S.t7=0; }, tbk:S=>{ S.bk=S.bk?0:1; S.t7=0; },
      halt:(S,dt)=>{ const T=halt(S.sp,S.rv,S.bk,S.wet).tr.at(-1)[0]; if(S.t7>=T) S.t7=0; S.t7=Math.min(T,S.t7+dt*Math.max(6,T/9)); S.a+=dt*500; return S.t7<T; },
      touch:(S,dt)=>{ if(S.t8>=1) S.t8=0; S.t8=Math.min(1,S.t8+dt*.24); S.a+=dt*500; S.dist+=dt*170*(S.t8<.7?1:.6); return S.t8<1; }},
    goals:[["떠오르는 데 필요한 속도",0],["플랩과 슬랫으로 천천히 날기",1],["활주 거리 계산",2],["되돌릴 수 없는 속도",3],["바퀴 접기와 충격 흡수",4],["땅에서 멈추는 세 가지",6],["옆바람 속 착륙",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["지금 속도",`시속 ${kmh(S.v)}km`,1],["떠오르는 속도",`시속 ${kmh(vlof(S.m,S.ws,R0))}km`,0]];
      if(s===1) return [["버티는 가장 느린 속도",`시속 ${kmh(vs(60,S.f))}km`,1],["띄우는 힘(계수)",CLM(S.f).toFixed(1),0]];
      if(s===2){ const r=run(S.m3,PLACE[S.pl][1],2,0,0); return [["달릴 거리",num(Math.round(r.s/10)*10)+"m",1],["떠오르는 속도",`시속 ${kmh(r.V)}km`,0]]; }
      if(s===3) return [["멈추면",num(Math.round(stopD(S.k)/10)*10)+"m",stopD(S.k)<=LEN?0:1],["계속 가면",num(Math.round(goD(S.k)/10)*10)+"m",goD(S.k)<=LEN?0:1],["활주로",num(LEN)+"m",0]];
      if(s===4) return [["접힌 정도",num(S.gu)+"%",0],["공기 저항",`${num(legD(S.gu)/G/1000*10)/10}톤 무게만큼`,1]];
      if(s===5){ const r=drop(S.sk,S.ab); return [["가장 크게 받는 힘",`무게의 ${r.top.toFixed(1)}배`,1],["눌린 길이",num(r.xm*100)+"cm",0]]; }
      if(s===6){ const r=halt(S.sp,S.rv,S.bk,S.wet), n=at(r.tr,S.t7); return [["지금 속도",`시속 ${kmh(n[2])}km`,0],["멈추는 거리",r.long?"4km 넘게":num(Math.round(r.s/10)*10)+"m",1]]; }
      const c=Math.asin(Math.abs(S.cw)/240)/D; return [["코를 돌린 각도",c.toFixed(0)+"°",1],["땅에서의 속도",`시속 ${num(Math.sqrt(240*240-S.cw*S.cw))}km`,0]]; },
    steps:[
      {n:"뜨는 속도",k:"직접 해보기",h:"무거울수록 더 빨리 달려야 떠요",
       b:`<p>달리는 자전거에서 손바닥을 비스듬히 내밀면 손이 떠올라요. 날개도 <b>충분히 빨라야</b> 무게를 들 수 있어요.</p>`,
       c:S=>ctl(range("비행기 무게","m",S.m,45,79,1,S.m+"톤","가볍게","가득 싣고")+range("날개 넓이","ws",S.ws,100,160,5,S.ws+"㎡","좁게","넓게")+GAP+playBtn("go","달려 보기",16))+`<p>${S.hh>0?"날개가 드는 힘이 무게를 넘어서 <b>땅을 떠났어요.</b>":S.v>0?"빨라질수록 노란 화살표가 자라요. 속도의 제곱으로 커져요.":`시속 <b>${kmh(vlof(S.m,S.ws,R0))}km</b>가 되어야 떠올라요. 무게와 날개를 바꿔 보세요.`}</p>`,
       scene:S=>{ const V=vlof(S.m,S.ws,R0), up=S.hh>0?1:Math.min(1,(S.v/V)**2), pit=cl((S.v-V*.93)/(V*.07),0,1)*9, p=plane("pl",-10,0,.9,{gear:S.hh>60?.35:1,fl:15,slt:1,pit:Math.round(pit*4)/4,a:Math.round(S.a)%360,ws:Math.round(S.ws/125*100)/100,z:S.hh}); const q=S.hh+92;
         return {B:[strip(0,230,-310,310),...dash(0,-310,310,S.dist),p],W:[arrow([[-20,0,q],[-20,0,q+10+up*70]],"sun"),arrow([[-10,150,S.hh+50],[-10,150,S.hh-30]],"bad")],L:[pill("up",-20,0,q+10+up*70,-20,"날개가 드는 힘","sun"),pill("wt",-10,150,S.hh-30,22,`무게 ${S.m}톤`,"bad")],V:[[-20,0,220],[-10,150,-40]]}; }},
      {n:"플랩과 슬랫",k:"직접 해보기",h:"날개를 넓게 펴서 천천히 날아요",legend:"60톤일 때의 어림 계산이에요. 날개를 옆에서 자른 모습이에요.",
       b:`<p>날개 뒤쪽의 <b>플랩</b>과 앞쪽의 <b>슬랫</b>을 펴면 날개가 넓어지고 더 휘어요. 공기를 더 많이 아래로 꺾어요.</p>`,
       c:S=>ctl(range("플랩 각도","f",S.f,0,40,5,S.f+"°","접기","활짝"))+`<p>${S.f===0?"매끈해서 높은 하늘을 빨리 날기 좋아요. 대신 느려지면 버티지 못해요.":S.f<=20?`뜰 때는 조금만 펴요. 힘은 늘고 공기 저항은 아직 작아요.`:`내릴 때는 많이 펴요. 천천히 날 수 있고, 저항이 ${(drag(S.f)/drag(0)).toFixed(1)}배라 속도도 잘 줄어요.`}</p>`,
       r:`펴진 틈으로 아래쪽 공기가 빠르게 빠져나와 윗면의 흐름이 떨어지지 않게 도와요.`,
       scene:S=>{ const f=S.f, a=f*D, o=f?1:0, z=100, sh=q=>q.map(v=>[v[0],v[1]+z]), main=foil(-118,92,.15,.045), flap=spin(foil(66,150,.13,.03),a,[72,4],f*.75,-f*.42), slat=o?spin(foil(-142,-84,.2,.16),-18*D,[-110,0],-26,-15):spin(foil(-119,-84,.3,.02),0,[0,0],2,2);
         const B=[prism("flap",sh(flap),{y:-30,t:60,tone:"sun"}),prism("main",sh(main),{y:-30,t:60,tone:"acc"}),prism("slat",sh(slat),{y:-30,t:60,tone:"sun"})], g=.14+f/40*.5, W=[];
         for(const s of [-100,-74,-48,46,72,100,132]){ const p=[]; for(let x=-280;x<=290;x+=12){ const w=Math.exp(-Math.abs(s)/130), up=s>0?24*Math.exp(-(((x+30)/95)**2))*Math.exp(-s/110):-(6+f*.3)*Math.exp(-(((x-70)/110)**2)), t=x-70, d=g*w*26*Math.log(1+Math.exp(t/26)); p.push([x,32,z+s+up-d+g*w*18*Math.exp(-(((x+150)/70)**2))]); } W.push({over:1,tone:s>0?"solid":"mute",arrow:1,p}); }
         if(o){ const b=[flap.reduce((m,v)=>v[0]<m[0]?v:m)][0]; W.push({over:1,tone:"acc",arrow:1,p:[[b[0]-34,32,z+b[1]-26],[b[0]-8,32,z+b[1]-8],[b[0]+10,32,z+b[1]+16],[b[0]+40,32,z+b[1]+14-f*.3]]}); }
         return {B,W,L:[pill("l1",-128,32,z-40,34,o?"슬랫 펼침":"슬랫 접힘","mute"),pill("l2",120+f*.6,32,z+30,-40,f?`플랩 ${f}°`:"플랩 접힘","sun")],V:[[-280,32,-40],[290,32,-40],[0,32,260]]}; }},
      {n:"활주 거리",k:"직접 해보기",h:"공기가 옅으면 활주로가 길어져요",
       b:`<p>떠오를 속도에 닿을 때까지 달리는 길이를 매 순간 힘을 더해 계산했어요. 활주로는 <b>3,000m</b>예요.</p>`,
       c:S=>{ const r=run(S.m3,PLACE[S.pl][1],2,0,0); return ctl(range("비행기 무게","m3",S.m3,50,79,1,S.m3+"톤","가볍게","가득 싣고")+picks("어디에서 뜨나요?","pl",PLACE.map(p=>p[0]),S.pl)+GAP+playBtn("roll","달리기",16))+`<p>${r.s>3000?"활주로가 끝나기 전에 못 떠요. 짐이나 연료를 <b>줄여야</b> 해요.":S.pl?`공기가 ${num((1-PLACE[S.pl][1]/R0)*100)}% 옅어서 날개도 엔진도 힘이 줄었어요. 그만큼 더 달려요.`:"공기가 촘촘한 바닷가라 빨리 떠요. 다른 곳으로 옮겨 보세요."}</p>`; },
       scene:S=>{ const r=run(S.m3,PLACE[S.pl][1],2,0,0), X=s=>-300+s*.19, n=at(r.tr,S.t3), ex=Math.max(0,S.t3-r.t), s=n[1]+ex*r.V, xe=Math.min(X(r.s),325), over=r.s>3000;
         return {B:[strip(0,96,-320,270),...dash(0,-310,265,0,9),plane("pl",Math.min(X(s),335),0,.38,{gear:1,fl:15,pit:cl(ex*5+(n[2]/r.V-.94)*60,0,10),a:Math.round(S.a)%360,z:ex*13}),...flag("fg",xe,-62,over?"bad":"sun"),...[1,2,3].map(i=>box("mk"+i,X(i*1000)-3,50,0,6,16,3,{tone:"sun thin"}))],
           L:[pill("fl",xe,-62,46,-22,over?"활주로를 넘어가요":`${num(Math.round(r.s/10)*10)}m에서 떠요`,over?"bad":"sun"),...[1,2,3].map(i=>pill("k"+i,X(i*1000),66,0,24,i+"km","mute"))],V:[[340,0,60],[-330,0,0]]}; }},
      {n:"결심하는 속도",k:"직접 해보기",h:"어느 순간부터는 멈출 수 없어요",legend:"75톤, 마른 활주로. 알아채고 누르는 데 2초를 넣은 어림 계산이에요.",
       b:`<p>달리다 엔진 하나가 멈췄어요. 멈출까요, 남은 엔진으로 뜰까요? 그 갈림길이 되는 속도를 <b>V1</b>이라고 해요.</p>`,
       c:S=>{ const a=stopD(S.k)<=LEN, b=goD(S.k)<=LEN; return ctl(range("엔진이 멈춘 속도","k",S.k,180,285,5,`시속 ${S.k}km`,"일찍","늦게"))+`<p>${a&&b?"멈춰도, 계속 가도 활주로 안이에요. <b>이 언저리가 V1</b>이에요.":a?"아직 느려서 멈추면 돼요. 한 엔진으로 뜨려면 너무 멀리 달려야 해요.":"이제는 멈추면 활주로를 벗어나요. <b>그대로 떠올라</b> 한 바퀴 돌아와 내려요."}</p>`; },
       r:`조종사는 뜨기 전에 그날의 무게와 날씨로 V1을 구해 두고, 달리는 동안 소리 내어 불러요.`,
       scene:S=>{ const X=s=>-310+Math.min(s,3700)*.17, B=[], L=[]; [["멈추면",stopD(S.k),-80,0],["계속 가면",goD(S.k),95,1]].forEach(([t,s,y,i])=>{ const ok=s<=LEN, x1=X(upTo(S.k)), x2=X(s); B.push(strip(y,80,-320,X(LEN),{id:"rw"+i}),box("a"+i,-310,y-14,0,x1+310,28,5,{tone:"acc thin"}),box("b"+i,x1,y-14,0,Math.max(4,x2-x1),28,5,{tone:(ok?"sun":"bad")+" thin"}),plane("pl"+i,x2,y,.32,{gear:1,fl:15,efail:1,spl:i?0:1,pit:i&&s<3700?8:0,z:i?12:5})); L.push(pill("t"+i,x2,y,i?64:50,-24,`${t} ${num(Math.round(s/10)*10)}m`,ok?"ok":"bad")); });
         L.push(pill("x",X(upTo(S.k)),95+14,5,34,"엔진이 멈춘 곳","mute"),pill("e",X(LEN),135,0,30,"활주로 끝","mute")); return {B,L,V:[[350,-80,40],[350,95,60]]}; }},
      {n:"바퀴 접기",k:"직접 해보기",h:"뜨자마자 바퀴를 접어 넣어요",legend:"시속 300km로 날 때의 어림값이에요.",
       b:`<p>바퀴와 다리는 바람을 크게 막아요. 그래서 기름의 힘으로 접고 문을 닫아요. 가운데 꺾이는 막대가 <b>버팀대</b>예요.</p>`,
       c:S=>ctl(range("접힌 정도","gu",Math.round(S.gu),0,100,1,num(S.gu)+"%","내림","접음")+GAP+playBtn("fold",S.gu>=100?"내리기":"움직이기",16))+`<p>${S.gu===0?"버팀대가 곧게 펴져서 <b>스스로 잠겼어요.</b> 비행기 무게로 눌러도 꺾이지 않아요.":S.gu<80?"버팀대의 가운데가 꺾이면서 다리가 옆으로 누워요.":S.gu<100?"다리가 다 들어갔어요. 이제 문이 닫혀요.":`매끈해졌어요. 공기 저항이 ${num((1-legD(100)/legD(0))*100)}% 줄었어요.`}</p>`,
       r:`기름 압력이 사라져도 바퀴가 자기 무게로 내려와 잠기도록 만든 비행기가 많아요.`,
       scene:S=>{ const u=S.gu/100, t=cl(u/.8,0,1)*88*D, dr=cl((u-.8)/.2,0,1), A=[-60,210], Lg=150, e=[A[0]+Math.sin(t)*Lg,A[1]-Math.cos(t)*Lg], M=[A[0]+Math.sin(t)*92,A[1]-Math.cos(t)*92], F=[56,214], dx=F[0]-M[0], dz=F[1]-M[1], d=Math.hypot(dx,dz), hf=Math.hypot(F[0]-A[0],F[1]-(A[1]-92))/2, k=Math.sqrt(Math.max(0,hf*hf-d*d/4)), E=[(M[0]+F[0])/2-dz/d*k,(M[1]+F[1])/2+dx/d*k], da=(1-dr)*96*D, H=[142,158];
         return {B:[box("roof",-120,-60,292,300,120,16),box("back",-120,-60,158,300,14,134,{tone:"dark"}),box("sideL",-134,-60,158,14,120,150),prism("fus",[[180,158],[194,158],[194,308],[180,308]],{y:-60,t:120}),rod("door",H,[H[0]-Math.cos(da)*200,H[1]-Math.sin(da)*200],{width:7,y:42,t:16,tone:"acc"}),
             rod("leg",A,e,{width:22,y:-12,t:22}),rod("rodIn",[A[0]+Math.sin(t)*90,A[1]-Math.cos(t)*90],e,{width:12,y:10.5,t:5,tone:"sun"}),rod("br1",M,E,{width:11,y:16,t:10,tone:"acc"}),rod("br2",E,F,{width:11,y:27,t:10,tone:"sun"}),part("wheelO","wh",e[0],30,{w:88,d:30,h:88,z:e[1]-44,x0:0}),
             box("pinA",A[0]-10,-14,A[1]-10,20,28,20,{...WHEEL,tone:"dark thin"}),box("pinE",E[0]-7,16,E[1]-7,14,24,14,{...WHEEL,tone:"dark thin"})].map(b=>b.id==="wh"?{...b,x:e[0]-44,y:38}:b),
           L:[pill("lb",E[0],38,E[1],S.gu===0?34:-34,S.gu===0?"곧게 펴져 잠김":"꺾이는 버팀대","sun"),pill("ld",H[0]-Math.cos(da)*200+(1-dr)*0,58,H[1]-Math.sin(da)*200,30,S.gu>=100?"문 닫힘":"문","mute")],V:[[-134,0,-40],[194,60,-60],[0,0,330]]}; }},
      {n:"충격 흡수",k:"직접 해보기",h:"기름이 충격을 삼켜요",legend:"다리 하나에 30톤이 걸린다고 보고, 천분의 1초씩 계산했어요.",
       b:`<p>다리 속에는 기체와 기름이 들어 있어요. 눌리면 기름이 <b>좁은 구멍</b>을 지나며 충격을 열로 바꿔요.</p>`,
       c:S=>{ const r=drop(S.sk,S.ab); return ctl(range("내려앉는 빠르기","sk",S.sk,.5,3,.5,`초속 ${S.sk}m`,"사뿐히","쿵")+picks("다리 속 장치","ab",["타이어만","충격 흡수기"],S.ab)+GAP+playBtn("land","느리게 보기",16))+`<p>${S.ab?`${num(r.xm*100)}cm나 눌리면서 천천히 멈춰요. 무게의 <b>${r.top.toFixed(1)}배</b>만 견디면 돼요.`:`멈출 거리가 짧아 <b>${r.top.toFixed(1)}배</b>가 걸리고, ${num(r.up*100)}cm 튀어 올라요.`}</p>`; },
       r:`보통은 초속 1m쯤으로 내려앉아요. 여객기 다리는 초속 3m쯤까지 견디게 설계해요.`,
       scene:S=>{ const r=drop(S.sk,S.ab), i=cl(Math.round(S.t6*100),0,r.tr.length-1), q=S.t6<0?[0,S.t6*S.sk,0]:r.tr[i], x=q[1], sc=130, air=Math.max(0,-x)*sc*(S.t6<0?.7:1), sq=Math.max(0,x)*sc, tz=44, ax=tz+air, in0=S.ab?92:22, cylB=ax+16+in0-(S.ab?sq:sq*.12), f=q[2], mn=board("mn",215,40,190,126,r.tr.filter((_,j)=>j%2===0).filter(v=>S.t6===0||v[0]<=S.t6).map(v=>[v[0]/2.4,v[2]/6.2]),S.ab?"sun":"bad");
         const B=[box("gd",-190,-90,-8,250,190,8,{tone:"dark thin"}),part("wheelO","w1",-65,-40,{w:88,d:32,h:88,z:ax-44,sq:S.ab?Math.min(.3,sq/200):Math.min(.75,sq/45)}),box("axl",-73,-42,ax-8,16,86,16,{...WHEEL,tone:"dark"}),box("ram",-78,-13,ax,26,26,cylB-ax+60,{...CYL}),box("cyl",-90,-25,cylB,50,50,120,{...CYL,tone:S.ab?"acc":""}),box("wing",-180,-70,cylB+120,230,130,30),part("wheelO","w2",-65,44,{w:88,d:32,h:88,z:ax-44,sq:S.ab?Math.min(.3,sq/200):Math.min(.75,sq/45)}),
           mn.B];
         return {B,W:[...mn.W,...(f>.03?[arrow([[-65,86,ax-30],[-65,86,ax-20+f*18]],"bad")]:[])],L:[pill("mt",215,40,126,-24,"다리에 걸리는 힘","mute"),pill("fv",215,40,0,60,S.t6===0?`가장 클 때 무게의 ${r.top.toFixed(1)}배`:`지금 무게의 ${f.toFixed(1)}배`,(S.t6===0?r.top:f)>2?"bad":"sun"),pill("tp",-65,-5,cylB+150,-34,air>1&&S.t6>0?"튀어 올랐어요":S.t6<0?"내려오는 중":"날개와 몸통",air>1&&S.t6>0?"bad":"mute")],V:[[-65,0,400],[60,100,-20],[320,60,0]]}; }},
      {n:"멈추기",k:"직접 해보기",h:"땅에 닿으면 세 가지로 멈춰요",legend:"58톤, 시속 245km로 닿은 뒤의 어림 계산이에요.",
       b:`<p><b>스포일러</b>는 날개 힘을 없애고, <b>역추진</b>은 엔진 바람을 앞으로 돌려요. <b>브레이크</b>는 바퀴를 잡아요.</p>`,
       c:S=>{ const w=(...a)=>halt(...a,S.wet).s, base=w(S.sp,S.rv,S.bk), gain=S.rv?w(S.sp,0,S.bk)-base:0; return ctl(`${act("tsp","스포일러 "+(S.sp?"끄기":"켜기"),!S.sp)}${act("trv","역추진 "+(S.rv?"끄기":"켜기"),!S.rv)}${act("tbk","브레이크 "+(S.bk?"떼기":"밟기"),!S.bk)}`+picks("활주로","wet",["말랐어요","비에 젖었어요"],S.wet)+GAP+playBtn("halt","멈춰 보기",16))+`<p>${!S.bk?"바퀴를 잡지 않으면 아주 멀리 굴러가요. 가장 큰 몫은 <b>브레이크</b>예요.":S.rv?`역추진 덕분에 ${num(Math.round(gain/10)*10)}m 짧아졌어요. ${S.wet?"미끄러운 날일수록 고마운 힘이에요.":"젖은 길에서는 얼마나 줄까요?"}`:S.sp?"날개 힘이 사라져 무게가 바퀴에 실렸어요. 브레이크가 잘 들어요.":"날개가 아직 몸을 들고 있어서 바퀴가 가볍고, 브레이크가 덜 들어요."}</p>`; },
       scene:S=>{ const r=halt(S.sp,S.rv,S.bk,S.wet), n=at(r.tr,S.t7), X=s=>-300+s*.15, xe=X(r.s), p=plane("pl",-20,-70,.95,{gear:1,fl:40,slt:1,spl:S.sp,rvs:S.rv,a:Math.round(S.a)%360}), W=[];
         if(S.rv) for(const y of [-118,-22]) W.push({over:1,arrow:1,tone:"acc",p:[[18,y+16,24],[34,y+34,30],[74,y+40,30]]}); if(S.sp) W.push(arrow([[-50,-20,120],[-50,-20,64]],"bad"));
         return {B:[strip(-70,250,-200,170,{id:"apr"}),p,strip(170,44,-310,310,{id:"st"}),box("bd",-300,162,0,Math.max(4,xe+300),16,5,{tone:(r.long?"bad":"sun")+" thin",grow:0}),box("me",X(n[1])-9,152,5,18,36,14,{tone:"acc"})],W,L:[pill("en",xe,170,5,30,r.long?"4km 넘게":`${num(Math.round(r.s/10)*10)}m`,r.long?"bad":"sun"),...(S.sp?[pill("sl",-50,-20,120,-20,"날개를 누르는 바람","bad")]:[]),pill("s0",-300,170,0,30,"닿은 곳","mute")],V:[[310,190,0],[0,-70,140]]}; }},
      {n:"옆바람 착륙",k:"직접 해보기",h:"게걸음으로 다가가 살짝 돌려요",legend:"공기 속을 시속 240km로 날 때의 계산이에요.",
       b:`<p>옆바람이 불면 밀려나지 않게 코를 <b>바람 쪽으로</b> 돌려 비스듬히 날아요. 게걸음 같아서 <b>크랩</b>이라고 불러요.</p>`,
       c:S=>ctl(range("옆바람","cw",S.cw,-60,60,10,S.cw?`${S.cw<0?"왼쪽":"오른쪽"}으로 시속 ${Math.abs(S.cw)}km`:"없음","왼쪽으로","오른쪽으로")+GAP+playBtn("touch","내려앉기",16))+`<p>${S.cw===0?"바람이 없으면 코가 활주로를 똑바로 봐요.":S.t8===0?`코는 ${(Math.asin(Math.abs(S.cw)/240)/D).toFixed(0)}° 비스듬하지만, 비행기는 활주로를 따라 <b>곧게</b> 가요.`:S.t8<.62?"비스듬한 자세 그대로 내려와요.":S.t8<.75?"닿기 직전에 발 페달로 코를 활주로에 맞춰요.":"바퀴가 길과 나란하게 굴러요. 옆으로 끌리지 않아요."}</p>`,
       r:`날개를 바람 쪽으로 조금 기울여 버티는 방법도 있어요. 비행기마다 견딜 수 있는 옆바람이 정해져 있어요.`,
       scene:S=>{ const u=S.t8, al=Math.max(0,120*(1-u/.7)), c=-Math.asin(S.cw/240)/D, k=u<.6?1:cl(1-(u-.6)/.1,0,1), p=plane("pl",0,0,.85,{gear:1,fl:40,slt:1,yaw:Math.round(c*k*4)/4,pit:al>0?3:0,z:al,a:Math.round(S.a)%360,spl:u>.75?1:0}), W=[], s=Math.sign(S.cw), n=Math.round(Math.abs(S.cw)/20);
         if(s) for(let i=0;i<=n;i++){ const x=-190+i*380/Math.max(1,n), L0=50+Math.abs(S.cw); W.push({tone:"acc",arrow:1,p:s>0?[[x,-150-L0*.6,20],[x,-150+L0*.4,20]]:[[x,150+L0*.6,20],[x,150-L0*.4,20]]}); }
         W.push(arrow([[150,0,al+30],[250,0,al+30]],"sun")); return {B:[strip(0,220,-320,320),...dash(0,-320,320,S.dist),p],W,L:[pill("pt",250,0,al+30,-24,"가는 방향","sun"),...(s?[pill("wd",-190,s*-165,20,s>0?-34:34,"옆바람")]:[])],V:[[0,-205,20],[0,205,20],[250,0,170],[0,0,250]]}; }}
    ]};
})();

const HELI=(()=>{
  // 네 사람이 타는 헬리콥터: 1,100kg, 날개 길이 5m, 두 장, 1초에 6.8바퀴
  const D=Math.PI/180, G=9.8, R0=1.225, MASS=1100, W=MASS*G, OM=42.7, SG=2*.254/(Math.PI*5), DISK=Math.PI*25, TIP=OM*5, cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const lift=memo((th,f)=>{ let ct=.002; for(let i=0;i<60;i++) ct=(ct+Math.max(0,SG*5.7/2*(th*D/3-Math.sqrt(ct/2)/2)))/2; return ct*R0*DISK*(TIP*f)**2/G; });
  const power=r=>Math.pow(W,1.5)/Math.sqrt(2*R0*Math.PI*r*r)/.7/1000, wash=r=>Math.sqrt(W/(2*R0*Math.PI*r*r)), QT=power(5)*1000/OM, TAIL=QT/5.9/G;
  // 엔진이 꺼진 뒤: 높이, 회전수, 내려오는 빠르기를 0.01초씩
  const fall=memo(low=>{ let h=150,v=0,f=1,t=0,k=0,fl=0; const tr=[]; while(t<40){ if(k++%4===0) tr.push([t,h,f,v,fl]); if(low&&h<5.5) fl=1; const st=f<.8?Math.max(.15,1-(.8-f)*3):1, q=low?(fl?1.75:.55+.45*Math.min(1.3,v/8.5)):1+.5*Math.min(1,v/8.5), T=W*f*f*q*st*(fl&&v<.8?.55:1); v+=G*(1-T/W)*.01; h-=v*.01; const dK=T*(v*(low?1:.3)-5.25)-35e3*f**3; f=Math.sqrt(Math.max(.01,f*f+2*dK*.01/(270*OM*OM))); t+=.01; if(h<=0||(!low&&f<.6)) break; } tr.push([t,Math.max(0,h),f,v,fl]); return tr; });
  const heli=(id,x,y,k,o={})=>part("machine5Heli",id,x,y,{w:Math.round(320*k),d:Math.round(300*k),h:Math.round(120*k),...o}), hub=(x,y,k,o={})=>part("machine5Heli","hub",x,y,{w:Math.round(300*k),d:Math.round(300*k),h:Math.round(175*k),hub:1,...o});
  const pill=(id,x,y,z,dy,text,tone)=>({id,x,y,z,dy,text,tone}), arrow=(p,tone)=>({over:1,arrow:1,tone:tone+" thick",p}), ang=S=>Math.round(S.a)%360, KM=TIP*3.6;
  const arc=(r,z,a0,a1,tone)=>({over:1,arrow:1,tone,p:seq(19,i=>{ const t=(a0+(a1-a0)*i/18)*D; return [Math.cos(t)*r,Math.sin(t)*r,z]; })});
  const TWO=[["꼬리 날개","큰 날개 하나가 몸통을 돌리려는 힘을 꼬리 날개가 막아요. 띄우는 데는 쓰지 못하는 힘이에요."],["앞뒤로 둘","큰 짐을 싣는 헬리콥터에 많아요. 몸통이 길고, 짐이 앞뒤로 조금 쏠려도 잘 버텨요."],["위아래 둘","꼬리가 짧아도 돼서 좁은 배 위에서 쓰기 좋아요. 대신 가운데 축이 복잡해요."],["양옆 둘","양쪽 날개를 앞으로 눕혀 비행기처럼 빨리 나는 종류도 있어요."]];
  return {id:"heli",title:"헬리콥터",sub:"날개를 돌려서 제자리에서 뜨고, 날개 각도로 방향을 정해요.",legend:"1,100kg인 작은 헬리콥터를 본뜬 어림 계산이에요. 날개는 천천히 돌려 그렸어요.",key:"로터 스와시 플레이트 컬렉티브 사이클릭 테일 로터 토크 오토로테이션 전진익 후퇴익",
    init:()=>({step:0,a:30,rp:70,co:8,r:5,cy:3,tl:0,yaw:0,w:0,fv:150,low:1,t:0,kd:1}), enter:S=>{ S.yaw=S.w=S.t=0; if(S.step===4) S.tl=0; },
    changed:(S,k)=>{ if(k==="low") S.t=0; },
    acts:{spin:(S,dt)=>{ S.a+=dt*(S.step===0?S.rp*4:300); }, slow:(S,dt)=>{ S.a+=dt*110; },
      turn:(S,dt)=>{ S.a+=dt*300; S.w+=dt*((100-S.tl)*.9-S.w*1.1); S.yaw+=S.w*dt; },
      fall:(S,dt)=>{ const T=fall(S.low).at(-1)[0]; if(S.t>=T) S.t=0; S.t=Math.min(T,S.t+dt*(S.low?1.8:.7)); S.a+=dt*340*S.f; return S.t<T; }},
    goals:[["날개를 돌려 바람 만들기",0],["날개 각도로 오르내리기",1],["긴 날개가 알뜰한 까닭",2],["한쪽만 비틀어 앞으로 가기",3],["꼬리 날개가 막는 힘",4],["앞으로 갈 때 양쪽 바람",5],["엔진이 꺼져도 내려오기",6],["날개 두 벌짜리",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["들 수 있는 무게",num(lift(8,S.rp/100))+"kg",1],["헬리콥터 무게",num(MASS)+"kg",0]]; if(s===1) return [["날개 각도",S.co+"°",0],["들 수 있는 무게",num(lift(S.co,1))+"kg",1]];
      if(s===2) return [["필요한 엔진 힘",num(power(S.r))+"kW",1],["내려가는 바람",`초속 ${num(wash(S.r))}m`,0]]; if(s===3) return [["원판이 기운 각도",Math.abs(S.cy)+"°",0],["1초마다 빨라지는 정도",`시속 ${num(G*Math.tan(Math.abs(S.cy)*D)*36)/10}km`,1]];
      if(s===4) return [["꼬리가 미는 힘",num(TAIL*S.tl/100)+"kg 드는 힘",0],["몸통",S.tl===100?"그대로":S.tl<100?"오른쪽으로 돌아요":"왼쪽으로 돌아요",1]]; if(s===5) return [["앞으로 가는 날개 끝",`시속 ${num(KM+S.fv)}km`,1],["뒤로 가는 날개 끝",`시속 ${num(KM-S.fv)}km`,1]];
      if(s===6){ const q=now(S); return [["높이",num(q[1])+"m",0],["날개 회전",num(q[2]*100)+"%",1],["내려오는 빠르기",`초속 ${q[3].toFixed(1)}m`,0]]; } return [["큰 날개",S.kd?"2벌":"1벌",0],["몸통을 돌리는 힘",S.kd?"서로 지워져요":"꼬리가 막아요",1]]; },
    steps:[
      {n:"돌려서 뜨기",k:"직접 해보기",h:"달리는 대신 날개만 돌려요",
       b:`<p>비행기는 온몸이 달려야 날개에 바람이 닿아요. 헬리콥터는 <b>날개만 빙빙 돌려</b> 바람을 만들어요. 그래서 제자리에서 떠요.</p>`,
       c:S=>{ const L=lift(8,S.rp/100); return ctl(range("날개가 도는 빠르기","rp",S.rp,10,110,5,S.rp+"%","천천히","빠르게")+GAP+playBtn("spin","돌리기",16))+`<p>${L>=MASS?"무게보다 많이 들 수 있어서 <b>떠올랐어요.</b>":S.rp<50?"속도의 제곱으로 힘이 줄어요. 절반으로 돌리면 드는 힘은 4분의 1뿐이에요.":"아직 무게를 못 이겨요. 더 빨리 돌려 보세요."}</p>`; },
       r:`날 때는 도는 빠르기를 거의 바꾸지 않아요. 100%에서 1초에 7바퀴쯤 돌아요.`,
       scene:S=>{ const L=lift(8,S.rp/100), on=L>=MASS, z=on?60:0, u=L/MASS*78, B=[pad("pd",-20,0,300,270),heli("he",-20,0,.95,{a:ang(S),disk:1,z})], y=wash(5)*S.rp/100*6; return {B,W:[arrow([[-20,0,z+100],[-20,0,z+104+u]],on?"sun":"acc"),...[-88,88].map(k=>({over:1,arrow:1,tone:"acc",p:[[-20,k,z+70],[-20,k,z+66-y]]}))],L:[pill("u",-20,0,z+104+u,-20,`${num(L)}kg`,on?"sun":""),pill("d",-20,88,z+60-y,24,"아래로 부는 바람","mute")],V:[[-20,0,300],[-20,100,-10]]}; }},
      {n:"함께 비틀기",k:"직접 해보기",h:"날개를 한꺼번에 비틀어 오르내려요",legend:"날개 각도와 밀대 움직임은 크게 키워 그렸어요.",
       b:`<p>빨리 돌리는 대신 날개를 <b>비틀어요.</b> 조종간을 당기면 파란 판이 올라가고, 빨간 막대가 두 날개를 똑같이 비틀어요.</p>`,
       c:S=>{ const k=lift(S.co,1)/MASS; return ctl(range("날개 각도","co",S.co,3,13,.5,S.co+"°","눕히기","세우기")+GAP+playBtn("spin","돌리기",16))+`<p>${k>1.06?"무게보다 큰 힘이 나서 <b>올라가요.</b> 엔진도 더 힘을 내야 해요.":k<.94?"드는 힘이 모자라 <b>내려가요.</b>":"드는 힘과 무게가 비슷해서 <b>제자리</b>에 떠 있어요."}</p>`; },
       r:`이 조종간은 자리 왼쪽 바닥에 있어요. 한꺼번에 바꾼다는 뜻으로 컬렉티브라고 불러요.`,
       scene:S=>{ const k=lift(S.co,1)/MASS, z=Math.round(cl(75+(k-1)*110,0,170)), h=hub(-95,40,1.1,{col:S.co,a:ang(S)}), s=heli("he",215,-60,.5,{a:ang(S),z,col:S.co,disk:1}); return {B:[h,pad("pd",215,-60,170,160),s],W:[arrow([[215,-60,z+62],[215,-60,z+66+k*38]],k>1.06?"sun":"acc")],L:[pill("l1",-95,115,30,40,"오르내리는 판","mute"),pill("l2",215,-60,z+66+k*38,-20,k>1.06?"올라가요":k<.94?"내려가요":"제자리",k>1.06?"sun":k<.94?"bad":"ok"),pill("l3",-95,40,170,-44,`두 날개 모두 ${S.co}°`)],V:[[215,-60,340],[215,-60,0]]}; }},
      {n:"긴 날개",k:"직접 해보기",h:"넓게 천천히 밀수록 힘이 덜 들어요",
       b:`<p>제자리에 떠 있으려면 공기를 아래로 밀어야 해요. 많은 공기를 천천히 밀까요, 적은 공기를 빠르게 밀까요?</p>`,
       c:S=>ctl(range("날개 한 장의 길이","r",S.r,1.5,8,.5,S.r+"m","짧게","길게")+GAP+playBtn("spin","돌리기",16))+`<p>${S.r<3?`바람이 초속 ${num(wash(S.r))}m로 거세고, 엔진 힘이 길이 5m일 때의 <b>${(power(S.r)/power(5)).toFixed(1)}배</b>나 들어요.`:S.r<=5.5?"이만한 무게의 헬리콥터가 실제로 쓰는 길이와 비슷해요.":"힘은 덜 들지만 무겁고 자리를 많이 차지해요. 날개가 휘청이기도 쉬워요."}</p>`,
       r:`같은 무게라면 필요한 힘이 날개 길이에 반비례해요. 제트엔진의 팬이 큰 것과 같은 까닭이에요.`,
       scene:S=>{ const p=power(S.r), v=wash(S.r), k=.72, R=S.r*20.5, h=heli("he",-90,0,k,{a:ang(S),disk:1,R,z:110}), b=part("bar","pw",220,30,{h:p*.42,m:p>150?"bad":"sun",grow:1}), n=Math.max(1,Math.round(S.r/2)), W=[]; for(let i=-n;i<=n;i++) if(i) W.push({over:1,arrow:1,tone:"acc"+(v>14?" thick":""),p:[[-90,i/n*R*k*.8,160],[-90,i/n*R*k*.8,152-v*5]]}); return {B:[h,b],W,L:[above(b,`엔진 ${num(p)}kW`,{tone:p>150?"bad":"sun"}),pill("vv",-90,R*k*.8,152-v*5,24,`초속 ${num(v)}m 바람`,"mute")],V:[[220,30,180],[-90,-120,180],[-90,130,20]]}; }},
      {n:"한쪽만 비틀기",k:"직접 해보기",h:"도는 동안 각도가 커졌다 작아져요",legend:"날개 각도와 판의 기울기는 크게 키워 그렸어요.",
       b:`<p>판을 <b>기울이면</b> 날개가 한 바퀴 도는 동안 한쪽에서는 많이, 반대쪽에서는 조금 비틀려요. 드는 힘이 달라져 원판이 기울어요.</p>`,
       c:S=>ctl(range("조종간","cy",S.cy,-6,6,1,S.cy?`${S.cy>0?"앞으로":"뒤로"} ${Math.abs(S.cy)}`:"가운데","뒤로","앞으로")+GAP+playBtn("slow","천천히 돌리기",16))+`<p>${S.cy===0?"판이 평평해서 어디서나 각도가 같아요. 제자리에 떠 있어요.":`노란 날개는 많이, 파란 날개는 적게 비틀린 때예요. 원판이 ${S.cy>0?"앞":"뒤"}으로 기울어 그쪽으로 끌려가요.`}</p>`,
       r:`도는 물체는 힘을 받고 4분의 1바퀴쯤 뒤에 크게 움직여요. 그래서 앞을 낮추려면 옆에서 각도를 바꿔요.`,
       scene:S=>{ const z=95, q=S.cy*4, hx=205+S.cy*5, h=hub(-95,40,1.1,{col:8,cyc:S.cy,a:ang(S),show:1}), s=heli("he",hx,-60,.55,{a:ang(S),disk:1,tilt:S.cy*1.8,pit:S.cy*1.2,z}); return {B:[h,s],W:S.cy?[arrow([[hx+Math.sign(S.cy)*70,-60,z+30],[hx+Math.sign(S.cy)*(74+Math.abs(q)*1.6),-60,z+30]],"sun")]:[],L:[pill("l1",-95,115,30,40,S.cy?"기울어진 판":"평평한 판","mute"),pill("l2",205,-60,z,54,S.cy>0?"앞으로 가요":S.cy<0?"뒤로 가요":"제자리",S.cy?"sun":"ok")],V:[[340,-60,120],[80,-60,120],[205,-60,215]]}; }},
      {n:"꼬리 날개",k:"직접 해보기",h:"꼬리가 없으면 몸통이 돌아요",
       b:`<p>엔진이 날개를 한쪽으로 돌리면 몸통은 <b>반대쪽으로</b> 밀려요. 회전의자에 앉아 무거운 바퀴를 돌릴 때와 같아요.</p>`,
       c:S=>ctl(range("꼬리 날개의 힘","tl",S.tl,0,200,10,S.tl+"%","없음","두 배")+GAP+playBtn("turn","날려 보기",16))+`<p>${S.tl===100?"딱 맞았어요. 몸통이 돌지 않아요.":S.tl<100?"꼬리가 덜 밀어서 코가 <b>오른쪽</b>으로 돌아가요.":"꼬리가 너무 밀어서 코가 <b>왼쪽</b>으로 돌아가요."} ${S.tl===100?`${num(TAIL)}kg을 드는 만큼의 힘으로 밀고 있어요.`:"조종사는 발 페달로 이 힘을 맞춰요."}</p>`,
       r:`방향을 바꿀 때도 이 힘을 일부러 조금 어긋나게 해요.`,
       scene:S=>{ const y=S.yaw*D, h=heli("he",0,0,.95,{a:ang(S),yaw:Math.round(S.yaw*2)/2%360,ta:ang(S)*4,tr:S.tl?1:0,disk:1,z:52}), t=[Math.cos(y)*-143,Math.sin(y)*-143], l=S.tl*.55, W=[arc(70,182,20,-150,"sun")]; if(S.tl!==100) W.push(S.tl<100?arc(150,46,-10,70,"bad"):arc(150,46,70,-10,"bad")); if(l) W.push(arrow([[t[0]-Math.sin(y)*18,t[1]+Math.cos(y)*18,110],[t[0]-Math.sin(y)*(22+l),t[1]+Math.cos(y)*(22+l),110]],"acc"));
         return {B:[h],W,L:[pill("r1",0,0,182,-34,"날개가 도는 쪽","sun"),...(S.tl!==100?[pill("r2",150*Math.cos(30*D),150*Math.sin(30*D),46,30,"몸통이 도는 쪽","bad")]:[])],V:[[-190,0,92],[190,0,92],[0,190,32],[0,-190,32]]}; }},
      {n:"양쪽 바람",k:"직접 해보기",h:"앞으로 가면 두 날개가 맞는 바람이 달라요",
       b:`<p>한쪽 날개는 앞으로 가며 <b>맞바람</b>을 더 받고, 반대쪽은 뒤로 가며 덜 받아요. 달리는 버스 안에서 앞뒤로 걷는 것과 같아요.</p>`,
       c:S=>{ const q=((KM+S.fv)/(KM-S.fv))**2; return ctl(range("앞으로 나는 속도","fv",S.fv,0,260,10,`시속 ${S.fv}km`,"제자리","빠르게"))+`<p>${S.fv===0?"제자리에서는 양쪽이 똑같아요.":`날개 끝에서 바람의 힘이 <b>${q.toFixed(1)}배</b> 차이 나요. ${S.fv>200?"뒤로 가는 날개는 뿌리 쪽에서 바람을 거꾸로 맞고, 버티기가 벅차요.":"그대로 두면 한쪽으로 뒤집혀요."}`}</p>`; },
       r:`날개가 위아래로 펄럭이게 이어서 차이를 줄여요. 그래도 빨라질수록 한계가 와서 대개 시속 300km를 넘기 어려워요.`,
       scene:S=>{ const z=52, W=[], k=.95, zr=z+90*k+3, sc=.1; for(let i=1;i<=5;i++){ const r=i*24, u=i/5.2*KM; for(const s of [1,-1]){ const v=u+s*S.fv, L=Math.abs(v)*sc, x0=s>0?1:-1, f=v>=0?x0:-x0; if(L<4) continue; W.push({over:1,arrow:1,tone:v<0?"bad":s>0?"sun":"acc",p:[[f*(L+8),s*r*k,zr],[f*8,s*r*k,zr]]}); } }
         W.push(arrow([[70,0,z+20],[80+S.fv*.35,0,z+20]],"mute")); return {B:[heli("he",0,0,k,{a:90,disk:1,z})],W:S.fv?W:W.slice(0,-1),L:[pill("a1",0,132,zr,44,`앞으로 가는 쪽 ${num(KM+S.fv)}`,"sun"),pill("a2",0,-132,zr,-40,`뒤로 가는 쪽 ${num(KM-S.fv)}`),...(S.fv?[pill("a3",88+S.fv*.35,0,z+20,26,`시속 ${S.fv}km`,"mute")]:[])],V:[[190,0,0],[-120,0,110],[0,-160,170],[0,170,40]]}; }},
      {n:"엔진이 꺼지면",k:"직접 해보기",h:"단풍 씨앗처럼 돌며 내려와요",legend:"150m 높이에서 엔진이 꺼진 뒤를 간단한 모형으로 계산했어요.",
       b:`<p>곧바로 날개를 눕히면, 내려가며 맞는 바람이 날개를 <b>계속 돌려 줘요.</b> 땅 가까이에서 그 힘을 써서 살짝 내려앉아요.</p>`,
       c:S=>{ const T=fall(S.low), end=S.t>=T.at(-1)[0], q=now(S); return ctl(picks("엔진이 꺼진 순간","low",["날개 각도 그대로","바로 눕히기"],S.low)+GAP+playBtn("fall",end?"다시 해 보기":"엔진 끄기",16))+`<p>${S.t===0?"어떤 쪽을 고르면 날개가 계속 돌까요?":S.low?(end?`초속 <b>${q[3].toFixed(1)}m</b>로 사뿐히 내려앉았어요.`:q[4]?"날개를 다시 세워 남은 회전으로 속도를 줄여요.":"아래에서 올라오는 바람이 날개를 돌려요."):end?`${T.at(-1)[0].toFixed(0)}초 만에 회전이 ${num(q[2]*100)}%로 떨어졌어요. 이쯤이면 되살릴 수 없어요.`:"날개가 공기에 걸려 빠르게 느려져요."}</p>`; },
       r:`오토로테이션이라고 해요. 조종사는 면허를 딸 때 이 연습을 되풀이해요. 너무 낮거나 느릴 때는 여유가 모자라요.`,
       scene:S=>{ const q=now(S), z=q[1]*1.35, f=q[2], b=part("bar","rp",225,60,{h:f*130,m:f<.8?"bad":"sun"}), W=[{tone:"mute",over:1,p:[[185,95,104],[262,95,104]]}]; if(q[3]>1) for(const y of [-60,60]) W.push({over:1,arrow:1,tone:"acc",p:[[-60,y,z-q[3]*5-4],[-60,y,z+18]]}); return {B:[box("gr",-190,-110,-8,260,220,8,{tone:"dark thin"}),heli("he",-60,0,.62,{a:ang(S),disk:1,z,col:S.low?(q[4]?12:2):8}),b],W,L:[pill("rl",225,60,f*130,-24,`회전 ${num(f*100)}%`,f<.8?"bad":"sun"),pill("rm",262,95,104,0,"80%","mute")],V:[[-60,0,330],[225,60,170],[300,95,100]]}; }},
      {n:"날개 두 벌",k:"직접 해보기",h:"반대로 도는 두 벌이 서로 지워 줘요",
       b:`<p>큰 날개 두 벌을 <b>반대쪽으로</b> 돌리면 몸통을 돌리려는 힘이 서로 지워져요. 그러면 꼬리 날개가 없어도 돼요.</p>`,
       c:S=>ctl(picks("날개를 어떻게 놓을까요?","kd",TWO.map(t=>t[0]),S.kd)+GAP+playBtn("spin","돌리기",16))+`<p>${TWO[S.kd][1]}</p>`,
       r:`네 날개 드론도 같은 원리예요. 두 개는 이쪽, 두 개는 저쪽으로 돌아요.`,
       scene:S=>{ const k=S.kd, u=1.02, h=heli("he",0,0,u,{kind:k,a:ang(S),disk:1,z:52}), C2=[[[0,0,122]],[[-92,0,130],[66,0,112]],[[0,0,112],[0,0,136]],[[2,-84,118],[2,84,118]]][k], W=C2.map(([x,y,z],i)=>{ const r=[60,46,56,38][k]; return {over:1,arrow:1,tone:i?"acc":"sun",p:seq(17,j=>{ const t=(i?-100+j*14:190-j*14)*D; return [x*u+Math.cos(t)*r,y*u+Math.sin(t)*r,z*u+52]; })}; }); return {B:[h],W,L:C2.map(([x,y,z],i)=>pill("n"+i,x*u,y*u,z*u+52+(k===2&&i?12:0),k===2&&!i?92:-30-(k===2?14:0),["시계 반대쪽","시계 쪽"][i],i?"":"sun")),V:[[0,0,232],[-150,0,42],[150,0,42]]}; }}
    ]};
  function now(S){ const tr=fall(S.low), i=tr.findIndex(p=>p[0]>=S.t), q=tr[i<0?tr.length-1:i]; S.f=q[2]; return q; }
  function pad(id,x,y,w,d){ return {id,x:x-w/2,y:y-d/2,z:-6,w,d,h:6,tone:"dark thin"}; }
  function box(id,x,y,z,w,d,h,o={}){ return {id,x,y,z,w,d,h,...o}; }
})();

const CABIN=(()=>{
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), G=9.8;
  // 표준 대기: 높이(km)에 따른 기온(℃)과 기압(kPa)
  const temp=h=>h<11?15-6.5*h:-56.5, pres=h=>h<11?101.3*Math.pow(1-.0065*h*1000/288.15,5.256):22.63*Math.exp(-(h-11)/6.34), rho=h=>pres(h)/(.287*(temp(h)+273.15))/1.225;
  const cabKm=h=>h*2.4/11, diff=h=>pres(cabKm(h))-pres(h);                       // 객실 높이는 비행 높이에 맞춰 천천히 2.4km까지
  // 객실 공기: 엔진이 1초에 1kg 넣고, 뒤쪽 밸브로 나가요. 압력 차가 62kPa를 넘으면 안전 밸브가 열려요
  const OUT=pres(11), even=op=>Math.min(OUT+62,Math.max(OUT+3,291/(.6*.685*.02*op/100)/1000));
  const SIG=100e6, round=p=>p*1e3*1.9/SIG*1000, flat=p=>Math.sqrt(p*1e3*3.4*3.4/(2*SIG))*1000;   // 벽 두께(mm)
  const kt=r=>1+2*Math.sqrt(16/r);
  // 금이 자라는 계산: 한 번 부풀 때마다 조금씩(파리스 법칙)
  const crack=memo((sq,look)=>{ const r=sq?1.2:10, tr=[]; let a=1,fix=0,bad=0; for(let n=0;n<=60000;n+=100){ if(look&&n&&n%4000===0&&a>2){ a=1; fix++; } if(n%500===0) tr.push([n,a,fix]); if(a>=100){ bad=1; tr.push([n,100,fix]); break; } const K=80*1.12*Math.sqrt(Math.PI*a/1000)*(1+(kt(r)-1)*.62*Math.exp(-a/200)); a+=100*7e-12*K**3*1000; } return {tr,bad,fix}; });
  const at=(tr,n)=>{ const i=tr.findIndex(q=>q[0]>=n); return tr[i<0?tr.length-1:i]; };
  // 비상 하강: 5초에 구멍, 12초부터 1초에 30m씩 내려가 3km에서 멈춤
  const planeH=t=>Math.max(3,11-Math.max(0,t-12)*.03), cabH=t=>t<5?2.4:Math.min(planeH(t),planeH(t)-(planeH(t)-2.4)*Math.exp(-(t-5)/6)), TEND=300;
  const wet=f=>cl(50/60/(f*.885/1000)/24*100,0,99), co2=f=>420+.3/f*1e6;            // 1분에 새 공기 f리터를 받을 때 습도(%), 이산화탄소(ppm)
  const tube=(x,y,o={})=>part("machine5Tube","tube",x,y,{...o}), pill=(id,x,y,z,dy,text,tone)=>({id,x,y,z,dy,text,tone}), box=(id,x,y,z,w,d,h,o={})=>({id,x,y,z,w,d,h,...o}), arrow=(p,tone,th=1)=>({over:1,arrow:1,tone:tone+(th?" thick":""),p});
  const plane=(id,x,y,k,o={})=>part("machine5Plane",id,x,y,{w:Math.round(300*k),d:Math.round(260*k),h:Math.round(130*k),fly:1,...o});
  const board=(id,x,y,w,h,vals,tone)=>({B:{id,x:x-w/2,y:y-7,z:0,w,d:14,h,tone:"dark"},W:[{over:1,tone:"mute",p:[[x-w/2+10,y+8,h-10],[x-w/2+10,y+8,10],[x+w/2-10,y+8,10]]},...(vals.length>1?[{over:1,tone,p:vals.map(([u,v])=>[x-w/2+10+u*(w-20),y+8,10+Math.max(0,Math.min(1,v))*(h-24)])}]:[])]});
  const DOTS=(()=>{ const r=rng(12); return seq(44,()=>[r(),r(),r()]); })(), jar=(id,x,y,n,tone)=>[box(id+"b",x-50,y-50,0,100,100,6,{tone:"dark thin"}),...DOTS.slice(0,n).map(([a,b,c],i)=>box(id+i,x-42+a*76,y-42+b*76,12+c*96,8,8,8,{...WHEEL,p:circleP(12),tone:tone+" thin"})),box(id+"g",x-50,y-50,6,100,100,116,{tone:"ghost"})];
  const rrect=(W,H,r,cz,n=7)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],q)=>seq(n,i=>{ const t=(q*90+i*90/(n-1))*Math.PI/180; return [a*(W-r)+Math.cos(t)*r,cz+b*(H-r)+Math.sin(t)*r]; }));
  return {id:"cabin",title:"높은 하늘에서 숨 쉬기",sub:"바깥은 숨 쉴 수 없는데, 비행기 안은 왜 괜찮을까요?",legend:"표준 대기 식으로 계산한 값이에요. 날씨에 따라 조금 달라요.",key:"기압 여압 객실 고도 응력 집중 피로 균열 산소마스크 비상 하강 플러그 도어 습도",
    init:()=>({step:0,h:11,op:45,pc:75,sq:0,dp:55,hd:11,rc:3,cr:1,look:0,nf:0,ph:0,tm:0,fr:280,a:0}), enter:S=>{ S.nf=S.tm=S.ph=0; S.pc=60; },
    changed:(S,k)=>{ if(k==="cr"||k==="look") S.nf=0; },
    acts:{ fill:(S,dt)=>{ S.a+=dt*400; const e=even(S.op), k=S.pc<e?1:-1; S.pc+=(e-S.pc)*dt*.9+k*dt*.4; if(Math.abs(S.pc-e)<.5){ S.pc=e; } },
      fly:(S,dt)=>{ const T=crack(S.cr,S.look).tr.at(-1)[0]; if(S.nf>=T) S.nf=0; S.nf=Math.min(T,S.nf+dt*T/9); S.ph+=dt*7; return S.nf<T; },
      sos:(S,dt)=>{ if(S.tm>=TEND) S.tm=0; S.tm=Math.min(TEND,S.tm+dt*(S.tm<20?5:32)); return S.tm<TEND; }, spin:(S,dt)=>{ S.a+=dt*400; }},
    goals:[["높이 오를수록 옅어지는 공기",0],["공기를 넣고 빼서 기압 맞추기",1],["둥근 몸통이 가벼운 까닭",2],["하늘에서는 열리지 않는 문",3],["창문 모서리에 몰리는 힘",4],["되풀이해 부풀면 생기는 금",5],["산소마스크와 비상 하강",6],["기내 공기가 건조한 까닭",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["기압",`땅의 ${num(pres(S.h)/101.3*100)}%`,1],["바깥 기온",num(temp(S.h))+"℃",0]]; if(s===1) return [["객실 기압",num(S.pc)+"kPa",1],["바깥 기압",num(OUT)+"kPa",0],["안팎 차이",num(S.pc-OUT)+"kPa",0]];
      if(s===2) return [["1㎡를 미는 힘",`${(S.dp/G).toFixed(1)}톤 무게`,0],["필요한 벽 두께",S.dp?(S.sq?num(flat(S.dp)):round(S.dp).toFixed(1))+"mm":"0mm",1]]; if(s===3) return [["안팎 압력 차",num(diff(S.hd))+"kPa",0],["문을 미는 힘",S.hd?`${(diff(S.hd)*1.6/G).toFixed(1)}톤 무게`:"없음",1]];
      if(s===4) return [["모서리 둥글기",S.rc+"cm",0],["모서리에 몰리는 힘",`${kt(S.rc).toFixed(1)}배`,1]]; if(s===5){ const q=at(crack(S.cr,S.look).tr,S.nf); return [["비행 횟수",num(S.nf/100)*1?num(Math.round(S.nf/100)*100)+"번":"0번",0],["금의 길이",`${q[1]<10?q[1].toFixed(1):num(q[1])}mm`,1]]; }
      if(s===6) return [["지난 시간",S.tm<60?num(S.tm)+"초":`${Math.floor(S.tm/60)}분 ${num(S.tm%60)}초`,0],["비행기 높이",planeH(S.tm).toFixed(1)+"km",0],["객실 안 높이",cabH(S.tm).toFixed(1)+"km",1]]; return [["습도",num(wet(S.fr))+"%",1],["이산화탄소",num(Math.round(co2(S.fr)/10)*10)+"ppm",0]]; },
    steps:[
      {n:"옅은 공기",k:"직접 해보기",h:"높이 오를수록 공기가 옅어져요",
       b:`<p>공기는 이불처럼 위에서 아래로 쌓여 있어요. 높이 오를수록 위에 남은 이불이 얇아져서 <b>기압</b>이 낮아져요.</p>`,
       c:S=>{ const k=pres(S.h)/101.3*100; return ctl(range("높이","h",S.h,0,12,.5,S.h?S.h+"km":"땅","땅","12km"))+`<p>${S.h===0?"한 통에 공기 알갱이가 가득해요. 우리가 늘 마시는 공기예요.":`숨을 한 번 쉴 때 들어오는 산소가 땅의 <b>${num(k)}%</b>예요. ${S.h<3?"이쯤은 대부분 괜찮아요.":S.h<8?"머리가 아프고 숨이 차기 쉬워요.":"산소 없이는 금방 정신을 잃어요."}`}</p>`; },
       r:`산소의 비율은 어디서나 21%쯤으로 거의 같아요. 알갱이 수 자체가 줄어드는 거예요.`,
       scene:S=>{ const n=Math.round(44*rho(S.h)), Z=h=>h*19, mt=[[-330,0],[-262,70],[-236,62],[-190,Z(8.85)],[-160,118],[-140,124],[-60,0]]; return {B:[prism("mt",mt,{y:-60,t:70,tone:"dark"}),prism("snow",[[-207,130],[-190,Z(8.85)+3],[-171,136],[-181,130],[-193,138]],{y:-61,t:72.500,tone:"thin"}),plane("pl",-50,30,.42,{z:Z(S.h)+(S.h?0:2),gear:S.h<1?1:0}),...jar("j",215,-10,n,"acc")],
         W:[{tone:"mute",p:[[30,30,0],[30,30,Z(12)]]},...[0,3,6,9,12].map(k=>({tone:"mute",p:[[22,30,Z(k)],[38,30,Z(k)]]}))],L:[pill("ev",-190,-20,Z(8.85),-24,"가장 높은 산 8.8km","mute"),pill("jr",215,-10,122,-34,S.h?`${S.h}km의 공기`:"땅의 공기","sun"),...[3,6,9,12].filter(k=>Math.abs(k-S.h)>1.2).map(k=>pill("k"+k,38,30,Z(k),0,k+"km","mute"))],V:[[-50,30,290],[-330,30,0],[270,60,0]]}; }},
      {n:"부풀리기",k:"직접 해보기",h:"공기를 넣고, 밸브로 조금씩 내보내요",legend:"11km 높이에서 1초에 공기 1kg을 넣는다고 본 계산이에요.",
       b:`<p>엔진이 누른 공기를 객실에 계속 넣어요. 뒤쪽 <b>밸브</b>를 여닫아 나가는 양을 바꾸면 기압이 정해져요. <b>75kPa쯤</b>에 맞춰 보세요.</p>`,
       c:S=>{ const e=even(S.op); return ctl(range("밸브를 연 정도","op",S.op,10,100,5,S.op+"%","조금","활짝")+GAP+playBtn("fill","공기 넣기",16))+`<p>${e>OUT+61?"너무 조금 열어서 압력이 자꾸 올라요. 터지지 않게 <b>안전 밸브</b>가 열려요.":e>=69&&e<=82?"좋아요. 산 위 2~3km쯤 되는 편한 기압으로 맞춰져요.":e<69?`공기가 너무 빨리 새서 ${num(e)}kPa까지 내려가요. 밸브를 조금 닫아요.`:`${num(e)}kPa까지 올라가요. 몸은 편하지만 벽이 더 큰 힘을 견뎌야 해요.`}</p>`; },
       r:`대부분의 여객기는 객실 기압을 높이 2,400m 산 위보다 낮아지지 않게 맞춰요. 땅과 똑같이 하면 몸통이 더 두꺼워져야 해요.`,
       scene:S=>{ const k=cl((S.pc-OUT)/62,0,1), g=S.op/100*70*Math.PI/180, B=[tube(0,-20,{w:230,puff:Math.round(k*20)/20,air:`rgb(${Math.round(150+70*k)},${Math.round(172+60*k)},${Math.round(196+52*k)})`}),part("fanO","eng",-245,-20,{a:Math.round(S.a)%360,n:10,z:20}),part("bar","pb",240,60,{h:S.pc*1.7,m:S.pc>=69&&S.pc<=82?"green":"sun"}),box("vb",-90,84,18,52,12,7,{tone:"dark"}),rod("vg",[-88,18],[-88+Math.cos(g)*50,18-Math.sin(g)*50],{width:7,y:84,t:12,tone:"bad"})];
         return {B:B.filter(b=>b.id!=="vb"),W:[{...arrow([[-215,30,95],[-130,30,95]],"sun"),over:1},{over:1,arrow:1,tone:"acc thick",p:[[-62,100,14],[-62-S.op*.2,100,2-S.op*.5]]},{over:1,tone:"mute",p:[[200,95,127],[380,95,127]]}],L:[pill("i",-245,-20,130,-24,"엔진이 누른 공기","sun"),pill("o",-62-S.op*.2,100,2-S.op*.5,24,"나가는 공기"),pill("p",240,60,S.pc*1.7,-24,`${num(S.pc)}kPa`,S.pc>=69&&S.pc<=82?"ok":"sun"),pill("q",404,95,127,0,"목표","mute")],V:[[240,60,190],[430,95,127],[-300,0,150],[-62,100,-60]]}; }},
      {n:"둥근 몸통",k:"직접 해보기",h:"둥글면 얇은 벽으로도 버텨요",legend:"벽이 같은 재료일 때 필요한 두께의 어림값이에요. 부푼 모양은 크게 키워 그렸어요.",
       b:`<p>안쪽 공기가 벽을 밖으로 밀어요. 풍선이 둥근 것처럼, <b>둥근 벽</b>은 힘을 고르게 나눠 당기기만 하면 돼요.</p>`,
       c:S=>ctl(picks("몸통 모양","sq",["둥근 몸통","네모난 몸통"],S.sq)+range("안팎 압력 차","dp",S.dp,0,60,5,S.dp+"kPa","없음","11km 높이쯤"))+`<p>${!S.dp?"땅에서는 안팎이 같아서 벽을 미는 힘이 없어요.":S.sq?`평평한 벽은 가운데가 휘고 모서리가 꺾이려 해요. 버티려면 <b>${num(flat(S.dp)/round(S.dp))}배</b>나 두꺼워야 해요.`:`고르게 당겨질 뿐이라 <b>${round(S.dp).toFixed(1)}mm</b>면 돼요. 음료수 캔이 얇아도 단단한 것과 같아요.`}</p>`,
       r:`진짜 몸통은 얇은 판 안쪽에 둥근 뼈대와 긴 막대를 촘촘히 대어 함께 버텨요.`,
       scene:S=>{ const k=S.dp/60, x=20, X=x-90+90, t=tube(-70,0,{sq:S.sq,puff:k,ppl:3,w:150}), W=[], L=[], cz=95; if(S.dp) for(let i=0;i<8;i++){ const a=(i*45+(S.sq?0:22.5))*Math.PI/180, r0=58,r1=r0+8+k*28; if(S.sq&&i%2) continue; W.push(arrow([[7,Math.cos(a)*r0,cz+Math.sin(a)*r0],[7,Math.cos(a)*r1,cz+Math.sin(a)*r1]],"bad",0)); } const th=S.dp?(S.sq?flat(S.dp):round(S.dp)):.6;
         const pl=box("th",215-th,-60,0,Math.max(2,th*2),120,110,{tone:S.sq&&S.dp?"bad":"acc"}); L.push(pill("tl",215,0,110,-34,S.dp?`벽 두께 ${S.sq?num(th):th.toFixed(1)}mm`:"벽 두께",S.sq&&S.dp?"bad":"sun")); if(S.sq&&S.dp>15) L.push(pill("cn",5,95,170,-28,"모서리가 꺾여요","bad")); return {B:[t,pl],W,L,V:[[-145,0,190],[270,60,0],[5,110,0]]}; }},
      {n:"열리지 않는 문",k:"직접 해보기",h:"공기가 문을 꾹 눌러 잠가요",legend:"넓이 1.6㎡인 문으로 계산했어요.",
       b:`<p>많은 비행기 문은 욕조 마개처럼 안쪽이 더 커요. 열려면 먼저 <b>안으로 당겨야</b> 하는데, 안쪽 공기가 밖으로 밀고 있어요.</p>`,
       c:S=>{ const t=diff(S.hd)*1.6/G; return ctl(range("날고 있는 높이","hd",S.hd,0,12,.5,S.hd?S.hd+"km":"땅","땅","12km"))+`<p>${S.hd===0?"안팎 기압이 같아서 손잡이를 돌리면 쉽게 열려요.":`문에 <b>${t.toFixed(1)}톤</b>이 얹힌 것과 같아요. ${t<1?"벌써 몇 사람 힘으로는 어림없어요.":t<4?"사람 힘으로는 꿈쩍도 안 해요.":"승용차 "+num(t/1.4)+"대쯤을 당기는 셈이에요."}`}</p>`; },
       r:`밖으로 여는 문도 있어요. 그런 문은 튼튼한 걸쇠와, 압력 차가 있으면 풀리지 않는 잠금장치를 둬요.`,
       scene:S=>{ const op=S.hd===0?70:0, a=pres(cabKm(S.hd)), b=pres(S.hd), w=[[40,0],[64,0],[64,52],[40,52]], B=[prism("w0",[[40,0],[64,0],[64,64],[40,46]],{y:-60,t:120}),prism("w1",[[40,226],[64,208],[64,262],[40,262]],{y:-60,t:120}),prism("dr",[[40-op,50],[64-op,68],[64-op,204],[40-op,222]],{y:-52,t:104,tone:"acc"}),box("hd",26-op,20,128,14,8,8,{tone:"sun"}),box("fl",-210,-60,-8,250,120,8,{tone:"dark thin"}),part("person","p1",-60-op*.4,20,{h:112,w:60,d:60,m:"sun"})], W=[];
         for(let i=0;i<4;i++){ const z=80+i*36; if(!op){ W.push(arrow([[36-a*1.05,52,z],[34,52,z]],"bad",0)); } if(S.hd) W.push(arrow([[70+b*1.05,52,z],[70,52,z]],"acc",0)); }
         return {B,W,L:[pill("in",-150,30,206,0,`안 ${num(a)}kPa`,"bad"),pill("ou",150,30,206,0,`밖 ${num(b)}kPa`),pill("ds",52-op,52,40,42,op?"안으로 당겨 열어요":"문이 벽에 꽉 끼었어요",op?"ok":"sun")],V:[[-210,0,0],[190,0,60],[52,0,290]]}; }},
      {n:"둥근 창문",k:"직접 해보기",h:"뾰족한 모서리에 힘이 몰려요",legend:"너비 22cm, 높이 32cm 구멍의 모서리를 간단한 식으로 어림했어요.",
       b:`<p>부푼 몸통의 벽은 옆으로 당겨져요. 창문 구멍을 만난 힘은 돌아가야 해서 <b>모서리</b>에 몰려요. 과자 봉지도 뾰족한 톱니에서 찢어져요.</p>`,
       c:S=>ctl(range("모서리 둥글기","rc",S.rc,1,11,1,S.rc+"cm","뾰족하게","둥글게"))+`<p>${S.rc<=2?`평평한 곳보다 <b>${kt(S.rc).toFixed(1)}배</b> 큰 힘이 걸려요. 금이 가기 딱 좋은 자리예요.`:S.rc<8?"둥글게 할수록 힘이 부드럽게 돌아가요.":`<b>${kt(S.rc).toFixed(1)}배</b>까지 줄었어요. 그래도 남는 몫은 둘레를 두껍게 해서 버텨요.`}</p>`,
       r:`비행기 창에는 투명한 판이 여러 겹이에요. 바깥쪽 판이 깨져도 안쪽 판이 버티게 만들어요.`,
       scene:S=>{ const s=5.2, HW=11*s, HH=16*s, r=S.rc*s, cz=125, K=kt(S.rc), W=[], B=[prism("pn",[[-170,0],[170,0],[170,250],[-170,250]],{y:-14,t:14}),prism("wd",rrect(HW,HH,r,cz),{y:.5,t:2,tone:"dark thin"})], g=10+K*2.6;
         [[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([a,b],i)=>B.push(box("g"+i,a*(HW-r*.3)-g/2,3,cz+b*(HH-r*.3)-g/2,g,1.5,g,{...WHEEL,p:circleP(20),tone:(K>5?"bad":"sun")+" thin"})));
         for(const q of [-1,1]) for(let i=0;i<5;i++){ const u=14+i*24, tgt=HH+6+(u/110)*(150-24)*.32*(.35+S.rc/16), gap=u<HH?tgt:Math.max(u,tgt), p=[]; for(let x=-166;x<=166;x+=6){ const e=cl((166-Math.abs(x))/(166-HW+r*.4),0,1), m=e*e*(3-2*e); p.push([x,5,cz+q*(u+(gap-u)*m)]); } W.push({over:1,tone:K>5?"bad":"sun",p}); }
         W.push(arrow([[-176,4,cz],[-236,4,cz]],"acc"),arrow([[176,4,cz],[236,4,cz]],"acc")); return {B,W,L:[pill("k",HW,6,cz+HH,-52,`모서리 ${K.toFixed(1)}배`,K>5?"bad":"sun"),pill("a",236,4,cz,26,"당기는 힘")],V:[[-240,0,cz],[240,0,cz],[0,0,-20]]}; }},
      {n:"쌓이는 피로",k:"직접 해보기",h:"되풀이해 부풀면 금이 자라요",legend:"1mm 흠에서 시작한 금을 간단한 식으로 키워 본 예시예요. 금은 크게 그렸어요.",
       b:`<p>철사도 여러 번 구부리면 끊어져요. 날 때마다 부풀었다 줄며 쌓이는 상처를 <b>피로</b>라고 해요.</p>`,
       c:S=>{ const m=crack(S.cr,S.look), end=S.nf>=m.tr.at(-1)[0]; return ctl(picks("창 모서리","cr",["둥글게","뾰족하게"],S.cr)+picks("점검","look",["안 함","4,000번마다"],S.look)+playBtn("fly","날고 또 날기",16))+`<p>${!end?"날 때마다 조금씩, 길어질수록 더 빨리 자라요.":m.bad?`<b>${num(m.tr.at(-1)[0])}번</b> 만에 금이 10cm까지 자랐어요.`:m.fix?`작은 금을 <b>${m.fix}번</b> 찾아 고쳐서 6만 번을 날았어요.`:`6만 번을 날아도 금이 <b>${at(m.tr,S.nf)[1].toFixed(1)}mm</b>뿐이에요.`}</p>`; },
       r:`1950년대 첫 제트 여객기 코멧의 사고는 구멍 모서리에서 자란 피로 금 때문이었어요.`,
       scene:S=>{ const m=crack(S.cr,S.look), q=at(m.tr,S.nf), mn=board("mn",240,60,180,124,m.tr.filter(v=>v[0]<=S.nf).map(v=>[v[0]/m.tr.at(-1)[0],v[1]/100]),"bad"); return {W:mn.W,B:[tube(-60,-10,{w:230,wsq:S.cr,win:4,puff:S.nf?Math.round((.5+.5*Math.sin(S.ph))*10)/10:0,crack:Math.round(cl(q[1]/100,0,1)*50)/50,ppl:3}),mn.B],L:[pill("cl",-60,95,150,-70,`금 ${q[1]<10?q[1].toFixed(1):num(q[1])}mm`,q[1]>30?"bad":"sun"),pill("ml",240,60,0,60,`${num(m.tr.at(-1)[0]/10000*10)/10}만 번까지 금의 길이`,"mute")],V:[[-175,0,215],[340,80,0]]}; }},
      {n:"산소마스크",k:"직접 해보기",h:"마스크를 쓰고, 비행기는 내려가요",legend:"하강 빠르기와 시간은 대략의 예시예요.",
       b:`<p>객실 공기가 빠지면 천장에서 마스크가 떨어져요. 11km 에서는 <b>30초에서 1분</b>이면 정신이 흐려져요. 내 마스크부터 써야 남도 도와요.</p>`,
       c:S=>{ const t=S.tm, c=cabH(t); return ctl(range("지난 시간","tm",Math.round(t),0,TEND,1,t<60?num(t)+"초":`${Math.floor(t/60)}분 ${num(t%60)}초`,"처음","5분")+GAP+playBtn("sos","시간 보내기",16))+`<p>${t<5?"객실은 2.4km 산 위와 같은 기압이에요.":c<4.2&&t<12?"공기가 빠지고 있어요. 안개가 끼고 귀가 먹먹해요.":t<12?"객실 공기가 옅어져 마스크가 <b>저절로 떨어졌어요.</b>":planeH(t)>3?"조종사는 마스크를 쓰고 <b>서둘러 내려가요.</b> 떨어지는 게 아니에요.":"3km까지 내려왔어요. 이제 마스크 없이도 숨 쉴 수 있어요."}</p>`; },
       r:`승객 마스크의 산소는 대개 12분 넘게 나와요. 숨 쉴 만한 높이까지 내려오기에 넉넉한 시간이에요.`,
       scene:S=>{ const t=S.tm, c=cabH(t), dr=t>=5&&c>4.2||t>12?1:0, on=t>16&&planeH(t)>3, T=tube(-90,0,{w:140,d:210,h:210,ppl:3,air:c>6?"#b9c6d6":"#dcecf8",pst:0}), B=[T], W=[], X=-19, ys=[-60.5,0,60.5], hz=on?122:146; if(dr) ys.forEach((y,i)=>{ B.push(prism("m"+i,[[y-11,hz],[y+11,hz],[y+8,hz-15],[y-8,hz-15]].map(v=>v),{y:0,t:6,tone:"sun"})); }); 
         const M=B.slice(1).map((b,i)=>({...box("m"+i,X+2,ys[i]-10,hz-13,7,16,13,{tone:"sun"})})); ys.forEach((y,i)=>{ if(dr) W.push({over:1,tone:"solid",p:[[X+6,y,190-Math.abs(y)*.35],[X+6,y,hz]]}); }); const Z=h=>h*17, h=planeH(t);
         return {B:[T,...M,plane("pl",215,0,.42,{z:Z(h),pit:t>12&&h>3?-9:0}),box("gd",130,-60,-6,170,120,6,{tone:"dark thin"})],W:[...W,{tone:"mute",p:[[300,0,0],[300,0,Z(11)+20]]},{tone:"sun",p:[[288,0,Z(3)],[312,0,Z(3)]]}],L:[pill("a",215,0,Z(h)+55,-26,h.toFixed(1)+"km",h>3?"":"ok"),pill("b",300,0,Z(3),0,"3km","sun"),pill("c",-90,0,210,-46,dr?(on?"마스크를 썼어요":h>3?"마스크가 내려왔어요":"숨 쉴 수 있어요"):t<5?"평소 객실":"공기가 빠져요",dr?"sun":t<5?"mute":"bad")],V:[[-160,0,250],[320,0,0],[215,0,290]]}; }},
      {n:"기내 공기",k:"직접 해보기",h:"꽁꽁 언 공기를 숨 쉴 공기로 바꿔요",legend:"200명쯤 탄 여객기를 본뜬 어림 계산이에요.",
       b:`<p>꽁꽁 언 바깥 공기를 꽉 누르면 <b>200℃ 가까이</b> 뜨거워져요. 이걸 다시 식혀 객실에 넣고, 쓰던 공기는 걸러서 절반쯤 섞어요.</p>`,
       c:S=>ctl(range("한 사람이 1분에 받는 새 공기","fr",S.fr,140,600,20,S.fr+"L","적게","많이")+GAP+playBtn("spin","공기 돌리기",16))+`<p>${wet(S.fr)<10?"공기는 아주 맑지만 <b>사막처럼 건조해요.</b> 연료도 더 들어요.":wet(S.fr)<20?"높은 하늘의 공기에는 물기가 거의 없어요. 사람 숨에서 나온 물기뿐이라 <b>건조해요.</b>":"덜 건조하지만 숨에서 나온 이산화탄소가 쌓여 답답해져요."}</p>`,
       r:`되돌리는 공기는 병원 수술실에도 쓰는 촘촘한 필터(HEPA)로 걸러요. 객실 공기는 한 시간에 20번 넘게 바뀌어요.`,
       scene:S=>{ const n=S.fr/280, B=[part("fanO","eng",-330,-60,{a:Math.round(S.a)%360,n:10,z:10}),box("pk",-150,-105,0,90,90,60,{tone:"acc",face:"식히기",fs:19}),box("ft",-150,75,0,90,80,60,{tone:"sun",face:"필터",fs:20}),tube(165,0,{w:150,d:190,h:190,ppl:4})], f=(k,d,t)=>({n:Math.max(1,Math.round(k)),dur:d,tone:t});
         return {B,W:[{p:[[-310,-60,20],[-160,-60,20]],tone:"road",flow:f(2*n,1.4/n,"bad")},{p:[[-52,-60,30],[82,-60,30]],tone:"road",flow:f(2*n,1.4/n,"acc")},{p:[[90,112,8],[-52,112,8]],tone:"road",flow:f(2,1.6,"sun")},{p:[[-105,70,10],[-105,-6,10]],tone:"road",flow:f(1,1.2,"sun")}],L:[pill("t0",-330,-60,120,-22,"바깥 −56℃"),pill("t1",-240,-60,20,34,"약 190℃","bad"),pill("t2",-20,-75,60,30,"시원한 공기"),pill("hm",165,0,190,-44,`습도 ${num(wet(S.fr))}%`,"sun")],V:[[-390,-60,0],[245,100,0]]}; }}
    ]};
})();

const SONIC=(()=>{
  const D=Math.PI/180, cl=(v,a,b)=>Math.max(a,Math.min(b,v)), snd=t=>331.3*Math.sqrt(1+t/273.15), A11=295, mu=m=>Math.asin(Math.min(1,1/m)), kmh=v=>num(Math.round(v*3.6/10)*10);
  const plane=(id,x,y,k,o={})=>part("machine5Plane",id,x,y,{w:Math.round(300*k),d:Math.round(260*k),h:Math.round(130*k),fly:1,...o}), pill=(id,x,y,z,dy,text,tone)=>({id,x,y,z,dy,text,tone}), box=(id,x,y,z,w,d,h,o={})=>({id,x,y,z,w,d,h,...o}), arrow=(p,tone)=>({over:1,arrow:1,tone:tone+" thick",p});
  const ringH=(cx,cy,z,r,tone,a0=0,a1=360,o={})=>({tone,...o,p:seq(49,i=>{ const t=(a0+(a1-a0)*i/48)*D; return [cx+Math.cos(t)*r,cy+Math.sin(t)*r,z]; })});
  const ringX=(x,z,r,tone,o={})=>({tone,...o,p:seq(41,i=>{ const t=i/40*2*Math.PI; return [x,Math.cos(t)*r,z+Math.sin(t)*r]; })});
  const LEN=340, RT=1.25, H15=170, KM=H15/15, lag=m=>15000*Math.sqrt(m*m-1)/(m*A11), back=m=>H15/Math.tan(mu(m)), TOWN=[-190,-20,150];
  // 순항 저항: 무게와 높이가 같을 때 밀도 11km, 빠를수록 유도 저항은 줄고 소리 속도 가까이에서 충격파 저항이 치솟아요
  const cd=m=>{ const c=.5*(.82/m)**2; return .018+c*c/23.9+20*Math.max(0,m-.765)**4; }, drag=m=>cd(m)*m*m, fuel=m=>drag(m)/Math.pow(m,.6), F0=fuel(.8), burn=m=>fuel(m)/F0*100, hours=m=>1e7/(m*A11)/3600, MS=seq(11,i=>Math.round((.6+i*.035)*1000)/1000);
  const skin=m=>216.6*(1+.18*m*m)-273.15;
  return {id:"sonic",title:"소리보다 빠르게",sub:"소리를 따라잡는 순간, 공기는 비켜 줄 틈이 없어져요.",legend:"11km 높이(소리의 속도 초속 295m)에서 계산한 값이에요.",key:"음속 마하 충격파 마하 콘 소닉붐 후퇴익 천음속 항력 단열 가열 콩코드",
    init:()=>({step:0,tp:-20,t:0,m2:.6,m3:1.5,ph:0,m4:1.6,x:-330,sw:10,k:7,mh:2}), enter:S=>{ S.t=S.ph=0; S.x=-330; },
    changed:(S,k)=>{ if(k==="tp") S.t=0; if(k==="m4") S.x=-330; },
    acts:{ clap:(S,dt)=>{ if(S.t>=RT) S.t=0; S.t=Math.min(RT,S.t+dt*.4); return S.t<RT; }, wave:(S,dt)=>{ S.ph=(S.ph+dt*1.5)%1; }, fly:(S,dt)=>{ const end=TOWN[2]+back(S.m4)+60; if(S.x>=end) S.x=-330; S.x=Math.min(end,S.x+dt*95); return S.x<end; }},
    goals:[["따뜻할수록 빠른 소리",0],["앞에 촘촘히 쌓이는 물결",1],["충격파와 마하 각도",2],["땅에서 듣는 펑 소리",3],["뒤로 젖힌 날개의 비밀",4],["여객기가 고른 빠르기",5],["빠를수록 달아오르는 몸",6]],
    hud:S=>{ const s=S.step; if(s===0) return [[num(S.tp)+"℃에서",`초속 ${num(snd(S.tp))}m`,1],["20℃에서",`초속 ${num(snd(20))}m`,0]]; if(s===1) return [["빠르기","마하 "+S.m2.toFixed(2),0],["앞쪽 물결 간격",num((1-S.m2)*100)+"%",1],["뒤쪽 물결 간격",num((1+S.m2)*100)+"%",0]];
      if(s===2) return [["빠르기","마하 "+S.m3.toFixed(1),0],["원뿔이 벌어진 각도",num(mu(S.m3)/D)+"°",1],["시속",kmh(S.m3*A11)+"km",0]]; if(s===3) return [["머리 위를 지난 뒤",num(lag(S.m4))+"초",1],["그동안 간 거리",num(lag(S.m4)*S.m4*A11/1000)+"km",0]];
      if(s===4) return [["비행기","마하 0.85",0],["날개가 느끼는 빠르기","마하 "+(.85*Math.cos(S.sw*D)).toFixed(2),1]]; if(s===5){ const m=MS[S.k]; return [["연료",num(burn(m))+"%",1],["1만 km 가는 시간",hours(m).toFixed(1)+"시간",0]]; } return [["빠르기","마하 "+S.mh.toFixed(1),0],["앞쪽 온도",num(skin(S.mh))+"℃",1]]; },
    steps:[
      {n:"소리의 속도",k:"직접 해보기",h:"공기가 따뜻하면 소리도 빨라요",legend:"340m 떨어진 곳까지 바람 없이 퍼지는 소리를 계산했어요.",
       b:`<p>소리는 공기 알갱이가 옆 알갱이를 툭툭 밀며 전해져요. 따뜻하면 알갱이가 더 빨리 움직여서 소리도 빨라져요.</p>`,
       c:S=>ctl(range("윗길의 기온","tp",S.tp,-56,40,4,S.tp+"℃","높은 하늘","무더운 날")+GAP+playBtn("clap","북 치기",16))+`<p>${S.t===0?"두 길에서 같은 순간에 북을 쳐요.":S.t*Math.min(snd(S.tp),snd(20))<LEN?"물결이 귀를 향해 퍼지고 있어요.":Math.abs(S.tp-20)<3?`거의 똑같이 ${(LEN/snd(S.tp)).toFixed(2)}초 만에 들렸어요.`:`${S.tp<20?"차가운":"뜨거운"} 길은 ${(LEN/snd(S.tp)).toFixed(2)}초, 20℃ 길은 ${(LEN/snd(20)).toFixed(2)}초 걸렸어요.`}</p>`,
       r:`번개를 보고 3초 뒤에 천둥이 들리면 1km쯤 떨어진 거예요.`,
       scene:S=>{ const X0=-270, K=540/LEN, B=[], W=[], L=[]; [[-95,S.tp,0],[95,20,1]].forEach(([y,t,i])=>{ const r=snd(t)*S.t*K, got=r>=540; B.push(box("ln"+i,-310,y-52,-8,640,104,8,{tone:"dark thin"}),box("dr"+i,X0-26,y-26,0,52,52,44,{...CYL,tone:"sun"}),box("dt"+i,X0-24,y-24,44,48,48,5,{...CYL}),part("person","p"+i,X0+552,y,{h:70,w:44,d:44,m:got?"green":"acc"})); for(let j=0;j<3;j++){ const q=r-j*16; if(q>30&&q<545){ const s=Math.min(28,Math.asin(Math.min(1,46/q))/D); W.push(ringH(X0,y,20,q,i?"sun":"acc",-s,s,{over:1})); } } L.push(pill("t"+i,X0,y,49,-30,t+"℃",i?"sun":"")); if(got) L.push(pill("g"+i,X0+552,y,70,-26,`${(LEN/snd(t)).toFixed(2)}초`,"ok")); }); return {B,W,L,V:[[290,-95,110],[-270,-95,90]]}; }},
      {n:"쌓이는 물결",k:"직접 해보기",h:"앞쪽 물결이 점점 촘촘해져요",
       b:`<p>비행기는 쉬지 않고 소리 물결을 내보내요. 빨리 날수록 <b>자기가 낸 물결을 뒤쫓아</b>, 앞쪽 물결이 촘촘해져요.</p>`,
       c:S=>ctl(range("빠르기","m2",S.m2,0,.95,.05,"마하 "+S.m2.toFixed(2),"멈춤","소리만큼")+GAP+playBtn("wave","물결 내보내기",16))+`<p>${S.m2===0?"제자리에서는 물결이 모든 쪽으로 고르게 퍼져요.":S.m2<.8?`앞에서 들으면 소리가 ${(1/(1-S.m2)).toFixed(1)}배 높게 들려요. 지나가는 구급차 소리와 같아요.`:"앞쪽 물결이 거의 포개져요. 앞의 공기는 비행기가 오는 걸 늦게야 알아채요."}</p>`,
       r:`소리의 속도를 1로 놓은 빠르기를 마하라고 해요. 마하 0.5는 소리의 절반이에요.`,
       scene:S=>{ const st=46, x=S.m2*90, W=[]; for(let i=0;i<6;i++){ const r=(i+S.ph)*st; if(r>8&&r<=260) W.push(ringH(x-S.m2*r,0,60,r,S.m2>=.8?"sun":"acc")); } return {B:[plane("pl",x-26,0,.4,{z:60-26})],W,L:[pill("f",x+260*(1-S.m2),0,60,-28-8,"앞쪽 "+num((1-S.m2)*100)+"%","sun"),pill("b",x-260*(1+S.m2),0,60,-28,"뒤쪽 "+num((1+S.m2)*100)+"%","mute")],V:[[265,0,60],[-420,0,60],[0,260,60],[0,-260,60]]}; }},
      {n:"충격파",k:"직접 해보기",h:"물결이 포개져 원뿔이 돼요",
       b:`<p>소리보다 빠르면 물결을 앞질러요. 뒤에 남은 물결들이 한 줄로 포개져 세게 눌린 공기 벽, <b>충격파</b>가 돼요.</p>`,
       c:S=>ctl(range("빠르기","m3",S.m3,1,3,.1,"마하 "+S.m3.toFixed(1),"소리만큼","세 배")+GAP+playBtn("wave","물결 내보내기",16))+`<p>${S.m3===1?"딱 소리만큼 빠르면 모든 물결이 코앞에 납작하게 쌓여요.":`원뿔의 각도는 <b>${num(mu(S.m3)/D)}°</b>예요. ${S.m3<1.6?"빨라질수록 더 뾰족해져요.":"빠른 배가 만드는 뾰족한 물살과 닮았어요."}`}</p>`,
       r:`각도의 사인값이 1 ÷ 마하예요. 그래서 사진 속 원뿔 각도만 재도 총알의 빠르기를 알 수 있어요.`,
       scene:S=>{ const st=38, x=190, z=120, a=mu(S.m3), W=[]; for(let i=0;i<7;i++){ const r=(i+S.ph)*st, c=x-S.m3*r; if(r>8&&c>-330&&r<235) W.push(ringH(c,0,z,r,"acc")); } const L0=Math.min(500,200/Math.max(.05,Math.sin(a))), e=[x-Math.cos(a)*L0,Math.sin(a)*L0]; for(const s of [1,-1]) W.push({over:1,tone:"bad thick",p:[[x,0,z],[e[0],s*e[1],z]]}); if(S.m3>1) for(const s of [70,150,240,340,440]){ const r=s*Math.tan(a); if(r<175) W.push(ringX(x-s,z,r,"bad")); }
         return {B:[plane("pl",x-54,0,.36,{z:z-24,swp:45})],W,L:[pill("an",x-120,120*Math.tan(Math.min(a,1.1))+16,z,34,S.m3===1?"납작한 벽":`${num(a/D)}°`,"bad"),pill("wv",-190,-215,z,0,"소리 물결","mute")],V:[[210,0,z],[-330,0,z],[0,235,z],[0,-235,z]]}; }},
      {n:"펑 소리",k:"직접 해보기",h:"비행기가 지나간 한참 뒤에 들려요",legend:"15km 높이에서 곧게 날 때예요. 높이에 따른 기온 차이는 빼고 계산했어요.",
       b:`<p>원뿔의 끝자락은 땅을 쓸며 따라와요. 그 선이 지나가는 순간 <b>펑!</b> 하고 들려요. 이 소리를 <b>소닉붐</b>이라고 해요.</p>`,
       c:S=>ctl(range("빠르기","m4",S.m4,1.2,2.4,.1,"마하 "+S.m4.toFixed(1),"느리게","빠르게")+GAP+playBtn("fly","날아가기",16))+`<p>${S.x<=-330?"세 마을이 언제 소리를 들을까요?":S.x-back(S.m4)>=TOWN[2]?"세 마을이 <b>차례로</b> 들었어요. 소리 벽을 넘을 때 한 번만 나는 게 아니에요.":"비행기가 머리 위를 지나도 아직 조용해요. 원뿔이 닿아야 들려요."}</p>`,
       r:`앞머리와 꼬리에서 충격파가 하나씩 생겨서 “펑펑” 두 번으로 들리기도 해요. 그래서 육지 위 초음속 여객 비행을 막는 나라가 많았어요.`,
       scene:S=>{ const g=back(S.m4), f=S.x-g, z=H15+20, B=[box("gd",-330,-70,-8,760,140,8,{tone:"dark thin"}),plane("pl",cl(S.x,-330,450)-22,0,.4,{z:z-26,swp:45})], L=[], W=[]; TOWN.forEach((x,i)=>{ const hit=f>=x, now=hit&&f<x+34; B.push(box("hs"+i,x-20,0,0,40,36,30,{tone:hit?"sun":""}),prism("rf"+i,[[x-25,30],[x+25,30],[x,52]],{y:-4,t:44,tone:"bad"})); if(now) L.push(pill("b"+i,x,18,52,-26,"펑!","bad")); else if(hit) L.push(pill("b"+i,x,18,52,-26,"들었어요","ok")); });
         const xe=Math.max(f,-330), ze=20+ (f<-330?(H15)*(1-(S.x+330)/g):0)-20; W.push({over:1,tone:"bad thick",p:[[S.x,0,z],[xe,0,Math.max(0,ze)]]}); if(f>-330) W.push({over:1,tone:"bad",p:[[f+10,-70,2],[f,0,2],[f-10,70,2]].map((q,i)=>i===1?q:[f-14,q[1],2])}); return {B,W,L,V:[[-330,0,250],[450,0,250],[430,70,0]]}; }},
      {n:"젖힌 날개",k:"직접 해보기",h:"젖힌 날개는 바람을 덜 느껴요",legend:"윗면이 음속을 넘기 시작하는 때를 마하 0.72로 놓은 어림 계산이에요.",
       b:`<p>날개는 앞날과 <b>직각으로</b> 오는 바람만 느껴요. 젖히면 바람의 일부가 날개를 따라 옆으로 흘러, 더 느리게 나는 셈이 돼요.</p>`,
       c:S=>{ const n=.85*Math.cos(S.sw*D); return ctl(range("날개를 젖힌 각도","sw",S.sw,0,45,1,S.sw+"°","곧게","많이"))+`<p>${n>.725?`윗면에서 공기가 더 빨라져 소리를 넘고, <b>날개 위에 충격파</b>가 생겨 저항이 커져요.`:S.sw<=38?"날개 위 충격파가 거의 사라졌어요. 빠른 여객기는 대개 25~35°쯤이에요.":"더 빨리 날 수 있지만, 느릴 때 뜨는 힘이 약해져서 뜨고 내리기가 어려워져요."}</p>`; },
       r:`볼록한 윗면을 지나는 공기는 비행기보다 빨라요. 그래서 마하 1이 되기 전에도 충격파가 생겨요.`,
       scene:S=>{ const k=1.15, z=50, n=.85*Math.cos(S.sw*D), sh=n>.725, sw=Math.tan(S.sw*D), y=95*k, x=(38-81*sw)*k, a=S.sw*D, L0=125, W=[], q=z+130*k/2; W.push(arrow([[x+L0+8,y,q],[x+8,y,q]],"acc")); const nx=L0*Math.cos(a)*Math.cos(a), ny=-L0*Math.cos(a)*Math.sin(a); if(S.sw>3) W.push(arrow([[x+8+nx,y-ny*-1*-1,q],[x+8,y,q]],"sun"),{over:1,arrow:1,tone:"mute",p:[[x+8+L0,y,q],[x+8+nx,y-ny*-1*-1,q]]});
         if(sh) for(const s of [1,-1]) W.push({over:1,tone:"bad thick",p:[[(38-(40-14)*sw-28)*k,s*40*k,q+2],[(38-(112-14)*sw-13)*k,s*112*k,q+6]]});
         return {B:[plane("pl",0,0,k,{z,swp:S.sw})],W,L:[pill("w",x+L0+8,y,q,-24,"바람 마하 0.85"),pill("n",x+8+nx,y-ny,q,S.sw>3?26:38,"날개가 느끼는 "+n.toFixed(2),"sun"),...(sh?[pill("s",(38-86*sw-18)*k,-100*k,q+6,-30,"충격파","bad")]:[])],V:[[180,150,q],[-160,-150,q],[0,0,230]]}; }},
      {n:"딱 좋은 빠르기",k:"직접 해보기",h:"여객기는 왜 마하 0.85쯤일까요?",legend:"같은 높이와 무게로 나는 간단한 모형이에요. 연료는 마하 0.8일 때를 100%로 놓았어요.",
       b:`<p>느리면 오래 걸리고, 소리에 너무 가까우면 충격파 때문에 연료가 치솟아요. 막대는 <b>같은 거리</b>를 가는 데 드는 연료예요.</p>`,
       c:S=>{ const m=MS[S.k]; return ctl(range("빠르기","k",S.k,0,10,1,"마하 "+m.toFixed(2),"느리게","소리 가까이"))+`<p>${m<.74?`연료는 ${num(burn(m))}%인데 1만 km에 ${hours(m).toFixed(1)}시간이 걸려요. 느리다고 더 아끼지도 못해요.`:m<=.86?"연료도 시간도 알맞은 자리예요. 큰 여객기는 대개 마하 0.78~0.85로 날아요.":`${(hours(.8)-hours(m)).toFixed(1)}시간 빨라지는 대신 연료가 <b>${num(burn(m))}%</b>로 늘어요.`}</p>`; },
       r:`초음속 여객기 콩코드는 승객 한 명당 연료를 훨씬 많이 썼어요. 2003년에 마지막으로 날았어요.`,
       scene:S=>{ const v=MS.map(burn), B=chart(v,{x:-250,sp:50,w:36,d:60,unit:.72,id:"f",y:60,tone:i=>i===S.k?"sun":v[i]>125?"bad":"acc"}), x=B[S.k].x+18; return {B:[...B,plane("pl",x-10,-120,.42,{z:80+S.k*4,swp:30})],L:[above(B[S.k],`연료 ${num(v[S.k])}%`,{tone:"sun"}),pill("m0",-250,95,0,26,"0.60","mute"),pill("m1",250,95,0,26,"0.95","mute")],V:[[250,60,v.at(-1)*.72+20],[-250,-120,150]]}; }},
      {n:"달아오르는 몸",k:"직접 해보기",h:"빠르면 공기가 눌려 뜨거워져요",legend:"바깥이 영하 56℃일 때, 앞쪽 표면 온도를 식으로 어림했어요.",
       b:`<p>앞에서 꽉 눌린 공기는 뜨거워져요. 자전거 펌프가 따뜻해지는 것과 같아요. 온도는 <b>빠르기의 제곱</b>만큼 올라가요.</p>`,
       c:S=>{ const t=skin(S.mh); return ctl(range("빠르기","mh",S.mh,.4,3.2,.1,"마하 "+S.mh.toFixed(1),"느리게","아주 빠르게"))+`<p>${S.mh<1.2?`표면은 ${num(t)}℃예요. 바깥이 워낙 추워서 아직 차가워요.`:t<130?`바깥은 영하 56℃인데 표면은 <b>${num(t)}℃</b>예요. 알루미늄으로도 버틸 수 있어요.`:`<b>${num(t)}℃</b>예요. 보통 알루미늄은 약해져서 티타늄 같은 재료를 써야 해요.`}</p>`; },
       r:`마하 2로 난 콩코드는 뜨거워져 늘어나는 만큼 몸길이가 날 때 20cm쯤 길어졌다고 해요.`,
       scene:S=>{ const t=skin(S.mh), q=cl((t+20)/360,0,1), hh=v=>Math.max(4,(v+60)*.42), m=t>130?"bad":t>0?"sun":"acc"; return {B:[plane("pl",-70,-20,1.02,{z:55,swp:48,heat:Math.round(q*50)/50}),box("tb",232,42,0,36,36,hh(t),{...CYL,tone:m}),box("tg",226,36,0,48,48,hh(360),{...CYL,tone:"ghost"})],W:[...seq(3,i=>({over:1,arrow:1,tone:q>.4?"bad":"acc",p:[[150+S.mh*22,-60+i*40,120],[108,-60+i*40,120]]})),{over:1,tone:"mute",p:[[218,84,hh(130)],[282,84,hh(130)]]}],L:[pill("t",250,60,hh(360),-26,`${num(t)}℃`,m==="acc"?"":m),pill("al",282,84,hh(130),0,"알루미늄 130℃쯤","mute")],V:[[250,60,205],[340,84,80],[-230,-20,60]]}; }}
    ]};
})();
