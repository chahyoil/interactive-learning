"use strict";
/* ═════════ 1장 바다를 지킨 배 ═════════ */
{ // ───── 새 부품: heritage1Boat(배 단면과 바다) · heritage1Ship(배 전체) · heritage1Rocket(풍선과 막대 달린 통) ─────
  const WOOD=[206,160,106], INN=[170,126,80], clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), f1=v=>v.toFixed(1);
  const shade=(c,n)=>{ const b=clamp(.66+.36*n[2]+.14*n[1]-.16*n[0],.42,1.1); return `rgb(${c.map(v=>Math.min(255,Math.round(v*b)))})`; };
  const norm=a=>{ const [p,q,r]=a, u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]], v=[r[0]-p[0],r[1]-p[1],r[2]-p[2]], n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], L=Math.hypot(...n)||1; return n.map(x=>x/L); };
  // 면 하나. ctr에서 멀어지는 쪽을 보는 면만 그려요(inv면 ctr 쪽을 보는 안쪽 면).
  const face=(a,ctr,c,o="",inv)=>{ let n=norm(a); const m=[0,1,2].map(i=>a.reduce((s,p)=>s+p[i],0)/a.length); if(n[0]*(m[0]-ctr[0])+n[1]*(m[1]-ctr[1])+n[2]*(m[2]-ctr[2])<0) n=n.map(x=>-x); if(inv) n=n.map(x=>-x); return n[0]+n[1]+n[2]>.03?pg(a,shade(c,n),o):""; };
  const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  // 바다: 위쪽 물면(구멍은 배가 물에 닿는 자리)과 앞쪽 두 면
  const sea=(w,d,bed,wl,hole,a=.3)=>{ if(wl<=bed+1) return ""; const lp=r=>"M"+pts(r.map(([x,y])=>P(x,y,wl)))+"Z";
    return `<path class="n" fill-rule="evenodd" d="${lp([[0,0],[w,0],[w,d],[0,d]])}${hole?lp(hole):""}" style="fill:rgba(104,172,230,${a})"/>`+pg([[0,d,wl],[w,d,wl],[w,d,bed],[0,d,bed]],`rgba(76,142,210,${a+.1})`,NOL)+pg([[w,d,wl],[w,0,wl],[w,0,bed],[w,d,bed]],`rgba(52,112,188,${a+.18})`,NOL)+line([[0,d,wl],[w,d,wl],[w,0,wl]],"rgba(255,255,255,.85)",1.8)+(hole?line([...hole,hole[0]].map(([x,y])=>[x,y,wl]),"rgba(255,255,255,.8)",1.4):""); };
  const mud=(w,d,bed)=>{ let s=cube(0,0,0,w,d,bed,["#b4a082","#92805f","#76654d"]); for(let i=0;i<7;i++){ const x=w*(.08+.13*i), y=d*(.15+.11*((i*3)%7)); s+=line([[x,y,bed],[x+16,y+5,bed]],"rgba(70,52,34,.4)",1.6); } return s; };

  // ── 배 단면 ──
  ART.heritage1Boat=(w,d,h,o)=>{
    const k=o.k||1, B=(o.bm||110)*k, hh=(o.hh||42)*k, bed=6, wl=o.wl??bed+10, bot=o.bot?1:0, tb=5*k, t=5*k, yc=d/2, x0=w*.1, x1=w*.9, zb=Math.max(bed,wl-(o.dr||0)), an=(o.ln||0)*Math.PI/180, ca=Math.cos(an), sa=Math.sin(an);
    const O=bot?[[0,0],[B*.36,B*.36*.4663],[B/2,hh],[-B/2,hh],[-B*.36,B*.36*.4663]]:[[-B*.4,0],[B*.4,0],[B/2,hh],[-B/2,hh]];
    const I=O.map(([y,z])=>[y*(B-2*t)/B,hh-(hh-z)*(hh-tb)/hh]);
    const T=([y,z])=>[yc+y*ca+z*sa,zb-y*sa+z*ca], at=(x,p)=>[x,...T(p)], ctr=[(x0+x1)/2,...T([0,hh*.5])], cav=[(x0+x1)/2,...T([0,hh*.7])];
    const isTop=(p,q)=>Math.abs(p[1]-hh)<.01&&Math.abs(q[1]-hh)<.01;
    let s=mud(w,d,bed);
    s+=pg(I.map(p=>at(x0,p)),"rgb(138,98,60)");
    I.forEach((p,i)=>{ const q=I[(i+1)%I.length]; if(!isTop(p,q)) s+=face([at(x0,p),at(x1,p),at(x1,q),at(x0,q)],cav,INN,"",1); });
    s+=pg([at(x0,O[3]),at(x1,O[3]),at(x1,I[3]),at(x0,I[3])],"rgb(222,182,128)");
    // 안쪽 칸의 폭(국소 높이 z에서)
    const span=z=>{ const ys=[]; I.forEach((p,i)=>{ const q=I[(i+1)%I.length]; if((p[1]-z)*(q[1]-z)<0) ys.push(p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1])); }); return ys.length>1?[Math.min(...ys),Math.max(...ys)]:[-B*.3,B*.3]; };
    const ph=(o.ph||50)*k;
    const men=(n,z,hgt,c,xs,sp)=>{ const L=[]; for(let i=0;i<n;i++){ const row=Math.floor(i/5), col=i%5, y=(col-(Math.min(5,n-row*5)-1)/2)*sp, x=xs-row*24*k, [X,Y,Z]=at(x,[y,z]); L.push([X+Y,man(X,Y,Z,hgt,c)]); } return L.sort((a,b)=>a[0]-b[0]).map(v=>v[1]).join(""); };
    const bx=(xa,xb,ya,yb,za,zb2,c)=>{ const cc=[(xa+xb)/2,...T([(ya+yb)/2,(za+zb2)/2])], q=(x,y,z)=>at(x,[y,z]); return [[q(xa,ya,zb2),q(xb,ya,zb2),q(xb,yb,zb2),q(xa,yb,zb2)],[q(xa,yb,zb2),q(xb,yb,zb2),q(xb,yb,za),q(xa,yb,za)],[q(xb,yb,zb2),q(xb,ya,zb2),q(xb,ya,za),q(xb,yb,za)]].map(f=>face(f,cc,c)).join(""); };
    // 짐
    const cg=Math.min(12,o.cg||0); let c3=""; for(let n=0;n<cg;n++){ const col=n%3, row=Math.floor(n/3)%2, lay=Math.floor(n/6), y=(col-1)*B*.24; c3+=bx(x1-34*k-row*30*k,x1-10*k-row*30*k,y-11*k,y+11*k,tb+lay*17*k,tb+lay*17*k+16*k,[214,172,104]); }
    s+=c3;
    // 아래 칸 사람
    const z2=o.d2?hh*(o.z2||.52):0;
    s+=men(o.rw||0,tb,o.d2?Math.min(ph,z2-tb-3*k):ph,o.rc||"acc",x1-12*k,(o.d2?15:20)*k);
    if(o.d2){ const [yl,yr]=span(z2); s+=pg([at(x0,[yl,z2]),at(x1,[yl,z2]),at(x1,[yr,z2]),at(x0,[yr,z2])],"rgb(226,188,134)")+pg([at(x1,[yl,z2]),at(x1,[yr,z2]),at(x1,[yr,z2-3*k]),at(x1,[yl,z2-3*k])],"rgb(150,108,66)");
      s+=men(o.fw||0,z2,ph*.9,o.fc||"sun",x1-12*k,15*k); }
    // 바깥 벽
    const lines=[]; O.forEach((p,i)=>{ const q=O[(i+1)%O.length]; if(isTop(p,q)) return; const f=face([at(x0,p),at(x1,p),at(x1,q),at(x0,q)],ctr,WOOD); s+=f; if(f&&i===1) for(const u of [.34,.67]){ const a=lerp(p,q,u); s+=line([at(x0,a),at(x1,a)],"rgba(90,60,30,.55)",1.3); } });
    s+=pg([at(x0,O[2]),at(x1,O[2]),at(x1,I[2]),at(x0,I[2])],"rgb(230,192,138)");
    s+=`<path fill-rule="evenodd" d="M${pts(O.map(p=>P(...at(x1,p))))}ZM${pts(I.map(p=>P(...at(x1,p))))}Z" style="fill:rgb(226,186,132)"/>`;
    // 물과 닿는 자리
    const ys=[]; O.forEach((p,i)=>{ const q=O[(i+1)%O.length], a=T(p), b=T(q); if((a[1]-wl)*(b[1]-wl)<0) ys.push(a[0]+(b[0]-a[0])*(wl-a[1])/(b[1]-a[1])); });
    const hole=ys.length>1?[[Math.max(0,x0-hh),Math.min(...ys)],[x1,Math.min(...ys)],[x1,Math.max(...ys)],[Math.max(0,x0-hh),Math.max(...ys)]]:null;
    return s+sea(w,d,bed,wl,hole);
  };
  SIZE.heritage1Boat=[300,190,170];

  // ── 배 전체(위에서 비스듬히) ──
  ART.heritage1Ship=(w,d,h,o)=>{
    const ln=o.ln||w*.78, bm=o.bm||d*.3, hh=o.hh||26, wl=o.wl??16, zb=o.zb??wl-8, hd=(o.hd||0)*Math.PI/180, cs=Math.cos(hd), sn=Math.sin(hd), cx=w/2, cy=d/2, half=bm/2;
    const T=(s,p,z)=>[cx+s*cs-p*sn,cy+s*sn+p*cs,z];
    const PR=[[0,.74],[.07,.92],[.22,1],[.7,1],[.84,.84],[.94,.5],[1,.08]];
    const ring=sc=>[...PR.map(([a,b])=>[(a-.5)*ln,b*half*sc]),...PR.slice().reverse().map(([a,b])=>[(a-.5)*ln,-b*half*sc])];
    const zt=zb+hh, top=ring(1).map(([s,p])=>T(s,p,zt)), bot=ring(.8).map(([s,p])=>T(s,p,zb)), ctr=T(0,0,zb+hh/2);
    const sideP=cs-sn>=0?1:-1;   // 눈에 보이는 쪽 옆면
    const blk=(s0,s1,p0,p1,z0,z1,c,op="")=>{ const q=(s,p,z)=>T(s,p,z), cc=T((s0+s1)/2,(p0+p1)/2,(z0+z1)/2); return [[q(s0,p0,z1),q(s1,p0,z1),q(s1,p1,z1),q(s0,p1,z1)],[q(s0,p0,z0),q(s1,p0,z0),q(s1,p0,z1),q(s0,p0,z1)],[q(s0,p1,z0),q(s1,p1,z0),q(s1,p1,z1),q(s0,p1,z1)],[q(s0,p0,z0),q(s0,p1,z0),q(s0,p1,z1),q(s0,p0,z1)],[q(s1,p0,z0),q(s1,p1,z0),q(s1,p1,z1),q(s1,p0,z1)]].map(f=>face(f,cc,c,op)).join(""); };
    const WD=o.cl||WOOD;
    const oar=(side)=>{ let r=""; const n=o.oars||0, ph=(side>0?o.pr:o.pl)??(o.ph||0); for(let i=0;i<n;i++){ const s=(n>1?(i/(n-1)-.5)*ln*.54:0)+ln*.02, a=T(s,side*half*.86,zb+hh*.78), b=T(s+ph*ln*.06,side*(half+bm*.62),wl-1), e=T(s+ph*ln*.07,side*(half+bm*.82),wl-1); r+=line([a,b],"#6b4a2b",3.2)+line([b,e],"#c79a5d",5.5); } return r; };
    let s="";
    if(o.oars) s+=oar(-sideP);
    // 배 몸통
    const lines=[];
    top.forEach((a,i)=>{ const j=(i+1)%top.length, f=face([a,top[j],bot[j],bot[i]],ctr,WD); s+=f; if(f) for(const u of [.34,.67]) lines.push(line([lerp(a,bot[i],u),lerp(top[j],bot[j],u)],"rgba(90,60,30,.5)",1.2)); });
    s+=lines.join("");
    s+=pg(top,"rgb(226,188,134)");
    for(let i=1;i<9;i++){ const a=(i/9-.5)*ln, f=a/ln+.5, pw=half*(f<.22?.74+.26*f/.22:f>.7?1-.9*(f-.7)/.3:1)*.95; s+=line([T(a,-pw,zt),T(a,pw,zt)],"rgba(110,76,40,.38)",1.1); }
    s+=line([...top,top[0]],"#7c5a34",2);
    // 용머리
    if(o.hdn) s+=blk(ln/2-2,ln/2+hh*.9,-half*.2,half*.2,zt-hh*.4,zt+hh*.45,[116,156,126])+blk(ln/2+hh*.5,ln/2+hh*1.25,-half*.15,half*.15,zt-hh*.1,zt+hh*.3,[96,140,108]);
    // 사람
    const cut=o.cut?'opacity=".3"':"", rc=o.roof&&!o.cut;   // rc: 막힌 지붕이면 안쪽 사람은 안 보여요
    let mm=(o.men||[]).map(([a,b,c,zl,hg])=>{ const [X,Y,Z]=T(a*ln/2,b*half*.8,zl?zt:zb+hh*.28); return [X+Y,man(X,Y,Z,hg||34,c||"acc")]; }).sort((u,v)=>u[0]-v[0]);
    if(!rc) s+=mm.map(v=>v[1]).join("");
    // 지붕
    if(o.roof){ const pr=half*.9, rh=o.rh||hh*1.1, r=o.roof, prof=r===1?seq(7,i=>[pr*Math.cos(Math.PI*i/6),rh*Math.sin(Math.PI*i/6)]):r===2?[[pr,0],[pr*.92,rh*.5],[-pr*.92,rh*.5],[-pr,0]]:[[pr,0],[pr*.5,rh*.95],[-pr*.5,rh*.95],[-pr,0]];
      const sa=-ln*.3, sb=ln*.3, c=o.iron?[148,160,174]:[156,116,74], rcx=T((sa+sb)/2,0,zt+rh*.4), q=(a,p)=>T(a,p[0],zt+p[1]);
      if(o.cut) s+=pg([q(sa,prof[0]),q(sb,prof[0]),q(sb,prof.at(-1)),q(sa,prof.at(-1))],"rgb(120,88,56)");
      prof.forEach((p,i)=>{ if(i===prof.length-1) return; const n=prof[i+1]; s+=face([q(sa,p),q(sb,p),q(sb,n),q(sa,n)],rcx,c,cut); });
      s+=face(prof.map(p=>q(sb,p)),rcx,c,cut)+face(prof.map(p=>q(sa,p)),rcx,c,cut);
      if(o.spk) for(let i=0;i<7;i++) for(const pp of [-.5,0,.5]){ const a=sa+(i+.5)*(sb-sa)/7, p=pp*pr, zr=o.roof===1?rh*Math.sqrt(Math.max(0,1-pp*pp)):o.roof===2?rh*.5:rh*(1-Math.abs(pp)*1.05); s+=pg([T(a-3,p,zt+zr),T(a+3,p,zt+zr),T(a,p,zt+zr+9)],"#c9d2dc"); }
    }
    if(o.oars&&sideP) s+=oar(sideP);
    if(o.wk) for(const sd of [-1,1]) s+=line(seq(6,j=>T(-ln/2-j*16,sd*(half*.74+j*9*o.wk),wl+.5)),"rgba(255,255,255,.85)",2);
    const hole=ring(.9).map(([a,b])=>{ const t=T(a,b,0); return [t[0],t[1]]; });
    return s+(o.ns?"":sea(w,d,0,wl,hole,.28));
  };
  SIZE.heritage1Ship=[240,240,80];

  // ── 풍선과 막대 달린 통 (화면 위에 그린 그림) ──
  ART.heritage1Rocket=(w,d,h,o)=>{
    const [X,Y]=P(w/2,d/2,h*.4), fl=o.fl||0, q=v=>v.toFixed(1);
    if(o.kd===1){ const a=o.ar??1, rx=12+24*a, ry=9+17*a; let s=`<g transform="translate(${q(X)} ${q(Y)}) rotate(30)"><ellipse cx="0" cy="0" rx="${q(rx)}" ry="${q(ry)}" style="fill:#e5573f"/><ellipse class="n" cx="${q(-rx*.2)}" cy="${q(-ry*.35)}" rx="${q(rx*.42)}" ry="${q(ry*.22)}" style="fill:rgba(255,255,255,.4)"/><path d="M${q(-rx)} 0l-9 -5v10z" style="fill:#c9402c"/>`;
      const hl=o.hl||1; if(fl>0) for(let i=0;i<3;i++) s+=`<path class="i" d="M${q(-rx-10)} ${(i-1)*6}q-10 -4 -20 0t-20 0" style="fill:none;stroke:#7cc4ff;stroke-width:${(1.4+hl*.8).toFixed(1)};opacity:${(.9-i*.12).toFixed(2)}"/>`;
      return s+"</g>"; }
    const tl=o.tb||64, tw=17, st=o.st??0, an=o.an||0, top=-tl*.55, bt=tl*.45; let s=`<g transform="translate(${q(X)} ${q(Y)}) rotate(${an})">`;
    if(fl>0) s+=`<path class="n led l1" d="M${-tw*.4} ${q(bt)}q${-tw*.1} ${q(10+26*fl)} ${tw*.4} ${q(18+34*fl)}q${tw*.5} ${q(-18-34*fl)} ${tw*.4} ${q(-18-34*fl)}z" style="fill:#ffb347"/><path class="n led l0" d="M${-tw*.2} ${q(bt)}q0 ${q(8+16*fl)} ${tw*.2} ${q(12+22*fl)}q${tw*.2} ${q(-12-22*fl)} ${tw*.2} ${q(-12-22*fl)}z" style="fill:#fff1a8"/>`;
    if(st>0){ const x=tw/2+3; s+=`<rect x="${q(x-1.6)}" y="${q(top+10)}" width="3.2" height="${q(bt-top-10+st)}" rx="1.6" style="fill:#b98a54"/>`; if(o.fn){ const fy=bt+st; s+=`<path d="M${q(x)} ${q(fy)}l-12 ${q(o.fn*.5)}l12 -${q(o.fn*.18)}l12 ${q(o.fn*.18)}z" style="fill:#e8d5a8"/>`; } }
    s+=`<rect x="${-tw/2}" y="${q(top)}" width="${tw}" height="${q(bt-top)}" rx="3" style="fill:#f1e4c4"/><rect class="n" x="${q(tw*.12)}" y="${q(top)}" width="${q(tw*.38)}" height="${q(bt-top)}" style="fill:rgba(160,120,60,.28)"/>`;
    for(const u of [.3,.7]) s+=`<path class="i" d="M${-tw/2} ${q(top+(bt-top)*u)}h${tw}" style="stroke:#b8914f;stroke-width:2.2"/>`;
    s+=`<path d="M${-tw/2} ${q(top)}l${tw/2} -15l${tw/2} 15z" style="fill:#c9553f"/>`;
    if(o.cp!==undefined) s+=`<path d="M${-tw/2-16} ${q(o.cp)}l8 -8l8 8l-8 8z" style="fill:#7cc4ff"/>`;
    s+=`<circle cx="${-tw/2-8}" cy="0" r="7" style="fill:#fff"/><path class="n" d="M${-tw/2-8} -7a7 7 0 0 1 0 14z" style="fill:#23211d"/>`;
    return s+"</g>"; };
  SIZE.heritage1Rocket=[70,70,150];
}
const FLATHULL=(()=>{
  // 예시 배: 길이 12m, 빈 배 8톤, 높이 1.2m. 사람 한 명 60kg. 1m = 34px
  const RHO=1.025, L=12, M0=8, PP=.06, HH=1.2, BT=3.5, K=34, CH=Math.tan(25*Math.PI/180), K1=BT*.36*CH;
  const width=(bot,z)=>bot?(z<K1?2*z/CH:BT*.72+(BT-BT*.72)*(z-K1)/(HH-K1)):BT*.8+BT*.2*z/HH;
  const area=(bot,d)=>{ let a=0; for(let i=0;i<80;i++) a+=width(bot,(i+.5)*d/80)*d/80; return a; };
  const draft=memo((bot,m,rho)=>{ const v=m/rho/L; let lo=0,hi=2; for(let i=0;i<36;i++){ const mid=(lo+hi)/2; area(bot,mid)<v?lo=mid:hi=mid; } return (lo+hi)/2; });
  const mass=S=>M0+S.cargo+S.np*PP, cm=v=>Math.round(v*100), DEEP=[.4,.6,.9], WATER=[["강물",1],["바닷물",RHO]];
  const boat=(S,o={})=>{ const bot=o.bot??S.bot, k=o.k||1, m=o.m??mass(S), dr=draft(bot,m,o.rho??RHO), dep=o.depth??S.depth, gr=dr>=dep; return {gr,dr,b:part("heritage1Boat",o.id||"bt",o.cx??0,o.cy??0,{w:o.w||300,d:o.d||190,h:o.h||170,bot,k,wl:6+dep*K*k,dr:dr*K*k,ln:gr&&bot?25:0,cg:Math.min(10,Math.ceil(S.cargo/2.2)),rw:S.np,...o.extra})}; };
  const tag=(b,id,text,z,o={})=>({id,x:b.x+b.w/2,y:b.y+b.d/2,z,dy:-20,text,...o});
  const PIECES=["가로 보 걸치기","바닥판 깔기","나무못 박기","옆판 둘러 쌓기"], ORDER=[1,3,0,2];
  const pc=(id,x,y,z,w,d,h,tone)=>({id,x,y,z,w,d,h,tone,grow:1});
  return {id:"flat-hull",title:"바닥이 평평한 배",sub:"갯벌과 얕은 바다를 지나려고 바닥을 납작하게 만들었어요.",legend:EX,key:"한선 평저선 갯벌 물때 흘수 부력 아르키메데스",
    init:()=>({step:0,depth:1.6,bot:0,cargo:4,np:2,sh:1,hd:0,water:1,built:0,err:-1,place:0}), enter:S=>{ S.built=0; S.err=-1; },
    acts:{turn:(S,dt)=>{ const A=L*draft(S.bot,mass(S),RHO); S.hd=(S.hd+180/A*dt)%360; }, reset:S=>{ S.hd=0; },
      put:(S,t)=>{ const i=+t; if(i===ORDER[S.built]){ S.built++; S.err=-1; } else S.err=i; }, again:S=>{ S.built=0; S.err=-1; }},
    goals:[["갯벌과 물때",0],["뾰족한 바닥은 쓰러져요",1],["흘수 계산하기",2],["방향 돌리기",3],["뜨는 힘(부력)",4],["소나무 배 만드는 순서",6]],
    hud:S=>{ const s=S.step, m=mass(S); if(s===0||s===1){ const r=boat(S); return [["물 깊이",S.depth.toFixed(1)+"m",0],["배",r.gr?(S.bot?"쓰러짐":"앉음"):"떠 있음",1]]; }
      if(s===2){ const a=draft(0,m,RHO), b=draft(1,m,RHO); return [["평평한 배 흘수",cm(a)+"cm",0],["뾰족한 배 흘수",cm(b)+"cm",1]]; }
      if(s===3) return [["옆면 넓이",(L*draft(S.bot,mass(S),RHO)).toFixed(1)+"㎡",0],["방향",Math.round(S.hd)+"도",1]];
      if(s===4){ const r=WATER[S.water][1]; return [["배와 짐",m.toFixed(1)+"톤",0],["밀어낸 물",m.toFixed(1)+"톤",1],["흘수",cm(draft(0,m,r))+"cm",0]]; }
      if(s===5) return [["바닥 모양","평평 · 뾰족",0]]; return [["맞춘 순서",S.built+" / 4",1]]; },
    steps:[
      {n:"큰 물때",k:"직접 해보기",h:"물이 빠지면 바다 밑이 드러나요",
       b:`<p>서해는 하루에 두 번쯤 물이 크게 들고 나요. 물이 빠지면 바다 밑이 드러나는데, 그곳이 <b>갯벌</b>이에요.</p><p>배를 대 둔 포구의 물 깊이를 바꿔 보세요.</p>`,
       c:S=>{ const r=boat(S,{bot:0}); return ctl(range("물 깊이","depth",S.depth,0,3,.1,S.depth.toFixed(1)+"m","갯벌","가득"))+`<p>${r.gr?`물이 빠져서 배가 <b>갯벌에 앉았어요</b>. 바닥이 넓게 닿아서 몸이 곧게 서 있어요.`:`물이 넉넉해서 배가 떠 있어요. 물에 잠긴 깊이를 <b>흘수</b>라고 하는데, 지금 ${cm(r.dr)}cm예요.`}</p>`; },
       r:`밀물과 썰물은 12시간 25분쯤 간격으로 바뀌어요. 달이 바닷물을 끌어당겨서 생겨요.`,
       scene:S=>{ const r=boat(S,{bot:0}), wl=6+S.depth*K; return {B:[r.b],L:[tag(r.b,"t1",r.gr?"갯벌에 앉았어요":`떠 있어요 · 흘수 ${cm(r.dr)}cm`,Math.max(wl,48)+78,{tone:r.gr?"sun":"ok"}),{id:"mud",x:30,y:r.b.y+r.b.d,z:6,dy:30,text:"갯벌 바닥",tone:"mute"}]}; }},
      {n:"앉혀 보기",k:"직접 해보기",h:"바닥이 뾰족하면 쓰러져요",
       b:`<p>물이 빠지면 배는 바닥으로 앉아야 해요. 바닥 모양을 바꾸고 물을 빼 보세요.</p>`,
       c:S=>{ const r=boat(S); return ctl(picks("배 바닥","bot",["평평한 바닥","뾰족한 바닥"],S.bot)+GAP+range("물 깊이","depth",S.depth,0,3,.1,S.depth.toFixed(1)+"m","갯벌","가득"))+`<p>${!r.gr?`아직 떠 있어요. 이 배의 흘수는 ${cm(r.dr)}cm예요. 물을 더 빼 보세요.`:S.bot?`뾰족한 바닥은 한 줄로만 닿아서 <b>한쪽으로 쓰러졌어요</b>(모형에서 25도). 짐이 쏟아질 수 있어요.`:`평평한 바닥은 넓게 닿아서 <b>똑바로 서 있어요</b>. 짐을 싣고 내리기 쉬워요.`}</p>`; },
       r:`뾰족한 바닥은 깊은 바다에서 파도를 가르기 좋은 모양이에요. 쓰임이 달랐을 뿐이에요.`,
       scene:S=>{ const r=boat(S), wl=6+S.depth*K; return {B:[r.b],L:[tag(r.b,"t2",r.gr?(S.bot?"쓰러졌어요 25도":"똑바로 서 있어요"):"떠 있어요",Math.max(wl,48)+78,{tone:r.gr?(S.bot?"bad":"ok"):"mute"})]}; }},
      {n:"얕은 물",k:"직접 해보기",h:"얕은 물을 지나갈 수 있을까요?",
       b:`<p>배는 <b>자기 무게와 같은 무게의 물</b>을 밀어내며 떠요. 무거울수록 더 깊이 잠겨요.</p>`,
       c:S=>{ const m=mass(S), a=draft(0,m,RHO), v=draft(1,m,RHO), D=DEEP[S.sh], okA=a<D, okV=v<D; return ctl(range("싣는 짐","cargo",S.cargo,0,22,1,S.cargo+"톤","0톤","22톤")+GAP+picks("물 깊이","sh",DEEP.map(x=>x+"m"),S.sh))+`<p>${m.toFixed(1)}톤은 물 ${(m/RHO).toFixed(1)}㎥예요. 평평한 배는 <b>${cm(a)}cm</b>, 뾰족한 배는 <b>${cm(v)}cm</b> 잠겨요.</p><p>${okA&&okV?"둘 다 지나가요.":okA?"평평한 배만 지나가요.":"둘 다 걸려요. 짐을 내려요."}</p>`; },
       r:`사람 한 명은 60kg으로 쳤어요. 실제 배는 값이 조금 달라요.`,
       scene:S=>{ const D=DEEP[S.sh], a=boat(S,{bot:0,depth:D,k:.8,id:"fl",w:250,d:170,h:150,cy:90}), v=boat(S,{bot:1,depth:D,k:.8,id:"vv",w:250,d:170,h:150,cy:-90}), top=6+D*K*.8+64; return {B:[v.b,a.b],L:[tag(a.b,"ta",`평평 ${cm(a.dr)}cm ${a.gr?"걸려요":"지나가요"}`,top,{tone:a.gr?"bad":"ok"}),tag(v.b,"tv",`뾰족 ${cm(v.dr)}cm ${v.gr?"걸려요":"지나가요"}`,top,{tone:v.gr?"bad":"ok"})]}; }},
      {n:"방향 돌리기",k:"직접 해보기",h:"납작한 배는 잘 돌아요",legend:"옆면 넓이가 클수록 천천히 돈다고 보고 계산한 모형이에요.",
       b:`<p>물에 잠긴 옆면은 배가 돌 때 물을 붙잡는 <b>브레이크</b>예요. 평평한 배는 옆면이 작아서 머리를 돌리기 쉬워요.</p>`,
       c:S=>{ const dr=draft(S.bot,mass(S),RHO), A=L*dr, rate=180/A; return ctl(picks("배 바닥","bot",["평평한 바닥","뾰족한 바닥"],S.bot)+GAP+playBtn("turn","키 돌리기",16)+act("reset","처음 방향",1))+`<p>옆면 넓이 ${L}m × ${dr.toFixed(2)}m = <b>${A.toFixed(1)}㎡</b>. 1초에 <b>${Math.round(rate)}도</b>씩 돌아서 한 바퀴에 ${Math.round(360/rate)}초가 걸려요.</p><p>${S.bot?"넓은 옆면이 물을 붙잡아서 천천히 돌아요.":"대신 바람이나 물살에 옆으로 밀리기도 쉬워요."}</p>`; },
       scene:S=>{ const dr=draft(S.bot,mass(S),RHO), sh=part("heritage1Ship","sh",0,0,{w:230,d:230,h:70,ln:190,bm:66,hh:22,wl:22,zb:22-dr*16,hd:S.hd}); return {B:[sh],L:[{id:"hd",x:0,y:105,z:0,dy:40,text:`방향 ${Math.round(S.hd)}도`,tone:"sun"}]}; }},
      {n:"뜨는 힘",k:"직접 해보기",h:"무게와 밀어낸 물의 무게가 같아요",
       b:`<p>물이 배를 받치는 힘이 <b>부력</b>이에요. 떠 있을 때는 배와 짐의 무게가 밀어낸 물의 무게와 같아요.</p>`,
       c:S=>{ const m=mass(S), [nm,r]=WATER[S.water], dr=draft(0,m,r), top=r*L*area(0,.8)-M0-S.np*PP; return ctl(picks("물","water",WATER.map(w=>w[0]),S.water)+GAP+range("싣는 짐","cargo",S.cargo,0,22,1,S.cargo+"톤","0톤","22톤"))+`<p>${nm}에서 배와 짐 <b>${m.toFixed(1)}톤</b>이 물 ${(m/r).toFixed(1)}㎥(${m.toFixed(1)}톤)를 밀어내요. 흘수는 ${cm(dr)}cm예요.</p><p>${S.cargo>top?"흘수 80cm를 넘어 물이 넘칠 수 있어요.":`흘수 80cm까지로 정하면 짐을 ${top.toFixed(1)}톤까지 실어요.`}</p>`; },
       r:`바닷물은 소금 때문에 강물보다 무거워서, 같은 배가 바다에서 조금 더 높이 떠요.`,
       scene:S=>{ const m=mass(S), [nm,r]=WATER[S.water], dr=draft(0,m,r), bt=part("heritage1Boat","bt",-90,0,{w:260,d:170,h:150,k:.9,bot:0,wl:6+1.9*K*.9,dr:dr*K*.9,cg:Math.min(10,Math.ceil(S.cargo/2.2)),rw:S.np,ph:50}), a=part("bar","wa",150,-45,{h:Math.max(6,m*4),m:"acc",grow:1}), b=part("bar","wb",150,45,{h:Math.max(6,m*4),m:"sun",grow:1}); return {B:[bt,a,b],L:[above(a,`배+짐 ${m.toFixed(1)}톤`,{tone:"mute"}),above(b,`밀어낸 물 ${m.toFixed(1)}톤`,{tone:"sun"}),tag(bt,"tb",`${nm} · 흘수 ${cm(dr)}cm`,6+1.9*K*.9+66,{tone:"ok"})]}; }},
      {n:"한선",k:"개념",h:"우리 배의 이름, 한선",
       b:`<p><b>한선</b>은 우리나라 전통 배를 두루 부르는 말이에요. 서해와 남해의 얕은 바다와 갯벌에서 쓰던 배는 바닥이 평평한 <b>평저선</b>이 많았다고 해요.</p><p>모든 한선이 그런 건 아니에요.</p>`,
       r:`세금으로 걷은 곡식을 나르던 조운선도 바닥이 평평한 배가 많았다고 알려져 있어요.`,
       scene:()=>{ const a=part("heritage1Boat","fl",0,95,{w:250,d:170,h:150,k:.8,bot:0,wl:20,dr:8,cg:3,rw:2}), v=part("heritage1Boat","vv",0,-95,{w:250,d:170,h:150,k:.8,bot:1,wl:40,dr:20,cg:3,rw:2}); return {B:[v,a],L:[tag(a,"ta","평저선: 얕은 바다와 갯벌",98,{tone:"ok"}),tag(v,"tv","첨저선: 깊은 바다에 맞아요",112,{tone:"mute"})]}; }},
      {n:"만드는 순서",k:"직접 해보기",h:"소나무 널빤지로 배를 짜요",
       b:`<p>한선은 소나무를 켠 널빤지를 <b>나무못</b>으로 이어 만들었어요(쇠못을 함께 쓰기도 했어요). 알려진 큰 순서는 이래요. 순서대로 눌러 보세요.</p>`,
       c:S=>{ const left=ORDER.slice(S.built).length; return ctl(`<div class="lb">다음에 할 일은?</div><div class="picks">${[2,0,3,1].map(i=>`<button type="button" data-run="put" data-text="${i}" aria-pressed="false" ${ORDER.indexOf(i)<S.built?"disabled":""}>${PIECES[i]}</button>`).join("")}</div>`+act("again","처음부터",1))+`<p>${S.built>=4?"배의 몸통이 완성됐어요!":S.err>=0?`‘${PIECES[S.err]}’은 아직 일러요. ${S.built?"방금 한 일 다음을 생각해 봐요.":"배의 가장 아래부터 시작해요."}`:S.built?`좋아요. ${S.built} / 4. 이어서 하나 더 골라 보세요.`:"가장 먼저 놓는 것은 배의 바닥이에요."}</p>`; },
       r:`바닥판, 옆판, 가로 보가 한선 몸통의 세 뼈대라고 해요. 지방과 시대마다 방법이 조금씩 달랐어요.`,
       scene:S=>{ const n=S.built, B=[]; if(n>0) seq(3,i=>B.push(pc("fl"+i,-150,-100+i*68,0,300,64,10,n===1?"sun":"acc")));
         if(n>1) for(const y of [-100,90]) B.push(pc("sd"+y,-150,y,10,300,10,50,n===2?"sun":"acc")); if(n>2) seq(3,i=>B.push(pc("bm"+i,-100+i*100,-100,60,14,200,12,n===3?"sun":"acc"))); if(n>3) seq(6,i=>B.push(pc("pg"+i,-100+Math.floor(i/2)*100,i%2?90:-100,72,12,12,18,"sun")));
         if(!B.length) B.push({id:"gr",x:-150,y:-100,z:0,w:300,d:200,h:2,tone:"ghost"}); return {B,L:[{id:"nm",x:0,y:0,z:n>2?76:n?30:10,dy:-20,text:["널빤지를 모아 놨어요","바닥판","옆판","가로 보","나무못까지 완성"][n],tone:n>=4?"ok":"mute"}],V:[[-150,-100,80],[150,100,0]]}; }}
    ]};
})();
const PANOK=(()=>{
  // 예시 배: 길이 20m, 빈 배 45톤, 바닥 폭 5m. 사람 한 명(장비 포함) 80kg. 1m = 21px
  const RHO=1.025, L=20, BB=5, M0=45, PP=.08, K=21, RANGE=200, FIGHT=66;
  const draft=(r,f)=>(M0+(r+f)*PP)/(RHO*L*BB), eyeKm=h=>3.57*Math.sqrt(h), HD=[1,1.5,2,2.5,3,3.5,4];
  const hull=D=>(D+.8)*K+12;
  const pan=(S,o={})=>{ const D=o.D??2.5, hh=hull(D), dr=draft(S.rowers,S.fighters); return part("heritage1Boat","pn",o.cx??0,o.cy??0,{w:300,d:210,h:210,bm:130,hh,d2:1,z2:(D*K+12)/hh,ph:36,wl:34,dr:dr*K,bot:0,rw:Math.min(10,Math.round(S.rowers/10)),fw:Math.min(10,Math.round(S.fighters/8)),rc:"green",fc:"sun",...o.extra}); };
  const tags=(b,id,text,z,o={})=>({id,x:b.x+b.w/2,y:b.y+b.d/2,z,dy:-20,text,...o});
  const ENEMY=[[40,-60],[90,60]], ARC=[-75,-38,0,38,75], form=(S,i)=>{ if(S.fm===0) return [-50-i*100,0]; const a=ARC[i]*Math.PI/180; return [60-150*Math.cos(a),150*Math.sin(a)]; };
  const inRange=S=>seq(5,i=>form(S,i)).filter(([x,y])=>Math.hypot(60-x,y)<=RANGE).length;
  const ship=(id,x,y,hd,o={})=>part("heritage1Ship",id,x,y,{w:100,d:100,h:60,ln:78,bm:28,hh:14,wl:6,zb:6,hd,ns:1,...o});
  const TREE=3, WOODT=30, DENS=.5;   // 나무 부분 30톤(예시), 소나무 한 그루에서 널로 켤 수 있는 나무 3㎥(예시)
  const trees=S=>Math.ceil(WOODT/DENS/(TREE*S.use/100));
  return {id:"panokseon",title:"판옥선",sub:"두 층으로 나눠서, 아래는 노를 젓고 위에서는 싸웠어요.",legend:EX,key:"판옥선 조선 수군 한산도 대첩 학익진 소나무 격군",
    init:()=>({step:0,fl:0,D:2.5,rowers:80,fighters:60,fm:0,use:40,l:2,r:2,hd:0,px:0,py:0}), enter:S=>{ S.hd=0; S.px=S.py=0; },
    acts:{row:(S,dt)=>{ const a=S.l-1, b=S.r-1, v=(a+b)/2*70, om=(a-b)/2*55, h=S.hd*Math.PI/180; S.hd=(S.hd+om*dt+360)%360; S.px=Math.max(-70,Math.min(70,S.px+Math.cos(h)*v*dt)); S.py=Math.max(-70,Math.min(70,S.py+Math.sin(h)*v*dt)); }, reset:S=>{ S.hd=0; S.px=S.py=0; }},
    goals:[["두 층 구조",0],["높은 갑판의 눈높이",1],["사람 수와 흘수",2],["한산도 대첩(1592년)",3],["소나무 많이 쓴 까닭",4],["제자리에서 돌기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["층",S.fl?"위 갑판":"아래 칸",1],["사람",S.fl?"군사":"격군",0]];
      if(s===1){ const e=S.D+1.6; return [["눈높이",e.toFixed(1)+"m",0],["수평선까지",eyeKm(e).toFixed(1)+"km",1]]; }
      if(s===2){ const dr=draft(S.rowers,S.fighters); return [["사람",S.rowers+S.fighters+"명",0],["흘수",Math.round(dr*100)+"cm",1],["위층 한 명당",(FIGHT/S.fighters).toFixed(1)+"㎡",0]]; }
      if(s===3) return [["적을 마주한 배",inRange(S)+" / 5척",1]]; if(s===4) return [["필요한 소나무",trees(S)+"그루",1],["나무 부피",(WOODT/DENS)+"㎥",0]];
      if(s===5) return [["방향",Math.round(S.hd)+"도",0],["앞으로",((S.l+S.r-2)/2*70).toFixed(0),1]]; return [["구조",L+"m급 예시",0]]; },
    steps:[
      {n:"두 층",k:"직접 해보기",h:"아래는 노 젓는 칸, 위는 싸우는 갑판",
       b:`<p><b>판옥선</b>은 배를 위아래 두 층으로 나눈 군선이에요. 16세기 중반에 만들어져 조선 수군의 주력 배가 됐어요.</p>`,
       c:S=>ctl(picks("어느 층을 볼까요?","fl",["아래: 노 젓는 칸","위: 싸우는 갑판"],S.fl))+`<p>${S.fl?"위층에서는 군사들이 싸워요. 높은 곳이라 아래를 내려다볼 수 있고, 적이 기어오르기도 어려워요.":"아래층에서는 <b>격군</b>이 노를 저어요. 위 갑판이 지붕이 되어 화살과 돌에서 몸을 가려 줘요."}</p>`,
       r:`‘판옥’은 널빤지로 지은 집이라는 뜻이에요. 갑판 위에 집을 얹은 모양에서 온 이름이에요.`,
       scene:S=>{ const b=pan(S,{extra:{rc:S.fl?"off":"green",fc:S.fl?"sun":"off"}}); return {B:[b],L:[tags(b,"t1",S.fl?"싸우는 군사":"노 젓는 격군",150,{tone:S.fl?"sun":"ok"})]}; }},
      {n:"눈높이",k:"직접 해보기",h:"높은 곳에서는 더 멀리 봐요",
       b:`<p>바다에서 눈높이가 <b>h(m)</b>이면 수평선까지 약 <b>3.57√h km</b>예요. 갑판 높이를 바꿔 보세요.</p>`,
       c:S=>{ const e=S.D+1.6, lo=1+1.6, d=eyeKm(e)+eyeKm(lo); return ctl(range("갑판 높이(물 위)","D",S.D,1,4,.5,S.D.toFixed(1)+"m","낮게","높게"))+`<p>서 있는 군사의 눈높이는 ${e.toFixed(1)}m라서 수평선이 <b>${eyeKm(e).toFixed(1)}km</b>예요. 갑판 1m인 낮은 배와는 <b>${d.toFixed(1)}km</b> 밖에서도 서로 보여요.</p>`; },
       r:`거리는 높이의 제곱근에 비례해요. 높이가 4배면 멀리 보는 거리는 2배예요. 대기의 굴절은 빼고 어림했어요.`,
       scene:S=>{ const b=pan(S,{D:S.D,cx:-90}), vals=HD.map(h=>eyeKm(h+1.6)), B=chart(vals,{x:170,y:0,sp:36,w:26,d:40,unit:12,id:"hz",lag:20,tone:i=>HD[i]===S.D?"sun":"acc"}); return {B:[b,...B],L:[tags(b,"t2",`갑판 ${S.D.toFixed(1)}m`,190,{tone:"sun"}),above(B[HD.indexOf(S.D)],`수평선 ${eyeKm(S.D+1.6).toFixed(1)}km`,{tone:"sun"})],V:[[170,0,150]]}; }},
      {n:"배와 사람",k:"직접 해보기",h:"사람을 더 태우면 얼마나 잠길까요?",
       b:`<p>무거워지면 배가 더 깊이 잠겨요. 사람 수를 바꿔 보세요.</p>`,
       c:S=>{ const dr=draft(S.rowers,S.fighters), per=FIGHT/S.fighters; return ctl(range("격군(아래층)","rowers",S.rowers,40,120,10,S.rowers+"명","40","120")+range("군사(위층)","fighters",S.fighters,20,100,10,S.fighters+"명","20","100"))+`<p>${S.rowers+S.fighters}명이면 ${(M0+(S.rowers+S.fighters)*PP).toFixed(0)}톤, 흘수는 <b>${Math.round(dr*100)}cm</b>예요.</p><p>위 갑판은 한 명에 <b>${per.toFixed(1)}㎡</b>. ${per<1?"어깨가 닿아 싸우기 어려워요.":"움직일 틈이 있어요."}</p>`; },
       r:`사람 한 명을 장비까지 80kg으로 쳤어요. 실제 배의 크기와 승선 인원은 기록마다 달라요.`,
       scene:S=>{ const b=pan(S,{D:2.5}), dr=draft(S.rowers,S.fighters); return {B:[b],L:[tags(b,"t3",`흘수 ${Math.round(dr*100)}cm`,150,{tone:"ok"}),tags(b,"t3b","사람 그림 1개 = 10명",0,{tone:"mute",dy:44})]}; }},
      {n:"한산도",k:"직접 해보기",h:"학이 날개를 펴듯 둘러싸요",legend:"그림 속 거리와 사정거리는 설명을 위한 예시예요.",
       b:`<p>1592년, 한산도 앞바다에서 조선 수군이 일본 수군과 맞섰어요. 좁은 바다에서 끌어낸 뒤 <b>학익진</b>으로 둘러쌌다고 전해져요.</p>`,
       c:S=>{ const n=inRange(S); return ctl(picks("우리 배의 줄","fm",["한 줄로 쫓기","학익진(펼친 날개)"],S.fm))+`<p>${S.fm?`반원으로 펼치면 다섯 척 모두 적과 가까워요. <b>${n}척</b>이 동시에 맞서요.`:`한 줄로 쫓으면 맨 앞 배만 닿아요. 맞서는 배는 <b>${n}척</b>뿐이에요.`}</p>`; },
       r:`판옥선은 평평한 바닥이라 제자리에서 돌기 쉬워서, 이런 진형을 만들기 좋았다고 해요.`,
       scene:S=>{ const E=ENEMY.map(([x,y],i)=>ship("en"+i,x,y,180,{cl:[120,122,134]})), J=seq(5,i=>{ const [x,y]=form(S,i); return ship("jo"+i,x,y,Math.atan2(-y,60-x)*180/Math.PI); }); return {B:[part("pad","sea",-190,0,{w:660,d:360,h:6,m:"teal"}),...E,...J],L:[{id:"le",x:65,y:0,z:30,dy:-52,text:"일본 배",tone:"mute"},{id:"lj",x:form(S,2)[0],y:form(S,2)[1],z:30,dy:-52,text:"조선 판옥선",tone:"ok"}]}; }},
      {n:"소나무",k:"직접 해보기",h:"배 한 척에 큰 소나무가 많이 들어가요",legend:"나무 무게와 그루당 목재는 설명을 위한 예시예요.",
       b:`<p>판옥선은 소나무를 많이 썼어요. 곧고 튼튼한 나무만 쓸 수 있어서, 쓸 수 있는 부분이 적을수록 더 많이 베어요.</p>`,
       c:S=>ctl(range("나무에서 쓸 수 있는 부분","use",S.use,20,60,5,S.use+"%","적게","많이"))+`<p>나무 부분이 ${WOODT}톤이면 부피는 ${WOODT/DENS}㎥예요. 한 그루에서 ${TREE}㎥를 켜고 ${S.use}%만 쓰면 <b>${trees(S)}그루</b>가 필요해요.</p>`,
       r:`큰 소나무는 자라는 데 수십 년이 걸려요. 조선은 배와 궁궐에 쓸 소나무 숲을 나라에서 보호했어요.`,
       scene:S=>{ const n=trees(S), c=Math.ceil(n/5), B=seq(c,i=>part("bar","tr"+i,-200+(i%10)*44,-24+Math.floor(i/10)*60,{w:26,d:26,h:46,m:"green",grow:1,delay:i*20})); return {B,L:[above(B[0],`한 칸 = 5그루 · 모두 ${n}그루`,{tone:"ok"})],V:[[-210,-30,60],[250,60,0]]}; }},
      {n:"돌아요",k:"직접 해보기",h:"한쪽은 앞으로, 한쪽은 뒤로 저어요",
       b:`<p>평평한 바닥이라 옆면이 작고, 노가 양쪽에 있어서 <b>제자리에서도 돌 수 있어요</b>. 왼쪽과 오른쪽 노를 따로 골라 보세요.</p>`,
       c:S=>{ const a=S.l-1, b=S.r-1, v=(a+b)*35, om=(a-b)*27.5, t=["뒤로","쉬기","앞으로"]; return ctl(picks("왼쪽 노","l",t,S.l)+picks("오른쪽 노","r",t,S.r)+playBtn("row","노 저어 보기",16)+act("reset","처음 자리",1))+`<p>${a===b&&!a?"두 쪽 다 쉬면 배는 서 있어요.":a===-b&&a?`<b>제자리에서 돌아요</b>. 1초에 ${Math.abs(om).toFixed(0)}도예요.`:a===b?`곧게 ${a>0?"앞":"뒤"}로 가요.`:`${v>0?"앞":"뒤"}로 가면서 ${om>0?"오른쪽":"왼쪽"}으로 큰 원을 그려요.`}</p>`; },
       scene:S=>{ const a=S.l-1, b=S.r-1, sh=part("heritage1Ship","sh",S.px,S.py,{w:210,d:210,h:70,ln:150,bm:50,hh:18,wl:16,zb:8,hd:S.hd,oars:5,pl:a*.8,pr:b*.8,wk:Math.abs(a+b)>0?.6:0}); return {B:[sh],L:[{id:"hd",x:S.px,y:S.py+112,z:0,dy:30,text:`방향 ${Math.round(S.hd)}도`,tone:"sun"}],V:[[-200,-200,0],[200,200,0]]}; }},
      {n:"구조만",k:"개념",h:"여기서는 구조만 이야기해요",
       b:`<p>판옥선의 힘은 <b>배의 모양</b>에서 나왔어요. 이 앱은 구조와 역사만 다루고, 무기를 만드는 법은 다루지 않아요.</p>`.concat(table(["특징","까닭"],[["바닥이 평평","얕은 바다와 갯벌, 제자리 돌기"],["두 층","아래는 격군, 위는 군사"],["높은 갑판","멀리 보고 적이 오르기 어려움"],["소나무 몸통","곧고 튼튼한 나무를 많이 씀"]])),
       scene:()=>{ const b=part("heritage1Boat","pn",-90,0,{w:260,d:190,h:200,k:.9,bm:130,hh:hull(2.5),d2:1,z2:(2.5*K+12)/hull(2.5),ph:36,wl:34,dr:20,bot:0,rw:6,fw:4,rc:"green",fc:"sun"}), s=part("heritage1Ship","sh",190,0,{w:200,d:200,h:70,ln:150,bm:50,hh:18,wl:16,zb:8,hd:-90,oars:5,men:[[-.3,0,"sun",1],[0,.3,"sun",1],[.3,0,"sun",1]],wk:.5}); return {B:[b,s],L:[tags(b,"t7","단면: 두 층",170,{tone:"mute"}),tags(s,"t7b","판옥선 바깥 모양",70,{tone:"mute"})]}; }}
    ]};
})();
const TURTLEBOAT=(()=>{
  // 거북선은 설계도가 전해지지 않아요. 모양과 크기는 모두 "설"이라 그림은 예시예요.
  const ROOF=[["둥근 거북 등",1,"거북 등딱지처럼 둥글게 덮었다는 설이에요. 이름과 잘 어울려요."],["납작한 판 지붕",2,"넓고 납작한 판으로 덮었다는 설이에요. 만들기는 쉽지만 비스듬한 면은 없어요."],["각진 집 지붕",3,"양쪽이 비스듬한 집 지붕처럼 덮었다는 설이에요."]];
  const OPT=[["뾰족한 것을 꽂았다는 설","후대의 책에 지붕에 칼과 송곳을 꽂았다는 말이 있어요. 철판 이야기는 없어요."],["철판을 덧댔다는 설","철판을 덮었다는 주장도 있지만 당시 기록은 분명하지 않아요."],["알 수 없다는 입장","자료가 모자라 알 수 없다고 보는 학자도 있어요."]];
  const VAR=[["복원안 A",1,5,1,0],["복원안 B",3,4,1,1],["복원안 C",2,6,0,0]], VN=["지붕 모양","한쪽 노 수","용머리","쇠 덮개"];
  const SRC=[["당시 보고서와 일기",0,"그때 사람이 직접 쓴 글이라 가장 가까운 자료예요. 다만 배 모양을 자세히 적지는 않았어요."],["후대에 쓴 책",203,"이충무공전서(1795년)처럼 나중에 정리한 책이에요. 구조 설명이 있지만 200년쯤 뒤의 글이라 확인이 필요해요."],["오늘 만든 복원 모형",430,"여러 자료를 모아 사람이 짐작해 만든 모형이에요. 정답이 아니라 하나의 가설이에요."]];
  const AREA=100, RHO=1.025, FE=7.85, SH=l=>part("heritage1Ship","sh",0,0,{w:240,d:240,h:90,ln:190,bm:72,hh:24,wl:16,zb:8,hd:-45,...l});
  const doc=(id,x,y,t)=>[part("doc",id,x,y,{w:60,d:20,h:76}),under(part("doc",id,x,y,{w:60,d:20,h:76}),t)];
  return {id:"geobukseon",title:"거북선",sub:"이야기는 유명한데, 모습은 아직 의견이 나뉘어요.",legend:"거북선의 지붕, 철판, 노 수는 모두 설이 있어요. 그림은 예시예요.",key:"거북선 이순신 임진왜란 장계 이충무공전서 복원 설",
    init:()=>({step:0,rf:0,beta:30,oars:6,op:0,th:1,vr:0,src:0}),
    goals:[["거북선 이야기와 기록",0],["지붕 모양은 의견이 나뉘어요",1],["지붕이 막아 주는 원리",2],["안쪽 노 젓는 칸",3],["철판은 설이 갈려요",4],["복원 모습 비교",5],["기록 읽는 방법",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["사건","1592년 임진왜란",0],["설계도","전해지지 않음",1]]; if(s===1) return [["지붕",ROOF[S.rf][0],1],["기록","덮었다는 말은 있어요",0]];
      if(s===2) return [["기울기",S.beta+"도",0],["직각으로 받는 힘",Math.round(Math.cos(S.beta*Math.PI/180)*100)+"%",1]]; if(s===3) return [["노(한쪽)",S.oars+"개",0],["격군(예시)",S.oars*4+"명",1]];
      if(s===4){ const m=AREA*S.th/100*FE; return S.op===1?[["철판 두께",S.th+"cm",0],["늘어난 무게",m.toFixed(1)+"톤",1]]:[["입장",["꽂았다는 설","","알 수 없음"][S.op],1]]; }
      if(s===5) return [[VAR[S.vr][0],"지붕 "+ROOF[VAR[S.vr][1]-1][0],1]]; return [["그 뒤로",SRC[S.src][1]?SRC[S.src][1]+"년":"당시",1]]; },
    steps:[
      {n:"기록",k:"개념",h:"유명하지만 설계도는 없어요",
       b:`<p><b>거북선</b>은 임진왜란(1592년) 때 이순신 장군의 수군이 쓴 배로 기록돼 있어요. 조정에 올린 보고서(장계)와 일기에 이름이 나와요.</p><p>하지만 설계도는 전해지지 않아서, 자세한 모습은 “설이 있어요”라고 말해야 해요.</p>`,
       r:`거북선이라는 이름은 태종 때(1413년) 기록에도 나와요. 임진왜란 때의 배와 같은 모양인지는 알 수 없어요.`,
       scene:()=>{ const sh=SH({roof:1,hdn:1,hd:-45}), [a,ta]=doc("d1",-270,-60,"당시 보고서"), [b,tb]=doc("d2",-270,90,"일기"); return {B:[a,b,sh],L:[ta,tb,{id:"q",x:20,y:-20,z:90,dy:-20,text:"자세한 모습은 설이 있어요",tone:"sun"}],W:[{...link(a,sh),tone:"mute"},{...link(b,sh),tone:"mute"}]}; }},
      {n:"지붕",k:"직접 해보기",h:"지붕을 덮었다는 기록, 모양은 설",
       b:`<p>거북선은 위를 덮은 배였다는 기록이 있어요. 하지만 지붕이 어떤 <b>모양</b>이었는지는 학자마다 의견이 달라요.</p>`,
       c:S=>ctl(picks("어떤 설을 볼까요?","rf",ROOF.map(r=>r[0]),S.rf))+`<p>${ROOF[S.rf][2]}</p><p>어느 쪽이 맞는지는 아직 정해지지 않았어요.</p>`,
       r:`그림은 설명을 위한 예시예요. 배를 덮은 방법은 기록이 짧아서 그림마다 달라져요.`,
       scene:S=>({B:[SH({roof:ROOF[S.rf][1],hdn:1})],L:[{id:"rf",x:0,y:0,z:92,dy:-30,text:ROOF[S.rf][0]+" (설)",tone:"sun"}]})},
      {n:"막아 주기",k:"직접 해보기",h:"비스듬한 면은 힘을 흘려보내요",legend:"아주 단순한 모형으로 계산했어요. 실제 효과는 재료와 속도에 따라 달라요.",
       b:`<p>화살이 벽에 <b>수직으로</b> 맞으면 힘을 모두 받아요. 면이 눕혀져 있으면 힘의 일부는 면을 따라 미끄러져요. 원리만 살펴봐요.</p>`,
       c:S=>{ const c=Math.cos(S.beta*Math.PI/180); return ctl(range("면의 기울기(벽이 0도)","beta",S.beta,0,70,5,S.beta+"도","벽처럼","눕힘"))+`<p>면을 직각으로 누르는 힘은 cos ${S.beta}° = <b>${Math.round(c*100)}%</b>예요. ${S.beta>=60?"많이 눕히면 절반 아래로 줄어요.":S.beta>=30?"조금만 기울여도 줄어들기 시작해요.":"벽에 가까워서 힘을 거의 그대로 받아요."}</p>`; },
       r:`지붕은 날아오는 것을 흘리고, 적이 배 위로 뛰어오르는 것을 막는 데도 쓰였다고 봐요.`,
       scene:S=>{ const b=S.beta*Math.PI/180, c=Math.cos(b), zh=Math.min(75,150*c*.6), hx=zh*Math.tan(b), pl=rod("pl",[0,0],[150*Math.sin(b),150*c],{width:12,t:70,y:-35,tone:"acc"}), bar=part("bar","imp",230,0,{h:Math.max(6,c*130),m:S.beta>=60?"green":"sun",grow:1});
         return {B:[pl,bar],W:[{p:[[-250,0,zh],[hx-6,0,zh]],tone:"sun",arrow:1},...(S.beta>5?[{p:[[hx,0,zh],[hx+60*Math.sin(b),0,zh+60*c]],tone:"mute",arrow:1}]:[])],L:[above(bar,`직각으로 받는 힘 ${Math.round(c*100)}%`,{tone:"sun"}),{id:"ar",x:-200,y:0,z:zh,dy:-22,text:"날아오는 것",tone:"mute"}],V:[[-260,0,0],[240,0,150]]}; }},
      {n:"노 젓는 칸",k:"직접 해보기",h:"지붕 안쪽에서는 이렇게 저었다는 그림",
       b:`<p>지붕 아래, 옆구리의 구멍으로 노를 내밀었다고 해요. 노 수는 자료마다 달라서, 여기서는 수를 바꿔 가며 <b>예시 그림</b>으로 봐요.</p>`,
       c:S=>ctl(range("한쪽 노 수","oars",S.oars,4,10,1,S.oars+"개","4개","10개"))+`<p>양쪽에 ${S.oars*2}개예요. 한 노에 두 명이 붙으면 격군은 <b>${S.oars*4}명</b>이에요. 노 하나가 쓰는 길이는 배 길이의 약 ${S.oars}분의 1이라서 많을수록 칸이 좁아져요.</p>`,
       r:`그림의 지붕은 안이 보이게 투명하게 그렸어요. 실제 노 수와 인원은 연구마다 달라요.`,
       scene:S=>{ const n=S.oars, men=seq(n,i=>(n>1?i/(n-1)-.5:0)*1.08+.04).flatMap(a=>[[a,.62,"green",1,28],[a,-.62,"green",1,28]]); return {B:[SH({roof:1,cut:1,hdn:1,oars:n,ph:.6,men})],L:[{id:"nn",x:0,y:0,z:92,dy:-30,text:`한쪽 노 ${n}개 (예시)`,tone:"sun"}]}; }},
      {n:"철판?",k:"직접 해보기",h:"철판이 있었는지는 학자마다 달라요",legend:"철판 계산은 예시예요(지붕 100㎡).",
       b:`<p>지붕을 쇠로 덮었는지는 의견이 갈려요. 입장을 골라 보세요.</p>`,
       c:S=>{ const m=AREA*S.th/100*FE, dd=m/(RHO*20*5)*100; return ctl(picks("입장","op",OPT.map(o=>o[0]),S.op)+(S.op===1?range("철판 두께","th",S.th,.5,3,.5,S.th+"cm","얇게","두껍게"):""))+(S.op===1?`<p>${S.th}cm면 <b>${m.toFixed(1)}톤</b>이 늘고 <b>${Math.round(dd)}cm</b> 더 잠겨요. 기록은 분명하지 않아요.</p>`:`<p>${OPT[S.op][1]}</p>`); },
       r:`철은 나무보다 약 7.85배 무거워요.`,
       scene:S=>({B:[SH({roof:1,hdn:1,spk:S.op===0?1:0,iron:S.op===1?1:0})],L:[{id:"op",x:0,y:0,z:92,dy:-30,text:["나무 지붕 + 뾰족한 것","철판을 덧댐","알 수 없어요"][S.op]+" (설)",tone:"sun"}]})},
      {n:"복원 비교",k:"직접 해보기",h:"복원 모형마다 모습이 달라요",
       b:`<p>거북선은 여러 곳에서 복원했는데, 만든 곳마다 모습이 조금씩 달라요. 세 가지 예시를 골라 견줘 봐요.</p>`,
       c:S=>{ const v=VAR[S.vr], a=VAR[0], diff=[v[1]!==a[1],v[2]!==a[2],v[3]!==a[3],v[4]!==a[4]]; return ctl(picks("복원안(예시)","vr",VAR.map(x=>x[0]),S.vr))+`<p>${v[0]}: 지붕은 ${ROOF[v[1]-1][0]}, 한쪽 노 ${v[2]}개, 용머리 ${v[3]?"있음":"없음"}, 쇠 덮개 ${v[4]?"있음":"없음"}.</p><p>${S.vr?`복원안 A와 다른 곳은 <b>${diff.filter(Boolean).length}가지</b>(${VN.filter((_,i)=>diff[i]).join(", ")})예요.`:"이것을 기준으로 다른 안과 견줘 보세요."}</p>`; },
       r:`셋 다 지붕과 노가 있는 점은 같아요. 다른 곳은 기록이 모자란 부분이에요.`,
       scene:S=>{ const B=VAR.map((v,i)=>part("heritage1Ship","v"+i,-210+i*210,0,{w:190,d:190,h:80,ln:150,bm:56,hh:20,wl:14,zb:6,hd:-45,roof:v[1],oars:v[2],hdn:v[3],iron:v[4],ph:.5})); return {B,L:VAR.map((v,i)=>({id:"vl"+i,x:B[i].x+B[i].w/2,y:B[i].y+B[i].d/2,z:70,dy:-22,text:v[0],tone:i===S.vr?"sun":"mute"}))}; }},
      {n:"기록 읽기",k:"직접 해보기",h:"어떤 자료를 얼마나 믿을까요?",
       b:`<p>역사는 <b>자료</b>를 읽는 일이에요. 자료마다 거북선 이야기와 얼마나 떨어져 있는지, 어떻게 만들어졌는지가 달라요.</p>`,
       c:S=>ctl(picks("자료 고르기","src",SRC.map(s=>s[0]),S.src))+`<p>${SRC[S.src][2]}</p><p>거북선 이야기에서 <b>${SRC[S.src][1]?SRC[S.src][1]+"년쯤":"같은 때"}</b> 떨어져 있어요.</p>`,
       r:`좋은 방법은 여러 자료를 나란히 놓고, 서로 맞는 부분과 다른 부분을 가려 보는 거예요.`,
       scene:S=>{ const B=SRC.map((s,i)=>part("bar","sr"+i,-200+i*200,0,{w:70,d:60,h:Math.max(8,s[1]/4+14),m:i===S.src?"sun":"acc",grow:1,delay:i*60})); return {B,L:B.map((b,i)=>(i===1?under:above)(b,SRC[i][0],{tone:i===S.src?"sun":"mute"})),V:[[-220,0,170],[220,0,0]]}; }}
    ]};
})();
const OARSTROKE=(()=>{
  // 예시 값: 노 길이 4m, 손 힘 100(단위 없음), 한 사람이 배에 주는 힘 60W, 배가 받는 물 저항은 속도의 세제곱에 비례
  const OL=4, U=70, FH=200, AH=.9, PW=60, KD=300, speed=n=>Math.cbrt(n*PW/KD), NS=[10,20,40,60,80,100,120];
  const dist=memo((n,h)=>{ let d=0; for(let t=0;t<h;t+=.02) d+=Math.cbrt(n*PW*Math.exp(-t/10)/KD)*.02*3.6; return d; });
  const beat=memo(off=>{ let v=0,psi=0,x=0,y=0,len=0; const P=[[0,0]]; for(let i=1;i<=400;i++){ const t=i*.02, tl=Math.max(0,Math.sin(2*Math.PI*t)), tr=Math.max(0,Math.sin(2*Math.PI*(t-off/100))); v+=((tl+tr)*2-.8*v*Math.abs(v))*.02; psi+=(tl-tr)*1.6*.02; const dx=v*Math.cos(psi)*.02, dy=v*Math.sin(psi)*.02; x+=dx; y+=dy; len+=Math.hypot(dx,dy); if(i%4===0) P.push([x,y]); } return {P,eff:len?x/len:1,psi:psi*180/Math.PI}; });
  const ROLE=[["노 젓는 사람","배 옆구리에 앉아 박자에 맞춰 노를 저어요. 배를 앞으로 미는 힘이 여기서 나와요."],["키 잡는 사람","배 뒤에서 키를 잡고 방향을 정해요. 물살과 바람을 보고 키를 조금씩 꺾어요."],["망보는 사람","높은 곳에서 멀리 봐요. 암초와 다른 배, 물빛과 구름을 먼저 알려 줘요."],["뱃길을 아는 사람","물때와 바닷길을 오래 겪어서 아는 사람이에요. 언제 떠나고 어디로 갈지 정해요."]];
  const nsel=n=>{ let b=0; NS.forEach((v,i)=>{ if(Math.abs(v-n)<Math.abs(NS[b]-n)) b=i; }); return b; };
  const SHIP=(id,o={})=>part("heritage1Ship",id,o.cx??0,o.cy??0,{w:230,d:230,h:70,ln:170,bm:56,hh:20,wl:16,zb:8,hd:-45,...o});
  return {id:"oar-stroke",title:"노 젓기와 배 속도",sub:"노는 지렛대예요. 사람 힘이 배를 어떻게 밀까요?",legend:EX,key:"노 지렛대 받침점 격군 속도 박자 물살 거리 해리",
    init:()=>({step:0,p:1,b:2,n:40,off:0,u:0,hr:6,nn:40,role:0}), acts:{},
    goals:[["노는 지렛대",0],["노 길이와 힘 계산",1],["사람 수와 배 속도",2],["박자 맞추기",3],["물살과 노 젓는 힘",4],["한 시간에 가는 거리",5],["배 몰이 사람들",6]],
    hud:S=>{ const s=S.step; if(s===0){ const a=S.p, b=OL-a; return [["손 쪽 : 물 쪽",a.toFixed(1)+"m : "+b.toFixed(1)+"m",0],["물을 미는 힘",Math.round(100*a/b),1]]; }
      if(s===1){ const b=1+S.b*.5; return [["노 바깥쪽",b.toFixed(1)+"m",0],["물을 미는 힘",Math.round(FH*AH/b)+"N",1],["노 끝이 가는 길",(b*Math.PI/3).toFixed(1)+"m",1]]; }
      if(s===2){ const v=speed(S.n); return [["젓는 사람",S.n+"명",0],["속도",v.toFixed(1)+"m/s",1],["노트",(v*1.944).toFixed(1),0]]; }
      if(s===3){ const r=beat(S.off); return [["박자 어긋남",S.off+"%",0],["곧게 간 비율",Math.round(r.eff*100)+"%",1]]; }
      if(s===4){ const need=5*Math.pow(2-S.u,3); return [["물살",(S.u>0?"따라가요 ":S.u<0?"맞서요 ":"없어요 ")+Math.abs(S.u)+"m/s",0],["땅 기준 속도",(2+S.u).toFixed(1)+"m/s",1],["필요한 사람",Math.round(need)+"명",1]]; }
      if(s===5){ const d=dist(S.nn,S.hr); return [["저은 시간",S.hr+"시간",0],["간 거리",d.toFixed(0)+"km",1]]; }
      return [["역할",ROLE[S.role][0],1]]; },
    steps:[
      {n:"지렛대",k:"직접 해보기",h:"받침점이 힘과 거리를 바꿔요",
       b:`<p>노는 <b>지렛대</b>예요. 배에 걸쳐 둔 곳이 <b>받침점</b>이고, 손과 물 쪽 길이의 비로 힘이 바뀌어요.</p>`,
       c:S=>{ const a=S.p, b=OL-a, F=Math.round(100*a/b); return ctl(range("받침점 위치(손에서)","p",S.p,.5,3,.5,a.toFixed(1)+"m","손 가까이","물 가까이"))+`<p>손 쪽 ${a.toFixed(1)}m : 물 쪽 ${b.toFixed(1)}m. 손으로 100을 누르면 노 끝은 물을 <b>${F}</b>로 밀고, ${(b/a).toFixed(1)}배 멀리 움직여요.</p>`; },
       r:`노는 힘을 줄이는 대신 끝을 더 멀리, 더 빠르게 움직여요. 힘과 거리를 맞바꾸는 거예요.`,
       scene:S=>{ const a=S.p, b=OL-a, x0=-140, F=100*a/b, ln=Math.max(8,Math.min(150,60*F/100)), px=x0+a*U, oar=rod("oar",[x0,64],[x0+OL*U,64],{width:10,t:22,y:-11,tone:"sun"}), fu={id:"fu",x:px-12,y:-16,z:0,w:24,d:32,h:60,tone:"dark"}; return {B:[fu,oar],W:[{p:[[x0,0,140],[x0,0,76]],tone:"acc",arrow:1},{p:[[x0+OL*U,0,76+ln],[x0+OL*U,0,76]],tone:"sun",arrow:1}],L:[{id:"lh",x:x0,y:0,z:140,dy:-20,text:"손이 누르는 힘 100",tone:"ok"},{id:"lw",x:x0+OL*U,y:0,z:76+ln,dy:-20,text:`물이 미는 힘 ${Math.round(F)}`,tone:"sun"},{id:"lf",x:px,y:16,z:0,dy:30,text:"받침점",tone:"mute"}],V:[[x0,0,150],[x0+OL*U,0,0]]}; }},
      {n:"노 길이",k:"직접 해보기",h:"긴 노는 힘이 줄고 멀리 가요",legend:"손 힘 200N, 손에서 받침점까지 0.9m, 노가 60도 돈다고 계산했어요.",
       b:`<p>손에서 받침점까지 <b>0.9m</b>로 두고, 받침점에서 물 쪽 길이만 바꿔 봐요. 힘 × 거리는 같아요.</p>`,
       c:S=>{ const b=1+S.b*.5, F=FH*AH/b, arc=b*Math.PI/3; return ctl(range("노 바깥쪽 길이","b",S.b,0,4,1,b.toFixed(1)+"m","짧게","길게"))+`<p>물을 미는 힘은 200 × 0.9 ÷ ${b.toFixed(1)} = <b>${Math.round(F)}N</b>, 노 끝은 <b>${arc.toFixed(1)}m</b> 움직여요.</p><p>힘 × 거리는 ${Math.round(F*arc)}로 늘 같아요.</p>`; },
       r:`긴 노는 한 번에 멀리 밀지만 더 무거워서 힘이 많이 들어요. 배 크기에 맞춰 길이를 정했어요.`,
       scene:S=>{ const vs=seq(5,i=>FH*AH/(1+i*.5)), as=seq(5,i=>(1+i*.5)*Math.PI/3), A=chart(vs,{x:-100,y:-50,sp:50,w:34,d:40,unit:.6,id:"nf",lag:20,tone:i=>i===S.b?"sun":"navy"}), C=chart(as,{x:-100,y:60,sp:50,w:34,d:40,unit:34,id:"na",lag:20,tone:i=>i===S.b?"sun":"green"}); return {B:[...A,...C],L:[above(A[S.b],`미는 힘 ${Math.round(vs[S.b])}N`,{tone:"sun"}),under(C[S.b],`끝의 길 ${as[S.b].toFixed(1)}m`,{tone:"sun"})]}; }},
      {n:"사람 수",k:"직접 해보기",h:"사람이 늘어도 속도는 조금만 늘어요",legend:"한 사람이 배에 주는 힘 60W, 물 저항은 속도의 세제곱에 맞는다고 보고 계산했어요.",
       b:`<p>배는 빨라질수록 물이 세게 막아요. 그래서 노 젓는 사람(<b>격군</b>)을 늘려도 속도는 그만큼 늘지 않아요.</p>`,
       c:S=>{ const v=speed(S.n), w=speed(S.n*2); return ctl(range("노 젓는 사람","n",S.n,10,120,10,S.n+"명","10명","120명"))+`<p>${S.n}명이 내는 힘 ${num(S.n*PW)}W로 속도는 <b>${v.toFixed(1)}m/s</b>(약 ${(v*3.6).toFixed(1)}km/h, ${(v*1.944).toFixed(1)}노트)예요.</p><p>사람이 두 배가 되어도 ${w.toFixed(1)}m/s로 <b>26%</b>만 빨라져요.</p>`; },
       r:`1노트는 한 시간에 1해리(1.852km)를 가는 빠르기예요. 배 속도는 노트로 말해요.`,
       scene:S=>{ const v=speed(S.n), sh=SHIP("sh",{cx:-130,oars:Math.min(8,Math.max(2,Math.round(S.n/15))),ph:.5,wk:v/2.5}), i=nsel(S.n), B=chart(NS.map(speed),{x:100,y:0,sp:44,w:30,d:44,unit:50,id:"sp",lag:20,tone:j=>j===i?"sun":"acc"}); return {B:[sh,...B],L:[above(B[i],`${v.toFixed(1)}m/s`,{tone:"sun"}),{id:"nl",x:-130,y:0,z:0,dy:100,text:`${S.n}명`,tone:"mute"}],V:[[300,0,130]]}; }},
      {n:"박자",k:"직접 해보기",h:"노를 같이 저어야 곧게 가요",legend:"왼쪽과 오른쪽이 번갈아 미는 힘을 계산한 모형이에요.",
       b:`<p>왼쪽과 오른쪽이 박자를 놓치면 배가 지그재그로 흔들려요. 오른쪽이 늦는 정도를 바꿔 보세요.</p>`,
       c:S=>{ const r=beat(S.off); return ctl(range("오른쪽이 늦는 정도","off",S.off,0,50,5,S.off+"%","딱 맞음","엇박"))+`<p>${S.off?`배가 좌우로 흔들려요. 8초 동안 간 길 가운데 곧게 앞으로 나간 것은 <b>${Math.round(r.eff*100)}%</b>예요.`:"박자가 딱 맞아서 배가 <b>곧게</b> 나가요. 곧게 간 비율 100%예요."}</p>`; },
       r:`옛 배에서는 소리꾼의 구령이나 북소리로 박자를 맞췄다고 해요. 소리 하나로 수십 명이 한 몸이 돼요.`,
       scene:S=>{ const r=beat(S.off), k=24, P=r.P.map(([x,y])=>[-120+x*k,y*k,1]), e=P.at(-1), sh=SHIP("sh",{cx:e[0],cy:e[1],w:110,d:110,h:60,ln:80,bm:26,hh:12,wl:10,zb:4,hd:r.psi+0}); return {B:[sh],W:[{p:P,tone:S.off?"sun":"acc"}],L:[{id:"ef",x:-120,y:0,z:0,dy:34,text:`곧게 간 비율 ${Math.round(r.eff*100)}%`,tone:S.off?"sun":"ok"}],V:[[-130,-60,0],[160,80,0]]}; }},
      {n:"물살",k:"직접 해보기",h:"물살을 거스르면 힘이 확 늘어요",legend:"사람 40명이 2m/s를 낸다고 두고, 물살이 배를 밀거나 막는다고 계산했어요.",
       b:`<p>바닷물도 흘러요. 땅에서 본 배 속도는 <b>배 속도 + 물살</b>이에요. 같은 속도로 가려면 사람이 몇 명 필요한지 봐요.</p>`,
       c:S=>{ const g=2+S.u, need=5*Math.pow(2-S.u,3); return ctl(range("물살(가는 쪽이 +)","u",S.u,-2,2,.5,(S.u>0?"+":"")+S.u+"m/s","맞서는 물살","따라가는 물살"))+`<p>40명이 저으면 땅 기준 속도는 <b>${g.toFixed(1)}m/s</b>예요. 늘 2m/s로 가려면 <b>${Math.round(need)}명</b>이 필요해요.</p><p>${S.u<0?"맞서는 물살은 힘이 속도의 세제곱으로 늘어서 사람이 몇 배로 필요해요.":S.u>0?"물살이 도와주면 적은 사람으로도 같은 속도예요.":"물살이 없을 때는 40명이 필요해요."}</p>`; },
       r:`그래서 옛 뱃사람은 물때를 보고 흐름을 타고 움직였어요. 울돌목처럼 물살이 센 곳은 더 조심했어요.`,
       scene:S=>{ const sh=SHIP("sh",{oars:5,ph:.5,wk:.4}), d=[Math.cos(-Math.PI/4),Math.sin(-Math.PI/4)], W=[-70,0,70].map((o,i)=>({p:[[-170*d[0]-o*d[1],-170*d[1]+o*d[0],2],[170*d[0]-o*d[1],170*d[1]+o*d[0],2]],tone:"road",flow:S.u?{n:3,dur:3.2/Math.abs(S.u),tone:"acc",rev:S.u<0?1:0}:null})); return {B:[sh],W,L:[{id:"cu",x:0,y:0,z:0,dy:100,text:S.u?`${S.u>0?"따라가는":"맞서는"} 물살 ${Math.abs(S.u)}m/s`:"물살 없음",tone:S.u<0?"bad":"ok"}],V:[[-150,-150,0],[150,150,0]]}; }},
      {n:"거리",k:"직접 해보기",h:"몇 시간 저으면 얼마나 갈까요?",legend:"한 사람의 힘이 10시간에 e분의 1로 줄어든다고 보고 계산했어요(예시).",
       b:`<p>거리는 <b>속도 × 시간</b>이에요. 하지만 사람은 지쳐서 시간이 갈수록 힘이 줄어요. 사람 수와 시간을 바꿔 봐요.</p>`,
       c:S=>{ const d=dist(S.nn,S.hr), f=dist(S.nn,1); return ctl(range("젓는 사람","nn",S.nn,20,100,10,S.nn+"명","20명","100명")+range("저은 시간","hr",S.hr,1,12,1,S.hr+"시간","1시간","12시간"))+`<p>${S.nn}명이 ${S.hr}시간 저으면 <b>${d.toFixed(0)}km</b>(${(d/1.852).toFixed(0)}해리)예요. 첫 1시간은 ${f.toFixed(1)}km였어요.</p>`; },
       r:`옛 배는 사람이 교대로 쉬고, 바람과 물때를 보태서 더 멀리 갔어요. 노만으로는 하루가 한계였어요.`,
       scene:S=>{ const mx=dist(S.nn,12), B=chart(seq(12,i=>dist(S.nn,i+1)),{y:0,sp:42,w:30,d:50,unit:150/mx,id:"dd",lag:15,tone:i=>i+1===S.hr?"sun":"acc"}); return {B,L:[above(B[S.hr-1],`${S.hr}시간 ${dist(S.nn,S.hr).toFixed(0)}km`,{tone:"sun"})]}; }},
      {n:"배 몰이",k:"직접 해보기",h:"배는 여럿이 함께 몰아요",
       b:`<p>큰 배는 한 사람이 몰 수 없어요. 맡은 일이 달라요. 역할을 골라 배 위 자리를 확인해요.</p>`,
       c:S=>ctl(picks("역할","role",ROLE.map(r=>r[0]),S.role))+`<p>${ROLE[S.role][1]}</p>`,
       r:`이름과 역할은 시대와 배에 따라 달랐어요. 여기서는 널리 알려진 일만 골랐어요.`,
       scene:S=>{ const c=i=>S.role===i?"sun":"off", men=[...seq(3,i=>[(i-1)*.4,.7,c(0),1,26]),...seq(3,i=>[(i-1)*.4,-.7,c(0),1,26]),[-.85,0,c(1),1,30],[.82,0,c(2),1,30],[.1,0,c(3),1,30]]; return {B:[SHIP("sh",{oars:3,men,hd:-45})],L:[{id:"rl",x:0,y:0,z:80,dy:-20,text:ROLE[S.role][0],tone:"sun"}]}; }}
    ]};
})();
const SINGIGEON=(()=>{
  // 원리와 역사만 다뤄요. 만드는 법, 재료 비율, 크기는 쓰지 않아요.
  const YR=[["1448년 무렵","세종 때 신기전이 만들어졌다고 알려져요. 불의 힘으로 날아가는 화살이에요."],["1451년 무렵","문종 때 화차를 정리했다고 알려져요. 신기전 여러 발을 한꺼번에 걸어 두고 쓰는 수레예요."],["1474년","성종 때 펴낸 책 ‘국조오례의서례’에 신기전 그림과 설명이 실렸어요."],["임진왜란(1592년~)","임진왜란 때에도 화차를 썼다는 기록이 있어요."]];
  const EV=[["1448년 무렵","세종 때 신기전"],["1451년 무렵","문종 때 화차"],["1474년","책에 그림이 실림"],["1592년~","임진왜란 때 기록"],["오늘날","복원 연구"]], SHOW=[3,0,4,2,1];
  const margin=t=>-8+t*.45, wob=t=>Math.min(70,20*Math.exp(-.06*margin(t)*2));
  const cart=(n,fl)=>{ const B=[{id:"cb",x:-70,y:-36,z:16,w:140,d:72,h:10,tone:"dark"},{...WHEEL,id:"cw1",x:-52,y:-50,z:0,w:46,d:10,h:46,tone:"dark"},{...WHEEL,id:"cw2",x:-52,y:40,z:0,w:46,d:10,h:46,tone:"dark"}]; seq(n,i=>B.push(part("heritage1Rocket","rk"+i,-50+i*25,0,{w:30,d:30,h:30,z:26,st:46,tb:50,fl,an:0}))); return B; };
  return {id:"singijeon",title:"신기전의 원리",sub:"뒤로 뿜어서 앞으로 가는 힘, 작용과 반작용이에요.",legend:EX,key:"신기전 화차 로켓 작용 반작용 세종 국조오례의서례 안정",
    init:()=>({step:0,yr:0,air:70,a:.7,bx:0,bv:0,go:0,vmax:0,hole:3,tail:40,tl:0,err:-1,m:50}), enter:S=>{ S.tl=0; S.err=-1; },
    changed:(S,k)=>{ if(k==="air"){ S.a=S.air/100; S.bx=0; S.bv=0; S.go=0; S.vmax=0; } },
    acts:{fly:(S,dt)=>{ S.go=1; if(S.a<=.004){ S.a=0; S.bv=Math.max(0,S.bv-1.2*S.bv*dt); S.bx=Math.min(300,S.bx+S.bv*dt*60); return S.bv>.03; } const r=.28*(.45+S.a), F=r*(.45+S.a)*9, m=1+1.5*S.a; S.bv+=(F/m-.35*S.bv)*dt; S.vmax=Math.max(S.vmax,S.bv); S.a=Math.max(0,S.a-r*dt); S.bx=Math.min(300,S.bx+S.bv*dt*60); return true; },
      reset:S=>{ S.a=S.air/100; S.bx=0; S.bv=0; S.go=0; S.vmax=0; }, put:(S,t)=>{ const i=+t; if(i===S.tl){ S.tl++; S.err=-1; } else S.err=i; }, again:S=>{ S.tl=0; S.err=-1; }},
    goals:[["화차와 신기전의 역사",0],["작용과 반작용",1],["불어나는 가스의 힘",2],["통과 화살대 구조",3],["꼬리와 안정",4],["기록과 복원",5],["밀면 밀려요",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["때",YR[S.yr][0],1]]; if(s===1) return [["남은 바람",Math.round(S.a*100)+"%",0],["속도",S.bv.toFixed(1),1],["최고 속도",S.vmax.toFixed(1),1]];
      if(s===2){ const F=S.hole*10; return [["밀어 주는 힘",F,0],["뿜는 시간",(10/S.hole).toFixed(1)+"초",1],["힘 × 시간","100",1]]; } if(s===3) return [["모양","통 + 화살대",1]];
      if(s===4){ const m=margin(S.tail); return [["바람 중심 − 무게중심",Math.round(m)+"칸",0],["흔들림",m>0?"바로 서요":"더 돌아요",1]]; }
      if(s===5) return [["맞춘 순서",S.tl+" / 5",1]]; const v1=100/S.m, v2=100/60; return [["나",v1.toFixed(1)+"m/s",0],["친구",v2.toFixed(1)+"m/s",1]]; },
    steps:[
      {n:"역사",k:"직접 해보기",h:"세종 때의 로켓 화살과 화차",
       b:`<p><b>신기전</b>은 15세기 조선의 로켓형 화살이에요. 불의 힘으로 날아가요. 여기서는 원리와 역사만 이야기해요.</p>`,
       c:S=>ctl(picks("때","yr",YR.map(y=>y[0]),S.yr))+`<p>${YR[S.yr][1]}</p>`,
       r:`만드는 법과 재료, 크기는 이 앱에서 다루지 않아요. 옛 책의 그림은 과학 박물관과 연구에서 볼 수 있어요.`,
       scene:S=>{ const y=S.yr; if(y===0) return {B:[part("heritage1Rocket","rk0",0,0,{w:40,d:40,h:100,st:60,tb:64,fl:.7,an:0})],L:[{id:"p0",x:0,y:0,z:110,dy:-30,text:"신기전 한 발",tone:"sun"}]};
         if(y===2) return {B:[part("doc","bk",-80,0,{w:100,d:34,h:120}),part("heritage1Rocket","rk0",90,0,{w:40,d:40,h:100,st:60,tb:64,an:0})],L:[{id:"p2",x:-80,y:0,z:120,dy:-30,text:"국조오례의서례(1474)",tone:"sun"},{id:"p2b",x:90,y:0,z:100,dy:-30,text:"그림으로 남았어요",tone:"mute"}]};
         return {B:cart(5,y===3?.8:0),L:[{id:"p1",x:0,y:0,z:60,dy:-40,text:y===3?"전쟁터의 화차":"화차: 여러 발을 한꺼번에",tone:"sun"}],V:[[0,0,120]]}; }},
      {n:"풍선",k:"직접 해보기",h:"뒤로 뿜으면 앞으로 가요",
       b:`<p>풍선 입을 놓으면 공기는 뒤로 나가고 풍선은 <b>앞으로</b> 가요. 밀어낸 것이 되밀어 주기 때문이에요. 이것이 <b>작용과 반작용</b>이에요.</p>`,
       c:S=>ctl(range("풍선의 바람 양","air",S.air,30,100,10,S.air+"%","적게","가득")+playBtn("fly","놓아 보기",16)+act("reset","다시 붙잡기",1))+`<p>${!S.go?"바람을 넣고 ‘놓아 보기’를 눌러 봐요.":S.a>0?`공기가 나가는 동안 풍선이 빨라져요. 속도 ${S.bv.toFixed(1)}.`:`공기가 다 빠지면 더는 밀어 주지 않아서 서서히 멈춰요. 최고 속도는 <b>${S.vmax.toFixed(1)}</b>이었어요.`}</p>`,
       r:`로켓이 날아가는 원리도 같아요. 로켓 일반은 machine 앱에서 한 번 더 만나요.`,
       scene:S=>{ const b=part("heritage1Rocket","bl",-200+S.bx,0,{w:60,d:60,h:60,kd:1,ar:Math.max(.25,S.a+.15),fl:S.go&&S.a>0?1:0,hl:1}); return {B:[b],L:[{id:"pb",x:-200+S.bx,y:0,z:30,dy:-60,text:S.go&&S.a>0?"풍선은 앞으로":"풍선",tone:S.go&&S.a>0?"sun":"mute"}],V:[[-260,0,60],[130,0,0]]}; }},
      {n:"가스의 힘",k:"직접 해보기",h:"좁은 구멍으로 빠지는 가스가 밀어요",legend:"가진 가스의 양이 정해져 있고, 구멍이 클수록 힘이 세다고 보고 계산한 모형이에요.",
       b:`<p>화약이 타면 좁은 통 안에서 가스가 많이 생겨 한 곳으로 빠져나가요. 같은 원리를 풍선으로 봐요. 구멍 크기를 바꿔 보세요.</p>`,
       c:S=>{ const F=S.hole*10, T=10/S.hole; return ctl(range("구멍의 크기","hole",S.hole,1,5,1,S.hole+"칸","작게","크게"))+`<p>힘은 ${F}, 다 뿜는 데 ${T.toFixed(1)}초예요. 힘 × 시간은 늘 <b>100</b>이에요.</p><p>${S.hole>3?"힘은 세지만 금방 끝나요.":S.hole<3?"힘은 약하지만 오래 밀어요.":"힘과 시간이 균형을 이뤄요."}</p>`; },
       r:`가스의 양이 같으면 총 밀어 준 양은 같고, 힘을 어떻게 나눠 쓸지가 달라져요.`,
       scene:S=>{ const F=S.hole*10, T=10/S.hole, bl=part("heritage1Rocket","bl",-170,0,{w:60,d:60,h:60,kd:1,ar:1,fl:1,hl:S.hole}), a=part("bar","bf",90,-50,{h:F*2.4,m:"acc",grow:1}), b=part("bar","bt",90,45,{h:T*12,m:"sun",grow:1}); return {B:[bl,a,b],L:[above(a,`힘 ${F}`,{tone:"mute"}),above(b,`시간 ${T.toFixed(1)}초`,{tone:"sun"})],V:[[-230,0,40],[180,0,130]]}; }},
      {n:"통과 화살대",k:"개념",h:"통과 화살대가 함께 날아가요",
       b:`<p>신기전은 종이 통을 긴 화살대에 단 모양이에요. 통에서 가스가 뒤로 나가면 통과 화살대가 <b>함께</b> 앞으로 날아가요.</p>`,
       r:`화살대는 몸을 곧게 잡아 줘요. 다음 단계에서 이 역할을 직접 만져 봐요.`,
       scene:()=>({B:[part("heritage1Rocket","rk0",0,0,{w:60,d:60,h:150,st:70,tb:70,fl:.9,an:0,fn:16})],L:[{id:"a1",x:0,y:0,z:130,dy:-34,text:"종이 통",tone:"sun"},{id:"a2",x:0,y:0,z:20,dy:22,text:"긴 화살대",tone:"mute"},{id:"a3",x:0,y:0,z:-12,dy:70,text:"가스가 나가는 쪽",tone:"ok"}],V:[[0,0,-30],[0,0,170]]})},
      {n:"꼬리",k:"직접 해보기",h:"꼬리가 길면 바로 서요",legend:"흔들림은 단순한 모형으로 어림한 값이에요.",
       b:`<p>바람을 받는 힘의 <b>중심</b>이 무게중심보다 뒤에 있으면, 기울어져도 스스로 바로 서요. 뒤에 단 꼬리의 길이를 바꿔 봐요.</p>`,
       c:S=>{ const m=margin(S.tail), w=wob(S.tail); return ctl(range("꼬리 길이","tail",S.tail,0,90,10,S.tail+"칸","없음","길게"))+`<p>바람의 중심(파란 마름모)이 무게중심(흑백 동그라미)보다 <b>${m>0?"뒤":"앞"}</b>에 있어요. ${m>0?`20도 기울어도 잠시 뒤 ${w.toFixed(1)}도로 줄어요.`:`20도 기울면 ${Math.round(w)}도까지 더 돌아요.`}</p>`; },
       r:`화살에 깃을 다는 이유와 같아요. 날개나 꼬리는 무게가 아니라 바람 쪽으로 중심을 옮겨 줘요.`,
       scene:S=>{ const m=margin(S.tail), w=wob(S.tail), r=part("heritage1Rocket","rk0",0,0,{w:60,d:60,h:150,st:S.tail,tb:64,fl:.8,an:m>0?w:Math.min(70,w),cp:m,fn:S.tail*.25}), bar=part("bar","mg",180,0,{h:Math.max(6,Math.abs(m)*2.2),m:m>0?"green":"bad",grow:1}); return {B:[r,bar],L:[above(bar,m>0?"안정":"불안정",{tone:m>0?"ok":"bad"}),{id:"rt",x:0,y:0,z:150,dy:-40,text:`꼬리 ${S.tail}칸 · 기울기 ${m>0?w.toFixed(1):Math.round(w)}도`,tone:"sun"}],V:[[0,0,-40],[200,0,150]]}; }},
      {n:"기록과 복원",k:"직접 해보기",h:"일어난 순서대로 놓아 봐요",
       b:`<p>신기전의 모습은 옛 책의 그림과 기록으로 알아요. 일어난 순서대로 눌러 보세요.</p>`,
       c:S=>ctl(`<div class="lb">다음에 일어난 일은?</div><div class="picks">${SHOW.map(i=>`<button type="button" data-run="put" data-text="${i}" aria-pressed="false" ${i<S.tl?"disabled":""}>${EV[i][1]}</button>`).join("")}</div>`+act("again","처음부터",1))+`<p>${S.tl>=5?"모두 맞췄어요! 옛날 이야기가 오늘로 이어졌어요.":S.err>=0?"아직 일러요. 더 오래된 일부터요.":S.tl?`좋아요. ${S.tl} / 5.`:"가장 먼저 있었던 일은?"}</p>`,
       r:`그림만으로는 다 알 수 없어서 복원에는 가정이 들어가요.`,
       scene:S=>{ const B=seq(S.tl,i=>part("doc","ev"+i,-260+i*130,0,{w:70,d:22,h:92,m:i===S.tl-1?"sun":"white",grow:1})); if(!B.length) B.push({id:"gh",x:-300,y:-30,z:0,w:600,d:60,h:2,tone:"ghost"}); return {B,L:B.length&&S.tl?B.map((b,i)=>under(b,EV[i][0],{tone:i===S.tl-1?"sun":"mute"})):[{id:"e0",x:0,y:0,z:0,dy:0,text:"순서를 맞춰 보세요",tone:"mute"}],V:[[-300,-30,0],[300,30,100]]}; }},
      {n:"밀면 밀려요",k:"직접 해보기",h:"밀면 나도 밀려요",
       b:`<p>스케이트를 탄 두 사람이 서로 밀면 <b>둘 다</b> 뒤로 밀려요. 가벼운 쪽이 더 빨리 가요. 로켓도 가스를 뒤로 보내서 앞으로 가요.</p>`,
       c:S=>{ const v1=100/S.m, v2=100/60; return ctl(range("내 몸무게","m",S.m,30,90,10,S.m+"kg","30kg","90kg"))+`<p>똑같은 힘으로 밀면 속도는 몸무게에 거꾸로 달라요. 나는 <b>${v1.toFixed(1)}m/s</b>, 60kg인 친구는 <b>${v2.toFixed(1)}m/s</b>로 밀려나요.</p>`; },
       r:`로켓은 아주 가벼운 가스를 아주 빠르게 보내서, 무거운 몸을 앞으로 보내요. 속도는 예시 값이에요.`,
       scene:S=>{ const v1=100/S.m, v2=100/60, a=part("person","me",-60-v1*40,0,{h:30+S.m*.4,m:"acc"}), b=part("person","fr",60+v2*40,0,{h:30+60*.4,m:"sun"}); return {B:[a,b],W:[{p:[[-70,0,20],[-70-v1*60,0,20]],tone:"acc",arrow:1},{p:[[70,0,20],[70+v2*60,0,20]],tone:"sun",arrow:1}],L:[under(a,`나 ${S.m}kg`),under(b,"친구 60kg",{tone:"mute"})],V:[[-230,0,0],[230,0,0]]}; }}
    ]};
})();
