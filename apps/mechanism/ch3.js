"use strict";
/* ═════════ 3장 벨트·체인·베어링 ═════════ */

/* 새 부품 셋: 벨트·체인 구동, 베어링, 기름막. 정면(x-z 면)에 그리고 뒤에 두께를 겹쳐요. */
{
  const f=v=>v.toFixed(1), INK="var(--outline)";
  const front=(Y,s)=>`<g transform="matrix(${C.toFixed(4)} .5 0 1 ${f(-C*Y)} ${f(Y/2)})">${s}</g>`;
  const circ=(u,v,r,fill,o="")=>`<circle cx="${f(u)}" cy="${f(v)}" r="${f(r)}" style="fill:${fill};stroke:${INK};stroke-width:1.2" ${o}/>`;
  const path=(d,c,w,o="",fill="none")=>`<path d="${d}" style="fill:${fill};stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round" ${o}/>`;
  const turn=(u,v,dur,s)=>`<g>${s}${dur&&!calm.matches?`<animateTransform attributeName="transform" type="rotate" from="0 ${f(u)} ${f(v)}" to="360 ${f(u)} ${f(v)}" dur="${dur.toFixed(2)}s" repeatCount="indefinite"/>`:""}</g>`;

  // 바퀴 하나: 벨트 풀리(매끈), 톱니 풀리·스프로킷(이)
  const wheel=(u,v,r,o,n,mk,dur,m)=>{ let s="";
    if(n){ const pt=[]; for(let i=0;i<n*4;i++){ const k=i%4, a=(Math.floor(i/4)+[0,.2,.5,.7][k])/n*2*Math.PI, q=k===1||k===2?r+4:r-4; pt.push(`${f(u+Math.sin(a)*q)} ${f(v-Math.cos(a)*q)}`); } s+=path("M"+pt.join("L")+"Z",INK,1.2,"",m[1]); }
    else s+=circ(u,v,r,m[1])+circ(u,v,r*.8,m[0]);
    for(let i=0;i<4;i++){ const a=i*Math.PI/2+.4; s+=circ(u+Math.sin(a)*r*.5,v-Math.cos(a)*r*.5,r*.14,m[2]); }
    s+=circ(u,v,Math.max(5,r*.17),"#dfe6ee")+path(`M${f(u)} ${f(v)}v${f(-Math.max(5,r*.17))}`,INK,2);
    if(mk!==undefined){ const a=mk*Math.PI/180; s+=circ(u+Math.sin(a)*r*.7,v-Math.cos(a)*r*.7,6,"var(--bad)"); }
    return turn(u,v,dur,s); };

  ART.mechanism3Drive=(w,d,h,o)=>{
    const rA=o.rA, rB=o.rB, c=o.cd, u1=12+rA, u2=u1+c, v=-h/2, b=Math.asin(Math.max(-.9,Math.min(.9,(rB-rA)/c))), sn=Math.sin(b), cs=Math.cos(b), lift=o.lift||0;
    const chain=o.kind==="chain", tooth=o.kind==="timing", g=chain?lift:o.kind==="v"?0:tooth?5:3, a=rA+g, z=rB+g;
    const T1=[u1-a*sn,v-a*cs], T2=[u2-z*sn,v-z*cs], B1=[u1-a*sn,v+a*cs], B2=[u2-z*sn,v+z*cs], P2=p=>f(p[0])+" "+f(p[1]), sag=o.sag||0;
    const loop=`M${P2(T1)}Q${f((T1[0]+T2[0])/2)} ${f((T1[1]+T2[1])/2+sag*2)} ${P2(T2)}A${f(z)} ${f(z)} 0 ${b>0?1:0} 1 ${P2(B2)}L${P2(B1)}A${f(a)} ${f(a)} 0 ${b<0?1:0} 1 ${P2(T1)}Z`;
    const V=80, run=o.run, dA=run?2*Math.PI*rA/V:0, dB=run?2*Math.PI*rB/V*(o.slip?2.6:1):0;
    const move=per=>run&&!calm.matches?`<animate attributeName="stroke-dashoffset" from="0" to="${-per}" dur="${(per/V).toFixed(3)}s" repeatCount="indefinite"/>`:"";
    const dash=(da,c2,wd,per,cap="butt")=>`<path d="${loop}" style="fill:none;stroke:${c2};stroke-width:${wd};stroke-dasharray:${da};stroke-linecap:${cap}">${move(per)}</path>`;
    const nA=chain||tooth?o.nA||Math.max(10,Math.round(rA/3)):0, nB=chain||tooth?o.nB||Math.max(10,Math.round(rB/3)):0;
    const m=o.st==="bad"?MAT.bad:MAT.steel;
    let s=front(3,circ(u1,v,rA,MAT.navy[2])+circ(u2,v,rB,MAT.navy[2]));
    s+=front(d*.6,wheel(u1,v,rA,o,nA,o.mkA,dA,MAT.acc)+wheel(u2,v,rB,o,nB,o.mkB,dB,m));
    let belt="";
    if(chain) belt=path(loop,"#35445f",5)+dash("0 14","#35445f",11,14,"round")+dash("0 14","#dfe6ee",4,14,"round");
    else { const wd=o.kind==="v"?11:7; belt=path(loop,INK,wd+2.4)+path(loop,"#4a5b79",wd)+dash("3 13",tooth?"#dfe6ee":"rgba(255,255,255,.55)",tooth?wd:2.4,16); }
    if(o.hot) belt+=path(`M${P2(B2)}L${P2(B1)}`,"var(--bad)",5)+path(`M${P2(T1)}Q${f((T1[0]+T2[0])/2)} ${f((T1[1]+T2[1])/2+sag*2)} ${P2(T2)}`,"var(--sun)",5);
    return s+front(d,belt);
  };
  SIZE.mechanism3Drive=[300,30,160];

  // 베어링: kind ball | roller | taper | plain, 낱개 그림은 ball1 | roller1
  ART.mechanism3Bearing=(w,d,h,o)=>{
    // side: 축이 x 방향일 때는 y-z 면에 그려요
    const depth=o.side?w:d, u=(o.side?d:w)/2, v=-h/2, R=h/2-4, kind=o.kind||"ball", spin=o.spin?5:0, m=o.st==="bad"?MAT.bad:MAT.steel,
      face=o.side?(t,s)=>`<g transform="matrix(${C.toFixed(4)} -.5 0 1 ${f(C*(t-d))} ${f((t+d)/2)})">${s}</g>`:front;
    if(kind==="ball1"||kind==="roller1"){
      const r=h*.3, ball=kind==="ball1", top=16;
      let s=cube(0,0,0,w,d,top,MAT.steel);
      if(ball){ const [a,b]=P(w/2,d/2,top+r); s+=disc(w/2,d/2,top,7,"var(--bad)")+`<circle cx="${f(a)}" cy="${f(b)}" r="${f(r)}" style="fill:#93a3b6;stroke:${INK};stroke-width:1.4;fill-opacity:.88"/><ellipse class="n" cx="${f(a-r*.3)}" cy="${f(b-r*.35)}" rx="${f(r*.3)}" ry="${f(r*.2)}" style="fill:#fff;opacity:.8"/>`; }
      else { for(let y=d*.14;y<d*.86;y+=4) s+=front(y,circ(u,-top-r,r,MAT.steel[2])); s+=front(d*.86,circ(u,-top-r,r,"#b7c3d1")+circ(u,-top-r,r*.45,"#dfe6ee"))+line([[w/2,d*.12,top+1],[w/2,d*.9,top+1]],"var(--bad)",5); }
      const [a,b]=P(w/2,d/2,top+r*2+4); return s+`<path class="i" d="M${f(a)} ${f(b-46)}V${f(b-6)}m-9-11 9 11 9-11" style="fill:none;stroke:var(--bad);stroke-width:5"/>`;
    }
    let body=circ(u,v,R,m[1])+circ(u,v,R*.8,o.oil!==undefined?"#f4f7fb":"#24304a");
    if(o.oil>0){ const q=R*.8, y=q-2*q*o.oil, half=Math.sqrt(Math.max(0,q*q-y*y)); body+=path(`M${f(u-half)} ${f(v+y)}A${f(q)} ${f(q)} 0 ${y<0?1:0} 0 ${f(u+half)} ${f(v+y)}Z`,"none",0,"","rgba(237,176,75,.75)"); }
    let roll="";
    if(kind==="plain") body+=circ(u,v,R*.74,"#d6b27b")+circ(u,v,R*.5,"#edb04b");
    else for(let i=0;i<8;i++){ const a=i*Math.PI/4, x=u+Math.sin(a)*R*.63, y=v-Math.cos(a)*R*.63, c=o.st==="bad"&&i===3?"var(--bad)":"#eef2f7";
      if(kind==="taper") roll+=`<g transform="rotate(${i*45} ${f(u)} ${f(v)})">`+path(`M${f(u-R*.15)} ${f(v-R*.79)}L${f(u+R*.15)} ${f(v-R*.79)}L${f(u+R*.08)} ${f(v-R*.47)}L${f(u-R*.08)} ${f(v-R*.47)}Z`,INK,1.2,"",c)+`</g>`;
      else roll+=circ(x,y,R*.16,c)+(kind==="roller"?circ(x,y,R*.07,"#93a3b6"):circ(x-R*.05,y-R*.05,R*.05,"#fff",'class="n"')); }
    body+=turn(u,v,spin&&spin*2,roll);
    const inner=circ(u,v,R*.46,m[0])+circ(u,v,R*.3,"#5b6c8a")+path(`M${f(u)} ${f(v-R*.3)}v${f(R*.14)}`,"#fff",3);
    body+=turn(u,v,spin,inner);
    if(o.dust) for(let i=0;i<14;i++){ const a=i*2.4, q=R*(.5+(i%5)*.08); body+=circ(u+Math.sin(a)*q,v-Math.cos(a)*q,3+i%3,"#8a6a3f"); }
    if(o.seal) body+=path(`M${f(u-R*.63)} ${f(v)}a${f(R*.63)} ${f(R*.63)} 0 1 0 ${f(R*1.26)} 0a${f(R*.63)} ${f(R*.63)} 0 1 0 ${f(-R*1.26)} 0`,"#3b8152",R*.3,'opacity=".9"');
    return face(2,circ(u,v,R,MAT.navy[2]))+face(depth*.5,circ(u,v,R,m[2]))+face(depth,body);
  };
  SIZE.mechanism3Bearing=[150,30,150];

  // 맞닿은 두 금속을 크게 본 그림: film 0(닿음) ~ 1(넉넉한 기름막)
  ART.mechanism3Film=(w,d,h,o)=>{
    const film=Math.max(0,Math.min(1,o.film||0)), gap=3+film*40, base=34, n=10, H=[0,11,3,9,1,12,4,8,2,10,0];
    const low=H.map((k,i)=>[i*w/n,-(base+k)]), up=H.map((_,i)=>[i*w/n,-(base+12+gap+H[(i+4)%11]*.6)]), pt=a=>a.map(p=>f(p[0])+" "+f(p[1])).join("L");
    const oil=o.thick?"rgba(201,122,30,.8)":"rgba(244,190,80,.7)";
    let body=path(`M0 ${-base}L${pt(low)}L${w} 0L0 0Z`,INK,1.4,"",MAT.steel[1]);
    body+=path(`M${pt(up)}L${pt([...low].reverse())}Z`,"none",0,"",oil);
    const top=path(`M${pt(up)}L${w} ${f(-(base+gap+56))}L0 ${f(-(base+gap+56))}Z`,INK,1.4,"",MAT.acc[1]);
    body+=top+path(`M${f(w*.3)} ${f(-(base+gap+38))}h${f(w*.4)}m-12-9 12 9-12 9`,"#fff",5);
    if(film<.55) for(let i=1;i<n;i+=film<.2?2:4){ const y=-(base+H[i]+2); body+=path(`M${f(i*w/n-7)} ${f(y-7)}l14 14m0-14-14 14`,"var(--bad)",3.5); }
    if(film>0) for(let i=0;i<7;i++) body+=`<circle class="n" cx="${f(20+i*w/7.5)}" cy="${f(-(base+9+gap*.45))}" r="${f(1.5+film*2.5)}" style="fill:#fff;opacity:.8">${o.run&&!calm.matches?`<animate attributeName="cx" values="${f(20+i*w/7.5)};${f(20+(i+1)*w/7.5)}" dur="${(2.2-(o.run||0)*1.6).toFixed(2)}s" repeatCount="indefinite"/>`:""}</circle>`;
    return cube(0,0,0,w,d,1,MAT.navy)+front(d*.3,path(`M0 0V${-base}H${w}V0Z`,INK,1,"",MAT.steel[2]))+front(d,body);
  };
  SIZE.mechanism3Film=[320,40,150];

  ART.mechanism3Drive.kit={
    drive:(id,cx,o,cy=0)=>part("mechanism3Drive",id,cx,cy,{...o,w:o.rA+o.cd+o.rB+24,d:30,h:2*Math.max(o.rA,o.rB)+36}),
    // 구동 그림에서 두 바퀴 가운데의 x
    ends:b=>[b.x+12+b.rA,b.x+12+b.rA+b.cd],
    tag:(id,x,y,z,text,dy=0,tone="mute")=>({id,x,y,z,dy,text,tone}),
    brg:(id,cx,cy,o={})=>{ const s=o.size||150; return part("mechanism3Bearing",id,cx,cy,{w:o.side?30:s,d:o.side?s:30,h:s,...o}); },
    // x축으로 누운 축. 베어링(side) 자리를 비우고 토막 내야 꿰어진 것처럼 그려져요.
    axle:(id,x0,x1,r,z,bs=[])=>{ const cuts=[x0,...bs.flatMap(b=>[b.x,b.x+b.w]),x1], B=[]; for(let i=0;i<cuts.length;i+=2) B.push({id:id+i,x:cuts[i],y:-r,z:z-r,w:Math.max(1,cuts[i+1]-cuts[i]),d:2*r,h:2*r,axis:"x",p:circleP(20),tone:""}); return B; }
  };
}

const BELTDRIVE=(()=>{
  const {drive,ends,tag}=ART.mechanism3Drive.kit, MU=.3;
  const wrap=(d,D,c)=>180-2*Math.asin((D-d)/(2*c))*180/Math.PI;
  const ratio=th=>Math.exp(MU*th*Math.PI/180);
  const length=(d,D,c)=>2*c+Math.PI*(D+d)/2+(D-d)**2/(4*c);
  const TH=wrap(100,250,400), K=ratio(TH), maxF=T0=>2*T0*(K-1)/(K+1);
  const tagsD=(b,a,c,z=b.h/2)=>{ const [x1,x2]=ends(b), y=b.y+b.d; return [tag("w1",x1,y,z-b.rA,a,30),tag("w2",x2,y,z+b.rB,c,-26,"")]; };
  const fixed=o=>drive("dr",0,{rA:45,rB:112,cd:300,run:1,...o});
  const BELT=["평벨트","V벨트","톱니벨트"], KIND=["flat","v","timing"];
  // [상황, 정답, 맞았을 때, 틀렸을 때]
  const NEED=[["가볍고 축이 멀어요",0,"얇고 잘 휘어서 먼 축을 가볍게 이어요.","먼 축에는 얇고 가벼운 것이 편해요."],["펌프를 큰 힘으로 돌려요",1,"쐐기처럼 홈에 끼어 덜 미끄러져요.","큰 힘에도 덜 미끄러지는 것을 찾아요."],["위치가 어긋나면 안 돼요",2,"이가 걸려서 미끄러지지 않아요.","조금도 미끄러지지 않는 것을 찾아요."]];
  return {id:"belt-drive",title:"벨트로 힘 전하기",sub:"떨어져 있는 두 축을 끈 하나로 이어 돌려요.",legend:SIM,key:"평벨트 V벨트 톱니벨트 풀리 감김각 장력 미끄러짐 벨트 길이",
    init:()=>({step:0,need:0,pick:-1,d1:100,d2:250,len:500,c:400,D:240,F:150,T0:300}),
    changed:(S,k)=>{ if(k==="need") S.pick=-1; },
    goals:[["벨트 종류 고르기",1],["지름비와 속도",2],["벨트 길이",3],["감김각과 미끄러짐",4],["장력 차와 알맞은 장력",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["돌리는 방향","두 바퀴 같아요",0]];
      if(s===1) return [["고른 벨트",S.pick<0?"–":BELT[S.pick],1]];
      if(s===2) return [["주는 바퀴","1,000rpm",0],["받는 바퀴",num(1000*S.d1/S.d2)+"rpm",1]];
      if(s===3) return [["벨트 길이",num(length(100,250,S.len))+"mm",1]];
      if(s===4){ const th=wrap(80,S.D,S.c); return [["작은 풀리 감김각",num(th)+"°",0],["버티는 장력비",ratio(th).toFixed(2)+"배",1]]; }
      if(s===5) return [["팽팽한 쪽",num(300+S.F/2)+"N",0],["느슨한 쪽",num(300-S.F/2)+"N",0],["전하는 동력",S.F>maxF(300)?"미끄러짐":num(S.F*5.236)+"W",1]];
      return [["베어링이 받는 힘",num(2*S.T0*Math.sin(TH*Math.PI/360))+"N",0],["전할 수 있는 힘",num(maxF(S.T0))+"N",1]]; },
    steps:[
      {n:"벨트",k:"개념",h:"끈을 걸어 멀리 돌려요",
       b:`<p>바퀴 두 개에 고리 모양 끈을 걸면, 한쪽을 돌릴 때 다른 쪽도 돌아요. 이 끈이 <b>벨트</b>, 바퀴가 <b>풀리</b>예요.</p><p>보통 벨트는 마찰로 힘을 전해요. 꼬지 않고 걸면 두 풀리가 같은 쪽으로 돌아요.</p>`,
       r:`세탁기, 컨베이어, 자동차의 보조 장치처럼 축이 떨어진 곳에 많이 써요.`,
       scene:()=>{ const b=fixed({kind:"flat",cd:360}); return {B:[b],L:tagsD(b,"주는 풀리","받는 풀리")}; }},
      {n:"종류",k:"직접 해보기",h:"상황에 맞는 벨트를 골라요",
       b:`<p>평벨트는 납작해요. <b>V벨트</b>는 쐐기 모양, <b>톱니벨트</b>는 이가 있어요.</p>`,
       c:S=>ctl(picks("상황","need",NEED.map(n=>n[0]),S.need)+GAP+picks("벨트","pick",BELT,S.pick))+`<p>${S.pick<0?"어울리는 벨트를 눌러 보세요.":S.pick===NEED[S.need][1]?`<b>맞아요.</b> ${NEED[S.need][2]}`:`다시 봐요. ${NEED[S.need][3]}`}</p>`,
       r:`V벨트는 홈에 끼어 마찰이 약 3배처럼 작용해요(μ 0.3, 홈 38° 예시).`,
       scene:S=>{ const k=S.pick<0?0:S.pick, b=fixed({kind:KIND[k]}); return {B:[b],L:tagsD(b,S.pick<0?"벨트를 골라요":BELT[k],NEED[S.need][0])}; }},
      {n:"지름비",k:"직접 해보기",h:"지름의 비가 속도를 정해요",
       b:`<p>벨트가 지나간 길이는 두 풀리에서 같아요. 그래서 큰 풀리는 천천히 돌아요. <b>속도비 = 받는 지름 ÷ 주는 지름</b>이에요.</p>`,
       c:S=>ctl(range("주는 풀리 지름","d1",S.d1,60,300,10,S.d1+"mm","작게","크게")+range("받는 풀리 지름","d2",S.d2,60,300,10,S.d2+"mm","작게","크게"))+`<p>${S.d2} ÷ ${S.d1} = ${(S.d2/S.d1).toFixed(2)}. ${S.d1===S.d2?"두 풀리가 같은 속도로 돌아요.":S.d2>S.d1?"받는 쪽이 느려지고 토크는 커져요.":"받는 쪽이 빨라지고 토크는 작아져요."}</p>`,
       r:`실제 마찰 벨트는 조금 늘었다 줄면서 1~2% 안팎 밀려요(예시).`,
       scene:S=>{ const b=drive("dr",0,{kind:"flat",rA:S.d1*.4,rB:S.d2*.4,cd:300,run:1}); return {B:[b],L:tagsD(b,`주는 ${S.d1}mm`,`받는 ${S.d2}mm`),V:[[-240,0,0],[240,0,280]]}; }},
      {n:"길이",k:"직접 해보기",h:"벨트는 몇 mm가 필요할까요?",
       b:`<p>곧은 두 구간과, 풀리를 감싼 두 구간을 더해요. 지름은 100mm와 250mm예요.</p>`,
       c:S=>ctl(range("축 사이 거리 C","len",S.len,250,800,50,S.len+"mm","가깝게","멀게"))+`<p>2C ${num(2*S.len)} + π(D+d)÷2 ${num(Math.PI*175)} + (D−d)²÷4C ${num(150**2/(4*S.len))}<br>합 <b>${num(length(100,250,S.len))}mm</b></p>`,
       r:`파는 벨트는 길이가 정해져 있어서, 가까운 것을 고르고 축 거리를 조금 옮겨 맞춰요.`,
       scene:S=>{ const b=drive("dr",0,{kind:"v",rA:30,rB:75,cd:S.len*.6,run:1}), [x1,x2]=ends(b); return {B:[b],L:[...tagsD(b,"100mm","250mm"),tag("cc",(x1+x2)/2,b.y+b.d,b.h/2+75,`C = ${S.len}mm`,-70,"sun")]}; }},
      {n:"감김각",k:"직접 해보기",h:"적게 감기면 미끄러져요",
       b:`<p>벨트가 풀리를 감싼 각도가 <b>감김각</b>이에요. 작은 풀리(80mm) 쪽이 더 적게 감겨요.</p>`,
       c:S=>{ const th=wrap(80,S.D,S.c); return ctl(range("큰 풀리 지름","D",S.D,80,400,20,S.D+"mm","작게","크게")+range("축 사이 거리","c",S.c,260,800,20,S.c+"mm","가깝게","멀게"))+`<p>${th<150?"감긴 곳이 좁아 <b>미끄러지기 쉬워요.</b> 축을 멀리 하거나 지름 차를 줄여요.":"넉넉히 감겼어요. 지름 차가 작고 축이 멀수록 180°에 가까워져요."}</p>`; },
       r:`장력비는 평벨트, 마찰 계수 0.3(예시, 제품마다 달라요)으로 e^(μθ)를 계산했어요.`,
       scene:S=>{ const th=wrap(80,S.D,S.c), b=drive("dr",0,{kind:"flat",rA:24,rB:S.D*.3,cd:S.c*.55,run:1,st:th<150?"bad":"ok"}); return {B:[b],L:tagsD(b,`감김각 ${num(th)}°`,`${S.D}mm`)}; }},
      {n:"장력 차",k:"직접 해보기",h:"당기는 힘의 차이가 일해요",
       b:`<p>한쪽은 팽팽하고 한쪽은 느슨해요. <b>장력 차 = 전하는 힘</b>이에요. 처음에는 양쪽을 300N으로 당겨 뒀어요.</p>`,
       c:S=>{ const hi=300+S.F/2, lo=300-S.F/2; return ctl(range("전해야 하는 힘","F",S.F,0,400,10,S.F+"N","가벼움","무거움"))+`<p>${num(hi)} − ${num(lo)} = <b>${S.F}N</b>. ${hi/lo>K?`장력비 ${(hi/lo).toFixed(2)}가 한계 ${K.toFixed(2)}를 넘어 <b>미끄러져요.</b>`:`장력비 ${(hi/lo).toFixed(2)}는 한계 ${K.toFixed(2)} 안이에요.`}</p>`; },
       r:`동력은 힘 × 벨트 속도예요. 지름 100mm, 1,000rpm이면 초속 약 5.2m예요.`,
       scene:S=>{ const slip=S.F>maxF(300), b=drive("dr",0,{kind:"flat",rA:40,rB:100,cd:340,run:1,hot:1,sag:S.F/14,slip,st:slip?"bad":"ok"}), [x1,x2]=ends(b), m=(x1+x2)/2, y=b.y+b.d; return {B:[b],L:[tag("lo",m,y,b.h/2+70,`느슨한 쪽 ${num(300-S.F/2)}N`,-30,"sun"),tag("hi",m,y,b.h/2-70,`팽팽한 쪽 ${num(300+S.F/2)}N`,34,"bad"),tag("w2",x2,y,b.h/2+b.rB,slip?"미끄러져요":"잘 돌아요",-22,slip?"bad":"ok")]}; }},
      {n:"당기기",k:"직접 해보기",h:"너무 세게 당겨도 탈이에요",
       b:`<p>200N을 전해야 해요. 처음 장력을 정해 보세요. 베어링은 700N까지 괜찮다고 해요(예시).</p>`,
       c:S=>{ const load=2*S.T0*Math.sin(TH*Math.PI/360); return ctl(range("처음 장력","T0",S.T0,150,450,10,S.T0+"N","느슨하게","팽팽하게"))+`<p>${maxF(S.T0)<200?"<b>판정: 미끄러져요.</b> 더 당겨야 해요.":load>700?"<b>판정: 너무 세요.</b> 베어링이 빨리 상하고 벨트도 늘어나요.":"<b>판정: 알맞아요.</b> 미끄러지지 않고 베어링도 견뎌요."}</p>`; },
       r:`그래서 장력 조절 장치를 두고, 새 벨트는 얼마 쓴 뒤 장력을 다시 확인해요.`,
       scene:S=>{ const load=2*S.T0*Math.sin(TH*Math.PI/360), slip=maxF(S.T0)<200, b=drive("dr",0,{kind:"flat",rA:40,rB:100,cd:340,run:1,hot:1,sag:Math.max(0,(450-S.T0)/12),slip,st:load>700?"bad":"ok"}); return {B:[b],L:tagsD(b,slip?"미끄러져요":"돌려 주는 쪽",load>700?"베어링 과부하":`베어링 ${num(load)}N`)}; }}
    ]};
})();

const CHAINDRIVE=(()=>{
  const {drive,ends,tag}=ART.mechanism3Drive.kit, PITCH=12.7, PX=14/(2*Math.PI);
  const links=(n1,n2,c)=>2*c/PITCH+(n1+n2)/2+(n2-n1)**2*PITCH/(4*Math.PI**2*c);
  const even=v=>2*Math.ceil(v/2);
  const sp=(n1,n2,o={})=>drive("dr",0,{kind:"chain",rA:n1*PX,rB:n2*PX,nA:n1,nB:n2,cd:320,run:1,...o});
  const tagsS=(b,a,c)=>{ const [x1,x2]=ends(b), y=b.y+b.d; return [tag("w1",x1,y,b.h/2-b.rA,a,32),tag("w2",x2,y,b.h/2+b.rB,c,-28,"")]; };
  const USE=[["오토바이 뒷바퀴",0,"큰 힘과 흙먼지를 견뎌요. 기름칠과 장력 조절이 필요해요."],["3D 프린터의 이동축",1,"가볍고 조용하며 위치가 밀리지 않아요."],["선풍기처럼 가벼운 송풍기",2,"위치를 맞출 일이 없어 마찰 벨트면 충분해요."]], PICK=["체인","톱니벨트","V벨트"];
  return {id:"chain-drive",title:"체인과 타이밍 벨트",sub:"이에 걸어 돌리면 미끄러지지 않고 박자가 맞아요.",legend:SIM,key:"체인 스프로킷 잇수비 링크 수 타이밍 벨트 캠축 늘어남",
    init:()=>({step:0,type:0,load:150,n1:15,n2:30,m:45,cc:400,ang:0,skip:0,wear:0,use:0,pick:-1}),
    changed:(S,k)=>{ if(k==="use") S.pick=-1; },
    goals:[["미끄러짐 비교",0],["잇수비와 속도",1],["체인 길이 세기",2],["타이밍 맞추기",3],["늘어남과 쓰임",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["주는 바퀴","100바퀴",0],["받는 바퀴",S.type?"정확히 50바퀴":S.load>235?"50바퀴 못 채움":"약 50바퀴",1]];
      if(s===1) return [["주는 축","90rpm",0],["받는 축",num1(90*S.n1/S.n2)+"rpm",1]];
      if(s===2) return [["필요한 링크",even(links(15,S.m,S.cc))+"개",1],["체인 길이",num(even(links(15,S.m,S.cc))*PITCH)+"mm",0]];
      if(s===3) return [["크랭크축",S.ang+"°",0],["캠축",num1(S.ang/2)+"°",1]];
      if(s===4) return [["캠축 어긋남",S.skip*9+"°",1],["크랭크로 치면",S.skip*18+"°",0]];
      if(s===5) return [["24마디 길이",(24*PITCH*(1+S.wear/100)).toFixed(1)+"mm",1]];
      return [["고른 것",S.pick<0?"–":PICK[S.pick],1]]; },
    steps:[
      {n:"안 미끄럼",k:"직접 해보기",h:"벨트와 체인을 겨뤄 봐요",
       b:`<p><b>체인</b>은 고리를 이은 줄이에요. 이가 난 바퀴 <b>스프로킷</b>에 걸려 돌아요. 힘을 키워 비교해 보세요.</p>`,
       c:S=>ctl(picks("전동 방식","type",["마찰 벨트","체인"],S.type)+GAP+range("전하는 힘","load",S.load,50,400,10,S.load+"N","가벼움","무거움"))+`<p>${S.type?"이가 걸려 있어서 받는 바퀴가 딱 절반만큼 돌아요.":S.load>235?"마찰이 버티지 못해 <b>미끄러져요.</b> 박자가 밀려요.":"아직은 버티지만 아주 조금씩 밀려요."}</p>`,
       r:`벨트 한계 235N은 앞 레슨의 예시 조건이에요. 체인도 너무 큰 힘에는 끊어져요.`,
       scene:S=>{ const slip=!S.type&&S.load>235, o=S.type?{}:{kind:"flat",nA:0,nB:0}, b=sp(20,40,{...o,slip,st:slip?"bad":"ok",cd:320}); return {B:[b],L:tagsS(b,"주는 바퀴",slip?"미끄러져요":S.type?"걸려서 돌아요":"잘 돌아요")}; }},
      {n:"잇수비",k:"직접 해보기",h:"잇수를 세면 속도가 나와요",
       b:`<p>체인 한 마디가 지날 때마다 이도 하나씩 지나요. 그래서 <b>속도비 = 받는 잇수 ÷ 주는 잇수</b>예요.</p>`,
       c:S=>ctl(range("주는 스프로킷 잇수","n1",S.n1,11,45,1,S.n1+"개","11개","45개")+range("받는 스프로킷 잇수","n2",S.n2,11,45,1,S.n2+"개","11개","45개"))+`<p>${S.n2} ÷ ${S.n1} = ${(S.n2/S.n1).toFixed(2)}. 주는 축 1바퀴에 받는 축은 ${num1(S.n1/S.n2)}바퀴예요.</p>`,
       r:`지름을 재지 않고 이만 세면 되니 비가 딱 떨어져요.`,
       scene:S=>{ const b=sp(S.n1,S.n2,{cd:280}); return {B:[b],L:tagsS(b,`${S.n1}개`,`${S.n2}개`),V:[[-220,0,0],[220,0,240]]}; }},
      {n:"링크 수",k:"직접 해보기",h:"체인 길이는 마디로 세요",
       b:`<p>마디 간격(피치)은 12.7mm, 작은 바퀴 잇수는 15개예요. 마디는 보통 <b>짝수</b>로 맞춰요.</p>`,
       c:S=>{ const v=links(15,S.m,S.cc); return ctl(range("큰 바퀴 잇수","m",S.m,15,50,1,S.m+"개","15개","50개")+range("축 사이 거리 C","cc",S.cc,300,500,10,S.cc+"mm","300","500"))+`<p>2C÷피치 ${(2*S.cc/PITCH).toFixed(1)} + 잇수 평균 ${(15+S.m)/2} + 보정 ${(v-2*S.cc/PITCH-(15+S.m)/2).toFixed(1)}<br>= ${v.toFixed(1)} → 짝수로 올려 <b>${even(v)}개</b></p>`; },
       r:`홀수면 특별한 연결 마디가 필요해요. 남는 길이는 축을 옮기거나 장력 바퀴로 맞춰요.`,
       scene:S=>{ const b=sp(15,S.m,{cd:S.cc*.8}), [x1,x2]=ends(b); return {B:[b],L:[...tagsS(b,"15개",`${S.m}개`),tag("cn",(x1+x2)/2,b.y+b.d,b.h/2,`${even(links(15,S.m,S.cc))}마디`,0,"sun")]}; }},
      {n:"타이밍",k:"직접 해보기",h:"엔진은 박자가 생명이에요",
       b:`<p>4행정 엔진의 <b>캠축</b>은 크랭크축이 두 바퀴 돌 때 한 바퀴 돌아요. 그래야 밸브가 제때 열려요.</p>`,
       c:S=>ctl(range("크랭크축 돌린 각도","ang",S.ang,0,720,30,S.ang+"°","0°","720°"))+`<p>${S.ang%720===0?"두 빨간 점이 모두 위에 있어요. 처음 박자예요.":S.ang===360?"크랭크는 한 바퀴 왔지만 캠은 아직 반 바퀴예요.":"작은 바퀴가 돈 각도의 절반만 큰 바퀴가 돌아요."}</p>`,
       r:`자동차는 타이밍 벨트나 타이밍 체인을 써요. 이가 있어 위상(돌아간 위치)을 지켜요.`,
       scene:S=>{ const b=sp(20,40,{kind:"timing",run:0,mkA:S.ang%360,mkB:(S.ang/2)%360,cd:280}); return {B:[b],L:tagsS(b,"크랭크축 20개","캠축 40개")}; }},
      {n:"건너뜀",k:"직접 해보기",h:"이 하나만 밀려도 어긋나요",
       b:`<p>벨트가 느슨하거나 닳으면 이를 건너뛰기도 해요. 캠 바퀴는 40개라 <b>한 이가 9°</b>예요.</p>`,
       c:S=>ctl(range("건너뛴 이","skip",S.skip,0,3,1,S.skip+"개","0개","3개"))+`<p>${S.skip?`점이 어긋났어요. 밸브가 크랭크 기준 <b>${S.skip*18}°</b> 늦게 움직여요.`:"점 두 개가 나란히 위를 봐요. 제 박자예요."}</p>`,
       r:`엔진에 따라 밸브와 피스톤이 부딪혀 크게 망가져요. 그래서 정해진 때에 교체해요.`,
       scene:S=>{ const b=sp(20,40,{kind:"timing",run:0,mkA:0,mkB:(360-S.skip*9)%360,cd:250,st:S.skip?"bad":"ok"}); return {B:[b],L:tagsS(b,"기준 점",S.skip?`${S.skip*9}° 밀림`:"딱 맞아요")}; }},
      {n:"늘어남",k:"직접 해보기",h:"체인은 쓰면 길어져요",
       b:`<p>마디의 핀과 부싱이 닳으면 틈이 생겨 <b>간격이 길어져요.</b> 24마디의 새 길이는 304.8mm예요.</p>`,
       c:S=>ctl(range("늘어난 비율","wear",S.wear,0,2,.25,S.wear+"%","새것","많이 닳음"))+`<p>${S.wear===0?"이 골에 꼭 맞게 앉아요.":`24마디가 ${(304.8*S.wear/100).toFixed(1)}mm 길어졌어요. ${S.wear>=.75?"체인이 이 끝 쪽으로 올라타요. <b>바꿀 때예요.</b>":"아직 작지만 주기적으로 재요."}`}</p>`,
       r:`자전거는 0.5~0.75% 늘면 바꾸라고 하는 곳이 많아요(예시). 제조사 기준을 따라요.`,
       scene:S=>{ const b=sp(15,30,{cd:300,lift:S.wear*6,st:S.wear>=.75?"bad":"ok"}); return {B:[b],L:tagsS(b,S.wear?`${S.wear}% 늘어남`:"새 체인",S.wear>=.75?"올라타요":"골에 앉아요")}; }},
      {n:"쓰임",k:"직접 해보기",h:"어디에 무엇을 쓸까요?",
       b:`<p>자전거와 오토바이는 체인을 많이 써요. 다른 곳도 골라 보세요.</p>`,
       c:S=>ctl(picks("쓰는 곳","use",USE.map(u=>u[0]),S.use)+GAP+picks("고를 것","pick",PICK,S.pick))+`<p>${S.pick<0?"어울리는 것을 눌러 보세요.":S.pick===USE[S.use][1]?`<b>잘 어울려요.</b> ${USE[S.use][2]}`:`더 알맞은 게 있어요. ${["체인은 소리가 나고 기름칠이 필요해요.","톱니벨트는 여기서 첫손에 꼽기는 어려워요.","V벨트는 조금씩 미끄러지고 버티는 힘에 한계가 있어요."][S.pick]}`}</p>`,
       r:`벨트로 뒷바퀴를 돌리는 오토바이와 자전거도 있어요. 조건에 따라 답이 달라져요.`,
       scene:S=>{ const k=["chain","timing","v"][S.pick<0?0:S.pick], b=sp(18,36,{kind:k,cd:[300,360,240][S.use]}); return {B:[b],L:tagsS(b,S.pick<0?"골라 보세요":PICK[S.pick],USE[S.use][0])}; }}
    ]};
})();

const BEARINGKIND=(()=>{
  const {brg,tag,axle}=ART.mechanism3Drive.kit;
  const NAME=["깊은 홈 볼","원통 롤러","원뿔 롤러","미끄럼"], KIND=["ball","roller","taper","plain"];
  const USE=[["작은 모터 축",0,"빠르고 가볍게 돌며 두 방향 힘을 조금씩 받아요."],["감속기 큰 힘",1,"선으로 닿아 큰 반지름 방향 힘을 받아요."],["바퀴 축",2,"두 방향을 함께 받고, 보통 둘을 마주 놓아요."],["엔진 크랭크축",3,"기름막이 넓은 면에서 충격을 받아 줘요."]];
  const push=(a,b)=>({p:[a,b],tone:"sun",arrow:1,over:1});   // 힘 화살표
  return {id:"bearing-kinds",title:"베어링 종류",sub:"돌아가는 축을 받쳐 주는 부품을 골라요.",legend:EX,key:"미끄럼 베어링 구름 베어링 볼 롤러 원뿔 롤러 고정 자유 열팽창",
    init:()=>({step:0,state:0,load:2000,el:0,dir:0,side:0,pair:0,fix:1,dT:40,use:0,pick:-1}),
    changed:(S,k)=>{ if(k==="use") S.pick=-1; },
    goals:[["베어링의 짜임",0],["미끄럼과 구름",1],["볼과 롤러",2],["힘의 방향",3],["고정과 자유, 고르기",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["하는 일","축 받치기",0]];
      if(s===1) return [["미끄럼 마찰력",num1(S.load*(S.state?.005:.1))+"N",0],["볼 마찰력",num1(S.load*.002)+"N",1]];
      if(s===2) return [["닿는 모양",S.el?"선":"점",1],["정격 하중 C 예시",S.el?"29kN":"14kN",0]];
      if(s===3) return [["힘의 방향",["반지름","축","둘 다"][S.dir],1]];
      if(s===4) return [["옆 힘",S.side?"왼쪽에서":"오른쪽에서",0],["받는 베어링",S.pair?"둘 중 하나":S.side?"못 받아요":"받아요",1]];
      if(s===5) return [["축이 늘어난 길이",(.0117*S.dT).toFixed(2)+"mm",1]];
      return [["고른 베어링",S.pick<0?"–":NAME[S.pick],1]]; },
    steps:[
      {n:"짜임",k:"개념",h:"축과 집 사이의 받침",
       b:`<p><b>베어링</b>은 도는 축을 제자리에 받쳐요. 구름 베어링은 <b>안쪽 고리, 바깥 고리, 구슬</b>, 구슬 간격을 잡는 <b>케이지</b>로 돼 있어요.</p><p>보통 안쪽 고리는 축과 함께 돌고, 바깥 고리는 집에 고정돼요.</p>`,
       r:`그림에서는 잘 보이도록 케이지를 빼고 그렸어요.`,
       scene:()=>{ const b=brg("b",0,0,{kind:"ball",spin:1,size:220}); return {B:[b],L:[tag("o",0,15,200,"바깥 고리",-24),tag("i",0,15,70,"안쪽 고리와 구슬",90,"")]}; }},
      {n:"두 방식",k:"직접 해보기",h:"미끄러질까, 굴러갈까",
       b:`<p>machine 앱 ‘마찰과 베어링’에서 본 것처럼 굴리면 대체로 덜 힘들어요. <b>미끄럼 베어링</b>은 상태에 따라 차이가 커요.</p>`,
       c:S=>ctl(picks("상태","state",["막 돌기 시작","기름막이 생긴 뒤"],S.state)+GAP+range("누르는 힘","load",S.load,500,5000,500,num(S.load)+"N","가벼움","무거움"))+`<p>${S.state?"기름막에 뜨면 미끄럼 베어링 마찰도 아주 작아져요.":"시작할 때는 금속끼리 닿아 미끄럼 쪽이 훨씬 뻑뻑해요."}</p>`,
       r:`마찰 계수는 미끄럼 0.1(시작)·0.005(기름막), 볼 0.002로 둔 예시, 제품마다 달라요.`,
       scene:S=>{ const a=brg("a",-150,0,{kind:"plain",spin:1}), b=brg("b",150,0,{kind:"ball",spin:1}), k=S.load/5000; return {B:[a,b],W:[-150,150].map(x=>push([x,15,190+70*k],[x,15,155])),L:[tag("la",-150,15,0,`미끄럼 ${num1(S.load*(S.state?.005:.1))}N`,34,S.state?"ok":"bad"),tag("lb",150,15,0,`볼 ${num1(S.load*.002)}N`,34,"ok")],V:[[0,0,260]]}; }},
      {n:"볼·롤러",k:"직접 해보기",h:"점으로 닿나, 선으로 닿나",
       b:`<p>구슬은 바닥에 <b>점</b>처럼, 원통 롤러는 <b>선</b>처럼 닿아요. 눌리면 조금 넓어지지만 차이는 남아요.</p>`,
       c:S=>ctl(picks("굴러가는 것","el",["볼","원통 롤러"],S.el))+`<p>${S.el?"닿는 곳이 넓어 힘이 나눠져요. 같은 크기라면 대체로 더 큰 힘을 받아요.":"닿는 곳이 좁아 마찰이 작고 빠른 회전에 좋아요. 대신 큰 힘에는 약해요."}</p>`,
       r:`C는 같은 안지름 25mm급의 예시, 제품마다 달라요. 정확한 값은 제품 표를 봐요.`,
       scene:S=>{ const a=part("mechanism3Bearing",S.el?"r1":"b1",0,0,{kind:S.el?"roller1":"ball1",w:200,d:130,h:150}), b=brg("b",250,0,{kind:S.el?"roller":"ball",spin:1,size:130}); return {B:[a,b],L:[tag("c",0,65,0,S.el?"선으로 닿아요":"점으로 닿아요",70,"sun"),tag("n",250,15,130,S.el?"원통 롤러 베어링":"볼 베어링",-24)]}; }},
      {n:"힘 방향",k:"직접 해보기",h:"어느 쪽에서 미는 힘인가요",
       b:`<p>축에 직각인 힘은 <b>반지름 방향</b>, 축을 따라 미는 힘은 <b>축 방향</b>이에요. 힘을 골라 보세요.</p>`,
       c:S=>ctl(picks("힘","dir",["반지름 방향","축 방향","둘 다"],S.dir))+`<p>${["원통 롤러나 볼 베어링이 잘 받아요. 벨트가 당기는 힘이 이런 힘이에요.","축 방향만 크면 <b>스러스트 베어링</b>을 써요. 작으면 깊은 홈 볼로도 돼요.","<b>원뿔 롤러</b>나 앵귤러 콘택트 볼처럼 비스듬히 받는 베어링이 어울려요."][S.dir]}</p>`,
       r:`안팎 고리에 턱이 없는 원통 롤러는 축 방향 힘을 거의 못 받아요.`,
       scene:S=>{ const b=brg("b",0,0,{kind:["roller","ball","taper"][S.dir],size:180}), B=[b], L=[], W=[]; if(S.dir!==1){ W.push(push([0,15,270],[0,15,188])); L.push(tag("lz",0,15,270,"반지름 방향",-22,"sun")); } if(S.dir!==0){ W.push(push([0,160,90],[0,24,90])); L.push(tag("ly",0,160,90,"축 방향",32,"sun")); } L.push(tag("nm",0,15,0,["원통 롤러","깊은 홈 볼","원뿔 롤러"][S.dir],40,"")); return {B,L,W,V:[[0,170,0],[0,0,290]]}; }},
      {n:"원뿔",k:"직접 해보기",h:"비스듬한 롤러는 둘 다 받아요",
       b:`<p><b>원뿔 롤러 베어링</b>은 롤러가 비스듬해서 반지름 힘과 옆 힘을 함께 받아요. 다만 하나는 <b>한쪽 옆 힘</b>만 받아요.</p>`,
       c:S=>ctl(picks("옆 힘","side",["오른쪽에서 밀기","왼쪽에서 밀기"],S.side)+GAP+picks("배치","pair",["하나만","둘을 마주"],S.pair))+`<p>${S.pair?`마주 놓아서 ${S.side?"왼쪽":"오른쪽"} 힘은 ${S.side?"오른":"왼"}쪽 베어링이 받아요.`:S.side?"벌어지는 쪽이라 <b>받지 못하고</b> 빠지려 해요.":"이 방향은 받을 수 있어요."}</p>`,
       r:`그림의 배치는 예시예요. 실제로는 놓는 방향과 틈(예압)을 제조사 안내대로 맞춰요.`,
       scene:S=>{ const lose=!S.pair&&S.side, a=brg("b",-120,0,{kind:"taper",side:1,spin:1,st:lose?"bad":"ok"}), c=S.pair?brg("c",120,0,{kind:"taper",side:1,spin:1}):null, bs=c?[a,c]:[a], e=S.side?-1:1; return {B:[...bs,...axle("sh",-220,220,16,75,bs)],W:[push([e*330,0,75],[e*232,0,75])],L:[tag("p",e*300,0,75,"옆 힘",-30,"sun"),tag("la",-120,0,0,lose?"못 받아요":S.pair&&S.side?"쉬는 쪽":"옆 힘을 받아요",56,lose?"bad":"ok"),...(c?[tag("lc",120,0,0,S.side?"옆 힘을 받아요":"쉬는 쪽",56,S.side?"ok":"mute")]:[])],V:[[-340,0,75],[340,0,75]]}; }},
      {n:"고정·자유",k:"직접 해보기",h:"뜨거워진 축은 늘어나요",
       b:`<p>1m 강철 축을 두 베어링이 받쳐요. 보통 한쪽은 <b>고정</b>, 한쪽은 축 방향으로 움직일 수 있게 <b>자유</b>로 둬요.</p>`,
       c:S=>ctl(picks("배치","fix",["둘 다 고정","한쪽만 고정","둘 다 자유"],S.fix)+GAP+range("온도 오름","dT",S.dT,0,60,10,S.dT+"℃","0℃","60℃"))+`<p>${[S.dT?"늘어날 곳이 없어 베어링을 옆으로 밀어요. 뜨거워지고 빨리 상해요.":"지금은 괜찮아도 뜨거워지면 갈 곳이 없어요.","자유 쪽이 살짝 밀려 늘어난 길이를 받아 줘요. 축 위치는 고정 쪽이 잡아요.","늘어날 수는 있지만 축이 좌우로 떠다녀 위치가 안 잡혀요."][S.fix]}</p>`,
       r:`강철은 1m가 1℃ 오를 때 약 0.012mm 늘어요.`,
       scene:S=>{ const g=S.dT/2, bad=S.fix===0&&S.dT>0, a=brg("a",-200,0,{kind:"ball",side:1,st:bad?"bad":"ok",size:130}), b=brg("b",200+(S.fix===1?g:0),0,{kind:"roller",side:1,st:bad?"bad":"ok",size:130}); return {B:[a,b,...axle("sh",-260,260+g,14,65,[a,b])],L:[tag("la",-200,0,0,S.fix===2?"자유":"고정",52,S.fix===2?"mute":""),tag("lb",200,0,0,S.fix===0?"고정":"자유",52,S.fix===0?"":"mute"),tag("t",0,0,80,bad?"갈 곳이 없어요":`+${(.0117*S.dT).toFixed(2)}mm (과장)`,-30,bad?"bad":"sun")]}; }},
      {n:"고르기",k:"직접 해보기",h:"쓰임에 맞는 베어링은?",
       b:`<p>모터는 빠르게, 감속기는 큰 힘, 바퀴는 옆 힘, 엔진은 충격이 특징이에요.</p>`,
       c:S=>ctl(picks("쓰는 곳","use",USE.map(u=>u[0]),S.use)+GAP+picks("베어링","pick",NAME,S.pick))+`<p>${S.pick<0?"먼저 알맞다고 생각하는 것을 눌러요.":S.pick===USE[S.use][1]?`<b>좋아요.</b> ${USE[S.use][2]}`:"다시 봐요. 힘의 방향과 크기를 따져요."}</p>`,
       r:`대표적인 선택이에요. 설계에 따라 달라져요.`,
       scene:S=>{ const B=KIND.map((k,i)=>brg("k"+i,(i-1.5)*165,0,{kind:k,size:S.pick===i?140:110,spin:S.pick===i?1:0,st:S.pick===i&&i!==USE[S.use][1]?"bad":"ok"})); return {B,L:B.map((b,i)=>tag("n"+i,b.x+b.w/2,15,i%2?0:b.h,NAME[i],i%2?34:-24,S.pick===i?"":"mute"))}; }}
    ]};
})();

const BEARINGLIFE=(()=>{
  const {brg,tag,axle}=ART.mechanism3Drive.kit;
  const life=(C,P)=>(C/P)**3, hours=(L,n)=>L*1e6/(60*n);
  const CAT=[["6004",9.9],["6204",13.5],["6205",14.8],["6304",16.8]];
  const SHOCK=[1,1.3,2];
  const force=(D,a)=>2*(2*50/(D/1000))*(200+a)/200;   // 토크 50N·m, 베어링 사이 200mm
  const bars=(L,max)=>Math.max(4,Math.min(1,L/max)*170);
  const col=(id,x,h,m="acc")=>part("bar",id,x,0,{w:60,d:60,h,m});
  return {id:"bearing-life",title:"베어링 수명 계산",sub:"하중을 조금 줄이면 수명이 크게 늘어요.",legend:SIM,key:"정격 하중 C L10 수명 시간 충격 먼지 점검",
    init:()=>({step:0,P:2,cat:2,n:1500,D:100,a:60,sh:0,seal:1,gap:6,day:8}),
    goals:[["수명의 뜻",0],["하중과 세제곱",1],["정격 하중과 시간",3],["하중 줄이기",4],["충격·먼지와 점검",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["L10","90%가 넘기는 수명",0]];
      if(s===1) return [["C ÷ P",(14/S.P).toFixed(2),0],["수명 L10",num(life(14,S.P))+"백만 회전",1]];
      if(s===2) return [["정격 하중 C",CAT[S.cat][1]+"kN",0],["수명",num(life(CAT[S.cat][1],3))+"백만 회전",1]];
      if(s===3) return [["1분에",num(S.n)+"회전",0],["수명 시간",num(hours(life(14,2),S.n))+"시간",1]];
      if(s===4) return [["베어링 하중",num(force(S.D,S.a))+"N",0],["수명 시간",num(hours(life(14,force(S.D,S.a)/1000),1500))+"시간",1]];
      if(s===5) return [["계산에 넣는 하중",(3*SHOCK[S.sh]).toFixed(1)+"kN",0],["수명",num(life(14,3*SHOCK[S.sh]))+"백만 회전",1]];
      return [["하루",S.day+"시간",0],["수명까지",num1(3800/S.day/30)+"달",1]]; },
    steps:[
      {n:"뜻",k:"개념",h:"베어링은 언젠가 지쳐요",
       b:`<p>구르는 면은 눌렸다 풀리기를 반복하다 작게 벗겨져요. 이것이 <b>피로</b>예요.</p><p>같은 베어링 100개 중 <b>90개가 넘기는</b> 회전 수를 <b>L10 수명</b>이라고 해요.</p>`,
       r:`그래서 계산값은 약속이 아니에요. 일찍 망가지는 것도 더 오래가는 것도 있어요.`,
       scene:()=>{ const B=Array.from({length:10},(_,i)=>brg("m"+i,(i%5-2)*105,(Math.floor(i/5)-.5)*150,{size:82,kind:"ball",st:i===7?"bad":"ok"})); return {B,L:[tag("l",105,90,82,"10개 중 1개는 먼저",-24,"bad")]}; }},
      {n:"세제곱",k:"직접 해보기",h:"하중 두 배, 수명은 8분의 1",
       b:`<p>볼 베어링은 <b>L = (C ÷ P)³</b> 백만 회전이에요. C는 정격 하중, P는 실제 하중이에요. C는 14kN이에요.</p>`,
       c:S=>ctl(range("실제 하중 P","P",S.P,1,7,.5,S.P+"kN","1kN","7kN"))+`<p>(14 ÷ ${S.P})³ = <b>${num(life(14,S.P))}백만 회전</b>. 2kN일 때의 ${(life(14,S.P)/343).toFixed(2)}배예요.</p>`,
       r:`C 14kN은 예시, 제품마다 달라요. 롤러 베어링은 지수가 3이 아니라 10/3이에요.`,
       scene:S=>{ const b=brg("b",-160,0,{kind:"ball",spin:1,st:S.P>=5?"bad":"ok"}), f={id:"f",x:-167,y:-7,z:160,w:14,d:14,h:S.P*14,tone:"sun"}, c=col("lc",150,bars(life(14,S.P),2744),S.P>=5?"bad":"acc"); return {B:[b,f,c],L:[tag("p",-160,0,160+S.P*14,`P ${S.P}kN`,-22,"sun"),tag("v",150,0,c.h,`${num(life(14,S.P))}백만`,-26,""),tag("u",150,0,0,"수명",52)],V:[[150,0,190],[-160,0,280]]}; }},
      {n:"C 읽기",k:"직접 해보기",h:"제품 표에서 C를 찾아요",
       b:`<p>표에서 <b>정격 하중 C</b>를 읽어요. 하중은 3kN, 목표는 100백만 회전이에요.</p>`,
       c:S=>ctl(picks("베어링 번호","cat",CAT.map(c=>c[0]),S.cat))+table(["번호","C","L10(백만)"],CAT.map((c,i)=>[i===S.cat?`<b>${c[0]}</b>`:c[0],c[1]+"kN",num(life(c[1],3))]))+`<p>${life(CAT[S.cat][1],3)>=100?"목표를 넘겨요.":"목표에 <b>모자라요.</b>"}</p>`,
       r:`번호와 C는 예시, 제품마다 달라요. 고를 때는 그 회사의 표를 확인해요.`,
       scene:S=>{ const B=CAT.map((c,i)=>brg("k"+i,(i-1.5)*165,0,{size:[96,108,118,134][i],kind:"ball",spin:i===S.cat?1:0,st:i===S.cat&&life(c[1],3)<100?"bad":"ok"})); return {B,L:B.map((b,i)=>tag("n"+i,b.x+b.w/2,15,i%2?0:b.h,`${CAT[i][0]} · ${CAT[i][1]}kN`,i%2?34:-24,i===S.cat?"sun":"mute"))}; }},
      {n:"시간",k:"직접 해보기",h:"회전 수를 시간으로 바꿔요",
       b:`<p>(14 ÷ 2)³ = 343백만 회전이에요. <b>시간 = 회전 수 ÷ (분당 회전 × 60)</b>으로 바꿔요.</p>`,
       c:S=>ctl(range("분당 회전 수","n",S.n,100,3000,100,num(S.n)+"rpm","느리게","빠르게"))+`<p>343,000,000 ÷ (${num(S.n)} × 60) = <b>${num(hours(343,S.n))}시간</b>. 하루 8시간이면 약 ${num(hours(343,S.n)/8)}일이에요.</p>`,
       r:`같은 하중이라도 빨리 돌면 달력으로는 더 일찍 수명이 다해요.`,
       scene:S=>{ const b=brg("b",-170,0,{kind:"ball",spin:S.n/1000}), k=part("clock","ck",40,0,{w:110,h:110,t:(S.n/3000)}), c=col("lc",210,bars(hours(343,S.n),12000)); return {B:[b,k,c],L:[tag("r",-170,15,0,`${num(S.n)}rpm`,40),tag("v",210,0,c.h,`${num(hours(343,S.n))}시간`,-26,"sun")],V:[[210,0,200]]}; }},
      {n:"줄이기",k:"직접 해보기",h:"하중을 덜 받게 바꿔요",
       b:`<p>벨트 풀리가 축 끝에 있어요. 토크는 같아도 <b>풀리를 키우고 베어링에 붙이면</b> 하중이 줄어요.</p>`,
       c:S=>ctl(range("풀리 지름","D",S.D,80,300,20,S.D+"mm","작게","크게")+range("베어링에서 풀리까지","a",S.a,20,200,20,S.a+"mm","가깝게","멀게"))+`<p>당기는 힘 ${num(200000/S.D)}N이 지렛대 효과로 <b>${num(force(S.D,S.a))}N</b>이 돼요.</p>`,
       r:`토크 50N·m, 베어링 간격 200mm, 벨트가 당기는 힘은 접선력의 2배로 둔 예시예요.`,
       scene:S=>{ const r=S.D*.3, px=80+S.a, bad=force(S.D,S.a)>3000, a=brg("a",-200,0,{kind:"ball",side:1,size:110,z:50}), b=brg("b",0,0,{kind:"ball",side:1,size:110,z:50,st:bad?"bad":"ok"}), pu={id:"pu",x:px-18,y:-r,z:105-r,w:36,d:2*r,h:2*r,axis:"x",p:circleP(28),tone:"acc"}; return {B:[a,b,pu,...axle("sh",-240,px-18,12,105,[a,b])],L:[tag("lb",0,0,50,`여기 ${num(force(S.D,S.a))}N`,48,bad?"bad":"ok"),tag("lp",px,0,105+r,`풀리 ${S.D}mm`,-26,"sun")],V:[[300,0,200],[-260,0,0]]}; }},
      {n:"충격·먼지",k:"직접 해보기",h:"계산보다 빨리 닳게 하는 것",
       b:`<p>충격이 있으면 하중에 <b>계수</b>를 곱해 계산해요. 먼지는 이 식에 없지만 면을 긁어 수명을 크게 깎아요.</p>`,
       c:S=>ctl(picks("충격","sh",["거의 없음","보통","심함"],S.sh)+GAP+picks("먼지 많은 곳의 덮개","seal",["없음","있음"],S.seal))+`<p>3kN × ${SHOCK[S.sh]} 로 계산해요. ${S.seal?"덮개(실)가 먼지를 막아 줘요.":"<b>먼지가 들어가요.</b> 계산한 수명을 믿기 어려워요."}</p>`,
       r:`계수 1, 1.3, 2는 예시예요. 실제 값은 기계 종류별 안내를 봐요.`,
       scene:S=>{ const b=brg("b",-130,0,{kind:"ball",spin:1,dust:!S.seal,seal:S.seal,size:180,st:S.sh===2||!S.seal?"bad":"ok"}), c=col("lc",160,bars(life(14,3*SHOCK[S.sh]),110),S.sh===2?"bad":"acc"); return {B:[b,c],L:[tag("s",-130,15,180,S.seal?"덮개 있음":"먼지가 들어와요",-24,S.seal?"ok":"bad"),tag("v",160,0,c.h,`${num(life(14,3*SHOCK[S.sh]))}백만`,-26,"")],V:[[160,0,200]]}; }},
      {n:"점검",k:"직접 해보기",h:"수명 전에 미리 살펴요",
       b:`<p>계산 수명이 3,800시간이에요. 수명 전에 <b>여러 번</b> 점검해 소리, 진동, 온도를 봐요.</p>`,
       c:S=>{ const months=3800/S.day/30, times=months/S.gap; return ctl(range("하루 가동","day",S.day,4,24,4,S.day+"시간","4시간","24시간")+range("점검 간격","gap",S.gap,1,12,1,S.gap+"달","자주","드물게"))+`<p>수명 동안 <b>${Math.floor(times)}번</b> 점검해요. ${times<5?"너무 드물어요. 이상을 놓칠 수 있어요.":"이상이 커지기 전에 알아챌 기회가 있어요."}</p>`; },
       r:`‘다섯 번 이상’은 이 앱의 예시 기준이에요. 중요한 기계는 센서로 늘 지켜봐요.`,
       scene:S=>{ const months=3800/S.day/30, n=Math.min(12,Math.floor(months/S.gap)), b=brg("b",-240,0,{kind:"ball",spin:1,size:130}), B=[b,...Array.from({length:n},(_,i)=>part("pack","t"+i,-90+i*38,0,{w:26,d:40,h:36,m:n<5?"bad":"acc"}))]; return {B,L:[tag("e",-240,15,130,"점검 대상",-24),tag("s",30,0,36,n?`점검 ${Math.floor(months/S.gap)}번`:"수명 전 점검 없음",-30,n<5?"bad":"ok")],V:[[340,0,0]]}; }}
    ]};
})();

const LUBE=(()=>{
  const {brg,tag}=ART.mechanism3Drive.kit;
  // 모양을 보여 주는 간단한 모형: x = 점도 × 속도 ÷ 하중 (상대값)
  const mu=x=>.1*Math.exp(-x/.12)+.002+.004*x;
  const filmOf=x=>Math.min(1,x/.8), regime=x=>x<.15?0:x<.55?1:2;
  const REG=["경계 윤활","혼합 윤활","유체 윤활"];
  const CASE=[["막 시동을 걸 때",0,"아직 느려서 기름이 끌려 들어가지 못해요."],["속도가 올라가는 중",1,"일부는 뜨고 일부 돌기는 아직 닿아요."],["빠르고 하중이 알맞을 때",2,"기름막이 두 면을 완전히 떼어놓아요."]];
  const MUS=[.002,.005,.1];
  const heat=(u,F,n)=>u*F*.0125*2*Math.PI*n/60;
  const churn=v=>v?2+(v>.2?(v-.2)*30:0):0;
  const oilLife=t=>8000*2**((70-t)/10);
  const film=(o,cx=0)=>part("mechanism3Film","fm",cx,0,o);
  return {id:"lubrication",title:"윤활과 마찰 손실",sub:"얇은 기름막이 마찰, 열, 수명을 좌우해요.",legend:"모양을 보여 주려고 만든 간단한 모형의 예시 값이에요.",key:"기름막 경계 혼합 유체 윤활 점도 열 손실 윤활유 교체",
    init:()=>({step:0,v:.1,cs:0,pick:-1,vis:2,m:0,F:2000,n:1500,lv:.1,t:70}),
    changed:(S,k)=>{ if(k==="cs") S.pick=-1; },
    goals:[["기름막이 하는 일",0],["속도와 윤활 상태",2],["점도",3],["열 손실 계산",4],["기름 양과 교체",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["기름막","금속 사이를 띄움",0]];
      if(s===1) return [["마찰 계수",mu(S.v).toFixed(3),1],["상태",REG[regime(S.v)],0]];
      if(s===2) return [["고른 상태",S.pick<0?"–":REG[S.pick],1]];
      if(s===3) return [["점도","보통의 "+S.vis/2+"배",0],["마찰 계수",mu(.4*S.vis).toFixed(4),1]];
      if(s===4) return [["마찰 토크",(MUS[S.m]*S.F*.0125).toFixed(2)+"N·m",0],["열 손실",num1(heat(MUS[S.m],S.F,S.n))+"W",1]];
      if(s===5) return [["휘젓는 손실",num1(churn(S.lv))+"W",1]];
      return [["기름 온도",S.t+"℃",0],["교체 기준",num(oilLife(S.t))+"시간",1]]; },
    steps:[
      {n:"기름막",k:"개념",h:"금속을 살짝 띄워요",
       b:`<p>매끈해 보이는 금속도 크게 보면 <b>울퉁불퉁</b>해요. 사이에 <b>기름막</b>이 생기면 돌기끼리 덜 부딪혀요.</p><p>기름은 마찰을 줄이고, 열을 옮기고, 녹을 막아 줘요.</p>`,
       r:`기름막은 아주 얇아요. 그래서 작은 먼지 알갱이도 막을 뚫고 면을 긁을 수 있어요.`,
       scene:()=>({B:[film({film:.7,run:.3},0)],L:[tag("a",-60,20,140,"움직이는 면",-24,""),tag("b",0,40,60,"기름",0,"sun"),tag("c",60,20,0,"고정된 면",40)]})},
      {n:"속도",k:"직접 해보기",h:"빨라지면 마찰이 어떻게 될까",
       b:`<p>속도를 올려 보세요. 막대는 마찰 계수예요. 느릴 때 크고, 뚝 떨어졌다가, 다시 조금씩 커져요.</p>`,
       c:S=>ctl(range("속도","v",S.v,0,2,.05,S.v.toFixed(2)+" (상대)","멈춤","빠름"))+`<p>${["돌기끼리 닿아 마찰이 커요.","기름막이 생기며 마찰이 뚝 떨어져요.","완전히 떠 있어요. 빨라질수록 기름을 비트는 힘이 조금씩 늘어요."][regime(S.v)]}</p>`,
       r:`이 곡선을 스트라이벡 곡선이라고 해요. 마찰 계수는 예시, 제품마다 달라요.`,
       scene:S=>{ const xs=[0,.1,.2,.4,.8,1.2,1.6,2], near=xs.reduce((a,x,i)=>Math.abs(x-S.v)<Math.abs(xs[a]-S.v)?i:a,0), B=chart(xs.map(mu),{x:30,sp:40,w:28,d:40,unit:1500,id:"g",tone:i=>i===near?"sun":"acc"}); return {B:[film({film:filmOf(S.v),run:S.v/2,w:220},-190),...B],L:[tag("f",-190,40,0,REG[regime(S.v)],60,"sun"),above(B[near],`μ ${mu(S.v).toFixed(3)}`,{id:"mu",tone:"sun"}),tag("g",170,0,0,"느림 → 빠름",100)],V:[[320,0,180]]}; }},
      {n:"세 상태",k:"직접 해보기",h:"경계·혼합·유체를 구분해요",
       b:`<p><b>경계</b>는 거의 닿은 상태, <b>혼합</b>은 일부만 닿고, <b>유체</b>는 완전히 뜬 상태예요.</p>`,
       c:S=>ctl(picks("장면","cs",CASE.map(c=>c[0]),S.cs)+GAP+picks("윤활 상태","pick",REG,S.pick))+`<p>${S.pick<0?"그림을 보고 상태를 골라요.":S.pick===CASE[S.cs][1]?`<b>맞아요.</b> ${CASE[S.cs][2]}`:"그림에서 ✕ 표시(닿는 곳)가 얼마나 많은지 다시 봐요."}</p>`,
       r:`마모는 시동과 정지처럼 느린 순간에 생기기 쉬워요.`,
       scene:S=>{ const k=CASE[S.cs][1]; return {B:[film({film:[0,.35,.9][k],run:[.05,.4,.9][k]},0)],L:[tag("s",0,20,150,CASE[S.cs][0],-30,"sun")]}; }},
      {n:"점도",k:"직접 해보기",h:"끈적할수록 좋을까요?",
       b:`<p>끈적한 정도가 <b>점도</b>예요. 뜬 상태에서 점도가 높으면 막은 두꺼워지지만 <b>비트는 힘</b>도 커져요.</p>`,
       c:S=>ctl(range("점도 (보통 = 1)","vis",S.vis,1,6,1,S.vis/2+"배","묽게","끈적하게"))+`<p>${S.vis<2?"막이 얇아 일부가 닿아요. 무거운 하중에는 위험해요.":S.vis>2?"두 면은 떠 있지만 돌리는 힘이 더 들고 열이 늘어요.":"이 조건에서는 면이 떠 있고 손실도 작아요."}</p>`,
       r:`기름은 뜨거워지면 묽어져요. 그래서 운전 온도에서의 점도를 보고 골라요.`,
       scene:S=>{ const x=.4*S.vis, c=part("bar","d",200,0,{w:60,d:60,h:mu(x)*6000,m:S.vis<2?"bad":"sun"}); return {B:[film({film:filmOf(x),run:.9-S.vis*.12,thick:S.vis>3,w:260},-110),c],L:[tag("v",200,0,c.h,`마찰 ${mu(x).toFixed(4)}`,-26,""),tag("t",-110,40,0,S.vis>3?"끈적한 기름":S.vis<2?"묽은 기름":"보통 기름",60,"sun")],V:[[200,0,200]]}; }},
      {n:"열 손실",k:"직접 해보기",h:"마찰은 열로 새요",
       b:`<p><b>토크 = μ × 하중 × 0.0125m</b>, <b>열 = 토크 × 2π × rpm ÷ 60</b>이에요.</p>`,
       c:S=>ctl(picks("상태","m",["볼","기름막 미끄럼","금속 접촉"],S.m)+range("하중","F",S.F,500,5000,500,num(S.F)+"N","가벼움","무거움")+range("회전","n",S.n,300,3000,300,num(S.n)+"rpm","느림","빠름"))+`<p><b>${num1(heat(MUS[S.m],S.F,S.n))}W</b>가 열이 돼요.</p>`,
       r:`마찰 계수는 예시, 제품마다 달라요.`,
       scene:S=>{ const w=heat(MUS[S.m],S.F,S.n), b=brg("b",-120,0,{kind:S.m?"plain":"ball",spin:S.n/1500,size:180,st:w>100?"bad":"ok"}), c=part("bar","d",170,0,{w:70,d:70,h:6+Math.sqrt(w)*5,m:w>100?"bad":"sun"}); return {B:[b,c],L:[tag("v",170,0,c.h,`열 ${num1(w)}W`,-28,w>100?"bad":"sun"),tag("n",-120,15,0,["볼 베어링","기름막 미끄럼","금속 접촉"][S.m],40)],V:[[170,0,250]]}; }},
      {n:"기름 양",k:"직접 해보기",h:"많이 넣으면 더 좋을까",
       b:`<p>기름통에 잠긴 베어링이에요. 너무 많으면 구슬이 기름을 <b>휘젓느라</b> 힘이 들고 뜨거워져요.</p>`,
       c:S=>ctl(range("기름 높이","lv",S.lv,0,1,.1,Math.round(S.lv*100)+"%","없음","가득"))+`<p>${S.lv===0?"<b>기름이 없어요.</b> 면이 닿아 곧 상해요.":S.lv<=.2?"맨 아래 구슬이 적셔질 만큼이면 충분해요.":"구슬이 기름 속을 헤쳐 가요. 손실과 열이 늘어요."}</p>`,
       r:`누운 축은 맨 아래 구슬의 가운데 높이를 자주 기준 삼아요. 설명서를 따라요.`,
       scene:S=>{ const b=brg("b",-80,0,{kind:"ball",spin:1,size:220,oil:S.lv,st:S.lv===0?"bad":"ok"}), c=part("bar","d",180,0,{w:60,d:60,h:churn(S.lv)*6,m:S.lv>.2?"bad":"sun"}); return {B:[b,c],L:[tag("v",180,0,c.h,`휘젓기 ${num1(churn(S.lv))}W`,-28,S.lv>.2?"bad":"mute"),tag("n",-80,15,0,S.lv===0?"마른 상태":S.lv<=.2?"알맞음":"너무 많음",40,S.lv===0||S.lv>.2?"bad":"ok")],V:[[180,0,220]]}; }},
      {n:"교체",k:"직접 해보기",h:"뜨거운 기름은 빨리 늙어요",
       b:`<p>기름은 쓰면서 산화하고 먼지가 섞여요. 흔히 <b>10℃ 오를 때마다 수명이 절반</b>쯤으로 어림해요.</p>`,
       c:S=>ctl(range("기름 온도","t",S.t,60,100,10,S.t+"℃","60℃","100℃"))+`<p>70℃에서 8,000시간인 기름이라면 지금은 약 <b>${num(oilLife(S.t))}시간</b>에 갈아요. 색이 탁하거나 쇳가루가 보이면 더 일찍 살펴요.</p>`,
       r:`8,000시간은 예시예요. 실제 교체 시기는 설명서와 기름 분석으로 정해요.`,
       scene:S=>{ const k=(S.t-60)/40, can=part("bucket","oil",-150,0,{w:120,d:120,h:150,n:8,max:10}), c=part("bar","d",150,0,{w:70,d:70,h:oilLife(S.t)/90,m:S.t>=90?"bad":"acc"}), m=part("pack","tmp",0,0,{w:30,d:30,h:20+k*130,m:S.t>=90?"bad":"sun"}); return {B:[can,m,c],L:[tag("a",-150,0,0,"윤활유",60),tag("t",0,0,m.h,`${S.t}℃`,-26,"sun"),tag("v",150,0,c.h,`${num(oilLife(S.t))}시간`,-26,"")],V:[[150,0,200]]}; }}
    ]};
})();
