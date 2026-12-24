"use strict";
/* ═════════ 1장 씻고 섞고 녹이기 ═════════
   새 부품 셋: lifechem1Mol(비누·세제 분자), lifechem1Drop(방울·얼룩·미셀), lifechem1Cup(유리컵) */
{
  const q=v=>v.toFixed(1), LQ={
    water:["#d4ebf8","#a2d3ef","#7dbbe2"], oil:["#fbe7a2","#f1cd5e","#d9ad3a"], cream:["#fffaf0","#f4ebd8","#e4d8bd"],
    tea:["#e9c9a0","#c99a62","#a87a45"], mint:["#dff4ec","#b4e0d3","#8cc9ba"]
  };
  // 꼬리를 구불구불 그린 길. 시작 머리 자리에서 방향 (ux,uy)로 길이 L
  const wave=(x,y,ux,uy,L,r,amp)=>{ let p=""; for(let i=0;i<=14;i++){ const s=i/14, f=r*.7+s*(L-r*.7), a=Math.sin(s*Math.PI*3.5)*amp*Math.min(1,s*4); p+=(i?"L":"M")+q(x+ux*f-uy*a)+" "+q(y+uy*f+ux*a); } return p; };
  const tailSvg=(p,col)=>`<path class="i" d="${p}" style="fill:none;stroke:var(--line-art,#23211d);stroke-width:7;stroke-linecap:round;stroke-linejoin:round"/><path class="i" d="${p}" style="fill:none;stroke:${col};stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round"/>`;
  const headSvg=(x,y,r,col)=>`<circle cx="${q(x)}" cy="${q(y)}" r="${q(r)}" style="fill:${col}"/><circle class="n" cx="${q(x-r*.3)}" cy="${q(y-r*.35)}" r="${q(r*.32)}" style="fill:rgba(255,255,255,.55)"/>`;
  // 분자 하나: 둥근 머리와 구불구불한 꼬리. ang(도)은 머리에서 꼬리로 가는 방향(90이면 아래), ch는 머리 위 글자
  ART.lifechem1Mol=(w,d,h,o)=>{
    const [cx,cy]=P(w/2,d/2,h/2), L=o.len||h*.92, r=o.hr||9, g=(o.ang??90)*Math.PI/180, ux=Math.cos(g), uy=Math.sin(g), m=MAT[o.m||"acc"], t=MAT[o.tm||"sun"], hx=cx-ux*L/2, hy=cy-uy*L/2;
    let s=tailSvg(wave(hx,hy,ux,uy,L,r,o.amp??3),t[1])+headSvg(hx,hy,r,m[1]);
    if(o.ch) s+=`<text x="${q(hx)}" y="${q(hy+.5)}" font-size="${q(r*1.35)}" style="fill:#fff">${esc(o.ch)}</text>`;
    return s;
  };
  // 방울: 둥근 방울, 바닥에 번진 얼룩(flat, dry가 클수록 테두리가 진해져요), 둘레에 비누 분자가 선 미셀(cap칸 중 n개)
  ART.lifechem1Drop=(w,d,h,o)=>{
    const r=o.cr||Math.min(w,d)/2-1, m=MAT[o.m||"sun"], x=w/2, y=d/2; let s="";
    if(o.flat){ const k=o.dry||0; s+=disc(x,y,0,r,m[2])+disc(x,y,.3,r*(1-.22*k),m[1],NOL); if(k) s+=disc(x,y,.6,r*(1-.22*k),m[0],`class="n" opacity="${(k*.75).toFixed(2)}"`); return s; }
    const [a,b]=P(x,y,r+1);
    if(o.cap){ const tl=o.tl||24, hr=o.hr||7, hc=MAT[o.hm||"acc"]; for(let i=0;i<o.cap;i++){ const g=i/o.cap*2*Math.PI-Math.PI/2, ux=Math.cos(g), uy=Math.sin(g), px=a+ux*(r+tl+hr), py=b+uy*(r+tl+hr);
      if(i<(o.n||0)) s+=tailSvg(wave(px,py,-ux,-uy,tl+hr,hr,1.6),MAT.sun[1])+headSvg(px,py,hr,hc[1]); else s+=`<circle class="dash" cx="${q(px)}" cy="${q(py)}" r="${q(hr*.9)}" style="fill:none"/>`; } }
    s+=disc(x,y,0,r*.8,"rgba(20,30,50,.2)",NOL)+`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[1]}"/><circle class="n" cx="${q(a+r*.16)}" cy="${q(b+r*.2)}" r="${q(r*.8)}" style="fill:${m[2]};opacity:.35"/><circle class="n" cx="${q(a-r*.32)}" cy="${q(b-r*.36)}" r="${q(r*.3)}" style="fill:rgba(255,255,255,.6)"/>`;
    if(o.text) s+=`<text x="${q(a)}" y="${q(b+.5)}" font-size="${o.fs||q(r*.62)}" style="fill:${o.m==="sun"||o.m==="white"||o.m==="card"?"#1c2940":"#fff"}">${esc(o.text)}</text>`;
    return s;
  };
  // 유리컵: ly=[[높이 비율,물감],…] 아래부터, dots 방울 수(dr 크기, dm 물감, dz [아래,위] 비율), foam 거품 수
  ART.lifechem1Cup=(w,d,h,o)=>{
    const r=Math.min(w,d)/2-2, x=w/2, y=d/2, [a,b]=P(x,y,0), rx=r*RX, ry=r*RY, H=h-2, inner=H-6, mt=k=>LQ[k]||MAT[k], fr=(i,k)=>{ const v=Math.sin(i*12.9898+k*78.233+(o.sd||1)*3.1)*43758.5453; return v-Math.floor(v); };
    let s=disc(x,y,0,r,"rgba(150,185,225,.4)"), z=3;
    for(const [f,k] of o.ly||[]){ const t=inner*f; if(t<.5) continue; s+=cyl(x,y,z,r-1.5,t,mt(k)); z+=t; }
    const top=z, dm=mt(o.dm||"oil"), dz=o.dz||[0,1], dr=o.dr||4;
    for(let i=0;i<(o.dots||0);i++){ const zz=3+inner*(dz[0]+(dz[1]-dz[0])*fr(i,2)); if(zz>top-dr*.6) continue; s+=`<circle class="k" cx="${q(a+(fr(i,1)*2-1)*(rx-dr-3))}" cy="${q(b-zz+(fr(i,3)*2-1)*ry*.45)}" r="${q(dr)}" style="fill:${dm[1]}"/>`; }
    for(let i=0;i<(o.foam||0);i++) s+=`<circle class="k" cx="${q(a+(fr(i,4)*2-1)*(rx-6))}" cy="${q(b-top-fr(i,5)*8+(fr(i,6)*2-1)*ry*.5)}" r="${q(4+fr(i,7)*5)}" style="fill:#fff;fill-opacity:.88"/>`;
    s+=`<path class="n" d="M${q(a-rx)} ${q(b-H)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-H)}" style="fill:rgba(190,220,245,.2);stroke:var(--line-art,#23211d);stroke-width:1.9"/><ellipse cx="${q(a)}" cy="${q(b-H)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.16)"/><path class="i" d="M${q(a-rx*.72)} ${q(b-H*.8)}V${q(b-H*.15)}" style="stroke:rgba(255,255,255,.75);stroke-width:4"/>`;
    return s;
  };
  SIZE.lifechem1Mol=[30,30,62]; SIZE.lifechem1Drop=[60,60,60]; SIZE.lifechem1Cup=[84,84,100];
}

{ // ───── 비누: 미셀 크기, 찬물과 더운물, 헹굼
  const disk=(id,x,y,z,d,h,tone="")=>({id,x:x-d/2,y:y-d/2,z,w:d,d,h,tone,...CYL}), tag=(id,x,y,z,text,dy=-36)=>({id,x,y,z,text,dy});
  const soap=(i,x,y,a,len=71,size=1)=>{ const u=Math.cos(a), v=Math.sin(a), pt=(r,t)=>[x+size*(r*u-t*v),y+size*(r*v+t*u)];
    return [disk("head"+i,x,y,12,32*size,13,"acc"),prism("tail"+i,[pt(17,-6),pt(17+len,-6),pt(17+len,6),pt(17,6)],{axis:"z",z:12,t:8,tone:"sun thin"})]; };
  // 꼬리 탄소 n개일 때 꼬리 길이(nm)와 미셀 하나의 비누 수: 겉넓이 ÷ 머리 하나의 넓이(0.55nm²)
  const mic=n=>{ const l=.15+.1265*n; return {l,n:Math.round(4*Math.PI*l*l/.55)}; };
  // 물의 끈끈함(점성) 어림식으로 계산한 분자가 퍼지는 빠르기. 10°C를 1로 견줘요.
  const eta=T=>2.414e-5*Math.pow(10,247.8/(T+273.15-140)), dif=T=>((T+273.15)/eta(T))/((283.15)/eta(10)), TS=[10,40,60];
  more(KEEP["soap"],{init:{c8:12,wt:1,rin:2,tm:0},acts:{wig:S=>{ S.tm++; }},
    goals:[["미셀 크기와 꼬리 길이",0],["찬물과 더운물",1],["헹굼 횟수",2]],
    steps:[
    {n:"미셀 크기",k:"직접 해보기",h:"꼬리가 길면 미셀도 커져요",legend:"그림에는 12개만 그렸어요. 크기와 개수는 어림 계산이에요.",
     b:`<p>미셀 하나에는 수십 개에서 백 개 남짓한 비누가 모여요. 기름 쪽을 향하는 꼬리가 길수록 공도 커져요.</p>`,
     c:S=>{ const m=mic(S.c8); return ctl(range("꼬리의 탄소 수","c8",S.c8,8,18,2,S.c8+"개","8개","18개"))+`<p>꼬리 길이 약 ${m.l.toFixed(1)}nm. 겉넓이를 머리 하나의 넓이 0.55nm²로 나누면 <b>약 ${m.n}개</b>가 모여요.</p>`; },
     r:`미셀의 지름은 몇 nm예요. 머리카락 굵기에 견주면 1만 분의 1도 안 돼요.`,
     hud:S=>{ const m=mic(S.c8); return [["꼬리 탄소",S.c8+"개"],["미셀 반지름","약 "+m.l.toFixed(1)+"nm",1],["비누 수","약 "+m.n+"개",1]]; },
     scene:S=>{ const tail=20+(S.c8-8)*5.5, core=28, R=core+tail+17, B=[disk("oil",0,0,10,core*2,16,"dark")];
       for(let i=0;i<12;i++){ const a=i*Math.PI/6; B.push(...soap(i,R*Math.cos(a),R*Math.sin(a),a+Math.PI,tail)); }
       return {B,V:[[-185,-185,160],[185,185,0]]}; }},
    {n:"찬물 더운물",k:"직접 해보기",h:"물이 따뜻하면 분자가 바빠져요",legend:"그림의 흔들림은 설명용이에요. 빠르기는 물의 끈끈함 어림식으로 계산했어요.",auto:["wig",450],
     b:`<p>따뜻한 물에서는 물이 묽어져서 비누 분자가 더 빨리 퍼져요. 굳은 기름은 녹아 둥글게 흘러요.</p>`,
     c:S=>ctl(picks("물 온도","wt",TS.map(t=>t+"°C"),S.wt))+`<p>${["찬물에서는 기름이 굳은 덩어리로 붙어 있고 비누가 천천히 다가가요.","미지근한 물에서는 비누가 두 배 넘게 빨리 퍼져요.","뜨거운 물에서는 약 3배 빨리 퍼지고 기름이 녹아 둥글어져요."][S.wt]}</p>`,
     r:`뜨거운 물은 옷감이 줄거나 색이 빠질 수 있어요. 옷에 붙은 세탁 표시를 따라요.`,
     hud:S=>[["물 온도",TS[S.wt]+"°C"],["퍼지는 빠르기","×"+dif(TS[S.wt]).toFixed(1),1]],
     scene:S=>{ const v=dif(TS[S.wt]), A=7*Math.sqrt(v), R=[150,125,105][S.wt], j=(i,k)=>Math.sin(i*12.9898+k*78.233+S.tm*(1.3+i%3*.4))*A,
       oil={...disk("oil",0,0,10,100,16,S.wt?"sun thin":"dark"),...(S.wt?{}:{p:gearP(9,.14)})}, B=[{id:"board",x:-220,y:-175,z:-8,w:440,d:350,h:16},oil];
       for(let i=0;i<8;i++){ const a=i*Math.PI/4+.4; B.push(...soap(i,R*Math.cos(a)+j(i,1),R*Math.sin(a)+j(i,2),a+Math.PI,46,.85)); }
       return {B,V:[[-225,-180,60],[225,180,0]]}; }},
    {n:"헹굼 횟수",k:"직접 해보기",h:"헹굴 때마다 얼마나 줄까요?",legend:EX,
     b:`<p>옷에 남은 비누는 피부를 자극할 수 있어요. 한 번 헹굴 때마다 남은 비누의 <b>70%</b>가 씻겨 나간다고 해 봐요.</p>`,
     c:S=>{ const rem=Math.pow(.3,S.rin); return ctl(range("헹구는 횟수","rin",S.rin,0,5,1,S.rin+"번","0번","5번"))+`<p>100 × 0.3<sup>${S.rin}</sup> = <b>${pct(rem)}</b>가 남아요. ${S.rin<2?"아직 많이 남았어요.":S.rin<4?"세 번쯤이면 눈에 띄게 줄어요.":"더 헹궈도 줄어드는 양이 작아요."}</p>`; },
     r:`세탁기의 헹굼 횟수는 세제 양과 옷감에 따라 정해요. 세제를 적게 쓰면 헹굼도 가벼워요.`,
     hud:S=>[["헹굼",S.rin+"번"],["남은 비누",pct(Math.pow(.3,S.rin)),1]],
     scene:S=>{ const k=Math.round(12*Math.pow(.3,S.rin)), B=[{id:"cloth",x:-215,y:-110,z:0,w:250,d:220,h:12,tone:"acc thin"},{id:"drain",x:80,y:-110,z:0,w:150,d:220,h:12,tone:"ghost"}];
       for(let i=0;i<12;i++){ const on=i<k; B.push(on?disk("head"+i,-170+(i%4)*55,-75+Math.floor(i/4)*70,12,30,13,"acc"):disk("head"+i,115+(i%2)*60,-85+Math.floor(i/2)*34,12,26,13,"acc ghost")); }
       return {B,L:[tag("cl",-90,0,30,"옷"),tag("dr",155,0,30,"헹군 물")],V:[[-225,-120,0],[235,120,60]]}; }}
  ]});
}

{ // ───── 녹는 것: 입자 수
  const disk=(id,x,y,z,d,h,tone="")=>({id,x:x-d/2,y:y-d/2,z,w:d,d,h,tone,...CYL});
  const M=[342.3,58.44], I=[1,2], KF=1.86;
  const calc=S=>{ const mol=S.gr/M[S.sl], part=mol*I[S.sl]; return {mol,part,dT:KF*part/.1}; };
  more(KEEP["solution"],{init:{sl:1,gr:20},
    goals:[["녹은 입자 수와 어는점",0]],
    steps:[
    {n:"입자 세기",k:"직접 해보기",h:"입자가 많으면 더 늦게 얼어요",legend:"어는점 내림은 묽은 용액에 쓰는 어림식이에요. 점 하나는 약 0.06몰이에요.",
     b:`<p>설탕은 분자째, 소금은 이온 둘로 갈라져 녹아요. 같은 무게라도 <b>입자 수</b>가 달라요. 입자가 많을수록 물이 더 낮은 온도에서 얼어요.</p>`,
     c:S=>{ const c=calc(S); return ctl(picks("녹이는 것","sl",["설탕","소금"],S.sl)+range("물 100 g에 넣은 양","gr",S.gr,0,30,5,S.gr+" g","0 g","30 g"))+`<p>${S.gr} g ÷ ${M[S.sl]} g/몰 × ${I[S.sl]} = <b>${c.part.toFixed(2)}몰</b>의 입자예요. 어는점이 약 <b>${c.dT.toFixed(1)}°C</b> 내려가요.</p>`; },
     r:`겨울에 길에 염화 칼슘을 뿌리는 것도 이 때문이에요. 물이 더 차가워져야 얼어요.`,
     hud:S=>{ const c=calc(S); return [["입자 수",c.part.toFixed(2)+"몰"],["어는점",c.dT?"−"+c.dT.toFixed(1)+"°C":"0°C",1]]; },
     scene:S=>{ const c=calc(S), n=S.gr?Math.max(1,Math.round(c.mol*16)):0, B=[{id:"bath",x:-195,y:-155,z:-18,w:390,d:310,h:16}];
       for(let i=0;i<24;i++){ const x=i%6*62-155, y=Math.floor(i/6)*74-111, sol=S.sl?i<2*n:i<n, ion=S.sl&&sol;
         B.push({...disk("p"+i,x,y,0,ion?40:sol?46:28,14,sol?(ion&&i<n?"dark":"sun"):"acc"),top:ion?(i<n?"+":"−"):"",ts:24}); }
       return {B,V:[[-200,-160,0],[200,160,0]]}; }}
  ]});
}
const DETERG=(()=>{
  const mol=(id,cx,cy,o={})=>part("lifechem1Mol",id,cx,cy,o), drop=(id,cx,cy,o={})=>part("lifechem1Drop",id,cx,cy,o), cup=(id,cx,cy,o={})=>part("lifechem1Cup",id,cx,cy,o), lb=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-30,text,tone:"mute",...o});
  const free=S=>S.kind?8:Math.max(0,8-2*S.ca);
  // 값은 모두 설명을 위해 만든 가상 값이에요.
  const OIL=T=>25+65/(1+Math.exp(-(T-30)/8)), ENZ=T=>20+70*Math.exp(-(((T-42)/18)**2)), TEMPS=[10,20,30,40,50,60], rm=S=>Math.round((S.soil?ENZ:OIL)(S.temp));
  const STG=["물 받기","불리기","돌리기","헹굼","탈수"], CLOTH=[100,88,25,6,5], WATER=[0,12,75,5,0];
  const dose=v=>v<=1?0:Math.round(100*(1-Math.exp(-.45*(v-1))));
  const ST3=[["달걀","단백질","프로테아제","card"],["밥풀","전분","아밀레이스","white"],["기름","지방","라이페이스","sun"]];
  const PAIR=[
    {a:["세제","acc","세제"],b:["물","teal","물"],res:"green",ic:"check",t:"알맞게 풀렸어요",tone:"ok",why:"라벨에 적힌 양만큼 물에 풀면 세제가 미셀을 만들어 일해요."},
    {a:["세제","acc","세제"],b:["유연","violet","섬유유연제"],res:"sun",ic:"bell",t:"서로 끌려 뭉쳐요",tone:"sun",why:"세제와 유연제는 전하가 반대라 끌려 뭉쳐요. 효과가 줄어서 서랍을 나눠 넣어요."},
    {a:["표백","sun","염소계 표백제"],b:["산성","bad","산성 세정제"],res:"bad",ic:"x",t:"위험해요",tone:"bad",why:"<b>위험해요.</b> 몸에 해로운 기체가 생길 수 있어요. 섞였다면 창문을 열고 자리를 피한 뒤 119나 중독 상담에 알려요."}
  ];
  return {id:"detergent",title:"비누와 세제는 어떻게 다를까",sub:"센물, 효소, 온도, 양에 따라 때가 빠지는 길을 따라가 봐요.",legend:EX,key:"합성 세제 계면활성제 효소 세탁 센물 섬유유연제 섞지 마세요",
    init:()=>({step:0,ca:2,kind:0,stain:0,enz:1,stage:0,soil:0,temp:30,dose:4,pair:0}),enter:S=>{},
    goals:[["센물에서 비누와 세제",0],["합성 세제의 머리",1],["효소가 하는 일",2],["세탁기 속 순서",3],["물 온도와 때 빠짐",4],["세제 양과 때 빠짐",5],["섞지 말아야 하는 까닭",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["일하는 분자",free(S)+"개",1],["칼슘에 묶인 분자",8-free(S)+"개"]];
      if(s===1) return [["비누의 머리","카복실산염"],["합성 세제의 머리","술폰산염 등",1]];
      if(s===2) return [["얼룩",ST3[S.stain][0]+" ("+ST3[S.stain][1]+")"],["얼룩 조각",S.enz?"작게 잘렸어요":"큰 덩어리",1]];
      if(s===3) return [["지금",STG[S.stage]],["옷에 남은 때",CLOTH[S.stage]+"%",1]];
      if(s===4) return [["물 온도",S.temp+"°C"],["때 빠진 양",rm(S)+"%",1]];
      if(s===5) return [["세제",S.dose/2+"스푼"],["빠진 때",dose(S.dose)+"%",1]];
      return [["상황",[PAIR[S.pair].a[2],PAIR[S.pair].b[2]].join(" + ")],["결과",PAIR[S.pair].t,1]]; },
    steps:[
      {n:"센물에서",k:"직접 해보기",h:"같은 센물, 다른 결과",legend:"분자 8개로 센 가상 모형이에요.",
       b:`<p>센물에서는 비누가 거품을 내지 못했어요. <b>합성 세제</b>는 어떨까요? 칼슘 이온을 늘려 둘을 견줘 봐요.</p>`,
       c:S=>ctl(range("칼슘 이온","ca",S.ca,0,4,1,S.ca+"개","0개","4개")+picks("쓰는 것","kind",["비누","합성 세제"],S.kind))+`<p>${S.kind?"합성 세제는 칼슘 이온을 만나도 녹은 채 남아서 <b>8개가 다</b> 일해요.":S.ca?`칼슘 이온 ${S.ca}개가 비누 ${2*S.ca}개를 묶어서 일할 비누는 <b>${8-2*S.ca}개</b>뿐이에요.`:"칼슘 이온이 없으면 비누 8개가 다 일해요."}</p>`,
       r:`센물과 칼슘 이온은 chem 앱에서 더 자세히 배워요.`,
       scene:S=>{ const B=[], W=[], L=[];
         for(let g=0;g<4;g++){ const x=-225+g*150, bound=!S.kind&&g<S.ca, gap=bound?32:64;
           if(g<S.ca) B.push(drop("ca"+g,x,0,{w:44,d:44,h:44,m:"bad",text:"Ca²⁺",fs:15}));
           for(const j of [-1,1]){ const i=g*2+(j+1)/2; B.push(mol("m"+i,x,j*gap,{m:S.kind?"teal":"acc",tm:bound?"off":"sun",ch:"−"})); if(bound) W.push({p:[[x,j*gap,56],[x,j*6,26]],tone:"bad thick",over:1}); } }
         L.push(lb("cnt",0,0,100,`일하는 분자 ${free(S)}개`,{dy:-70,tone:free(S)<8?"bad":"ok"})); if(S.ca) L.push(lb("caL",-225,0,44,"칼슘 이온",{dy:-26}));
         return {B,W,L,V:[[-300,-110,0],[300,110,0]]}; }},
      {n:"머리 비교",k:"개념",h:"합성 세제는 머리가 달라요",
       b:`<p>세제 분자도 머리와 꼬리가 있어요. 꼬리는 비슷하고 <b>머리가 달라요</b>. 술폰산염 같은 머리는 칼슘을 만나도 잘 뭉치지 않아요.</p>`,
       r:`전하가 없는 비이온 세제는 센물의 영향을 덜 받아요. 대신 거품이 적은 편이에요.`,
       scene:()=>{ const o={w:40,d:40,h:110,hr:15,len:100}, a=mol("a",-200,0,{...o,m:"acc",ch:"−"}), b=mol("b",0,0,{...o,m:"teal",ch:"−"}), c=mol("c",200,0,{...o,m:"violet"});
         return {B:[a,b,c],L:[above(a,"비누",{tone:"sun"}),above(b,"합성 세제",{tone:"sun"}),above(c,"비이온 세제",{tone:"sun"}),under(a,"카복실산염"),under(b,"술폰산염"),under(c,"전하 없는 머리")]}; }},
      {n:"효소",k:"직접 해보기",h:"얼룩을 가위처럼 잘라요",
       b:`<p>세제에 든 <b>효소</b>는 얼룩 분자를 자르는 가위예요. 단백질, 전분, 지방마다 일하는 효소가 달라요.</p>`,
       c:S=>ctl(picks("얼룩","stain",ST3.map(t=>t[0]+" ("+t[1]+")"),S.stain)+picks("세제","enz",["효소 없음","효소 있음"],S.enz))+`<p>${S.enz?`<b>${ST3[S.stain][2]}</b>가 ${ST3[S.stain][1]} 사슬을 조각내서 물에 씻겨 나가요.`:"효소가 없으면 큰 덩어리가 섬유에 붙은 채로 남아요."}</p>`,
       r:`효소는 따뜻한 물에서 잘 일하고 너무 뜨거우면 일을 못 해요. 포장지의 온도를 따라요.`,
       scene:S=>{ const mc=ST3[S.stain][3], cut=S.enz, B=[part("pad","cl",0,0,{w:380,d:150,h:8,m:"white"})], W=[], pos=[];
         for(let i=0;i<4;i++){ const x=-135+i*90+(cut?(i<2?-24:24):0), y=cut?(i<2?-36:36):0; pos.push([x,y]); B.push(drop("c"+i,x,y,{w:44,d:44,h:44,m:mc,z:8})); }
         [[0,1],[1,2],[2,3]].forEach(([i,k])=>{ if(!cut||i!==1) W.push({p:[[pos[i][0],pos[i][1],30],[pos[k][0],pos[k][1],30]],tone:"solid thick",over:1}); });
         if(cut) B.push(drop("enz",-20,0,{w:40,d:40,h:40,m:"green",text:"효소",fs:15,z:70}));
         return {B,W,L:[under(B[0],"옷감",{dy:60}),lb("res",0,0,84,cut?"조각나서 씻겨 나가요":"큰 덩어리로 붙어 있어요",{tone:cut?"ok":"bad",dy:-58})],V:[[-210,-110,0],[210,110,90]]}; }},
      {n:"세탁 순서",k:"직접 해보기",h:"세탁기 속에서 일어나는 일",legend:"때의 양은 설명을 위해 만든 예시예요.",
       b:`<p>세탁기는 물 받기, 불리기, 돌리기, 헹굼, 탈수 순서로 일해요. 단계마다 옷에 남은 때가 줄어요.</p>`,
       c:S=>ctl(range("진행","stage",S.stage,0,4,1,STG[S.stage],"처음","끝"))+`<p>${["물에 세제를 풀어요. 아직 때는 모두 옷에 있어요.","옷이 젖으면서 때가 불어 떨어질 준비를 해요.","돌아가는 힘과 세제가 때를 떼어 물로 보내요.","깨끗한 물로 갈아서 떠 있는 때와 세제를 씻어요.","물을 빼내서 옷에는 적은 양만 남아요."][S.stage]}</p>`,
       r:`물, 세제, 온도, 돌리는 힘, 시간이 함께 때를 빼요. 하나가 모자라면 다른 것이 채워야 해요.`,
       scene:S=>{ const st=S.stage, m=part("safe","mach",-200,0,{w:110,d:100,h:130,icon:"loop",m:"steel"}), t=cup("tub",-10,0,{w:100,d:100,h:100,ly:[[.62,st===3?"water":"mint"]],dots:Math.round(WATER[st]/6),dr:4,dm:"tea",foam:st===1||st===2?7:0}),
         b1=part("bar","b1",120,0,{w:50,d:50,h:Math.max(4,CLOTH[st]*1.4),m:"sun",grow:1}), b2=part("bar","b2",235,0,{w:50,d:50,h:Math.max(4,WATER[st]*1.4),m:"acc",grow:1});
         return {B:[m,t,b1,b2],L:[under(m,"세탁기"),under(t,"빨래통"),above(b1,`옷 ${CLOTH[st]}%`),under(b2,`물 ${WATER[st]}%`),lb("stg",-10,0,130,STG[st],{tone:"sun",dy:-44})],V:[[260,0,0]]}; }},
      {n:"물 온도",k:"직접 해보기",h:"따뜻할수록 늘 잘 빠질까요?",legend:"그래프의 값은 설명을 위해 만든 가상 값이에요.",
       b:`<p>물이 따뜻하면 기름이 말랑해지고 세제 분자가 빨리 움직여요. 하지만 효소는 너무 뜨거우면 일을 못 해요.</p>`,
       c:S=>ctl(picks("얼룩과 세제","soil",["기름때 (일반 세제)","피 얼룩 (효소 세제)"],S.soil)+range("물 온도","temp",S.temp,10,60,10,S.temp+"°C","10°C","60°C"))+`<p>${rm(S)}%가 빠졌어요. ${S.soil?"40°C 안팎에서 가장 잘 빠지고 더 뜨거우면 오히려 줄어요.":"더울수록 더 빠지지만 옷감 표시와 전기를 함께 따져요."}</p>`,
       scene:S=>{ const f=S.soil?ENZ:OIL, v=TEMPS.map(f), sel=TEMPS.indexOf(S.temp), B=chart(v,{sp:90,w:50,d:60,unit:1.9,id:"t",tone:i=>i===sel?"sun":S.soil?"green":"acc"});
         return {B,L:[above(B[sel],Math.round(v[sel])+"%",{tone:"sun"}),...B.map((b,i)=>under(b,TEMPS[i]+"°"))],V:[[0,0,200]]}; }},
      {n:"세제 양",k:"직접 해보기",h:"많이 넣으면 더 깨끗할까요?",legend:"기준량 2스푼과 때 빠짐은 설명을 위해 만든 가상 값이에요.",
       b:`<p>세제는 어느 농도부터 미셀을 만들어 때를 감싸요. 그 뒤로는 넣을수록 조금씩만 더 빠지고, 헹굴 거품만 늘어요.</p>`,
       c:S=>ctl(range("세제 양","dose",S.dose,0,12,1,S.dose/2+"스푼","없음","6스푼"))+`<p>빠진 때 <b>${dose(S.dose)}%</b>. ${S.dose<2?"미셀이 생길 만큼 넣지 않았어요.":`한 칸 더 넣어도 ${dose(S.dose+1)-dose(S.dose)}%p만 더 빠져요. 기준량은 2스푼이에요.`}</p>`,
       scene:S=>{ const v=S.dose, r=dose(v), c=cup("c",-190,0,{w:100,d:100,h:110,ly:[[.7,"water"]],dots:Math.min(40,v*3),dr:3.5,dm:"mint",foam:Math.min(9,v),sd:2}), b1=part("bar","b1",20,0,{w:56,d:56,h:Math.max(4,r*1.6),m:"green",grow:1}), b2=part("bar","b2",150,0,{w:56,d:56,h:Math.max(4,v/12*160),m:"bad",grow:1});
         return {B:[c,b1,b2],L:[under(c,"세제 푼 물"),above(b1,`빠진 때 ${r}%`,{tone:"ok"}),under(b2,"헹궈야 할 세제")],V:[[250,0,0]]}; }},
      {n:"섞지 않기",k:"직접 해보기",h:"세제를 섞으면 안 되는 까닭",legend:"만드는 법은 다루지 않아요. 섞지 말라는 까닭만 알아봐요.",
       b:`<p>세제와 청소 용품은 서로 반응할 수 있어요. 섞은 결과를 라벨만 보고는 알 수 없어서 <b>섞지 않는 것</b>이 안전해요.</p>`,
       c:S=>ctl(picks("이런 때는?","pair",["세제 + 물","세제 + 섬유유연제","표백제 + 산성 세정제"],S.pair))+`<p>${PAIR[S.pair].why}</p>`,
       r:`‘섞지 마시오’ 표시가 있는 제품은 한 번에 하나만 쓰고, 쓰는 사이에 물로 헹구고 환기해요.`,
       scene:S=>{ const p=PAIR[S.pair], a=part("pack","a",-200,-80,{w:76,d:56,h:56,fs:16,text:p.a[0],m:p.a[1]}), b=part("pack","b",-200,80,{w:76,d:56,h:56,fs:16,text:p.b[0],m:p.b[1]}), res=part("safe","res",140,0,{w:90,d:80,h:90,m:p.res,icon:p.ic});
         return {B:[a,b,res],W:[{...link(a,res,{at:-40}),arrow:1,flow:go2(1.4,p.res==="green"?"green":p.res)},{...link(b,res,{at:-40}),arrow:1,flow:go2(1.4,p.res==="green"?"green":p.res)}],L:[under(a,p.a[2]),under(b,p.b[2]),above(res,p.t,{tone:p.tone})],V:[[-260,-120,0],[220,120,0]]}; }}
    ]};
})();

const STAIN=(()=>{
  const drop=(id,cx,cy,o={})=>part("lifechem1Drop",id,cx,cy,o), cup=(id,cx,cy,o={})=>part("lifechem1Cup",id,cx,cy,o), lb=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-30,text,tone:"mute",...o});
  // 값은 설명을 위해 만든 가상 값이에요. R*는 빠진 정도(%)
  const R1=[[85,95],[8,85]], R3=[[55,75,95],[15,60,85],[18,55,80]], SK3=["커피","카레","김치 국물"], TO3=["물로 헹구기","세제로 빨기","산소계 표백제"], M3=["card","sun","bad"];
  const SK4=["달걀","식용유","마른 커피"], ME4=["찬물에 헹구기","세제 푼 따뜻한 물","뜨거운 물","산소계 표백제"], SC=[[3,2,0,1],[0,3,1,1],[1,2,0,3]], LEFT4=[90,65,35,8];
  const WHY4=[["단백질을 굳히지 않으니 가장 알맞아요.","괜찮아요. 미지근할 때까지만 써요.","단백질이 굳어 옷감에 달라붙어요.","색은 옅어져도 단백질 덩어리는 남아요."],
    ["기름은 찬물만으로 거의 안 빠져요.","세제가 기름을 감싸서 씻어 내요.","기름이 녹아도 세제 없이는 조금만 빠져요.","기름 얼룩은 표백제로 잘 안 지워져요."],
    ["물로만은 오래된 색소가 남아요.","어느 정도 빠지지만 색이 남을 수 있어요.","마른 색소는 뜨거운 물로도 잘 안 빠져요.","색소 분자의 색을 없애서 가장 잘 빠져요."]];
  const den=T=>1/(1+Math.exp(-(T-55)/4)), RAD=n=>2+.5*n, tg=(b,text,o={})=>above(b,text,{dy:-Math.round(b.w*.36)-22,...o});
  const wipe=S=>{ const [a,b]=S.tap?[.3,.02]:[.08,.18]; let su=100,de=0,to=0; for(let i=0;i<S.times;i++){ const x=su*a, y=su*b; su-=x+y; to+=x; de+=y; } return {su:Math.round(su),de:Math.round(de),to:Math.round(to)}; };
  return {id:"stain",title:"얼룩 종류에 맞는 방법",sub:"얼룩은 물에 녹는지, 기름에 녹는지, 열에 굳는지부터 살펴봐요.",legend:EX,key:"얼룩 단백질 변성 색소 표백제 두드리기 테두리",
    init:()=>({step:0,sk:0,sw:0,tp:30,k3:0,k4:0,m4:2,dir:0,wipes:3,tap:0,times:4,dry:0}),enter:S=>{},
    goals:[["기름 얼룩과 물 얼룩",0],["단백질과 뜨거운 물",1],["색소 얼룩",2],["얼룩에 맞는 방법 고르기",3],["번지지 않게 닦는 방향",4],["두드리기와 문지르기",5],["마른 뒤 남는 것",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["얼룩",["설탕 음료","식용유"][S.sk]],["빠진 정도",R1[S.sk][S.sw]+"%",1]];
      if(s===1) return [["물 온도",S.tp+"°C"],["엉겨 굳은 정도",pct(den(S.tp)),1]];
      if(s===2) return [["얼룩",SK3[S.k3]],["가장 잘 빠진 방법",TO3[R3[S.k3].indexOf(Math.max(...R3[S.k3]))],1]];
      if(s===3) return [["얼룩",SK4[S.k4]],["알맞은 정도",SC[S.k4][S.m4]+" / 3",1]];
      if(s===4){ const r=RAD(S.dir?0:S.wipes); return [["닦는 횟수",S.wipes+"번"],["얼룩 넓이",Math.round(Math.PI*r*r)+" cm²",1]]; }
      if(s===5){ const w=wipe(S); return [["겉에 남음",w.su+"%"],["섬유 속으로",w.de+"%",1]]; }
      return [["물기",100-S.dry+"%"],["테두리 진하기",Math.round(S.dry*.8)+"%",1]]; },
    steps:[
      {n:"기름과 물",k:"직접 해보기",h:"닦는 방법이 얼룩마다 달라요",
       b:`<p>얼룩은 <b>물에 녹는 것</b>과 <b>기름에 녹는 것</b>으로 나눠요. 비슷한 것끼리 잘 녹아서 닦는 방법도 달라요.</p>`,
       c:S=>ctl(picks("얼룩","sk",["설탕 음료","식용유"],S.sk)+picks("닦는 것","sw",["물","세제 푼 물"],S.sw))+`<p>${S.sk?(S.sw?"세제 분자가 기름을 감싸서 물과 함께 나와요.":"물만으로는 기름이 거의 안 빠져요."):"설탕은 물이 곧 녹여서 물로도 잘 빠져요."}</p>`,
       scene:S=>{ const left=100-R1[S.sk][S.sw], r=8+left*.4, c=cup("cup",-190,0,{w:90,d:90,h:100,ly:[[.7,"water"]],foam:S.sw?8:0,dots:S.sw?10:0,dr:3,dm:"mint"}), cl=part("pad","cl",90,0,{w:230,d:170,h:8,m:"white"}), st=drop("st",90,0,{w:2*r,d:2*r,h:10,z:8,flat:1,m:S.sk?"sun":"violet"});
         return {B:[c,cl,st],W:[{...link(c,cl),flow:go2(1.4,"acc")}],L:[under(c,["물","세제 푼 물"][S.sw]),under(cl,"옷감"),tg(st,`${left}% 남음`,{tone:left>50?"bad":"ok"})],V:[[-250,0,0],[220,0,0]]}; }},
      {n:"단백질",k:"직접 해보기",h:"뜨거운 물이 얼룩을 굳혀요",
       b:`<p>달걀, 우유, 피 얼룩은 <b>단백질</b>이에요. 단백질은 열을 받으면 모양이 풀렸다가 서로 엉겨 굳어요. 이걸 <b>변성</b>이라고 해요.</p>`,
       c:S=>ctl(range("물 온도","tp",S.tp,10,80,5,S.tp+"°C","찬물","뜨거운 물"))+`<p>${S.tp<40?"찬물이나 미지근한 물에서는 풀리지 않은 채라 씻겨 나가요.":S.tp<55?"굳기 시작하는 문턱에 가까워져요.":"단백질이 엉겨 옷감에 달라붙었어요. 이제 잘 안 빠져요."}</p>`,
       r:`얼룩마다 굳는 온도는 달라요. 보통 찬물에 먼저 헹구고 나서 따뜻한 물로 가요.`,
       scene:S=>{ const f=den(S.tp), pos=seq(6,i=>[-110+i*48,i%2?24:-24]), clump=seq(6,i=>[(i-2.5)*14-10,((i*37)%5-2)*9]),
           P6=pos.map((p,i)=>[p[0]+(clump[i][0]-p[0])*f, p[1]+(clump[i][1]-p[1])*f]), B=[part("pad","cl",20,0,{w:330,d:150,h:8,m:"white"}),part("bar","th",-240,0,{w:36,d:36,h:20+S.tp*1.6,m:f>.5?"bad":"acc",grow:1})], W=[];
         P6.forEach((p,i)=>{ B.push(drop("c"+i,p[0],p[1],{w:32,d:32,h:32,m:f>.5?"bad":"card",z:8})); if(i) W.push({p:[[P6[i-1][0],P6[i-1][1],24],[p[0],p[1],24]],tone:"solid thick",over:1}); });
         return {B,W,L:[above(B[1],S.tp+"°C",{tone:f>.5?"bad":"sun"}),under(B[0],"옷감"),lb("st",20,0,80,f>.5?"엉겨 굳었어요":"풀려 있어요",{tone:f>.5?"bad":"ok",dy:-30})],V:[[-270,0,0],[220,0,100]]}; }},
      {n:"색소",k:"직접 해보기",h:"색이 옷감에 붙었어요",
       b:`<p>커피나 카레 같은 <b>색소</b> 얼룩은 색을 띤 분자가 섬유에 붙은 거예요. 물에 녹는 색소와 기름에 녹는 색소가 있어요.</p>`,
       c:S=>ctl(picks("얼룩","k3",SK3,S.k3))+`<p>${["커피 색소는 물에 잘 녹아서 물로만 헹궈도 꽤 빠져요.","카레의 노란 색소는 기름에 잘 녹아서 물만으로는 잘 안 빠져요.","김치 국물의 붉은 색소는 기름기와 함께 붙어서 세제가 필요해요."][S.k3]}</p>`,
       r:`표백제는 색소를 만드는 부분을 끊어 색을 없애요. 라벨대로 쓰고 다른 세제와 섞지 않아요.`,
       scene:S=>{ const B=[], L=[]; TO3.forEach((t,i)=>{ const x=-190+i*190, left=100-R3[S.k3][i], r=8+left*.34, p=part("pad","p"+i,x,0,{w:150,d:120,h:8,m:"white"}), st=drop("st"+i,x,0,{w:2*r,d:2*r,h:10,z:8,flat:1,m:M3[S.k3]}); B.push(p,st); L.push(under(p,t),tg(st,`${left}% 남음`,{tone:left>50?"bad":"ok"})); });
         return {B,L,V:[[-270,0,0],[270,0,60]]}; }},
      {n:"짝짓기",k:"직접 해보기",h:"얼룩에 맞는 방법을 짝지어요",
       b:`<p>얼룩을 보고 알맞은 방법을 골라 봐요. 얼룩과 방법을 고르면 알맞은 정도가 나와요.</p>`,
       c:S=>{ const sc=SC[S.k4][S.m4], best=SC[S.k4].indexOf(3); return ctl(picks("얼룩","k4",SK4,S.k4)+picks("방법","m4",ME4,S.m4))+`<p>${WHY4[S.k4][S.m4]}${sc<3?` 더 알맞은 방법은 <b>${ME4[best]}</b>예요.`:" <b>가장 알맞아요!</b>"}</p>`; },
       scene:S=>{ const sc=SC[S.k4][S.m4], left=LEFT4[sc], r=8+left*.34, p=part("pad","cl",-210,0,{w:150,d:130,h:8,m:"white"}), st=drop("st",-210,0,{w:2*r,d:2*r,h:10,z:8,flat:1,m:["card","sun","navy"][S.k4]}),
           tool=part("pack","tool",-30,0,{w:84,d:60,h:60,fs:15,text:["찬물","세제","뜨거운","표백제"][S.m4],m:["acc","green","bad","sun"][S.m4]}), bars=[0,1,2].map(i=>part("bar","s"+i,100+i*60,0,{w:40,d:40,h:30+i*22,m:sc>i?"sun":"off"}));
         return {B:[p,st,tool,...bars],W:[{...link(tool,p),flow:go2(1.4,"acc")}],L:[under(p,SK4[S.k4]),under(tool,ME4[S.m4]),above(bars[1],`알맞은 정도 ${sc}/3`,{tone:sc===3?"ok":sc?"sun":"bad"})],V:[[-290,0,0],[250,0,0]]}; }},
      {n:"닦는 방향",k:"직접 해보기",h:"가장자리에서 가운데로 닦아요",
       b:`<p>얼룩을 가운데부터 닦으면 바깥으로 밀려 넓어져요. <b>바깥에서 가운데로</b> 닦으면 번지지 않아요.</p>`,
       c:S=>{ const r=RAD(S.dir?0:S.wipes); return ctl(picks("닦는 방향","dir",["가운데에서 바깥으로","바깥에서 가운데로"],S.dir)+range("닦는 횟수","wipes",S.wipes,0,6,1,S.wipes+"번","0번","6번"))+`<p>얼룩의 반지름 <b>${r}cm</b>, 넓이 약 ${Math.round(Math.PI*r*r)}cm²예요. ${S.dir||!S.wipes?"처음 넓이 그대로예요.":`처음의 ${Math.round(r*r/4*100)}%로 넓어졌어요.`}</p>`; },
       scene:S=>{ const r=RAD(S.dir?0:S.wipes)*14, p=part("pad","cl",0,0,{w:300,d:240,h:8,m:"white"}), st=drop("st",0,0,{w:2*r,d:2*r,h:10,z:8,flat:1,m:"bad"}), e=r+8, o=120, W=[];
         for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) W.push(S.dir?{p:[[dx*o,dy*o,12],[dx*e,dy*e,12]],tone:"acc thick",arrow:1,over:1}:{p:[[dx*(r*.3),dy*(r*.3),12],[dx*(r+34),dy*(r+34),12]],tone:"bad thick",arrow:1,over:1});
         return {B:[p,st],W,L:[tg(st,`반지름 ${RAD(S.dir?0:S.wipes)}cm`,{tone:S.dir?"ok":"bad"}),under(p,"옷감 위에서 본 모습")],V:[[-160,-130,0],[160,130,0]]}; }},
      {n:"두드리기",k:"직접 해보기",h:"문지르면 얼룩이 깊어져요",legend:"한 번에 옮겨 가는 비율은 설명을 위해 정한 값이에요.",
       b:`<p>문지르면 얼룩이 섬유 속으로 밀려 들어가요. 마른 수건을 받치고 <b>두드리면</b> 얼룩이 수건으로 옮겨 가요.</p>`,
       c:S=>{ const w=wipe(S); return ctl(picks("방법","tap",["문지르기","두드리기"],S.tap)+range("횟수","times",S.times,0,8,1,S.times+"번","0번","8번"))+`<p>겉에 ${w.su}%, 섬유 속에 ${w.de}%, 수건에 ${w.to}%예요. ${S.tap?"깊이 박히지 않고 수건으로 옮겨 가요.":"조금씩 빠지지만 섬유 속에 박히는 양이 늘어요."}</p>`; },
       scene:S=>{ const w=wipe(S), r=6+w.su*.34, p=part("pad","cl",-230,0,{w:150,d:130,h:8,m:"white"}), st=drop("st",-230,0,{w:2*r,d:2*r,h:10,z:8,flat:1,m:"bad"}), v=[["겉",w.su,"bad"],["속",w.de,"violet"],["수건",w.to,"green"]], B=v.map(([t,n,m],i)=>part("bar","b"+i,-60+i*130,0,{w:50,d:50,h:Math.max(4,n*1.6),m,grow:1}));
         return {B:[p,st,...B],L:[under(p,"옷감"),...B.map((b,i)=>above(b,`${v[i][0]} ${v[i][1]}%`,{tone:i===2?"ok":"mute"}))],V:[[-290,0,0],[230,0,170]]}; }},
      {n:"마른 뒤",k:"직접 해보기",h:"마르면 테두리가 남아요",
       b:`<p>젖은 얼룩이 마르면 물만 날아가고 녹아 있던 것은 남아요. 가장자리로 모여 <b>테두리</b>를 만들기도 해요.</p>`,
       c:S=>ctl(range("마르는 정도","dry",S.dry,0,100,10,S.dry+"%","젖음","마름"))+`<p>${S.dry<30?"물기가 있어서 얼룩이 고르게 퍼져 있어요.":S.dry<80?"물이 가장자리부터 마르며 녹은 것이 테두리로 모여요.":"가운데는 옅어지고 테두리가 진하게 남았어요."}</p>`,
       r:`젖었을 때 두드려 물기를 빼요. 얼룩이 남았는지 보고 나서 말리거나 다려요.`,
       scene:S=>{ const p=part("pad","cl",-60,0,{w:260,d:200,h:8,m:"white"}), st=drop("st",-60,0,{w:130,d:130,h:10,z:8,flat:1,m:"card",dry:S.dry/100}), ck=part("clock","ck",190,0,{t:Math.max(.02,S.dry/100)});
         return {B:[p,st,ck],L:[under(p,"옷감"),tg(st,S.dry<30?"젖었어요":S.dry<80?"마르는 중":"테두리가 남았어요",{tone:S.dry>=80?"bad":"mute"}),under(ck,"시간")],V:[[-210,0,0],[240,0,100]]}; }}
    ]};
})();
const EMULS=(()=>{
  const drop=(id,cx,cy,o={})=>part("lifechem1Drop",id,cx,cy,o), cup=(id,cx,cy,o={})=>part("lifechem1Cup",id,cx,cy,o), lb=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-30,text,tone:"mute",...o});
  const MIX=[["식용유","위에 뜬 기름층","층이 갈려요","식용유는 물보다 가벼워서(약 0.92g/mL) 위에 떠요. 극성이 달라서 서로 섞이지 않아요."],
    ["소금","녹아서 안 보여요","녹아요","소금은 이온으로 갈라져 물에 녹어요. 투명해서 층이 보이지 않아요."],
    ["에탄올","고르게 섞였어요","섞여요","에탄올은 물과 비슷한 극성이라 어떤 비율로도 물과 섞여요."]];
  // 기름 1mL를 한 번 흔들 때마다 방울 지름이 35%씩 줄어든다고 가정해요(예시). 처음에는 지름 12.4mm인 덩어리 하나예요.
  const V=1000, D0=12.4, dm=s=>D0*Math.pow(.65,s), cnt=s=>V/(Math.PI/6*Math.pow(dm(s),3)), area=s=>6*V/dm(s)/100;
  const fmt=n=>n<10000?num(n):big(n);
  const DS=[.1,.3,1,3,10,30,100];
  // 스토크스 식: 올라가는 속도 v=2/9·(밀도 차)·g·r²/점성. 밀도 차 80kg/m³, 점성 0.001Pa·s, 컵 높이 5cm
  const rise=d=>{ const r=d*1e-6/2, v=2/9*80*9.8*r*r/1e-3; return .05/v; };
  const span=s=>s<90?Math.max(1,Math.round(s))+"초":s<5400?Math.round(s/60)+"분":s<172800?Math.round(s/3600)+"시간":s<86400*365?Math.round(s/86400)+"일":"1년 넘게";
  const CAU=["가만히 두기","얼렸다 녹이기","유화제가 모자랄 때"], K=[.05,.5,.3], TXT=["방울이 위로 떠올라 진한 층이 생겨요. 아직 합쳐진 건 아니라서 흔들면 돌아와요.","얼음 결정이 방울을 감싼 막을 찔러서 방울이 합쳐져요. 기름이 따로 떠올라요.","방울 겉에 빈 곳이 많아서 서로 닿자마자 합쳐져요. 기름이 따로 떠올라요."];
  const TYPE=o=>o<=20?"로션":o<=30?"로션과 크림 사이":o<=50?"크림":"아주 되직한 크림";
  return {id:"emulsion",title:"기름과 물이 섞이려면",sub:"안 섞이는 두 액체가 어떻게 한 컵에 머무는지 방울을 따라가 봐요.",legend:EX,key:"유화 에멀션 유화제 마요네즈 우유 로션 크림 방울 크기",
    init:()=>({step:0,mix:0,shake:3,em:7,dsz:2,cause:0,wait:4,oilp:30}),enter:S=>{},
    goals:[["안 섞이는 까닭",0],["흔들면 생기는 방울",1],["방울을 감싸는 유화제",2],["마요네즈와 우유",3],["방울 크기와 오래 가는 시간",4],["다시 갈라질 때",5],["로션과 크림의 물과 기름",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["넣은 것",MIX[S.mix][0]],["물과의 관계",MIX[S.mix][2],1]];
      if(s===1) return [["방울 지름",dm(S.shake).toFixed(1)+"mm"],["방울 수","약 "+fmt(cnt(S.shake))+"개",1]];
      if(s===2) return [["유화제 분자",S.em+" / 12개"],["겉을 덮은 정도",pct(S.em/12),1]];
      if(s===3) return [["물이 바깥","마요네즈 · 우유"],["기름이 바깥","버터",1]];
      if(s===4) return [["방울 지름",DS[S.dsz]+"µm"],["5cm 올라오는 시간","약 "+span(rise(DS[S.dsz])),1]];
      if(s===5){ const p=1-Math.exp(-K[S.cause]*S.wait); return [["기다린 시간",S.wait+"시간"],["갈라진 정도",pct(p),1]]; }
      return [["기름",S.oilp+"%"],["물",100-S.oilp+"%"],["종류",TYPE(S.oilp),1]]; },
    steps:[
      {n:"안 섞여요",k:"직접 해보기",h:"왜 기름은 물 위에 뜰까요?",
       b:`<p>샐러드 드레싱을 두면 기름이 위로 떠올라 층이 져요. 물에 넣는 것에 따라 어떻게 달라지는지 봐요.</p>`,
       c:S=>ctl(picks("물에 넣는 것","mix",MIX.map(m=>m[0]),S.mix))+`<p>${MIX[S.mix][3]}</p>`,
       scene:S=>{ const k=S.mix, a=drop("add",-190,0,{w:56,d:56,h:56,m:["sun","white","teal"][k],text:["기름","소금","에탄올"][k],fs:k===2?14:16}), c=cup("cup",50,0,{w:110,d:110,h:130,ly:k===0?[[.55,"water"],[.25,"oil"]]:k===1?[[.8,"water"]]:[[.8,"mint"]],dots:k===1?16:0,dr:2,dm:"water",sd:3});
         return {B:[a,c],W:[{...link(a,c),arrow:1,flow:go2(1.4,"sun")}],L:[under(a,MIX[k][0]),above(c,MIX[k][1],{tone:k===0?"sun":"ok"}),under(c,"물 한 컵")],V:[[-250,0,0],[150,0,0]]}; }},
      {n:"흔들기",k:"직접 해보기",h:"흔들수록 방울이 작아져요",legend:"기름 1mL, 한 번에 지름 35% 감소라고 가정하고 계산했어요.",
       b:`<p>병을 흔들면 기름 덩어리가 잘게 쪼개져 <b>방울</b>이 돼요. 방울이 작아질수록 기름과 물이 닿는 겉넓이가 크게 늘어요.</p>`,
       c:S=>ctl(range("흔든 횟수","shake",S.shake,0,8,1,S.shake+"번","0번","8번"))+`<p>지름 ${dm(S.shake).toFixed(1)}mm, 방울 약 <b>${fmt(cnt(S.shake))}개</b>, 겉넓이는 처음의 <b>${(area(S.shake)/area(0)).toFixed(0)}배</b>예요.</p>`,
       r:`겉넓이가 넓을수록 기름과 물이 서로 밀어내는 힘도 커져서, 흔들기를 멈추면 방울이 다시 합쳐져요.`,
       scene:S=>{ const s=S.shake, lay=Math.max(0,.22*(1-s/6)), c=cup("cup",-110,0,{w:110,d:110,h:130,ly:[[.62,s>=4?"cream":"water"],[lay,"oil"]],dots:Math.min(70,s*9),dr:Math.max(1.6,8*Math.pow(.8,s)),dm:"oil",dz:[.05,.58],sd:5}), b=part("bar","ar",140,0,{w:60,d:60,h:Math.max(6,area(s)/area(0)*5),m:"sun",grow:1});
         return {B:[c,b],L:[under(c,"기름 + 물"),above(b,`겉넓이 ${(area(s)/area(0)).toFixed(0)}배`,{tone:"sun"})],V:[[250,0,0]]}; }},
      {n:"감싸기",k:"직접 해보기",h:"유화제가 방울을 감싸요",legend:"유화제 12개로 방울 겉이 가득 찬다고 본 가상 모형이에요.",
       b:`<p>방울이 합쳐지지 않게 겉을 감싸는 분자가 <b>유화제</b>예요. 꼬리는 기름 쪽으로, 머리는 물 쪽으로 서요.</p>`,
       c:S=>ctl(range("유화제 분자","em",S.em,0,12,1,S.em+"개","0개","12개"))+`<p>${S.em>=10?"겉이 거의 덮여서 방울끼리 만나도 튕겨 나가요.":S.em>=6?"빈 곳이 있어 가끔 합쳐져요.":"빈 곳이 많아서 방울이 만나면 합쳐져요."}</p>`,
       r:`달걀노른자의 레시틴이 대표적인 유화제예요. 요리 속 유화는 cook 앱에서 이어서 배워요.`,
       scene:S=>{ const o={w:150,d:150,h:70,cr:34,cap:12,n:S.em,m:"sun"}, a=drop("d1",-120,0,o), b=drop("d2",120,0,o);
         return {B:[a,b],W:[{p:[[-60,0,40],[60,0,40]],tone:S.em>=10?"ok":"bad",arrow:1,over:1}],L:[above(a,"기름 방울",{tone:"sun",dy:-40}),lb("st",0,0,60,S.em>=10?"안정해요":S.em>=6?"불안해요":"합쳐져요",{tone:S.em>=10?"ok":S.em>=6?"sun":"bad",dy:-30}),under(b,"물속")],V:[[-250,0,0],[250,0,0]]}; }},
      {n:"마요네즈",k:"개념",h:"마요네즈, 우유, 버터의 속",
       b:`<table class="calc"><tr><th></th><th>마요네즈</th><th>우유</th><th>버터</th></tr><tr><td><b>바깥</b></td><td>물</td><td>물</td><td>기름</td></tr><tr><td><b>방울</b></td><td>기름</td><td>지방</td><td>물</td></tr></table><p>모두 한쪽이 다른 쪽에 방울로 흩어진 <b>에멀션</b>이에요.</p>`,
       r:`요리 속 유화는 cook 앱에서 이어서 배워요.`,
       scene:()=>{ const a=cup("mayo",-190,0,{w:100,d:100,h:120,ly:[[.7,"cream"]],dots:34,dr:5,dm:"oil",dz:[.05,.62],sd:2}), b=cup("milk",0,0,{w:100,d:100,h:120,ly:[[.7,"cream"]],dots:30,dr:2.4,dm:"oil",dz:[.05,.62],sd:4}), c=cup("butter",190,0,{w:100,d:100,h:120,ly:[[.7,"oil"]],dots:18,dr:3.4,dm:"water",dz:[.05,.62],sd:6});
         return {B:[a,b,c],L:[under(a,"마요네즈"),under(b,"우유"),under(c,"버터"),above(a,"기름 방울",{tone:"sun"}),above(b,"지방 방울",{tone:"sun"}),above(c,"물방울",{tone:"sun"})],V:[[-250,0,0],[250,0,0]]}; }},
      {n:"방울 크기",k:"직접 해보기",h:"작을수록 오래 머물러요",legend:"스토크스 식으로 계산했어요. 방울끼리의 영향은 빼고 어림했어요.",
       b:`<p>기름 방울은 물보다 가벼워서 천천히 떠올라요. 올라가는 빠르기는 지름의 제곱에 비례해서 <b>작을수록</b> 훨씬 오래 머물러요.</p>`,
       c:S=>{ const d=DS[S.dsz]; return ctl(range("방울 지름","dsz",S.dsz,0,6,1,d+"µm","0.1µm","100µm"))+`<p>지름 ${d}µm 방울이 컵 5cm를 올라오는 데 약 <b>${span(rise(d))}</b>이 걸려요. 지름이 10배면 100배 빨라요.</p>`; },
       r:`우유는 지방 방울을 1µm 안팎으로 곱게 부숴서(균질화) 쉽게 갈라지지 않게 해요.`,
       scene:S=>{ const i=S.dsz, t=rise(DS[i]), c=cup("cup",-150,0,{w:110,d:110,h:130,ly:[[.7,"water"]],dots:i<2?40:i<4?26:14,dr:1.6+i,dm:"oil",dz:[.05,.64],sd:7}), b=part("bar","tm",100,0,{w:60,d:60,h:20+(Math.log10(Math.max(t,100))-2)*25,m:i<3?"green":"bad",grow:1});
         return {B:[c,b],L:[under(c,`지름 ${DS[i]}µm`),above(b,`약 ${span(t)}`,{tone:"sun"})],V:[[230,0,0]]}; }},
      {n:"다시 갈라짐",k:"직접 해보기",h:"에멀션이 깨질 때",
       b:`<p>에멀션은 영원하지 않아요. 방울이 떠오르거나 합쳐지면 층이 다시 갈라져요. 원인을 골라 시간을 보내 봐요.</p>`,
       c:S=>{ const p=1-Math.exp(-K[S.cause]*S.wait); return ctl(picks("원인","cause",CAU,S.cause)+range("기다린 시간","wait",S.wait,0,10,1,S.wait+"시간","0","10시간"))+`<p>${TXT[S.cause]} 지금은 <b>${pct(p)}</b>쯤 갈라졌어요.</p>`; },
       scene:S=>{ const p=1-Math.exp(-K[S.cause]*S.wait), top=S.cause?"oil":"cream", c=cup("cup",0,0,{w:120,d:120,h:140,ly:[[.5,S.cause?"water":"cream"],[p*.3,top]],dots:Math.round(40*(1-p)),dr:3,dm:"oil",dz:[.05,.46],sd:9});
         return {B:[c],L:[under(c,CAU[S.cause]),above(c,p<.1?"고르게 섞였어요":p<.6?"갈라지는 중":"층이 갈라졌어요",{tone:p<.1?"ok":p<.6?"sun":"bad"})],V:[[-200,0,0],[200,0,0]]}; }},
      {n:"로션 크림",k:"직접 해보기",h:"물이 많을까요, 기름이 많을까요?",legend:"기름 비율에 따른 구분은 대략의 기준이에요.",
       b:`<p>로션과 크림은 둘 다 기름과 물이 섞인 에멀션이에요. 기름의 비율이 늘수록 방울이 빽빽해져서 <b>되직해져요</b>.</p>`,
       c:S=>ctl(range("기름 비율","oilp",S.oilp,10,70,10,S.oilp+"%","10%","70%"))+`<p>물 ${100-S.oilp}%, 기름 ${S.oilp}%는 <b>${TYPE(S.oilp)}</b>쪽이에요. ${S.oilp<=30?"물이 훨씬 많아서 가볍게 발라져요.":S.oilp<=50?"기름 방울이 빽빽해서 되직해요.":"방울이 꽉 차서 매우 되직해요. 더 늘면 안팎이 뒤집힐 수도 있어요."}</p>`,
       r:`물에 한 방울 떨어뜨려 퍼지면 물이 바깥쪽이에요. 로션은 대체로 이런 쪽이에요.`,
       scene:S=>{ const o=S.oilp, c=cup("cup",-110,0,{w:110,d:110,h:130,ly:[[.8,"cream"]],dots:Math.round(o*.95),dr:4,dm:"oil",dz:[.04,.74],sd:11}), w=part("bar","bw",70,0,{w:50,d:50,h:Math.max(4,(100-o)*1.5),m:"acc",grow:1}), b=part("bar","bo",230,0,{w:50,d:50,h:Math.max(4,o*1.5),m:"sun",grow:1});
         return {B:[c,w,b],L:[under(c,TYPE(o)),above(w,`물 ${100-o}%`),under(b,`기름 ${o}%`,{tone:"sun"})],V:[[290,0,0]]}; }}
    ]};
})();

const SKIN=(()=>{
  const mol=(id,cx,cy,o={})=>part("lifechem1Mol",id,cx,cy,o), drop=(id,cx,cy,o={})=>part("lifechem1Drop",id,cx,cy,o), cup=(id,cx,cy,o={})=>part("lifechem1Cup",id,cx,cy,o), lb=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-30,text,tone:"mute",...o});
  // pH 값은 대략의 값이에요.
  const IT=[["식초",2.5],["약산성 세안제",5.5],["물",7],["샴푸",6],["비누 거품",9.5]], SKINPH=5;
  const phTone=i=>i<4?"bad":i<7?"sun":i===7?"green":i<11?"acc":"violet";
  const MO=[["안 바름","피부 속 물이 그대로 날아가요.",6],["물 붙잡는 것","글리세린 같은 성분이 물을 붙잡아 줘요.",4],["틈 메우는 것","기름 성분이 피부 결 사이를 채워 부드럽게 해요.",3],["막는 것","바셀린 같은 기름막이 물이 날아가는 걸 막아요.",1]];
  const cuti=pH=>Math.round(5+Math.pow(Math.max(0,pH-4),2)*.75);
  const SITE=[3,6], FR=[[30,12],[60,24]];
  const FM=[["물만",.5],["샴푸 푼 물",12]], bub=S=>Math.round(12*Math.exp(-S.ft/FM[S.fm][1]));
  const PR=[["수분 로션",[["정제수","물이에요. 가장 많이 들어요."],["글리세린","물을 붙잡는 보습제예요."],["세테아릴알코올","로션을 되직하게 만드는 기름 성분이에요."],["폴리소르베이트","기름과 물을 섞는 유화제예요."],["페녹시에탄올","제품이 상하지 않게 하는 보존제예요."],["향료","향을 내요. 민감하면 있는지 확인해요."]]],
    ["샴푸",[["정제수","물이에요. 가장 많이 들어요."],["소듐라우레스설페이트","거품과 세정을 맡은 계면활성제예요."],["코카미도프로필베타인","순하게 거들어 주는 계면활성제예요."],["글리세린","머리와 두피를 촉촉하게 해요."],["시트릭애씨드","pH를 맞춰 줘요."],["향료","향을 내요. 민감하면 있는지 확인해요."]]],
    ["고체 비누",[["소듐팔메이트","팜유로 만든 비누 성분이에요."],["소듐코코에이트","코코넛유로 만든 비누 성분이에요."],["정제수","물이에요."],["글리세린","보습을 도와요."],["향료","향을 내요. 민감하면 있는지 확인해요."],["색소","비누에 색을 내요."]]]];
  const AMT=[60,32,18,10,6,3];
  return {id:"skin",title:"피부와 머리카락의 화학",sub:"피부와 머리카락의 겉을 지키는 pH, 보습, 계면활성제를 알아봐요.",legend:EX,key:"피부 pH 약산성 보습제 머리카락 큐티클 린스 거품 성분표",
    init:()=>({step:0,ci:1,mo:0,hp:6,dmg:0,cond:0,fm:1,ft:0,pr:0,ing:1}),enter:S=>{},
    goals:[["피부 표면의 약산성",0],["세정제 pH 견주기",1],["보습제가 하는 일",2],["머리카락 겉 비늘",3],["린스가 붙는 곳",4],["거품이 생기는 까닭",5],["성분표 읽기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["피부 표면","pH 약 5"],["물","pH 약 7"]];
      if(s===1) return [["고른 것",IT[S.ci][0]],["pH","약 "+IT[S.ci][1],1]];
      if(s===2) return [["바른 것",MO[S.mo][0]],["날아가는 물",MO[S.mo][2]+" / 8",1]];
      if(s===3) return [["물의 pH",S.hp],["비늘이 들린 각도","약 "+cuti(S.hp)+"°",1]];
      if(s===4) return [["붙은 린스 분자",(S.cond?SITE[S.dmg]:0)+"개"],["빗질 저항",FR[S.dmg][S.cond]+"",1]];
      if(s===5) return [["남은 거품",bub(S)+" / 12개",1],["시간",S.ft+"초"]];
      return [["제품",PR[S.pr][0]],["성분",PR[S.pr][1][S.ing-1][0],1]]; },
    steps:[
      {n:"산성막",k:"개념",h:"피부 겉은 약한 산성이에요",
       b:`<p>건강한 피부 겉은 pH 4~6쯤의 <b>약산성</b>이에요. 땀과 피지에서 나온 산이 얇은 막을 만들어 피부를 지켜요.</p><p>pH가 1 낮을 때마다 수소 이온은 10배 많아요.</p>`,
       r:`사람마다, 부위마다 달라요. 5 안팎이라고만 알아 두면 돼요.`,
       scene:()=>{ const B=chart(seq(15,i=>i===5?64:24),{sp:44,w:34,d:50,unit:1,id:"ph",tone:i=>i===5?"sun":phTone(i)}); return {B,L:[above(B[5],"피부 표면 약 5",{tone:"sun"}),under(B[0],"산성"),under(B[14],"염기성"),above(B[7],"물 7",{tone:"mute"})],V:[[0,0,120]]}; }},
      {n:"pH 견주기",k:"직접 해보기",h:"피부와 얼마나 비슷할까요?",legend:"pH는 대략의 값이에요. 제품마다 달라요.",
       b:`<p>씻는 데 쓰는 것의 pH를 피부와 견줘 봐요. pH 차이가 클수록 피부 겉의 균형이 많이 흔들려요.</p>`,
       c:S=>{ const [nm,ph]=IT[S.ci], dd=Math.abs(ph-SKINPH), r=Math.pow(10,dd); return ctl(picks("고른 것","ci",IT.map(t=>t[0]),S.ci))+`<p>pH ${ph}: 피부보다 수소 이온이 약 ${num(r)}배 ${ph<SKINPH?"많아요":"적어요"}. ${dd<=1.5?"피부와 가까워요.":dd<=3?"조금 멀어요.":"많이 멀어요. 오래 닿으면 피부가 당길 수 있어요."}</p>`; },
       scene:S=>{ const [nm,ph]=IT[S.ci], B=chart(seq(15,i=>i===5?64:24),{sp:44,w:34,d:50,unit:1,id:"ph",tone:i=>i===5?"sun":phTone(i)}), m=drop("mk",-308+ph*44,0,{w:40,d:40,h:40,m:"navy",text:String(ph),fs:15,z:70});
         return {B:[...B,m],L:[above(m,nm,{tone:"sun",dy:-30}),under(B[5],"피부 약 5",{tone:"mute"}),under(B[0],"산성"),under(B[14],"염기성")],V:[[0,0,150]]}; }},
      {n:"보습제",k:"직접 해보기",h:"물이 날아가지 않게 지켜요",legend:"날아가는 물방울 수는 설명을 위해 정한 예시예요.",
       b:`<p>피부 속 물은 조금씩 공기 중으로 날아가요. 보습제는 물을 <b>붙잡거나</b>, 틈을 <b>메우거나</b>, 막을 <b>덮어서</b> 막아 줘요.</p>`,
       c:S=>ctl(picks("바른 것","mo",MO.map(m=>m[0]),S.mo))+`<p>${MO[S.mo][1]} 8개 중 <b>${MO[S.mo][2]}개</b>가 날아가요.</p>`,
       scene:S=>{ const lost=MO[S.mo][2], B=[part("pad","skin",0,0,{w:340,d:140,h:30,m:"card"})], L=[];
         for(let i=0;i<8;i++){ const gone=i>=8-lost; B.push(drop("w"+i,-140+i*40,i%2?22:-22,{w:26,d:26,h:26,m:"acc",z:gone?92+(i%3)*12:30,delay:i*20})); }
         if(S.mo===1) for(let i=0;i<4;i++) B.push(drop("g"+i,-120+i*80,0,{w:16,d:16,h:16,m:"sun",z:32}));
         if(S.mo===2) for(let i=0;i<3;i++) B.push(drop("f"+i,-80+i*80,0,{w:42,d:42,h:6,m:"sun",flat:1,z:30}));
         if(S.mo===3) B.push(part("pad","film",0,0,{w:340,d:140,h:6,z:64,m:"sun"}));
         L.push(under(B[0],"피부"),lb("lo",0,0,130,`날아가는 물 ${lost}개`,{tone:lost>4?"bad":lost>2?"sun":"ok",dy:-44}));
         return {B,L,V:[[-200,-90,0],[200,90,140]]}; }},
      {n:"머리 비늘",k:"직접 해보기",h:"머리카락 겉은 지붕 기와 같아요",legend:"각도는 설명을 위해 만든 모형이에요.",
       b:`<p>머리카락 겉에는 기와처럼 겹친 <b>비늘</b>(큐티클)이 있어요. 물이 염기성에 가까울수록 비늘이 들려서 서로 걸려요.</p>`,
       c:S=>ctl(range("물의 pH","hp",S.hp,4,11,1,"pH "+S.hp,"산성","염기성"))+`<p>${S.hp<=5?"비늘이 납작하게 누워서 매끄러워요.":S.hp<=8?"비늘이 조금 들려요.":"비늘이 많이 들려 서로 걸리고 거칠어져요."}</p>`,
       r:`약산성 제품이 머리결에 좋다고 하는 것도 이 때문이에요.`,
       scene:S=>{ const a=cuti(S.hp)*Math.PI/180, B=[{id:"shaft",x:-215,y:-35,z:0,w:430,d:70,h:50,tone:"acc"}];
         for(let i=0;i<6;i++){ const x=-190+i*66; B.push(rod("sc"+i,[x,50],[x+80*Math.cos(a),50+80*Math.sin(a)],{width:9,y:-35,t:70,tone:"sun"})); }
         return {B,L:[lb("hr",0,0,60,"머리카락 한 가닥 옆모습",{dy:-60}),lb("an",0,0,0,`비늘 ${cuti(S.hp)}°`,{tone:S.hp>8?"bad":"ok",dy:50})],V:[[-230,0,0],[250,0,130]]}; }},
      {n:"린스",k:"직접 해보기",h:"린스는 어디에 붙을까요?",legend:"자리 수와 빗질 저항은 설명을 위해 만든 예시예요.",
       b:`<p>젖은 머리카락 겉은 (−)로 대전돼 있어요. 린스의 <b>양이온</b> 머리가 (+)라서 붙고, 꼬리는 바깥으로 서서 미끄럽게 해요.</p>`,
       c:S=>ctl(picks("머리카락","dmg",["건강한 머리","손상된 머리"],S.dmg)+picks("린스","cond",["안 씀","씀"],S.cond))+`<p>${S.cond?`(−) 자리 ${SITE[S.dmg]}곳에 린스가 붙었어요. ${S.dmg?"손상된 머리는 (−) 자리가 많아서 더 많이 붙어요.":"빗질이 한결 부드러워요."}`:"린스가 없으면 비늘이 서로 걸려 빗질 저항이 커요."}</p>`,
       scene:S=>{ const n=SITE[S.dmg], B=[part("pad","hs",0,0,{w:400,d:130,h:20,m:"navy"})], xs=seq(n,i=>-160+i*(320/(n-1)));
         xs.forEach((x,i)=>{ const y=i%2?24:-24; if(S.cond) B.push(mol("c"+i,x,y,{w:26,d:26,h:62,z:20,ang:-90,m:"bad",tm:"sun",ch:"+",hr:8,delay:i*40})); else B.push(drop("s"+i,x,y,{w:22,d:22,h:22,m:"violet",text:"−",fs:15,z:20})); });
         return {B,L:[under(B[0],"머리카락 겉"),lb("fr",0,0,110,S.cond?"미끄러워요":"거칠어요",{tone:S.cond?"ok":"bad",dy:-30})],V:[[-230,-70,0],[230,70,120]]}; }},
      {n:"거품",k:"직접 해보기",h:"거품은 얇은 물막이에요",legend:"남은 거품 수는 설명을 위해 만든 예시예요.",
       b:`<p>거품은 공기를 얇은 물막이 감싼 것이에요. 계면활성제가 물막 양쪽에 서서 막이 쉽게 터지지 않게 붙잡아요.</p>`,
       c:S=>ctl(picks("물","fm",["물만","샴푸 푼 물"],S.fm)+range("지난 시간","ft",S.ft,0,10,1,S.ft+"초","0초","10초"))+`<p>${S.fm?`${S.ft}초가 지나도 거품 ${bub(S)}개가 남아 있어요.`:S.ft?`물만으로는 막이 곧 터져서 거품이 ${bub(S)}개뿐이에요.`:"처음에는 거품이 12개예요."}</p>`,
       r:`거품이 많다고 더 깨끗한 건 아니에요. 거품을 더 내는 성분을 넣은 제품도 있어요.`,
       scene:S=>{ const c=cup("cup",-200,0,{w:100,d:100,h:110,ly:[[.55,S.fm?"mint":"water"]],foam:bub(S),sd:4}), B=[c,part("pad","film",70,0,{w:240,d:40,h:24,z:40,m:"acc"})];
         if(S.fm) for(let i=0;i<4;i++){ const x=-10+i*60; B.push(mol("t"+i,x+10,0,{w:26,d:26,h:62,z:61,ang:-90,m:"bad",tm:"sun",hr:8}),mol("b"+i,x+40,0,{w:26,d:26,h:62,z:-20,ang:90,m:"bad",tm:"sun",hr:8})); }
         return {B,L:[under(c,"거품 "+bub(S)+"개"),lb("fl",70,0,140,S.fm?"머리는 물 쪽, 꼬리는 공기 쪽":"붙잡는 분자가 없어요",{tone:S.fm?"ok":"bad",dy:-40}),under(B[1],"물막 단면")],V:[[-250,0,0],[220,0,150]]}; }},
      {n:"성분표",k:"직접 해보기",h:"앞쪽 성분이 가장 많이 들어요",legend:"막대는 설명을 위한 예시예요. 실제 함량은 제품마다 달라요.",
       b:`<p>화장품 성분표는 <b>많이 든 것부터</b> 적어요. 앞의 몇 개가 제품의 성격을 정해요. (1% 이하는 순서가 달라질 수 있어요.)</p>`,
       c:S=>{ const [nm,list]=PR[S.pr]; return ctl(picks("제품","pr",PR.map(p=>p[0]),S.pr)+range("성분 번호","ing",S.ing,1,6,1,S.ing+"번째","1번","6번"))+`<p><b>${list[S.ing-1][0]}</b>: ${list[S.ing-1][1]}</p>`; },
       r:`처음 쓰는 제품은 팔 안쪽에 조금 발라 하루쯤 지켜봐요. 붉어지거나 가려우면 쓰지 말아요.`,
       scene:S=>{ const list=PR[S.pr][1], B=chart(AMT.map(v=>v*2.6),{sp:80,w:44,d:56,unit:1,id:"ig",tone:i=>i===S.ing-1?"sun":"acc"});
         return {B,L:[above(B[S.ing-1],list[S.ing-1][0],{tone:"sun"}),...B.map((b,i)=>under(b,String(i+1)))],V:[[0,0,170]]}; }}
    ]};
})();
