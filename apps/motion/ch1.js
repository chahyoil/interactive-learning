"use strict";
/* 1장 움직임을 재요: 거리와 옮김, 그래프, 가속도, 낙하, 던진 공, 기준에 따른 속도.
   새 부품 셋: motion1Graph(그래프와 빗줄기 카드), motion1Rail(눈금 선로), motion1Mover(수레·평평한 차·공·배·깃털) */

/* ───────── 새 부품 ───────── */
ART.motion1Graph=(w,d,h,o)=>{
  const gw=o.gw, gh=o.gh, ml=o.ml??42, mb=o.mb??34, mt=o.mt??26, mr=o.mr??14, pw=gw-ml-mr, ph=gh-mt-mb, q=v=>v.toFixed(1);
  const F=v=>String(+v.toFixed(1)).replace("-","−"), K={acc:"var(--acc)",sun:"var(--sun-d)",bad:"var(--bad)",green:"#3b8152",ink:"#35445f",mute:"#9fb1c6"}, cl=c=>K[c]||c||K.ink;
  const tx=(x,y,t,c,a="middle",s=11.5,halo)=>`<text x="${q(x)}" y="${q(y)}" font-size="${s}" style="fill:${c};text-anchor:${a};${halo?"stroke:#fbf8f1;stroke-width:3.5px;paint-order:stroke;":""}">${esc(t)}</text>`;
  let s=`<rect x="0" y="${-gh}" width="${gw}" height="${gh}" rx="9" style="fill:${o.bg||"#fbf8f1"};stroke:#23211d;stroke-width:1.9"/>`;
  if(o.rain!==undefined){ // 빗줄기 카드: rv는 차의 속력(m/s), car가 1이면 차 안에서 본 모습
    const v=o.rain, n=Math.hypot(v,5), dx=o.car?-v/n:0, dy=o.car?5/n:1, gy=-26;
    s+=tx(10,-gh+15,o.title||"",K.ink,"start",12.5);
    for(let i=0;i<8;i++){ const x=22+i*(gw-44)/7+(o.car?10:0), y=-gh+36+(i%3)*16; s+=`<polyline points="${q(x)},${q(y)} ${q(x+dx*42)},${q(y+dy*42)}" style="fill:none;stroke:#4f7fb8;stroke-width:2.6;stroke-linecap:round"/>`; }
    s+=`<rect x="0" y="${gy}" width="${gw}" height="26" rx="0" style="fill:#d9d2c0"/><rect x="0" y="${gy-1}" width="${gw}" height="2" style="fill:#9a927f"/>`;
    const cx=gw/2-34, cy=gy-1;
    s+=`<path d="M${q(cx)} ${q(cy-8)}h74v-18h-14l-10-14h-30l-10 14h-10z" style="fill:var(--acc)"/><path class="n" d="M${q(cx+16)} ${q(cy-26)}l7-11h20l7 11z" style="fill:#dff0ff"/><circle cx="${q(cx+16)}" cy="${q(cy-4)}" r="7" style="fill:#2a3550"/><circle cx="${q(cx+58)}" cy="${q(cy-4)}" r="7" style="fill:#2a3550"/>`;
    if(!o.car&&v>0) s+=`<polyline points="${q(cx+12)},${q(cy-58)} ${q(cx+62)},${q(cy-58)} ${q(cx+54)},${q(cy-64)} ${q(cx+62)},${q(cy-58)} ${q(cx+54)},${q(cy-52)}" style="fill:none;stroke:var(--sun-d);stroke-width:3;stroke-linecap:round;stroke-linejoin:round"/>`+tx(cx+68,cy-58,v+" m/s","#8a5a10","start",12);
    if(o.car) s+=tx(gw-10,-gh+15,Math.round(Math.atan2(v,5)*180/Math.PI)+"° 기울어요","#8a5a10","end",12.5);
    return s;
  }
  const [x0,x1]=o.xr, [y0,y1]=o.yr, X=x=>ml+(x-x0)/(x1-x0)*pw, Y=y=>-(mb+(y-y0)/(y1-y0)*ph), pl=a=>a.map(p=>q(X(p[0]))+","+q(Y(p[1]))).join(" "), xs=o.xs||1, ys=o.ys||1;
  for(let i=Math.ceil(x0/xs-1e-9);i*xs<=x1+1e-9;i++){ const v=i*xs; s+=`<line x1="${q(X(v))}" y1="${q(Y(y0))}" x2="${q(X(v))}" y2="${q(Y(y1))}" style="stroke:#e6dfce;stroke-width:1"/>`+tx(X(v),Y(y0)+12,F(v),"#5b6c8a"); }
  for(let i=Math.ceil(y0/ys-1e-9);i*ys<=y1+1e-9;i++){ const v=i*ys; s+=`<line x1="${q(X(x0))}" y1="${q(Y(v))}" x2="${q(X(x1))}" y2="${q(Y(v))}" style="stroke:${v===0&&y0<0?"#7a8aa3":"#e6dfce"};stroke-width:${v===0&&y0<0?1.6:1}"/>`+tx(ml-6,Y(v),F(v),"#5b6c8a","end"); }
  s+=`<polyline points="${q(X(x0))},${q(Y(y1))} ${q(X(x0))},${q(Y(y0))} ${q(X(x1))},${q(Y(y0))}" style="fill:none;stroke:#35445f;stroke-width:1.7"/>`;
  s+=tx(gw-mr,-5,o.xn||"",K.ink,"end",12)+tx(ml+6,-gh+13,o.yn||"",K.ink,"start",12);
  for(const a of o.A||[]) s+=`<polygon class="n" points="${pl(a.p)}" style="fill:${cl(a.c)};opacity:${a.a??.3}"/>`;
  for(const a of o.Ln||[]) s+=`<polyline points="${pl(a.p)}" style="fill:none;stroke:${cl(a.c)};stroke-width:${a.w||2};stroke-linecap:round;stroke-linejoin:round;${a.d?"stroke-dasharray:5 5;":""}"/>`;
  for(const a of o.S||[]) s+=`<polyline points="${pl(a.p)}" style="fill:none;stroke:${cl(a.c)};stroke-width:${a.w||3.4};stroke-linecap:round;stroke-linejoin:round;${a.d?"stroke-dasharray:6 6;":""}"/>`;
  for(const a of o.D||[]) s+=`<circle cx="${q(X(a.x))}" cy="${q(Y(a.y))}" r="${a.r||6}" style="fill:${cl(a.c)}"/>`;
  for(const a of o.T||[]) s+=tx(X(a.x),Y(a.y),a.t,cl(a.c),a.a||"middle",a.s||12,1);
  return s;
};
SIZE.motion1Graph=[2,2,2];

ART.motion1Rail=(w,d,h,o)=>{
  const k=o.k, pad=o.pad, m0=o.m0, m1=o.m1, e=o.every||1, xs=m=>pad+(m-m0)*k;
  let s=cube(0,0,0,w,d,h,MAT.navy);
  for(let m=Math.ceil(m0*2)/2;m<=m1+1e-9;m+=.5) s+=cube(xs(m)-2.5,6,h,5,d-12,1.6,MAT.card);
  s+=cube(0,d*.22,h+1.6,w,3.4,2.2,MAT.steel)+cube(0,d*.78-3.4,h+1.6,w,3.4,2.2,MAT.steel);
  for(let m=Math.ceil(m0);m<=m1+1e-9;m++){ const big=Math.round(m)%e===0; s+=onT(xs(m)-1,d*.78+2,2,big?7:4,h,"#fff"); if(big) s+=word(String(m).replace("-","−"),"T",xs(m),d-5,h,12,"#fff"); }
  return s+word(o.unit||"m","T",8,d-5,h,12,"#ffd98a");
};
SIZE.motion1Rail=[200,70,10];

ART.motion1Mover=(w,d,h,o)=>{
  const kd=o.kind||"cart", q=v=>v.toFixed(1), roll=o.roll||0;
  const wheel=(x,y,z,r)=>{ const [a,b]=P(x,y,z); let s=`<g transform="matrix(${C.toFixed(4)},.5,0,1,${q(a)},${q(b)})"><circle r="${r}" style="fill:#2a3550"/><circle class="n" r="${q(r*.56)}" style="fill:#c9d3df"/>`; for(let i=0;i<3;i++){ const t=roll+i*Math.PI/3, c=Math.cos(t)*r*.52, e=Math.sin(t)*r*.52; s+=`<path class="i" d="M${q(-c)} ${q(-e)}L${q(c)} ${q(e)}" style="fill:none;stroke:#2a3550;stroke-width:1.5"/>`; } return s+`<circle class="n" r="${q(r*.17)}" style="fill:#2a3550"/></g>`; };
  if(kd==="cart"){ const r=9, m=mat(o,"acc"), bz=r+2, bh=h-bz-3;
    return wheel(w*.2,2.5,r,r)+wheel(w*.8,2.5,r,r)+cube(0,3,bz,w,d-6,bh,m)+onT(6,9,w-12,d-18,bz+bh,"rgba(255,255,255,.3)")+onR(d*.28,bz+bh*.2,d*.44,bh*.5,w,"#ffe9a8")+wheel(w*.2,d-2.5,r,r)+wheel(w*.8,d-2.5,r,r)+(o.text?word(o.text,"F",w/2,d-3,bz+bh*.5,o.fs||14,"#fff"):""); }
  if(kd==="flat"){ const r=7, m=mat(o,"acc");
    return wheel(w*.16,2.5,r,r)+wheel(w*.84,2.5,r,r)+cube(0,2,r+1,w,d-4,5,MAT.steel)+cube(0,2,r+6,w,3,13,m)+cube(0,2,r+6,3,d-4,13,m)+cube(w-3,2,r+6,3,d-4,13,m)+wheel(w*.16,d-2.5,r,r)+wheel(w*.84,d-2.5,r,r); }
  if(kd==="ball"){ const R=Math.min(w,d,h)/2, [a,b]=P(w/2,d/2,h/2), m=MAT[o.m||"sun"], r=R*RX;
    return `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[1]}"/><circle class="n" cx="${q(a-r*.28)}" cy="${q(b-r*.3)}" r="${q(r*.52)}" style="fill:${m[0]};opacity:.75"/><circle class="n" cx="${q(a-r*.42)}" cy="${q(b-r*.46)}" r="${q(r*.14)}" style="fill:#fff;opacity:.9"/>`; }
  if(kd==="boat"){ const H=h*.7, bw=d*.74, m=mat(o,"card");
    return cube(0,0,0,w,bw,H,m)+pg([[0,bw,H],[w,bw,H],[w/2,d,H]],m[0])+pg([[w,bw,H],[w/2,d,H],[w/2,d,0],[w,bw,0]],m[2])+pg([[0,bw,H],[w/2,d,H],[w/2,d,0],[0,bw,0]],m[1])+onT(5,5,w-10,bw-10,H,"rgba(255,255,255,.3)")+cube(w*.2,bw*.2,H,w*.6,bw*.42,13,MAT.white)+onF(w*.28,H+4,w*.44,6,bw*.62,"#7cc4ff"); }
  if(kd==="feather"){ const [a,b]=P(w/2,d/2,h/2);
    return `<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(h*.15)}" ry="${q(h*.46)}" transform="rotate(18 ${q(a)} ${q(b)})" style="fill:#fff"/><path class="i" d="M${q(a-h*.2)} ${q(b+h*.5)}L${q(a+h*.14)} ${q(b-h*.5)}" style="fill:none;stroke:#8a99ad;stroke-width:2"/>`; }
  return "";
};
SIZE.motion1Mover=[66,44,36];

/* ───────── 레슨 ───────── */
const [DISPL,VGRAPH,ACCEL,FALL,RELMOT]=(()=>{
  const SQ3=Math.sqrt(3), fx=(v,n=1)=>String(+v.toFixed(n)).replace("-","−"), sg=v=>v>0?"+"+fx(v):fx(v), cut=(v,a,b)=>Math.max(a,Math.min(b,v));
  const fl=(u,v)=>[u/SQ3,-u/SQ3,v];                                   // 화면 가로 u, 높이 v 에 놓이는 점 (옆에서 본 그림용)
  const gbox=(id,sx,sy,gw,gh,o)=>({id,art:"motion1Graph",x:sy+sx/(2*C),y:sy-sx/(2*C),z:0,w:2,d:2,h:2,gw,gh,...o,tone:"art"});
  const gcam=(sx,sy,gw,gh)=>[[0,0],[gw,0],[0,-gh],[gw,-gh]].map(([u,v])=>[sy+v+(sx+u)/(2*C),sy+v-(sx+u)/(2*C),0]);
  const rail=(m0,m1,k,every=1,y=0,id="rail")=>{ const mid=(m0+m1)/2, pad=16; return {X:m=>(m-mid)*k,B:{id,art:"motion1Rail",x:(m0-mid)*k-pad,y:y-35,z:-10,w:(m1-m0)*k+2*pad,d:70,h:10,tone:"art",k,m0,m1,pad,every}}; };
  const mv=(kind,id,x,y,o={})=>{ const dim={cart:[66,44,36],flat:[104,44,13],ball:[28,28,28],boat:[44,70,16],feather:[30,10,40]}[kind], w=o.w??dim[0], d=o.d??dim[1]; return {id,art:"motion1Mover",kind,h:dim[2],z:0,...o,w,d,tone:"art"+(o.tone?" "+o.tone:""),x:x-w/2,y:y-d/2}; };
  const sph=(id,u,v,R,m="sun",o={})=>{ const [a,b,z]=fl(u,v); return {id,art:"motion1Mover",kind:"ball",m,w:2*R,d:2*R,h:2*R,x:a-R,y:b-R,z:z-R,tone:"art",...o}; };
  const arr=(p,tone="acc")=>({p,tone,arrow:1,over:1});
  const ghost=(id,x,y,w,d,h,face)=>({id,x:x-w/2,y:y-d/2,z:0,w,d,h,tone:"ghost",face,fs:15});
  const gh=(id,x,y,w,d,h,face,cx)=>ghost(id,x,y,w,d,h,Math.abs(cx-x)<100?"":face);   // 수레가 가까이 오면 점선 상자의 글자를 빼요
  const lerp=(Q,t)=>{ for(let i=1;i<Q.length;i++) if(t<=Q[i][0]||i===Q.length-1){ const [a,b]=Q[i-1], [c,e]=Q[i]; return b+(e-b)*cut((t-a)/(c-a),0,1); } };
  // 시계 상태: 단계마다 끝 시간 dur(S)와 처음 보이는 시각 ini(숫자 또는 "e"=끝)
  const clk=(dur,ini,rate=()=>1)=>{ const rest=S=>{ const i=ini[S.step]; S.t=typeof i==="function"?i(S):i==="e"?dur(S):i; };
    return {enter:rest,changed:(S,k)=>{ if(k!=="t") rest(S); },acts:{go:(S,dt)=>{ const e=dur(S); if(S.t>=e-1e-9) S.t=0; S.t=Math.min(e,S.t+dt*rate(S)); return S.t<e-1e-9; }}}; };
  const go=(text="달려 보기")=>playBtn("go",text,16), tm=S=>["시간",fx(S.t)+" s"];

  /* ═════════ 1. 얼마나 멀리, 얼마나 빨리 ═════════ */
  const DISPL=(()=>{
    const R=rail(-.5,10.5,40), R2=rail(-11,11,21,2), R3=rail(-3.5,8,34), X=R.X, SP=[1,2,3,6], REF=["천천히 걷는 속도쯤","빠르게 걷거나 가볍게 뛰는 속도쯤","천천히 뛰는 속도쯤","꽤 빠르게 뛰는 속도쯤","자전거로 달리는 속도쯤","자전거로 힘껏 달리는 속도쯤","빠른 자전거 속도쯤","어린이 보호 구역 제한 속도와 비슷해요","시속 30 km를 조금 넘어요"];
    const PH=[["시속 36 km로 달려요",0,0,"36 km/h"],["동쪽으로 시속 36 km로 달려요",1,1,"36 km/h"],["초속 3 m로 걸어요",0,0,"3 m/s"],["서쪽으로 초속 3 m로 걸어요",1,-1,"3 m/s"],["속도계가 60 km/h를 가리켜요",0,0,"60 km/h"],["오른쪽으로 초속 5 m예요",1,1,"5 m/s"]];
    const WHY=["방향 이야기가 없어요. 빠르기만 말했으니 <b>속력</b>이에요.","동쪽이라는 방향이 붙었어요. 그래서 <b>속도</b>예요.","방향 이야기가 없어요. 빠르기만 말했으니 <b>속력</b>이에요.","서쪽이라는 방향이 붙었어요. 그래서 <b>속도</b>예요.","이름은 속도계지만 방향 없이 빠르기만 보여 줘서 <b>속력</b>이에요.","오른쪽이라는 방향이 붙었어요. 그래서 <b>속도</b>예요."];
    const trip=(s,out,start)=>s<=out?start+s:start+out-(s-out);
    const dur=S=>[(6+S.bk)/3,6/SP[S.sp],2,0,(6+[0,3,6][S.r])/3,0,0][S.step], base=clk(dur,["e","e","e",0,"e",0,0]);
    const XT=t=>-2+2*t;
    return {id:"displacement",title:"얼마나 멀리, 얼마나 빨리",sub:"수레가 달린 거리와 자리가 바뀐 양을 따로 재 봐요.",legend:EX,key:"거리 옮김 변위 속력 속도 평균 단위 km/h m/s",
      init:()=>({step:0,t:0,bk:2,sp:1,dir:0,vm:3,a:0,b:2,r:1,p:0,ans:-1,res:"------",v7:5}),
      enter:base.enter, acts:{...base.acts,next:S=>{ S.p=(S.p+1)%6; S.ans=-1; }},
      changed:(S,k)=>{ base.changed(S,k); if(k==="ans"){ const c=S.ans===PH[S.p][1]?"o":"x"; S.res=S.res.slice(0,S.p)+c+S.res.slice(S.p+1); } },
      goals:[["거리와 옮김",0],["평균 속력",1],["속도의 방향",2],["왕복과 평균 속도",4],["속력과 속도 가려내기",5],["단위 바꾸기",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["움직인 거리",6+S.bk+" m"],["옮김",sg(6-S.bk)+" m",1]];
        if(s===1) return [["속력",SP[S.sp]+" m/s"],["걸린 시간",fx(6/SP[S.sp])+" s",1]];
        if(s===2){ const v=(S.dir?-1:1)*S.vm; return [["속도",sg(v)+" m/s"],["2초 뒤 위치",sg(2*v)+" m",1]]; }
        if(s===3){ const a=S.a, b=Math.max(S.b,a+1); return [["처음 위치",fx(XT(a))+" m"],["나중 위치",fx(XT(b))+" m"],["옮김",sg(XT(b)-XT(a))+" m",1]]; }
        if(s===4){ const r=[0,3,6][S.r], T=(6+r)/3; return [["평균 속력","3 m/s"],["평균 속도",fx((6-r)/T)+" m/s",1]]; }
        if(s===5) return [["지금 말",S.p+1+" / 6"],["맞힌 말",S.res.split("o").length-1+" / 6",1]];
        return [["속력",S.v7+" m/s"],["같은 속력",fx(S.v7*3.6)+" km/h",1]]; },
      steps:[
        {n:"거리와 옮김",k:"직접 해보기",h:"간 길과 달라진 자리는 달라요",legend:EX,
          b:`<p><b>거리</b>는 걸어간 길 전체의 길이예요. <b>옮김</b>(변위)은 처음 자리에서 지금 자리까지 방향이 붙은 값이에요.</p><p>1 m에서 7 m까지 갔다가 돌아와요.</p>`,
          c:S=>{ const L=6+S.bk, d=6-S.bk; return ctl(range("되돌아오는 길이","bk",S.bk,0,6,1,S.bk+" m","안 돌아와요","처음 자리까지")+go())+`<p>거리는 6 + ${S.bk} = <b>${L} m</b>, 옮김은 ${7-S.bk} − 1 = <b>${sg(d)} m</b>예요.</p>`; },
          r:`옮김은 처음 자리로 돌아오면 0이 돼요.`,
          hud:S=>[["움직인 거리",6+S.bk+" m"],["옮김",sg(6-S.bk)+" m",1]],
          scene:S=>{ const L=6+S.bk, d=6-S.bk, m=trip(Math.min(L,3*S.t),6,1), B=[R.B,gh("home",X(1),0,66,44,36,"출발",X(m)),mv("cart","cart",X(m),0,{roll:X(m)/9})], W=[arr([[X(1),-56,3],[X(7),-56,3]],"acc")];
            if(S.bk) W.push(arr([[X(7),-70,3],[X(7-S.bk),-70,3]],"acc")); if(d) W.push(arr([[X(1),58,3],[X(7-S.bk),58,3]],"sun"));
            return {B,W,L:[{id:"pd",x:X(4),y:-70,z:3,dy:-26,text:`움직인 거리 ${L} m`,tone:"mute"},{id:"po",x:X(d?1+d/2:1),y:58,z:3,dy:28,text:d?`옮김 ${sg(d)} m`:"옮김 0 m",tone:"sun"}]}; }},
        {n:"평균 속력",k:"직접 해보기",h:"걸린 시간은 거리 ÷ 속력이에요",legend:EX,
          b:`<p><b>평균 속력</b>은 거리 ÷ 걸린 시간이에요. 거꾸로 시간은 거리 ÷ 속력으로 구해요.</p><p>6 m를 달리는 속력을 골라요.</p>`,
          c:S=>{ const v=SP[S.sp], T=6/v; return ctl(picks("수레의 속력","sp",SP.map(x=>x+" m/s"),S.sp)+go())+`<p>6 m ÷ ${v} m/s = <b>${fx(T)}초</b>예요.</p>`; },
          r:`계기판은 지금 순간의 속력이고, 평균 속력은 전체의 평균이에요.`,
          hud:S=>[["속력",SP[S.sp]+" m/s"],["걸린 시간",fx(6/SP[S.sp])+" s",1],["지난 시간",fx(S.t)+" s"]],
          scene:S=>{ const v=SP[S.sp], m=Math.min(6,v*S.t), ck=part("clock","ck",X(8.4),-105,{t:S.t/6}); return {B:[R.B,mv("cart","cart",X(m),0,{roll:X(m)/9}),{id:"s0",x:X(0)-2,y:-38,z:0,w:4,d:4,h:52,tone:"acc"},{id:"s6",x:X(6)-2,y:-38,z:0,w:4,d:4,h:52,tone:"sun"},ck],W:[arr([[X(0),50,3],[X(6),50,3]],"acc")],
            L:[{id:"ps",x:X(0),y:-38,z:52,dy:-24,text:"출발",tone:"mute"},{id:"pf",x:X(6),y:-38,z:52,dy:-24,text:"도착 6 m",tone:"sun"},under(ck,"6초에 한 바퀴")]}; }},
        {n:"방향 속도",k:"직접 해보기",h:"+와 −로 방향을 나타내요",legend:EX,
          b:`<p><b>속도</b>는 속력에 방향을 붙인 값이에요. 오른쪽은 +, 왼쪽은 −로 적어요.</p>`,
          c:S=>{ const v=(S.dir?-1:1)*S.vm; return ctl(picks("가는 방향","dir",["오른쪽 (+)","왼쪽 (−)"],S.dir)+range("속력","vm",S.vm,1,5,1,S.vm+" m/s","1","5")+go())+`<p>속도 <b>${sg(v)} m/s</b>로 2초 가면 <b>${sg(2*v)} m</b> 자리예요.</p>`; },
          r:`부호는 방향만 알려 줘요. −라고 느린 건 아니에요.`,
          hud:S=>{ const v=(S.dir?-1:1)*S.vm; return [["속도",sg(v)+" m/s"],["2초 뒤 위치",sg(2*v)+" m",1],tm(S)]; },
          scene:S=>{ const v=(S.dir?-1:1)*S.vm, x=v*S.t, X2=R2.X; return {B:[R2.B,mv("cart","cart",X2(x),0,{roll:X2(x)/9})],W:[arr([[X2(x),0,52],[X2(x)+v*16,0,52]],"sun")],
            L:[{id:"pv",x:X2(x),y:0,z:52,dy:-30,text:`속도 ${sg(v)} m/s`,tone:"sun"},{id:"pm",x:X2(-11),y:35,z:0,dy:26,text:"− 왼쪽",tone:"mute"},{id:"pp",x:X2(11),y:35,z:0,dy:26,text:"오른쪽 +",tone:"mute"}]}; }},
        {n:"위치 표",k:"직접 해보기",h:"위치를 표로 적어 봐요",legend:EX,
          b:`<p>수레는 −2 m에서 출발해 1초마다 2 m씩 가요. <b>옮김 = 나중 위치 − 처음 위치</b>예요.</p>`,
          c:S=>{ const a=S.a, b=Math.max(S.b,a+1), cell=(i)=>{ const t=fx(XT(i)); return i===a||i===b?`<b>${t}</b>`:t; }; return ctl(range("처음 시각","a",a,0,3,1,a+" s","0 s","3 s")+range("나중 시각","b",b,1,4,1,b+" s","1 s","4 s"))+table(["시각 (s)","0","1","2","3","4"],[["위치 (m)",...[0,1,2,3,4].map(cell)]])+`<p>옮김 = ${fx(XT(b))} − (${fx(XT(a))}) = <b>${sg(XT(b)-XT(a))} m</b>예요.</p>`; },
          r:`0을 어디에 잡아도 옮김은 같아요.`,
          hud:S=>[["처음 위치",fx(XT(S.a))+" m"],["나중 위치",fx(XT(Math.max(S.b,S.a+1)))+" m"],["옮김",sg(XT(Math.max(S.b,S.a+1))-XT(S.a))+" m",1]],
          scene:S=>{ const a=S.a, b=Math.max(S.b,a+1), xa=XT(a), xb=XT(b), X3=R3.X; return {B:[R3.B,ghost("g0",X3(xa),0,66,44,36,a+" s"),mv("cart","cart",X3(xb),0,{roll:X3(xb)/9})],W:[arr([[X3(xa),58,3],[X3(xb),58,3]],"sun")],
            L:[{id:"po",x:X3((xa+xb)/2),y:58,z:3,dy:28,text:`옮김 ${sg(xb-xa)} m`,tone:"sun"},{id:"pb",x:X3(xb),y:0,z:36,dy:-22,text:`${b} s`,tone:"mute"}]}; }},
        {n:"왕복",k:"직접 해보기",h:"갔다 오면 옮김은 0이에요",legend:EX,
          b:`<p>수레가 3 m/s로 6 m 갔다가 되돌아와요. <b>평균 속도</b>는 옮김 ÷ 시간이에요.</p>`,
          c:S=>{ const r=[0,3,6][S.r], T=(6+r)/3; return ctl(picks("돌아오는 곳","r",["안 돌아와요","3 m 돌아와요","처음 자리까지"],S.r)+go())+`<p>속력 ${6+r} ÷ ${fx(T)} = <b>3 m/s</b>, 속도 ${6-r} ÷ ${fx(T)} = <b>${fx((6-r)/T)} m/s</b>예요.</p>`; },
          r:`출발점으로 돌아오는 경기도 평균 속도는 0이에요.`,
          hud:S=>{ const r=[0,3,6][S.r], T=(6+r)/3; return [["평균 속력","3 m/s"],["평균 속도",fx((6-r)/T)+" m/s",1],tm(S)]; },
          scene:S=>{ const r=[0,3,6][S.r], L=6+r, T=L/3, m=trip(Math.min(L,3*S.t),6,1), va=(6-r)/T, ck=part("clock","ck",X(9.2),-110,{t:S.t/4}), b1=part("bar","b1",X(-.5),-110,{w:40,d:40,h:42,m:"acc"}), b2=part("bar","b2",X(3.8),-110,{w:40,d:40,h:Math.max(3,va*14),m:"sun"});
            return {B:[R.B,ghost("home",X(1),0,66,44,36,"출발"),mv("cart","cart",X(m),0,{roll:X(m)/9}),b1,b2,ck],L:[above(b1,"평균 속력 3 m/s",{tone:"mute"}),above(b2,`평균 속도 ${fx(va)} m/s`,{tone:"sun"}),under(ck,"4초에 한 바퀴")]}; }},
        {n:"속력? 속도?",k:"직접 해보기",h:"방향이 있는지 가려내요",legend:"말이 방향을 말하는지 보고 골라요.",
          b:`<p>방향 없이 빠르기만 말하면 <b>속력</b>, 방향까지 말하면 <b>속도</b>예요.</p>`,
          c:S=>{ const [tx,kind]=PH[S.p], a=S.ans; return ctl(`<p><b>“${tx}”</b></p>`+picks("이 말은 무엇일까요?","ans",["속력","속도"],a)+GAP+act("next","다음 말",1))+(a<0?`<p>고르면 까닭을 알려 줘요.</p>`:`<p><b>${a===kind?"맞아요!":"아쉬워요."}</b> ${WHY[S.p]}</p>`); },
          r:`일상에서는 섞어 쓰지만 과학에서는 방향으로 나눠요.`,
          hud:S=>[["지금 말",S.p+1+" / 6"],["맞힌 말",S.res.split("o").length-1+" / 6",1]],
          scene:S=>{ const [tx,kind,dr,val]=PH[S.p], a=S.ans, c=X(5); return {B:[R.B,mv("cart","cart",c,0,{roll:c/9})],W:dr?[arr([[c,0,52],[c+dr*84,0,52]],"sun")]:[],
            L:[{id:"pt",x:c,y:0,z:52,dy:-34,text:`“${tx}”`,tone:a<0?"sun":a===kind?"ok":"bad"},{id:"pw",x:X(-.5),y:0,z:0,dy:-34,text:"서쪽",tone:"mute"},{id:"pe",x:X(10.5),y:0,z:0,dy:-34,text:"동쪽",tone:"mute"},{id:"pn",x:c,y:40,z:0,dy:34,text:val,tone:"mute"}]}; }},
        {n:"단위 바꾸기",k:"직접 해보기",h:"km/h와 m/s를 오가요",legend:EX,
          b:`<p>1 km = 1000 m, 1시간 = 3600초라서 <b>1 m/s = 3.6 km/h</b>예요. 속력을 골라 두 단위로 읽어요.</p>`,
          c:S=>{ const v=S.v7, k=v*3.6; return ctl(range("속력","v7",v,1,9,1,v+" m/s","1","9"))+`<p>${v} m/s × 3.6 = <b>${fx(k)} km/h</b>예요. ${REF[v-1]}.</p>`; },
          r:`계기판은 km/h, 과학 계산은 m/s를 많이 써요.`,
          hud:S=>[["속력",S.v7+" m/s"],["같은 속력",fx(S.v7*3.6)+" km/h",1]],
          scene:S=>{ const v=S.v7, k=v*3.6, b1=part("bar","b1",-90,0,{w:56,d:56,h:v*22,m:"acc",grow:1}), b2=part("bar","b2",90,0,{w:56,d:56,h:v*22,m:"sun",grow:1}); return {B:[b1,b2],W:[{p:[[-90,0,v*22+10],[90,0,v*22+10]],tone:"mute"}],L:[above(b1,`${v} m/s`,{tone:"mute"}),above(b2,`${fx(v*3.6)} km/h`,{tone:"sun"}),{id:"eq",x:0,y:0,z:v*22+10,dy:-22,text:"같은 빠르기",tone:"ok"}],V:[[0,0,230]]}; }}
      ]};
  })();

  /* ═════════ 2. 그래프로 읽는 움직임 ═════════ */
  const VGRAPH=(()=>{
    const R=rail(-.5,10.5,36), X=R.X, XA=t=>1+2*t, XB=t=>1+t*t/2, TRIP=[[0,1],[2,5],[3,5],[5,1]];
    const cv=(f,a,b,n=20)=>Array.from({length:n+1},(_,i)=>{ const t=a+(b-a)*i/n; return [t,f(t)]; });
    const ST=[{P:[[0,1],[2,5],[4,5],[6,6]],opt:["빠르게 가다 쉬고, 천천히","빠르게 가다 쉬고, 되돌아와요","천천히 가다 쉬고, 빠르게"],ok:0},
      {P:[[0,6],[4,2],[6,2]],opt:["0 m 쪽으로 와서 멈춰요","0 m에서 멀어져 멈춰요","멈췄다가 갑자기 달려요"],ok:0},
      {P:[[0,1],[3,4],[4,4],[6,8]],opt:["계속 같은 속도로 가요","천천히 가다 쉬고, 2배로 빨라요","가다가 되돌아와서 또 가요"],ok:1}];
    const slopes=P=>P.slice(1).map((q,i)=>(q[1]-P[i][1])/(q[0]-P[i][0]));
    const SEG=[[0,2],[2,3],[3,5]], SEGV=[2,0,-2], SEGN=["앞으로 가요","멈춰 있어요","되돌아와요"];
    const MS=["일정하게 2 m/s","0에서 점점 빨라져요"];
    const dur=S=>[4,0,4,0,0,6,6][S.step], base=clk(dur,[2,0,2,0,0,0,"e"]);
    const cart=(x)=>mv("cart","cart",X(x),0,{roll:X(x)/9});
    const one=(P,o={})=>gbox("g",-10,-120,290,200,{xr:[0,4],yr:[0,10],xs:1,ys:2,xn:"시간 (s)",yn:"위치 (m)",...o});
    const V1=gcam(-10,-120,290,200), V2=[...gcam(-10,-250,290,125),...gcam(-10,-120,290,125)];
    const p7=S=>[[0,1],[2,S.p2],[4,S.p4],[6,S.p6]], ok7=S=>S.p2===5&&S.p4===5&&S.p6===1;
    return {id:"vgraph",title:"그래프로 읽는 움직임",sub:"위치-시간, 속도-시간 그래프의 점이 수레와 함께 움직여요.",legend:EX,key:"그래프 위치-시간 속도-시간 기울기 넓이 멈춤 되돌아옴",
      init:()=>({step:0,t:2,vv:2,ma:0,mot:0,ts:3,seg:0,gs:-1,gi:0,st:-1,p2:3,p4:3,p6:3,hint:0}),
      enter:base.enter, acts:{...base.acts,g:S=>{ S.gi=(S.gi+1)%3; S.st=-1; S.t=0; },hint:S=>{ S.hint=1-S.hint; }},
      changed:(S,k)=>{ base.changed(S,k); if(k==="seg") S.gs=-1; },
      goals:[["위치-시간 그래프",0],["기울기는 속도",1],["속도-시간 그래프",2],["넓이는 옮긴 거리",3],["멈춤과 되돌아옴",4],["그래프 그려 보기",6]],
      hud:S=>{ const s=S.step, t=S.t;
        if(s===0) return [tm(S),["위치",fx(XA(t))+" m",1]];
        if(s===1) return [["속도",S.vv+" m/s"],["기울기",S.vv+" m/s",1]];
        if(s===2){ const b=S.mot; return [tm(S),["위치",fx(b?XB(t):XA(t))+" m"],["속도",fx(b?t:2)+" m/s",1]]; }
        if(s===3) return [["지난 시간",S.ts+" s"],["넓이 (옮긴 거리)",fx(S.mot?S.ts*S.ts/2:2*S.ts)+" m",1]];
        if(s===4) return [["구간",SEG[S.seg].join("~")+"초"],["속도",sg(SEGV[S.seg])+" m/s",1]];
        if(s===5) return [tm(S),["위치",fx(lerp(ST[S.gi].P,t))+" m",1]];
        const sl=slopes(p7(S)); return [["구간 속도",sl.map(sg).join(", ")+" m/s",1],["미션",ok7(S)?"성공":"도전 중"]]; },
      steps:[
        {n:"위치 그래프",k:"직접 해보기",h:"점의 높이가 수레의 위치예요",
          b:`<p><b>위치-시간 그래프</b>는 가로에 시간, 세로에 위치를 그려요. 점 하나가 그 순간의 수레 자리예요.</p>`,
          c:S=>ctl(range("시간","t",S.t,0,4,.1,fx(S.t)+" s","0 s","4 s")+go())+`<p>${fx(S.t)}초일 때 점의 높이는 <b>${fx(XA(S.t))} m</b>이고, 수레도 그 자리에 있어요.</p>`,
          r:`그래프는 길의 모양이 아니라 시간별 위치를 이은 선이에요.`,
          scene:S=>{ const t=S.t, x=XA(t); return {B:[R.B,cart(x),one(0,{S:[{p:[[0,1],[4,9]],c:"acc"}],Ln:[{p:[[t,0],[t,x]],c:"sun",d:1},{p:[[0,x],[t,x]],c:"sun",d:1}],D:[{x:t,y:x,c:"var(--sun)"}]})],V:V1,L:[{id:"pc",x:X(x),y:0,z:36,dy:-22,text:`${fx(x)} m`,tone:"sun"}]}; }},
        {n:"기울기",k:"직접 해보기",h:"그래프의 기울기가 속도예요",
          b:`<p>선이 가파를수록 빨라요. <b>기울기</b>는 1칸 갈 때 오르는 양이고, 바로 속도예요.</p>`,
          c:S=>{ const v=S.vv; return ctl(range("수레의 속도","vv",v,0,3,1,v+" m/s","멈춤","3 m/s")+range("재는 곳 (시작 시각)","ma",S.ma,0,2,1,S.ma+" s","0 s","2 s"))+`<p>${S.ma}초에서 ${S.ma+1}초까지 <b>${v} m</b>, 기울기는 <b>${v} m/s</b>${v?"예요. 어디서 재도 같아요.":"이에요. 평평한 선은 멈춤이에요."}</p>`; },
          r:`곧은 선은 어디서 재도 기울기가 같아요.`,
          scene:S=>{ const v=S.vv, a=S.ma, xa=1+v*a, xb=xa+v; return {B:[R.B,gh("g0",X(xa),0,66,44,36,a+" s",X(xb)),cart(xb),one(0,{xr:[0,3],yr:[0,10],S:[{p:[[0,1],[3,1+3*v]],c:"acc"}],Ln:[{p:[[a,xa],[a+1,xa],[a+1,xb]],c:"sun",w:2.6}],D:[{x:a,y:xa,c:"var(--sun)",r:5},{x:a+1,y:xb,c:"var(--sun)",r:5}],T:[{x:a+.5,y:xa-1,t:"1 s",c:"#8a5a10"},{x:a+1.1,y:(xa+xb)/2,t:v+" m",c:"#8a5a10",a:"start"}]})],V:V1,L:[{id:"pc",x:X(xb),y:0,z:36,dy:-22,text:`${a+1} s에서 ${fx(xb)} m`,tone:"sun"}]}; }},
        {n:"속도 그래프",k:"직접 해보기",h:"속도도 그래프로 그려요",
          b:`<p><b>속도-시간 그래프</b>는 세로에 속도를 그려요. 일정하면 수평선, 빨라지면 오르막이에요.</p>`,
          c:S=>ctl(picks("움직임","mot",MS,S.mot)+range("시간","t",S.t,0,4,.1,fx(S.t)+" s","0 s","4 s")+go())+`<p>${S.mot?"속도 선이 올라가고 위치 선은 휘어요.":"속도 선이 수평이고 위치 선은 곧아요."} 둘 다 4초 뒤 9 m예요.</p>`,
          r:`위치 선이 휘면 속도가 변하고 있다는 뜻이에요.`,
          scene:S=>{ const t=S.t, b=S.mot, x=b?XB(t):XA(t), v=b?t:2;
            return {B:[R.B,cart(x),gbox("g",-10,-250,290,125,{mt:22,mb:30,xr:[0,4],yr:[0,10],xs:1,ys:5,xn:"시간 (s)",yn:"위치 (m)",S:[{p:b?cv(XB,0,4):[[0,1],[4,9]],c:"acc"}],D:[{x:t,y:x,c:"var(--sun)"}]}),
              gbox("g2",-10,-120,290,125,{mt:22,mb:30,xr:[0,4],yr:[0,5],xs:1,ys:2,xn:"시간 (s)",yn:"속도 (m/s)",S:[{p:b?[[0,0],[4,4]]:[[0,2],[4,2]],c:"sun"}],Ln:[{p:[[t,0],[t,v]],c:"sun",d:1}],D:[{x:t,y:v,c:"var(--sun)"}]})],V:V2}; }},
        {n:"넓이=거리",k:"직접 해보기",h:"선 아래 넓이가 옮긴 거리예요",
          b:`<p>속도-시간 그래프에서 선 아래 <b>넓이</b>는 옮긴 거리예요. 초 × m/s = m이니까요.</p>`,
          c:S=>{ const n=S.ts, A=S.mot?n*n/2:2*n; return ctl(picks("움직임","mot",MS,S.mot)+range("지난 시간","ts",n,0,4,1,n+" s","0 s","4 s"))+`<p>넓이 = ${S.mot?`½ × ${n} × ${n}`:`2 × ${n}`} = <b>${fx(A)} m</b>. 수레는 1 + ${fx(A)} = <b>${fx(1+A)} m</b> 자리예요.</p>`; },
          r:`속도가 바뀌어도 넓이로 옮긴 거리를 구할 수 있어요.`,
          scene:S=>{ const n=S.ts, b=S.mot, A=b?n*n/2:2*n, poly=b?[[0,0],[n,0],[n,n]]:[[0,0],[n,0],[n,2],[0,2]];
            return {B:[R.B,gh("g0",X(1),0,66,44,36,"출발",X(1+A)),cart(1+A),one(0,{yr:[0,5],ys:1,yn:"속도 (m/s)",S:[{p:b?[[0,0],[4,4]]:[[0,2],[4,2]],c:"sun"}],A:n?[{p:poly,c:"sun",a:.35}]:[],Ln:[{p:[[n,0],[n,b?n:2]],c:"sun",d:1}],T:n?[{x:n/2+(b?.35:0),y:b?n/4:.8,t:fx(A)+" m",c:"#8a5a10",s:13}]:[]})],V:V1}; }},
        {n:"멈춤·되돌아옴",k:"직접 해보기",h:"멈춘 구간과 돌아온 구간 찾기",
          b:`<p>가면 선이 올라가고(+), 멈추면 평평하고(0), 되돌아오면 내려가요(−). 구간을 골라 맞혀 봐요.</p>`,
          c:S=>{ const g=S.gs, v=SEGV[S.seg]; return ctl(picks("구간","seg",SEG.map(s=>s.join("~")+"초"),S.seg)+picks("수레는 무엇을 할까요?","gs",SEGN,g))+(g<0?`<p>선의 모양을 보고 골라요.</p>`:g===S.seg?`<p><b>맞아요!</b> 속도는 <b>${sg(v)} m/s</b>예요.</p>`:`<p><b>아쉬워요.</b> 선의 모양을 다시 봐요.</p>`); },
          r:`위치가 내려가는 건 −방향(왼쪽)으로 오는 거예요.`,
          scene:S=>{ const [a,b]=SEG[S.seg], xa=lerp(TRIP,a), xb=lerp(TRIP,b); return {B:[R.B,gh("g0",X(xa),0,66,44,36,a+" s",X(xb)),cart(xb),one(0,{xr:[0,5],yr:[0,6],ys:2,S:[{p:TRIP,c:"acc",w:3},{p:[[a,xa],[b,xb]],c:"sun",w:6}],D:[{x:a,y:xa,c:"var(--sun)",r:5},{x:b,y:xb,c:"var(--sun)",r:5}]})],V:V1,L:[{id:"pc",x:X(xb),y:0,z:36,dy:-22,text:`${b} s에서 ${fx(xb)} m`,tone:"sun"}]}; }},
        {n:"이야기 맞추기",k:"직접 해보기",h:"그래프에 맞는 이야기 고르기",
          b:`<p>그래프를 말로 바꿔요. 가파르면 빠르게, 평평하면 쉬는 때예요.</p>`,
          c:S=>{ const G=ST[S.gi], sl=slopes(G.P); return ctl(picks("이야기","st",G.opt,S.st)+GAP+go("수레로 보기")+act("g","다른 그래프",1))+(S.st<0?`<p>구간마다 기울기를 견줘 봐요.</p>`:S.st===G.ok?`<p><b>맞아요!</b> 기울기는 ${sl.map(fx).join(" → ")}예요.</p>`:`<p><b>아쉬워요.</b> 기울기는 ${sl.map(fx).join(" → ")}예요.</p>`); },
          r:`그래프는 언제 얼마나 빨랐는지 알려 줘요.`,
          scene:S=>{ const G=ST[S.gi], t=S.t, x=lerp(G.P,t); return {B:[R.B,cart(x),one(0,{xr:[0,6],yr:[0,10],xs:1,S:[{p:G.P,c:"acc"}],D:[{x:t,y:x,c:"var(--sun)"}]})],V:V1}; }},
        {n:"그려 보기",k:"직접 해보기",h:"점을 옮겨 그래프를 완성해요",
          b:`<p>수레가 1 m에서 출발해 2초 동안 4 m 앞으로 가고, 2초 쉬고, 2초 동안 돌아와요.</p>`,
          c:S=>{ const sl=slopes(p7(S)); return ctl(range("2초일 때 위치","p2",S.p2,0,9,1,S.p2+" m","0","9")+range("4초일 때 위치","p4",S.p4,0,9,1,S.p4+" m","0","9")+range("6초일 때 위치","p6",S.p6,0,9,1,S.p6+" m","0","9")+go("수레로 보기"))+`<p>구간 속도 ${sl.map(sg).join(", ")} m/s. ${ok7(S)?"<b>미션 성공!</b>":"+2, 0, −2가 되게 해요."}</p>`; },
          scene:S=>{ const P=p7(S), t=S.t, x=lerp(P,t); return {B:[R.B,cart(x),one(0,{xr:[0,6],yr:[0,10],xs:1,S:[...(S.hint?[{p:[[0,1],[2,5],[4,5],[6,1]],c:"sun",d:1,w:3}]:[]),{p:P,c:ok7(S)?"green":"acc"}],D:[...P.slice(1).map(([a,b])=>({x:a,y:b,c:"#fff",r:5})),{x:t,y:x,c:"var(--sun)"}]})],V:V1}; }}
      ]};
  })();

  /* ═════════ 3. 속도가 바뀌는 비율 ═════════ */
  const ACCEL=(()=>{
    const R=rail(-1,14.5,30,2), X=R.X, R6=rail(-1,34,10,4), X6=R6.X, R7=rail(-3,15,22,2), X7=R7.X, BT=[1,2,4], DV=[2,4,6], DT=[1,2,4], V7=[2,4,6,8], BR=[2,4];
    const cv=(f,a,b,n=20)=>Array.from({length:n+1},(_,i)=>{ const t=a+(b-a)*i/n; return [t,f(t)]; });
    const dur=S=>[3,DT[S.dt],BT[S.bt],4,0,0,V7[S.v7]/BR[S.br]][S.step], base=clk(dur,[2,"e",0,2,0,0,"e"]);
    const cart=(x,o={})=>mv("cart","cart",X(x),0,{roll:X(x)/9,...o});
    const pan=(o,sx=70,sy=-150,gw=270,gh=190)=>gbox("g",sx,sy,gw,gh,o);
    const PV=gcam(70,-150,270,190), PS=gcam(70,-150,250,170);
    const a3=S=>-4/BT[S.bt], x3=(S,t)=>1+4*t+a3(S)*t*t/2;
    return {id:"accel",title:"속도가 바뀌는 비율",sub:"수레의 속도가 얼마나 빨리 바뀌는지, 가속도로 재 봐요.",legend:EX,key:"가속도 등가속도 감속 속도 변화 멈추는 거리 v=v0+at",
      init:()=>({step:0,t:2,dv:1,dt:1,bt:1,ac:2,ta:2,v7:1,br:0}),
      enter:base.enter, acts:base.acts, changed:base.changed,
      goals:[["빨라지는 모습",0],["가속도 계산",1],["느려질 때의 가속도",2],["방향이 바뀔 때",3],["속도 식",4],["거리 식",5],["멈추는 거리",6]],
      hud:S=>{ const s=S.step, t=S.t;
        if(s===0) return [tm(S),["속도",fx(2*t)+" m/s",1],["위치",fx(t*t)+" m"]];
        if(s===1){ const a=DV[S.dv]/DT[S.dt]; return [["속도 변화",DV[S.dv]+" m/s"],["걸린 시간",DT[S.dt]+" s"],["가속도",fx(a)+" m/s²",1]]; }
        if(s===2) return [["가속도",sg(a3(S))+" m/s²",1],["속도",fx(Math.max(0,4+a3(S)*t))+" m/s"],tm(S)];
        if(s===3) return [tm(S),["속도",sg(4-2*t)+" m/s"],["가속도","−2 m/s²",1]];
        if(s===4) return [["처음 속도","2 m/s"],["늘어난 속도",fx(S.ac*S.ta)+" m/s"],["나중 속도",fx(2+S.ac*S.ta)+" m/s",1]];
        if(s===5) return [["v₀t",fx(2*S.ta)+" m"],["½at²",fx(S.ac*S.ta*S.ta/2)+" m"],["옮긴 거리",fx(2*S.ta+S.ac*S.ta*S.ta/2)+" m",1]];
        const v=V7[S.v7], a=BR[S.br]; return [["처음 속도",v+" m/s"],["브레이크",a+" m/s²"],["멈추는 거리",fx(v*v/(2*a))+" m",1]]; },
      steps:[
        {n:"빨라져요",k:"직접 해보기",h:"속도가 시간에 따라 커져요",
          b:`<p>속도가 시간이 갈수록 커지면 <b>빨라지는</b> 거예요. 1초마다 간 거리가 점점 늘어요.</p>`,
          c:S=>ctl(range("시간","t",S.t,0,3,.1,fx(S.t)+" s","0 s","3 s")+go("출발"))+`<p>${fx(S.t)}초 뒤 속도는 <b>${fx(2*S.t)} m/s</b>예요. 1초마다 2 m/s씩 늘어요.</p>`,
          r:`속도가 변하는 정도를 가속도라고 해요.`,
          scene:S=>{ const t=S.t, x=t*t, v=2*t, B=[R.B,cart(x),pan({xr:[0,3],yr:[0,6],ys:2,xn:"시간 (s)",yn:"속도 (m/s)",S:[{p:[[0,0],[3,6]],c:"sun"}],Ln:[{p:[[t,0],[t,v]],c:"sun",d:1}],D:[{x:t,y:v,c:"var(--sun)"}]},70,-150,250,170)], L=[];
            [1,2,3].forEach(i=>{ if(t>=i-1e-9){ B.push({id:"m"+i,x:X(i*i)-2,y:-40,z:0,w:4,d:4,h:36,tone:"dark"}); L.push({id:"pm"+i,x:X(i*i),y:-40,z:36,dy:-20,text:i+"초",tone:"mute"}); } });
            return {B,L,V:PS,W:v>.05?[arr([[X(x),0,50],[X(x)+v*11,0,50]],"sun")]:[]}; }},
        {n:"가속도 식",k:"직접 해보기",h:"가속도 = 속도 변화 ÷ 시간",
          b:`<p><b>가속도 = (나중 속도 − 처음 속도) ÷ 걸린 시간</b>이에요. 1초 동안 속도가 변하는 양이에요.</p>`,
          c:S=>{ const v=DV[S.dv], T=DT[S.dt], a=v/T; return ctl(picks("나중 속도","dv",DV.map(x=>x+" m/s"),S.dv)+picks("걸린 시간","dt",DT.map(x=>x+" s"),S.dt)+go("출발"))+`<p>(${v} − 0) ÷ ${T} = <b>${fx(a)} m/s²</b>예요.</p>`; },
          r:`m/s²는 “1초마다 몇 m/s”라는 뜻이에요.`,
          scene:S=>{ const v=DV[S.dv], T=DT[S.dt], a=v/T, t=S.t, x=a*t*t/2, vn=a*t;
            return {B:[R.B,cart(x),pan({xr:[0,4],yr:[0,6],ys:2,xn:"시간 (s)",yn:"속도 (m/s)",S:[{p:[[0,0],[T,v]],c:"sun"}],Ln:[{p:[[T,0],[T,v],[0,v]],c:"mute",d:1}],D:[{x:t,y:vn,c:"var(--sun)"}],T:[{x:T/2,y:v/2+.8,t:`기울기 ${fx(a)}`,c:"#8a5a10",a:"end"}]},70,-150,250,170)],V:PS,W:vn>.05?[arr([[X(x),0,50],[X(x)+vn*11,0,50]],"sun")]:[],L:[{id:"pv",x:X(x),y:0,z:50,dy:-24,text:`${fx(vn)} m/s`,tone:"sun"}]}; }},
        {n:"느려져요",k:"직접 해보기",h:"느려지는 것도 가속도예요",
          b:`<p>느려지면 속도 변화가 −라서 가속도도 <b>−</b>예요. 오른쪽이 +이면 가속도는 왼쪽을 가리켜요.</p>`,
          c:S=>{ const T=BT[S.bt], a=-4/T; return ctl(picks("멈추기까지 걸리는 시간","bt",BT.map(x=>x+" s"),S.bt)+go("브레이크"))+`<p>(0 − 4) ÷ ${T} = <b>${sg(a)} m/s²</b>예요. ${fx(2*T)} m를 더 가고 멈춰요.</p>`; },
          r:`속도와 가속도 방향이 같으면 빨라지고, 반대면 느려져요.`,
          scene:S=>{ const a=a3(S), t=S.t, x=x3(S,t), v=Math.max(0,4+a*t);
            return {B:[R.B,ghost("g0",X(1),0,66,44,36,"출발"),cart(x)],W:[...(v>.05?[arr([[X(x),0,50],[X(x)+v*11,0,50]],"acc")]:[]),arr([[X(x),58,3],[X(x)+a*14,58,3]],"sun")],
              L:[{id:"pv",x:X(x),y:0,z:50,dy:-24,text:`속도 ${fx(v)} m/s`,tone:"mute"},{id:"pa",x:X(x)+a*7,y:58,z:3,dy:28,text:`가속도 ${sg(a)} m/s²`,tone:"sun"}]}; }},
        {n:"되돌아와도",k:"직접 해보기",h:"되돌아와도 가속도는 그대로예요",
          b:`<p>오른쪽으로 4 m/s로 가던 수레에 왼쪽으로 2 m/s²의 가속도가 계속 걸려요. 속도는 4, 2, 0, −2, −4로 바뀌어요.</p>`,
          c:S=>{ const t=S.t, v=4-2*t; return ctl(range("시간","t",t,0,4,.1,fx(t)+" s","0 s","4 s")+go("출발"))+`<p>v = 4 − 2 × ${fx(t)} = <b>${sg(v)} m/s</b>, 가속도는 늘 <b>−2 m/s²</b>예요. ${Math.abs(v)<.05?"멈춘 순간에도 가속도는 그대로예요.":v<0?"속도가 −라서 왼쪽으로 돌아와요.":"아직 오른쪽으로 가고 있어요."}</p>`; },
          r:`던져 올린 공도 꼭대기에서 속도는 0이지만 가속도는 그대로예요.`,
          scene:S=>{ const t=S.t, x=1+4*t-t*t, v=4-2*t;
            return {B:[R.B,cart(x),pan({xr:[0,4],yr:[-4,4],ys:2,xn:"시간 (s)",yn:"속도 (m/s)",S:[{p:[[0,4],[4,-4]],c:"sun"}],Ln:[{p:[[t,0],[t,v]],c:"sun",d:1}],D:[{x:t,y:v,c:"var(--sun)"}]},70,-150,250,170)],V:PS,
              W:[...(Math.abs(v)>.05?[arr([[X(x),0,50],[X(x)+v*11,0,50]],"acc")]:[]),arr([[X(x),58,3],[X(x)-28,58,3]],"sun")],L:[{id:"pa",x:X(x)-14,y:58,z:3,dy:28,text:"가속도 −2 m/s²",tone:"sun"},{id:"pv",x:X(x),y:0,z:50,dy:-24,text:`속도 ${sg(v)} m/s`,tone:"mute"}]}; }},
        {n:"속도 식",k:"직접 해보기",h:"v = v₀ + a × t",
          b:`<p>1초마다 a씩 더해지니까 t초 뒤 속도는 <b>v = v₀ + a × t</b>예요. 처음 속도 v₀는 2 m/s예요.</p>`,
          c:S=>ctl(range("가속도","ac",S.ac,1,3,1,S.ac+" m/s²","1","3")+range("지난 시간","ta",S.ta,1,4,1,S.ta+" s","1 s","4 s"))+`<p>v = 2 + ${S.ac} × ${S.ta} = 2 + ${S.ac*S.ta} = <b>${2+S.ac*S.ta} m/s</b>예요.</p>`,
          r:`이 식은 가속도가 일정할 때만 맞아요.`,
          scene:S=>{ const a=S.ac, t=S.ta, K=12, v0=2, d=a*t, bx=[-300,-70,160], B=[pan({xr:[0,4],yr:[0,14],ys:2,xn:"시간 (s)",yn:"속도 (m/s)",S:[{p:[[0,v0],[4,v0+4*a]],c:"sun"}],Ln:[{p:[[t,0],[t,v0+d]],c:"sun",d:1}],D:[{x:t,y:v0+d,c:"var(--sun)"}]}),
              part("bar","b0",bx[0],50,{w:50,d:50,h:v0*K,m:"acc",grow:1}),part("bar","b1",bx[1],50,{w:50,d:50,h:Math.max(3,d*K),m:"sun",grow:1}),part("bar","b2",bx[2],50,{w:50,d:50,h:(v0+d)*K,m:"green",grow:1})];
            return {B,V:gcam(70,-150,270,190),L:[above(B[1],"처음 2 m/s",{tone:"mute"}),above(B[2],`늘어난 ${d} m/s`,{tone:"sun"}),above(B[3],`나중 ${2+d} m/s`,{tone:"ok"})]}; }},
        {n:"거리 식",k:"직접 해보기",h:"x = v₀t + ½at²",
          b:`<p>선 아래 넓이가 옮긴 거리예요. 직사각형 + 삼각형이라서 <b>x = v₀t + ½at²</b>이에요. (v₀ = 2 m/s)</p>`,
          c:S=>{ const a=S.ac, t=S.ta, A=2*t, Bt=a*t*t/2; return ctl(range("가속도","ac",a,1,3,1,a+" m/s²","1","3")+range("지난 시간","ta",t,1,4,1,t+" s","1 s","4 s"))+`<p>x = 2 × ${t} + ½ × ${a} × ${t}² = ${A} + ${fx(Bt)} = <b>${fx(A+Bt)} m</b>예요.</p>`; },
          r:`v₀가 0이면 x = ½at²이에요. 낙하에서 쓰는 식이에요.`,
          scene:S=>{ const a=S.ac, t=S.ta, A=2*t, Bt=a*t*t/2, Y=2+a*t;
            const B=[R6.B,pan({xr:[0,4],yr:[0,14],ys:2,xn:"시간 (s)",yn:"속도 (m/s)",S:[{p:[[0,2],[4,2+4*a]],c:"sun"}],A:[{p:[[0,0],[t,0],[t,2],[0,2]],c:"acc",a:.35},{p:[[0,2],[t,2],[t,Y]],c:"sun",a:.4}],T:[{x:t/2,y:1,t:"v₀t",c:"#35445f"},{x:t*.72,y:2+(Y-2)*.3,t:"½at²",c:"#8a5a10"}]}),
              part("bar","r1",X6(A/2),0,{w:A*10,d:30,h:14,m:"acc",grow:1}),part("bar","r2",X6(A+Bt/2),0,{w:Bt*10,d:30,h:14,m:"sun",grow:1})];
            return {B,V:gcam(70,-150,270,190),L:[{id:"pe",x:X6(A+Bt),y:0,z:14,dy:-26,text:`옮긴 거리 ${fx(A+Bt)} m`,tone:"sun"}]}; }},
        {n:"멈추는 거리",k:"직접 해보기",h:"속도가 2배면 거리는 4배",
          b:`<p>일정한 브레이크로 멈추는 거리는 <b>d = v² ÷ (2a)</b>예요. 벽은 12 m 앞에 있어요.</p>`,
          c:S=>{ const v=V7[S.v7], a=BR[S.br], d=v*v/(2*a); return ctl(picks("처음 속도","v7",V7.map(x=>x+" m/s"),S.v7)+picks("브레이크","br",["약하게 (2 m/s²)","세게 (4 m/s²)"],S.br)+go("브레이크"))+`<p>d = ${v}² ÷ ${2*a} = <b>${fx(d)} m</b>예요. ${d>12?"벽까지 12 m라서 <b>부딪혀요!</b>":"벽 앞에서 멈춰요."}</p>`; },
          r:`젖은 길은 a가 작아져서 멈추는 거리가 길어져요.`,
          scene:S=>{ const v=V7[S.v7], a=BR[S.br], d=v*v/(2*a), t=S.t, T=v/a, f=Math.min(12,v*Math.min(t,T)-a*Math.min(t,T)**2/2), crash=d>12&&f>=12-1e-6, shown=Math.min(d,12);
            return {B:[R7.B,{id:"wall",x:X7(12.2),y:-35,z:0,w:16,d:70,h:60,tone:"bad"},{id:"s0",x:X7(0)-2,y:-42,z:0,w:4,d:4,h:36,tone:"dark"},mv("cart","cart",X7(f-1.5),0,{roll:X7(f)/9,m:crash?"bad":"acc"})],W:[arr([[X7(0),58,3],[X7(shown),58,3]],"sun")],
              L:[{id:"pd",x:X7(shown/2),y:58,z:3,dy:28,text:`멈추는 거리 ${fx(d)} m`,tone:d>12?"bad":"sun"},{id:"pw",x:X7(12.2),y:35,z:0,dy:26,text:"벽 12 m",tone:"mute"},...(crash?[{id:"pc",x:X7(f-1.5),y:0,z:40,dy:-26,text:"부딪혀요!",tone:"bad"}]:[])]}; }}
      ]};
  })();

  /* ═════════ 4. 떨어지는 물체 ═════════ */
  const FALL=(()=>{
    const g=9.8, K=13, H=19.6, KT=40, V0=[4.9,9.8,14.7,19.6], TH=[.5,1,1.5,2], fd=t=>g*t*t/2;
    // 공기가 있을 때 깃털: 속력의 제곱에 비례하는 저항, 끝속도 1 m/s로 어림한 모형 y = (vt²/g)·ln cosh(g t/vt)
    const fth=t=>{ const z=Math.min(60,g*t); return (z+Math.log1p(Math.exp(-2*z))-Math.LN2)/g; }, TF=(4.9*g+Math.LN2)/g;
    const gnd=()=>({p:[fl(-300,0),fl(300,0)],tone:"solid thick"}), bar=(u0,u1,v)=>({p:[fl(u0,v),fl(u1,v)],tone:"solid thick"});
    const pole=(id,u,hm,k)=>{ const [a,b]=fl(u,0); return {id,x:a-3,y:b-3,z:0,w:6,d:6,h:hm*k,tone:"dark"}; };
    const pl=(id,u,v,text,tone="mute",dy=0)=>{ const [x,y,z]=fl(u,v); return {id,x,y,z,dy,text,tone}; };
    const av=(u,v0,v1,tone)=>({p:[fl(u,v0),fl(u,v1)],tone,arrow:1,over:1});
    const nm=x=>Math.abs(x-1.6)<.05?"달":Math.abs(x-3.7)<.05?"화성":x>9.75?"지구":"g";
    const T6=S=>Math.sqrt(2*4.9/S.gg);
    const dur=S=>[2,S.vac?1:TF,2,TH[S.tf],2,T6(S),2*V0[S.v7]/g][S.step], base=clk(dur,[0,0,1,"e",.5,0,S=>dur(S)/2]);
    const PAN=(o,sx=100,sy=-40,gw=240,gh=190)=>gbox("g",sx,sy,gw,gh,o);
    return {id:"fall",title:"떨어지는 물체",sub:"공을 놓았을 때 시간이 갈수록 어떻게 빨라지는지 재 봐요.",legend:"공기저항은 뺐고 g = 9.8 m/s²로 잡았어요.",key:"자유 낙하 중력 가속도 9.8 진공 달 올라가는 시간",
      init:()=>({step:0,t:0,gs:-1,vac:0,tf:1,gu:-1,gg:1.6,v7:1}),
      enter:base.enter, acts:base.acts, changed:base.changed,
      goals:[["무게와 낙하",0],["공기 없는 관",1],["중력 가속도 9.8",2],["높이 재기",3],["꼭대기의 속도 0",4],["달과 지구",5],["올라가고 내려오는 시간",6]],
      hud:S=>{ const s=S.step, t=S.t;
        if(s===0) return [tm(S),["무거운 공",fx(H-fd(Math.min(t,2)))+" m 높이"],["가벼운 공",fx(H-fd(Math.min(t,2)))+" m 높이",1]];
        if(s===1) return [tm(S),["쇠공",fx(4.9-Math.min(4.9,fd(t)))+" m 높이"],["깃털",fx(4.9-Math.min(4.9,S.vac?fd(t):fth(t)))+" m 높이",1]];
        if(s===2) return [tm(S),["속도",fx(g*t)+" m/s",1],["떨어진 거리",fx(fd(t))+" m"]];
        if(s===3) return [["걸린 시간",TH[S.tf]+" s"],["높이 ½gt²",fx(fd(TH[S.tf]))+" m",1]];
        if(s===4) return [tm(S),["높이",fx(g*t-fd(t))+" m"],["속도",sg(g-g*t)+" m/s",1]];
        if(s===5) return [["이 천체의 g",fx(S.gg)+" m/s²"],["4.9 m 떨어지는 시간",fx(T6(S))+" s",1],["지구","1 s"]];
        const v=V0[S.v7]; return [["올라가는 시간",fx(v/g)+" s"],["내려오는 시간",fx(v/g)+" s",1],["꼭대기",fx(v*v/(2*g))+" m"]]; },
      steps:[
        {n:"무게와 낙하",k:"직접 해보기",h:"무거운 공이 먼저 닿을까요?",
          b:`<p>무거운 공과 가벼운 공을 같은 높이(19.6 m)에서 동시에 놓아요. 먼저 예상하고 확인해 봐요.</p>`,
          c:S=>{ const done=S.t>=2-1e-9; return ctl(picks("누가 먼저 닿을까요?","gs",["무거운 공","가벼운 공","거의 같이"],S.gs)+go("떨어뜨리기"))+`<p>${done?`둘 다 <b>2초</b> 뒤에 같이 닿았어요. ${S.gs===2?"예상이 맞았어요!":"예상과 달랐죠?"} 무게와 상관없이 같이 떨어져요.`:S.gs<0?"먼저 예상을 고른 다음 떨어뜨려요.":"이제 떨어뜨려서 확인해 봐요."}</p>`; },
          r:`무거울수록 빨리 떨어질 것 같지만, 공기저항을 빼면 그렇지 않아요.`,
          scene:S=>{ const t=Math.min(S.t,2), y=(H-fd(t))*K, R=16, a=sph("a",-120,y+R,R,"navy"), b=sph("b",120,y+R,R,"sun");
            return {B:[pole("pole",-175,H+(2*R+4)/K,K),a,b],W:[gnd(),bar(-175,150,H*K+2*R+4)],L:[above(a,"무거운 공 5 kg",{tone:"mute"}),above(b,"가벼운 공 1 kg",{tone:"sun"}),...[5,10,15].map(h=>pl("t"+h,-268,h*K,h+" m")),pl("t19",-268,H*K,"19.6 m")],V:[[0,0,H*K+70]]}; }},
        {n:"공기 없는 관",k:"직접 해보기",h:"공기를 빼면 깃털도 같이 떨어져요",legend:"깃털의 끝속도는 1 m/s로 어림한 모형이에요.",
          b:`<p>깃털이 느린 건 가벼워서가 아니라 <b>공기저항</b> 때문이에요. 공기를 뺀 관에서 확인해요.</p>`,
          c:S=>ctl(picks("관 안","vac",["공기가 있어요","공기를 뺐어요"],S.vac)+go("떨어뜨리기"))+`<p>${S.vac?"공기를 빼면 둘이 <b>같이 1초</b> 만에 떨어져요.":`공기가 있으면 깃털은 <b>${fx(TF)}초</b>나 걸려요. 쇠공은 1초예요.`}</p>`,
          r:`달 표면에서 망치와 깃털을 같이 놓은 실험도 있어요.`,
          scene:S=>{ const k=KT, Hh=4.9, t=S.t, R=14, fb=Math.min(Hh,fd(t)), ff=Math.min(Hh,S.vac?fd(t):fth(t)), ball=sph("ball",-35,R+(Hh-fb)*k,R,"navy"), [fa,fb2,fz]=fl(35,20+(Hh-ff)*k), [pa,pb]=fl(200,0);
            const fea={id:"fea",art:"motion1Mover",kind:"feather",w:30,d:10,h:40,x:fa-15,y:fb2-5,z:fz-20,tone:"art"}, tube={id:"tube",x:-45,y:-45,z:0,w:90,d:90,h:Hh*k+40,tone:"ghost"}, pump=part("hub","pump",pa,pb,{icon:"loop",m:"sun",st:S.vac?"ok":"off"});
            return {B:[tube,ball,fea,pump],W:[gnd(),bar(-60,60,Hh*k+2*R+4)],L:[pl("n1",-65,0,"쇠공","mute",28),pl("n2",65,0,"깃털","mute",28),pl("st",0,Hh*k+66,S.vac?"공기를 뺐어요":"공기가 있어요",S.vac?"ok":"sun"),under(pump,"공기 빼는 기계")],V:[[0,0,Hh*k+90]]}; }},
        {n:"9.8의 뜻",k:"직접 해보기",h:"1초마다 속도가 9.8 m/s씩 늘어요",
          b:`<p>떨어지는 물체의 속도는 1초마다 <b>9.8 m/s</b>씩 늘어요. 이 값이 <b>중력 가속도 g = 9.8 m/s²</b>예요.</p>`,
          c:S=>ctl(range("시간","t",S.t,0,2,.1,fx(S.t)+" s","0 s","2 s")+go("떨어뜨리기"))+`<p>속도는 9.8 × ${fx(S.t)} = <b>${fx(g*S.t)} m/s</b>, 떨어진 거리는 ${fx(fd(S.t))} m예요.</p>`,
          r:`9.8은 지구 표면 근처의 값이에요.`,
          scene:S=>{ const t=S.t, R=16, y=(H-fd(t))*K, v=g*t, ball=sph("ball",-90,y+R,R,"sun"), B=[pole("pole",-190,H+(2*R+4)/K,K),ball], L=[];
            [.5,1,1.5,2].forEach((s,i)=>{ if(t>=s-1e-9){ B.push(sph("s"+i,-20,6+(H-fd(s))*K,6,"steel")); L.push(pl("ps"+i,40,6+(H-fd(s))*K,s+"초")); } });
            return {B:[...B,PAN({xr:[0,2],yr:[0,20],xs:.5,ys:5,xn:"시간 (s)",yn:"속도 (m/s)",S:[{p:[[0,0],[2,19.6]],c:"sun"}],Ln:[{p:[[t,0],[t,v]],c:"sun",d:1}],D:[{x:t,y:v,c:"var(--sun)"}],T:[{x:.55,y:13,t:"기울기 9.8",c:"#8a5a10"}]})],W:[gnd(),bar(-190,-40,H*K+2*R+4),...(v>.2?[av(-52,y+R,y+R-v*3,"sun")]:[])],L,V:[...gcam(100,-40,240,190),[0,0,H*K+70]]}; }},
        {n:"높이 재기",k:"직접 해보기",h:"떨어진 시간으로 높이를 재요",
          b:`<p>돌이 땅에 닿는 시간을 재면 높이를 알 수 있어요. <b>h = ½ × g × t²</b>이에요.</p>`,
          c:S=>{ const tf=TH[S.tf], h=fd(tf), fl3=Math.round(h/3); return ctl(picks("걸린 시간","tf",TH.map(x=>x+" s"),S.tf)+go("떨어뜨리기"))+`<p>h = ½ × 9.8 × ${tf}² = <b>${fx(h)} m</b>예요. 한 층을 3 m로 보면 ${h<4.5?"1층 높이쯤이에요.":`약 <b>${fl3}층</b>이에요.`}</p>`; },
          r:`실제로는 공기저항과 소리가 오는 시간 때문에 오차가 생겨요.`,
          scene:S=>{ const tf=TH[S.tf], hm=fd(tf), k=14, t=Math.min(S.t,tf), y=Math.max(0,hm-fd(t)), R=14, [a,b]=fl(-95,0), [ca,cb]=fl(150,0), ck=part("clock","ck",ca,cb,{t:t/2});
            return {B:[part("tower","bld",a,b,{w:80,d:70,h:hm*k}),sph("ball",30,R+y*k,R,"sun"),ck],W:[gnd(),bar(-95,70,hm*k+2*R+4),av(-205,0,hm*k,"sun")],L:[pl("hh",-205,hm*k/2,`높이 ${fx(hm)} m`,"sun"),under(ck,`${fx(t)} s`,{tone:"sun"})],V:[[0,0,hm*k+60]]}; }},
        {n:"꼭대기",k:"직접 해보기",h:"꼭대기에서는 속도가 0이에요",legend:"파란 화살표는 속도, 노란 화살표는 가속도예요.",
          b:`<p>공을 위로 9.8 m/s로 던졌어요. 속도는 <b>9.8 − 9.8 × t</b>예요. 0이 되는 때가 꼭대기예요.</p>`,
          c:S=>{ const t=S.t, v=g-g*t, G=S.gu; return ctl(range("시간","t",t,0,2,.1,fx(t)+" s","0 s","2 s")+picks("속도가 0이 되는 때","gu",["0.5초","1초","1.5초"],G)+go("던지기"))+`<p>${G<0?`지금 속도는 <b>${sg(v)} m/s</b>예요.`:G===1?"<b>맞아요!</b> 그때도 가속도는 9.8 m/s² (아래쪽)예요.":"<b>아쉬워요.</b> 9.8 − 9.8 × t = 0인 t를 찾아봐요."}</p>`; },
          r:`속도가 0이어도 가속도는 0이 아니에요.`,
          scene:S=>{ const t=S.t, y=g*t-fd(t), v=g-g*t, k=KT, R=16, c=R+y*k;
            return {B:[pole("pole",-175,5,k),sph("ball",-60,c,R,"sun"),PAN({xr:[0,2],yr:[-10,10],xs:.5,ys:5,xn:"시간 (s)",yn:"속도 (m/s)",S:[{p:[[0,9.8],[2,-9.8]],c:"acc"}],D:[{x:t,y:v,c:"var(--acc)"}]})],
              W:[gnd(),{p:[fl(-175,4.9*k+R),fl(-40,4.9*k+R)]},...(Math.abs(v)>.1?[av(-24,c,c+v*8,"acc")]:[]),av(-96,c,c-g*8,"sun")],L:[pl("t2",-218,2*k,"2 m"),pl("t4",-218,4*k,"4 m"),pl("ap",-150,4.9*k+R,"꼭대기 4.9 m","sun",-24)],V:[...gcam(100,-40,240,190),[0,0,230]]}; }},
        {n:"달과 지구",k:"직접 해보기",h:"중력이 약하면 천천히 떨어져요",
          b:`<p>g는 천체마다 달라요. 달은 약 1.6 m/s²예요. 같은 높이(4.9 m)에서 동시에 놓아 견줘요.</p>`,
          c:S=>ctl(range("중력 가속도 g","gg",S.gg,1.6,9.8,.1,fx(S.gg)+" m/s²","달 1.6","지구 9.8")+go("떨어뜨리기"))+`<p>√(2 × 4.9 ÷ ${fx(S.gg)}) = <b>${fx(T6(S))}초</b> 걸려요. 지구는 1초예요.</p>`,
          r:`달의 g는 지구의 약 6분의 1, 화성은 약 3.7이에요.`,
          scene:S=>{ const k=KT, t=S.t, R=16, e=Math.min(4.9,fd(t)), o=Math.min(4.9,S.gg*t*t/2), a=sph("e",-120,R+(4.9-e)*k,R,"acc"), b=sph("o",120,R+(4.9-o)*k,R,"sun");
            return {B:[pole("pole",0,4.9+(2*R+4)/k,k),a,b],W:[gnd(),bar(-190,190,4.9*k+2*R+4)],L:[pl("n1",-120,0,"지구 g = 9.8","mute",28),pl("n2",120,0,(nm(S.gg)==="g"?"":nm(S.gg)+" ")+"g = "+fx(S.gg),"sun",28),pl("t2",-48,2*k,"2 m"),pl("t4",-48,4*k,"4 m")],V:[[0,0,4.9*k+80]]}; }},
        {n:"오르내림",k:"직접 해보기",h:"올라가는 시간과 내려오는 시간",
          b:`<p>위로 던진 공이 오르는 시간과 내려오는 시간은 <b>같아요</b>. 줄어든 속도가 내려올 때 그대로 늘어요.</p>`,
          c:S=>{ const v=V0[S.v7]; return ctl(picks("처음 속도","v7",V0.map(x=>x+" m/s"),S.v7)+go("던지기"))+`<p>${v} ÷ 9.8 = <b>${fx(v/g)}초</b> 올라가고, 또 <b>${fx(v/g)}초</b> 내려와요.</p>`; },
          r:`공기저항이 있으면 내려올 때가 조금 더 걸려요.`,
          scene:S=>{ const v=V0[S.v7], T=2*v/g, t=S.t, y=v*t-fd(t), hm=v*v/(2*g), k=11, R=14, f=x=>v*x-fd(x);
            return {B:[sph("ball",-90,R+y*k,R,"sun"),PAN({xr:[0,4],yr:[0,20],xs:1,ys:5,xn:"시간 (s)",yn:"높이 (m)",S:[{p:cv0(f,0,T/2),c:"acc"},{p:cv0(f,T/2,T),c:"sun"}],D:[{x:t,y,c:"var(--sun)"}],T:[{x:T/4,y:hm+1.6,t:"올라가요",c:"#3b41a6"},{x:T*.75,y:hm+1.6,t:"내려와요",c:"#8a5a10"}]},60,-40,260,200)],W:[gnd(),{p:[fl(-250,R+hm*k),fl(-50,R+hm*k)]}],L:[pl("ap",-190,R+hm*k,`꼭대기 ${fx(hm)} m`,"sun",-24)],V:[...gcam(60,-40,260,200),[0,0,R*2+hm*k+40]]}; }}
      ]};
    function cv0(f,a,b,n=20){ return Array.from({length:n+1},(_,i)=>{ const t=a+(b-a)*i/n; return [t,f(t)]; }); }
  })();

  /* ═════════ 6. 누가 보느냐에 따라 ═════════ */
  const RELMOT=(()=>{
    const R1=rail(-1,15,26,2), X1=R1.X, R2=rail(-1,17,24,2), X2=R2.X, R4A=rail(-2,18,22,2,-48,"railA"), R4B=rail(-2,18,22,2,48,"railB"), X4=R4A.X, R6=rail(-1,14,28,2), X6=R6.X;
    const bl=(id,x,y,z,r,m="sun")=>({id,art:"motion1Mover",kind:"ball",m,w:2*r,d:2*r,h:2*r,x:x-r,y:y-r,z:z-r,tone:"art"}), pp=(id,x,y,z,m)=>part("person",id,x,y,{z,m});
    const cv=(f,a,b,n=20)=>Array.from({length:n+1},(_,i)=>{ const t=a+(b-a)*i/n; return [t,f(t)]; });
    const r4=S=>{ const d=S.ch?[3,6,9][S.gp]:[5,10,15][S.gp], va=S.ch?4:3, vb=S.ch?1:-2, c=S.ch?3:5; return {d,va,vb,c,T:d/c}; };
    const ang=v=>Math.round(Math.atan2(v,5)*180/Math.PI), EARTH=lat=>2*Math.PI*6371e3*Math.cos(lat*Math.PI/180)/86164;
    const dur=S=>[1,1,3,r4(S).T,0,3,0][S.step], base=clk(dur,["e","e","e","e",0,"e",0]);
    const flight=t=>4.9*t-4.9*t*t;
    return {id:"relmotion",title:"누가 보느냐에 따라",sub:"같은 움직임도 어디에서 보느냐에 따라 달라 보여요.",legend:EX,key:"상대 속도 기준 기준틀 강 건너기 뒤쫓기 빗줄기 자전",
      init:()=>({step:0,t:1,who:0,u:2,cur:3,ch:0,gp:1,rv:5,tu:3,lat:37}),
      enter:base.enter, acts:base.acts, changed:base.changed,
      goals:[["기준에 따라 달라 보이는 길",0],["속도 더하기",1],["강 건너기",2],["만나는 시각",3],["비스듬한 빗줄기",4],["변하지 않는 가속도",5],["지구도 움직여요",6]],
      hud:S=>{ const s=S.step, t=S.t;
        if(s===0) return [tm(S),["기차 속도","5 m/s"],["공의 높이",fx(flight(Math.min(t,1)))+" m",1]];
        if(s===1) return [["기차 속도","5 m/s"],["걷는 속도 (기차 기준)",sg(S.u)+" m/s"],["땅 기준 속도",5+S.u+" m/s",1]];
        if(s===2) return [["물살",S.cur+" m/s"],["합친 속력",fx(Math.hypot(4,S.cur))+" m/s",1],["떠내려간 거리",fx(3*S.cur)+" m"]];
        if(s===3){ const r=r4(S); return [["가까워지는 속도",r.c+" m/s"],["만나는 시각",fx(r.T)+" s",1],tm(S)]; }
        if(s===4) return [["빗방울 속도","5 m/s 아래로"],["차의 속력",S.rv+" m/s"],["비의 기울기",ang(S.rv)+"°",1]];
        if(s===5) return [tm(S),["가속도 (땅 기준)","2 m/s²"],["가속도 (기차 기준)","2 m/s²",1]];
        return [["위도",S.lat+"°"],["자전 속도","약 "+num(EARTH(S.lat))+" m/s",1],["시속","약 "+num(EARTH(S.lat)*3.6)+" km"]]; },
      steps:[
        {n:"기차 안의 공",k:"직접 해보기",h:"보는 곳에 따라 공의 길이 달라요",legend:"공은 4.9 m/s로 위로 던졌고, 공기저항은 뺐어요.",
          b:`<p>5 m/s로 달리는 기차 칸에서 공을 위로 던져요. 같은 움직임도 <b>어디서 보느냐</b>에 따라 달라 보여요.</p>`,
          c:S=>ctl(picks("누가 볼까요?","who",["기차 안의 사람","땅 위의 사람"],S.who)+go("던지기"))+`<p>${S.who?"땅에서 보면 공이 1초 동안 <b>5 m</b> 앞으로 가며 포물선을 그려요.":"기차 안에서는 공이 <b>곧바로 올라갔다 내려와요</b>."}</p>`,
          r:`기준을 정해야 움직임을 말할 수 있어요. 이를 기준틀이라고 해요.`,
          scene:S=>{ const t=Math.min(S.t,1), xc=2+5*t, z0=43, zz=q=>z0+flight(q)*26, pts=cv(q=>zz(q),0,1,16).map(([q,z])=>[X1(2+5*q),14,z]);
            return {B:[R1.B,...(S.who?[ghost("g0",X1(2),0,104,44,13,"")]:[]),mv("flat","car",X1(xc),0,{}),pp("me",X1(xc),-4,13,"acc"),pp("obs",X1(13),70,0,"green"),bl("ball",X1(xc),14,zz(t),10)],
              W:[S.who?{p:pts,tone:"sun",over:1}:{p:[[X1(xc),14,z0],[X1(xc),14,z0+32]],tone:"sun",over:1}],L:[{id:"pm",x:X1(xc),y:-4,z:100,dy:-20,text:"기차 안",tone:"mute"},under(pp("obs",X1(13),70,0,"green"),"땅 위",{tone:"mute"})]}; }},
        {n:"속도 더하기",k:"직접 해보기",h:"기준에 따라 속도가 더해져요",
          b:`<p>5 m/s로 달리는 기차 안에서 사람이 걸어요. 땅에서 본 속도는 <b>기차 속도 + 걷는 속도</b>예요.</p>`,
          c:S=>ctl(range("기차 안에서 걷는 속도","u",S.u,-3,3,1,sg(S.u)+" m/s","뒤로 3","앞으로 3")+go("걷기"))+`<p>땅에서 보면 5 + (${sg(S.u)}) = <b>${5+S.u} m/s</b>예요.</p>`,
          r:`뒤로 5 m/s로 걸으면 땅에서는 제자리에 있는 셈이에요.`,
          scene:S=>{ const u=S.u, t=Math.min(S.t,1), xc=3+5*t, xp=xc+(u>=0?-1.2:1.2)+u*t, W=[arr([[X2(xc),0,92],[X2(xc)+60,0,92]],"acc"),arr([[X2(xp),0,132],[X2(xp)+(5+u)*12,0,132]],"solid")]; if(u) W.push(arr([[X2(xp),0,112],[X2(xp)+u*12,0,112]],"sun"));
            return {B:[R2.B,mv("flat","car",X2(xc),0,{w:96}),pp("me",X2(xp),-4,13,"acc")],W,L:[{id:"pt",x:X2(xp),y:0,z:132,dy:-24,text:`땅 기준 ${5+u} m/s`,tone:"sun"}]}; },
          legend:"파란 화살표는 기차, 노란 화살표는 걷는 사람(기차 기준), 검은 화살표는 땅 기준 속도예요."},
        {n:"강 건너기",k:"직접 해보기",h:"물살이 세면 더 떠내려가요",legend:"배는 물에 대해 4 m/s로 강폭 12 m를 곧게 건너려 해요.",
          b:`<p>배는 물에 대해 4 m/s로 곧게 가요. 물살과 직각이라 <b>피타고라스</b>로 합쳐요.</p>`,
          c:S=>{ const c=S.cur; return ctl(range("물살의 속도","cur",c,0,4,1,c+" m/s","잔잔","4 m/s")+go("건너기"))+`<p>√(4² + ${c}²) = <b>${fx(Math.hypot(4,c))} m/s</b>예요. 3초 동안 <b>${3*c} m</b> 떠내려가요.</p>`; },
          r:`건너는 시간은 물살과 상관없이 12 ÷ 4 = 3초예요.`,
          scene:S=>{ const c=S.cur, t=Math.min(S.t,3), k=20, x0=-150, xb=x0+c*k*t, yb=-120+4*k*t, xl=x0+3*c*k, B=[part("pad","river",0,0,{w:400,d:300,h:6,m:"teal"}),part("pad","bn",0,-172,{w:400,d:44,h:8,m:"green"}),part("pad","bs",0,172,{w:400,d:44,h:8,m:"green"}),mv("boat","boat",xb,yb,{w:40,d:60,z:6}),{id:"fl",x:xl-3,y:124,z:6,w:6,d:6,h:36,tone:"sun"}];
            return {B,W:[{p:[[x0,-120,8],[x0,120,8]]},{p:[[x0,-120,8],[xl,120,8]],tone:"sun",over:1},arr([[xb,yb,34],[xb,yb+46,34]],"acc"),...(c?[arr([[xb,yb,34],[xb+c*12,yb,34]],"sun")]:[])],
              L:[{id:"pa",x:x0,y:150,z:0,dy:30,text:"똑바로 맞은편",tone:"mute"},{id:"pl",x:xl,y:124,z:36,dy:-22,text:c?`${3*c} m 떠내려가요`:"똑바로 닿아요",tone:"sun"}]}; }},
        {n:"만나는 시각",k:"직접 해보기",h:"마주 오면 더하고 뒤쫓으면 빼요",legend:EX,
          b:`<p>마주 오면 속도를 <b>더하고</b>, 뒤쫓으면 <b>빼서</b> 가까워지는 속도를 구해요. 간격 ÷ 그 속도가 만나는 시각이에요.</p>`,
          c:S=>{ const r=r4(S); return ctl(picks("상황","ch",["마주 와요","뒤쫓아요"],S.ch)+picks("처음 간격","gp",(S.ch?[3,6,9]:[5,10,15]).map(x=>x+" m"),S.gp)+go("출발"))+`<p>${S.ch?`${r.va} − ${r.vb}`:`${r.va} + ${-r.vb}`} = ${r.c} m/s로 가까워져서 ${r.d} ÷ ${r.c} = <b>${fx(r.T)}초</b> 뒤에 만나요.</p>`; },
          r:`뒤쫓기는 속도 차이만큼만 가까워져서 오래 걸려요.`,
          scene:S=>{ const r=r4(S), t=Math.min(S.t,r.T), xa=r.va*t, xb=r.d+r.vb*t, xm=r.va*r.T;
            return {B:[R4A.B,R4B.B,mv("cart","A",X4(xa),-48,{roll:X4(xa)/9,text:"A"}),mv("cart","B",X4(xb),48,{m:"green",roll:X4(xb)/9,text:"B"})],W:[{p:[[X4(xm),-92,3],[X4(xm),92,3]]},arr([[X4(xa),-48,54],[X4(xa)+r.va*12,-48,54]],"acc"),arr([[X4(xb),48,54],[X4(xb)+r.vb*12,48,54]],"sun")],
              L:[{id:"pm",x:X4(xm),y:0,z:3,dy:0,text:`만나는 곳 ${fx(xm)} m`,tone:"ok"}]}; }},
        {n:"빗줄기",k:"직접 해보기",h:"달리는 차에서는 비가 비스듬해요",legend:"빗방울은 똑바로 5 m/s로 떨어진다고 어림했어요.",
          b:`<p>비가 똑바로 내려도 달리는 차의 창에는 <b>비스듬히</b> 쳐요. 빨리 달릴수록 더 기울어요.</p>`,
          c:S=>ctl(range("차의 속력","rv",S.rv,0,10,1,S.rv+" m/s","멈춤","10 m/s"))+`<p>${S.rv?`차에서 본 비는 약 <b>${ang(S.rv)}°</b> 기울어요. (${S.rv} ÷ 5의 각도)`:"차가 서 있으면 비는 똑바로 떨어져요."}</p>`,
          r:`차 안에서 본 비의 속도 = 땅에서 본 비의 속도 − 차의 속도예요.`,
          scene:S=>({B:[gbox("g",-250,-20,230,170,{rain:S.rv,car:0,title:"땅에 선 사람이 본 비"}),gbox("g2",10,-20,230,170,{rain:S.rv,car:1,title:"달리는 차 안에서 본 비"})],V:[...gcam(-250,-20,230,170),...gcam(10,-20,230,170)]})},
        {n:"안 변하는 것",k:"직접 해보기",h:"속도는 달라도 가속도는 같아요",legend:"땅에서 본 수레는 0에서 출발해 2 m/s²로 빨라져요.",
          b:`<p>보는 기준에 따라 속도는 달라요. 하지만 일정한 속도로 가는 기준끼리는 <b>가속도</b>가 같아요.</p>`,
          c:S=>ctl(range("기차의 속도","tu",S.tu,0,6,1,S.tu+" m/s","0","6")+go("출발"))+`<p>땅에서 2t, 기차에서 2t − ${S.tu}예요. 두 선은 나란하고 기울기는 둘 다 <b>2 m/s²</b>예요.</p>`,
          r:`기준이 가속하면 달라져요. 출발하는 버스 안이 그래요.`,
          scene:S=>{ const t=S.t, u=S.tu, x=t*t; return {B:[R6.B,mv("cart","cart",X6(x),0,{roll:X6(x)/9}),gbox("g",40,-110,280,200,{xr:[0,3],yr:[-6,6],xs:.5,ys:2,xn:"시간 (s)",yn:"속도 (m/s)",S:[{p:[[0,0],[3,6]],c:"acc"},{p:[[0,-u],[3,6-u]],c:"sun"}],D:[{x:t,y:2*t,c:"var(--acc)"},{x:t,y:2*t-u,c:"var(--sun)"}],T:[{x:1.15,y:2.6,t:"땅 기준",c:"#3b41a6",a:"end"},{x:1.15,y:2.4-u-1.6,t:"기차 기준",c:"#8a5a10",a:"end"}]})],V:gcam(40,-110,280,200)}; }},
        {n:"지구도 움직여",k:"직접 해보기",h:"우리도 지구와 함께 움직여요",legend:"지구 반지름 6,371 km, 자전 주기 약 23시간 56분으로 계산했어요.",
          b:`<p>지구가 하루에 한 바퀴 돌아서, 적도 근처에서는 약 <b>465 m/s</b>로 움직여요. 태양 둘레를 도는 속도는 약 30 km/s예요.</p>`,
          c:S=>{ const v=EARTH(S.lat); return ctl(range("위도","lat",S.lat,0,90,5,S.lat+"°","적도","북극"))+`<p>2π × 6,371 km × cos ${S.lat}° ÷ 하루 = 약 <b>${num(v)} m/s</b>예요. ${v>343?"소리보다 빠르지만 느끼지 못해요.":v<1?"북극점에서는 제자리에서 돌아요.":"같이 움직여서 느끼지 못해요."}</p>`; },
          r:`함께 일정하게 움직이면 그 움직임은 느껴지지 않아요.`,
          scene:S=>{ const v=EARTH(S.lat), it=[["자동차",30],["여객기",250],["소리",343],["내 위치",v]], B=[part("globe","gl",-230,0,{w:150,d:150,h:200}),...it.map(([n,x],i)=>part("bar","b"+i,-60+i*150,0,{w:50,d:50,h:Math.max(3,x*.5),m:["steel","violet","teal","sun"][i],grow:1}))];
            return {B,L:[under(B[0],`위도 ${S.lat}°`,{tone:"sun"}),...it.map(([n,x],i)=>under(B[i+1],`${n} ${i>0&&i<3?"약 ":""}${num(x)} m/s`,{tone:i===3?"sun":"mute"}))],V:[[0,0,260]]}; }}
      ]};
  })();

  /* ═════════ 5. 던진 공의 길 (기존 레슨에 단계 더하기) ═════════ */
  { const T=KEEP["throw"], n0=T.steps.length, g=9.8, ks=30, R=12, SP=20;
    const gnd=()=>({p:[fl(-300,0),fl(300,0)],tone:"solid thick"});
    const pl=(id,u,v,text,tone="mute",dy=0)=>{ const [x,y,z]=fl(u,v); return {id,x,y,z,dy,text,tone}; };
    const vy7=S=>SP*Math.sin(S.a7*Math.PI/180), vx7=S=>SP*Math.cos(S.a7*Math.PI/180);
    const sh8=S=>S.h8?5:0, vy8=S=>SP*Math.sin(S.a8*Math.PI/180), vx8=S=>SP*Math.cos(S.a8*Math.PI/180), T8=S=>(vy8(S)+Math.sqrt(vy8(S)**2+2*g*sh8(S)))/g, X8=S=>vx8(S)*T8(S), HIT=S=>Math.abs(X8(S)-30)<=1.5;
    const DUR=[()=>1,S=>2*vy7(S)/g,T8], END=[()=>1,S=>vy7(S)/g,T8];
    const e0=T.enter, c0=T.changed;
    T.enter=S=>{ e0(S); if(S.step>=n0) S.t=END[S.step-n0](S); };
    T.changed=(S,k)=>{ c0?.(S,k); if(S.step>=n0&&END[S.step-n0]) S.t=END[S.step-n0](S); };
    const toss=S=>playBtn("toss","던지기",16);
    more(T,{init:{hv:4,a7:45,h8:0,a8:45},acts:{toss:(S,dt)=>{ const e=DUR[S.step-n0](S); if(S.t>=e-1e-9) S.t=0; S.t=Math.min(e,S.t+dt); return S.t<e-1e-9; }},
      goals:[["같이 떨어지는 가로와 세로",0],["꼭대기의 시간과 높이",1],["과녁 맞히기",2]],
      steps:[
        {n:"두 공",k:"직접 해보기",h:"같이 떨어지는 두 공",legend:"공기저항은 뺐어요. 점은 0.2초마다 찍었어요.",
          b:`<p>한 공은 그냥 놓고, 다른 공은 옆으로 던져요. 둘은 같은 높이(4.9 m)에서 동시에 출발해요.</p>`,
          c:S=>ctl(range("옆으로 던지는 속도","hv",S.hv,0,8,1,S.hv+" m/s","0","8 m/s")+toss(S))+`<p>B는 옆으로 <b>${S.hv} m</b> 가지만, 높이는 A와 같아서 <b>같이</b> 땅에 닿아요.</p>`,
          r:`옆으로 가는 운동은 떨어지는 운동에 영향을 주지 않아요.`,
          hud:S=>[["시간",fx(Math.min(S.t,1))+" s"],["A와 B의 높이",fx(4.9-4.9*Math.min(S.t,1)**2)+" m",1],["B가 옆으로 간 거리",fx(S.hv*Math.min(S.t,1))+" m"]],
          scene:S=>{ const t=Math.min(S.t,1), uA=-190, u0=-130, R2=12, y=s=>R2+(4.9-4.9*s*s)*ks, B=[sph("a",uA,y(t),R2,"navy"),sph("b",u0+S.hv*ks*t,y(t),R2,"sun")], W=[gnd(),{p:[fl(-205,4.9*ks+2*R2+4),fl(-115,4.9*ks+2*R2+4)],tone:"solid thick"}];
            [.2,.4,.6,.8,1].forEach((s,i)=>{ if(t>=s-1e-9){ B.push(sph("da"+i,uA,y(s),5,"steel"),sph("db"+i,u0+S.hv*ks*s,y(s),5,"steel")); W.push({p:[fl(uA,y(s)),fl(u0+S.hv*ks*s,y(s))],tone:"mute"}); } });
            return {B,W,L:[above(B[0],"A 그냥 놓기",{tone:"mute"}),above(B[1],"B 옆으로 던지기",{tone:"sun",dy:-92})],V:[[0,0,4.9*ks+70],fl(120,0)]}; }},
        {n:"꼭대기 시간",k:"직접 해보기",h:"꼭대기까지 걸리는 시간 계산",legend:"처음 속력은 20 m/s, 공기저항은 뺐어요.",
          b:`<p>꼭대기에서는 세로 속도가 0이에요. 세로 처음 속도를 g로 나누면 <b>꼭대기까지의 시간</b>이에요.</p>`,
          c:S=>{ const vy=vy7(S), tt=vy/g, h=vy*vy/(2*g); return ctl(range("던지는 각도","a7",S.a7,15,75,5,S.a7+"°","15°","75°")+toss(S))+`<p>세로 속도 ${fx(vy)} ÷ 9.8 = <b>${fx(tt)}초</b>, 높이는 <b>${fx(h)} m</b>예요.</p>`; },
          r:`각도가 크면 세로 속도가 커서 더 오래, 더 높이 떠 있어요.`,
          hud:S=>{ const vy=vy7(S); return [["꼭대기까지",fx(vy/g)+" s",1],["꼭대기 높이",fx(vy*vy/(2*g))+" m"],["세로 처음 속도",fx(vy)+" m/s"]]; },
          scene:S=>{ const k=9, vy=vy7(S), vx=vx7(S), tt=vy/g, t=S.t, u0=-200, pt=q=>[u0+vx*q*k,R+(vy*q-g*q*q/2)*k], path=Array.from({length:25},(_,i)=>{ const q=2*tt*i/24, [u,v]=pt(q); return fl(u,v); }), [bu,bv]=pt(t), [au,av]=pt(tt);
            return {B:[sph("ball",bu,bv,R,"sun")],W:[gnd(),{p:path,tone:"acc"},{p:[fl(au,0),fl(au,av)]}],L:[pl("ap",au,av,`꼭대기 ${fx(tt)}초, ${fx(vy*vy/(2*g))} m`,"sun",-28)],V:[[0,0,av+70],fl(u0+vx*2*tt*k+30,0)]}; }},
        {n:"과녁",k:"직접 해보기",h:"던지는 각도로 과녁을 맞혀요",legend:"처음 속력은 20 m/s, 과녁은 30 m 앞이고 폭은 ±1.5 m예요.",
          b:`<p>20 m/s로 던진 공을 30 m 앞 과녁에 맞혀 봐요. 높은 곳에서 던지면 더 오래 날아서 더 멀리 가요.</p>`,
          c:S=>{ const X=X8(S), hit=HIT(S); return ctl(picks("던지는 곳","h8",["땅","높이 5 m 언덕"],S.h8)+range("던지는 각도","a8",S.a8,5,85,1,S.a8+"°","5°","85°")+toss(S))+`<p>${hit?"<b>명중!</b> ":""}공은 <b>${fx(X)} m</b> 지점에 떨어져요. ${hit?"과녁 안이에요.":X<28.5?"모자라요.":"넘쳐요."}</p>`; },
          r:`같은 거리를 맞히는 각도가 둘이에요. 낮게 던지는 길과 높게 던지는 길이에요.`,
          hud:S=>[["떨어지는 곳",fx(X8(S))+" m",1],["비행 시간",fx(T8(S))+" s"],["과녁",HIT(S)?"명중":"30 m ± 1.5"]],
          scene:S=>{ const k=7.5, h0=sh8(S), vy=vy8(S), vx=vx8(S), T=T8(S), t=Math.min(S.t,T), u0=-210, pt=q=>[u0+vx*q*k,R+(h0+vy*q-g*q*q/2)*k], path=Array.from({length:30},(_,i)=>{ const [u,v]=pt(T*i/29); return fl(u,v); }), [bu,bv]=pt(t), [ha,hb]=fl(u0,0), tgU=u0+30*k, [ta,tb]=fl(tgU,0);
            return {B:[sph("ball",bu,bv,R,"sun"),...(h0?[{id:"hill",x:ha-30,y:hb-20,z:0,w:60,d:40,h:h0*k,tone:"dark"}]:[]),{id:"tg",x:ta-8,y:tb-8,z:0,w:16,d:16,h:3,tone:HIT(S)?"acc":"bad"}],W:[gnd(),{p:path,tone:"acc"}],L:[pl("pt",tgU,0,"과녁 30 m",HIT(S)?"ok":"sun",28)],V:[[0,0,150],fl(tgU+120,0),fl(u0-60,0)]}; }}
      ]});
  }
  return [DISPL,VGRAPH,ACCEL,FALL,RELMOT];
})();
