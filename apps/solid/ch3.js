"use strict";
/* ═════════ 3장 초전도와 자성 ═════════ */
/* 새 부품 셋: solid3Plot 그래프 판, solid3Mag 자석·원판·고리·액체통·열차, solid3Tile 화살표와 이온이 놓인 판 */
{
  const INK="#1c2940";
  // 그래프 판. 값은 모두 0~1: lines[{a:점들,c,wd,dash}], fills[{a,c}], dots[[u,v,색]], words[[u,v,글,색,크기]]
  ART.solid3Plot=(w,d,h,o)=>{ const X=u=>16+u*(w-30), Z=v=>24+v*(h-38), Q=a=>a.map(([u,v])=>[X(u),d,Z(v)]);
    let s=cube(0,0,0,w,d,h,MAT.white);
    for(const f of o.fills||[]) s+=pg(Q(f.a),f.c,NOL);
    s+=line(Q([[0,1],[0,0],[1,0]]),INK,2);
    for(const l of o.lines||[]) s+=line(Q(l.a),l.c||"var(--acc)",l.wd||3,l.dash?'stroke-dasharray="6 6"':"");
    for(const [u,v,c] of o.dots||[]) s+=line([[X(u),d,Z(v)],[X(u)+.1,d,Z(v)]],INK,15)+line([[X(u),d,Z(v)],[X(u)+.1,d,Z(v)]],c||"var(--sun)",10);
    for(const [u,v,t,c,fs] of o.words||[]) s+=word(t,"F",X(u),d,Z(v),fs||16,c||INK);
    if(o.across) s+=word(o.across,"F",w*.6,d,9,15,INK);
    if(o.up) s+=word(o.up,"F",46,d,h-8,15,INK);
    return s; };
  ART.solid3Mag=(w,d,h,o)=>{ const k=o.kind||"bar", r=Math.min(w,d)/2-1, cx=w/2, cy=d/2;
    if(k==="bar") return cube(0,0,0,w/2,d,h,MAT.bad)+cube(w/2,0,0,w/2,d,h,MAT.acc)+word("N","F",w*.25,d,h/2,Math.min(20,h*.75),"#fff")+word("S","F",w*.75,d,h/2,Math.min(20,h*.75),"#fff");
    if(k==="puck") return cyl(cx,cy,0,r,h,MAT[o.m||"navy"])+disc(cx,cy,h,r*.7,"rgba(255,255,255,.16)",NOL)+(o.text?word(o.text,"T",cx,cy,h,o.fs||18,"#fff"):"");
    if(k==="ring") return cyl(cx,cy,0,r,h,MAT[o.m||"steel"])+disc(cx,cy,h,r*.66,"var(--pad-r,#c3d1df)")+disc(cx,cy,h-4,r*.56,"var(--pad,#fff)",NOL);
    if(k==="dewar") return cyl(cx,cy,0,r,h,MAT.steel)+disc(cx,cy,h,r*.8,o.liquid||"#bfe3f7")+(o.text?word(o.text,"T",cx,cy,h,o.fs||17,INK):"");
    // 열차: 뜨면 바퀴를 접고, 옆에 초전도 자석이 보여요
    let s="", z=o.wheels?12:4; if(o.wheels) for(const x of [w*.14,w*.74]) s+=cube(x,d*.78,0,w*.12,d*.2,14,MAT.off);
    s+=cube(0,0,z,w*.86,d,h-z-6,MAT.white)+cube(w*.86,d*.12,z,w*.14,d*.76,(h-z-6)*.6,MAT.white);
    for(let i=0;i<6;i++) s+=onF(w*(.06+i*.13),z+(h-z-6)*.55,w*.09,(h-z-6)*.26,d,"#35445f");
    for(let i=0;i<3;i++) s+=onF(w*(.1+i*.27),z+4,w*.14,(h-z-6)*.24,d,"var(--sun)",'class="k"');
    return s; };
  // 판: cols×rows 칸의 화살표(angs, 라디안), 또는 이온(ions[[u,v,크기]])과 전자(els[[u,v,색]])
  ART.solid3Tile=(w,d,h,o)=>{ let s=cube(0,0,0,w,d,h,MAT[o.m||"pad"]);
    if(o.angs){ const c=o.cols, r=o.rows, gx=w/c, gy=d/r, L=Math.min(gx,gy)*.72;
      o.angs.forEach((a,i)=>{ const x=(i%c+.5)*gx, y=(Math.floor(i/c)+.5)*gy, ux=Math.cos(a), uy=Math.sin(a), tip=[x+ux*L/2,y+uy*L/2,h], col=ux>.5?"var(--acc)":ux<-.5?"var(--bad)":"var(--sun-d)", wd=Math.max(1.8,Math.min(4,L*.1));
        s+=line([[x-ux*L/2,y-uy*L/2,h],tip],col,wd)+line([[tip[0]-ux*L*.3-uy*L*.22,tip[1]-uy*L*.3+ux*L*.22,h],tip,[tip[0]-ux*L*.3+uy*L*.22,tip[1]-uy*L*.3-ux*L*.22,h]],col,wd); }); }
    for(const [u,v,r] of o.ions||[]) s+=cyl(u*w,v*d,h,r||13,8,MAT.steel)+word("+","T",u*w,v*d,h+8,17,INK);
    for(const [u,v,c] of o.els||[]) s+=cyl(u*w,v*d,h,8,14,MAT[c||"sun"])+word("−","T",u*w,v*d,h+14,15,INK);
    return s; };
  SIZE.solid3Plot=[320,16,210]; SIZE.solid3Mag=[90,44,30]; SIZE.solid3Tile=[320,220,14];
}

const ZEROR=(()=>{
  const METAL=[["알루미늄",1.2],["수은",4.2],["납",7.2],["니오븀",9.3]];
  // 구리 저항: 온도 때문에 생기는 몫(블로흐-그뤼나이젠 식)에 불순물 몫 1%를 더해요
  const bg=memo(T=>{ const top=343/T, n=600; let sum=0; for(let i=0;i<n;i++){ const x=(i+.5)*top/n; sum+=x**5/((Math.exp(x)-1)*(1-Math.exp(-x))); } return (T/343)**5*sum*top/n; });
  const copper=T=>.01+.99*bg(T)/bg(300);
  const TEMPS=[300,200,150,100,77,50,30,20,10,4];
  const TIMES=[["켠 순간",0],["0.0001초",1e-4],["0.001초",1e-3],["1초",1],["1년",3.15e7]], TAU=1.5e-4;
  const COOL=[["액체 헬륨",4.2],["액체 질소",77]], MATS=[["알루미늄",1.2],["납",7.2],["니오븀",9.3],["YBCO",93]];
  const COLD=[4.30,4.28,4.26,4.24,4.22,4.20,4.18,4.16,4.14,4.12], hg=T=>T>4.2?.1:0;
  // 345 kV, 100 km, km마다 0.03 Ω인 3상 송전선
  const loss=mw=>{ const I=mw*1e6/(Math.sqrt(3)*345e3); return {I,mw:3*I*I*3/1e6}; };
  const ringPts=(r,z)=>seq(25,i=>[r*Math.cos(i/24*2*Math.PI),r*Math.sin(i/24*2*Math.PI),z]);
  return {id:"zero-resistance",title:"저항이 갑자기 사라지는 온도",sub:"아주 차갑게 식히면, 어떤 물질은 전기 저항이 0이 돼요.",legend:EX,key:"초전도 임계 온도 수은 오너스 액체 헬륨 액체 질소 송전",
    init:()=>({step:0,t:8,n:0,mt:3,mat:1,ct:0,time:0,ring:0,cool:0,sm:1,mw:500,line:0}),
    enter:S=>{ S.n=0; S.t=8; },
    acts:{cool:S=>{ if(S.n>=COLD.length) return false; S.n++; if(S.n>=COLD.length) return false; }, again:S=>{ S.n=0; }},
    goals:[["식히다가 사라지는 저항",1],["서서히가 아니라 갑자기",2],["물질마다 다른 온도",3],["보통 도선과 다른 점",4],["냉각재와 쓸모",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["구리 도선","전류가 흐르면 열",0]]; if(s===1) return [["온도",S.t.toFixed(1)+" K",0],["수은의 저항",hg(S.t)?"약 0.1 Ω":"0 Ω",1]];
      if(s===2) return [["온도",S.n?COLD[S.n-1].toFixed(2)+" K":"–",0],["저항",S.n?(hg(COLD[S.n-1])?"약 0.1 Ω":"0 Ω"):"–",1]];
      if(s===3) return [["온도",S.mt+" K",0],["초전도인 금속",METAL.filter(m=>S.mt<m[1]).length+" / 4개",1]];
      if(s===4) return [["온도",TEMPS[S.ct]+" K",0],["구리의 저항",(copper(TEMPS[S.ct])*100).toFixed(1)+"%",1]];
      if(s===5){ const i=S.ring?1:Math.exp(-TIMES[S.time][1]/TAU); return [["지난 시간",TIMES[S.time][0],0],["남은 전류",pct(i),1]]; }
      if(s===6) return [["냉각재",COOL[S.cool][1]+" K",0],[MATS[S.sm][0]+" 임계 온도",MATS[S.sm][1]+" K",1]];
      const a=loss(S.mw); return [["전류",num(a.I)+" A",0],["선에서 나는 열",S.line?"직류라면 0":a.mw.toFixed(1)+" MW",1]]; },
    steps:[
      {n:"저항",k:"개념",h:"전기는 가는 길에 부딪혀요",
       b:`<p>사람 많은 복도를 달리면 자꾸 부딪히죠. 도선 속 전자도 흔들리는 <b>이온</b>에 부딪혀요. 이 방해가 <b>저항</b>이에요.</p><p>부딪힌 에너지는 열이 돼요. 그럼 아주 차갑게 식히면 어떻게 될까요?</p>`,
       scene:()=>{ const t=part("solid3Tile","lat",0,0,{ions:[[.2,.22],[.5,.18],[.8,.24],[.18,.52],[.52,.55],[.82,.5],[.22,.82],[.48,.8],[.78,.84]],els:[[.35,.36],[.66,.68],[.08,.68]]}); return {B:[t],L:[above(t,"흔들리는 이온(+)과 전자(−)"),under(t,"금속 도선 속")],W:[{p:[[-180,-33,30],[-60,-30,30],[-40,35,30],[60,30,30],[80,-35,30],[180,-30,30]],tone:"sun",over:1,flow:go2(3,"sun",3)}]}; }},
      {n:"식히기",k:"직접 해보기",h:"수은을 직접 식혀 보세요",
       b:`<p>1911년, 오너스 연구팀은 수은을 액체 헬륨으로 식혔어요. 약 <b>4.2 K</b>에서 저항이 사라졌어요. 0 K은 영하 273°C예요.</p>`,
       c:S=>ctl(range("온도","t",S.t,2,8,.1,S.t.toFixed(1)+" K","차갑게","덜 차갑게"))+`<p>${S.t>4.2?"아직 저항이 있어요. 4.2 K 아래로 내려 보세요.":"저항이 0이 됐어요. 이 상태를 <b>초전도</b>라고 해요."}</p>`,
       r:`K(켈빈)은 가장 낮은 온도를 0으로 잡은 눈금이에요. 값은 자료마다 조금 달라요.`,
       scene:S=>{ const u=t=>(t-2)/6, g=part("solid3Plot","pl",-40,0,{lines:[{a:[[0,0],[u(4.2),0],[u(4.2),.6],[1,.68]]}],dots:[[u(S.t),S.t>4.2?.6+(S.t-4.2)/3.8*.08:0]],words:[[u(4.2),.82,"4.2 K"]],up:"저항",across:"온도 →"}), c=part("solid3Mag","hg",220,60,{kind:"dewar",w:90,d:90,h:80,text:"수은",liquid:S.t>4.2?"#d7dde6":"#bfe3f7"}); return {B:[g,c],L:[above(g,S.t>4.2?"보통 상태":"초전도 상태",{tone:S.t>4.2?"mute":"ok"}),under(c,S.t.toFixed(1)+" K")]}; }},
      {n:"갑자기",k:"직접 해보기",h:"조금씩 줄지 않고 뚝 끊겨요",
       b:`<p>이번엔 4.30 K부터 <b>0.02 K씩</b> 식혀 볼게요. 막대는 저항이에요. 서서히 낮아질까요?</p>`,
       c:S=>ctl(playBtn("cool","조금씩 식히기",600)+act("again","처음부터",1))+`<p>${!S.n?"누르면 막대가 하나씩 생겨요.":hg(COLD[S.n-1])?"온도가 내려가도 저항은 거의 그대로예요.":"어느 순간 <b>뚝</b> 끊겨 0이 됐어요. 이 온도가 <b>임계 온도</b>(T<sub>c</sub>)예요."}</p>`,
       r:`실제 시료는 불순물 때문에 아주 좁은 온도 폭에 걸쳐 떨어지기도 해요.`,
       scene:S=>{ const B=COLD.map((t,i)=>part("bar","cd"+i,-270+i*60,0,{w:42,d:50,h:i<S.n?(hg(t)?130:4):2,m:i>=S.n?"off":hg(t)?"acc":"green",grow:1})), L=[under(B[0],"4.30 K"),under(B[9],"4.12 K")]; if(S.n) L.push(above(B[S.n-1],COLD[S.n-1].toFixed(2)+" K",{tone:"sun"})); return {B,L,V:[[0,0,170]]}; }},
      {n:"물질마다",k:"직접 해보기",h:"임계 온도는 저마다 달라요",
       b:`<p>초전도가 되는 온도는 물질마다 달라요. 온도를 바꿔서 어느 금속이 <b>먼저</b> 초전도가 되는지 보세요.</p>`,
       c:S=>{ const on=METAL.filter(m=>S.mt<m[1]); return ctl(range("온도","mt",S.mt,0,12,.5,S.mt+" K","0 K","12 K"))+`<p>${on.length?`초전도: <b>${on.map(m=>m[0]).join(", ")}</b>`:"넷 다 아직 보통 상태예요. 더 식혀 보세요."}</p>`; },
       r:`모든 금속이 초전도가 되는 건 아니에요. 구리나 금은 지금까지 관측되지 않았어요.`,
       scene:S=>{ const B=METAL.map(([n,tc],i)=>part("bar","mb"+i,-225+i*150,0,{w:80,d:70,h:tc*18,m:S.mt<tc?"acc":"steel",grow:1})); return {B,L:B.flatMap((b,i)=>[above(b,METAL[i][1]+" K",{tone:S.mt<METAL[i][1]?"ok":"mute"}),under(b,METAL[i][0])])}; }},
      {n:"보통 도선",k:"직접 해보기",h:"구리는 식혀도 저항이 남아요",legend:"불순물 몫을 1%로 놓고 식으로 계산했어요.",
       b:`<p>구리도 식히면 이온이 덜 흔들려 저항이 줄어요. 하지만 <b>불순물</b>에는 여전히 부딪혀요.</p>`,
       c:S=>{ const T=TEMPS[S.ct]; return ctl(range("구리의 온도","ct",S.ct,0,TEMPS.length-1,1,T+" K","300 K","4 K"))+`<p>${T>50?`상온의 ${(copper(T)*100).toFixed(0)}%예요. 식힐수록 줄어들어요.`:`거의 바닥이에요. 그래도 <b>0은 아니에요.</b> 남은 건 불순물 몫이에요.`}</p>`; },
       r:`깨끗한 구리일수록 남는 저항이 작아요. 그래도 초전도의 0과는 달라요.`,
       scene:S=>{ const T=TEMPS[S.ct], u=t=>t/300, g=part("solid3Plot","pl",0,0,{lines:[{a:[4,10,20,30,50,77,100,150,200,250,300].map(t=>[u(t),copper(t)*.85])},{a:[[0,.01*.85],[1,.01*.85]],c:"var(--bad)",dash:1,wd:2}],dots:[[u(T),copper(T)*.85]],words:[[.8,.12,"불순물 몫","var(--bad-d)",15]],up:"구리 저항",across:"온도 →"}); return {B:[g],L:[above(g,`${T} K에서 ${(copper(T)*100).toFixed(1)}%`,{tone:"sun"})]}; }},
      {n:"도는 전류",k:"직접 해보기",h:"고리에 전류를 돌려 두면요?",legend:"지름 10cm, 굵기 2mm 고리로 어림 계산했어요.",
       b:`<p>고리에 전류를 흐르게 한 뒤 전지를 떼요. 저항이 있으면 전류는 금방 사라져요.</p>`,
       c:S=>ctl(picks("고리","ring",["식힌 구리","초전도체"],S.ring)+GAP+range("지난 시간","time",S.time,0,4,1,TIMES[S.time][0],"처음","1년"))+`<p>${S.ring?"줄어드는 것을 <b>재기 어려울 만큼</b> 그대로예요.":!S.time?"막 전지를 뗐어요. 시간을 넘겨 보세요.":S.time===1?"벌써 절반쯤 남았어요.":"구리 고리의 전류는 눈 깜짝할 새 사라졌어요."}</p>`,
       r:`초전도 고리의 전류는 몇 년을 지켜봐도 줄어드는 것이 보이지 않았다고 해요.`,
       scene:S=>{ const i=S.ring?1:Math.exp(-TIMES[S.time][1]/TAU), g=part("solid3Mag","rg",0,0,{kind:"ring",w:240,d:240,h:24,m:S.ring?"violet":"card"}), m=part("bar","cur",230,-60,{w:50,d:50,h:Math.max(3,i*140),m:"sun",grow:1}); return {B:[g,m],L:[under(g,S.ring?"초전도 고리":"구리 고리"),above(m,"전류 "+pct(i),{tone:i>.3?"sun":"mute"})],W:[{p:ringPts(98,28),tone:i>.01?"sun":"mute",over:1,flow:i>.01?{n:Math.max(1,Math.round(i*6)),dur:3,tone:"sun"}:null}],V:[[230,-60,150]]}; }},
      {n:"냉각재",k:"직접 해보기",h:"무엇으로 식힐까요?",
       b:`<p>흔한 냉각재는 <b>액체 헬륨</b>(약 4 K)과 <b>액체 질소</b>(약 77 K)예요. 담그면 그 온도가 된다고 해요.</p>`,
       c:S=>ctl(picks("냉각재","cool",COOL.map(c=>c[0]),S.cool)+GAP+picks("물질","sm",MATS.map(m=>m[0]),S.sm))+`<p>${COOL[S.cool][1]<MATS[S.sm][1]?`임계 온도보다 차가워서 <b>초전도가 돼요.</b>`:`임계 온도까지 못 내려가요. 초전도가 <b>안 돼요.</b>`}</p>`,
       r:`질소는 공기에서 얻어 헬륨보다 훨씬 싸요. YBCO는 구리산화물 세라믹이에요.`,
       scene:S=>{ const [cn,ct]=COOL[S.cool], [mn,mt]=MATS[S.sm], ok=ct<mt, c=part("solid3Mag","hg",-170,40,{kind:"dewar",w:130,d:130,h:100,text:ct+" K",liquid:S.cool?"#cfe0f5":"#bfe3f7"}), a=part("bar","ta",60,0,{w:70,d:60,h:Math.sqrt(ct)*20,m:"teal",grow:1}), b=part("bar","tb",200,0,{w:70,d:60,h:Math.sqrt(mt)*20,m:ok?"acc":"bad",grow:1}); return {B:[c,a,b],L:[under(c,cn),above(a,"냉각재",{tone:"mute"}),above(b,mn,{tone:ok?"ok":"bad"}),under(b,ok?"초전도":"보통 상태",{tone:ok?"ok":"bad"})],V:[[60,0,200],[200,0,200]]}; }},
      {n:"송전선",k:"직접 해보기",h:"열이 안 나는 전깃줄",legend:"345 kV, 100 km, km당 0.03 Ω인 선의 예시 계산이에요.",
       b:`<p>보통 송전선은 I²R만큼 열이 나요. 발전소 전기를 멀리 보내는 일은 power 앱에서 다뤄요.</p>`,
       c:S=>ctl(range("보내는 전력","mw",S.mw,100,1000,100,num(S.mw)+" MW","적게","많이")+picks("전깃줄","line",["보통 선","초전도 선"],S.line))+`<p>${S.line?"선의 열은 사라지지만 <b>냉각에 전기</b>가 들어요. 교류는 손실도 조금 남아요.":`전류 ${num(loss(S.mw).I)} A에서 <b>${loss(S.mw).mw.toFixed(1)} MW</b>가 열로 새요.`}</p>`,
       scene:S=>{ const a=part("tower","gen",-270,0,{icon:"bolt"}), b=part("tower","city",270,0,{h:100}), c=part("bar","ls",0,120,{w:60,d:60,h:S.line?3:4+loss(S.mw).mw*5,m:"bad",grow:1}), W=[{...link(a,b),tone:S.line?"acc":"road",flow:go2(3-S.mw/500,"sun",3)}]; return {B:[a,b,c],L:[under(a,"발전소"),under(b,"도시"),above(c,S.line?"열 0":"열 "+loss(S.mw).mw.toFixed(1)+" MW",{tone:S.line?"ok":"bad"})],W,V:[[0,120,140]]}; }}
    ]};
})();

const MEISSNER=(()=>{
  const MU=4e-7*Math.PI, MM=.25;
  // 초전도 평판 위 작은 자석: 거울 속 자석이 미는 힘 F = 3μ0 m² / (32π h⁴)
  const height=g=>Math.pow(3*MU*MM*MM/(32*Math.PI*(g/1000)*9.8),.25)*100;
  const puck=(id,cx,o={})=>part("solid3Mag",id,cx,0,{kind:"puck",w:190,d:190,h:36,...o});
  const mag=(z,o={},id="mg",cx=0)=>part("solid3Mag",id,cx,0,{z,...o});
  // 자석에서 나온 자기장 선 (세로 단면). pass면 원판을 뚫고 지나가요.
  const field=(zm,pass,cx=0,top=36)=>[-2,-1,1,2].map(k=>({p:seq(9,i=>{ const t=i/8; return pass?[cx+k*16+k*16*t*t,0,zm+(-30-zm)*t]:[cx+k*16+k*52*t,0,top+8+(zm-top-8)*(1-t)**2+(Math.abs(k)-1)*16*t]; }),tone:"acc",over:1}));
  const ring=(r,z)=>seq(25,i=>[r*Math.cos(i/24*2*Math.PI),r*Math.sin(i/24*2*Math.PI),z]);
  return {id:"meissner",title:"자석이 떠오르는 까닭",sub:"초전도체는 저항만 없는 게 아니라, 자기장을 밖으로 밀어내요.",legend:EX,key:"마이스너 효과 자기부상 렌츠 완전 도체 반자성",
    init:()=>({step:0,near:3,order:0,str:2,bz:0,v:0,g:2,T:77,speed:0}),
    enter:S=>{ S.bz=0; S.v=0; },
    acts:{push:S=>{ S.bz=-30; S.v=0; }, settle:(S,dt)=>{ for(let i=0;i<8;i++){ S.v+=(-90*S.bz-4*S.v)*.008; S.bz+=S.v*.008; } if(Math.abs(S.bz)<.3&&Math.abs(S.v)<3){ S.bz=S.v=0; return false; } },
      tap:S=>{ S.bz=-34; S.v=0; }},
    goals:[["자기장을 밀어내기",0],["완전 도체와 다른 점",1],["표면 전류가 맞서기",2],["떠 있는 높이",4],["온도와 자기부상",5]],
    hud:S=>{ const s=S.step; if(s===0){ const h=1+S.near*.5; return [["자석 높이",h.toFixed(1)+" cm",0],["3 cm일 때의",num1(Math.pow(3/h,4))+"배 힘",1]]; } if(s===1) return [["완전 도체 속 자기장",S.order?"남아 있어요":"없어요",0],["초전도체 속 자기장","없어요",1]]; if(s===2) return [["자석 세기",S.str+"단계",0],["표면 전류",S.str?S.str+"배":"0",1]]; if(s===3) return [["자석",S.bz?"흔들리는 중":"제자리",1]]; if(s===4) return [["자석 + 짐",S.g+" g",0],["떠 있는 높이",height(S.g).toFixed(2)+" cm",1]]; if(s===5) return [["원판 온도",S.T+" K",0],["자석",S.T<93?"떠 있어요":"내려앉았어요",1]]; return [["속도",S.speed+" km/h",0],["열차",S.speed>=150?"떠서 달려요":"바퀴로 가요",1]]; },
    steps:[
      {n:"가까이",k:"직접 해보기",h:"식힌 원판에 자석을 대 보세요",legend:"작은 자석과 넓은 초전도 평판 모형으로 계산했어요.",
       b:`<p>초전도 원판 위로 작은 자석을 내려요. 선은 <b>자기장</b>이 뻗는 길이에요. 원판 속으로 들어갈까요?</p>`,
       c:S=>ctl(range("자석 높이","near",S.near,1,7,1,(1+S.near*.5).toFixed(1)+" cm","가까이","멀리"))+`<p>${S.near<3?"선이 원판 위에서 옆으로 휘어요. 가까울수록 미는 힘이 <b>훨씬</b> 세져요.":"멀면 살살 밀어요. 선은 원판 속으로 들어가지 않아요."}</p>`,
       r:`자기장을 밀어내는 이 성질을 <b>마이스너 효과</b>라고 해요. 1933년에 알려졌어요.`,
       scene:S=>{ const z=56+S.near*20, p=puck("pk",0), m=mag(z); return {B:[p,m],L:[under(p,"초전도 원판"),above(m,"자석")],W:field(z,0),V:[[0,0,230],[-140,0,0],[140,0,0]]}; }},
      {n:"완전 도체",k:"직접 해보기",h:"저항 0만으로는 설명이 안 돼요",
       b:`<p>저항만 0인 <b>완전 도체</b>를 상상해요. 이런 물질은 속의 자기장이 <b>바뀌지 않게</b> 버티기만 해요. 순서를 바꿔 비교해 보세요.</p>`,
       c:S=>ctl(picks("순서","order",["식힌 뒤 자석 대기","자석 댄 채 식히기"],S.order))+`<p>${S.order?"완전 도체는 원래 있던 자기장을 <b>그대로 품어요.</b> 초전도체는 <b>밀어내요.</b>":"이 순서에서는 둘 다 자기장을 막아요. 다른 순서도 해 보세요."}</p>`,
       r:`그래서 초전도는 ‘저항 0’과 다른 새로운 상태예요. 약한 자기장일 때의 이야기예요.`,
       scene:S=>{ const a=puck("pc",-150,{m:"steel",w:150,d:150}), b=puck("pk",150,{w:150,d:150}), m=mag(130,{},"m1",-150), n=mag(130,{},"mg",150); return {B:[a,b,m,n],L:[under(a,"완전 도체(상상)"),under(b,"초전도체"),above(m,S.order?"뚫고 지나감":"막음",{tone:S.order?"bad":"mute"}),above(n,"밀어냄",{tone:"ok"})],W:[...field(130,S.order,-150),...field(130,0,150)],V:[[-150,0,-30]]}; }},
      {n:"겉 전류",k:"직접 해보기",h:"겉에 흐르는 전류가 맞서요",
       b:`<p>자석이 다가오면 원판 겉에 전류가 생겨 <b>반대 자기장</b>을 만들어요. 변화를 거스르는 렌츠 법칙은 em 앱에서 다뤄요.</p>`,
       c:S=>ctl(range("자석 세기","str",S.str,0,4,1,S.str?S.str+"단계":"없음","없음","세게"))+`<p>${S.str?"자석이 셀수록 겉 전류도 커져요. 저항이 없어서 <b>계속 흘러요.</b>":"자석이 없으면 겉 전류도 없어요."}</p>`,
       r:`전류는 겉의 아주 얇은 층(수십~수백 nm)에 흘러요. 그 안쪽 자기장은 거의 0이에요.`,
       scene:S=>{ const p=puck("pk",0,{w:220,d:220}), B=[p], L=[under(p,"겉에 도는 전류")]; if(S.str){ const m=mag(150,{w:60+S.str*18,h:20+S.str*5}); B.push(m); L.push(above(m,"자석")); } return {B,L,W:S.str?[{p:ring(88,40),tone:"sun",over:1,flow:{n:S.str*2,dur:4.5-S.str*.8,tone:"sun"}},...field(150,0).slice(1,3)]:[{p:ring(88,40),tone:"mute",over:1}],V:[[0,0,220]]}; }},
      {n:"공중에",k:"직접 해보기",h:"톡 눌러도 다시 떠올라요",
       b:`<p>아래에서 미는 힘과 자석 무게가 같아지는 곳에서 <b>공중에 멈춰요.</b> 눌렀을 때를 보세요.</p>`,
       c:S=>ctl(act("tap","자석 톡 누르기")+playBtn("settle","놓기",30))+`<p>${S.bz<0?"눌리면 미는 힘이 커져요. ‘놓기’를 눌러 보세요.":S.bz>0?"이번엔 높아져서 무게가 더 세요. 다시 내려와요.":"두 힘이 같아서 제자리에 떠 있어요."}</p>`,
       r:`YBCO 원판은 자기장 일부를 붙잡아 두어, 자석이 옆으로도 잘 안 벗어나요.`,
       scene:S=>{ const z=112+S.bz, p=puck("pk",0), m=mag(z); return {B:[p,m],L:[under(p,"액체 질소로 식힌 원판"),above(m,"자석")],W:[{p:[[-90,0,z],[-90,0,z-30-(-S.bz)]],tone:"mute",over:1},{p:[[90,0,44],[90,0,Math.max(54,z-S.bz*1.5)]],tone:"sun",arrow:1,over:1},{p:[[125,0,z+30],[125,0,z-40]],tone:"bad",arrow:1,over:1}],V:[[0,0,220],[-140,0,0],[150,0,0]]}; }},
      {n:"무게",k:"직접 해보기",h:"무거우면 얼마나 낮아질까요?",legend:"작은 자석과 넓은 초전도 평판 모형으로 계산했어요.",
       b:`<p>2 g 자석 위에 가벼운 짐을 올려요. 가까울수록 미는 힘이 빠르게 커져서, 조금만 내려가도 버텨요.</p>`,
       c:S=>ctl(range("자석 + 짐의 무게","g",S.g,2,32,2,S.g+" g","가볍게","무겁게"))+`<p>높이 <b>${height(S.g).toFixed(2)} cm</b>예요. ${S.g>=32?"무게가 16배여도 높이는 절반이에요.":S.g>2?`처음 2 g일 때는 ${height(2).toFixed(2)} cm였어요.`:"짐을 올려 보세요."}</p>`,
       r:`이 모형에서 미는 힘은 높이의 네제곱에 반비례해요. 실제 원판은 조금 달라요.`,
       scene:S=>{ const z=36+height(S.g)*70, p=puck("pk",0), m=mag(z), B=[p,m]; if(S.g>2) B.push(part("pack","wt",0,0,{z:z+30,w:34,d:30,h:6+S.g,m:"card"})); return {B,L:[under(p,"초전도 원판"),{id:"ht",x:110,y:0,z:36+height(S.g)*35,dy:0,text:height(S.g).toFixed(2)+" cm",tone:"sun"}],W:[{p:[[62,0,38],[62,0,z]],tone:"sun",over:1}],V:[[0,0,240]]}; }},
      {n:"데우면",k:"직접 해보기",h:"T꜀를 넘으면 떨어져요",
       b:`<p>YBCO 원판의 임계 온도는 약 <b>93 K</b>예요. 액체 질소(77 K)에서 꺼내 두면 서서히 따뜻해져요.</p>`,
       c:S=>ctl(range("원판 온도","T",S.T,77,120,1,S.T+" K","77 K","120 K"))+`<p>${S.T<93?"아직 93 K보다 차가워서 떠 있어요.":"초전도가 사라졌어요. 자기장이 원판을 지나가고 자석은 <b>내려앉아요.</b>"}</p>`,
       r:`아주 차가운 것은 맨손으로 만지면 동상을 입어요. 실험은 보호 장비를 갖추고 해요.`,
       scene:S=>{ const ok=S.T<93, z=ok?112:36, p=puck("pk",0,{m:ok?"navy":"card"}), m=mag(z); return {B:[p,m],L:[under(p,ok?"초전도 상태":"보통 상태",{tone:ok?"ok":"bad"}),above(m,"자석")],W:ok?field(z,0):field(z+30,1),V:[[0,0,200],[0,0,-30],[-140,0,0],[140,0,0]]}; }},
      {n:"부상열차",k:"직접 해보기",h:"떠서 달리는 열차",
       b:`<p>일본의 초전도 리니어는 열차에 <b>초전도 자석</b>을 실어요. 달리면 선로 코일에 전류가 생겨 떠받쳐요. 열차 이야기는 rail 앱에서 해요.</p>`,
       c:S=>ctl(range("속도","speed",S.speed,0,500,50,S.speed+" km/h","정지","500"))+`<p>${S.speed>=150?"선로와 <b>약 10 cm</b> 떨어져 떠서 달려요.":"느릴 때는 미는 힘이 모자라 <b>바퀴</b>로 가요."}</p>`,
       r:`이 열차는 마이스너 효과가 아니라, 초전도 전자석의 센 자기장을 써서 떠요.`,
       scene:S=>{ const up=S.speed>=150, g=part("pad","way",0,0,{w:520,d:110,h:14}), coils=seq(6,i=>part("pack","cl"+i,-210+i*84,78,{w:40,d:16,h:34,m:"card"})), t=part("solid3Mag","tr",0,0,{kind:"train",z:up?38:14,w:300,d:70,h:90,wheels:up?0:1}); return {B:[g,t,...coils],L:[above(t,up?"떠서 달려요":"바퀴로 가요",{tone:up?"ok":"mute"}),under(coils[2],"선로 코일")],V:[[0,0,170]]}; }}
    ]};
})();

const COOPER=(()=>{
  const KB=.08617, MAT2=[["알루미늄",1.2],["납",7.2],["니오븀",9.3]];
  const gap=r=>r>=1?0:r<=0?1:Math.tanh(1.74*Math.sqrt(1/r-1));
  const hgTc=m=>4.185*Math.sqrt(199.5/m);
  const HOT=[["수은",4.2,1911],["니오븀",9.3,1930],["이붕소마그네슘",39,2001],["YBCO",93,1987]];
  const PROOF=["저항이 0인가","자석을 밀어내나","다른 연구실도 되나"];
  const GRID=[.14,.32,.5,.68,.86];
  // 왼쪽에서 지나간 전자(at) 쪽으로 이온이 살짝 끌려와요
  const ions=(at,r=13)=>[.28,.72].flatMap(v=>GRID.map(u=>{ const near=at<0?0:u<=at+.06?Math.max(0,1-(at-u)/.55):Math.max(0,1-(u-at)/.12); return [u,v+(.5-v)*near*.45,r]; }));
  return {id:"cooper-pair",title:"전자가 짝을 지어요",sub:"서로 밀어내는 전자가 격자의 흔들림을 빌려 짝이 돼요.",legend:EX,key:"쿠퍼쌍 BCS 에너지 틈 동위원소 효과 고온 초전도 상온",
    init:()=>({step:0,gapx:3,at:0,kind:0,pos:0,rt:3,mi:2,T:30,iso:202,hot:0,ev:0}),
    enter:S=>{ S.at=0; S.pos=0; S.ev=0; },
    acts:{pass:S=>{ S.at=S.at>=1.3?0:S.at+.05; if(S.at>=1.3) return false; }, run:S=>{ S.pos=S.pos>=1?0:S.pos+.05; if(S.pos>=1){ S.pos=1; return false; } }, check:S=>{ S.ev=(S.ev+1)%4; }},
    goals:[["전자끼리는 밀어내요",0],["격자가 다리를 놓아요",1],["에너지 틈",3],["가벼운 격자와 T꜀",5],["상온 초전도의 현재",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["두 전자 거리",S.gapx+"칸",0],["밀어내는 힘",num1(9/S.gapx**2)+"배",1]]; if(s===1) return [["뒤 전자",S.at>.4?"끌려가요":"기다려요",1]]; if(s===2) return [["흐르는 것",S.kind?"쿠퍼쌍":"홑전자",0],["부딪힘",S.kind?"없어요":S.pos>=.5?"튕겼어요":"아직",1]]; if(s===3) return [["온도",(S.rt/10).toFixed(1)+" × T꜀",0],["틈 크기",pct(gap(S.rt/10)),1]]; if(s===4){ const [,tc]=MAT2[S.mi], T=tc*S.T/100; return [["열 에너지 kT",(KB*T).toFixed(2)+" meV",0],["짝 깨는 데 필요",(3.53*KB*tc*gap(S.T/100)).toFixed(2)+" meV",1]]; } if(s===5) return [["수은 원자 질량",String(S.iso),0],["임계 온도",hgTc(S.iso).toFixed(3)+" K",1]]; if(s===6) return [["임계 온도",HOT[S.hot][1]+" K",0],["액체 질소(77 K)",HOT[S.hot][1]>77?"충분해요":"모자라요",1]]; return [["확인한 것",S.ev+" / 3",1]]; },
    steps:[
      {n:"밀어내기",k:"직접 해보기",h:"전자끼리는 원래 밀어내요",
       b:`<p>전자는 모두 −전하라서 서로 밀어내요. 가까이 붙여 보세요. 그런데 초전도체에서는 전자가 <b>둘씩 짝</b>이 돼요.</p>`,
       c:S=>ctl(range("두 전자 거리","gapx",S.gapx,1,5,1,S.gapx+"칸","가까이","멀리"))+`<p>${S.gapx<3?"가까울수록 세게 밀어요. 거리가 절반이면 힘은 4배예요.":"멀면 약해지지만 여전히 밀어내요."}</p>`,
       r:`금속 안에서는 둘레의 다른 전하가 가려 줘서 이 힘이 훨씬 약해져요.`,
       scene:S=>{ const d=S.gapx*.075, t=part("solid3Tile","tl",0,0,{els:[[.5-d,.5],[.5+d,.5]],ions:[[.1,.15],[.5,.15],[.9,.15],[.1,.85],[.5,.85],[.9,.85]]}), x=d*320, f=24+60/S.gapx**2*2; return {B:[t],L:[above(t,"서로 밀어내요",{tone:"sun"})],W:[{p:[[-x-14,0,32],[-x-14-f,0,32]],tone:"bad",arrow:1,over:1},{p:[[x+14,0,32],[x+14+f,0,32]],tone:"bad",arrow:1,over:1}],V:[[-180,0,40],[180,0,40]]}; }},
      {n:"격자 흔들림",k:"직접 해보기",h:"앞 전자가 이온을 끌어당겨요",
       b:`<p>푹신한 침대에 공이 지나가면 자국이 남아요. 전자가 지나가면 +이온이 끌려와 <b>+가 진한 길</b>이 생겨요.</p>`,
       c:S=>ctl(playBtn("pass","전자 보내기",90))+`<p>${!S.at?"눌러서 첫 전자를 보내 보세요.":S.at<.45?"무거운 이온은 천천히 움직여요.":"뒤 전자가 +가 진한 길에 <b>끌려와요.</b> 둘이 간접으로 이어졌어요."}</p>`,
       r:`이 흔들림이 격자 진동(포논)이에요. 짝을 잇는 끈 노릇을 해요.`,
       scene:S=>{ const a=S.at, els=[]; if(a&&a<=1) els.push([a,.5,"sun"]); if(a>.4) els.push([a-.38,.5,"acc"]); else els.push([.04,.5,"acc"]); const t=part("solid3Tile","tl",0,0,{w:380,ions:ions(a?a:-1),els}); return {B:[t],L:[above(t,"+이온이 안쪽으로 살짝"),under(t,"노랑: 앞 전자, 파랑: 뒤 전자")]}; }},
      {n:"짝의 흐름",k:"직접 해보기",h:"짝들은 함께 막힘없이 흘러요",
       b:`<p>짝이 된 전자를 <b>쿠퍼쌍</b>이라고 해요. 수많은 쌍이 <b>발맞춘 행진</b>처럼 한 상태로 움직여요. 불순물 하나를 만나게 해 보세요.</p>`,
       c:S=>ctl(picks("보낼 것","kind",["홑전자","쿠퍼쌍"],S.kind)+GAP+playBtn("run","보내기",80))+`<p>${S.kind?"하나만 튕기려면 짝을 깨야 해요. 에너지가 모자라면 <b>그냥 지나가요.</b>":"홑전자는 불순물에 부딪혀 방향이 바뀌고 에너지를 잃어요."}</p>`,
       r:`짝은 손을 꼭 잡은 두 알이 아니라, 넓게 퍼져 서로 겹쳐 있어요.`,
       scene:S=>{ const t=S.pos, u=.06+t*.88, hit=!S.kind&&t>.5, one=hit?[.5-(t-.5)*.5,.5+(t-.5)*.8]:[u,.5], els=S.kind?[0,1,2].flatMap(i=>[[Math.min(.96,u*.85+.02+i*.05),.2+i*.08,"sun"],[Math.min(.96,u*.85+.02+i*.05),.68+i*.08,"sun"]]):[[...one,"sun"]], g=part("solid3Tile","tl",0,0,{w:380,els,ions:[[.52,.5,18]]}); return {B:[g],L:[above(g,S.kind?"쌍이 나란히":hit?"튕겨 나가요":"홑전자",{tone:S.kind?"ok":hit?"bad":"sun"}),under(g,"가운데가 불순물")]}; }},
      {n:"에너지 틈",k:"직접 해보기",h:"짝을 깨려면 문턱을 넘어야 해요",legend:"BCS 이론의 근사식으로 계산했어요.",
       b:`<p>띠 그림에 좁은 <b>에너지 틈</b>이 생겨요. 이만큼의 에너지를 못 받으면 짝이 안 깨져요. 온도를 올려 보세요.</p>`,
       c:S=>ctl(range("온도","rt",S.rt,1,12,1,(S.rt/10).toFixed(1)+" × T꜀","0.1","1.2"))+`<p>${S.rt>=10?"틈이 사라졌어요. 이제 보통 금속이에요.":S.rt>6?"T꜀에 가까워지며 틈이 빠르게 좁아져요.":"낮은 온도에서는 틈이 거의 그대로예요."}</p>`,
       r:`반도체의 띠틈(약 1 eV)보다 훨씬 좁아요. 보통 금속 초전도체는 수 meV 안팎이에요.`,
       scene:S=>{ const g=gap(S.rt/10)*.17, pl=part("solid3Plot","pl",0,0,{h:230,fills:[{a:[[.05,.05],[.85,.05],[.85,.5-g],[.05,.5-g]],c:"var(--acc-l)"},{a:[[.05,.5+g],[.85,.5+g],[.85,.95],[.05,.95]],c:"var(--pad-l,#dbe5ef)"}],words:[[.45,.17,"짝으로 채움"],[.45,.84,"빈자리"],...(g?[[.45,.5,"틈"]]:[])],up:"에너지"}); return {B:[pl],L:[above(pl,g?`틈 ${pct(gap(S.rt/10))}`:"틈 없음",{tone:g?"sun":"bad"})]}; }},
      {n:"열 대 틈",k:"직접 해보기",h:"열이 짝을 깨는 순간",legend:"2Δ ≈ 3.5 kT꜀ 관계로 어림했어요.",
       b:`<p>온도가 주는 에너지는 대략 <b>kT</b>예요. 짝을 깨는 데 필요한 값과 견줘 보세요.</p>`,
       c:S=>ctl(picks("금속","mi",MAT2.map(m=>m[0]),S.mi)+GAP+range("온도","T",S.T,10,100,10,(MAT2[S.mi][1]*S.T/100).toFixed(2)+" K","차갑게","T꜀"))+`<p>${S.T>=100?"T꜀에서는 틈이 0이라 짝이 남지 않아요.":S.T<=50?"열 에너지가 훨씬 작아서 깨진 짝이 드물어요.":"깨지는 짝이 늘면서 틈도 줄어요."}</p>`,
       scene:S=>{ const [n,tc]=MAT2[S.mi], need=3.53*KB*tc*gap(S.T/100), kt=KB*tc*S.T/100, a=part("bar","kt",-100,0,{w:100,d:80,h:4+kt*60,m:"sun",grow:1}), b=part("bar","dd",120,0,{w:100,d:80,h:4+need*60,m:"violet",grow:1}); return {B:[a,b],L:[above(a,`kT ${kt.toFixed(2)}`,{tone:"sun"}),under(a,"열 에너지"),above(b,`틈 ${need.toFixed(2)}`),under(b,n+"의 문턱")],V:[[120,0,200]]}; }},
      {n:"동위원소",k:"직접 해보기",h:"이온이 가벼우면 T꜀가 높아져요",legend:"T꜀ ∝ 1/√질량 관계로 계산했어요.",
       b:`<p>같은 수은이라도 무게가 다른 원자(<b>동위원소</b>)가 있어요. 전기 성질은 같고 흔들리는 빠르기만 달라요.</p>`,
       c:S=>ctl(range("수은 원자 질량","iso",S.iso,198,204,1,String(S.iso),"가볍게","무겁게"))+`<p><b>${hgTc(S.iso).toFixed(3)} K</b>예요. 무거울수록 낮아져요. 격자 흔들림이 짝짓기에 관여한다는 단서였어요.</p>`,
       r:`1950년에 발견됐어요. 물질에 따라서는 이 규칙에서 많이 벗어나요.`,
       scene:S=>{ const k=(S.iso-198)/6, t=part("solid3Tile","tl",-70,0,{w:250,d:200,ions:[.2,.5,.8].flatMap(u=>[.28,.72].map(v=>[u,v,13+k*9]))}), b=part("bar","tc",170,0,{w:64,d:60,h:(hgTc(S.iso)-4.1)*1600,m:"acc",grow:1}); return {B:[t,b],L:[above(t,"질량 "+S.iso),above(b,hgTc(S.iso).toFixed(3)+" K",{tone:"sun"}),under(b,"T꜀")],V:[[170,0,180]]}; }},
      {n:"고온 초전도",k:"직접 해보기",h:"질소 온도를 넘은 물질",
       b:`<p>1986년 뒤로 <b>구리산화물</b>에서 훨씬 높은 T꜀가 발견됐어요. 짝을 잇는 방법은 아직 다 밝혀지지 않았어요.</p>`,
       c:S=>ctl(picks("물질","hot",HOT.map(h=>h[0]),S.hot))+`<p>${HOT[S.hot][0]}: 약 <b>${HOT[S.hot][1]} K</b>, ${HOT[S.hot][2]}년 발견. ${HOT[S.hot][1]>77?"값싼 액체 질소로 식힐 수 있어요.":"액체 질소로는 모자라요."}</p>`,
       r:`‘고온’이라 해도 93 K은 영하 180°C예요. 세라믹이라 선으로 만들기도 까다로워요.`,
       scene:S=>{ const B=HOT.map((h,i)=>part("bar","ht"+i,-225+i*150,0,{w:76,d:66,h:8+h[1]*1.8,m:i===S.hot?"sun":h[1]>77?"acc":"steel",grow:1})); return {B,L:[...B.map((b,i)=>above(b,HOT[i][1]+" K",{tone:i===S.hot?"sun":"mute"})),under(B[S.hot],HOT[S.hot][0])],W:[{p:[[-280,45,77*1.8+8],[280,45,77*1.8+8]],tone:"bad",over:1}],V:[[280,45,0],[0,0,220]]}; }},
      {n:"상온은?",k:"직접 해보기",h:"상온 초전도는 아직이에요",
       b:`<p>평소 온도와 압력에서 되는 초전도는 <b>아직 확인되지 않았어요.</b> 새 소식이 나오면 무엇을 볼까요?</p>`,
       c:S=>ctl(act("check",S.ev===3?"처음부터":`‘${PROOF[S.ev]}’ 확인`))+`<p>${["하나씩 눌러 확인할 것을 쌓아 보세요.","저항이 0처럼 보여도 접촉 불량이나 측정 실수일 수 있어요.","자석을 밀어내는지도 봐야 해요. 살짝 뜨는 건 다른 까닭일 수 있어요.","<b>다른 팀이 똑같이 해낼 때</b> 비로소 믿을 수 있어요."][S.ev]}</p>`,
       r:`아주 높은 압력에서는 수소화물이 약 250 K을 기록했어요. 2023년 LK-99 주장은 재현되지 않았어요.`,
       scene:S=>{ const B=PROOF.map((t,i)=>part("solid3Mag","pf"+i,-180+i*180,0,{kind:"puck",w:110,d:110,h:i<S.ev?90:20,m:i<S.ev?"green":"off",text:i<S.ev?"✓":"?",fs:30})); return {B,L:B.map((b,i)=>under(b,PROOF[i],{tone:i<S.ev?"ok":"mute"})),V:[[0,0,150]]}; }}
    ]};
})();

const SCLIMIT=(()=>{
  const AXIS=["온도","자기장","전류"];
  const PB=T=>T>=7.2?0:.08*(1-(T/7.2)**2), NT=T=>T>=9.2?0:15*(1-(T/9.2)**2);
  const BL=[0,.01,.05,.1,1,5,10,16];
  const CASE=[["가",4,.03,50,"온도, 자기장, 전류가 모두 한계 아래예요."],["나",4,.07,50,"4 K의 납이 견디는 자기장은 약 0.055 T인데 0.07 T예요."],["다",8,0,10,"8 K은 납의 임계 온도 7.2 K보다 높아요."]];
  const safeOf=([,T,B,I])=>T<7.2&&B<PB(T)&&I<100;
  const COOL=[["액체 헬륨",4.2,2.6],["액체 질소",77,161]];
  const liters=(w,k)=>w*86400/(COOL[k][2]*1000);
  return {id:"sc-limit",title:"초전도가 무너지는 조건",sub:"차갑기만 하면 되는 게 아니에요. 자기장과 전류에도 한계가 있어요.",legend:EX,key:"임계 자기장 임계 전류 상태도 1종 2종 퀜치 냉각",
    init:()=>({step:0,ax:0,fr:50,T:3,B:2,type:0,b:2,I:60,cs:0,ans:-1,cool:0,W:5,ot:42,ob:5}),
    enter:S=>{ S.ans=-1; }, changed:(S,k)=>{ if(k==="cs") S.ans=-1; },
    goals:[["세 가지 한계",0],["상태도 읽기",1],["1종과 2종",2],["안전한지 판정",4],["냉각 비용과 여유",6]],
    hud:S=>{ const s=S.step; if(s===0) return [[AXIS[S.ax],"한계의 "+S.fr+"%",0],["상태",S.fr<100?"초전도":"보통",1]]; if(s===1){ const bc=PB(S.T), b=S.B/100; return [["그 온도의 한계",(bc*1000).toFixed(0)+" mT",0],["상태",b<bc?"초전도":"보통",1]]; } if(s===2){ const B=BL[S.b]; return [["자기장",B+" T",0],["상태",S.type?(B<=.01?"완전히 밀어냄":B<15?"섞인 상태":"보통"):(B<.08?"완전히 밀어냄":"보통"),1]]; } if(s===3) return [["전류",S.I+" A",0],["상태",S.I<=100?"초전도":"위험",1]]; if(s===4) return [["내 판정",S.ans<0?"–":S.ans?"위험":"안전",0],["결과",S.ans<0?"–":(S.ans===0)===safeOf(CASE[S.cs])?"맞아요":"다시",1]]; if(s===5) return [["하루에 끓어 없어짐",num1(Math.round(liters(S.W,S.cool)*10)/10)+" L",1],["냉동기 최소 전력",num(S.W*(300-COOL[S.cool][1])/COOL[S.cool][1])+" W",0]]; const T=S.ot/10, m=NT(T)-S.ob; return [["자기장 여유",m>0?m.toFixed(1)+" T":"없어요",1],["온도 여유",m>0?(9.2*Math.sqrt(1-S.ob/15)-T).toFixed(1)+" K":"없어요",1]]; },
    steps:[
      {n:"세 한계",k:"직접 해보기",h:"셋 중 하나만 넘어도 끝나요",
       b:`<p>초전도에는 <b>임계 온도</b>, <b>임계 자기장</b>, <b>임계 전류</b>가 있어요. 하나씩 올려 보세요. 나머지 둘은 낮게 둬요.</p>`,
       c:S=>ctl(picks("올릴 것","ax",AXIS,S.ax)+GAP+range("한계에 견준 값","fr",S.fr,0,150,10,S.fr+"%","0","150%"))+`<p>${S.fr<100?"아직 한계 아래라 초전도예요.":`${AXIS[S.ax]}만 넘었는데도 <b>초전도가 사라졌어요.</b>`}</p>`,       scene:S=>{ const B=AXIS.map((t,i)=>part("bar","ax"+i,-200+i*170,0,{w:80,d:70,h:4+(i===S.ax?S.fr:25)*1.3,m:i===S.ax?(S.fr<100?"sun":"bad"):"steel",grow:1})), p=part("solid3Mag","pk",20,190,{kind:"puck",w:130,d:130,h:30,m:S.fr<100?"navy":"card"}); return {B:[...B,p],L:[...B.map((b,i)=>above(b,AXIS[i],{tone:i===S.ax?"sun":"mute"})),under(p,S.fr<100?"초전도":"보통 상태",{tone:S.fr<100?"ok":"bad"})],W:[{p:[[-260,48,134],[190,48,134]],tone:"bad",over:1}],V:[[0,0,200]]}; }},
      {n:"상태도",k:"직접 해보기",h:"지도에서 점을 옮겨 보세요",legend:"납의 값(7.2 K, 약 80 mT)과 근사식으로 그렸어요.",
       b:`<p>가로는 온도, 세로는 자기장인 지도가 <b>상태도</b>예요. 곡선 아래만 초전도예요. 1 mT는 0.001 T예요.</p>`,
       c:S=>ctl(range("온도","T",S.T,0,9,1,S.T+" K","0 K","9 K")+range("자기장","B",S.B,0,10,1,S.B*10+" mT","0","100"))+`<p>${S.B/100<PB(S.T)?"점이 곡선 안쪽이라 <b>초전도</b>예요.":"곡선 밖이라 <b>보통 상태</b>예요."}</p>`,
       scene:S=>{ const u=t=>t/9, v=b=>b/.1*.9, c=seq(13,i=>[u(i*.6),v(PB(i*.6))]), g=part("solid3Plot","pl",0,0,{h:230,fills:[{a:[[0,0],...c],c:"var(--acc-l)"}],lines:[{a:c}],dots:[[u(S.T),v(S.B/100),S.B/100<PB(S.T)?"var(--sun)":"var(--bad)"]],words:[[.28,.2,"초전도"],[.76,.75,"보통"]],up:"자기장",across:"온도 →"}); return {B:[g]}; }},
      {n:"1종 2종",k:"직접 해보기",h:"버티는 방식이 둘이에요",
       b:`<p><b>1종</b>은 한계에서 한꺼번에 무너져요. <b>2종</b>은 가는 구멍으로 자기장을 조금씩 들이며 훨씬 오래 버텨요.</p>`,
       c:S=>ctl(picks("종류","type",["1종: 납","2종: 니오븀-티타늄"],S.type)+GAP+range("자기장","b",S.b,0,7,1,BL[S.b]+" T","0","16 T"))+`<p>${S.type?(BL[S.b]<=.01?"약할 때는 1종처럼 모두 밀어내요.":BL[S.b]<15?"자기장이 <b>가는 관</b>으로 지나가고, 둘레는 여전히 초전도예요.":"관이 빽빽해져 초전도가 사라졌어요."):BL[S.b]<.08?"자기장을 모두 밀어내요.":"약 0.08 T를 넘어 통째로 보통 상태예요."}</p>`,
       r:`그래서 MRI 같은 큰 전자석에는 2종 선을 써요. 값은 0 K 근처의 대략값이에요.`,
       scene:S=>{ const B0=BL[S.b], normal=S.type?B0>=15:B0>=.08, n=S.type&&!normal?[0,0,1,3,6,12,20][S.b]||0:0, pts2=seq(n,i=>[(i%5+.5)/5,(Math.floor(i/5)+.5)/4]), t=part("solid3Tile","tl",0,0,{m:normal?"card":"navy"}), tubes=pts2.map(([u,v],i)=>part("solid3Mag","vx"+i,-160+u*320,-110+v*220,{kind:"puck",z:14,w:28,d:28,h:26,m:"sun"})); return {B:[t,...tubes],L:[above(t,normal?"보통 상태":n?"섞인 상태":"완전히 밀어냄",{tone:normal?"bad":n?"sun":"ok",dy:-60}),under(t,n?"노란 점: 자기장이 지나는 관":S.type?"니오븀-티타늄":"납")]}; }},
      {n:"큰 전류",k:"직접 해보기",h:"너무 많이 흘리면 경고가 울려요",
       b:`<p>한계가 <b>100 A</b>인 초전도선이에요. 전류를 올려 보세요. 넘으면 그 자리에 저항이 생기고 열이 나요.</p>`,
       c:S=>ctl(range("전류","I",S.I,0,150,10,S.I+" A","0 A","150 A"))+`<p>${S.I<80?"열 없이 조용히 흘러요.":S.I<=100?"한계에 가까워요. 여유가 거의 없어요.":"삐! 저항이 생겨 열이 나고, 열이 이웃까지 데워요. <b>전류를 바로 낮춰야 해요.</b>"}</p>`,
       r:`이렇게 갑자기 초전도가 깨지는 일을 퀜치라고 해요. 큰 장치는 이를 감지해 전류를 빼요.`,
       scene:S=>{ const bad=S.I>100, B=seq(5,i=>part("pack","wr"+i,-200+i*90,40,{w:86,d:40,h:30,m:bad&&i>0&&i<4?"bad":"violet"})), m=part("monitor","mon",60,-170,{icon:"bell",st:bad?"bad":"ok",c:bad?"#ff6b57":"#7cc4ff"}); return {B:[...B,m],L:[above(m,bad?"경고!":"정상",{tone:bad?"bad":"ok"}),under(B[2],bad?"뜨거워져요":"초전도선",{tone:bad?"bad":"mute"})],W:[{p:[[-300,40,40],[260,40,40]],tone:bad?"bad":"sun",over:1,flow:S.I?{n:Math.max(1,Math.round(S.I/30)),dur:2.5,tone:"sun"}:null}]}; }},
      {n:"안전 판정",k:"직접 해보기",h:"이 납선, 초전도일까요?",
       b:`<p>납선의 한계는 7.2 K, 100 A(예시)예요. 자기장 한계는 온도에 따라 달라요: 0 K에서 80, 4 K에서 약 55 mT예요.</p>`,
       c:S=>{ const [n,T,B,I,why]=CASE[S.cs], ok=safeOf(CASE[S.cs]); return ctl(picks("상황","cs",CASE.map(c=>c[0]),S.cs)+`<p>${T} K · ${B*1000} mT · ${I} A</p>`+picks("내 판정","ans",["안전","위험"],S.ans))+`<p>${S.ans<0?"세 값을 모두 한계와 견줘 보세요.":`<b>${(S.ans===0)===ok?"맞아요.":"다시 봐요."}</b> ${why}`}</p>`; },
       scene:S=>{ const [,T,B,I]=CASE[S.cs], v=[T/7.2,B/(PB(T)||.001),I/100], bars=AXIS.map((t,i)=>part("bar","ax"+i,-200+i*170,0,{w:80,d:70,h:4+Math.min(1.5,v[i])*130,m:S.ans<0?"steel":v[i]<1?"green":"bad",grow:1})); return {B:bars,L:[above(bars[0],T+" K"),above(bars[1],B*1000+" mT"),above(bars[2],I+" A"),...bars.map((b,i)=>under(b,AXIS[i]))],W:[{p:[[-260,48,134],[190,48,134]],tone:"bad",over:1}],V:[[0,0,230]]}; }},
      {n:"냉각 비용",k:"직접 해보기",h:"새어 드는 열을 치워야 해요",legend:"증발열과 이상적인 냉동기로 계산했어요.",
       b:`<p>아무리 잘 감싸도 열이 새어 들어요. 냉각재는 그 열을 받아 <b>끓어 날아가요.</b></p>`,
       c:S=>ctl(picks("냉각재","cool",COOL.map(c=>c[0]),S.cool)+GAP+range("새어 드는 열","W",S.W,1,20,1,S.W+" W","1 W","20 W"))+`<p>하루에 약 <b>${liters(S.W,S.cool).toFixed(1)} L</b>가 사라져요. 같은 열이면 헬륨이 질소의 약 ${Math.round(COOL[1][2]/COOL[0][2])}배 날아가요.</p>`,       scene:S=>{ const c=part("solid3Mag","hg",-150,0,{kind:"dewar",w:140,d:140,h:110,text:COOL[S.cool][1]+" K",liquid:S.cool?"#cfe0f5":"#bfe3f7"}), a=part("bar","lt",100,0,{w:80,d:70,h:4+liters(S.W,S.cool)*.28,m:S.cool?"teal":"bad",grow:1}); return {B:[c,a],L:[under(c,COOL[S.cool][0]),above(a,`하루 ${liters(S.W,S.cool).toFixed(1)} L`,{tone:"sun"}),under(a,"끓어 없어진 양")],W:[{p:[[-330,0,60],[-232,0,60]],tone:"bad",arrow:1,flow:{n:Math.ceil(S.W/4),dur:2,tone:"sun"}}],V:[[100,0,200]]}; }},
      {n:"안전 여유",k:"직접 해보기",h:"한계에서 얼마나 떨어져 있나요?",legend:"니오븀-티타늄(9.2 K, 15 T)의 근사식이에요.",
       b:`<p>실제 장치는 한계 바로 옆에서 쓰지 않아요. 운전점과 곡선 사이가 <b>안전 여유</b>예요. 전류는 작다고 놓았어요.</p>`,
       c:S=>{ const T=S.ot/10, m=NT(T)-S.ob; return ctl(range("운전 온도","ot",S.ot,20,80,2,T.toFixed(1)+" K","2 K","8 K")+range("자기장","ob",S.ob,0,12,1,S.ob+" T","0","12 T"))+`<p>${m<=0?"한계를 넘었어요. 초전도가 안 돼요.":m<2?"여유가 작아요. 조금만 데워져도 깨져요.":"여유가 있어요."}</p>`; },
       scene:S=>{ const T=S.ot/10, u=t=>t/10, v=b=>b/16, c=seq(12,i=>[u(Math.min(9.2,i*.85)),v(NT(Math.min(9.2,i*.85)))]), m=NT(T)-S.ob, g=part("solid3Plot","pl",0,0,{h:230,fills:[{a:[[0,0],...c],c:"var(--acc-l)"}],lines:[{a:c},...(m>0?[{a:[[u(T),v(S.ob)],[u(T),v(NT(T))]],c:"var(--sun-d)",dash:1},{a:[[u(T),v(S.ob)],[u(9.2*Math.sqrt(1-S.ob/15)),v(S.ob)]],c:"var(--sun-d)",dash:1}]:[])],dots:[[u(T),v(S.ob),m>0?"var(--sun)":"var(--bad)"]],up:"자기장",across:"온도 →"}); return {B:[g],L:[above(g,m>0?"점선이 여유예요":"한계 밖",{tone:m>0?"sun":"bad"})]}; }}
    ]};
})();

const MAGKINDS=(()=>{
  // 자화율(SI, 상온, 대략). 반자성은 음수
  const DIA=[["물",-9e-6],["구리",-1e-5],["비스무트",-1.7e-4]];
  const UNK=[["가",-9e-6,0],["나",2.2e-5,1],["다",1000,2]], KIND=["반자성","상자성","강자성"];
  const FERRO=[["철",2.15],["코발트",1.8],["니켈",.6]];
  const chi=v=>Math.abs(v)>=1?"+수백 이상":(v<0?"−":"+")+(Math.abs(v)*1e6).toLocaleString("ko-KR",{maximumFractionDigits:0})+"×10⁻⁶";
  // 스핀 1/2 모형: 자기장 방향이 남는 비율 tanh(μB B / kT)
  const align=(B,T)=>Math.tanh(.6717*B/T);
  const angs=(n,frac,seed=7)=>{ const r=rng(seed); return seq(n,()=>{ const a=r()*2*Math.PI, on=r()<frac; return on?0:a; }); };
  const Mof=(x,B)=>x*B/(4e-7*Math.PI);
  const magnet=(cx,cy,o={})=>part("solid3Mag","mg",cx,cy,{w:110,d:50,h:40,...o});
  return {id:"mag-kinds",title:"자석에 붙는 것과 안 붙는 것",sub:"물질마다 자기장에 반응하는 방향과 크기가 달라요.",legend:EX,key:"반자성 상자성 강자성 자화율 스핀",
    init:()=>({step:0,near:3,dia:0,B:2,cold:0,on:0,fe:0,u:0,ans:-1,h:10,e:0}),
    enter:S=>{ S.ans=-1; S.on=0; }, changed:(S,k)=>{ if(k==="u") S.ans=-1; },
    goals:[["모두 반응해요",0],["반자성과 상자성",2],["강자성",3],["부호로 판정하기",4],["스핀이라는 근원",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["철 못",S.near<3?"달라붙어요":"끌려요",1],["물 · 알루미늄","겉보기 그대로",0]]; if(s===1) return [["물질",DIA[S.dia][0],0],["자화율",chi(DIA[S.dia][1]),1]]; if(s===2) return [["자기장",S.B+" T",0],["방향이 남는 비율",(align(S.B,S.cold?4:300)*100).toFixed(S.cold?0:2)+"%",1]]; if(s===3) return [["바깥 자기장",S.on===1?"켜짐":"꺼짐",0],["포화 자화",FERRO[S.fe][1]+" T",1]]; if(s===4) return [["자화율",chi(UNK[S.u][1]),0],["판정",S.ans<0?"–":S.ans===UNK[S.u][2]?"맞아요":"다시",1]]; if(s===5){ const B=S.h/10; return [["알루미늄",num1(Math.round(Mof(2.2e-5,B)*10)/10)+" A/m",0],["철(포화 근처)","약 170만 A/m",1]]; } return [["알짜 자석",["0","있어요","크게 있어요"][S.e],1]]; },
    steps:[
      {n:"모두 반응",k:"직접 해보기",h:"안 붙는 것도 반응은 해요",
       b:`<p>자석에 철 못은 붙고 물컵과 알루미늄은 그대로예요. 사실 <b>모든 물질</b>이 반응해요. 대부분 너무 약할 뿐이에요.</p>`,
       c:S=>ctl(range("자석과의 거리","near",S.near,1,5,1,S.near+"칸","가까이","멀리"))+`<p>${S.near<3?"철 못만 딱 달라붙었어요. 나머지 힘은 아주 작아 보이지 않아요.":"가까이 가져가 보세요."}</p>`,
       r:`반응의 크기를 나타내는 값이 <b>자화율</b>이에요. 철은 물보다 수천만 배 이상 커요.`,
       scene:S=>{ const nail=S.near<3, m=magnet(-190+(3-S.near)*14,0), a=part("pack","nl",nail?-105+(3-S.near)*14:-50,0,{w:60,d:16,h:14,m:"acc"}), w=part("solid3Mag","wt",80,0,{kind:"dewar",w:80,d:80,h:60,text:"물"}), al=part("pack","al",210,0,{w:60,d:50,h:40,m:"white",text:"Al"}); return {B:[m,a,w,al],L:[above(m,"자석"),under(a,"철 못"),above(w,"그대로",{tone:"mute"}),under(al,"알루미늄")],V:[[-260,0,0]]}; }},
      {n:"반자성",k:"직접 해보기",h:"살짝 밀어내는 물질",
       b:`<p>물, 구리, 비스무트는 자석을 가까이하면 아주 살짝 <b>밀려나요.</b> 이것이 <b>반자성</b>이에요.</p>`,
       c:S=>ctl(picks("물질","dia",DIA.map(d=>d[0]),S.dia))+`<p>${DIA[S.dia][0]}의 자화율은 <b>${chi(DIA[S.dia][1])}</b>예요. 음수는 자석과 반대로 반응한다는 뜻이에요.${S.dia===2?" 흔한 물질 중 센 편이에요.":""}</p>`,
       r:`몸이 거의 물인 개구리를 실험실의 아주 센 자기장으로 띄운 연구도 있어요.`,
       scene:S=>{ const B=DIA.map((d,i)=>part("bar","di"+i,-60+i*130,0,{w:70,d:60,h:8+Math.abs(d[1])*1e6,m:i===S.dia?"sun":"steel",grow:1})), m=magnet(-240,0); return {B:[m,...B],L:[above(m,"자석"),...B.map((b,i)=>above(b,DIA[i][0],{tone:i===S.dia?"sun":"mute"}))],W:[{p:[[-60+S.dia*130,55,6],[-30+S.dia*130+Math.abs(DIA[S.dia][1])*2e5,55,6]],tone:"bad",arrow:1,over:1}],V:[[240,55,0],[0,0,210]]}; }},
      {n:"상자성",k:"직접 해보기",h:"살짝 끌려오는 물질",legend:"스핀 하나짜리 원자 모형으로 계산했어요.",
       b:`<p><b>상자성</b> 물질은 원자마다 작은 자석이 있지만 열 때문에 제각각이에요. 자기장을 걸면 <b>아주 조금</b> 줄을 서요.</p>`,
       c:S=>ctl(range("자기장","B",S.B,0,5,1,S.B+" T","0","5 T")+picks("온도","cold",["상온 300 K","4 K"],S.cold))+`<p>${!S.B?"자기장이 없으면 평균은 0이에요.":S.cold?"열이 약하니 훨씬 많이 줄을 서요.":"상온에서는 거의 티가 안 나요."}</p>`,       scene:S=>{ const f=align(S.B,S.cold?4:300), t=part("solid3Tile","tl",0,0,{cols:8,rows:5,angs:angs(40,f)}); return {B:[t],L:[above(t,`정렬 ${(f*100).toFixed(S.cold?0:2)}%`,{tone:"sun"}),under(t,"파랑은 자기장 쪽")],W:S.B?[{p:[[-190,150,14],[-190+S.B*76,150,14]],tone:"sun",arrow:1}]:[],V:[[190,150,0]]}; }},
      {n:"강자성",k:"직접 해보기",h:"크게 끌리고, 남기도 해요",
       b:`<p>철, 코발트, 니켈은 이웃 원자끼리 <b>스스로 같은 방향</b>을 봐요. 이것이 <b>강자성</b>이에요. 자석 만들기는 em 앱에서 해요.</p>`,
       c:S=>ctl(picks("금속","fe",FERRO.map(f=>f[0]),S.fe)+GAP+picks("바깥 자기장","on",["켜기 전","켜기","다시 끄기"],S.on))+`<p>${["작은 영역들이 제각각이라 겉으로는 자석이 아니에요.","거의 모두 한 방향이 돼요. 그래서 세게 끌려요.","꺼도 일부가 남아요. 이게 <b>남은 자석</b>이에요."][S.on]}</p>`,       scene:S=>{ const f=[0,1,.6][S.on], r=rng(3), a=seq(40,i=>{ const region=[0,1,2,3][(i%8>3?1:0)+(i>=16?2:0)], rand=r(); return rand<f?0:[1.57,3.14,-1.57,0][region]; }), t=part("solid3Tile","tl",-60,0,{cols:8,rows:5,angs:a}), b=part("bar","ms",190,0,{w:56,d:56,h:FERRO[S.fe][1]*f*80+3,m:"acc",grow:1}); return {B:[t,b],L:[above(t,FERRO[S.fe][0]),above(b,"자석 세기",{tone:"sun"})],V:[[190,0,200]]}; }},
      {n:"판정하기",k:"직접 해보기",h:"자화율을 보고 맞혀 보세요",
       b:`<p>자화율이 <b>음수면 반자성</b>, 작은 양수면 상자성, 아주 큰 양수면 강자성이에요. 모르는 시료를 판정해 보세요.</p>`,
       c:S=>ctl(picks("시료","u",UNK.map(u=>u[0]),S.u)+`<p>자화율 <b>${chi(UNK[S.u][1])}</b></p>`+picks("어느 쪽일까요?","ans",KIND,S.ans))+`<p>${S.ans<0?"부호부터 보고, 다음에 크기를 봐요.":S.ans===UNK[S.u][2]?`맞아요. ${["음수라서 밀려나요.","작은 양수라 살짝 끌려요.","아주 커서 크게 끌려요."][S.ans]}`:"다시 봐요. 부호와 크기를 따로 확인해요."}</p>`,
       scene:S=>{ const ok=S.ans===UNK[S.u][2], x=S.ans<0||!ok?0:[60,-25,-80][UNK[S.u][2]], m=magnet(-180,0), s=part("pack","sm",40+x,0,{w:70,d:60,h:60,m:ok?"acc":"card",text:UNK[S.u][0],fs:24}), g=part("pad","gd",40,0,{w:110,d:100,h:3}); return {B:[m,g,{...s,z:3}],L:[above(m,"자석"),above(s,ok?KIND[UNK[S.u][2]]:"시료 "+UNK[S.u][0],{tone:ok?"ok":"sun"}),under(g,"처음 자리")],W:ok?[{p:[[40,85,4],[40+x*1.6,85,4]],tone:x>0?"bad":"sun",arrow:1}]:[],V:[[180,0,0],[-90,0,0]]}; }},
      {n:"얼마나?",k:"직접 해보기",h:"자석이 되는 정도를 계산해요",legend:"M = χB/μ₀로 어림했어요. 막대 높이는 로그 눈금이에요.",
       b:`<p>약한 반응은 <b>M = χ × H</b>로 셈해요. H는 바깥 자기장 세기(B/μ₀)예요. 1 T는 H 약 80만 A/m예요.</p>`,
       c:S=>{ const B=S.h/10; return ctl(range("바깥 자기장","h",S.h,1,20,1,B.toFixed(1)+" T","0.1 T","2 T"))+`<p>물 <b>${Mof(-9e-6,B).toFixed(1)}</b>, 알루미늄 <b>+${Mof(2.2e-5,B).toFixed(1)}</b> A/m. 철은 비례하지 않고 <b>금방 포화</b>돼요.</p>`; },
       r:`철의 값은 모양과 처리에 따라 달라요. 여기서는 거의 다 정렬한 값으로 놓았어요.`,
       scene:S=>{ const B=S.h/10, V=[["물",Math.abs(Mof(-9e-6,B)),"teal"],["알루미늄",Mof(2.2e-5,B),"steel"],["철",1.7e6,"acc"]], bars=V.map(([n,v,m],i)=>part("bar","mv"+i,-170+i*170,0,{w:80,d:70,h:6+Math.log10(1+v)*34,m,grow:1})); return {B:bars,L:bars.flatMap((b,i)=>[under(b,V[i][0]),above(b,["반대 방향","같은 방향","수만 배 이상"][i],{tone:i?"":"mute"})]),V:[[0,0,250]]}; }},
      {n:"근원",k:"직접 해보기",h:"전자의 스핀과 궤도 운동이에요",
       b:`<p>전자는 작은 자석 같은 <b>스핀</b>과 원자 둘레의 <b>궤도 운동</b>을 가져요. 짝지은 스핀은 서로 지워요.</p>`,
       c:S=>ctl(picks("원자 속 모습","e",["모두 짝지음","홀전자 있음","이웃이 정렬"],S.e))+`<p>${["남는 자석이 없어요. 바깥 자기장이 궤도를 건드려 <b>반자성</b>만 보여요.","원자마다 자석이 남지만 제각각이에요. <b>상자성</b>이 되기 쉬워요.","양자역학의 <b>교환 작용</b>이 이웃을 나란히 세워요. <b>강자성</b>이에요."][S.e]}</p>`,
       r:`반자성은 모든 물질에 있지만, 더 센 다른 반응에 가려지곤 해요.`,
       scene:S=>{ const a=S.e===0?seq(12,i=>(i%2?3.14159:0)):S.e===1?[1,4,2.5,5.5,.4,3.5,2,4.8,5,1.5,3,.8]:seq(12,()=>0), t=part("solid3Tile","tl",0,0,{w:320,d:240,cols:4,rows:3,angs:a}); return {B:[t],L:[above(t,["짝지어 상쇄","제각각","나란히"][S.e],{tone:"sun"}),under(t,"화살표: 전자 자석")]}; }}
    ]};
})();

const DOMAIN=(()=>{
  const DIR=[0,Math.PI/2,Math.PI,-Math.PI/2], START=[0,1,2,3,2,3,0,1,1];
  const net=a=>Math.hypot(a.reduce((s,v)=>s+Math.cos(v),0),a.reduce((s,v)=>s+Math.sin(v),0))/a.length;
  const NS=[4,9,16,36,64];
  const many=memo(n=>{ const r=rng(n+11); return seq(n,()=>r()*2*Math.PI); });
  const curve=memo(n=>{ let s=0; for(let k=0;k<400;k++){ const r=rng(k*31+n); let x=0,y=0; for(let i=0;i<n;i++){ const a=r()*2*Math.PI; x+=Math.cos(a); y+=Math.sin(a); } s+=Math.hypot(x,y)/n; } return s/400; });
  const first=h=>Math.tanh(h/4)**1.6;
  const loop=(h,up,hc)=>Math.tanh((h+(up?-hc:hc))/2.2);
  // 평균장 모형: m = tanh(m·Tc/T)
  const curie=memo((c,tc)=>{ const t=(c+273)/(tc+273); if(t>=1) return 0; let m=1; for(let i=0;i<200;i++) m=Math.tanh(m/t); return m; });
  const METAL=[["철",770],["니켈",358]];
  const BITS="10110010";
  const sweep=seq(81,i=>i<=40?{h:10-i/2,up:0}:{h:-10+(i-40)/2,up:1});
  return {id:"domain",title:"자구와 퀴리 온도",sub:"철 속에는 작은 자석 마을이 모여 있어요. 마을이 뜻을 모으면 자석이 돼요.",legend:EX,key:"자구 영역 벽 자화 곡선 이력 퀴리 온도 하드디스크",
    init:()=>({step:0,tap:0,d:[...START],ni:2,h:0,h2:0,k:0,hard:1,T:20,me:0,str:100,hot:0,bit:0,bits:[0,0,0,0,0,0,0,0]}),
    enter:S=>{ S.k=0; S.str=100; S.hot=0; },
    changed:(S,k)=>{ if(k==="tap"&&S.tap){ S.d[S.tap-1]=(S.d[S.tap-1]+1)%4; S.tap=0; } if(k==="bit"&&S.bit){ S.bits[S.bit-1]^=1; S.bit=0; } if(k==="hard") S.k=0; },
    acts:{same:S=>{ S.d=S.d.map(()=>0); }, mess:S=>{ S.d=[...START]; }, sweep:S=>{ S.k++; if(S.k>=80){ S.k=80; return false; } }, back:S=>{ S.k=0; },
      knock:S=>{ S.str=Math.round(S.str*.85); }, heat:S=>{ S.str=Math.round(S.str*.6); S.hot++; }, renew:S=>{ S.str=100; S.hot=0; }},
    goals:[["작은 영역 그리기",0],["서로 상쇄하기",1],["벽이 움직이며 정렬",2],["자화 곡선 읽기",3],["퀴리 온도",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["영역","9개",0],["전체 자석 세기",pct(net(S.d.map(i=>DIR[i]))),1]]; if(s===1) return [["영역 수",NS[S.ni]+"개",0],["남는 세기(400번 평균)",pct(curve(NS[S.ni])),1]]; if(s===2) return [["바깥 자기장",S.h+"단계",0],["같은 방향 영역",pct(.5+.5*first(S.h)),1]]; if(s===3) return [["바깥 자기장",S.h2+"단계",0],["자화",pct(first(S.h2)),1]]; if(s===4){ const q=sweep[S.k]; return [["바깥 자기장",String(q.h),0],["자화",Math.round(loop(q.h,q.up,S.hard?4:1)*100)+"%",1]]; } if(s===5) return [["온도",S.T+"°C",0],["스스로 생기는 자화",pct(curie(S.T,METAL[S.me][1])),1]]; if(s===6) return [["남은 자석 세기",S.str+"%",1]]; return [["기록한 비트",S.bits.join(""),1]]; },
    steps:[
      {n:"자구",k:"직접 해보기",h:"영역마다 방향을 돌려 보세요",
       b:`<p>철 속은 같은 방향을 보는 작은 영역으로 나뉘어요. 이 영역이 <b>자구</b>예요. 칸을 눌러 방향을 바꿔 보세요.</p>`,
       c:S=>{ const n=net(S.d.map(i=>DIR[i])); return ctl(act("same","모두 오른쪽")+act("mess","섞기",1))+`<p>${n>.99?"모두 한 방향이라 <b>가장 센 자석</b>이에요.":n<.15?"서로 지워서 겉으로는 자석이 아니에요.":`지워지고 남은 만큼만 자석이에요: <b>${pct(n)}</b>`}</p>`; },
       r:`자구는 보통 µm에서 mm 크기예요. 크기와 모양은 재료마다 달라요.`,
       scene:S=>{ const B=S.d.map((v,i)=>part("solid3Tile","dm"+i,(i%3-1)*108,(Math.floor(i/3)-1)*108,{w:102,d:102,h:18,cols:1,rows:1,angs:[DIR[v]],hit:["tap",i+1]})); return {B,L:[above(B[1],"칸을 눌러요",{tone:"mute",dy:-40})]}; }},
      {n:"상쇄",k:"직접 해보기",h:"제각각이면 거의 0이 돼요",legend:SIM,
       b:`<p>영역이 아무 방향이나 보면 화살표끼리 <b>지워져요.</b> 영역 수를 늘려 남는 세기를 보세요.</p>`,
       c:S=>ctl(range("영역 수","ni",S.ni,0,4,1,NS[S.ni]+"개","4개","64개"))+`<p>400번 섞어 본 평균은 <b>${pct(curve(NS[S.ni]))}</b>예요. 영역이 많을수록 0에 가까워져요.</p>`,
       r:`그래서 평범한 철 못은 자석처럼 보이지 않아요. 영역은 에너지를 줄이려고 생겨요.`,
       scene:S=>{ const n=NS[S.ni], side=Math.round(Math.sqrt(n)), a=many(n), t=part("solid3Tile","tl",-60,0,{w:280,d:280,cols:side,rows:side,angs:a}), b=part("bar","ms",200,-20,{w:56,d:56,h:4+curve(n)*180,m:"acc",grow:1}); return {B:[t,b],L:[above(t,`영역 ${n}개`),above(b,"남는 세기",{tone:"sun"})],V:[[200,-20,200]]}; }},
      {n:"벽 이동",k:"직접 해보기",h:"편드는 영역이 땅을 넓혀요",
       b:`<p>바깥 자기장을 올려 보세요. 영역 사이 <b>경계(벽)</b>가 밀려서, 같은 방향 영역이 넓어져요.</p>`,
       c:S=>ctl(range("바깥 자기장 →","h",S.h,0,10,1,S.h+"단계","없음","세게"))+`<p>${!S.h?"두 영역이 반반이라 상쇄돼요.":S.h<6?"파란 땅이 넓어지고 빨간 땅이 좁아져요.":"거의 다 파란 방향이 됐어요."}</p>`,
       r:`센 자기장에서는 벽 이동에 더해, 영역 안의 방향 자체도 돌아가요.`,
       scene:S=>{ const cols=10, cut=Math.round((.5+.5*first(S.h))*cols), t=part("solid3Tile","tl",0,0,{w:400,d:200,cols,rows:4,angs:seq(40,i=>i%cols<cut?0:Math.PI)}), x=-200+cut*40; return {B:[t],L:[under(t,cut<cols?"노란 선이 벽":"벽이 끝까지 갔어요",{tone:"sun"})],W:[...(cut<cols?[{p:[[x,-100,16],[x,100,16]],tone:"sun",over:1}]:[]),...(S.h?[{p:[[-200,-140,14],[-200+S.h*40,-140,14]],tone:"acc",arrow:1}]:[])],V:[[-200,-140,0],[200,-140,0]]}; }},
      {n:"포화",k:"직접 해보기",h:"다 정렬하면 더 안 늘어요",
       b:`<p>자기장(가로)에 따른 자석 세기(세로)가 <b>자화 곡선</b>이에요. 모두 정렬한 상태를 <b>포화</b>라고 해요.</p>`,
       c:S=>ctl(range("바깥 자기장","h2",S.h2,0,20,1,S.h2+"단계","0","아주 세게"))+`<p>${S.h2<3?"처음엔 천천히 늘어요.":S.h2<10?"벽이 쭉쭉 움직이며 빠르게 늘어요.":"곡선이 눕기 시작했어요. 더 올려도 거의 안 늘어요."}</p>`,
       r:`곡선 모양은 예시예요. 순수한 철의 포화 자화는 약 2.15 T예요.`,
       scene:S=>{ const pt=h=>[h/20,first(h)*.85], g=part("solid3Plot","pl",0,0,{h:230,lines:[{a:seq(21,pt)},{a:[[0,.85],[1,.85]],c:"var(--bad)",dash:1,wd:2}],dots:[pt(S.h2)],words:[[.25,.93,"포화","var(--bad-d)"]],up:"자화",across:"자기장 →"}); return {B:[g],L:[above(g,pct(first(S.h2)),{tone:"sun"})]}; }},
      {n:"되돌리기",k:"직접 해보기",h:"갔던 길로 안 돌아와요",
       b:`<p>자기장을 +에서 −로, 다시 +로 돌려요. 벽이 걸려서 뒤늦게 따라와요. 이것이 <b>이력</b>이에요.</p>`,
       c:S=>ctl(picks("재료","hard",["부드러운 철","영구 자석"],S.hard)+GAP+playBtn("sweep","한 바퀴",60)+act("back","처음부터",1))+`<p>${S.hard?"고리가 넓어요. 자기장을 0으로 해도 <b>많이 남아요.</b>":"고리가 좁아요. 쉽게 바뀌어서 변압기 속에 어울려요."}</p>`,       scene:S=>{ const hc=S.hard?4:1, pt=q=>[(q.h+10)/20,.5+loop(q.h,q.up,hc)*.42], g=part("solid3Plot","pl",0,0,{h:230,lines:[{a:sweep.map(pt),c:"#9fb1c6",dash:1,wd:2},{a:sweep.slice(0,S.k+1).map(pt),wd:4},{a:[[.5,.02],[.5,.98]],c:"#9fb1c6",wd:1},{a:[[0,.5],[1,.5]],c:"#9fb1c6",wd:1}],dots:[pt(sweep[S.k])],up:"자화",across:"자기장 →"}); return {B:[g],L:[above(g,S.hard?"영구 자석":"부드러운 철")]}; }},
      {n:"퀴리 온도",k:"직접 해보기",h:"너무 뜨거우면 자석이 아니에요",legend:"평균장 모형 계산이라 실제 곡선과 조금 달라요.",
       b:`<p>열이 너무 세면 이웃끼리 줄을 못 서요. 그 경계가 <b>퀴리 온도</b>예요. 철은 약 770°C예요.</p>`,
       c:S=>{ const [n,tc]=METAL[S.me]; return ctl(picks("금속","me",METAL.map(m=>m[0]),S.me)+GAP+range("온도","T",S.T,20,900,10,S.T+"°C","20°C","900°C"))+`<p>${S.T>=tc?`${n}의 퀴리 온도를 넘었어요. <b>상자성</b>으로 바뀌었어요.`:S.T>tc*.7?"아직 강자성이지만 빠르게 약해져요.":"대부분 나란히 서 있어요."}</p>`; },
       scene:S=>{ const m=curie(S.T,METAL[S.me][1]), r=rng(17), a=seq(40,()=>{ const x=r(), y=r(); return (y-.5)*2*Math.PI*(x<m?.08:1); }), t=part("solid3Tile","tl",-60,0,{cols:8,rows:5,angs:a,m:m?"pad":"card"}), b=part("bar","th",190,0,{w:50,d:50,h:8+S.T*.18,m:m?"sun":"bad",grow:1}); return {B:[t,b],L:[above(t,m?"강자성":"상자성",{tone:m?"ok":"bad"}),above(b,S.T+"°C",{tone:"sun"})],V:[[190,0,200]]}; }},
      {n:"약해지기",k:"직접 해보기",h:"두드리거나 데우면 약해져요",
       b:`<p>영구 자석을 세게 두드리거나 데우면 벽이 걸림에서 풀려 방향이 <b>흐트러져요.</b></p>`,
       c:S=>ctl(act("knock","두드리기")+act("heat","데우기")+act("renew","새 자석",1))+`<p>${S.str===100?"눌러서 남는 세기를 보세요.":`남은 세기는 <b>${S.str}%</b>예요. 식혀도 저절로 돌아오지는 않아요.`}</p>`,
       r:`줄어드는 폭은 예시예요. 퀴리 온도보다 훨씬 낮아도 자석에 따라 약해질 수 있어요.`,
       scene:S=>{ const r=rng(23), a=seq(32,()=>{ const x=r(), y=r(); return x*100<S.str?0:(.25+y*.5)*2*Math.PI; }), t=part("solid3Tile","tl",-60,0,{cols:8,rows:4,d:180,angs:a}), b=part("bar","ms",180,0,{w:56,d:56,h:4+S.str*1.5,m:S.str>60?"acc":"bad",grow:1}); return {B:[t,b],L:[above(t,S.hot?"데운 자석":"영구 자석"),above(b,S.str+"%",{tone:"sun"})],V:[[180,0,180]]}; }},
      {n:"하드디스크",k:"직접 해보기",h:"방향으로 0과 1을 적어요",
       b:`<p>하드디스크는 판의 작은 영역 방향으로 비트를 남겨요. 칸을 눌러 <b>${BITS}</b>을 적어 보세요. 비트 이야기는 computing 앱에서 해요.</p>`,
       c:S=>`<p>${S.bits.join("")===BITS?"<b>똑같이 적었어요.</b> 전원을 꺼도 방향이 남아 있어요.":`지금 적힌 것: <b>${S.bits.join("")}</b>. 오른쪽 화살표가 1이에요.`}</p>`,
       r:`실제 디스크는 방향이 바뀌는 곳을 읽고, 자구 하나보다 여러 알갱이로 한 비트를 만들어요.`,
       scene:S=>{ const B=S.bits.map((v,i)=>part("solid3Tile","bt"+i,-245+i*70,0,{w:66,d:80,h:16,cols:1,rows:1,angs:[v?0:Math.PI],hit:["bit",i+1]})), hd=part("pack","hd",-245,-90,{z:60,w:44,d:36,h:30,m:"violet"}); return {B:[...B,hd],L:[above(hd,"쓰기 머리"),under(B[0],"첫 칸"),under(B[7],"끝 칸")],V:[[0,0,120]]}; }}
    ]};
})();
