"use strict";
/* ═════════ 1장 섞인 것 나누기 ═════════
   새 부품 셋: analysis1Jar(유리병과 액체층), analysis1Tube(가루 채운 관과 가열 관), analysis1Funnel(깔때기) */
(()=>{
  const q=v=>v.toFixed(1), hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const mixc=(a,b,k)=>{ const x=hx(a), y=hx(b); return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,"0")).join(""); };
  const LQ={water:"#8fcbef",clear:"#d3ebf8",oil:"#f0c64a",tea:"#c4813a",ink:"#4d5c99",carrot:"#f08a24",blue:"#3b7fd0",mud:"#a58f68",red:"#d9534f",yellow:"#f3d34a",green:"#55a66d",brown:"#8a5a2b",heavy:"#a6d58a",violet:"#8e72c9"};
  const trio=(c,k=1)=>{ const b=k<1?mixc("#e3f1fa",c,Math.max(0,k)):c; return [mixc(b,"#ffffff",.3),b,mixc(b,"#000000",.22)]; };
  const PAPER=["#ffffff","#f1f3f5","#dde2e7"], GL=["rgba(255,255,255,.4)","rgba(190,215,240,.5)","rgba(150,185,225,.45)"];
  // 위아래 반지름이 다른 통(원뿔대)
  const fr=(x,y,zb,rb,zt,rt,m,o="")=>{ const [ab,bb]=P(x,y,zb), [at,bt]=P(x,y,zt), xb=rb*RX, yb=rb*RY, xt=rt*RX, yt=rt*RY;
    return `<path d="M${q(at-xt)} ${q(bt)}L${q(ab-xb)} ${q(bb)}A${q(xb)} ${q(yb)} 0 0 0 ${q(ab+xb)} ${q(bb)}L${q(at+xt)} ${q(bt)}Z" style="fill:${m[1]}" ${o}/><path class="n" d="M${q(at+xt*.25)} ${q(bt+yt*.9)}L${q(ab+xb*.25)} ${q(bb+yb*.96)}A${q(xb)} ${q(yb)} 0 0 0 ${q(ab+xb)} ${q(bb)}L${q(at+xt)} ${q(bt)}Z" style="fill:${m[2]};opacity:.55"/><ellipse cx="${q(at)}" cy="${q(bt)}" rx="${q(xt)}" ry="${q(yt)}" style="fill:${m[0]}" ${o}/>`; };
  const glass=(x,y,r,h,tint)=>{ const [a,b]=P(x,y,0), rx=r*RX, ry=r*RY; return `<path d="M${q(a-rx)} ${q(b-h)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-h)}" style="fill:${tint||"rgba(150,190,235,.18)"}"/><ellipse cx="${q(a)}" cy="${q(b-h)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.14);stroke:rgba(90,120,160,.65);stroke-width:1.6"/><path class="i" d="M${q(a-rx*.72)} ${q(b-h*.8)}V${q(b-h*.18)}" style="stroke:rgba(255,255,255,.7);stroke-width:3.5"/>`; };
  const dots=(x,y,r,zlo,zhi,pts,col,sz)=>[...pts].sort((a,b)=>a[0]+a[1]-b[0]-b[1]).map(([u,v,t])=>{ const [a,b]=P(x+u*r*.8,y+v*r*.8,zlo+(zhi-zlo)*Math.max(0,Math.min(1,t))); return `<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${sz}" style="fill:${col}"/>`; }).join("");
  const ring=(x,y,z,r,c,wd)=>{ const [a,b]=P(x,y,z); return `<ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(r*RX)}" ry="${q(r*RY)}" style="fill:none;stroke:${c};stroke-width:${wd}"/>`; };

  // 유리병: lv 액체 높이(0~1), c 액체, f2 위층 몫과 c2 위층 액체, sed 바닥에 가라앉은 양, pts 떠 있는 알갱이 [[u,v,t]], ci 색의 진하기
  ART.analysis1Jar=(w,d,h,o)=>{ const r=Math.min(w,d)/2-2, x=w/2, y=d/2, H=h-6, T=H*Math.max(0,Math.min(1,o.lv??.6)), up=o.f2?T*o.f2:0, lo=T-up; let s=disc(x,y,0,r,"rgba(150,185,225,.35)");
    if(lo>.5) s+=cyl(x,y,2,r-1.5,lo,trio(LQ[o.c||"water"],o.ci??1));
    if(o.sed) s+=cyl(x,y,2,r-1.5,Math.max(1.5,H*o.sed),trio(LQ[o.sc||"mud"]));
    if(up>.5) s+=cyl(x,y,2+lo,r-1.5,up,trio(LQ[o.c2||"oil"],o.c2i??1));
    if(o.pts) s+=dots(x,y,r,2,2+Math.max(T,6),o.pts,LQ[o.dc||"mud"],o.ds||2.2);
    return s+glass(x,y,r,h,o.gl); };

  // 관: pk 채운 정도, lq 위에 고인 액체, bands [[위치 0~1, 색, 두께]]. coil이면 기체용 가열 관(오븐)
  ART.analysis1Tube=(w,d,h,o)=>{ if(o.coil){ const hh=h*.7; let s=cube(0,0,0,w,d,hh,MAT.steel)+onT(w*.08,d*.08,w*.84,d*.84,hh,"#46536c")+onF(w*.12,hh*.14,w*.76,hh*.5,d,"#16203a",'class="k"');
      for(let i=0;i<5;i++) s+=ring(w/2,d/2,hh,Math.min(w,d)*(.42-i*.07),"#d6dbe3",2.6);
      return s+onF(w*.16,hh*.72,w*.08,hh*.1,d,LED[o.st||"ok"],'class="n led l0"')+ico("bolt","F",w*.5,d,hh*.39,hh*.34,"#ffc94d",2.2); }
    const r=Math.min(w,d)/2-3, x=w/2, y=d/2, z0=h*.1, z1=h*.93, pH=h*.66*(o.pk??1), pT=z0+pH; let s=cyl(x,y,0,r*.2,z0+4,MAT.steel);
    if(pH>1) s+=cyl(x,y,z0,r-1.5,pH,["#f2ead7","#e2d5b3","#c7b88c"]);
    if(o.lq&&z1>pT) s+=cyl(x,y,pT,r-1.5,(z1-pT)*o.lq,trio("#8fcbef",.55));
    for(const [p,c,th] of o.bands||[]){ const t=Math.max(3,th), bz=Math.max(z0,pT-t-p*(pH-t)); s+=cyl(x,y,bz,r-1.5,t,trio(LQ[c]||c)); }
    if(pH>1) s+=dots(x,y,r,z0+2,pT-2,seq(34,i=>[Math.cos(i*2.4)*Math.sqrt((i*.37)%1),Math.sin(i*2.4)*Math.sqrt((i*.37)%1),(i*.618)%1]),"rgba(255,255,255,.75)",1.3);
    if(o.drip) s+=`<circle class="n" cx="${q(P(x,y,-2)[0])}" cy="${q(P(x,y,-2)[1])}" r="3" style="fill:${LQ[o.drip]||o.drip}"/>`;
    return s+glass(x,y,r,z1); };

  // 깔때기: k "fil" 거름 깔때기(종이와 걸러진 것), "sep" 분리 깔때기(fill [[액체, 몫]] 아래부터), "fold" 거름종이 접기(fd 0~3)
  const SEP=[[.2,.1],[.3,.62],[.46,1],[.62,.86],[.76,.28],[.82,.13],[.92,.13]];
  const sepR=z=>{ for(let i=1;i<SEP.length;i++) if(z<=SEP[i][0]) return SEP[i-1][1]+(SEP[i][1]-SEP[i-1][1])*(z-SEP[i-1][0])/(SEP[i][0]-SEP[i-1][0]); return SEP.at(-1)[1]; };
  ART.analysis1Funnel=(w,d,h,o)=>{ const k=o.k||"fil", r=Math.min(w,d)/2-2, x=w/2, y=d/2; let s="";
    if(k==="fold"){ const f=o.fd||0, R=r*.9, arc=(a0,a1,n=16)=>seq(n+1,i=>[x+Math.cos(a0+(a1-a0)*i/n)*R,y+Math.sin(a0+(a1-a0)*i/n)*R,2]);
      if(f===0) return disc(x,y,2,R,"#fff")+ring(x,y,2,R,"#93a3b6",2);
      if(f===1) return pg([...arc(0,Math.PI)],"#fff")+line([[x-R,y,2],[x+R,y,2]],"#93a3b6",2);
      if(f===2) return pg([[x,y,2],...arc(0,Math.PI/2)],"#fff")+line([[x,y,2],[x,y+R,2],[x+R,y,2],[x,y,2]],"#93a3b6",2);
      return fr(x,y,6,r*.1,h*.8,R*.8,PAPER)+line([[x,y,h*.8]],"#93a3b6",1); }
    if(k==="fil"){ const z0=h*.34, zt=h*.97; let a=cyl(x,y,0,r*.1,z0+4,GL)+fr(x,y,z0,r*.12,zt,r,GL);
      if(o.paper!==0) a+=fr(x,y,z0+3,r*.1,zt-3,r*.9,PAPER);
      if(o.cake) a+=fr(x,y,z0+3,r*.1,z0+3+(zt-z0)*.22*o.cake,r*.1+(r*.8)*.22*o.cake,trio(LQ[o.cc||"mud"]));
      if(o.lv) a+=fr(x,y,z0+4,r*.1,z0+4+(zt-z0-8)*o.lv,r*.1+(r*.78)*o.lv,trio(LQ[o.c||"water"],o.ci??1));
      if(o.drip) a+=`<circle class="n" cx="${q(P(x,y,-3)[0])}" cy="${q(P(x,y,-3)[1])}" r="3" style="fill:${LQ[o.drip]||o.drip}"/>`;
      return a+ring(x,y,zt,r,"rgba(90,120,160,.7)",1.6); }
    // 분리 깔때기
    const pts=SEP.map(p=>p[0]), seg=(z0,z1,m,sc)=>{ const zs=[z0,...pts.filter(p=>p>z0&&p<z1),z1]; let t=""; for(let i=0;i<zs.length-1;i++) t+=fr(x,y,zs[i]*h,sepR(zs[i])*r*sc,zs[i+1]*h,sepR(zs[i+1])*r*sc,m); return t; };
    s=cyl(x,y,0,r*.07,h*.2+2,GL)+cube(x-r*.3,y-r*.07,h*.13,r*.6,r*.14,5,MAT.steel)+cube(x+r*.25,y-r*.06,h*.12,r*.34,r*.12,8,MAT[o.m||"sun"])+seg(.2,.92,GL,1);
    let at=.22; for(const [c,f] of o.fill||[]){ const to=Math.min(.9,at+f*.7); if(to>at) s+=seg(at,to,trio(LQ[c]),.9); at=to; }
    return s+cyl(x,y,h*.92,r*.18,h*.06,MAT.steel)+ring(x,y,h*.98,r*.13,"rgba(90,120,160,.7)",1.6); };
  SIZE.analysis1Jar=[84,84,110]; SIZE.analysis1Tube=[60,60,230]; SIZE.analysis1Funnel=[110,110,200];
})();

/* ═════════ 기존 레슨 paper: 5단계에 3단계를 더해 8단계 ═════════ */
{
  const U=15, Z0=32, f2=v=>String(Math.round(v*100)/100), PEN=["보라","빨강","노랑"], PT=["acc","bad","sun"];
  const rig=w=>{ const h=w/2; return [{id:"sheet",x:-h,y:-8,z:0,w,d:8,h:308},{id:"bath",x:-h-30,y:-40,z:-24,w:w+60,d:80,h:6,tone:"dark"},{id:"solvent",x:-h-24,y:-34,z:-18,w:w+48,d:68,h:18,tone:"acc"},
    {id:"lip",x:-h-30,y:34,z:-18,w:w+60,d:6,h:24},{id:"back",x:-h-30,y:-40,z:-18,w:w+60,d:6,h:24},{id:"sideL",x:-h-30,y:-34,z:-18,w:6,d:68,h:24},{id:"sideR",x:h+24,y:-34,z:-18,w:6,d:68,h:24},{id:"start",x:-h+5,y:0,z:Z0-1,w:w-10,d:1,h:2,tone:"dark"}]; };
  const dot=(id,x,cm,r,tone)=>({id,...WHEEL,x:x-r,y:1,z:Z0+U*cm-r,w:2*r,d:5,h:2*r,tone});
  const front=(w,cm)=>({id:"front",x:-w/2+5,y:0,z:Z0+U*cm,w:w-10,d:2,h:3,tone:"dark"});
  const lab=(id,x,z,text,tone)=>({id,x,y:0,z,dy:-30,text,tone});
  // 6단계: 어디서부터 재나
  const TRUE=[2.5,5,7.5], FRONT=10, OFF=2;
  const meas=S=>{ const o=S.mz?OFF:0, d=TRUE[S.ms]+o, f=FRONT+o; return {d,f,rf:d/f}; };
  // 7단계: 용매마다 Rf (예로 든 값)
  const SOLV=[["물",[.12,.38,.70]],["물 + 에탄올 반반",[.28,.55,.82]],["에탄올이 많은 것",[.55,.66,.74]]];
  const gapCm=a=>Math.min(a[1]-a[0],a[2]-a[1])*FRONT;
  // 8단계: 기준 펜 셋과 정체를 모르는 잉크
  const REF=[[.25,.75],[.25,.5,.75],[.4,.75]], JIT=[[.02,-.02],[-.02,.01,.02],[.01,-.01]], NM=["펜 가","펜 나","펜 다"];
  const unk=S=>REF[S.un].map((v,i)=>v+JIT[S.un][i]);
  const diff=(a,b)=>a.length!==b.length?`띠가 ${b.length}개인데 ${a.length}개라서 달라요.`:(i=>i<0?"":`${i+1}번째 띠가 ${f2(a[i])}와 ${f2(b[i])}라서 달라요.`)(a.findIndex((v,i)=>Math.abs(v-b[i])>.03));
  more(KEEP["paper"],{init:{mz:0,ms:0,sv:0,un:0,gs:-1},acts:{pnext:S=>{ S.un=(S.un+1)%3; S.gs=-1; }},
    goals:[["거리를 바르게 재기",0],["용매에 따라 달라지는 Rf",1],["기준과 견주어 알아내기",2]],steps:[
    {n:"바르게 재기",k:"직접 해보기",h:"어디서부터 잴까요?",legend:EX,
     b:`<p>세 가지 펜을 따로 찍어 올렸어요. 용매는 출발선에서 <b>10 cm</b> 올라갔어요. 거리를 재는 시작점이 달라지면 Rf도 달라질까요?</p>`,
     c:S=>{ const m=meas(S); return ctl(picks("재기 시작하는 곳","mz",["출발선에서","종이 아래 끝에서"],S.mz)+GAP+picks("어느 색을 잴까요?","ms",PEN,S.ms))+`<p>${PEN[S.ms]}까지 ${f2(m.d)} cm ÷ 용매 ${m.f} cm = <b>${f2(m.rf)}</b>. ${S.mz?`출발선은 종이 끝에서 2 cm 위예요. 두 거리에 2 cm가 더해져서 참값 ${f2(TRUE[S.ms]/FRONT)}보다 커졌어요.`:"두 거리 모두 출발선에서 쟀어요. 이 값이 맞아요."}</p>`; },
     r:`용매 앞선은 마르면 안 보여서 올린 직후 연필로 표시해요. 색 띠는 가운데 점을 재요.`,
     hud:S=>{ const m=meas(S); return [["Rf",f2(m.rf),1],["용매 거리",m.f+" cm",0]]; },
     scene:S=>{ const m=meas(S), xs=[-85,0,85], base=S.mz?-OFF:0, zb=Z0+U*base, zs=Z0+U*TRUE[S.ms], zf=Z0+U*FRONT, x=xs[S.ms]; return {B:[...rig(270),front(270,FRONT),...xs.map((v,i)=>dot("s"+i,v,TRUE[i],10,PT[i]))],
       L:[lab("lf",-172,zf,"용매 앞선","mute"),lab("l0",-172,Z0,"출발선","mute"),lab("ln",x+34,zs,f2(m.d)+" cm","sun")],
       W:[{p:[[x+22,3,zb],[x+22,3,zs]],tone:"sun",arrow:1,over:1},{p:[[135,3,zb],[135,3,zf]],tone:"sun",arrow:1,over:1}],V:[[0,0,380]]}; }},
    {n:"용매 바꾸기",k:"직접 해보기",h:"용매에 따라 Rf가 달라져요",legend:EX,
     b:`<p>같은 잉크를 다른 용매로 올려 봐요. 용매가 바뀌면 색소가 종이에 붙는 정도도, 따라가는 정도도 달라져요.</p>`,
     c:S=>{ const a=SOLV[S.sv][1], g=gapCm(a); return ctl(picks("용매","sv",SOLV.map(s=>s[0]),S.sv))+`<p>Rf는 보라 <b>${f2(a[0])}</b>, 빨강 <b>${f2(a[1])}</b>, 노랑 <b>${f2(a[2])}</b>이에요. 가장 가까운 두 띠가 <b>${f2(g)} cm</b> 떨어져요. ${g<1.5?"띠들이 붙어 보여서 나누기 어려워요.":"세 띠가 또렷하게 갈라졌어요."}</p>`; },
     r:`그래서 Rf를 적을 때는 용매 이름과 종이 종류를 같이 적어요. 숫자는 설명을 위한 예예요.`,
     hud:S=>[["가까운 두 띠",f2(gapCm(SOLV[S.sv][1]))+" cm",1],["용매",SOLV[S.sv][0],0]],
     scene:S=>{ const a=SOLV[S.sv][1], g=gapCm(a); return {B:[...rig(150),front(150,FRONT),...a.map((v,i)=>dot("s"+i,0,v*FRONT,10,PT[i]))],
       L:[lab("lf",-130,Z0+U*FRONT,"용매 앞선","mute"),lab("l0",-130,Z0,"출발선","mute"),...a.map((v,i)=>({id:"r"+i,x:34+(2-i)*62,y:0,z:Z0+U*v*FRONT,dy:-6,text:f2(v),tone:g<1.5?"bad":"sun"}))],V:[[0,0,380]]}; }},
    {n:"기준과 견주기",k:"직접 해보기",h:"어느 펜으로 쓴 잉크일까요?",
     b:`<p>정체를 모르는 잉크를 기준 펜 셋과 <b>같은 종이</b>에 나란히 올렸어요. 띠의 개수와 높이가 모두 같은 펜을 찾아요.</p>`,
     c:S=>{ const u=unk(S), ok=S.gs===S.un; return ctl(picks("미지 잉크는 어느 펜일까요?","gs",NM,S.gs)+GAP+act("pnext","다른 잉크로 바꾸기",1))+`<p>${S.gs<0?`미지 잉크의 띠는 ${u.length}개예요. 높이를 기준 펜과 견줘 보세요.`:ok?`<b>${NM[S.gs]}와 일치해요!</b> 띠 ${u.length}개의 Rf가 모두 ±0.03 안에 들어와요.`:`${NM[S.gs]}와 달라요. ${diff(REF[S.gs],u)}`}</p>`; },
     r:`띠가 하나만 같아도 같은 물질이라고 할 수 없어요. 더 확실히 하려면 두 가지 용매로 해 봐요.`,
     hud:S=>[["미지 잉크의 띠",unk(S).length+"개",0],["고른 펜",S.gs<0?"–":S.gs===S.un?"일치":"달라요",1]],
     scene:S=>{ const u=unk(S), xs=[-135,-45,45,135], lanes=[...REF,u], B=[...rig(330),front(330,FRONT)]; lanes.forEach((a,l)=>a.forEach((v,i)=>B.push(dot(`d${l}_${i}`,xs[l],v*FRONT,8,l===3?"dark":l===S.gs?"sun":"acc"))));
       return {B,L:[...xs.map((x,l)=>({id:"n"+l,x,y:0,z:Z0-6,dy:26,text:l<3?NM[l]:"미지 잉크",tone:l===3?"sun":l===S.gs?(S.gs===S.un?"ok":"bad"):"mute"}))],W:u.map((v,i)=>({p:[[-160,3,Z0+U*v*FRONT],[160,3,Z0+U*v*FRONT]],tone:"mute",over:1})),V:[[0,0,380]]}; }}
  ]});
}

const SAMPLE=(()=>{
  const pc=v=>Math.round(v*100)+"%";
  // 가루 알갱이 70개: 처음엔 아래에 가라앉아 있고, 저을수록 골고루 섞여요
  const r0=rng(31), PT=seq(70,()=>{ const a=r0()*6.283, rr=Math.sqrt(r0()); return {u:Math.cos(a)*rr,v:Math.sin(a)*rr,a:Math.pow(r0(),2.4)*.5,b:r0()}; });
  const tpos=(p,k)=>{ const h=Math.exp(-k/4); return p.a*h+p.b*(1-h); };
  const thirds=k=>{ const c=[0,0,0]; PT.forEach(p=>{ const t=tpos(p,k); c[t>2/3?0:t>1/3?1:2]++; }); return c.map(n=>n*3/PT.length); };
  // 연못 5×5칸의 녹은 영양분(mg/L). 물이 들어오는 곳 근처가 진해요.
  const CELL=seq(25,i=>{ const a=Math.floor(i/5), b=i%5; return Math.round(8+6*b/4+46*Math.exp(-((a-1)**2+(b-3)**2)/1.6)); }), TRUE=mean(CELL);
  const SPREAD=[6,8,12,16,18], ONE=[12];
  const estOf=sel=>sel.length?mean(sel.map(i=>CELL[i])):0;
  // 낱알 시료: 빨간 알갱이가 10%인 가루에서 n개를 떠서 12번 세어 봐요
  const SN=[10,40,160,640,2560];
  const trial=memo(n=>{ const r=rng(77+n); return seq(12,()=>{ let c=0; for(let i=0;i<n;i++) if(r()<.1) c++; return c/n; }); });
  const BOT=["투명 유리병","갈색 유리병","플라스틱 병"], AN=[["잉크 색소","빛에 약해요","ink"],["우물물 금속","","water"],["기름 국물","","oil"]];
  const BV=[[[2,"빛이 들어와 색이 바랠 수 있어요."],[0,"빛을 막아 줘서 색이 지켜져요."],[1,"투명하면 빛이 들어와요."]],
    [[1,"유리에서 금속이 나올 수 있어요."],[1,"유리에서 금속이 나올 수 있어요."],[0,"산으로 씻은 플라스틱 병이 흔해요."]],
    [[0,"기름 성분이 안 붙어서 좋아요."],[0,"기름이 안 붙고 빛도 막아요."],[2,"기름 성분이 플라스틱에 붙을 수 있어요."]]];
  const HALF=[2,8,45], ST=["실온(25℃)","냉장(5℃)","얼림(-20℃)"], remain=(s,d)=>Math.pow(.5,d/HALF[s]);
  const LAB=["무엇","어디서","언제","누가","보관"], LAB_L=["이름","장소","때","사람","보관"], LM=["무엇인지 몰라 결과를 못 써요.","어디서 떴는지 몰라 다시 못 떠요.","언제 떴는지 몰라 변화를 못 따져요.","누가 떴는지 몰라 확인이 어려워요.","보관법을 몰라 변화를 몰라요."];
  const CARRY=.02, HI=100, LO=1, rinse=r=>CARRY*Math.pow(.1,r);
  const lowRead=S=>S.od?LO:LO+HI*rinse(S.rn);
  return {id:"sample",title:"무엇을 가져와서 잴까",sub:"한 숟가락이 전체를 대표하려면 어떻게 뜨고 어떻게 담아야 할까요?",legend:EX,key:"시료 대표성 표본 채취 보관 오염",
    init:()=>({step:0,mk:0,sp:0,sel:[],cell:-1,sn:40,bt:0,an:0,dy:0,so:0,lb:1,od:0,rn:0}),enter:S=>{ S.sel=[]; },
    changed:(S,k)=>{ if(k==="cell"){ const i=S.sel.indexOf(S.cell); if(i<0) S.sel.push(S.cell); else S.sel.splice(i,1); } },
    acts:{one:S=>{ S.sel=[...ONE]; },spread:S=>{ S.sel=[...SPREAD]; },clear:S=>{ S.sel=[]; },...Object.fromEntries(seq(5,i=>["lt"+i,S=>{ S.lb^=1<<i; }]))},
    goals:[["시료와 대표",0],["골고루 섞기",1],["여러 곳에서 모으기",2],["뜨는 양 정하기",3],["담는 병 고르기",4],["시간이 지나면 변해요",5],["이름표와 기록",6],["오염 막기",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["전체","우물물",0],["시료","한 병",1]]; if(s===1){ const t=thirds(S.mk); return [["고른 곳",["위","가운데","바닥"][S.sp],0],["평균의 몇 배",num1(t[S.sp])+"배",1]]; }
      if(s===2){ const e=estOf(S.sel); return [["뽑은 곳",S.sel.length+"곳",0],["평균과 차이",S.sel.length?pc(Math.abs(e-TRUE)/TRUE):"–",1]]; } if(s===3) return [["뜬 알갱이",num(S.sn)+"개",0],["흔들림",`±${(Math.sqrt(.09/S.sn)*100).toFixed(1)}%p`,1]];
      if(s===4) return [["병",BOT[S.bt],0],["평가",["좋아요","주의","안 돼요"][BV[S.an][S.bt][0]],1]]; if(s===5) return [["남은 양",pc(remain(S.so,S.dy)),1],["지난 날",S.dy+"일",0]];
      if(s===6){ let n=0; for(let i=0;i<5;i++) if(S.lb>>i&1) n++; return [["적은 항목",n+" / 5",1]]; } return [["참값",LO+" mg/L",0],["잰 값",num1(lowRead(S))+" mg/L",1]]; },
    steps:[
      {n:"대표",k:"개념",h:"한 숟가락이 전체를 말해 줘요",
       b:`<p>우물물이 깨끗한지 알려고 우물을 다 퍼낼 수는 없어요. 국이 짠지 한 숟가락 맛보듯, 일부만 떠서 재요.</p><p>이때 뜬 것이 <b>시료</b>예요. 전체를 <b>대표</b>해야 잰 값을 믿을 수 있어요.</p>`,
       scene:()=>{ const big=part("analysis1Jar","big",-120,0,{w:130,d:130,h:150,lv:.88,c:"clear",pts:PT.map(p=>[p.u,p.v,p.b]),dc:"carrot",ds:2.4}), s=part("analysis1Jar","small",150,0,{w:70,d:70,h:92,lv:.8,c:"clear",pts:PT.slice(0,16).map(p=>[p.u,p.v,p.b]),dc:"carrot",ds:2}); return {B:[big,s],L:[above(big,"전체 (우물물)",{tone:"mute"}),above(s,"시료",{tone:"sun"})],W:[{...link(big,s),flow:go2(1.8,"sun",2)}]}; }},
      {n:"골고루 섞기",k:"직접 해보기",h:"가라앉은 것은 저어야 해요",legend:SIM,
       b:`<p>물에 가루가 아래로 가라앉아 있어요. 어디서 뜨느냐에 따라 진하기가 달라져요. 저은 횟수와 뜨는 곳을 바꿔 보세요.</p>`,
       c:S=>{ const t=thirds(S.mk)[S.sp]; return ctl(range("젓는 횟수","mk",S.mk,0,20,1,S.mk+"번","안 저음","20번")+GAP+picks("어디서 뜰까요?","sp",["위","가운데","바닥"],S.sp))+`<p>${["위","가운데","바닥"][S.sp]}에서 뜨면 전체 평균의 <b>${num1(t)}배</b>예요. ${Math.abs(t-1)<.2?"어디서 떠도 평균에 가까워요.":t<1?"평균보다 너무 묽어요.":"평균보다 너무 진해요."}</p>`; },
       r:`젓기 전에 병 바닥이나 뚜껑에 붙은 것도 긁어서 섞어요. 그래야 가라앉은 것이 빠지지 않아요.`,
       scene:S=>{ const t=thirds(S.mk)[S.sp], jar=part("analysis1Jar","big",-110,0,{w:130,d:130,h:160,lv:.9,c:"clear",pts:PT.map(p=>[p.u,p.v,tpos(p,S.mk)]),dc:"carrot",ds:2.4}), sm=part("analysis1Jar","small",150,0,{w:70,d:70,h:92,lv:.8,c:"clear",ci:1}),
           y=[.72,.5,.2][S.sp]*160, sc=part("analysis1Jar","spl",150,0,{w:70,d:70,h:92,lv:.8,c:"carrot",ci:Math.min(1,t/2.4)}); return {B:[jar,sc],L:[above(jar,"전체",{tone:"mute"}),above(sc,"뜬 시료 "+num1(t)+"배",{tone:"sun"}),{id:"at",x:-110+66,y:-66-0,z:y,dy:0,text:"뜨는 곳",tone:"sun"}],W:[{...link(jar,sc),flow:go2(1.6,"sun",2)}]}; }},
      {n:"여러 곳에서",k:"직접 해보기",h:"한 곳만 뜨면 속기 쉬워요",legend:EX,
       b:`<p>물이 들어오는 쪽이 더 진한 연못이에요. 위에서 본 모습이고, 숫자는 농도(mg/L)예요. 칸을 눌러 평균을 내 보세요.</p>`,
       c:S=>{ const e=estOf(S.sel); return ctl(act("one","한 곳만 뜨기")+act("spread","다섯 곳 골고루",1)+act("clear","비우기",1))+`<p>${S.sel.length?`${S.sel.length}곳 평균 <b>${num1(e)}</b>, 전체 평균 <b>${num1(TRUE)}</b>. 차이는 ${pc(Math.abs(e-TRUE)/TRUE)}예요.`:"칸을 눌러 보거나 위 단추를 눌러 보세요."}</p>`; },
       r:`넓은 곳은 격자로 나눠 칸마다 조금씩 떠서 한 병에 섞어요.`,
       scene:S=>{ const B=CELL.map((v,i)=>{ const on=S.sel.includes(i), a=Math.floor(i/5), b=i%5; return {id:"c"+i,x:-140+a*58+a*.4,y:-140+b*58,z:0,w:40,d:40,h:on?24+v*.35:6,face:on?String(v):"",fs:15,tone:on?"sun":"",hit:["cell",i]}; }); return {B,L:[{id:"t",x:0,y:-190,z:0,dy:0,text:S.sel.length?`뽑은 ${S.sel.length}곳`:"연못 (위에서 본 모습)",tone:"mute"}],V:[[0,0,90]]}; }},
      {n:"뜨는 양",k:"직접 해보기",h:"많이 뜰수록 덜 흔들려요",legend:SIM,
       b:`<p>빨간 알갱이가 <b>10%</b> 섞인 가루가 있어요. 한 번에 n개씩 떠서 빨간 알갱이 비율을 12번 세어 봤어요.</p>`,
       c:S=>{ const t=trial(S.sn), mn=Math.min(...t), mx=Math.max(...t); return ctl(pickN("뜨는 알갱이 수","sn",SN,S.sn,"개"))+`<p>잰 값은 <b>${pc(mn)}~${pc(mx)}</b>로 흔들려요. 흔들림은 뜨는 수의 제곱근에 반비례해요. 흔들림을 반으로 줄이려면 <b>4배</b>를 떠야 해요.</p>`; },
       r:`무작정 많이 뜨면 시간과 돈이 들어요. 얼마나 정확해야 하는지 먼저 정하고, 그만큼만 떠요.`,
       scene:S=>{ const t=trial(S.sn), B=chart(t,{sp:36,w:28,d:52,unit:520,id:"t",lag:14,tone:i=>Math.abs(t[i]-.1)<.02?"acc":"sun"}), x0=B[0].x-6, x1=B[11].x+B[11].w+6; return {B,L:[{id:"tl",x:x1+30,y:0,z:.1*520,dy:-2,text:"참값 10%",tone:"ok"},above(B[Math.floor(S.sn%12)%12],"12번 잰 값",{tone:"mute"})],W:[{p:[[x0,0,.1*520],[x1,0,.1*520]],tone:"acc",over:1}],V:[[0,0,230]]}; }},
      {n:"담는 병",k:"직접 해보기",h:"병에 따라 시료가 달라져요",
       b:`<p>병이 시료와 반응하거나 빛이 들어오면 잰 값이 달라져요.</p>`,
       c:S=>ctl(picks("무엇을 담나요?","an",AN.map(a=>a[0]),S.an)+GAP+picks("어떤 병에 담을까요?","bt",BOT,S.bt))+`<p>${BV[S.an][S.bt][1]}</p>`,
       r:`병은 재려는 것에 맞춰 고르고, 미리 씻어 둬요.`,
       scene:S=>{ const col=["ink","water","oil"][S.an], gl=["rgba(150,190,235,.18)","rgba(160,100,40,.55)","rgba(245,245,250,.6)"], B=BOT.map((_,i)=>part("analysis1Jar","bt"+i,-150+i*150,0,{w:76,d:76,h:110,lv:.72,c:col,ci:S.an===0?.8:1,gl:gl[i],...(S.an===2?{f2:.35,c2:"oil"}:{})}));
         return {B,L:B.map((b,i)=>under(b,BOT[i],{tone:i===S.bt?"sun":"mute"})).concat([above(B[S.bt],["좋아요","주의","안 돼요"][BV[S.an][S.bt][0]],{tone:["ok","sun","bad"][BV[S.an][S.bt][0]]})])}; }},
      {n:"변해요",k:"직접 해보기",h:"시간이 지나면 시료가 변해요",legend:"반으로 줄어드는 시간은 설명용으로 정한 값이에요.",
       b:`<p>시료는 뜬 뒤부터 변해요. 이 색 성분은 실온에서 이틀마다 반으로 줄고, 차가울수록 느려요.</p>`,
       c:S=>ctl(picks("어디에 둘까요?","so",ST,S.so)+GAP+range("지난 날","dy",S.dy,0,7,1,S.dy+"일","오늘","7일"))+`<p>${ST[S.so]}에 ${S.dy}일 두면 처음의 <b>${pc(remain(S.so,S.dy))}</b>가 남아요. ${remain(S.so,S.dy)<.7?"값이 많이 달라졌어요. 날짜를 적어요.":"아직은 거의 그대로예요."}</p>`,
       r:`얼릴 때는 병이 깨지지 않게 가득 채우지 않아요.`,
       scene:S=>{ const B=ST.map((_,i)=>part("analysis1Jar","st"+i,-150+i*150,0,{w:76,d:76,h:110,lv:.72,c:"carrot",ci:remain(i,S.dy),sed:i===2?.04:0,sc:"clear"})); return {B,L:B.flatMap((b,i)=>[under(b,ST[i],{tone:i===S.so?"sun":"mute"}),above(b,pc(remain(i,S.dy)),{tone:i===S.so?"sun":"mute"})])}; }},
      {n:"이름표",k:"직접 해보기",h:"기록 없는 시료는 쓸 수 없어요",
       b:`<p>적을 항목을 눌러 보세요.</p>`,
       c:S=>{ const miss=seq(5,i=>i).filter(i=>!(S.lb>>i&1)), n=5-miss.length; return ctl(seq(5,i=>act("lt"+i,((S.lb>>i&1)?"✓ ":"")+LAB_L[i],!(S.lb>>i&1))).join(""))+`<p>${n} 가지를 적었어요. ${miss.length?LM[miss[0]]:"이름표로 같은 시료를 찾을 수 있어요."}</p>`; },
       r:`날짜와 시각은 그 자리에서 바로 써요.`,
       scene:S=>{ const jar=part("analysis1Jar","lj",-30,60,{w:80,d:80,h:112,lv:.7,c:"water"}), B=[jar,...LAB.map((t,i)=>part("pack","tg"+i,-130+i*66,-120,{w:54,d:28,h:24,m:S.lb>>i&1?"sun":"off",text:t,fs:14}))]; return {B,L:[under(jar,"시료병"),above(B[3],`${B.slice(1).filter((_,i)=>S.lb>>i&1).length} / 5`,{tone:"sun"})]}; }},
      {n:"오염 막기",k:"직접 해보기",h:"숟가락에 묻은 것이 값을 바꿔요",
       b:`<p>진한 시료(100 mg/L)를 뜬 숟가락으로 묽은 시료(1 mg/L)를 뜨면, 숟가락에 시료의 2%가 묻어 와요. 순서와 헹굼 횟수를 바꿔 보세요.</p>`,
       c:S=>{ const v=lowRead(S); return ctl(picks("뜨는 순서","od",["진한 것 먼저","묽은 것 먼저"],S.od)+GAP+picks("숟가락을 물로 헹군 횟수","rn",["안 헹궈요","1번","2번","3번"],S.rn))+`<p>묽은 시료를 <b>${num1(v)} mg/L</b>로 잴 거예요. 참값은 1이라서 ${v<1.05?"거의 맞아요.":`<b>${num1(v)}배</b>로 부풀었어요.`} 헹굼마다 묻어 오는 양이 10분의 1이 돼요.`; },
       r:`묽은 것부터 진한 것 순서로 재면 오염이 훨씬 덜해요. 병과 도구는 쓸 때마다 씻고, 빈 병(바탕)도 같이 재요.`,
       scene:S=>{ const v=lowRead(S), hi=part("analysis1Jar","hi",-250,0,{w:70,d:70,h:100,lv:.72,c:"ink"}), lo=part("analysis1Jar","lo",-120,0,{w:70,d:70,h:100,lv:.72,c:"ink",ci:.12}), sp=part("pack","sp",-185,-80,{w:80,d:12,h:8,m:"steel"}), b1=part("bar","b1",60,0,{w:56,d:50,h:Math.max(4,LO*40),m:"green",grow:1}), b2=part("bar","b2",160,0,{w:56,d:50,h:Math.max(4,v*40),m:v<1.05?"green":"bad",grow:1}); return {B:[hi,lo,sp,b1,b2],L:[under(hi,"진한 시료"),under(lo,"묽은 시료"),above(sp,S.od?"묽은 것 먼저":"진한 것 먼저",{tone:"mute",dy:-18}),above(b1,"참값 1",{tone:"ok"}),above(b2,"잰 값 "+num1(v),{tone:v<1.05?"ok":"bad"})]}; }}
    ]};
})();

const FILTER=(()=>{
  const pc=v=>Math.round(v*100)+"%", r0=rng(52), PT=seq(70,()=>{ const a=r0()*6.283, rr=Math.sqrt(r0()); return {u:Math.cos(a)*rr,v:Math.sin(a)*rr,b:r0(),a:r0()}; });
  const dur=s=>s<90?Math.round(s)+"초":s<5400?Math.round(s/60)+"분":s<172800?num1(s/3600)+"시간":num1(s/86400)+"일";
  // 알갱이 크기(µm)와 구멍 크기(µm)
  const PAR=[["모래",500],["고운 흙",20],["효모",5],["세균",1],["바이러스",.1],["녹은 소금",.0004]], PORE=[["굵은 체",1000],["거름종이",10],["막 0.45 µm",.45],["막 0.05 µm",.05],["막 0.01 µm",.01]];
  const pass=S=>PAR.filter(p=>p[1]<PORE[S.pz][1]), stuck=S=>PAR.filter(p=>p[1]>=PORE[S.pz][1]);
  const FOLD=["동그란 거름종이예요. 이대로 깔때기에 얹으면 틈이 생겨서 거르지 않은 물이 새요.","반으로 접었어요. 접힌 선이 한 줄 생겼어요.","한 번 더 접었어요. 부채꼴이고 4겹이에요.","한쪽은 3겹, 다른 쪽은 1겹으로 벌려 원뿔을 만들어요. 깔때기에 넣고 물로 적셔 붙여요."];
  // 물속 둥근 알갱이가 가라앉는 속도(스토크스): v = 2/9 × (밀도 차) × g × 반지름² ÷ 점성
  const stokes=d=>(2/9)*(2650-1000)*9.8*Math.pow(d/2*1e-6,2)/1e-3;
  const DS=[1,2,5,10,20,50], TM=[["1분",60],["10분",600],["1시간",3600],["1일",86400]], DEEP=.1;
  const fall=S=>Math.min(DEEP,stokes(DS[S.ds])*TM[S.tm][1]);
  const mm=v=>String(+(v*1000).toPrecision(2));
  const RC=[.5,1,5], rcf=rp=>1.118e-5*8*rp*rp, tspin=(S)=>.05/stokes(RC[S.rc])/rcf(S.rp), SPIN=300;
  const CAP={.45:30,.2:12}, MP=[.45,.2], cap=S=>CAP[MP[S.mp]]*(S.pre?10:1);
  const W0=.812, TSS=180, WET=1.9, vol=S=>S.vo/1000, dryM=S=>TSS*vol(S)/1000, read=S=>W0+dryM(S)+(S.dw?WET:0), conc=S=>(read(S)-W0)*1000/vol(S);
  const LY=["자갈과 모래","활성탄","얇은 막"], LK=[["흙탕물",[100,15,12,1]],["염소 냄새",[100,95,8,6]],["세균",[100,85,60,.1]],["녹은 소금",[100,100,100,100]]];
  const rem=(k,n)=>LK[k][1][n];
  return {id:"filter",title:"거르고 가라앉히기",sub:"구멍으로 걸러 내고, 무게로 가라앉히고, 빨리 돌려서 나눠요.",legend:"알갱이와 구멍 크기는 대략의 값이에요.",key:"거르기 거름종이 원심분리 침전 막 여과 정수기",
    init:()=>({step:0,pz:1,fd:0,ds:3,tm:1,rp:2000,rc:1,mp:0,pre:0,vo:250,dw:0,ly:0}),
    acts:{fold:S=>{ S.fd=(S.fd+1)%4; }},
    goals:[["구멍보다 작은 것은 지나가요",0],["거름종이 접어 쓰기",1],["크기와 가라앉는 속도",2],["원심분리가 빠른 까닭",3],["막으로 거르기",4],["걸러진 것 무게 재기",5],["정수기의 층",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["구멍",PORE[S.pz][0],0],["걸린 것",stuck(S).length+"가지",1]]; if(s===1) return [["접은 횟수",Math.min(S.fd,2)+"번",0],["겹",["1","2","4","한쪽 3겹"][S.fd],1]];
      if(s===2) return [["알갱이",DS[S.ds]+" µm",0],["가라앉는 속도",`초속 ${mm(stokes(DS[S.ds]))} mm`,1]]; if(s===3) return [["빠르기",num(S.rp)+" rpm",0],["중력의 몇 배",num(rcf(S.rp))+"배",1]];
      if(s===4) return [["막힐 때까지",cap(S)+" mL",1],["막 구멍",MP[S.mp]+" µm",0]]; if(s===5) return [["저울",read(S).toFixed(4)+" g",0],["계산한 값",num(conc(S))+" mg/L",1]]; return [["지난 층",S.ly+" / 3",0],["흙탕물 남음",rem(0,S.ly)+"%",1]]; },
    steps:[
      {n:"구멍 크기",k:"직접 해보기",h:"구멍보다 작은 것은 지나가요",
       b:`<p>체로 쌀을 거르듯, <b>구멍보다 큰 것</b>은 걸리고 작은 것은 지나가요. 구멍 크기를 바꿔 어떤 알갱이가 걸리는지 봐요.</p>`,
       c:S=>{ const p=pass(S), k=stuck(S); return ctl(picks("거르개","pz",PORE.map(x=>x[0]),S.pz))+`<p>걸려요: <b>${k.length?k.map(x=>x[0]).join(", "):"없어요"}</b><br>지나가요: <b>${p.length?p.map(x=>x[0]).join(", "):"없어요"}</b></p>`; },
       r:`거름종이는 대략 10 µm보다 큰 것을 잡아요. 녹아 있는 소금은 아주 작아서 어떤 막에도 지나가기 쉬워요.`,
       scene:S=>{ const k=stuck(S).length/PAR.length, f=part("analysis1Funnel","fn",-90,0,{w:130,d:130,h:170,k:"fil",lv:.35,c:"mud",cake:k,cc:"mud",drip:"water"}), j=part("analysis1Jar","jr",140,40,{w:80,d:80,h:100,lv:.4,c:"water",pts:PT.slice(0,pass(S).length*8).map(p=>[p.u,p.v,p.b*.4]),dc:"mud",ds:2}); return {B:[f,j],L:[above(f,PORE[S.pz][0],{tone:"sun"}),under(j,"지나간 것",{tone:"mute"}),{id:"st",x:-90,y:0,z:50,dy:70,text:`걸린 것 ${stuck(S).length}가지`,tone:"mute"}],W:[{...link(f,j),flow:go2(1.8,"sun",2)}]}; }},
      {n:"종이 접기",k:"직접 해보기",h:"거름종이를 원뿔로 접어요",
       b:`<p>둥근 거름종이를 접어 깔때기에 넣어요. 종이가 깔때기 벽에 <b>딱 붙어야</b> 물이 종이를 통과해요. 단추를 눌러 접어 보세요.</p>`,
       c:S=>ctl(act("fold",S.fd<3?"접기":"처음부터"))+`<p>${FOLD[S.fd]}</p>`,
       r:`물을 부을 때는 유리 막대를 타고 천천히 따라요. 종이 가장자리는 깔때기 테두리보다 낮게 두어요.`,
       scene:S=>{ const a=part("analysis1Funnel","fold",-110,0,{w:130,d:130,h:140,k:"fold",fd:S.fd}), f=part("analysis1Funnel","fn",110,0,{w:130,d:130,h:170,k:"fil",paper:S.fd===3?1:0,lv:S.fd===3?.35:0,c:"water"}); return {B:[a,f],L:[under(a,["둥근 종이","반으로","4겹","원뿔로 벌리기"][S.fd],{tone:"sun"}),under(f,S.fd===3?"깔때기에 넣기":"깔때기",{tone:"mute"})]}; }},
      {n:"가라앉기",k:"직접 해보기",h:"큰 알갱이가 훨씬 빨리 내려가요",legend:SIM,
       b:`<p>흙탕물을 가만히 두면 알갱이가 내려앉아요. 이것이 <b>침전</b>이에요. 크기와 시간을 바꿔 보세요.</p>`,
       c:S=>{ const v=stokes(DS[S.ds]), f=fall(S); return ctl(picks("알갱이 크기","ds",DS.map(d=>d+" µm"),S.ds)+GAP+picks("기다린 시간","tm",TM.map(t=>t[0]),S.tm))+`<p>${DS[S.ds]} µm 알갱이가 10 cm 가라앉는 데 <b>${dur(DEEP/v)}</b>. ${TM[S.tm][0]} 뒤에는 ${f>=DEEP?"바닥에 닿았어요.":`${num1(f*100)} cm 내려갔어요.`}</p>`; },
       r:`속도는 지름의 제곱에 비례해요. 지름이 10배면 100배 빨라요.`,
       scene:S=>{ const f=fall(S)/DEEP, pts=PT.map(p=>{ const z=p.b-f; return [p.u,p.v,z>0?z:.02+.03*p.a]; }), j=part("analysis1Jar","tall",-30,0,{w:120,d:120,h:190,lv:.92,c:"clear",pts,dc:"mud",ds:2.4,sed:Math.min(.1,f*.1),sc:"mud"}); return {B:[j],L:[above(j,`${DS[S.ds]} µm · ${TM[S.tm][0]}`,{tone:"sun"}),{id:"cl",x:100,y:-100,z:120,dy:0,text:f>=1?"맑아졌어요":"뿌연 물",tone:f>=1?"ok":"mute"}]}; }},
      {n:"원심분리",k:"직접 해보기",h:"빙글빙글 돌려서 힘을 키워요",legend:SIM,
       b:`<p>너무 작은 알갱이는 기다려도 안 내려가요. 관을 빠르게 돌리면 <b>중력의 수백 배</b> 힘으로 밀려요. 이것이 원심분리예요.</p>`,
       c:S=>{ const t=tspin(S); return ctl(range("돌리는 빠르기","rp",S.rp,500,4000,100,num(S.rp)+" rpm","느리게","빠르게")+GAP+picks("알갱이 크기","rc",RC.map(x=>x+" µm"),S.rc))+`<p>중력의 <b>${num(rcf(S.rp))}배</b>예요. ${RC[S.rc]} µm 알갱이가 5 cm 가라앉는 시간은 가만두면 ${dur(t*rcf(S.rp))}, 돌리면 <b>${dur(t)}</b>.</p>`; },
       r:`반지름 8 cm로 계산했어요. 관은 마주 보는 것끼리 무게를 맞춰요.`,
       scene:S=>{ const fr=Math.min(1,SPIN/tspin(S)), hb=part("hub","cf",0,0,{w:160,d:160,h:40,icon:"loop"}), t=[-42,42].map((x,i)=>({...part("analysis1Jar","tb"+i,x,0,{w:40,d:40,h:100,lv:.8,c:"clear",pts:PT.slice(0,Math.round((1-fr)*40)).map(p=>[p.u,p.v,.1+p.b*.9]),dc:"mud",ds:2,sed:fr*.3,sc:"mud"}),z:40})); return {B:[hb,...t],L:[under(hb,"원심분리기",{tone:"mute"}),above(t[1],`5분 돌린 뒤 ${pc(fr)} 가라앉음`,{tone:fr>=1?"ok":"sun"})]}; }},
      {n:"막으로 거르기",k:"직접 해보기",h:"촘촘한 막은 금방 막혀요",legend:"막힐 때까지 거를 수 있는 양은 설명을 위해 정한 값이에요.",
       b:`<p>아주 작은 알갱이는 <b>막</b>으로 걸러요. 구멍이 촘촘할수록 잘 걸러지지만 빨리 막혀요. 뿌연 우물물 시료를 걸러 봐요.</p>`,
       c:S=>ctl(picks("막 구멍","mp",MP.map(x=>x+" µm"),S.mp)+GAP+picks("거름종이로 먼저 거르기","pre",["안 해요","해요"],S.pre))+`<p>이 막은 약 <b>${cap(S)} mL</b>를 거르면 막혀요. ${S.pre?"큰 알갱이를 미리 걸러서 막이 오래가요.":"큰 알갱이가 바로 막을 막아서 금방 막혀요."} ${MP[S.mp]===.2?"0.2 µm 막은 세균도 걸러요.":"0.45 µm 막은 세균도 걸러요."}</p>`,
       r:`크로마토그래피 장치에 넣을 시료는 보통 이런 막으로 먼저 걸러요. 알갱이가 관을 막지 않게 해요.`,
       scene:S=>{ const a=part("analysis1Jar","in",-190,0,{w:80,d:80,h:100,lv:.8,c:"mud",ci:.8}), m=part("chip","mem",-30,0,{text:MP[S.mp]+"",fs:20,m:S.pre?"sun":"steel"}), b=part("analysis1Jar","out",140,0,{w:80,d:80,h:100,lv:.55,c:"clear"}); return {B:[a,m,b],L:[above(a,"뿌연 우물물",{tone:"mute"}),above(m,"막 "+MP[S.mp]+" µm",{tone:"sun"}),under(b,"맑은 시료")],W:[{...link(a,m),flow:go2(1.5,"sun",2)},{...link(m,b),flow:go2(1.8,"green",1)}]}; }},
      {n:"무게 재기",k:"직접 해보기",h:"걸러진 것의 무게로 양을 알아요",legend:"우물물 속 알갱이 농도 180 mg/L는 설명을 위해 정한 값이에요.",
       b:`<p>물을 걸러 종이에 남은 알갱이를 말려서 무게를 재요. 걸러 낸 양 ÷ 물의 부피가 <b>알갱이 농도</b>예요.</p>`,
       c:S=>ctl(range("거른 물의 부피","vo",S.vo,100,500,50,S.vo+" mL","100 mL","500 mL")+GAP+picks("저울에 올릴 때","dw",["불에 말린 뒤","젖은 채 바로"],S.dw))+`<p>(${read(S).toFixed(4)} − ${W0.toFixed(4)}) g ÷ ${vol(S).toFixed(2)} L = <b>${num(conc(S))} mg/L</b>. ${S.dw?"젖은 종이의 물 무게까지 더해서 값이 너무 커졌어요.":"종이만 빼면 알갱이 무게가 정확해요."}</p>`,
       r:`거름종이는 미리 말려 무게를 재 둬요. 물 오염을 알아볼 때도 물에 뜬 알갱이를 이렇게 재요.`,
       scene:S=>{ const a=part("analysis1Jar","in",-220,0,{w:84,d:84,h:104,lv:S.vo/500*.85,c:"mud",ci:.6}), p=part("pad","pp",-40,0,{w:110,d:90,h:8}), s={...part("doc","paper",-40,0,{w:70,d:36,h:12,m:S.dw?"card":"white"}),z:8}, m=part("monitor","ba",160,0,{text:read(S).toFixed(4)+" g",fs:18}); return {B:[a,p,s,m],L:[above(a,S.vo+" mL",{tone:"mute"}),above(s,S.dw?"젖은 종이":"마른 종이",{tone:S.dw?"bad":"sun",dy:-34}),under(m,"저울",{tone:"mute"})],W:[{...link(a,p),flow:go2(1.8,"sun",2)}]}; }},
      {n:"정수기",k:"직접 해보기",h:"층마다 걸러 내는 것이 달라요",legend:"남은 비율은 설명을 위한 예예요. 실제 정수기는 제품마다 달라요.",
       b:`<p>정수기는 여러 층을 차례로 거쳐요.</p>`,
       c:S=>ctl(range("지난 층","ly",S.ly,0,3,1,S.ly?LY[S.ly-1]:"아직 안 지나요","0","3"))+table(["걸러 낼 것","남은 비율"],LK.map((k,i)=>[k[0],rem(i,S.ly)+"%"]))+`<p>${S.ly===3?"녹은 소금은 안 걸러져요.":"층을 늘려 보세요."}</p>`,
       r:`활성탄은 염소 냄새를, 막은 세균을 걸러요.`,
       scene:S=>{ const on=i=>S.ly>i, B=[{id:"ly0",x:-60,y:-60,z:170,w:120,d:120,h:46,tone:on(0)?"sun":"ghost"},{id:"ly1",x:-60,y:-60,z:130,w:120,d:120,h:36,tone:on(1)?"dark":"ghost"},{id:"ly2",x:-60,y:-60,z:116,w:120,d:120,h:8,tone:on(2)?"acc":"ghost"},part("analysis1Jar","out",0,0,{w:100,d:100,h:104,lv:.7,c:"mud",ci:Math.max(.05,rem(0,S.ly)/100*.85)})]; return {B,L:[{id:"p0",x:60,y:-60,z:215,dy:-4,text:"자갈과 모래",tone:on(0)?"sun":"mute"},{id:"p1",x:60,y:-60,z:150,dy:-4,text:"활성탄",tone:on(1)?"sun":"mute"},{id:"p2",x:60,y:-60,z:92,dy:-4,text:"얇은 막",tone:on(2)?"sun":"mute"},under(B[3],"나온 물",{tone:"mute"})],V:[[0,0,250]]}; }}
    ]};
})();

const EXTRACT=(()=>{
  const pc=v=>Math.round(v*100)+"%", r0=rng(63), PT=seq(40,()=>{ const a=r0()*6.283, rr=Math.sqrt(r0()); return {u:Math.cos(a)*rr,v:Math.sin(a)*rr,t:r0()}; });
  // 물과 짝지은 액체: [이름, 섞이나, 밀도 g/mL, 설명]
  const PAIR=[["식용유",0,.92,"기름은 물과 섞이지 않아요. 가벼워서 물 <b>위에 뜨는 층</b>이 돼요."],["에탄올",1,.79,"에탄올은 물과 어디서나 섞여요. 흔들면 <b>한 층</b>이 돼서 나눌 수 없어요."],["식초",1,1.01,"식초는 물과 섞여요. 흔들면 <b>한 층</b>이 돼요."]];
  // 분배 계수 K = (기름에 녹은 농도) ÷ (물에 녹은 농도), 물과 기름의 부피가 같을 때
  const KS=[.1,1,10,100], who=["파란 식용 색소","","당근 색소","물에 거의 안 녹는 기름 성분"];
  const left=(K,n,vo=60,vw=100)=>Math.pow(1/(1+K*(vo/n)/vw),n), KP=[2,4,10];
  // 우려내기: 뜨거운 물과 시간, 가루의 굵기
  const k0=S=>.25*Math.exp(.035*(S.tt-60))*(S.gr?2.5:1), cap=S=>.6+.4*(S.tt-60)/40, got=S=>cap(S)*(1-Math.exp(-k0(S)*S.mn));
  const SV=[["식용유",.92,0],["물보다 무거운 용매",1.3,1],["에탄올",.79,2]], GUESS=["위층","아래층","층이 없어요"];
  const lay=S=>S.sv===0?0:S.sv===1?1:2;
  const FS=["당근즙과 식용유를 넣어요. 색소는 아직 물층에 있어요.","마개를 닫고 흔들어요. 두 액체가 잘게 섞여 맞닿는 면이 넓어져요.","가만히 두면 층이 갈라져요. 색소는 기름층으로 옮겨 갔어요.","아래 꼭지를 열어 물층을 따라 버려요. 기름층만 남아요.","남은 기름층은 위 입구로 따라 내서 모아요. 꼭지로 빼면 물이 묻어요."];
  const FILL=[[["carrot",.5],["oil",.3]],[["oil",.8]],[["clear",.5],["carrot",.3]],[["carrot",.3]],[]];
  const PF=.4444, portion=i=>Math.pow(1-PF,i)*PF;
  return {id:"extract",title:"다른 액체로 뽑아 내기",sub:"물에 녹은 것을 기름이나 다른 액체로 옮겨서 나눠요.",legend:EX,key:"추출 분배 계수 분리 깔때기 층 밀도",
    init:()=>({step:0,pr:0,sh:0,ki:2,kp:1,ns:1,tt:80,mn:3,gr:0,sv:0,gy:-1,fs:0,ne:3}),
    changed:(S,k)=>{ if(k==="sv") S.gy=-1; },
    acts:{pour:S=>{ S.fs=(S.fs+1)%5; }},
    goals:[["물과 기름의 두 층",0],["녹는 정도 차이로 옮겨 가요",1],["나눠서 뽑으면 더 많이",2],["차와 커피 우리기",3],["어느 층에 있나",4],["분리 깔때기 쓰기",5],["다 뽑았는지 보기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["섞이나요",PAIR[S.pr][1]?"섞여요":"안 섞여요",0],["층",PAIR[S.pr][1]&&S.sh?"한 층":"두 층",1]];
      if(s===1){ const f=KS[S.ki]/(1+KS[S.ki]); return [["기름층으로 옮겨 감",pc(f),1],["물층에 남음",pc(1-f),0]]; } if(s===2) return [["물에 남음",pc(left(KP[S.kp],S.ns)),1],["뽑은 횟수",S.ns+"번",0]];
      if(s===3) return [["우러난 정도",pc(got(S)),1],["물 온도",S.tt+"℃",0]]; if(s===4) return [["고른 용매",SV[S.sv][0],0],["밀도",SV[S.sv][1]+" g/mL",1]]; if(s===5) return [["단계",S.fs+1+" / 5",0]];
      const m=seq(S.ne,portion).reduce((a,b)=>a+b,0); return [["지금까지 뽑음",pc(m),1],["남음",pc(1-m),0]]; },
    steps:[
      {n:"두 층",k:"직접 해보기",h:"어떤 액체는 서로 안 섞여요",
       b:`<p>물에 다른 액체를 부어요. 섞이는 것도 있고 <b>층이 갈라지는</b> 것도 있어요. 섞이지 않을 때는 더 가벼운 액체가 위에 떠요.</p>`,
       c:S=>{ const p=PAIR[S.pr]; return ctl(picks("물에 부을 액체","pr",PAIR.map(x=>x[0]),S.pr)+GAP+picks("흔들기","sh",["가만히 둠","흔들고 둠"],S.sh))+`<p>${p[3]} 물 1.00, ${p[0]} ${p[2]} g/mL${p[1]&&S.sh?"예요. 하나로 섞였어요.":"예요."}</p>`; },
       r:`밀도는 같은 부피의 무게예요. 층이 갈라질 때는 밀도가 작은 쪽이 위에 있어요.`,
       scene:S=>{ const p=PAIR[S.pr], one=p[1]&&S.sh, jar=part("analysis1Jar","jr",0,0,{w:120,d:120,h:150,lv:.8,c:"water",...(one?{ci:.7}:{c2:p[1]?"clear":"oil",f2:.4,c2i:.9})}); return {B:[jar],L:[above(jar,one?"한 층":"두 층",{tone:"sun"}),under(jar,"물 + "+p[0],{tone:"mute"})].concat(one?[]:[{id:"up",x:75,y:-75,z:105,dy:0,text:p[0]+(p[1]?"":" (위)"),tone:"mute"},{id:"dn",x:75,y:-75,z:35,dy:0,text:"물 (아래)",tone:"mute"}])}; }},
      {n:"옮겨 가요",k:"직접 해보기",h:"더 잘 녹는 쪽으로 옮겨 가요",
       b:`<p>물에 녹은 색소에 기름을 섞어 흔들면, 색소는 <b>더 잘 녹는 쪽</b>으로 옮겨 가요. 기름에 녹는 정도를 물에 녹는 정도로 나눈 값을 K라고 해요.</p>`,
       c:S=>{ const K=KS[S.ki], f=K/(1+K); return ctl(picks("색소의 K","ki",KS.map(String),S.ki))+`<p>K = ${K}이면 같은 양의 물과 기름 사이에서 색소의 <b>${pc(f)}</b>가 기름층으로 가요. ${K>1?"기름에 더 잘 녹는 색소예요.":K<1?"물에 더 잘 녹는 색소예요.":"두 쪽에 똑같이 나뉘어요."}</p>`; },
       r:`K는 온도와 액체에 따라 달라요. 왜 어떤 것은 물에, 어떤 것은 기름에 잘 녹는지는 lifechem 앱의 용해에서 이어져요.`,
       scene:S=>{ const K=KS[S.ki], f=K/(1+K), n=Math.round(40*f), pts=PT.map((p,i)=>i<n?[p.u,p.v,.54+p.t*.42]:[p.u,p.v,.04+p.t*.42]), jar=part("analysis1Jar","jr",0,0,{w:130,d:130,h:160,lv:.8,c:"water",c2:"oil",f2:.5,c2i:.5,pts,dc:K>=10?"carrot":"blue",ds:2.6}); return {B:[jar],L:[above(jar,`기름층 ${n}개 · 물층 ${40-n}개`,{tone:"sun"}),under(jar,K>=10?"당근 색소":K<=.1?"파란 식용 색소":"가상의 색소",{tone:"mute"})]}; }},
      {n:"나눠서 뽑기",k:"직접 해보기",h:"같은 양이라도 나누면 더 뽑혀요",
       b:`<p>물 100 mL에 녹은 색소를 기름 <b>60 mL</b>로 뽑아요. 한 번에 다 쓸까요, 나눠서 쓸까요? 물에 남는 양을 계산해요.</p>`,
       c:S=>{ const K=KP[S.kp], a=left(K,1), b=left(K,S.ns); return ctl(picks("색소의 K","kp",KP.map(String),S.kp)+GAP+range("나누는 횟수","ns",S.ns,1,5,1,S.ns+"번","1번","5번"))+`<p>한 번에 쓰면 물에 <b>${pc(a)}</b>가 남아요. ${S.ns}번으로 나누면 한 번에 ${60/S.ns} mL씩 써서 <b>${pc(b)}</b>가 남아요. ${S.ns>1?`${num1((a-b)*100)}%p 더 뽑혀요.`:"횟수를 늘려 보세요."}</p>`; },
       r:`횟수를 늘릴수록 얻는 이득은 점점 줄어요. 그래서 보통 세 번쯤 뽑아요.`,
       scene:S=>{ const K=KP[S.kp], v=seq(5,i=>left(K,i+1)), B=chart(v,{sp:110,w:70,d:60,unit:300,id:"n",lag:50,tone:i=>i+1===S.ns?"sun":"acc"}); return {B,L:[...B.map((b,i)=>under(b,`${i+1}번`,{tone:i+1===S.ns?"sun":"mute"})),above(B[S.ns-1],`물에 ${pc(v[S.ns-1])} 남음`,{tone:"sun",dy:v[S.ns-1]<.15?-76:-34})],V:[[0,0,230]]}; }},
      {n:"우려내기",k:"직접 해보기",h:"차와 커피도 뽑아 내기예요",legend:"숫자는 설명을 위해 정한 값이에요.",
       b:`<p>차와 커피는 뜨거운 물로 성분을 <b>뽑아 낸</b> 거예요.</p>`,
       c:S=>ctl(range("물 온도","tt",S.tt,60,100,5,S.tt+"℃","60℃","100℃")+range("우리는 시간","mn",S.mn,0,10,1,S.mn+"분","0","10분")+GAP+picks("가루 굵기","gr",["굵게","곱게"],S.gr))+`<p>우러난 양은 <b>${pc(got(S))}</b>예요. ${S.gr?"가루가 고우면 빨리 우러나요.":"굵으면 우러나는 데 오래 걸려요."}</p>`,
       r:`처음엔 많이, 나중엔 조금씩 나와요.`,
       scene:S=>{ const j=part("analysis1Jar","cup",-80,0,{w:110,d:110,h:130,lv:.8,c:"tea",ci:Math.max(.04,got(S))}), c=part("clock","ck",130,0,{t:Math.max(.02,S.mn/10),w:90,d:90,h:110}); return {B:[j,c],L:[above(j,`진하기 ${pc(got(S))}`,{tone:"sun"}),under(c,S.mn+"분",{tone:"mute"})]}; }},
      {n:"어느 층?",k:"직접 해보기",h:"색소는 어느 층에 있을까요?",
       b:`<p>당근즙에서 색소를 뽑으려고 용매를 골라 흔들었어요. 색소는 용매 쪽으로 옮겨 가요. <b>흔든 뒤 색소는 어느 층</b>에 있을까요?</p>`,
       c:S=>{ const ans=lay(S), ok=S.gy===ans; return ctl(picks("용매","sv",SV.map(x=>x[0]),S.sv)+GAP+picks("색소는 어디에?","gy",GUESS,S.gy))+`<p>${S.gy<0?`${SV[S.sv][0]}의 밀도는 ${SV[S.sv][1]} g/mL, 물은 1.00 g/mL예요.`:ok?`맞아요! ${ans===2?"에탄올은 물과 섞여서 층이 안 생겨요. 뽑을 수 없어요.":ans===0?"용매가 물보다 가벼워서 위층이에요.":"용매가 물보다 무거워서 아래층이에요."}`:`아니에요. ${ans===2?"에탄올은 물과 섞여서 층이 안 생겨요.":ans===0?"용매가 물보다 가벼워서 위에 떠요.":"용매가 물보다 무거워서 아래에 가라앉아요."}`}</p>`; },
       r:`뽑을 때는 물과 안 섞이고, 색소는 잘 녹이고, 나중에 날려 보내기 쉬운 용매를 골라요.`,
       scene:S=>{ const d=S.gy>=0, a=lay(S), heavy=a===1, mix=a===2, col="carrot", jar=part("analysis1Jar","jr",0,0,{w:130,d:130,h:160,lv:.82,...(mix?{c:"water",ci:d?.75:.5}:heavy?{c:d?"carrot":"heavy",c2:d?"clear":"carrot",f2:.5}:{c:d?"clear":"carrot",c2:d?"carrot":"oil",f2:.4})}); return {B:[jar],L:[above(jar,d?"흔든 뒤":"흔들기 전",{tone:"sun"}),under(jar,SV[S.sv][0]+" + 당근즙",{tone:"mute"})]}; }},
      {n:"분리 깔때기",k:"직접 해보기",h:"층을 나눠 따라 내요",
       b:`<p>층을 나누는 실험 도구가 <b>분리 깔때기</b>예요. 아래 꼭지로 아래층을 빼요. 단추를 눌러 한 단계씩 해 봐요.</p>`,
       c:S=>ctl(act("pour",S.fs<4?"다음 단계":"처음부터"))+`<p>${S.fs+1}단계. ${FS[S.fs]}</p>`,
       r:`흔들 때 꼭지를 가끔 열어 안의 김을 빼 줘요. 다 끝난 뒤에는 어느 층을 버릴지 헷갈리지 않게 둘 다 모아 두어요.`,
       scene:S=>{ const f=part("analysis1Funnel","sf",-100,0,{w:140,d:140,h:210,k:"sep",fill:FILL[S.fs]}), B=[f]; if(S.fs>=3) B.push(part("analysis1Jar","w",110,-90,{w:66,d:66,h:84,lv:S.fs===3?.4:.6,c:"clear"})); if(S.fs>=4) B.push(part("analysis1Jar","e",110,90,{w:66,d:66,h:84,lv:.45,c:"carrot"})); return {B,L:[above(f,["넣기","흔들기","가만히 두기","아래층 빼기","위로 따라 내기"][S.fs],{tone:"sun"}),...(S.fs>=3?[under(B[1],"버릴 물층",{tone:"mute"})]:[]),...(S.fs>=4?[under(B[2],"뽑은 색소",{tone:"ok"})]:[])]}; }},
      {n:"다 뽑았나",k:"직접 해보기",h:"뽑아도 색이 안 나오면 끝이에요",legend:"K는 4, 물 100 mL에 한 번에 기름 20 mL씩 쓴다고 보고 계산했어요.",
       b:`<p>기름을 갈아 가며 여러 번 뽑아 봐요. 뽑을 때마다 색소가 점점 적게 나와요. 뽑은 기름의 색이 <b>거의 안 진해지면</b> 그만 뽑아요.</p>`,
       c:S=>{ const m=seq(S.ne,portion), last=m.at(-1); return ctl(range("뽑은 횟수","ne",S.ne,1,6,1,S.ne+"번","1번","6번"))+`<p>${S.ne}번째에 뽑힌 양은 처음의 <b>${pc(last)}</b>예요. ${last<.05?"5% 아래라서 이제 그만 뽑아도 돼요.":"아직 꽤 나와요. 더 뽑아요."}</p>`; },
       r:`기준(여기서는 5%)은 얼마나 정확해야 하는지에 따라 정해요. 증류로 용매를 날려 색소만 남기는 방법은 chemplant 앱의 증류와 이어져요.`,
       scene:S=>{ const v=seq(6,portion), B=chart(v,{sp:96,w:62,d:56,unit:300,id:"p",lag:40,tone:i=>i>=S.ne?"off":v[i]<.05?"bad":"sun"}); return {B,L:[...B.map((b,i)=>under(b,`${i+1}번째`,{tone:i<S.ne?"sun":"mute"})),above(B[S.ne-1],pc(v[S.ne-1]),{tone:"sun"})],V:[[0,0,230]]}; }}
    ]};
})();

const CHROMCOL=(()=>{
  const pc=v=>Math.round(v*100)+"%", H=240, PH=H*.66, NAME=["A","B","C"], KA=[.5,2,5], COL=["carrot","blue","red"], EN=[.2,1,3], EL=["센 액체","중간 액체","약한 액체"], T0=2;
  const tail=(x,k)=>Math.min(.97,x/(1+k));
  // 관 길이: 한 칸(이론 단수)이 1 cm에 30개라고 보고, 가까운 두 물질(K 2.0과 2.6)의 분리도를 계산해요
  const NP=30, rs=L=>Math.sqrt(NP*L)/4*(.3/1.3)*(2.6/3.6), band=(x,N)=>Math.sqrt(Math.max(.02,x)/N);
  const SAM=["레몬 향 성분","식용 색소","주스 속 설탕"], MT=["기체 방법","액체 방법"];
  const RATE=[[[0,"휘발해서 기체가 되고 열에도 견뎌요."],[1,"가능하지만 향 성분은 기체가 더 흔해요."]],[[2,"기체가 되기 전에 타요. 기체로는 못 해요."],[0,"액체에 녹은 채로 흘려서 잘 맞아요."]],[[2,"열을 받으면 타요. 기체로는 못 해요."],[0,"액체에 녹은 채로 나눠서 잘 맞아요."]]];
  const erf=x=>{ const s=Math.sign(x), t=1/(1+.3275911*Math.abs(x)); return s*(1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x)); }, cdf=x=>.5*(1+erf(x/Math.SQRT2));
  const PA=[9,.7], PB=[11,.7], mass=(p,a,b)=>cdf((b-p[0])/p[1])-cdf((a-p[0])/p[1]);
  const win=S=>[Math.min(S.c0,S.c1),Math.max(S.c0,S.c1)], pure=S=>{ const [a,b]=win(S), x=mass(PA,a,b), y=mass(PB,a,b); return x+y>0?x/(x+y):0; };
  const tr=(k,e)=>T0*(1+k*e);
  return {id:"column",title:"관 속에서 달리기 경주",sub:"가루를 채운 관에 섞인 것을 흘려 보내면, 붙는 정도가 다른 분자들이 줄을 서요.",legend:SIM,key:"관 크로마토그래피 고정상 이동상 분리도 기체 액체",
    init:()=>({step:0,kk:2,tm:60,rt:0,ev:1,ln:20,sm:0,mt:0,c0:6,c1:10}),enter:S=>{ S.rt=0; },
    acts:{run:S=>{ if(S.rt>=7) S.rt=0; S.rt=Math.min(7,+(S.rt+.2).toFixed(1)); if(S.rt>=7) return false; },rs:S=>{ S.rt=0; }},
    goals:[["관의 두 가지 역할",0],["붙는 정도와 속도",1],["앞서고 뒤처지는 분자",2],["액체의 세기",3],["관 길이와 분리",4],["기체와 액체 방법",5],["깨끗한 것만 모으기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["관","가루 채움",0],["흘리는 것","액체",1]]; if(s===1){ const k=S.kk; return [["붙는 정도",k,0],["속도",pc(1/(1+k))+" (용매 100%)",1]]; }
      if(s===2) return [["흐른 시간",num1(S.rt)+" (용매 1)",0],["나온 것",[1.5,3,6].filter(t=>S.rt>=t).length+" / 3",1]]; if(s===3) return [["액체",EL[S.ev],0],["C가 나오는 시간",tr(KA[2],EN[S.ev])+"분",1]];
      if(s===4) return [["관 길이",S.ln+" cm",0],["분리도",num1(rs(S.ln)),1]]; if(s===5) return [["방법",MT[S.mt],0],["평가",["좋아요","주의","안 돼요"][RATE[S.sm][S.mt][0]],1]]; const [a,b]=win(S); return [["모으는 때",`${num1(a)}~${num1(b)}분`,0],["A의 순도",pc(pure(S)),1]]; },
    steps:[
      {n:"채운 관",k:"개념",h:"가루 사이로 액체가 흘러요",
       b:`<p>유리관에 고운 가루를 채우고 위에서 액체를 흘려요. 움직이지 않는 가루가 <b>고정상</b>, 흘러가는 액체가 <b>이동상</b>이에요.</p><p>시료를 위에 얹고 액체를 계속 흘리면 성분이 나뉘며 내려가요.</p>`,
       scene:()=>{ const t=part("analysis1Tube","tb",0,0,{w:70,d:70,h:H,lq:.9,bands:[[0,"tea",10]]}); return {B:[t],L:[above(t,"흘려 주는 액체 (이동상)",{tone:"sun"}),{id:"p1",x:80,y:-80,z:90,dy:0,text:"가루 (고정상)",tone:"mute"},{id:"p2",x:80,y:-80,z:170,dy:0,text:"섞인 시료",tone:"mute"},under(t,"나오는 액체",{tone:"mute"})],W:[{p:[[-55,-55,200],[-55,-55,40]],tone:"sun",arrow:1,over:1,flow:go2(2,"sun",3)}]}; }},
      {n:"붙는 정도",k:"직접 해보기",h:"잘 붙는 분자는 느려요",
       b:`<p>분자는 가루에 붙었다 떨어지기를 되풀이하며 내려가요. 붙는 정도를 <b>k</b>라고 하면, 속도는 액체의 <b>1 ÷ (1 + k)</b>배예요.</p>`,
       c:S=>{ const k=S.kk, x=tail(S.tm/100*9,k); return ctl(range("붙는 정도 k","kk",S.kk,0,8,1,String(k),"안 붙음","잘 붙음")+range("흐른 시간","tm",S.tm,0,100,5,num1(S.tm/100*9),"처음","끝"))+`<p>속도는 액체의 <b>${pc(1/(1+k))}</b>예요. 관을 다 지나려면 액체보다 <b>${1+k}배</b> 시간이 걸려요. 지금은 관의 ${pc(x)}까지 왔어요.</p>`; },
       r:`k는 분자와 가루가 서로 끌리는 정도예요. 같은 분자도 액체를 바꾸면 k가 바뀌어요.`,
       scene:S=>{ const k=S.kk, x=tail(S.tm/100*9,k), t=part("analysis1Tube","tb",-60,0,{w:70,d:70,h:H,lq:.9,bands:[[x,"carrot",8]],drip:S.tm/100*9>=1+k?"carrot":undefined}), b=part("bar","sp",120,0,{w:60,d:50,h:Math.max(4,150/(1+k)),m:"sun",grow:1}); return {B:[t,b],L:[above(t,`k = ${k}`,{tone:"sun"}),above(b,`속도 ${pc(1/(1+k))}`,{tone:"sun"}),under(b,"액체를 1로 봤을 때",{tone:"mute"})],V:[[120,0,190]]}; }},
      {n:"경주",k:"직접 해보기",h:"앞서는 분자, 뒤처지는 분자",legend:SIM,auto:["run",140],
       b:`<p>세 분자 A, B, C의 k는 <b>0.5, 2, 5</b>예요. 같은 줄에서 출발해 달려요. 이어 보기를 누르면 경주가 다시 시작돼요.</p>`,
       c:S=>ctl(playBtn("run",S.rt>=7?"다시 경주":"이어 보기",140)+act("rs","처음으로",1))+`<p>${S.rt<.4?"출발선에서는 한 덩어리예요.":S.rt<7?`흐른 시간 ${num1(S.rt)}. A는 앞서고 C는 뒤처져서 <b>띠가 갈라져요</b>.`:"모두 나왔어요. 나오는 순서는 붙는 정도가 작은 것부터 A, B, C예요."} 띠는 내려갈수록 조금씩 넓어져요.</p>`,
       r:`처음에는 한 덩어리였던 시료가 관을 지나며 성분마다 다른 시간에 나와요. 이 시간이 다음 레슨에서 볼 머무는 시간이에요.`,
       scene:S=>{ const bd=[2,1,0].map(i=>{ const x=Math.min(.97,S.rt/(1+KA[i])), th=Math.max(5,4*band(x,150)*PH); return [x,COL[i],th]; }), t=part("analysis1Tube","tb",0,0,{w:70,d:70,h:H,lq:.9,bands:bd,drip:S.rt>=1.5?COL[0]:undefined}); return {B:[t],L:[above(t,"흐른 시간 "+num1(S.rt),{tone:"sun"}),{id:"na",x:80,y:-80,z:150,dy:0,text:"A (k 0.5)",tone:"mute"},{id:"nb",x:80,y:-80,z:110,dy:0,text:"B (k 2)",tone:"mute"},{id:"nc",x:80,y:-80,z:70,dy:0,text:"C (k 5)",tone:"mute"}]}; }},
      {n:"액체 바꾸기",k:"직접 해보기",h:"흘리는 액체가 세면 모두 빨리 나와요",legend:"붙는 정도를 액체에 따라 곱한 값이에요. 숫자는 설명을 위한 예예요.",
       b:`<p>분자를 잘 떼어 내는 액체가 <b>센 액체</b>예요. 액체를 바꾸면 나오는 시간이 바뀌어요.</p>`,
       c:S=>{ const t=KA.map(k=>tr(k,EN[S.ev])), g=t[1]-t[0]; return ctl(picks("흘리는 액체","ev",EL,S.ev))+table(["분자","나오는 시간"],NAME.map((n,i)=>[n,t[i]+"분"]))+`<p>${S.ev===0?`모두 빨리 나와요. A와 B가 ${num1(g)}분 차이뿐이라 붙어 있어요.`:S.ev===2?`A와 B는 ${num1(g)}분 벌어졌지만 C가 ${t[2]}분이나 걸려요.`:`A와 B가 ${num1(g)}분 벌어지고 C도 ${t[2]}분이면 알맞아요.`}</p>`; },
       r:`너무 세면 띠가 붙고, 너무 약하면 오래 걸려요.`,
       scene:S=>{ const t=KA.map(k=>tr(k,EN[S.ev])), tb=part("analysis1Tube","tb",-190,0,{w:70,d:70,h:H,lq:.9,bands:KA.map((k,i)=>[Math.min(.97,6/tr(k,EN[S.ev])),COL[i],8]).reverse()}), B=chart(t,{x:-20,sp:90,w:60,d:50,unit:150/32,id:"tr",tone:i=>["acc","sun","bad"][i]}); return {B:[tb,...B],L:[above(tb,"6분 뒤",{tone:"sun"}),...B.map((b,i)=>above(b,`${t[i]}분`,{tone:"mute"})),...B.map((b,i)=>under(b,NAME[i],{tone:"mute"}))],V:[[50,0,190]]}; }},
      {n:"관 길이",k:"직접 해보기",h:"관이 길수록 깨끗이 나뉘어요",legend:"1 cm에 이론 단수 30개로 두고 가까운 두 물질(k 2.0과 2.6)로 계산했어요.",
       b:`<p>k가 비슷한 두 분자는 붙어 내려가요. 관이 길면 띠가 더 많이 벌어져요. 두 띠가 얼마나 갈라졌는지를 나타낸 수가 <b>분리도</b>예요.</p>`,
       c:S=>{ const r=rs(S.ln); return ctl(range("관 길이","ln",S.ln,5,60,5,S.ln+" cm","5 cm","60 cm"))+`<p>분리도는 <b>${num1(r)}</b>이에요. ${r>=1.5?"1.5가 넘어서 두 띠가 완전히 갈라졌어요.":r>=1?"거의 갈라졌지만 아랫자락이 겹쳐요.":"1보다 작아서 두 띠가 많이 겹쳐요."} 길이를 4배로 하면 분리도는 2배가 돼요.</p>`; },
       r:`관을 길게 하면 시간도 늘고 액체도 많이 들어요. 가루를 더 고운 것으로 바꾸는 방법도 있어요.`,
       scene:S=>{ const h=70+S.ln*3, N=NP*S.ln, ph=h*.66, bd=[[1,"carrot"],[.833,"blue"]].map(([x,c])=>[x-.02,c,Math.max(4,4*band(x,N)*ph)]), t=part("analysis1Tube","tb",0,0,{w:70,d:70,h,lq:.9,bands:bd}); return {B:[t],L:[above(t,`관 ${S.ln} cm`,{tone:"sun"}),under(t,`분리도 ${num1(rs(S.ln))}`,{tone:rs(S.ln)>=1.5?"ok":"bad"})],V:[[0,0,250]]}; }},
      {n:"기체와 액체",k:"직접 해보기",h:"시료에 맞는 방법을 골라요",
       b:`<p>이동상이 기체인 방법은 가열해서 <b>기체가 되는</b> 것만 나눠요. 시료와 방법을 골라 보세요.</p>`,
       c:S=>{ const r=RATE[S.sm][S.mt]; return ctl(picks("시료","sm",SAM,S.sm)+GAP+picks("방법","mt",MT,S.mt))+`<p><b>${["좋아요","주의","안 돼요"][r[0]]}.</b> ${r[1]}</p>`; },
       r:`기체 방법은 오븐에서 관을 데우고, 액체 방법은 펌프로 액체를 눌러 보내요.`,
       scene:S=>{ const g=part("analysis1Tube","gc",-150,0,{w:130,d:110,h:130,coil:1,st:S.mt?"off":"ok"}), l=part("analysis1Tube","lc",150,0,{w:60,d:60,h:200,lq:.85,bands:[[.5,COL[S.sm],10]]}), r=RATE[S.sm][S.mt][0]; return {B:[g,l],L:[under(g,"기체로 하는 방법",{tone:S.mt?"mute":"sun"}),under(l,"액체로 하는 방법",{tone:S.mt?"sun":"mute"}),above(S.mt?l:g,["좋아요","주의","안 돼요"][r],{tone:["ok","sun","bad"][r]})]}; }},
      {n:"모아 담기",k:"직접 해보기",h:"깨끗한 부분만 따로 받아요",legend:SIM,
       b:`<p>A와 B 두 띠가 조금 겹쳐 나와요. 나오는 액체를 시간별로 받아 담을 수 있어요. <b>순수한 A</b>만 얻으려면 언제부터 언제까지 받아야 할까요?</p>`,
       c:S=>{ const [a,b]=win(S), x=mass(PA,a,b); return ctl(range("받기 시작","c0",S.c0,6,17,.5,num1(S.c0)+"분","6분","17분")+range("받기 끝","c1",S.c1,6,17,.5,num1(S.c1)+"분","6분","17분"))+`<p>${num1(a)}~${num1(b)}분에 받으면 A의 순도는 <b>${pc(pure(S))}</b>, 나온 A 중 <b>${pc(x)}</b>를 얻어요. ${pure(S)>.95?"깨끗하지만 겹치는 곳은 버려서 양이 줄어요.":"B가 많이 섞였어요. 끝을 앞으로 당겨 보세요."}</p>`; },
       r:`순수하게 얻을수록 양은 줄어요. 얼마나 순수해야 하는지에 따라 자르는 곳을 정해요.`,
       scene:S=>{ const [a,b]=win(S), B=seq(22,i=>{ const t0=6+i*.5, t1=t0+.5, on=t1>a&&t0<b, hA=Math.max(2,mass(PA,t0,t1)*320), hB=Math.max(2,mass(PB,t0,t1)*320), x=-273+i*26; return [part("bar","a"+i,x,0,{w:22,d:40,h:hA,m:on?"acc":"off"}),{...part("bar","b"+i,x,0,{w:22,d:40,h:hB,m:on?"sun":"off"}),z:hA}]; }).flat(); return {B,L:[{id:"ta",x:-273,y:0,z:0,dy:34,text:"6분",tone:"mute"},{id:"tb",x:273,y:0,z:0,dy:34,text:"17분",tone:"mute"},{id:"ca",x:0,y:0,z:140,dy:-8,text:`A의 순도 ${pc(pure(S))}`,tone:pure(S)>.95?"ok":"sun"}],V:[[0,0,170]]}; }}
    ]};
})();

const RETENT=(()=>{
  const pc=v=>Math.round(v*100)+"%", f1=v=>(Math.round(v*10)/10).toFixed(1);
  // 봉우리 목록 [시간, 폭(σ), 높이]를 모니터에 그릴 선으로 바꿔요
  const chrom=(pk,t0,t1,n=44)=>seq(n,i=>{ const t=t0+(t1-t0)*i/(n-1); return Math.max(0,Math.min(1,pk.reduce((a,[m,s,h])=>a+h*Math.exp(-((t-m)**2)/(2*s*s)),0))); });
  const MON=(id,x,data,o={})=>part("monitor",id,x,0,{w:300,d:60,h:180,data,...o});
  // 색소 세 가지가 나오는 시간(분). 설명을 위한 예예요.
  const DYE=[["노랑",3.2],["파랑",5.1],["빨강",7.4]], PICK=["노랑 3.2","파랑 5.1","빨강 7.4","보라 9"], REFT=[3.2,5.1,7.4,9];
  const UN=[[3.3,7.3],[5.0,9.1],[3.2,5.2]], nearest=t=>REFT.findIndex(r=>Math.abs(r-t)<=.2);
  const AREA0=21.28, STD=20, area=S=>1.064*S.ph*S.pw, conc=S=>STD*area(S)/AREA0;
  const SIG=.2, rs=d=>d/(4*SIG), sum2=(d,t)=>Math.exp(-(t**2)/(2*SIG*SIG))+Math.exp(-((t-d)**2)/(2*SIG*SIG));
  const VR=[3.2,5.1,7.4], SV=.25;
  const TEA=[["갈산",2.4,.15,30],["카테킨",4.1,.2,60],["카페인",5.5,.2,20],["기타",7.8,.3,25]], CAF=[5.6,1.2], pkh=a=>a[3]/(a[2]*Math.sqrt(2*Math.PI))/100;
  const teaPk=TEA.map(a=>[a[1],a[2],pkh(a)]);
  return {id:"retention",title:"머무는 시간 읽기",sub:"관에서 나오는 시간과 봉우리의 넓이로 무엇이 얼마나 들었는지 알아내요.",legend:EX,key:"크로마토그램 머무는 시간 봉우리 넓이 분리도 검출기",
    init:()=>({step:0,tm:6,mx:1,un:0,g1:-1,g2:-1,ph:100,pw:.2,dt:.6,fl:1,pk:-1,dl:1}),enter:S=>{ S.pk=-1; },
    changed:(S,k)=>{ if(k==="un") S.g1=S.g2=-1; },
    acts:{...Object.fromEntries(seq(3,i=>["dy"+i,S=>{ S.mx^=1<<i; }])),nu:S=>{ S.un=(S.un+1)%3; S.g1=S.g2=-1; }},
    goals:[["검출기가 보는 것",0],["봉우리 하나는 물질 하나",1],["시간으로 이름 알기",2],["넓이로 양 알기",3],["겹치는 봉우리",4],["흐르는 속도의 영향",5],["크로마토그램 읽기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["흐른 시간",f1(S.tm)+"분",0],["봉우리",DYE.filter(d=>d[1]<=S.tm+.5).length+"개",1]]; if(s===1){ let n=0; for(let i=0;i<3;i++) if(S.mx>>i&1) n++; return [["넣은 색소",n+"가지",0],["봉우리",n+"개",1]]; }
      if(s===2){ const u=UN[S.un]; return [["봉우리 시간",`${u[0]}분, ${u[1]}분`,0],["맞힌 수",[S.g1,S.g2].filter((g,i)=>g>=0&&g===nearest(u[i])).length+" / 2",1]]; } if(s===3) return [["봉우리 넓이",f1(area(S)),0],["농도",f1(conc(S))+" mg/L",1]];
      if(s===4) return [["두 봉우리 간격",f1(S.dt)+"분",0],["분리도",f1(rs(S.dt)),1]]; if(s===5) return [["흐르는 속도",f1(S.fl)+" mL/분",0],["빨강이 나옴",f1(VR[2]/S.fl)+"분",1]];
      return [["고른 봉우리",S.pk<0?"–":TEA[S.pk][0],0],["차 속 카페인",S.pk===2?num(TEA[2][3]/CAF[1]*S.dl)+" mg/L":"–",1]]; },
    steps:[
      {n:"검출기",k:"직접 해보기",h:"관 끝에서 지나가는 것을 봐요",
       b:`<p>관 끝에는 <b>검출기</b>가 있어서, 나오는 액체를 계속 살펴요. 물질이 지나가면 신호가 솟고, 시간에 따라 그린 그림이 <b>크로마토그램</b>이에요.</p>`,
       c:S=>{ const p=DYE.find(d=>Math.abs(d[1]-S.tm)<.5); return ctl(range("흐른 시간","tm",S.tm,0,12,.5,f1(S.tm)+"분","0분","12분"))+`<p>${p?`지금 <b>${p[0]} 색소</b>가 검출기를 지나가요. 신호가 솟아요.`:"지금은 아무것도 안 지나가요. 평평한 <b>바탕선</b>이에요."}</p>`; },
       r:`검출기는 빛을 얼마나 흡수하는지, 불꽃에서 얼마나 타는지 같은 방법이 여러 가지예요. 빛의 흡수는 2장에서 만나요.`,
       scene:S=>{ const pk=DYE.map(d=>[d[1],.25,.8]), data=chrom(pk,0,12).map((v,i)=>i/43*12<=S.tm?v:0), t=part("analysis1Tube","tb",-250,0,{w:50,d:50,h:150,lq:.9,drip:DYE.find(d=>Math.abs(d[1]-S.tm)<.5)?["yellow","blue","red"][DYE.findIndex(d=>Math.abs(d[1]-S.tm)<.5)]:undefined}), ch=part("chip","det",-130,0,{icon:"eye",w:70,d:70,h:30}), m=MON("mon",110,data); return {B:[t,ch,m],L:[under(t,"관"),above(ch,"검출기",{tone:"sun"}),under(m,"크로마토그램",{tone:"mute"})],W:[{...link(t,ch),flow:go2(1.6,"sun",2)},link(ch,m)]}; }},
      {n:"봉우리",k:"직접 해보기",h:"봉우리 하나가 물질 하나예요",
       b:`<p>시료에 색소를 넣어 보세요. 서로 다른 시간에 나오는 물질은 <b>봉우리</b>가 따로 생겨요. 봉우리 수를 세면 몇 가지가 들었는지 알아요.</p>`,
       c:S=>{ let n=0; for(let i=0;i<3;i++) if(S.mx>>i&1) n++; return ctl(seq(3,i=>act("dy"+i,((S.mx>>i&1)?"✓ ":"")+DYE[i][0]+" 색소",!(S.mx>>i&1))).join(""))+`<p>${n?`봉우리가 <b>${n}개</b>예요. 각 봉우리가 솟는 시간은 색소마다 정해져 있어요.`:"색소를 하나 이상 넣어 보세요. 봉우리가 없어요."}</p>`; },
       r:`두 물질이 같은 시간에 나오면 봉우리가 하나로 보여요. 그래서 봉우리 수는 적어도 몇 가지가 들었는지를 알려 줘요.`,
       scene:S=>{ const pk=DYE.filter((_,i)=>S.mx>>i&1).map(d=>[d[1],.25,.8]), tj=DYE.map((d,i)=>part("analysis1Jar","j"+i,-250,(i-1)*95,{w:50,d:50,h:70,lv:.75,c:["yellow","blue","red"][i],ci:S.mx>>i&1?1:.08})), m=MON("mon",80,chrom(pk,0,12)); return {B:[...tj,m],L:[...tj.map((j,i)=>({id:"nm"+i,x:j.x+j.w/2,y:j.y+j.d/2,z:70,dy:-26,text:DYE[i][0]+(S.mx>>i&1?" ✓":""),tone:S.mx>>i&1?"sun":"mute"})),under(m,"봉우리 "+pk.length+"개",{tone:"sun"})]}; }},
      {n:"시간으로 이름",k:"직접 해보기",h:"나오는 시간으로 이름을 알아내요",
       b:`<p>같은 조건이면 물질마다 나오는 시간이 같아요. 이것이 <b>머무는 시간</b>이에요.</p>`,
       c:S=>{ const u=UN[S.un], pr=(g,i)=>g<0?"":nearest(u[i])===g?`✓ ${PICK[g].split(" ")[0]} 맞아요`:`✗ 달라요`; return ctl(picks("첫째","g1",PICK,S.g1)+picks("둘째","g2",PICK,S.g2)+act("nu","다른 시료로 바꾸기",1))+`<p>${S.g1<0&&S.g2<0?`봉우리는 ${u[0]}분, ${u[1]}분이에요.`:[pr(S.g1,0),pr(S.g2,1)].filter(Boolean).join(" · ")}</p>`; },
       r:`시간이 맞아도 한 번 더 확인해요.`,
       scene:S=>{ const u=UN[S.un], pk=u.map(t=>[t,.25,.8]), m=MON("mon",0,chrom(pk,0,12)), g=[S.g1,S.g2]; return {B:[m],L:[{id:"u1",x:-100,y:0,z:210,dy:-6,text:`첫째 ${u[0]}분`+(g[0]>=0?(nearest(u[0])===g[0]?" ✓":" ✗"):""),tone:g[0]<0?"mute":nearest(u[0])===g[0]?"ok":"bad"},{id:"u2",x:100,y:0,z:210,dy:-6,text:`둘째 ${u[1]}분`+(g[1]>=0?(nearest(u[1])===g[1]?" ✓":" ✗"):""),tone:g[1]<0?"mute":nearest(u[1])===g[1]?"ok":"bad"},under(m,"시간(분) 0 ~ 12",{tone:"mute"})]}; }},
      {n:"넓이로 양",k:"직접 해보기",h:"봉우리 넓이가 양을 알려 줘요",legend:"기준 용액 20 mg/L의 넓이를 21.28로 둔 설명용 값이에요.",
       b:`<p>같은 물질이면 봉우리 <b>넓이</b>가 양에 비례해요. 높이만 보면 속아요. 높이와 폭을 바꿔서 넓이와 농도를 계산해 봐요.</p>`,
       c:S=>ctl(range("봉우리 높이","ph",S.ph,20,200,10,S.ph+"","낮게","높게")+range("봉우리 폭(반높이)","pw",S.pw,.1,.6,.05,S.pw+"분","좁게","넓게"))+`<p>넓이 ≈ 1.064 × ${S.ph} × ${S.pw} = <b>${f1(area(S))}</b>. 기준(20 mg/L, 넓이 21.28)과 견주면 <b>${f1(conc(S))} mg/L</b>예요.</p>`,
       r:`반높이 폭은 봉우리 높이의 절반 지점에서 잰 폭이에요. 요즘 장치는 넓이를 자동으로 계산해 줘요.`,
       scene:S=>{ const s=S.pw/2.355, d=chrom([[2,s,S.ph/200]],0,4), m=MON("mon",0,d), b=part("bar","cn",190,0,{w:50,d:50,h:Math.max(4,conc(S)*.9),m:"sun",grow:1}); return {B:[m,b],L:[under(m,`높이 ${S.ph}, 폭 ${S.pw}분`,{tone:"mute"}),above(b,f1(conc(S))+" mg/L",{tone:"sun"})],V:[[0,0,220],[190,0,100]]}; }},
      {n:"겹치는 봉우리",k:"직접 해보기",h:"가까운 둘은 붙어 보여요",legend:SIM,
       b:`<p>두 봉우리가 가까이 나오면 아랫자락이 겹쳐요. 간격을 봉우리 아랫폭으로 나눈 수가 <b>분리도</b>예요. 아랫폭은 0.8분으로 같아요.</p>`,
       c:S=>{ const r=rs(S.dt), mid=sum2(S.dt,S.dt/2)/Math.max(1,sum2(S.dt,0)); return ctl(range("두 봉우리 간격","dt",S.dt,.2,2,.1,f1(S.dt)+"분","붙어요","멀어요"))+`<p>분리도 = ${f1(S.dt)} ÷ 0.8 = <b>${f1(r)}</b>. ${r>=1.5?"1.5 이상이라 바탕선까지 내려와 둘이 완전히 갈라져요.":r>=1?"거의 갈라졌지만 가운데가 바탕선까지 내려오지 못해요.":"가운데가 봉우리의 "+pc(mid)+" 높이에 걸려 하나처럼 보여요."}</p>`; },
       r:`분리도 1.5 이상이면 넓이를 정확히 재기 좋아요. 분리도가 낮으면 관을 길게 하거나 액체를 바꿔요.`,
       scene:S=>{ const d=seq(44,i=>{ const t=i/43*5-.6; return Math.min(1,.55*sum2(S.dt,t-.8)); }), m=MON("mon",0,d); return {B:[m],L:[above(m,`분리도 ${f1(rs(S.dt))}`,{tone:rs(S.dt)>=1.5?"ok":rs(S.dt)>=1?"sun":"bad"}),under(m,"간격 "+f1(S.dt)+"분",{tone:"mute"})]}; }},
      {n:"속도 바꾸기",k:"직접 해보기",h:"빨리 흘리면 시간이 줄어요",legend:"봉우리 모양과 분리도는 그대로라고 본 간단한 모형이에요.",
       b:`<p>액체를 흘리는 속도를 바꾸면, 물질이 나오는 시간이 바뀌어요. 시간은 <b>부피 ÷ 속도</b>예요. 봉우리의 넓이도 달라져요.</p>`,
       c:S=>{ const F=S.fl; return ctl(range("흐르는 속도","fl",S.fl,.5,2,.1,f1(F)+" mL/분","느리게","빠르게"))+`<p>노랑은 ${f1(VR[0]/F)}분, 빨강은 ${f1(VR[2]/F)}분에 나와요. 봉우리 높이는 그대로고 넓이는 1 mL/분일 때의 <b>${f1(1/F)}배</b>예요.</p>`; },
       r:`빛으로 재는 검출기는 액체가 천천히 지나갈수록 오래 보기 때문에 넓이가 커져요. 그래서 기준 용액도 같은 속도로 재야 해요.`,
       scene:S=>{ const F=S.fl, pk=VR.map(v=>[v/F,SV/F,.7]), m=MON("mon",0,chrom(pk,0,16)); return {B:[m],L:[above(m,f1(F)+" mL/분",{tone:"sun"}),under(m,"시간(분) 0 ~ 16",{tone:"mute"})]}; }},
      {n:"읽어 보기",k:"직접 해보기",h:"차 속 카페인은 얼마일까요?",legend:"숫자는 설명을 위해 정한 예시예요.",
       b:`<p>차를 <b>10배 묽혀</b> 쟀어요. 카페인 기준 용액은 5.6분에 나오고 넓이는 1 mg/L당 1.2예요. 어느 것일까요?</p>`,
       c:S=>{ const a=S.pk<0?null:TEA[S.pk], ok=S.pk===2, c0=ok?a[3]/CAF[1]:0; return ctl(picks("카페인은?","pk",TEA.map(t=>`${t[1]}분`),S.pk)+GAP+range("묽힌 배수","dl",S.dl,1,20,1,S.dl+"배","1배","20배"))+`<p>${!a?"봉우리를 골라 보세요.":!ok?`${a[1]}분은 기준 5.6분과 달라요. 다른 봉우리를 골라 보세요.`:`5.5분은 기준과 0.1분 차이예요. ${a[3]} ÷ 1.2 = ${f1(c0)} mg/L, ${S.dl}배를 곱하면 <b>${num(c0*S.dl)} mg/L</b>예요.`}</p>`; },
       r:`묽힌 배수를 곱하지 않으면 그 배수만큼 틀려요.`,
       scene:S=>{ const m=MON("mon",0,chrom(teaPk,0,10)), t=TEA.map((a,i)=>part("pack","t"+i,-135+i*90,100,{w:60,d:30,h:24,m:i===S.pk?"sun":"card",text:String(a[1]),fs:14})); return {B:[m,...t],L:[above(m,"차 시료",{tone:"mute"}),...(S.pk>=0?[under(t[S.pk],TEA[S.pk][0],{tone:"sun"})]:[])],V:[[0,0,230]]}; }}
    ]};
})();
