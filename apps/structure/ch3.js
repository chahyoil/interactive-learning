"use strict";
/* ═════════ 3장 지진: QUAKEWAVE, NATFREQ, BASESHEAR, DUCTILE, ISOLATE, DAMPER ═════════ */
const [QUAKEWAVE,NATFREQ,BASESHEAR,DUCTILE,ISOLATE,DAMPER]=(()=>{

/* ───── 새 부품 ───── */
const f1=v=>Math.round(v*10)/10;
/* 층마다 옆으로 밀린 건물. off[0]=바닥, off[i]=i층 천장이 밀린 거리.
   weak 벽이 없는 층, hl 눈여겨볼 층, brace 층별 [0없음,1가새,2댐퍼,3벽], iso 면진 받침(gx 땅이 밀린 거리),
   tmd 꼭대기 추가 건물보다 더 밀린 거리, hinge 망가지는 자리 "beam"|"col", crack 금 간 층 목록 */
ART.structure3Bldg=(w,d,h,o)=>{
  const off=o.off, n=off.length-1, bh=o.iso?22:0, fh=(h-bh-6)/n; let s="";
  if(o.iso){ const g=o.gx||0;
    s+=cube(g-8,-8,0,w+16,d+16,6,MAT.off);
    for(const [bx,by] of [[12,12],[w-12,12],[12,d-12],[w-12,d-12]]) for(let j=0;j<5;j++) s+=cube(bx-10+g+(off[0]-g)*j/4,by-10,6+j*4.4,20,20,3.4,j%2?MAT.steel:MAT.navy);
    s+=cube(off[0],0,bh+6,w,d,0.1,MAT.steel);
  } else s+=cube(off[0]-7,-7,0,w+14,d+14,6,MAT.steel);
  for(let i=1;i<=n;i++){
    const a=off[i-1], b=off[i], zb=bh+6+(i-1)*fh, zt=zb+fh-6, weak=o.weak===i, br=o.brace?.[i-1]||0;
    const col=(x,y)=>line([[x+a,y,zb],[x+b,y,zt]],"var(--outline)",7)+line([[x+a,y,zb],[x+b,y,zt]],weak?"var(--bad)":"#b7c3d1",4);
    const X=(u,z)=>u+a+(b-a)*(z-zb)/(zt-zb), F=(u0,u1,z0,z1,fill,e="")=>pg([[X(u0,z0),d,z0],[X(u1,z0),d,z0],[X(u1,z1),d,z1],[X(u0,z1),d,z1]],fill,e);
    s+=col(4,4)+col(w-4,4)+col(4,d-4);
    if(!weak&&!o.open){
      const face=o.hl===i?MAT.sun:br===3?MAT.navy:MAT.white;
      s+=pg([[w+a,d,zb],[w+a,0,zb],[w+b,0,zt],[w+b,d,zt]],face[2]);
      s+=F(0,w,zb,zt,face[1]);
      if(br!==3) for(let k=0;k<3;k++) s+=F(w*(.09+k*.31),w*(.29+k*.31),zb+(zt-zb)*.24,zb+(zt-zb)*.78,"#7f91a8",NOL);
    }
    if(br===1||br===2){ const L=(u0,u1,c,k)=>line([[X(u0,zb),d,zb],[X(u1,zt),d,zt]],c,k);
      s+=L(8,w-8,"var(--outline)",6)+L(8,w-8,br===2?"#b7c3d1":"var(--acc)",3.5);
      if(br===1) s+=L(w-8,8,"var(--outline)",6)+L(w-8,8,"var(--acc)",3.5);
      else { const m=t=>[X(8+(w-16)*t,zb+(zt-zb)*t),d,zb+(zt-zb)*t]; s+=line([m(.3),m(.68)],"var(--outline)",13)+line([m(.3),m(.68)],"var(--sun)",9); } }
    s+=col(w-4,d-4);
    if(o.crack?.includes(i)) s+=line([[X(w*.2,zt),d,zt],[X(w*.36,zb+fh*.5),d,zb+fh*.5],[X(w*.3,zb+fh*.35),d,zb+fh*.35],[X(w*.5,zb),d,zb]],"var(--bad)",2.6);
    s+=cube(b,0,zt,w,d,6,o.hl===i?MAT.sun:MAT.steel);
    const dot=(x,z)=>{ const [u,v]=P(x,d,z); return `<circle cx="${f1(u)}" cy="${f1(v)}" r="5" style="fill:var(--bad);stroke:#fff;stroke-width:1.5"/>`; };
    if(o.hinge==="beam") s+=dot(b+14,zt+3)+dot(b+w-14,zt+3)+(i===1?dot(a+4,zb+3)+dot(a+w-4,zb+3):"");
    if(o.hinge==="col"&&i===1) s+=dot(a+4,zb+3)+dot(a+w-4,zb+3)+dot(b+4,zt-3)+dot(b+w-4,zt-3);
  }
  if(o.tmd!==undefined){ const t=off[n], m=o.tmd, H=h+36, x=w/2+t, y=d/2;
    s+=line([[t+12,y,h],[t+12,y,H],[t+w-12,y,H],[t+w-12,y,h]],"var(--outline)",4)+line([[x,y,H],[x+m,y,h+17]],"var(--outline)",2)+cyl(x+m,y,h+4,13,14,MAT.sun); }
  return s;
};
SIZE.structure3Bldg=[90,70,146];
/* 세워 둔 그래프 판. curves=[{v:[0~1…],c 색}], mark=[가로 0~1, 세로 0~1], area=칠할 선 번호(upto까지), ticks=[[가로,글]] */
ART.structure3Board=(w,d,h,o)=>{
  const Y=d*.6, x0=24, x1=w-16, z0=28, z1=h-26, X=t=>x0+(x1-x0)*t, Z=v=>z0+(z1-z0)*Math.max(-.05,Math.min(1.05,v));
  let s=cube(8,d*.3,0,16,d*.5,6,MAT.steel)+cube(w-24,d*.3,0,16,d*.5,6,MAT.steel)+cube(0,d*.4,6,w,d*.2,h-6,MAT.navy)+onF(6,12,w-12,h-18,Y,"#101a30");
  if(o.area!==undefined){ const v=o.curves[o.area].v, m=v.length-1, k=Math.max(1,Math.round(m*(o.upto??1))), q=[[X(0),Y,z0]]; for(let i=0;i<=k;i++) q.push([X(i/m),Y,Z(v[i])]); q.push([X(k/m),Y,z0]); s+=pg(q,"var(--sun)",'class="n" fill-opacity=".45"'); }
  s+=line([[x0,Y,z1+6],[x0,Y,z0],[x1,Y,z0]],"#8a99ad",1.6);
  for(const c of o.curves) s+=line(c.v.map((v,i)=>[X(i/(c.v.length-1)),Y,Z(v)]),c.c,c.wd||2.8);
  for(const [t,l] of o.ticks||[]) s+=line([[X(t),Y,z0],[X(t),Y,z0-4]],"#8a99ad",1.4)+word(l,"F",X(t),Y,17,11,"#c5d1de");
  if(o.mark){ const [t,v]=o.mark, [a,b]=P(X(t),Y,Z(v)); s+=line([[X(t),Y,z0],[X(t),Y,Z(v)]],"#ffffff",1.4,'stroke-dasharray="4 4"')+`<circle cx="${f1(a)}" cy="${f1(b)}" r="5.5" style="fill:var(--sun);stroke:#fff;stroke-width:1.5"/>`; }
  if(o.yl) s+=word(o.yl,"F",w*.3,Y,h-15,12,"#c5d1de");
  return s;
};
SIZE.structure3Board=[280,36,180];
/* 속을 잘라 본 장치. kind "iso" 적층 고무받침(shift 윗판이 밀린 거리), "oil" 오일 댐퍼(ext 피스톤 위치 -1~1),
   "rc" 띠철근 기둥(gap 띠 간격 px, dmg 0~1) */
ART.structure3Gear=(w,d,h,o)=>{
  let s="";
  if(o.kind==="iso"){ const n=7, g=(h-28)/n, sh=o.shift||0;
    s+=cube(-14,-14,0,w+28,d+28,14,MAT.steel);
    for(let i=0;i<n;i++) s+=cyl(w/2+sh*(i+.5)/n,d/2,14+i*g,w*.4,g*.66,MAT.navy)+cyl(w/2+sh*(i+.8)/n,d/2,14+i*g+g*.66,w*.4,g*.34,MAT.steel);
    s+=cube(sh-14,-14,h-14,w+28,d+28,14,MAT.steel)+disc(w/2+sh,d/2,h,w*.14,"var(--sun)");
  } else if(o.kind==="oil"){ const e=o.ext||0, L=w*.62, px=L*.5+e*L*.3, ym=d/2, zm=h*.5, Y=d*.82;
    s+=cube(-22,ym-14,zm-14,22,28,28,MAT.steel)+cube(0,d*.18,h*.14,L,d*.64,h*.72,MAT.navy)+onF(10,h*.23,L-20,h*.54,Y,"var(--sun-l)");
    s+=onF(px-7,h*.23,14,h*.54,Y,"#35445f")+onF(px-2,h*.3,4,h*.07,Y,"#fff")+onF(px-2,h*.63,4,h*.07,Y,"#fff");
    s+=onF(px,zm-5,L-px,10,Y,"#b7c3d1")+cube(L,ym-7,zm-7,w-L+e*L*.3,14,14,MAT.steel)+cube(w+e*L*.3,ym-14,zm-14,22,28,28,MAT.steel);
  } else { const gap=o.gap||30, dmg=o.dmg||0, zs=[]; for(let z=10;z<h-8;z+=gap) zs.push(z); zs.push(h-8);
    s+=cube(-10,-10,0,w+20,d+20,8,MAT.steel);
    s+=pg([[0,d,8],[w,d,8],[w,d,h],[0,d,h]],"#d5d9de",'fill-opacity=".55"')+pg([[w,d,8],[w,0,8],[w,0,h],[w,d,h]],"#adb4bd",'fill-opacity=".55"');
    const bar=(x,y,ox,oy)=>{ const q=[[x,y,8]]; for(let i=0;i<zs.length-1;i++){ const k=dmg*Math.max(0,zs[i+1]-zs[i]-16)*.3; q.push([x,y,zs[i]],[x+ox*k,y+oy*k,(zs[i]+zs[i+1])/2]); } q.push([x,y,zs.at(-1)],[x,y,h]); return line(q,"#35445f",4); };
    s+=bar(10,10,-1,0)+bar(10,d-10,-.5,.5)+bar(w/2,d-10,0,1)+bar(w-10,d-10,1,1)+bar(w-10,10,1,0);
    for(const z of zs) s+=line([[8,d-8,z],[w-8,d-8,z],[w-8,8,z]],"var(--acc)",3.4);
    if(dmg>.25) for(const u of [.18,.55,.8]) s+=line([[w*u,d,h*.68],[w*(u+.09),d,h*.54],[w*(u-.02),d,h*.45],[w*(u+.07),d,h*(.45-dmg*.22)]],"var(--bad)",1+dmg*2.4);
    s+=cube(-10,-10,h,w+20,d+20,10,MAT.steel);
  }
  return s;
};
SIZE.structure3Gear=[120,80,140];

/* ───── 함께 쓰는 도우미 ───── */
const TAU=2*Math.PI, G=9.81;
const mode=(n,m=1)=>seq(n+1,i=>Math.sin((2*m-1)*Math.PI*i/(2*n+1)));
const shape=(n,m=1)=>{ const v=mode(n,m), k=Math.max(...v.map(Math.abs)); return v.map(x=>x/k); };
const swing=(n,A,T,t,m=1)=>shape(n,m).map(v=>f1(v*A*Math.cos(TAU*t/T)));
const still=n=>seq(n+1,()=>0);
function bld(id,cx,cy,off,o={}){ const {fh=30,w=90,d=70,...rest}=o, h=(off.length-1)*fh+6+(o.iso?22:0); return part("structure3Bldg",id,cx,cy,{w,d,h,off,...rest}); }
const room=(b,A)=>[[b.x-A,b.y,b.z+b.h],[b.x+b.w+A,b.y,b.z+b.h],[b.x+b.w+A,b.y+b.d,b.z],[b.x-A,b.y+b.d,b.z]];
const board=(id,cx,cy,o)=>part("structure3Board",id,cx,cy,o);
const gear=(id,cx,cy,o)=>part("structure3Gear",id,cx,cy,o);
const tick=(S,dt)=>{ S.t+=dt; };
const PLAY=(text="흔들어 보기")=>playBtn("run",text,16);
// 예시 설계 스펙트럼: 주기 T인 건물이 받는 가속도(g). soil 0 단단한 땅, 1 무른 땅
const sa=(T,soil=0)=>{ const S=soil?.7:.5, Ts=soil?.8:.4; return T<.1?S*(.4+6*T):T<=Ts?S:S*Ts/T; };
const specCurve=(soil,max=.8)=>seq(81,i=>sa(i/80*4,soil)/max);
const SPTICK=[[0,"0초"],[.25,"1"],[.5,"2"],[.75,"3"],[1,"4초"]];
const lesson=o=>{ const steps=o.steps; return {...o,acts:{run:tick,...o.acts},hud:S=>steps[S.step].hud(S),enter:S=>{ S.t=0; o.enter?.(S); }}; };
const EXN="예시, 나라와 기준마다 달라요.";

/* ═════════ 1. 땅이 흔들리는 모양 ═════════ */
const QUAKEWAVE=(()=>{
  const VP=6, VS=3.5, VL=3, K=1/(1/VS-1/VP);
  const hyp=(e,h)=>Math.hypot(e,h);
  const ST=[["A",-150,-60],["B",120,-110],["C",40,140]];
  const SOIL=[["단단한 암반",1,.4],["보통 흙",1.5,.8],["무른 흙",2.4,1.4]];
  const AG=[.01,.05,.1,.2,.3,.4,.6], TIP=.4/1.8;
  const inten=(M,r)=>Math.max(1,Math.min(12,Math.round(1.5*M-2.5*Math.log10(r)+1)));
  const DIST=[10,30,100,300];
  const feel=i=>i<=2?"거의 못 느껴요":i<=4?"실내에서 많이 느껴요":i<=6?"물건이 떨어져요":i<=8?"벽에 금이 가요":"건물이 크게 부서져요";
  const mirror=()=>{ const [,ax,ay]=ST[0], [,bx,by]=ST[1], ux=bx-ax, uy=by-ay, k=(-ax*ux-ay*uy)/(ux*ux+uy*uy), fx=ax+k*ux, fy=ay+k*uy; return [2*fx,2*fy]; };
  return lesson({id:"quake-waves",title:"땅이 흔들리는 모양",sub:"땅속에서 생긴 흔들림이 어떻게 우리 발밑까지 올까요?",legend:EX,key:"지진 P파 S파 표면파 진원 진앙 규모 진도 지반 증폭 가속도 g",
    init:()=>({step:0,t:0,h:20,e:60,wt:7,dt:8,cnt:1,dm:2,M:5,dist:1,soil:2,ag:3}),
    enter:S=>{ S.wt=7; },
    acts:{wave:(S,dt)=>{ S.wt+=dt*3; if(S.wt>=20){ S.wt=20; return false; } }, },
    goals:[["진원과 진앙",0],["세 가지 지진파",1],["도착 시각으로 거리 재기",2],["규모와 진도 구분하기",5],["땅과 가속도",6]],
    steps:[
      {n:"시작점",k:"직접 해보기",h:"땅속 한 곳에서 시작해요",
       b:`<p>바위가 버티다가 갑자기 미끄러지면 흔들림이 퍼져요. 처음 미끄러진 곳이 <b>진원</b>, 바로 위 땅이 <b>진앙</b>이에요.</p>`,
       c:S=>ctl(range("진원의 깊이","h",S.h,5,50,5,S.h+"km","얕게","깊게")+range("진앙에서 마을까지","e",S.e,0,100,10,S.e+"km","바로 위","멀리"))+`<p>마을에서 진원까지 곧은 거리는 <b>${num(hyp(S.e,S.h))}km</b>예요. 진앙 바로 위 마을이라도 깊이만큼은 떨어져 있어요.</p>`,
       hud:S=>[["깊이",S.h+"km",0],["진원까지",num(hyp(S.e,S.h))+"km",1]],
       scene:S=>{ const H=40+S.h*2.6, X=-130+S.e*2.6, g=part("pad","gnd",0,0,{w:440,d:120,h:8,z:H,tone:"ghost thin"}), q=part("pack","focus",-130,0,{w:36,d:36,h:26,m:"bad"}), tw=part("tower","town",X,0,{w:60,d:56,h:64,z:H+8}), ep=part("bar","epi",-130,0,{w:22,d:22,h:6,m:"sun",z:H+8});
         const L=[under(q,"진원",{tone:"bad"}),above(tw,S.e>=50?"마을":"마을 (진앙 근처)",{tone:""})]; if(S.e>=50) L.push(above(ep,"진앙",{tone:"sun"}));
         return {B:[q,g,ep,tw],L,W:[{p:[[-130,0,26],[-130,0,H+8]],tone:"mute",over:1},{p:[[-130,0,26],[X,0,H+8]],tone:"acc",over:1}],V:[[150,0,H+80],[-190,0,0]]}; }},
      {n:"세 가지 파",k:"직접 해보기",h:"빠른 파, 센 파가 따로 와요",
       b:`<p><b>P파</b>는 앞뒤로 밀고 당겨요. <b>S파</b>는 옆으로 흔들어요. <b>표면파</b>는 땅 위를 따라 굴러가듯 움직여요.</p>`,
       c:S=>ctl(range("지진이 난 뒤","wt",S.wt,0,20,.5,f1(S.wt).toFixed(1)+"초","0초","20초")+playBtn("wave","흘려 보기",16))+`<p>P파 ${num(Math.min(60,VP*S.wt))}km, S파 ${num(Math.min(60,VS*S.wt))}km, 표면파 ${num(Math.min(60,VL*S.wt))}km까지 갔어요. 줄의 길이는 60km예요.</p>`,
       r:`P파는 고체와 액체를 모두 지나고, S파는 액체를 지나지 못해요. 속도는 바위에 따라 달라요.`,
       hud:S=>[["P파","초속 약 6km",0],["S파","초속 약 3.5km",0],["표면파","초속 약 3km",0]],
       scene:S=>{ const B=[], L=[]; [["P파",VP,"acc"],["S파",VS,"sun"],["표면파",VL,"violet"]].forEach(([name,v,m],r)=>{ const y=(r-1)*140, front=-210+v*S.wt*420/60;
           for(let i=0;i<15;i++){ const x=-210+i*30, on=x<front, ph=(x-front)/26, w=on?Math.sin(ph):0, c=on?Math.cos(ph):0;
             B.push(part("bar",`w${r}_${i}`,x+(r===0?w*11:r===2?c*8:0),y+(r===1?w*26:0),{w:16,d:30,h:r===2?22+w*16:22,m:on?m:"off"})); }
           L.push({id:"wl"+r,x:-270,y,z:20,dy:-8,text:name,tone:""}); });
         return {B,L,V:[[230,-170,0],[230,170,0],[-290,0,0]]}; }},
      {n:"도착 시각",k:"직접 해보기",h:"늦게 온 만큼 멀리서 왔어요",
       b:`<p>P파와 S파는 함께 출발해요. 빠른 P파가 먼저 와요. 둘의 <b>도착 시각 차이</b>가 클수록 먼 곳이에요. 번개와 천둥 같아요.</p>`,
       c:S=>{ const r=S.dt*K; return ctl(range("S파가 P파보다 늦은 시간","dt",S.dt,2,30,1,S.dt+"초","조금","한참"))+`<p>거리 = ${S.dt}초 × 8.4 = <b>약 ${num(r)}km</b>예요. P파는 ${f1(r/VP)}초, S파는 ${f1(r/VS)}초 만에 왔어요.</p>`; },
       r:`8.4는 두 속도를 6과 3.5로 놓고 1÷(1÷3.5−1÷6)로 구한 값이에요. 땅에 따라 달라져요.`,
       hud:S=>[["시각 차이",S.dt+"초",0],["진원까지",`약 ${num(S.dt*K)}km`,1]],
       scene:S=>{ const tp=6+S.dt*K/VP, ts=tp+S.dt, T=90, v=seq(221,i=>{ const t=i/220*T; let a=.5+.015*Math.sin(t*9); if(t>=tp) a+=.14*Math.sin(t*7)*Math.exp(-(t-tp)/14); if(t>=ts) a+=.34*Math.sin(t*4.4)*Math.exp(-(t-ts)/11); return a; });
         const b=board("seis",0,0,{w:420,h:180,curves:[{v,c:"#5fe08a",wd:2}],ticks:[[tp/T,"P"],[ts/T,"S"]],yl:"지진계 기록"});
         return {B:[b],L:[above(b,`P와 S 사이 ${S.dt}초`,{tone:"sun"})]}; }},
      {n:"세 곳",k:"직접 해보기",h:"세 곳에서 재면 자리가 나와요",
       b:`<p>한 곳에서는 거리만 알고 방향은 몰라요. 그 거리만큼의 <b>원</b>을 그려요. 관측소를 늘려 진앙을 좁혀 보세요.</p>`,
       c:S=>ctl(range("기록을 쓸 관측소","cnt",S.cnt,1,3,1,S.cnt+"곳","1곳","3곳"))+`<p>${["원 위 어디든 진앙일 수 있어요.","두 원이 만나는 <b>두 곳</b>이 남았어요.","세 원이 만나는 <b>한 곳</b>이 진앙이에요."][S.cnt-1]}</p>`,
       r:`깊이가 있으면 원 대신 공 모양을 겹쳐 진원을 찾아요. 실제로는 관측소 수십 곳의 기록을 써요.`,
       hud:S=>[["쓴 관측소",S.cnt+"곳",0],["남은 후보",["원 전체","2곳","1곳"][S.cnt-1],1]],
       scene:S=>{ const map=part("pad","map",0,0,{w:470,d:370,h:6,z:-6}), B=[map], L=[];
         ST.forEach(([name,x,y],i)=>{ const on=i<S.cnt, t=part("tower","st"+i,x,y,{w:34,d:34,h:48,m:on?"white":"off",st:on?"ok":"off"}), r=Math.hypot(x,y); B.push(t); L.push((i===2?under:above)(t,on?`${name} 약 ${num(r/2)}km`:name,{tone:on?"":"mute"}));
           if(on) for(let k=0;k<30;k++){ const a=k/30*TAU, px=x+r*Math.cos(a), py=y+r*Math.sin(a); if(Math.abs(px)<230&&Math.abs(py)<180) B.push(part("bar",`c${i}_${k}`,px,py,{w:7,d:7,h:4,m:["acc","sun","violet"][i]})); } });
         const mark=(id,x,y,text,put=under)=>{ const m=part("bar",id,x,y,{w:20,d:20,h:14,m:"bad"}); B.push(m); L.push(put(m,text,{tone:"bad"})); };
         if(S.cnt===3) mark("ep",0,0,"진앙"); if(S.cnt===2){ const [mx,my]=mirror(); mark("ep",0,0,"후보"); mark("ep2",mx,my,"후보",above); }
         return {B,L}; }},
      {n:"규모",k:"직접 해보기",h:"규모 1이 크면 에너지는 32배",
       b:`<p><b>규모</b>는 지진이 낸 힘의 크기를 나타내요. 숫자가 1 커지면 나오는 에너지는 <b>약 32배</b>가 돼요.</p>`,
       c:S=>ctl(range("규모 5보다 얼마나 클까요?","dm",S.dm,0,4,1,"규모 "+f1(5+S.dm*.5).toFixed(1),"5.0","7.0"))+`<p>${S.dm?`에너지는 10의 ${1.5*S.dm*.5} 제곱, 곧 규모 5의 <b>${S.dm<4?"약 ":""}${num(Math.pow(10,.75*S.dm))}배</b>예요.`:"기준인 규모 5예요. 슬라이더를 올려 보세요."}</p>`,
       r:`에너지는 10의 (1.5 × 규모 차이) 제곱으로 어림해요. 규모 2 차이면 1,000배예요.`,
       hud:S=>[["규모",f1(5+S.dm*.5).toFixed(1),0],["에너지",`${num(Math.pow(10,.75*S.dm))}배`,1]],
       scene:S=>{ const E=Math.pow(10,.75*S.dm), n=Math.min(100,Math.round(E)), one=part("pack","e0",-240,0,{w:30,d:30,h:24,m:"acc"}), B=[one];
         for(let i=0;i<n;i++){ const layer=Math.floor(i/25), k=i%25; B.push({...part("pack","e1_"+i,-40+(k%5)*36,(Math.floor(k/5)-2)*36,{w:30,d:30,h:24,m:"sun"}),z:layer*26}); }
         const many=E>100, L=[above(one,"규모 5.0",{tone:""}),{id:"big",x:32,y:0,z:Math.ceil(n/25)*26+24,dy:-30,text:many?`상자 하나가 ${f1(E/100)}배 몫`:`상자 ${n}개`,tone:"sun"}];
         return {B,L,V:[[-260,0,0],[140,-90,150],[140,90,0]]}; }},
      {n:"진도",k:"직접 해보기",h:"규모는 하나, 진도는 곳마다",
       b:`<p>전구의 밝기는 하나지만 멀수록 어둡게 보여요. 한 곳에서 흔들린 정도는 <b>진도</b>라고 따로 불러요.</p>`,
       c:S=>ctl(range("지진의 규모","M",S.M,4,7,.5,f1(S.M).toFixed(1),"4.0","7.0")+picks("마을까지 거리","dist",DIST.map(v=>v+"km"),S.dist))+`<p>규모는 ${f1(S.M).toFixed(1)} 그대로이고, 이 마을의 진도는 <b>${inten(S.M,DIST[S.dist])}</b>쯤이에요. ${feel(inten(S.M,DIST[S.dist]))}.</p>`,
       r:`우리나라는 1~12단계 진도를 써요. 여기 값은 거리만 본 예시예요.`,
       hud:S=>[["규모",f1(S.M).toFixed(1),0],["진도",inten(S.M,DIST[S.dist])+"",1]],
       scene:S=>{ const src=part("pack","src",-260,0,{w:44,d:44,h:30,m:"bad"}), B=[src], L=[under(src,`규모 ${f1(S.M).toFixed(1)}`,{tone:"bad"})];
         DIST.forEach((r,i)=>{ const I=inten(S.M,r), x=-120+i*125, t=part("tower","v"+i,x,0,{w:56,d:52,h:74,m:i===S.dist?"sun":"white"}), b=part("bar","vi"+i,x,100,{w:34,d:34,h:I*9+4,m:I>=8?"bad":I>=5?"sun":"acc"}); B.push(t,b); L.push(above(t,r+"km",{tone:i===S.dist?"sun":"mute"}),under(b,"진도 "+I,{tone:i===S.dist?"":"mute"})); });
         return {B,L}; }},
      {n:"지반",k:"직접 해보기",h:"무른 땅은 더 크게 흔들려요",
       b:`<p>같은 흔들림도 <b>무른 흙</b>을 지나면 커지고 느려져요. 접시 위 단단한 떡과 푸딩을 같이 흔드는 것과 비슷해요.</p>`,
       c:S=>ctl(picks("건물 밑의 땅","soil",SOIL.map(a=>a[0]),S.soil)+PLAY())+`<p>${S.soil?`암반 위보다 흔들림이 <b>${SOIL[S.soil][1]}배</b>로 커지고, 한 번 오가는 시간도 길어졌어요.`:"암반 위는 기준이에요. 땅을 바꿔 가며 견줘 보세요."}</p>`,
       r:`1985년 멕시코시티에서는 옛 호수 바닥의 무른 흙이 흔들림을 키워 먼 곳인데도 피해가 컸어요.`,
       hud:S=>[["흔들림 크기",SOIL[S.soil][1]+"배",1],["한 번 오가기",SOIL[S.soil][2]+"초",0]],
       scene:S=>{ const rock=part("pad","rock",0,0,{w:470,d:150,h:30,z:-62,m:"steel"}), B=[rock], L=[];
         [[-120,0],[120,S.soil]].forEach(([x,k],i)=>{ const [name,amp,T]=SOIL[k], off=swing(3,8*amp,T,S.t), soil=part("pad","soil"+i,x,0,{w:180,d:130,h:32,z:-32,m:k?"card":"steel"}), b=bld("gb"+i,x,0,off,{fh:34,w:90,d:70}); B.push(soil,b); L.push(above(b,i?name:"기준: 암반",{tone:i?"sun":"mute"})); });
         return {B,L,V:[[-240,0,140],[240,0,140]]}; }},
      {n:"가속도",k:"직접 해보기",h:"흔들림은 가속도로 재요",
       b:`<p>버스가 급출발하면 몸이 밀리죠. 그 정도가 <b>가속도</b>예요. 물건이 떨어지는 가속도를 <b>1g</b>라고 불러요.</p>`,
       c:S=>{ const a=AG[S.ag]; return ctl(range("땅의 가속도","ag",S.ag,0,6,1,a+"g","약하게","세게"))+`<p>몸무게 60kg인 사람을 <b>${f1(60*a)}kg</b> 무게의 힘으로 옆에서 미는 셈이에요. ${a>TIP?"벽에 안 묶은 책장은 넘어질 수 있어요.":"책장은 아직 넘어지지 않아요."}</p>`; },
       r:`폭 40cm, 높이 180cm 책장은 약 0.22g를 넘으면 기울기 시작한다고 어림해요. 벽에 고정해 두세요.`,
       hud:S=>[["가속도",AG[S.ag]+"g",0],["1초에 느는 속도",`${(AG[S.ag]*G).toFixed(2)}m/s`,1]],
       scene:S=>{ const a=AG[S.ag], fall=a>TIP, fl=part("pad","fl",0,0,{w:380,d:180,h:8,z:-8}), man_=part("person","man",-90,0,{w:50,d:50,h:110}), arrow=part("bar","ar",-190,0,{w:20+a*180,d:18,h:12,m:"sun",z:50});
         const shelf=fall?part("drawers","shelf",120,0,{w:170,d:80,h:36,r:1,c:5}):part("drawers","shelf",90,0,{w:64,d:40,h:170,r:5,c:1});
         return {B:[fl,arrow,man_,shelf],L:[above(man_,`${f1(60*a)}kg 만큼의 힘`,{tone:"sun"}),under(shelf,fall?"넘어졌어요":"서 있어요",{tone:fall?"bad":"ok"})],V:[[190,0,180]]}; }}
    ]});
})();

/* ═════════ 2. 건물마다 흔들리는 빠르기 ═════════ */
const NATFREQ=(()=>{
  const per=n=>n/10, dyn=(T,Tg,z=.05)=>{ const r=T/Tg; return 1/Math.hypot(1-r*r,2*z*r); };
  const Tmk=S=>TAU*Math.sqrt(S.m*1000/(S.k*1e6));
  const ratio=m=>Math.sin(Math.PI/34)/Math.sin((2*m-1)*Math.PI/34);
  return lesson({id:"natural-period",title:"건물마다 흔들리는 빠르기",sub:"건물은 저마다 편하게 흔들리는 빠르기를 갖고 있어요.",legend:EX,key:"고유 주기 진동수 공진 강성 질량 응답 스펙트럼 모드 지반",
    init:()=>({step:0,t:0,fl:5,nf:8,m:400,k:16,nr:10,tg:20,md:0,T:5,sf:1}),
    goals:[["주기가 뭔지 알기",0],["T=2π√(m÷k) 계산",2],["공진 만들기",3],["응답 스펙트럼 읽기",5],["땅과 건물 맞춰 보기",6]],
    steps:[
      {n:"주기",k:"직접 해보기",h:"한 번 갔다 오는 시간",
       b:`<p>그네를 놓으면 늘 비슷한 빠르기로 오가요. 건물도 그래요. 한 번 갔다 돌아오는 시간을 <b>고유 주기</b>라고 해요.</p>`,
       c:S=>ctl(range("건물 층수","fl",S.fl,1,8,1,S.fl+"층","낮게","높게")+PLAY("밀었다 놓기"))+`<p>${S.fl}층은 대략 <b>${per(S.fl).toFixed(1)}초</b>에 한 번 오가요. 1초에 약 ${f1(1/per(S.fl))}번이에요.</p>`,
       r:`층수÷10초는 거친 어림이에요. 뼈대 방식과 재료, 벽에 따라 꽤 달라져요.`,
       hud:S=>[["주기",per(S.fl).toFixed(1)+"초",1],["1초에",`약 ${f1(1/per(S.fl))}번`,0]],
       scene:S=>{ const b=bld("b",0,0,swing(S.fl,18+S.fl*2,per(S.fl),S.t),{fh:30}); return {B:[b],L:[above(b,`${S.fl}층 · ${per(S.fl).toFixed(1)}초`,{tone:"sun"})],V:room(b,40).concat([[0,0,300],[-160,0,0],[160,0,0]])}; }},
      {n:"높낮이",k:"직접 해보기",h:"높은 건물은 천천히 흔들려요",
       b:`<p>긴 자와 짧은 자를 책상 끝에서 튕겨 보세요. 긴 쪽이 느려요. 낮은 건물은 <b>빠르게</b>, 높은 건물은 <b>느리게</b> 흔들려요.</p>`,
       c:S=>ctl(range("높은 건물의 층수","nf",S.nf,4,10,1,S.nf+"층","4층","10층")+PLAY("함께 놓기"))+`<p>2층이 ${f1(per(S.nf)/per(2))}번 오갈 때 ${S.nf}층은 한 번 오가요.</p>`,
       r:`그래서 같은 지진에도 낮은 건물과 높은 건물의 피해가 서로 다르게 나올 수 있어요.`,
       hud:S=>[["2층","0.2초",0],[S.nf+"층",per(S.nf).toFixed(1)+"초",1]],
       scene:S=>{ const a=bld("a",-140,40,swing(2,20,per(2),S.t),{fh:28}), b=bld("b",110,-20,swing(S.nf,34,per(S.nf),S.t),{fh:28}); return {B:[a,b],L:[above(a,"2층 · 빠름",{tone:""}),above(b,`${S.nf}층 · 느림`,{tone:"sun"})],V:[...room(a,30),...room(b,40),[110,-20,300]]}; }},
      {n:"m과 k",k:"직접 해보기",h:"무거우면 느리고 단단하면 빨라요",
       b:`<p>용수철에 추를 단 셈이에요. 무게(질량 <b>m</b>)와 버티는 뻣뻣함(강성 <b>k</b>)으로 <b>T = 2π√(m÷k)</b>를 구해요.</p>`,
       c:S=>ctl(range("질량 m","m",S.m,100,900,100,S.m+"톤","가볍게","무겁게")+range("강성 k (1m 미는 힘)","k",S.k,4,64,4,S.k+"MN","부드럽게","뻣뻣하게"))+`<p>2 × 3.14 × √(${S.m*1000} ÷ ${S.k*1000000}) = <b>${Tmk(S).toFixed(2)}초</b></p>`,
       r:`질량이 4배면 주기는 2배, 강성이 4배면 절반이에요.`,
       hud:S=>[["√(m÷k)",Math.sqrt(S.m/1000/S.k).toFixed(3),0],["주기 T",Tmk(S).toFixed(2)+"초",1]],
       scene:S=>{ const side=50+S.m/9, col=10+S.k*.55, base=part("pad","base",0,0,{w:220,d:180,h:8}), c=part("bar","col",0,0,{w:col,d:col,h:130,m:"steel",z:8}), mass=part("pack","mass",0,0,{w:side+30,d:side+10,h:side*.6,m:"sun",text:S.m+"톤"});
         return {B:[base,c,{...mass,z:138}],L:[above({...mass,z:138},"질량 m",{tone:"sun"}),under(base,`기둥의 강성 k = ${S.k}MN/m`)],V:[[0,0,300]]}; }},
      {n:"공진",k:"직접 해보기",h:"박자가 맞으면 점점 커져요",
       b:`<p>그네를 박자에 맞춰 밀면 점점 높아져요. 땅의 흔들림 주기가 건물 주기와 같으면 <b>공진</b>이 일어나요.</p>`,
       c:S=>{ const T=per(S.nr), a=dyn(T,S.tg/10); return ctl(range("땅이 흔들리는 주기","tg",S.tg,3,30,1,(S.tg/10).toFixed(1)+"초","빠르게","느리게")+PLAY())+`<p>10층 건물(1.0초)의 흔들림은 천천히 밀 때의 <b>${f1(a)}배</b>예요. ${a>5?"공진이에요!":a>1.5?"가까워지고 있어요.":"박자가 어긋나요."}</p>`; },
       r:`감쇠 5%로 같은 박자가 오래 이어질 때의 값이에요.`,
       hud:S=>[["건물 주기","1.0초",0],["땅 주기",(S.tg/10).toFixed(1)+"초",0],["흔들림",f1(dyn(1,S.tg/10))+"배",1]],
       scene:S=>{ const Tg=S.tg/10, a=dyn(1,Tg), g=f1(8*Math.cos(TAU*S.t/Tg)), off=shape(5).map(v=>f1(g+v*Math.min(70,7*a)*Math.cos(TAU*S.t/Tg-Math.atan2(.1/Tg,1-1/Tg/Tg))));
         const b=bld("b",-90,0,off,{fh:36,crack:a>5?[1,2]:[]}), cur=board("res",170,-30,{w:220,h:170,curves:[{v:seq(109,i=>dyn(1,.3+i*.025)/10.2),c:"#7cc4ff"}],mark:[(Tg-.3)/2.7,a/10.2],ticks:[[0,"0.3"],[.7/2.7,"1.0초"],[1,"3.0"]],yl:"흔들림 배수"});
         return {B:[b,cur],L:[above(b,"10층 (그림은 5칸)",{tone:""}),under(cur,"땅 주기에 따른 흔들림")],V:room(b,75)}; }},
      {n:"모양",k:"직접 해보기",h:"흔들리는 모양도 여러 가지예요",
       b:`<p>줄넘기 줄처럼 건물도 여러 모양으로 흔들려요. 이 모양을 <b>모드</b>라고 해요. 층마다 움직임이 달라요.</p>`,
       c:S=>ctl(picks("흔들리는 모양","md",["1차","2차","3차"],S.md)+PLAY())+`<p>${["모든 층이 같은 쪽으로 가고, 위로 갈수록 많이 움직여요.","위쪽과 아래쪽이 <b>서로 반대로</b> 가요.","방향이 <b>두 번</b> 바뀌어요. 빠르게 떨려요."][S.md]}</p>`,
       r:`대개 낮은 건물은 1차 모드가 가장 크게 나타나요. 높은 건물은 2차, 3차도 함께 따져요.`,
       hud:S=>[["모드",S.md+1+"차",0],["주기",(.8*ratio(S.md+1)).toFixed(2)+"초",1]],
       scene:S=>{ const m=S.md+1, b=bld("b",0,0,swing(8,m===1?44:26,.8*ratio(m)*2,S.t,m),{fh:30}); return {B:[b],L:[above(b,`${m}차 모드`,{tone:"sun"})],W:[{p:[[-45,35,6],[-45,35,246]],tone:"mute"}],V:room(b,50).concat([[-170,0,0],[170,0,0]])}; }},
      {n:"주기 비교",k:"직접 해보기",h:"어떤 건물이 더 세게 받을까요?",
       b:`<p>주기가 다른 건물들을 같은 지진에 세워 봐요. 건물이 받는 가장 큰 가속도를 주기마다 이은 선이 <b>응답 스펙트럼</b>이에요.</p>`,
       c:S=>ctl(range("내 건물의 주기","T",S.T,1,40,1,(S.T/10).toFixed(1)+"초","낮은 건물","높은 건물"))+`<p>그래프에서 ${(S.T/10).toFixed(1)}초를 읽으면 <b>${sa(S.T/10).toFixed(2)}g</b>예요. ${S.T<=4?"가장 높은 평평한 구간이에요.":"주기가 길어질수록 낮아져요."}</p>`,
       r:`이 선은 단단한 땅의 모양을 흉내 낸 것으로, 값은 예시이고 나라와 기준마다 달라요.`,
       hud:S=>[["주기",(S.T/10).toFixed(1)+"초",0],["받는 가속도",sa(S.T/10).toFixed(2)+"g",1]],
       scene:S=>{ const T=S.T/10, b=board("spec",70,0,{w:320,h:200,curves:[{v:specCurve(0),c:"#7cc4ff"}],mark:[T/4,sa(T)/.8],ticks:SPTICK,yl:"가속도 (g)"}), n=Math.max(1,Math.min(7,Math.round(S.T/5))), tw=bld("mini",-190,30,still(n),{fh:26,w:64,d:54});
         return {B:[tw,b],L:[above(tw,`${T.toFixed(1)}초`,{tone:""}),above(b,`${sa(T).toFixed(2)}g`,{tone:"sun"})],V:[[-190,30,220]]}; }},
      {n:"땅과 선",k:"직접 해보기",h:"땅에 따라 선이 달라져요",
       b:`<p>무른 땅의 선(노랑)은 평평한 구간이 더 높고 길어요. <b>긴 주기 건물</b>도 센 힘을 받아요.</p>`,
       c:S=>ctl(picks("건물 층수","sf",["2층","5층","10층","20층","30층"],S.sf))+`<p>${(()=>{ const n=[2,5,10,20,30][S.sf], T=per(n), a=sa(T), b=sa(T,1); return `${n}층(${T.toFixed(1)}초): 단단한 땅 ${a.toFixed(2)}g, 무른 땅 ${b.toFixed(2)}g. <b>${f1(b/a)}배</b>예요.`; })()}</p>`,
       r:`그래서 설계할 때는 땅을 먼저 조사해요. build나 civil 앱의 흙 이야기가 여기서 쓰여요.`,
       hud:S=>{ const n=[2,5,10,20,30][S.sf]; return [["단단한 땅",sa(per(n)).toFixed(2)+"g",0],["무른 땅",sa(per(n),1).toFixed(2)+"g",1]]; },
       scene:S=>{ const n=[2,5,10,20,30][S.sf], T=per(n), b=board("spec",40,0,{w:380,h:200,curves:[{v:specCurve(0),c:"#7cc4ff"},{v:specCurve(1),c:"#ffc94d"}],mark:[T/4,sa(T,1)/.8],ticks:SPTICK,yl:"가속도 (g)"});
         return {B:[b],L:[above(b,`${n}층 · 무른 땅 ${sa(T,1).toFixed(2)}g`,{tone:"sun"}),under(b,"파랑 단단한 땅 · 노랑 무른 땅")]}; }},
      {n:"정리",k:"개념",h:"땅과 건물의 박자를 비켜요",
       b:`<p>건물 주기와 땅 주기가 가까우면 흔들림이 커져요. 설계할 때는 <b>박자를 비키거나</b>, 커져도 버티게 만들어요.</p>`,
       r:`주기는 지진 뒤에 달라지기도 해요. 금이 가면 뻣뻣함이 줄어 주기가 길어져요.`,
       hud:()=>[["낮고 뻣뻣함","짧은 주기",0],["높고 부드러움","긴 주기",0]],
       scene:()=>{ const a=bld("a",-190,50,swing(3,8,1,0),{fh:28}), b=bld("b",0,0,swing(6,30,1,0),{fh:28,crack:[1,2]}), c=bld("c",180,-50,swing(8,14,1,.5),{fh:28}); return {B:[a,b,c],L:[above(a,"비켜남",{tone:"ok"}),above(b,"박자가 맞음",{tone:"bad"}),above(c,"비켜남",{tone:"ok"})],V:[...room(c,20),[-190,50,220]]}; }}
    ]});
})();

/* ═════════ 3. 건물이 받는 옆힘 ═════════ */
const BASESHEAR=(()=>{
  const CS=[.05,.1,.15,.2,.25,.3], H=3;
  const dist=(W,V)=>{ const wh=W.map((w,i)=>w*(i+1)*H), s=wh.reduce((a,b)=>a+b); return wh.map(x=>V*x/s); };
  const shear=F=>F.map((_,i)=>F.slice(i).reduce((a,b)=>a+b));
  const five=[2000,2000,2000,2000,2000];
  // 층 미끄러짐 = 층 전단력 ÷ 층 강성. weak 층은 강성이 1/4
  const drifts=(weak,fix)=>{ const V=shear(dist(five,2000)), k=seq(5,i=>i===weak?(fix?1:1/6):1); return V.map((v,i)=>v/k[i]/1000); };   // cm
  const cum=(d,s)=>d.reduce((a,x)=>(a.push(f1(a.at(-1)+x*s)),a),[0]);
  const SQ=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
  const tors=e=>1+e*(10+e)/49;
  // 층마다 왼쪽에 붙는 힘 화살표
  const arrows=(b,F,fh,unit,lab)=>{ const B=[], L=[]; F.forEach((f,i)=>{ const len=Math.max(8,f*unit), z=(i+1)*fh-4, x=b.x-len-16; B.push({id:"f"+i,x,y:b.y+b.d-10,z,w:len,d:12,h:9,tone:"sun"}); if(lab) L.push({id:"fl"+i,x:x-34,y:b.y+b.d-4,z:z+4,dy:0,text:lab(f,i),tone:""}); }); return {B,L}; };
  return lesson({id:"base-shear",title:"건물이 받는 옆힘",sub:"지진이 건물을 옆으로 미는 힘을 곱셈으로 어림해 봐요.",legend:EX,key:"밑면 전단력 지진 계수 층별 분배 층 전단력 연층 필로티 비틀림 무게중심 강성중심",
    init:()=>({step:0,t:0,push:1,nf:5,cs:1,V:1500,sel:2,roof:2000,w:0,guess:-1,fix:0,e:2,zone:1,use:0,R:1}),
    enter:S=>{ S.guess=-1; S.fix=0; },
    changed:(S,k)=>{ if(k==="guess") S.fix=0; },
    acts:{other:S=>{ S.w=(S.w+2)%5; S.guess=-1; S.fix=0; }, fixit:S=>{ S.fix=S.fix?0:1; }},
    goals:[["옆힘 = 무게 × 계수",1],["층마다 나눠 걸기",2],["약한 층 찾기",5],["비틀림 알기",6],["계수가 정해지는 법",7]],
    steps:[
      {n:"관성",k:"직접 해보기",h:"땅이 가면 건물은 남으려 해요",
       b:`<p>버스가 출발하면 몸이 뒤로 쏠리죠. 땅이 갑자기 움직이면 건물 윗부분은 그 자리에 남으려 해요. 이게 <b>관성</b>이에요.</p><p>build 앱 ‘지진에 버티기’의 흔들림을 여기서는 힘으로 셈해요.</p>`,
       c:S=>ctl(picks("땅이 갑자기 움직인 쪽","push",["왼쪽 위","오른쪽 아래"],S.push))+`<p>건물은 땅과 <b>반대쪽</b>으로 기우는 것처럼 보여요. 건물 안에서는 옆에서 미는 힘처럼 느껴요.</p>`,
       hud:S=>[["땅",S.push?"→":"←",0],["관성력",S.push?"←":"→",1]],
       scene:S=>{ const s=S.push?1:-1, gx=s*30, off=shape(5).map(v=>f1(gx-s*v*40)), b=bld("b",0,0,off,{fh:34}), g=part("pad","gnd",gx,0,{w:190,d:140,h:14,z:-14,m:"card"}), ga=part("bar","ga",gx,130,{w:90,d:16,h:8,m:"acc"}), fa=part("bar","fa",-s*120,0,{w:80,d:16,h:10,m:"sun",z:150});
         return {B:[g,b,ga,fa],L:[under(ga,S.push?"땅이 오른쪽으로":"땅이 왼쪽으로"),above(fa,"관성력",{tone:"sun"})],V:[[-190,0,200],[190,0,200]]}; }},
      {n:"V=C×W",k:"직접 해보기",h:"무게에 지진 계수를 곱해요",
       b:`<p>바닥에서 건물 전체가 받는 옆힘을 <b>밑면 전단력</b>이라고 해요. 어림식은 <b>V = 지진 계수 × 무게</b>예요.</p>`,
       c:S=>{ const W=S.nf*2000; return ctl(range("층수 (한 층 2,000kN)","nf",S.nf,2,8,1,S.nf+"층","낮게","높게")+range("지진 계수","cs",S.cs,0,5,1,CS[S.cs].toFixed(2),"작게","크게"))+`<p>V = ${CS[S.cs].toFixed(2)} × ${num(W)}kN = <b>${num(CS[S.cs]*W)}kN</b></p>`; },
       r:`1kN은 약 100kg의 무게예요. 계수는 예시, 나라와 기준마다 달라요.`,
       hud:S=>[["무게 W",num(S.nf*2000)+"kN",0],["옆힘 V",num(CS[S.cs]*S.nf*2000)+"kN",1]],
       scene:S=>{ const V=CS[S.cs]*S.nf*2000, b=bld("b",40,0,still(S.nf),{fh:32,w:110,d:80}), len=20+V*.045, a={id:"v",x:b.x-len-10,y:b.y+b.d-14,z:6,w:len,d:20,h:16,tone:"sun"};
         return {B:[a,b],L:[above(b,`W = ${num(S.nf*2000)}kN`,{tone:""}),{id:"vl",x:a.x+len/2,y:a.y+10,z:6,dy:44,text:`V = ${num(V)}kN`,tone:"sun"}],V:[[-270,30,0],[100,0,290]]}; }},
      {n:"층별 분배",k:"직접 해보기",h:"위층일수록 더 큰 힘을 받아요",
       b:`<p>채찍 끝이 크게 움직이듯 위층이 더 크게 흔들려요. 그래서 V를 <b>무게 × 높이</b>의 비율로 층에 나눠요.</p>`,
       c:S=>ctl(range("밑면 전단력 V","V",S.V,500,3000,250,num(S.V)+"kN","작게","크게"))+`<p>층 무게가 같으면 1:2:3:4:5로 나눠요. 합이 15이니 5층은 ${num(S.V)} × 5÷15 = <b>${num(S.V/3)}kN</b>이에요.</p>`,
       r:`낮고 고른 건물에 쓰는 간단한 방법이에요. 높거나 모양이 복잡하면 흔들림을 따로 해석해요.`,
       hud:S=>[["1층 힘",num(S.V/15)+"kN",0],["5층 힘",num(S.V/3)+"kN",1]],
       scene:S=>{ const F=dist(five,S.V), b=bld("b",90,-30,still(5),{fh:40,w:100}), a=arrows(b,F,40,.14,(f,i)=>`${i+1}층 ${num(f)}`); return {B:[b,...a.B],L:a.L,V:[[-190,0,30],[-150,0,240]]}; }},
      {n:"층 전단력",k:"직접 해보기",h:"아래층은 위의 힘을 다 받아요",
       b:`<p>목말을 탄 사람이 늘수록 맨 아래가 힘들죠. 한 층이 버티는 <b>층 전단력</b>은 그 층부터 위의 힘을 모두 더한 값이에요.</p>`,
       c:S=>{ const F=dist(five,1500), s=S.sel; return ctl(range("살펴볼 층","sel",s,1,5,1,s+"층","1층","5층"))+`<p>${F.slice(s-1).map(f=>num(f)).reverse().join(" + ")}${s<5?" = ":" → "}<b>${num(shear(F)[s-1])}kN</b></p>`; },
       r:`힘은 위가 크지만 층 전단력은 아래가 커요. 그래서 아래층 기둥과 벽이 더 튼튼해야 해요.`,
       hud:S=>[["살펴본 층",S.sel+"층",0],["층 전단력",num(shear(dist(five,1500))[S.sel-1])+"kN",1]],
       scene:S=>{ const V=shear(dist(five,1500)), b=bld("b",-110,0,still(5),{fh:36,hl:S.sel}), B=[b], L=[];
         V.forEach((v,i)=>{ const h=10, len=v*.13; B.push({id:"q"+i,x:30,y:-10,z:i*36+8,w:len,d:20,h:16,tone:i+1===S.sel?"sun":i+1>S.sel?"acc":""}); if(i+1===S.sel) L.push({id:"ql",x:30+len+40,y:0,z:i*36+16,dy:0,text:`${num(v)}kN`,tone:"sun"}); });
         return {B,L:[above(b,`${S.sel}층`,{tone:""}),...L],V:[[290,0,0]]}; }},
      {n:"무게 줄이기",k:"직접 해보기",h:"가벼우면 힘도 작아져요",
       b:`<p>옆힘은 무게에서 나와요. 특히 <b>높은 곳의 무게</b>는 건물을 넘어뜨리는 힘(전도 모멘트)을 크게 만들어요.</p>`,
       c:S=>ctl(range("꼭대기 층 무게","roof",S.roof,1000,4000,500,num(S.roof)+"kN","가볍게","무겁게"))+`<p>${S.roof>2000?"옥상에 무거운 설비를 올리면 아래층까지 모두 부담이 늘어요.":S.roof<2000?"지붕을 가볍게 하면 옆힘과 넘어뜨리는 힘이 함께 줄어요.":"다른 층과 같은 무게예요. 옮겨 보세요."}</p>`,
       r:`계수 0.15, 층 높이 3m로 계산했어요. 무거운 기와지붕이나 옥상 물탱크를 따져 보는 까닭이에요.`,
       hud:S=>{ const W=[2000,2000,2000,2000,S.roof], V=.15*(8000+S.roof), M=dist(W,V).reduce((a,f,i)=>a+f*(i+1)*H,0); return [["옆힘 V",num(V)+"kN",1],["넘어뜨리는 힘",num(M)+"kN·m",1]]; },
       scene:S=>{ const W=[2000,2000,2000,2000,S.roof], F=dist(W,.15*(8000+S.roof)), b=bld("b",90,-30,still(5),{fh:36,w:100}), a=arrows(b,F,36,.16), k=S.roof/4000, load=part("pack","load",90,-30,{w:30+k*60,d:24+k*40,h:14+k*46,m:"card",z:b.h});
         return {B:[b,...a.B,load],L:[above(load,`꼭대기 ${num(S.roof)}kN`,{tone:"sun"}),{id:"tf",x:a.B[4].x-44,y:a.B[4].y,z:a.B[4].z,dy:0,text:`${num(F[4])}kN`,tone:""}],V:[[-150,0,240],[90,-30,270]]}; }},
      {n:"약한 층",k:"직접 해보기",h:"약한 층 하나에 몰려요",
       b:`<p><b>필로티</b>처럼 한 층만 약하면 변형이 그 층에 몰려요. 이를 <b>연층</b>이라고 해요.</p>`,
       c:S=>ctl(picks("가장 많이 밀릴 층은?","guess",["1층","2층","3층","4층","5층"],S.guess)+PLAY()+(S.guess===S.w&&!S.fix?act("fixit","약한 층 보강",1):act("other","다른 건물",1)))+`<p>${S.guess<0?"벽이 빠진 층을 찾아 골라 보세요.":S.guess===S.w?`맞아요. ${S.w+1}층이 ${f1(drifts(S.w,S.fix)[S.w])}cm 밀려요.`:`아니에요. 벽 없이 기둥만 있는 층을 보세요.`}</p>`,
       r:`2017년 포항 지진 때 필로티 기둥이 크게 부서진 건물이 있었어요.`,
       hud:S=>{ const d=drifts(S.w,S.fix); return S.guess===S.w?[["가장 큰 층 밀림",f1(Math.max(...d))+"cm",1],["지붕 밀림",f1(d.reduce((a,b)=>a+b))+"cm",0]]:[["약한 층","찾아보세요",1]]; },
       scene:S=>{ const d=drifts(S.w,S.fix), c=Math.cos(TAU*S.t/.8), off=cum(d,c*4), bad=!S.fix, found=S.guess===S.w, b=bld("b",0,0,off,{fh:38,w:110,d:80,weak:bad?S.w+1:0,brace:seq(5,i=>i===S.w&&S.fix?1:0),crack:bad&&found?[S.w+1]:[]});
         return {B:[b],L:[above(b,S.fix?"보강했어요":found?`${S.w+1}층이 약해요`:"어느 층일까요?",{tone:S.fix?"ok":found?"bad":"sun"})],V:room(b,70).concat([[-150,0,0],[150,0,0]])}; }},
      {n:"비틀림",k:"직접 해보기",h:"중심이 어긋나면 돌아요",
       b:`<p>힘은 <b>무게중심</b>에 걸리고, 건물은 벽이 몰린 <b>강성중심</b>을 축으로 돌아요.</p>`,
       c:S=>ctl(range("두 중심의 거리","e",S.e,0,4,1,S.e+"m","겹침","멀리")+PLAY())+`<p>${S.e?`벽에서 먼 끝은 돌지 않을 때의 <b>${tors(S.e).toFixed(1)}배</b> 움직여요. 그쪽 기둥이 먼저 힘들어요.`:"두 중심이 겹치면 돌지 않고 곧게 밀려요."}</p>`,
       r:`폭 20m 모형 값이에요. 벽은 되도록 양쪽에 고르게 둬요.`,
       hud:S=>[["비트는 힘",num(1000*S.e)+"kN·m",1],["먼 끝 움직임",tors(S.e).toFixed(1)+"배",0]],
       scene:S=>{ const c=Math.cos(TAU*S.t/1.2), th=S.e*.055*c, rx=-S.e*11, u=16*c, rot=(x,y)=>[rx+(x-rx)*Math.cos(th)-y*Math.sin(th), u+(x-rx)*Math.sin(th)+y*Math.cos(th)];
         const [mx,my]=rot(0,0), [kx,ky]=rot(rx,0), B=[{id:"plate",x:mx-110,y:my-75,z:80,w:220,d:150,h:14,p:SQ,axis:"z",rot:th}];
         [[-100,-65],[100,-65],[-100,65],[100,65]].forEach(([x,y],i)=>{ const [a,b]=rot(x,y); B.push(part("bar","post"+i,a,b,{w:14,d:14,h:80,m:"steel"})); });
         const [wx,wy]=rot(rx-(S.e?36:0),0); B.push({...part("bar","wall",wx,wy,{w:18,d:80,h:80,m:"navy"}),x:wx-9,y:wy-40});
         const M=part("bar","mc",mx,my,{w:18,d:18,h:10,m:"sun",z:94}), K=part("bar","kc",kx,ky,{w:18,d:18,h:S.e?18:4,m:"bad",z:94}), F={id:"fa",x:mx-8,y:my-175,z:96,w:16,d:80,h:10,tone:"sun"};
         const L=S.e>=2?[above(M,"무게중심",{tone:"sun"}),under(K,"강성중심",{tone:"bad",dy:30})]:[above(M,S.e?"두 중심":"두 중심이 겹쳐요",{tone:"sun"})];
         return {B:[...B,M,K,F],L:[...L,{id:"ft",x:mx,y:my-190,z:100,dy:-22,text:"미는 힘",tone:""}],V:[[-150,-200,100],[150,110,0],[-150,110,0]]}; }},
      {n:"지진 계수",k:"직접 해보기",h:"계수는 어디서 올까요?",
       b:`<p>지역의 흔들림 × 용도의 <b>중요도</b> ÷ 뼈대의 <b>끈기(R)</b>로 어림해 볼게요. W는 10,000kN이에요.</p>`,
       c:S=>{ const z=[.2,.4,.6][S.zone], I=[1,1.5][S.use], R=[3,8][S.R], C=z*I/R; return ctl(picks("지역의 흔들림","zone",["약함","보통","강함"],S.zone)+picks("용도","use",["일반","병원"],S.use)+picks("뼈대","R",["덜 끈질김","끈질김"],S.R))+`<p>${z} × ${I} ÷ ${R} = <b>${C.toFixed(3)}</b></p>`; },
       legend:"크게 줄인 예시 식이에요. 나라와 기준마다 달라요. 실제 설계에 쓰지 마세요.",
       hud:S=>{ const C=[.2,.4,.6][S.zone]*[1,1.5][S.use]/[3,8][S.R]; return [["지진 계수",C.toFixed(3),0],["옆힘 V",num(C*10000)+"kN",1]]; },
       scene:S=>{ const C=[.2,.4,.6][S.zone]*[1,1.5][S.use]/[3,8][S.R], b=bld("b",-120,0,still(4),{fh:34,brace:S.R?[0,0,0,0]:[3,3,3,3]}), bar=part("bar","v",110,0,{w:70,d:60,h:8+C*620,m:"sun",grow:1}), base=part("pad","bp",110,0,{w:110,d:100,h:4,z:-4});
         return {B:[b,base,bar],L:[above(b,S.use?"병원":"일반 건물",{tone:""}),above(bar,`V = ${num(C*10000)}kN`,{tone:"sun"})],V:[[110,0,210]]}; }}
    ]});
})();

/* ═════════ 4. 부서지지 않고 버티는 설계 ═════════ */
const DUCTILE=(()=>{
  // 힘-변형 곡선(가로 0~10, 세로 0~1). 취성: 2.4에서 끊겨요. 연성: 1.6에서 항복하고 9까지 버텨요
  const brit=x=>x<=2.4?x/2.4:0, duct=x=>x<=1.6?x/2.4:x<=9?.667+(x-1.6)*.01:0;
  const curve=f=>seq(101,i=>f(i/10)*.82);
  const area=(f,x)=>{ let a=0; for(let v=.005;v<x;v+=.01) a+=f(v)*.01; return a; };
  const SYS=[["모멘트 골조",[1.6,1.4,1.1,.7],[0,0,0,0],"기둥과 보를 단단히 이어요"],["가새 골조",[.6,.55,.45,.3],[1,1,1,1],"대각선 막대가 옆힘을 받아요"],["벽식",[.2,.22,.2,.18],[3,3,3,3],"벽이 옆힘을 받아요"]];
  const NEED=["넓은 창과 자유로운 방","뼈대를 덜 밀리게, 재료는 적게","방이 정해진 아파트, 적은 흔들림"];
  const off=(d,s)=>d.reduce((a,x)=>(a.push(f1(a.at(-1)+x*s)),a),[0]);
  const LIM=[["일반 건물",1/50],["중요한 건물",1/100]];
  const dmgOf=q=>q<=3?0:q<=6?1:2;
  return lesson({id:"ductile-design",title:"부서지지 않고 버티는 설계",sub:"큰 지진에는 다치더라도 무너지지 않게 만들어요.",legend:EX,key:"연성 취성 강기둥 약보 띠철근 모멘트 골조 가새 전단벽 에너지 흡수 층간 변위",
    init:()=>({step:0,t:0,q:5,push:6,en:6,first:0,gap:200,need:0,sys:-1,dr:4,use:0,sec:4}),
    goals:[["연성과 취성 구별",1],["곡선 아래 넓이",2],["강한 기둥 약한 보",3],["띠철근의 일",4],["허용 변형과 대피",6]],
    steps:[
      {n:"목표",k:"직접 해보기",h:"다쳐도 무너지지는 않게",
       b:`<p>아주 큰 지진까지 금 하나 없이 버티려면 건물이 지나치게 비싸져요. 그래서 지진 크기에 따라 <b>목표를 다르게</b> 잡아요.</p>`,
       c:S=>ctl(range("지진의 세기","q",S.q,1,9,1,["약함","보통","아주 큼"][dmgOf(S.q)],"약하게","세게"))+`<p>${["<b>멀쩡하게</b> 쓰는 것이 목표예요.","조금 다쳐도 <b>고쳐서 쓰는</b> 것이 목표예요.","크게 다쳐도 <b>무너지지 않아</b> 사람이 나올 수 있는 것이 목표예요."][dmgOf(S.q)]}</p>`,
       r:`이런 생각을 성능 기반 설계라고 해요. 병원처럼 중요한 건물은 목표를 더 높게 잡아요.`,
       hud:S=>[["건물 상태",["멀쩡함","금이 감","크게 손상"][dmgOf(S.q)],1],["서 있나","서 있어요",0]],
       scene:S=>{ const k=dmgOf(S.q), o=shape(4).map(v=>f1(v*S.q*6)), b=bld("b",0,0,o,{fh:40,w:100,d:76,crack:[[],[1,2],[1,2,3,4]][k]}), p=part("crowd","pp",-210,60,{n:5,w:100,d:80});
         return {B:[p,b],L:[above(b,["멀쩡","고쳐 쓰기","무너지지 않기"][k],{tone:["ok","sun","bad"][k]})],V:room(b,60).concat([[190,0,0]])}; }},
      {n:"연성·취성",k:"직접 해보기",h:"뚝 부러지느냐, 버티며 휘느냐",
       b:`<p>분필은 조금 휘면 뚝 부러져요. 철사는 휜 채로도 버텨요. 이렇게 늘어나며 버티는 성질이 <b>연성</b>, 뚝 끊기는 게 <b>취성</b>이에요.</p>`,
       c:S=>ctl(range("옆으로 민 거리","push",S.push,0,10,1,S.push+"cm","0","10cm"))+`<p>${S.push<=1?"둘 다 아직 멀쩡해요.":S.push<=2?"연성 기둥은 <b>항복</b>(늘어나기 시작)했고, 취성 기둥은 버티고 있어요.":S.push<=9?"취성 기둥은 끊겼어요. 연성 기둥은 힘을 거의 그대로 받쳐요.":"연성 기둥도 한계를 넘었어요. 끝없이 버티지는 않아요."}</p>`,
       r:`더 세도 뚝 끊기면 위험해요. 철근은 연성, 콘크리트만은 취성에 가까워요.`,
       hud:S=>[["취성이 받치는 힘",num(brit(S.push)*100)+"%",0],["연성이 받치는 힘",num(duct(S.push)*100)+"%",1]],
       scene:S=>{ const p=S.push, B=[], L=[];
         [["취성",-200,brit,2.4],["연성",-40,duct,9]].forEach(([name,x,f,lim],i)=>{ const broke=p>lim, b=bld("c"+i,x,i?-30:60,[0,broke?40:f1(p*3.6)],{fh:90,w:70,d:56,open:1,weak:broke?1:0,crack:broke?[1]:[]}); B.push(b); L.push(above(b,broke?name+" 끊김":name,{tone:broke?"bad":"ok"})); });
         const g=board("cv",190,-40,{w:220,h:170,curves:[{v:curve(brit),c:"#ff6b57"},{v:curve(duct),c:"#5fe08a"}],mark:[p/10,duct(p)*.82],ticks:[[0,"0"],[.5,"5"],[1,"10cm"]],yl:"받치는 힘"});
         return {B:[...B,g],L}; }},
      {n:"에너지",k:"직접 해보기",h:"곡선 아래 넓이가 버틴 양",
       b:`<p>힘 × 움직인 거리가 <b>에너지</b>예요. 그래프에서는 곡선 아래 <b>넓이</b>예요. 넓을수록 지진 에너지를 많이 받아 내요.</p>`,
       c:S=>{ const a=area(brit,S.en), b=area(duct,S.en); return ctl(range("민 거리","en",S.en,1,9,1,S.en+"cm","1cm","9cm"))+`<p>연성의 넓이는 취성의 <b>${f1(b/a)}배</b>예요. ${S.en<=2?"아직은 두 넓이가 비슷해요.":"취성은 끊긴 뒤로 넓이가 늘지 않아요."}</p>`; },
       r:`지진은 건물을 좌우로 여러 번 흔들어요. 실제로는 오갈 때마다 그리는 고리의 넓이를 봐요.`,
       hud:S=>[["취성의 넓이",f1(area(brit,S.en))+"",0],["연성의 넓이",f1(area(duct,S.en))+"",1]],
       scene:S=>{ const mk=(id,x,y,f,c,name)=>{ const g=board(id,x,y,{w:250,h:180,curves:[{v:curve(f),c}],area:0,upto:S.en/10,ticks:[[0,"0"],[1,"10cm"]],yl:name}); return g; }, a=mk("a1",-150,60,brit,"#ff6b57","취성"), b=mk("a2",150,-70,duct,"#5fe08a","연성");
         return {B:[a,b],L:[under(a,`넓이 ${f1(area(brit,S.en))}`,{tone:"bad"}),under(b,`넓이 ${f1(area(duct,S.en))}`,{tone:"ok"})]}; }},
      {n:"약한 곳",k:"직접 해보기",h:"강한 기둥, 약한 보",
       b:`<p>어디가 먼저 휠지 설계로 정해요. 그 자리를 <b>소성 힌지</b>라고 해요. 빨간 점이 힌지예요. 둘을 비교해 보세요.</p>`,
       c:S=>ctl(picks("먼저 항복하게 할 곳","first",["보","기둥"],S.first)+PLAY())+`<p>${S.first?"1층 기둥에 힌지가 몰려 <b>한 층만 주저앉을</b> 위험이 커요.":"힌지가 여러 층 보에 퍼져요. 에너지를 <b>여러 곳에서</b> 나눠 먹어요."}</p>`,
       r:`그래서 기둥을 보보다 세게 만드는 규칙을 둬요. 기둥이 무너지면 그 위가 모두 위험하기 때문이에요.`,
       hud:S=>[["힌지 수 (앞면)",S.first?"4곳":"10곳",1],["1층이 밀린 거리",S.first?"31cm":"9cm",0]],
       scene:S=>{ const c=Math.cos(TAU*S.t/1.4), d=S.first?[31,2,1.5,1]:[9,10,9,8], b=bld("b",0,0,off(d,c*1.5),{fh:42,w:120,d:80,hinge:S.first?"col":"beam",brace:[0,0,0,0]});
         return {B:[b],L:[above(b,S.first?"한 층에 몰림":"고르게 나눔",{tone:S.first?"bad":"ok"})],V:room(b,80).concat([[-160,0,0],[160,0,0]])}; }},
      {n:"띠철근",k:"직접 해보기",h:"콘크리트를 꽉 묶어 둬요",
       b:`<p>세로 철근을 감싸는 <b>띠철근</b>은 통을 조인 테 같아요. 콘크리트가 터져 나가지 않고, 세로 철근이 휘지 않게 해요.</p>`,
       c:S=>ctl(range("띠철근 간격","gap",S.gap,50,300,50,S.gap+"mm","촘촘히","듬성듬성"))+`<p>${S.gap<=100?"촘촘해서 속 콘크리트가 갇혀 있어요. 금이 가도 오래 버텨요.":S.gap<=200?"사이가 벌어지면서 세로 철근이 밖으로 휘기 시작해요.":"듬성해서 철근이 크게 휘고 콘크리트가 쏟아질 수 있어요."}</p>`,
       r:`지진에 버티는 기둥은 위아래 끝부분의 띠를 더 촘촘히 감고, 띠 끝은 갈고리로 걸어요.`,
       hud:S=>[["띠 간격",S.gap+"mm",0],["갇힘 정도",S.gap<=100?"좋음":S.gap<=200?"보통":"나쁨",1]],
       scene:S=>{ const g=gear("rc",0,0,{kind:"rc",w:110,d:100,h:230,gap:S.gap*.36+6,dmg:Math.max(0,(S.gap-50)/250)});
         return {B:[g],L:[above(g,S.gap<=100?"단단히 갇힘":S.gap<=200?"조금 벌어짐":"터져 나감",{tone:S.gap<=100?"ok":S.gap<=200?"sun":"bad",dy:-40})],V:[[-180,0,0],[180,0,0],[0,0,300]]}; }},
      {n:"뼈대 고르기",k:"직접 해보기",h:"뼈대 셋을 짝지어 봐요",
       b:`<p>옆힘을 받는 방식은 크게 <b>모멘트 골조</b>, <b>가새</b>, <b>벽</b>이에요. 원하는 것에 맞는 뼈대를 골라 보세요.</p>`,
       c:S=>ctl(picks("원하는 것","need",["넓은 창","적은 재료","아파트"],S.need)+picks("어울리는 뼈대","sys",SYS.map(a=>a[0]),S.sys))+`<p>${NEED[S.need]}. ${S.sys<0?"뼈대를 골라 보세요.":S.sys===S.need?`<b>잘 맞아요.</b> ${SYS[S.sys][3]}.`:`다른 것이 더 나아요. ${SYS[S.sys][3]}.`}</p>`,
       r:`섞어 쓰기도 해요. 벽은 덜 밀리지만 방을 바꾸기 어려워요.`,
       hud:S=>S.sys<0?[["뼈대","골라 보세요",1]]:[["지붕 밀림",f1(SYS[S.sys][1].reduce((a,b)=>a+b))+"cm",1],["뼈대",SYS[S.sys][0],0]],
       scene:S=>{ const B=[], L=[]; SYS.forEach(([name,d,br],i)=>{ const b=bld("s"+i,(i-1)*185,(1-i)*45,off(d,9),{fh:34,w:90,d:66,brace:br}); B.push(b); L.push(above(b,name,{tone:S.sys===i?(i===S.need?"ok":"bad"):"mute"})); });
         return {B,L,V:[[-260,45,0],[260,-45,0]]}; }},
      {n:"허용 변형",k:"직접 해보기",h:"층이 밀려도 되는 한도",
       b:`<p>위층과 아래층이 어긋난 거리를 층 높이로 나눈 값이 <b>층간 변위비</b>예요. 너무 크면 벽과 창, 기둥이 다쳐요.</p>`,
       c:S=>{ const [name,l]=LIM[S.use], r=S.dr/300; return ctl(range("한 층이 밀린 거리 (층 높이 3m)","dr",S.dr,1,9,1,S.dr+"cm","조금","많이")+picks("건물","use",LIM.map(a=>a[0]),S.use))+`<p>${S.dr} ÷ 300 = 1/${num(300/S.dr)}. ${name} 한도 ${f1(300*l)}cm를 ${r<=l+1e-9?"<b>넘지 않아요.</b>":"<b>넘었어요.</b> 뼈대를 더 뻣뻣하게 해야 해요."}</p>`; },
       r:`한도 값은 ${EXN} 실제 설계에 쓰지 마세요.`,
       hud:S=>[["층간 변위비","1/"+num(300/S.dr),0],["한도 (예시)",S.use?"1/100":"1/50",1]],
       scene:S=>{ const lim=300*LIM[S.use][1], over=S.dr>lim+1e-9, b=bld("b",-30,0,[0,f1(S.dr*5.5)],{fh:120,w:150,d:90,crack:over?[1]:[]}), ruler=part("bar","lim",-30-75+4+lim*5.5,80,{w:6,d:6,h:126,m:"bad"});
         return {B:[b,ruler],L:[above(b,over?"한도 초과":"한도 안",{tone:over?"bad":"ok"}),under(ruler,`한도 ${f1(lim)}cm`,{tone:"bad"})],V:[[-200,0,0],[170,0,160]]}; }},
      {n:"대피 시간",k:"직접 해보기",h:"끈질기면 나올 시간이 생겨요",
       b:`<p>연성의 가장 큰 선물은 <b>시간과 신호</b>예요. 금이 가고 기울면서 버티는 동안 사람이 밖으로 나올 수 있어요.</p>`,
       c:S=>ctl(range("흔들리기 시작한 뒤","sec",S.sec,0,10,1,S.sec+"번 흔들림","처음","10번"))+`<p>${S.sec<3?"둘 다 아직 서 있어요.":S.sec<10?"취성 건물은 주저앉았어요. 연성 건물은 금이 갔지만 서 있어요.":"연성 건물도 오래 흔들리면 손상이 쌓여요. 흔들림이 멈추면 바로 나와요."}</p>`,
       r:`흔들리는 동안에는 탁자 밑에서 머리를 지키고, 멈춘 뒤 계단으로 나와요. 승강기는 쓰지 않아요.`,
       hud:S=>[["취성 건물",S.sec<3?"서 있음":"무너짐",0],["연성 건물",S.sec<3?"서 있음":"금 감, 서 있음",1]],
       scene:S=>{ const fell=S.sec>=3, a=fell?bld("a",-130,50,[0,50],{fh:36,w:110,d:80,crack:[1],weak:0}):bld("a",-130,50,swing(4,S.sec*5,1,0),{fh:36}), b=bld("b",120,-40,swing(4,6+S.sec*3,1,0),{fh:36,crack:S.sec>=7?[1,2,3]:S.sec>=3?[1,2]:[]}), p=part("crowd","pp",190,80,{n:Math.max(1,S.sec),w:90,d:70});
         const B=[a,b,p]; if(fell) for(let i=0;i<5;i++) B.push(part("pack","rub"+i,-210+i*34,120+(i%2)*26,{w:30,d:26,h:16,m:"off"}));
         return {B,L:[above(a,fell?"주저앉음":"취성",{tone:fell?"bad":"mute"}),above(b,"연성",{tone:"ok"}),under(p,"대피하는 사람")],V:[[-130,50,190]]}; }}
    ]});
})();

/* ═════════ 5. 면진: 땅과 건물 떼어놓기 ═════════ */
const ISOLATE=(()=>{
  const disp=(T,k=1,soil=0)=>sa(T,soil)*k*G*(T/TAU)**2*100;   // cm
  const KS=[1,1.5,2], TF=.5, iso=(T,off,gx,extra={})=>bld("b",0,0,off,{fh:30,w:110,d:80,iso:1,gx,...extra});
  const USE=[["병원",1,"지진 직후에도 수술을 이어야 해요. <b>잘 맞아요.</b>"],["박물관",1,"전시품이 넘어지면 되살리기 어려워요. <b>잘 맞아요.</b>"],["창고",0,"안의 물건이 튼튼하면 다른 방법이 더 쌀 수 있어요. <b>따져 봐야 해요.</b>"],["초고층",0,"원래 주기가 길어 얻는 것이 적어요. <b>대개 어려워요.</b>"]];
  const run_=(S,A,T)=>f1(A*Math.cos(TAU*S.t/T));
  return lesson({id:"base-isolation",title:"면진: 땅과 건물 떼어놓기",sub:"건물 밑에 부드러운 받침을 넣어 흔들림을 덜 올려보내요.",legend:EX,key:"면진 적층 고무 받침 납 주기 변위 이격 병원 박물관",
    init:()=>({step:0,t:0,on:1,sh:8,Ti:25,T2:5,mag:0,gap:20,use:0,soil:0,fl:0}),
    goals:[["받침이 하는 일",0],["주기를 늘리면 힘이 줄어요",2],["바닥 이동량 계산",4],["필요한 틈",5],["알맞은 곳과 어려운 곳",7]],
    steps:[
      {n:"떼어놓기",k:"직접 해보기",h:"받침 위에 건물을 올려요",
       b:`<p>수레 위의 컵은 수레를 살짝 밀 때보다 탁자에 붙어 있을 때 덜 흔들릴까요? 건물 밑에 옆으로 부드러운 받침을 넣는 게 <b>면진</b>이에요.</p>`,
       c:S=>ctl(picks("건물 밑","on",["땅에 고정","면진 받침"],S.on)+PLAY())+`<p>${S.on?"받침이 크게 움직이고, 건물은 <b>거의 제자리에서 한 덩어리로</b> 있어요.":"땅의 흔들림이 그대로 들어와 층마다 다르게 휘어요."}</p>`,
       r:`지진에 버티는 방법이 내진이라면, 면진은 흔들림이 덜 올라오게 하는 방법이에요.`,
       hud:S=>[["받침",S.on?"있음":"없음",0],["층끼리 어긋남",S.on?"작아요":"커요",1]],
       scene:S=>{ const gx=run_(S,24,.6), c=Math.cos(TAU*S.t/.6), b=S.on?iso(2.5,shape(5).map(v=>f1(v*-2*c)),gx):bld("b",0,0,shape(5).map(v=>f1(gx+v*36*c)),{fh:30,w:110,d:80}), g=part("pad","gnd",gx,0,{w:200,d:150,h:14,z:-14,m:"card"});
         return {B:[g,b],L:[above(b,S.on?"면진":"고정",{tone:S.on?"ok":"bad"})],V:room(b,70).concat([[-170,0,0],[170,0,0],[0,0,230]])}; }},
      {n:"받침 속",k:"직접 해보기",h:"고무와 철판을 번갈아 쌓아요",
       b:`<p>철판 사이의 얇은 고무는 위아래로는 잘 눌리지 않고 <b>옆으로는 잘 밀려요</b>. 가운데 <b>납</b> 기둥은 휘며 에너지를 먹어요.</p>`,
       c:S=>ctl(range("옆으로 민 거리","sh",S.sh,-20,20,2,S.sh+"cm","왼쪽","오른쪽"))+`<p>${Math.abs(S.sh)<1?"제자리예요. 건물 무게를 단단히 받치고 있어요.":`${Math.abs(S.sh)}cm 밀려도 건물 무게를 받쳐요. 고무는 힘을 빼면 <b>제자리로</b> 돌아오려 해요.`}</p>`,
       r:`이런 받침을 납 고무받침(LRB)이라고 해요. 미끄러지는 판을 쓰는 받침도 있어요.`,
       hud:S=>[["옆으로",S.sh+"cm",1],["위아래","거의 안 눌림",0]],
       scene:S=>{ const s=S.sh*4, g=gear("iso",0,0,{kind:"iso",w:150,d:150,h:130,shift:s}), load=part("pack","load",s,0,{w:110,d:110,h:56,m:"card",z:130,text:"건물 무게"});
         return {B:[g,load],L:[above(load,"위에서 누르는 힘",{tone:""}),under(g,"고무 + 철판 + 납",{dy:100})],V:[[-190,0,0],[190,0,0],[0,0,260]]}; }},
      {n:"주기 늘리기",k:"직접 해보기",h:"부드러울수록 느리게 흔들려요",
       b:`<p>2장에서처럼 <b>T = 2π√(m÷k)</b>예요. 받침이 부드러우면 k가 작아져 주기 T가 길어져요.</p>`,
       c:S=>ctl(range("면진 건물의 주기","Ti",S.Ti,10,40,5,(S.Ti/10).toFixed(1)+"초","단단한 받침","부드러운 받침")+PLAY())+`<p>고정했을 때 0.5초였던 5층 건물이 <b>${(S.Ti/10).toFixed(1)}초</b>가 됐어요. 옆으로 버티는 k가 약 1/${num((S.Ti/10/TF)**2)}이 된 셈이에요.</p>`,
       r:`면진 건물은 주기를 흔히 2~4초 안팎으로 잡아요. 지진의 센 박자에서 멀어지려는 거예요.`,
       hud:S=>[["고정 주기","0.5초",0],["면진 주기",(S.Ti/10).toFixed(1)+"초",1]],
       scene:S=>{ const T=S.Ti/10, d=disp(T)*3, c=Math.cos(TAU*S.t/T), b=iso(T,shape(5).map(v=>f1(d*c+v*3*c)),0);
         return {B:[b],L:[above(b,`${T.toFixed(1)}초`,{tone:"sun"})],V:room(b,70).concat([[-170,0,0],[170,0,0],[0,0,230]])}; }},
      {n:"힘 줄이기",k:"직접 해보기",h:"스펙트럼에서 읽어 봐요",
       b:`<p>앞 레슨의 <b>응답 스펙트럼</b>을 다시 봐요. 주기를 오른쪽으로 옮기면 받는 가속도가 내려가요.</p>`,
       c:S=>{ const T=S.T2/10, r=sa(T)/sa(TF); return ctl(range("건물의 주기","T2",S.T2,5,40,5,T.toFixed(1)+"초","고정 0.5초","4초"))+`<p>${sa(TF).toFixed(2)}g → <b>${sa(T).toFixed(2)}g</b>. 옆힘이 ${r>.99?"아직 그대로예요.":`처음의 <b>${num(r*100)}%</b>예요.`}</p>`; },
       r:`V = 계수 × 무게이니, 가속도가 줄면 옆힘도 같은 비율로 줄어요. 값은 ${EXN}`,
       hud:S=>[["받는 가속도",sa(S.T2/10).toFixed(2)+"g",1],["옆힘",num(sa(S.T2/10)/sa(TF)*100)+"%",0]],
       scene:S=>{ const T=S.T2/10, b=board("spec",40,0,{w:380,h:200,curves:[{v:specCurve(0),c:"#7cc4ff"}],area:0,upto:T/4,mark:[T/4,sa(T)/.8],ticks:SPTICK,yl:"가속도 (g)"});
         return {B:[b],L:[above(b,`${T.toFixed(1)}초 → ${sa(T).toFixed(2)}g`,{tone:"sun"})]}; }},
      {n:"바닥 이동",k:"직접 해보기",h:"대신 받침은 크게 움직여요",
       b:`<p>공짜는 아니에요. 움직이는 거리는 <b>가속도 × (T ÷ 2π)²</b>로 어림해요. 주기가 길수록 멀리 가요.</p>`,
       c:S=>{ const T=S.Ti/10, k=KS[S.mag]; return ctl(range("면진 주기","Ti",S.Ti,10,40,5,T.toFixed(1)+"초","짧게","길게")+picks("지진의 세기","mag",["기본","1.5배","2배"],S.mag))+`<p>${(sa(T)*k*G).toFixed(2)}m/s² × (${T.toFixed(1)}÷6.28)² = <b>${num(disp(T,k))}cm</b></p>`; },
       r:`받침을 지나는 수도관, 가스관, 전선은 이만큼 늘어나도 끊기지 않는 이음을 써요.`,
       hud:S=>[["옆힘 가속도",(sa(S.Ti/10)*KS[S.mag]).toFixed(2)+"g",0],["받침 이동",num(disp(S.Ti/10,KS[S.mag]))+"cm",1]],
       scene:S=>{ const d=disp(S.Ti/10,KS[S.mag]), x=f1(d*2.6), b=iso(2,shape(5).map(v=>f1(x+v*2)),0), mark=part("bar","zero",-52,70,{w:6,d:6,h:40,m:"steel"});
         return {B:[b,mark],L:[above(b,`${num(d)}cm 이동`,{tone:"sun"}),under(mark,"처음 자리")],W:[{p:[[-55,40,2],[-55+x,40,2]],tone:"bad",arrow:1,over:1}],V:[[-160,0,0],[200,0,0],[0,0,230]]}; }},
      {n:"둘레 틈",k:"직접 해보기",h:"부딪히지 않게 틈을 둬요",
       b:`<p>건물이 움직일 자리에 <b>틈</b>이 있어야 해요. 주기 2.5초, 기본의 2배인 지진으로 확인해 볼게요.</p>`,
       c:S=>{ const d=disp(2.5,2); return ctl(range("둘레의 틈","gap",S.gap,5,45,5,S.gap+"cm","좁게","넓게")+PLAY())+`<p>예상 이동은 ${num(d)}cm예요. ${S.gap<d?"<b>옹벽에 부딪혀요.</b> 면진 효과를 잃고 충격을 받아요.":S.gap<d*1.25?"닿지는 않지만 여유가 거의 없어요.":"<b>여유 있게 지나가요.</b>"}</p>`; },
       r:`틈은 덮개로 가려요. 화분이나 창고를 놓아 막으면 안 돼요.`,
       hud:S=>[["예상 이동",num(disp(2.5,2))+"cm",0],["틈",S.gap+"cm",1]],
       scene:S=>{ const d=disp(2.5,2), lim=Math.min(d,S.gap), x=f1(Math.max(-lim,Math.min(lim,d*Math.cos(TAU*S.t/2.5)))*2.2), hit=S.gap<d, b=iso(2.5,shape(5).map(v=>f1(x+v*2)),0,{crack:hit?[1]:[]}), wx=55+S.gap*2.2;
         const wr={id:"wr",x:wx+8,y:-50,z:0,w:22,d:100,h:52,tone:"dark"}, wl={id:"wl",x:-wx-30,y:-50,z:0,w:22,d:100,h:52,tone:"dark"};
         return {B:[wl,b,wr],L:[above(b,hit?"쿵! 부딪힘":"안 닿음",{tone:hit?"bad":"ok"}),{id:"wt",x:wx+19,y:50,z:0,dy:34,text:"옹벽",tone:"mute"}],V:[[-200,0,0],[200,0,0],[0,0,230]]}; }},
      {n:"알맞은 곳",k:"직접 해보기",h:"어디에 쓰면 좋을까요?",
       b:`<p>면진은 처음에 돈이 더 들어요. <b>멈추면 안 되거나</b> 안의 것이 귀한 건물에서 값을 해요.</p>`,
       c:S=>ctl(picks("건물","use",USE.map(a=>a[0]),S.use))+`<p>${USE[S.use][2]}</p>`,
       r:`오래된 문화재 건물을 떠받치고 밑에 받침을 끼워 넣는 면진 보강도 해요.`,
       hud:S=>[["고른 건물",USE[S.use][0],0],["면진",USE[S.use][1]?"잘 맞음":"따져 보기",1]],
       scene:S=>{ const u=S.use, tall=u===3, b=bld("b",0,0,still(tall?10:u===2?2:4),{fh:tall?28:34,w:tall?80:150,d:tall?64:90,iso:1,gx:0}), B=[b], L=[above(b,USE[u][0],{tone:USE[u][1]?"ok":"sun"})];
         if(u===0) B.push(part("person","p1",-160,60,{h:80,w:40,d:40}),part("monitor","mo",170,30,{data:[.5,.5,.8,.2,.5,.5,.75,.3,.5]}));
         if(u===1) B.push(part("safe","sf1",-170,40,{icon:"star"}),part("safe","sf2",170,-20,{icon:"crown"}));
         if(u===2) B.push(...seq(4,i=>part("pack","bx"+i,150+(i%2)*50,-10+Math.floor(i/2)*50,{w:42,d:42,h:36})));
         return {B,L,V:[[-210,0,0],[220,0,0],[0,0,300]]}; }},
      {n:"어려운 곳",k:"직접 해보기",h:"늘 통하는 방법은 아니에요",
       b:`<p>무른 땅은 <b>긴 박자</b>로 흔들려요. 아주 높은 건물은 원래 주기가 길어요. 두 조건을 바꿔 보세요.</p>`,
       c:S=>{ const n=[5,20,40][S.fl], Tf=n/10, Ti=Math.hypot(Tf,2.5), r=sa(Ti,S.soil)/sa(Tf,S.soil); return ctl(picks("땅","soil",["단단함","무름"],S.soil)+picks("층수","fl",["5층","20층","40층"],S.fl))+`<p>옆힘이 고정 건물의 <b>${num(r*100)}%</b>예요. ${r<.4?"많이 줄었어요.":r<.75?"줄긴 하지만 효과가 작아졌어요.":"조금밖에 안 줄었어요."}</p>`; },
       r:`주기는 √(건물² + 2.5²)로 어림했어요. 높으면 받침 들뜸도 문제예요.`,
       hud:S=>{ const n=[5,20,40][S.fl], Tf=n/10, Ti=Math.hypot(Tf,2.5); return [["고정",sa(Tf,S.soil).toFixed(2)+"g",0],["면진",sa(Ti,S.soil).toFixed(2)+"g",1]]; },
       scene:S=>{ const n=[5,20,40][S.fl], Tf=n/10, Ti=Math.hypot(Tf,2.5), b=board("spec",70,0,{w:320,h:190,curves:[{v:specCurve(S.soil),c:S.soil?"#ffc94d":"#7cc4ff"}],mark:[Math.min(1,Ti/4),sa(Ti,S.soil)/.8],ticks:SPTICK,yl:"가속도 (g)"}), m=Math.min(10,Math.max(3,n/4)), tw=bld("mini",-190,30,still(Math.round(m)),{fh:22,w:60,d:50,iso:1,gx:0});
         return {B:[tw,b],L:[above(tw,n+"층",{tone:""}),above(b,`면진 ${Ti.toFixed(1)}초`,{tone:"sun"})],V:[[-190,30,270]]}; }}
    ]});
})();

/* ═════════ 6. 흔들림을 먹는 장치 ═════════ */
const DAMPER=(()=>{
  const ZS=[2,3,5,10,15,20,30];
  const decay=(z,n)=>Math.exp(-TAU*z*n/Math.sqrt(1-z*z)), cyc=z=>Math.log(10)*Math.sqrt(1-z*z)/(TAU*z);
  // 복소수 2자유도: 건물(감쇠 2%)과 꼭대기 추. g=미는 박자÷건물 박자, mu=추÷건물 질량, f=추 박자÷건물 박자
  const C=(a,b=0)=>[a,b], add=(a,b)=>[a[0]+b[0],a[1]+b[1]], mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]], abs=a=>Math.hypot(...a);
  const zopt=mu=>Math.sqrt(3*mu/(8*(1+mu)**3)), fopt=mu=>1/(1+mu);
  const resp=(g,mu,f)=>{ const z=.02, A=add(C(1-g*g),C(0,2*z*g)); if(!mu) return 1/abs(A);
    const zd=zopt(mu), K=C(f*f,2*zd*f*g), D=add(K,C(-g*g)), Ks=mul(K,C(mu)), num_=D, den=add(mul(add(A,Ks),D),mul(C(-1),mul(Ks,K))); return abs(num_)/abs(den); };
  const peak=memo((mu,f)=>Math.max(...seq(241,i=>resp(.7+i*.0025,mu,f))));
  const MUS=[.005,.01,.02,.03,.05], M=50000;
  // 6층 균일 건물의 1차 모드 층간 변위 → 댐퍼를 넣은 층의 몫
  const PH=mode(6), DR=seq(6,i=>PH[i+1]-PH[i]), SUM=DR.reduce((a,x)=>a+x*x,0);
  const PLACE=[[0,1],[2,3],[4,5]], added=p=>.02+.2*PLACE[p].reduce((a,i)=>a+DR[i]**2,0)/SUM;
  const Q=["흔들림이 덜 올라와요","뼈대 힘으로 버텨요","장치가 에너지를 먹어요","둘레에 큰 틈이 필요해요"], WAY=["내진","제진","면진"];
  // 문장마다 정답 (내진 0, 제진 1, 면진 2)
  const RIGHT=[2,0,1,2];
  return lesson({id:"dampers",title:"흔들림을 먹는 장치",sub:"건물 안에 장치를 넣어 흔들림 에너지를 빨리 없애요.",legend:SIM,key:"제진 댐퍼 감쇠비 오일 댐퍼 TMD 동조 질량 댐퍼 내진 면진 비교",
    init:()=>({step:0,t:0,way:1,v:20,c:600,z:2,tmd:0,tune:100,mu:2,pos:1,fill:{},qn:0,ans:-1}),
    changed:(S,k)=>{ if(k==="ans"&&S.ans>=0) S.fill={...S.fill,[S.qn]:S.ans}; if(k==="qn") S.ans=S.fill[S.qn]??-1; },
    acts:{again:S=>{ S.t=0; }},
    goals:[["내진·제진·면진 구분",0],["감쇠비의 효과",2],["꼭대기 추(TMD)",4],["댐퍼 자리 고르기",6],["세 방법 비교",7]],
    steps:[
      {n:"세 방법",k:"직접 해보기",h:"버티기, 먹기, 떼어놓기",
       b:`<p><b>내진</b>은 튼튼히 버텨요. <b>제진</b>은 장치가 흔들림을 먹어요. <b>면진</b>은 땅과 떼어놓아요. 하나씩 골라 보세요.</p>`,
       c:S=>ctl(picks("방법","way",WAY,S.way)+PLAY())+`<p>${["뼈대가 힘을 그대로 받아요. 층마다 크게 휘어요.","장치가 있는 건물은 <b>덜 휘고 빨리 멈춰요.</b>","받침이 움직이고 건물은 거의 곧게 서 있어요."][S.way]}</p>`,
       r:`셋은 서로 막지 않아요. 내진 설계를 바탕에 두고 제진이나 면진을 더해요.`,
       hud:S=>[["방법",WAY[S.way],0],["층 휘어짐",["100%","약 60%","약 20%"][S.way],1]],
       scene:S=>{ const c=Math.cos(TAU*S.t/.7), B=[], L=[];
         [[0,40,0],[1,24,0],[2,8,-22]].forEach(([w,A,base],i)=>{ const x=(i-1)*185, y=(1-i)*45, on=i===S.way, off=shape(5).map(v=>f1((base+v*A)*c)), b=bld("w"+i,x,y,off,{fh:on?34:30,w:on?100:80,d:on?74:62,brace:w===1?[2,2,2,2,2]:[0,0,0,0,0],iso:w===2?1:0,gx:0}); B.push(b); L.push(above(b,WAY[i],{tone:on?"sun":"mute"})); });
         return {B,L,V:[[-280,45,0],[280,-45,0],[0,0,240]]}; }},
      {n:"오일 댐퍼",k:"직접 해보기",h:"빨리 밀수록 세게 버텨요",
       b:`<p>주사기를 빨리 밀면 더 뻑뻑하죠. 기름이 작은 구멍을 지나며 버티고, 흔들림 에너지는 <b>열</b>이 돼요.</p>`,
       c:S=>ctl(range("움직이는 속도","v",S.v,0,50,5,"초속 "+S.v+"cm","멈춤","빠르게")+range("댐퍼 계수 c","c",S.c,200,1000,200,S.c+"kN·s/m","묽게","뻑뻑하게")+PLAY("왕복시키기"))+`<p>힘 = c × 속도 = ${S.c} × ${f1(S.v/100).toFixed(2)} = <b>${num(S.c*S.v/100)}kN</b></p>`,
       legend:"속도에 비례하는 댐퍼만 계산해요. 그렇지 않은 댐퍼도 많아요.",
       hud:S=>[["속도",S.v+"cm/s",0],["버티는 힘",num(S.c*S.v/100)+"kN",1]],
       scene:S=>{ const e=f1(Math.sin(S.t*S.v/10)*.8), g=gear("oil",-20,0,{kind:"oil",w:250,d:90,h:100,ext:e}), F=S.c*S.v/100, bar=part("bar","F",210,60,{w:44,d:44,h:6+F*.34,m:"sun"}), base=part("pad","bp",210,60,{w:74,d:74,h:4,z:-4});
         return {B:[g,base,bar],L:[above(g,"피스톤이 기름을 밀어요",{tone:""}),above(bar,`${num(F)}kN`,{tone:"sun"})],V:[[210,60,200],[-200,0,0]]}; }},
      {n:"감쇠비",k:"직접 해보기",h:"흔들림이 줄어드는 정도",
       b:`<p>흔들림이 스스로 잦아드는 정도를 <b>감쇠비</b>라고 해요. 종은 작아서 오래 울리고, 손을 대면 크게 늘어요.</p>`,
       c:S=>{ const z=ZS[S.z]/100; return ctl(range("감쇠비","z",S.z,0,6,1,ZS[S.z]+"%","2%","30%"))+`<p>박자가 딱 맞을 때 흔들림은 1 ÷ (2 × ${z}) = <b>${f1(1/(2*z))}배</b>예요.</p>`; },
       r:`보통 건물의 감쇠비는 2~5% 안팎으로 잡고, 댐퍼를 넣으면 더 높일 수 있어요. 값은 건물마다 달라요.`,
       hud:S=>[["감쇠비",ZS[S.z]+"%",0],["공진 때 흔들림",f1(50/ZS[S.z])+"배",1]],
       scene:S=>{ const z=ZS[S.z]/100, v=seq(121,i=>{ const r=.2+i*.015; return 1/Math.hypot(1-r*r,2*z*r)/26; }), b=board("res",40,0,{w:380,h:200,curves:[{v:seq(121,i=>{ const r=.2+i*.015; return 1/Math.hypot(1-r*r,.04*r)/26; }),c:"#46536c",wd:2},{v,c:"#5fe08a"}],mark:[.8/1.8,1/(2*z)/26],ticks:[[0,"0.2"],[.8/1.8,"박자 일치"],[1,"2.0"]],yl:"흔들림 배수"});
         return {B:[b],L:[above(b,`${f1(1/(2*z))}배`,{tone:"sun"}),under(b,"회색은 감쇠비 2%")]}; }},
      {n:"몇 번 만에",k:"직접 해보기",h:"몇 번 흔들리면 멈출까요?",
       b:`<p>한 번 밀고 놓은 뒤 흔들림이 <b>처음의 10분의 1</b>이 될 때까지 몇 번 오가는지 세어 봐요.</p>`,
       c:S=>{ const z=ZS[S.z]/100; return ctl(range("감쇠비","z",S.z,0,6,1,ZS[S.z]+"%","2%","30%")+PLAY("밀었다 놓기")+act("again","다시 밀기",1))+`<p>약 <b>${f1(cyc(z))}번</b> 오가면 10분의 1이 돼요.</p>`; },
       r:`오가는 횟수가 적으면 뼈대가 지치는 것도, 안에 있는 사람이 어지러운 것도 줄어요.`,
       hud:S=>{ const z=ZS[S.z]/100; return [["지난 횟수",f1(Math.min(30,S.t))+"번",0],["남은 흔들림",pct(decay(z,Math.min(30,S.t))),1]]; },
       scene:S=>{ const z=ZS[S.z]/100, n=Math.min(30,S.t), A=decay(z,n), off=shape(5).map(v=>f1(v*55*A*Math.cos(TAU*n))), b=bld("b",-150,30,off,{fh:32,brace:S.z>2?[2,2,2,2,2]:[0,0,0,0,0]}), g=board("dc",130,-40,{w:280,h:180,curves:[{v:seq(241,i=>.5+.45*decay(z,i/24)*Math.cos(TAU*i/24)),c:"#5fe08a",wd:2.2},{v:seq(241,i=>.5+.45*decay(z,i/24)),c:"#ffc94d",wd:1.4}],mark:[Math.min(1,n/10),.5+.45*decay(z,Math.min(10,n))*Math.cos(TAU*Math.min(10,n))],ticks:[[0,"0"],[.5,"5번"],[1,"10번"]],yl:"흔들림"});
         return {B:[b,g],L:[above(b,`감쇠비 ${ZS[S.z]}%`,{tone:"sun"})],V:room(b,60)}; }},
      {n:"꼭대기 추",k:"직접 해보기",h:"추가 반대로 흔들려요",
       b:`<p>건물과 <b>같은 박자</b>의 큰 추를 꼭대기에 달아요. 추가 반대쪽으로 움직이며 건물을 붙잡아요. <b>TMD</b>라고 해요.</p>`,
       c:S=>ctl(picks("꼭대기 추","tmd",["없음","있음"],S.tmd)+range("추의 박자 (건물 대비)","tune",S.tune,60,140,5,S.tune+"%","느리게","빠르게")+PLAY())+`<p>${!S.tmd?"추 없이 박자가 맞으면 크게 흔들려요.":`가장 큰 흔들림이 추 없을 때의 <b>${num(peak(.02,S.tune/100)/peak(0,1)*100)}%</b>예요. ${Math.abs(S.tune-100)>15?"박자가 어긋나면 효과가 줄어요.":"박자를 잘 맞췄어요."}`}</p>`,
       hud:S=>[["추 없음",f1(peak(0,1))+"배",0],["지금",f1(S.tmd?peak(.02,S.tune/100):peak(0,1))+"배",1]],
       scene:S=>{ const p=S.tmd?peak(.02,S.tune/100):peak(0,1), A=Math.min(46,p*1.8), c=Math.cos(TAU*S.t), off=shape(5).map(v=>f1(v*A*c)), b=bld("b",0,0,off,{fh:34,w:110,d:80,...(S.tmd?{tmd:f1(-Math.min(34,A*1.4+10)*c)}:{})});
         return {B:[b],L:[above(b,S.tmd?"추가 반대로":"추 없음",{tone:S.tmd?"ok":"bad",dy:-72})],V:room(b,60).concat([[0,0,260],[-160,0,0],[160,0,0]])}; }},
      {n:"추의 무게",k:"직접 해보기",h:"추는 얼마나 무거워야 할까요?",
       b:`<p>추 무게는 건물의 흔들리는 무게에 <b>몇 %</b>를 곱해 정해요. 건물은 50,000톤이라고 해 볼게요.</p>`,
       c:S=>{ const mu=MUS[S.mu]; return ctl(range("질량비","mu",S.mu,0,4,1,f1(mu*100)+"%","0.5%","5%"))+`<p>50,000톤 × ${f1(mu*100)}% = <b>${num(M*mu)}톤</b>. 가장 큰 흔들림은 추 없을 때의 <b>${num(peak(mu,fopt(mu))/peak(0,1)*100)}%</b>예요.</p>`; },
       r:`타이베이 101의 추는 약 660톤으로, 주로 바람 흔들림을 줄여요.`,
       hud:S=>[["추 무게",num(M*MUS[S.mu])+"톤",1],["남은 흔들림",num(peak(MUS[S.mu],fopt(MUS[S.mu]))/peak(0,1)*100)+"%",0]],
       scene:S=>{ const mu=MUS[S.mu], cur=m=>seq(121,i=>resp(.7+i*.005,m,fopt(m||1e-9))/26), g=board("tm",90,-30,{w:300,h:190,curves:[{v:cur(0),c:"#ff6b57"},{v:cur(mu),c:"#5fe08a"}],ticks:[[0,"0.7"],[.5,"박자 일치"],[1,"1.3"]],yl:"흔들림 배수"}), k=Math.cbrt(mu/.05), pad=part("pad","pp",-190,40,{w:120,d:110,h:8}), ball={...part("db","ball",-190,40,{w:30+k*66,d:30+k*66,h:26+k*60,n:1,m:"sun"}),z:8};
         return {B:[pad,ball,g],L:[above(ball,`${num(M*mu)}톤`,{tone:"sun"}),under(g,"빨강 추 없음 · 초록 추 있음")]}; }},
      {n:"댐퍼 자리",k:"직접 해보기",h:"많이 어긋나는 층에 둬요",
       b:`<p>댐퍼는 양 끝이 움직여야 일해요. <b>층끼리 많이 어긋나는 곳</b>일수록 많이 먹어요. 두 층에만 넣는다면?</p>`,
       c:S=>ctl(picks("댐퍼를 넣을 층","pos",["1·2층","3·4층","5·6층"],S.pos)+PLAY())+`<p>감쇠비가 2%에서 <b>${f1(added(S.pos)*100)}%</b>가 돼요. ${["1차 모드에서는 아래층이 많이 어긋나 가장 좋아요.","가운데는 중간쯤이에요.","위층은 함께 움직일 뿐 덜 어긋나 효과가 작아요."][S.pos]}</p>`,
       r:`6층이 고른 건물의 1차 모드로 계산했어요. 실제 배치는 건물 해석을 하고 정해요.`,
       hud:S=>[["감쇠비",f1(added(S.pos)*100)+"%",1],["10분의 1까지",f1(cyc(added(S.pos)))+"번",0]],
       scene:S=>{ const z=added(S.pos), c=Math.cos(TAU*S.t/.6), br=seq(6,i=>PLACE[S.pos].includes(i)?2:0), b=bld("b",-20,0,shape(6).map(v=>f1(v*90*Math.sqrt(.02/z)*c)),{fh:36,w:110,d:80,brace:br}), B=[b], L=[above(b,"6층 건물",{tone:""})];
         DR.forEach((d,i)=>B.push({id:"dr"+i,x:100,y:-10,z:i*36+10,w:d*360,d:20,h:14,tone:br[i]?"sun":""}));
         L.push({id:"drl",x:190,y:0,z:14,dy:30,text:"층끼리 어긋남",tone:"mute"});
         return {B,L,V:[[-190,0,0],[240,0,0]]}; }},
      {n:"비교표",k:"직접 해보기",h:"세 방법을 표로 채워요",
       b:`<p>문장에 맞는 방법을 골라 표를 채워 보세요.</p>`,
       c:S=>ctl(picks("몇 번 문장","qn",["1","2","3","4"],S.qn)+picks(Q[S.qn],"ans",WAY,S.ans))+table(["문장","내 답"],Q.map((q,i)=>{ const a=S.fill[i]; return [`${i+1}. ${q}`,a===undefined?"–":`${WAY[a]} ${a===RIGHT[i]?"✓":"✗"}`]; })),
       hud:S=>[["맞힌 칸",`${Q.filter((_,i)=>S.fill[i]===RIGHT[i]).length} / ${Q.length}`,1]],
       scene:S=>{ const w=S.ans<0?-1:S.ans, B=[], L=[]; WAY.forEach((name,i)=>{ const n=Q.filter((_,q)=>RIGHT[q]===i&&S.fill[q]===i).length, x=(i-1)*185, y=(1-i)*45, b=bld("w"+i,x,y,still(4),{fh:32,w:80,d:62,brace:i===1?[2,2,2,2]:[0,0,0,0],iso:i===2?1:0,gx:0}); B.push(b); L.push(above(b,name,{tone:w===i?"sun":"mute"}),under(b,`맞힌 문장 ${n}개`,{tone:n?"ok":"mute"})); });
         return {B,L}; }}
    ]});
})();

return [QUAKEWAVE,NATFREQ,BASESHEAR,DUCTILE,ISOLATE,DAMPER];
})();
