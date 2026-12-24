"use strict";
/* ═════════ 1장 나누고 모으기 ═════════
   기존 column(끓는점으로 나누기)에 단계를 더하고, 새 레슨 다섯 개를 써요.
   새 부품: chemplant1Tank(통), chemplant1Tower(탑), chemplant1Memb(막 모듈) */

{ // ───── 새 부품 셋 (색 표는 이 블록 안에만 둬서 전역 이름을 늘리지 않아요)
// 액체 색은 반투명이라 안의 알갱이가 비쳐요
const chemplant1Liq={water:["rgba(150,195,245,.62)","rgba(120,170,235,.66)","rgba(90,140,215,.7)"],brine:["rgba(140,220,210,.64)","rgba(100,195,185,.68)","rgba(70,160,150,.72)"],sugar:["rgba(250,215,130,.7)","rgba(240,190,95,.74)","rgba(215,160,60,.78)"],thick:["rgba(235,175,80,.82)","rgba(215,145,50,.86)","rgba(185,115,35,.9)"],mix:["rgba(190,170,240,.62)","rgba(160,135,225,.66)","rgba(130,105,200,.7)"]};
const chemplant1Sol={water:"#a9cdf5",brine:"#8fd6cc",sugar:"#f3d38b",mix:"#c9bbf0",thick:"#e8b95d",clean:"#e4f1ff"};
const chemplant1Dot=[["#7a5230",11],["#56a66d",8],["#8e72c9",7],["#ef9f2e",4.5],["#3f78d8",3.5]];

// 통: lv 액체 높이(0~1), lm 액체 색, cap 뚜껑과 증기관, vp 김 개수, hot 아래 가열(1 따뜻, 2 뜨거움), gr 바닥 알갱이 수
ART.chemplant1Tank=(w,d,h,o)=>{
  const x=w/2, y=d/2, r=Math.min(w,d)/2-3, z0=7, body=h-(o.cap?24:10)-z0, lv=Math.max(0,Math.min(1,o.lv??.5)), q=v=>v.toFixed(1), sh=mat(o,"steel");
  let s=cyl(x,y,0,r*.84,z0,o.hot?(o.hot>1?MAT.bad:MAT.sun):MAT.navy);
  const gs=[]; for(let i=0;i<(o.gr||0);i++){ const a=i*2.4+.7, k=Math.sqrt(((i*53)%17)/17+.06); gs.push([x+Math.cos(a)*r*.66*k,y+Math.sin(a)*r*.66*k,i]); }
  gs.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([px,py,i])=>{ s+=cube(px-3.5,py-3.5,z0+(i%3)*4.5,7,7,7,MAT.white); });
  if(lv>0) s+=cyl(x,y,z0,r,Math.max(2,body*lv),chemplant1Liq[o.lm||"water"]);
  const [a,b]=P(x,y,z0), rx=r*RX, ry=r*RY;
  s+=`<path d="M${q(a-rx)} ${q(b-body)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-body)}" style="fill:rgba(190,215,240,.2)"/><path class="i" d="M${q(a-rx*.74)} ${q(b-body*.84)}V${q(b-body*.18)}" style="stroke:rgba(255,255,255,.75);stroke-width:4;fill:none"/>`;
  if(o.cap){
    s+=cyl(x,y,z0+body,r*1.03,6,sh)+cyl(x,y,z0+body+6,r*.2,10,sh);
    for(let k=0;k<(o.vp||0);k++){ const c=P(x+k*3,y-k*3,z0+body+22+k*13); s+=`<ellipse class="n" cx="${q(c[0])}" cy="${q(c[1])}" rx="${11+k*2}" ry="${6+k}" style="fill:rgba(255,255,255,${(.9-k*.2).toFixed(2)})"/>`; }
  } else s+=`<ellipse cx="${q(a)}" cy="${q(b-body)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.14);stroke:#93a3b6;stroke-width:3"/>`;
  return s+cube(x+r-2,y-4,z0+3,11,8,7,sh);
};
SIZE.chemplant1Tank=[84,84,116];

// 탑: pk 채움 층 수, tr 0 채움재 1 접시 2 빈 탑, g0 아래 기체의 짙기, g1 위 기체의 짙기(0~1), wet 흘러내리는 액체(0~1), sp 아래 고인 액체(0~1), lm 액체 색
ART.chemplant1Tower=(w,d,h,o)=>{
  const x=w/2, y=d/2, r=Math.min(w,d)/2-3, z0=10, top=h-24, body=top-z0, q=v=>v.toFixed(1), tr=o.tr||0, n=tr===2?0:(o.pk??4), g0=o.g0??0, g1=o.g1??0, wet=o.wet??0;
  let s=cyl(x,y,0,r*.98,z0,o.hot?(o.hot>1?MAT.bad:MAT.sun):MAT.navy);
  const sump=(o.sp??0)*34; if(sump>1) s+=cyl(x,y,z0,r*.95,sump,chemplant1Liq[o.lm||"water"]);
  const lo=z0+sump+14, hi=top-24, gap=n>1?(hi-lo)/(n-1):(hi-lo)/3, m=n>0?n:3;
  const spots=[[-.45,.1],[.2,-.42],[.46,.3],[-.1,.5]];
  const air=(zc,c)=>spots.slice(0,3).map(([u,v])=>{ const p=P(x+u*r*1.1,y+v*r*1.1,zc); return `<circle class="n" cx="${q(p[0])}" cy="${q(p[1])}" r="4.2" style="fill:rgba(205,70,50,${(.12+.7*c).toFixed(2)})"/>`; }).join("");
  const drops=zc=>spots.slice(0,Math.round(wet*4)).map(([u,v])=>{ const p=P(x-u*r*.9,y-v*r*.9,zc); return `<ellipse class="n" cx="${q(p[0])}" cy="${q(p[1])}" rx="2.4" ry="3.6" style="fill:rgba(55,115,220,.9)"/>`; }).join("");
  for(let j=0;j<=m;j++){
    const zb=j===0?lo-8:j===m?hi+10:lo+(j-.5)*gap, c=g0+(g1-g0)*j/m;
    s+=air(zb,c)+drops(zb+7);
    if(j<m&&n>0){ const zc=lo+j*gap; s+=tr===1?cyl(x,y,zc,r*.92,3,MAT.steel)+cube(x+r*.5,y-6,zc,8,12,9,MAT.steel):cyl(x,y,zc,r*.92,7,MAT.steel)+[[-.5,0],[0,-.5],[.45,.25],[-.1,.4],[.2,0]].map(([u,v])=>disc(x+u*r*.9,y+v*r*.9,zc+7,2.8,"#5d6c82",NOL)).join(""); }
  }
  const [a,b]=P(x,y,z0), rx=r*RX, ry=r*RY;
  s+=`<path d="M${q(a-rx)} ${q(b-body)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-body)}" style="fill:rgba(190,215,240,.18)"/><path class="i" d="M${q(a-rx*.76)} ${q(b-body*.9)}V${q(b-body*.1)}" style="stroke:rgba(255,255,255,.7);stroke-width:4;fill:none"/>`;
  s+=cyl(x,y,top,r*1.03,6,MAT.steel)+cyl(x,y,top+6,r*.5,6,MAT.steel)+cyl(x,y,top+12,r*.2,10,MAT.steel);
  return s;
};
SIZE.chemplant1Tower=[76,76,230];

// 막 모듈: 앞 창으로 속을 봐요. fm 왼쪽(공급) 액체 색, pm 오른쪽(걸러진 물) 색, hs 구멍 크기(0~1), fo 쌓인 찌꺼기(0~1), pt [[가로 0~1, 높이 0~1, 알갱이 종류 0~4],…]
ART.chemplant1Memb=(w,d,h,o)=>{
  const sh=MAT.steel, zb=h*.12, hb=h-zb, X0=w*.07, W=w*.86, Z0=zb+hb*.14, H=hb*.66, Y=d, mid=X0+W/2, t=Math.max(4,w*.03);
  let s=cube(0,0,0,w,d,zb,MAT.navy)+cube(0,0,zb,w,d,hb,MAT.white)+cube(-11,d*.34,zb+hb*.42,12,d*.32,13,sh)+cube(w-1,d*.34,zb+hb*.42,12,d*.32,13,sh);
  s+=onF(X0-4,Z0-4,W+8,H+8,Y,"#35445f")+onF(X0,Z0,W/2-t/2,H,Y,chemplant1Sol[o.fm||"brine"])+onF(mid+t/2,Z0,W/2-t/2,H,Y,chemplant1Sol[o.pm||"clean"]);
  const cake=(o.fo||0)*W*.13; if(cake>.5) s+=onF(mid-t/2-cake,Z0,cake,H,Y,"#8a6a3b");
  s+=onF(mid-t/2,Z0,t,H,Y,"#efe2b8");
  const hh=H*(.025+.07*(o.hs??.3)); for(let i=0;i<9;i++) s+=onF(mid-t/2,Z0+H*(.04+i*.105),t,hh,Y,"#2a3350");
  for(const [u,v,k] of o.pt||[]){ const [c,z]=chemplant1Dot[k]; s+=onF(X0+u*(W-z)+z*.0,Z0+v*(H-z),z,z,Y,c); }
  return s+onT(w*.2,d*.2,w*.6,d*.6,h,"rgba(255,255,255,.35)");
};
SIZE.chemplant1Memb=[150,64,92];
}

/* ═════════ 들어온 만큼 나가요 ═════════ */
const MASSB=(()=>{
  const XF=10, U=["섞는 통","끓이는 통","모으는 통"], LEAK=[1,2,0], AMT=[4,6,3], LINES=[["들어오는 소금물",100,"소금 10kg과 물 90kg이 섞여 있어요(소금 10%).","acc"],["진한 소금물",50,"소금 10kg과 물 40kg이에요(소금 20%). 소금은 모두 이 줄로 나가요.","sun"],["수증기",50,"소금 없이 물뿐이에요. 물이 날아간 거라 소금은 따라오지 않아요.","green"]];
  const r1=v=>String(Math.round(v*10)/10);
  const flows=cs=>{ const m=[100]; for(let k=0;k<3;k++) m.push(m[k]-(k===LEAK[cs]?AMT[cs]:0)); return m; };
  const tg=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o}), nf=k=>Math.max(1,Math.min(4,Math.round(k/30)));
  const tank=(o={})=>part("chemplant1Tank","tk",0,0,{w:90,d:90,h:124,lv:.55,lm:"brine",cap:1,hot:1,vp:2,...o});
  // 상자 하나: 들어오는 줄 하나, 나가는 줄 둘 (on: 눈에 띄게 할 줄 0 1 2)
  const rig=(o={})=>{ const on=o.on??-1, lit=i=>on<0||on===i, F=o.F??100, P=o.P??50, V=o.V??50, tn=i=>on===i?"sun":lit(i)?"":"mute";
    return {B:[tank({lv:o.lv??.55}),...(o.box?[{id:"bx",x:-125,y:-125,z:0,w:250,d:250,h:170,tone:"ghost thin"}]:[])],
      W:[{p:[[-310,0,2],[-58,0,2]],tone:lit(0)?"road":"mute",arrow:1,flow:lit(0)?go2(2.2,"acc",nf(F)):null},{p:[[58,40,2],[310,40,2]],tone:lit(1)?"road":"mute",arrow:1,flow:lit(1)?go2(2.4,"sun",nf(P)):null},{p:[[0,0,132],[0,0,182],[310,0,182]],tone:lit(2)?"road":"mute",arrow:1,flow:lit(2)?go2(2,"green",nf(V)):null}],
      L:[tg("lf",-190,0,2,o.nums?`${F}kg/h`:"들어오는 줄",{tone:tn(0)}),tg("lp",200,40,2,o.nums?`${r1(P)}kg/h`:"진한 소금물",{dy:30,tone:tn(1)}),tg("lv",190,0,182,o.nums?`${r1(V)}kg/h`:"수증기",{tone:tn(2)}),...(o.box?[tg("lb",-125,125,0,"상자 하나",{dy:30})]:[])],V:[[-310,0,0],[310,0,190],[0,125,0]]}; };
  // 막대 한 줄: 소금(sun) 아래, 물(acc) 위
  const stack=(id,x,salt,water,s,o={})=>[...(salt>0?[part("bar",id+"s",x,0,{w:60,d:60,h:Math.max(2,salt*s),m:"sun",grow:1})]:[]),part("bar",id+"w",x,0,{w:60,d:60,z:salt*s,h:Math.max(2,water*s),m:o.m||"acc",grow:1})];
  return {id:"massbalance",title:"들어온 만큼 나가요",sub:"공장을 상자로 보고, 들어오는 줄과 나가는 줄의 장부를 맞춰요.",legend:EX,key:"물질 수지 장부 맞추기 소금물 증발 축적 누출",
    init:()=>({step:0,st:0,f:100,v:50,xp:20,un:0,bx:2,x2:40,a:80,o:60,t:3,cs:0,pk:0}),
    enter:S=>{ S.st=S.un=S.pk=S.cs=0; },
    goals:[["공장을 상자로 보기",0],["줄마다 양과 농도 읽기",1],["들어온 양과 나간 양",2],["모르는 줄 하나 구하기",3],["상자를 이어서 보기",4],["쌓이는 양까지 더하기",5],["새는 곳 찾기",6]],
    hud:S=>{ const s=S.step, F=S.f, V=F*S.v/100, P=F-V;
      if(s===0) return [["들어오는 줄","1개",0],["나가는 줄","2개",1]];
      if(s===1) return [["고른 줄",LINES[S.st][0],0],["양",LINES[S.st][1]+"kg/h",1]];
      if(s===2) return [["들어온 양",F+"kg/h",0],["나간 양",r1(P+V)+"kg/h",1]];
      if(s===3){ const p=100*XF/S.xp; return [["진한 액",r1(p)+"kg/h",S.un===0?1:0],["날아간 물",r1(100-p)+"kg/h",S.un===1?1:0],["소금","10→10kg/h",0]]; }
      if(s===4){ const p2=100*XF/S.x2; return [["첫째 통 증발","50kg/h",0],["둘째 통 증발",r1(50-p2)+"kg/h",0],["전체 증발",r1(100-p2)+"kg/h",1]]; }
      if(s===5){ const d=S.a-S.o, e=Math.max(0,Math.min(400,100+d*S.t)); return [["쌓이는 속도",(d>0?"+":"")+d+"kg/h",0],["통 안의 양",r1(e)+"kg",1]]; }
      const m=flows(S.cs); return [["들어온 양",m[0]+"kg/h",0],["나온 양",m[3]+"kg/h",1],["모자란 양",r1(m[0]-m[3])+"kg/h",1]]; },
    steps:[
      {n:"상자 하나",k:"개념",h:"공장을 상자 하나로 봐요",
       b:`<p>가게 장부는 안에서 무슨 일이 있었든 <b>들어온 돈과 나간 돈</b>만 맞으면 돼요. 공장도 똑같아요.</p><p>통 하나, 공장 한 채를 상자로 보고 드나드는 줄만 세요.</p>`,
       r:`이렇게 상자를 정하고 줄을 세는 일을 <b>물질 수지</b>라고 해요. 상자는 마음대로 잡을 수 있어요.`,
       scene:()=>rig({box:1})},
      {n:"줄 읽기",k:"직접 해보기",h:"줄마다 무엇이 흐를까요",
       b:`<p>줄 하나에는 <b>양</b>(시간당 kg)과 <b>무엇이 섞였는지</b>가 적혀 있어요. 줄을 하나씩 눌러 보세요.</p>`,
       c:S=>ctl(picks("줄 고르기","st",LINES.map(l=>l[0]),S.st))+`<p>시간당 <b>${LINES[S.st][1]}kg</b>이에요. ${LINES[S.st][2]}</p>`,
       r:`줄마다 양과 농도를 적은 표를 <b>물질 수지표</b>라고 해요. 공정 그림 옆에 늘 붙어 있어요.`,
       scene:S=>rig({on:S.st,nums:1})},
      {n:"장부 맞추기",k:"직접 해보기",h:"들어온 양은 나간 양과 같아요",legend:"가상의 숫자를 넣어 실제로 계산한 값이에요.",
       b:`<p>안에 쌓이는 게 없다면 들어온 양과 나간 양은 같아요. 양을 바꿔 가며 합을 확인해 봐요.</p>`,
       c:S=>{ const F=S.f, V=F*S.v/100, P=F-V; return ctl(range("들어오는 양","f",S.f,50,150,10,S.f+"kg/h","적게","많이")+range("날아가는 물","v",S.v,10,80,10,S.v+"%","10%","80%"))+`<p>들어온 <b>${F}kg</b> = 진한 액 ${r1(P)} + 수증기 ${r1(V)} = <b>${r1(P+V)}kg</b>이에요. 합이 늘 같아요.</p>`; },
       r:`공장에서는 이 합이 안 맞는 것을 가장 먼저 의심해요. 새는 곳이 있거나 측정기가 틀렸다는 신호예요.`,
       scene:S=>{ const F=S.f, V=F*S.v/100, P=F-V, k=1.1, f=part("bar","bf",-170,0,{w:70,d:64,h:F*k,m:"acc",grow:1}), p=part("bar","bp",60,0,{w:70,d:64,h:Math.max(2,P*k),m:"sun",grow:1}), v=part("bar","bv",60,0,{w:70,d:64,z:P*k,h:Math.max(2,V*k),m:"green",grow:1});
         return {B:[f,p,v],L:[above(f,`들어온 ${F}kg`,{tone:"sun"}),above(v,`진한 액 ${r1(P)} + 수증기 ${r1(V)}`),under(f,"들어온 양"),under(p,"나간 양")],V:[[-170,0,190],[60,0,190]]}; }},
      {n:"모르는 줄",k:"직접 해보기",h:"모르는 줄 하나를 계산해요",legend:"가상의 숫자를 넣어 실제로 계산한 값이에요.",
       b:`<p>줄 하나를 모르면 장부로 풀어요. 소금은 수증기를 타고 날아가지 않으니 <b>소금 장부</b>도 맞아요.</p>`,
       c:S=>{ const p=100*XF/S.xp; return ctl(picks("구할 줄","un",["진한 액의 양","날아간 물"],S.un)+range("진한 액의 소금 농도","xp",S.xp,15,40,5,S.xp+"%","15%","40%"))+`<p>${S.un?`소금 장부로 진한 액 ${r1(p)}kg을 구하고, 물은 100 − ${r1(p)} = <b>${r1(100-p)}kg</b>이에요.`:`들어온 소금 100×10% = 나간 소금 <b>P</b>×${S.xp}%예요. 그래서 P = 10 ÷ ${S.xp}% = <b>${r1(p)}kg</b>이에요.`}</p>`; },
       r:`성분마다 장부를 따로 쓸 수 있어요. 줄이 늘어도 성분 수만큼 식이 생겨서 모르는 줄을 풀 수 있어요.`,
       scene:S=>{ const p=100*XF/S.xp, v=100-p, k=1.2, f=stack("f",-250,10,90,k), pp=stack("p",70,10,p-10,k), vv=stack("v",200,0,v,k), t=tank({w:70,d:70,h:100,lv:.5,vp:1}); t.x=-110-35; t.y=-35;
         const un=i=>S.un===i?"sun":"";
         return {B:[...f,...pp,...vv,t],W:[{p:[[-206,0,2],[-152,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",2)},{p:[[-70,0,2],[34,0,2]],tone:"road",arrow:1,flow:go2(2,"sun",2)}],L:[above(f[1],"100kg",{tone:""}),above(pp[1],S.un?`${r1(p)}kg`:`${r1(p)}kg 구했어요`,{tone:un(0)}),above(vv[0],`${r1(v)}kg`,{tone:un(1)}),under(f[0],"소금 10 + 물 90",{dy:44}),under(pp[0],`소금 10 + 물 ${r1(p-10)}`,{dy:44}),under(vv[0],"물뿐",{dy:44})],V:[[-250,0,150],[200,0,150]]}; }},
      {n:"두 상자",k:"직접 해보기",h:"상자를 어떻게 그려도 맞아요",legend:"가상의 숫자를 넣어 실제로 계산한 값이에요.",
       b:`<p>통 둘을 이어 놓았어요. 첫째 통만, 둘째 통만, 둘을 묶어서 상자를 그려도 <b>장부는 다 맞아요</b>.</p>`,
       c:S=>{ const p2=100*XF/S.x2, v2=50-p2, E=[`첫째 통: 100 = 50 + 50`,`둘째 통: 50 = ${r1(p2)} + ${r1(v2)}`,`둘을 묶으면: 100 = ${r1(p2)} + ${r1(50+v2)}`]; return ctl(picks("상자 그리기","bx",["첫째 통","둘째 통","둘 다"],S.bx)+range("마지막 진한 액의 농도","x2",S.x2,30,50,5,S.x2+"%","30%","50%"))+`<p><b>${E[S.bx]}</b>. 가운데 줄을 상자 안에 넣으면 장부에서 지워져요.</p>`; },
       r:`상자를 크게 잡으면 안쪽 줄을 몰라도 돼요. 안을 모르는 공장도 겉의 줄만으로 먼저 검산할 수 있어요.`,
       scene:S=>{ const p2=100*XF/S.x2, v2=50-p2, a=part("chemplant1Tank","t1",-170,0,{w:80,d:80,h:112,lv:.55,lm:"brine",cap:1,hot:1,vp:2}), b=part("chemplant1Tank","t2",40,0,{w:80,d:80,h:112,lv:.4,lm:"thick",cap:1,hot:1,vp:2}), g=[{id:"gb",x:-232,y:-62,z:0,w:124,d:124,h:150,tone:"ghost thin"},{id:"gb",x:-22,y:-62,z:0,w:124,d:124,h:150,tone:"ghost thin"},{id:"gb",x:-232,y:-62,z:0,w:334,d:124,h:150,tone:"ghost thin"}][S.bx];
         return {B:[a,b,g],W:[{p:[[-330,0,2],[-222,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",3)},{p:[[-128,0,2],[-18,0,2]],tone:"road",arrow:1,flow:go2(2,"sun",2)},{p:[[84,0,2],[250,0,2]],tone:"road",arrow:1,flow:go2(2,"sun",1)},{p:[[-170,0,122],[-170,0,170],[250,-0,170]],tone:"road",flow:go2(2,"green",2)},{p:[[40,0,122],[40,0,150],[250,0,150]],tone:"road",flow:go2(2,"green",1)}],
           L:[tg("m0",-290,0,2,"100"),tg("m1",-75,0,2,"50"),tg("m2",170,0,2,r1(p2)),tg("m3",115,0,170,`물 ${r1(50+v2)}`,{dy:-30,tone:"mute"}),under(a,"첫째 통"),under(b,"둘째 통")],V:[[-330,0,0],[260,0,176]]}; }},
      {n:"쌓이는 양",k:"직접 해보기",h:"나가지 않으면 통에 쌓여요",
       b:`<p>나가지 않은 물은 통에 <b>쌓여요</b>. 쌓임은 들어온 양 − 나간 양이고, 0이면 <b>정상 상태</b>예요. 지금 100kg이 있어요.</p>`,
       c:S=>{ const d=S.a-S.o, raw=100+d*S.t, e=Math.max(0,Math.min(400,raw)); return ctl(range("들어오는 양","a",S.a,20,120,10,S.a+"kg/h","적게","많이")+range("나가는 양","o",S.o,20,120,10,S.o+"kg/h","적게","많이")+range("지난 시간","t",S.t,0,8,1,S.t+"시간","0","8시간"))+`<p>시간당 ${d>0?"+":""}${d}kg, ${S.t}시간 뒤 <b>${r1(e)}kg</b>.${raw>400?" 넘쳐요.":raw<0?" 비었어요.":""}</p>`; },
       scene:S=>{ const d=S.a-S.o, raw=100+d*S.t, e=Math.max(0,Math.min(400,raw)), t=part("chemplant1Tank","tk",0,0,{w:100,d:100,h:136,lv:e/400,lm:"water",st:raw>400?"bad":"ok"});
         return {B:[t],W:[{p:[[-310,0,2],[-62,0,2]],tone:"road",arrow:1,flow:go2(2.2,"acc",nf(S.a))},{p:[[62,0,2],[310,0,2]],tone:"road",arrow:1,flow:go2(2.2,"acc",nf(S.o))}],L:[tg("li",-190,0,2,`+${S.a}kg/h`,{tone:"sun"}),tg("lo",190,0,2,`−${S.o}kg/h`,{tone:"sun"}),above(t,`${r1(e)}kg ${raw>400?"넘쳐요":raw<0?"비었어요":""}`.trim(),{tone:raw>400||raw<0?"bad":"",dy:-30}),under(t,"저장 통")],V:[[-310,0,0],[310,0,150]]}; }},
      {n:"새는 곳",k:"직접 해보기",h:"장부가 안 맞으면 어디일까요",
       b:`<p>통 셋을 이었는데 끝에서 나오는 양이 모자라요. 통마다 <b>들어온 양과 나간 양</b>을 비교해 새는 곳을 찾아봐요.</p>`,
       c:S=>{ const m=flows(S.cs), a=m[S.pk], b=m[S.pk+1], d=a-b; return ctl(picks("사례","cs",["1번","2번","3번"],S.cs)+picks("점검할 통","pk",U,S.pk))+`<p>${U[S.pk]}: 들어온 ${a} − 나간 ${b} = <b>${r1(d)}kg/h</b>. ${d>.5?"여기서 새고 있어요!":"여기는 장부가 맞아요."}</p>`; },
       r:`측정기가 틀려서 안 맞을 때도 있어요. 새는 곳을 찾기 전에 측정기부터 확인하기도 해요.`,
       scene:S=>{ const m=flows(S.cs), X=[-220,0,220], t=X.map((x,i)=>part("chemplant1Tank","t"+i,x,0,{w:76,d:76,h:100,lv:.5,lm:i===1?"thick":"brine",st:i===S.pk&&m[i]-m[i+1]>.5?"bad":"ok"})), leak=m[S.pk]-m[S.pk+1]>.5, c=X[S.pk];
         return {B:[...t,{id:"gb",x:c-58,y:-58,z:0,w:116,d:116,h:136,tone:"ghost thin"},...(leak?[{id:"pd",x:c+14,y:28,z:0,w:56,d:36,h:2,tone:"bad"}]:[])],W:[{p:[[-330,0,2],[-266,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",2)},{p:[[-174,0,2],[-54,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",2)},{p:[[54,0,2],[174,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",2)},{p:[[266,0,2],[340,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",2)}],
           L:[...m.map((v,i)=>tg("m"+i,[-300,-110,110,300][i],0,2,String(v),{tone:i===S.pk||i===S.pk+1?"sun":"mute",dy:-52})),...t.map((b,i)=>under(b,U[i],{tone:i===S.pk?"sun":"mute",dy:62})),...(leak?[above(t[S.pk],"새요!",{tone:"bad",dy:-74})]:[])],V:[[-330,0,0],[340,0,120]]}; }}
    ]};
})();

/* ═════════ 물을 날려서 진하게 ═════════ */
const EVAPD=(()=>{
  const LAM=2257, CP=4.18, F=100, XF=10, DRY=[50,20,10,5,2,1], PR=[20,30,50,70,101];
  const r1=v=>String(Math.round(v*10)/10), kw=v=>v*LAM/3600;
  const boil=k=>{ const mm=k*7.50062; return 1730.63/(8.07131-Math.log10(mm))-233.426; };
  const tg=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o}), nf=k=>Math.max(1,Math.min(4,Math.round(k/30)));
  const sat=Math.round(26.5*10)/10;
  // 통 하나에서 소금이 알갱이로 나오는 양(kg): 소금 10kg이 P kg 안에 들어 있어요
  const grain=P=>Math.max(0,(10-.265*P)/.735);
  const sugarTxt=x=>x<=40?"잘 흘러요.":x<=60?"조금 끈적해져요.":x<=70?"시럽처럼 끈적해요. 오래 데우면 갈색으로 변해요.":"아주 끈적해요. 식으면 설탕 알갱이가 나올 수 있어요.";
  return {id:"evaporator",title:"물을 날려서 진하게",sub:"물만 날려 보내면 녹아 있던 것이 남아서 진해져요.",legend:EX,key:"증발기 다중효용 진공 증발 농축 건조 증기",
    init:()=>({step:0,q:20,xf:1,xp:30,n:1,sub:0,xs:30,pr:4,dry:0,tin:20,tx:30,ne:0}),
    goals:[["열이 물을 날리는 원리",0],["진해지는 양 계산",1],["여러 통으로 열 아끼기",2],["소금물과 설탕물의 차이",3],["낮은 압력에서 끓이기",4],["마른 가루 만들기",5],["필요한 열 계산",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const V=S.q*3600/LAM; return [["불 세기",S.q+"kW",0],["날아간 물",r1(V)+"kg/h",1]]; }
      if(s===1){ const xf=[5,10,20][S.xf], xp=Math.max(S.xp,xf+5), P=F*xf/xp, V=F-P; return [["진한 액",r1(P)+"kg/h",0],["날릴 물",r1(V)+"kg/h",1],["필요한 열",r1(kw(V))+"kW",1]]; }
      if(s===2) return [["이은 통",S.n+"개",0],["새 증기",r1(50/S.n)+"kg/h",1]];
      if(s===3){ const P=100*XF/S.xs; return [["진한 액",r1(P)+"kg/h",0],["농도",S.xs+"%",1]]; }
      if(s===4){ const T=boil(PR[S.pr]); return [["압력",PR[S.pr]+"kPa",0],["끓는점",r1(T)+"°C",1]]; }
      if(s===5){ const w=DRY[S.dry]/100; return [["남은 물기",DRY[S.dry]+"%",0],["가루 무게",r1(10/(1-w))+"kg",1]]; }
      const P=100*XF/S.tx, V=F-P, sens=F*CP*(100-S.tin)/3600, lat=kw(V)/[1,2,3][S.ne]; return [["데우는 열",r1(sens)+"kW",0],["끓이는 열",r1(lat)+"kW",0],["합계",r1(sens+lat)+"kW",1]]; },
    steps:[
      {n:"끓는 통",k:"직접 해보기",h:"열이 물을 날려 보내요",
       b:`<p>통을 데우면 물이 끓어 <b>수증기</b>가 돼요. 물이 날아가면 남은 용액은 점점 진해져요.</p><p>물 1kg을 수증기로 바꾸는 데 열이 약 2,260kJ 들어요.</p>`,
       c:S=>{ const V=S.q*3600/LAM, xp=1000/(100-V); return ctl(range("불 세기","q",S.q,0,35,5,S.q+"kW","꺼짐","센 불"))+`<p>${S.q?`${S.q}kW × 3600 ÷ 2257 = 시간당 물 <b>${r1(V)}kg</b>이 날아가요. 소금물은 <b>${r1(xp)}%</b>로 진해져요.`:"불이 꺼져서 아무것도 날아가지 않아요. 불을 켜 보세요."}</p>`; },
       r:`찬물이 들어오면 먼저 끓는점까지 데우는 열이 더 들어요. 여기서는 이미 끓는 소금물이 들어온다고 봤어요.`,
       scene:S=>{ const V=S.q*3600/LAM, xp=1000/(100-V), t=part("chemplant1Tank","tk",0,0,{w:92,d:92,h:128,lv:.55,lm:xp>18?"thick":"brine",cap:1,hot:S.q>20?2:S.q?1:0,vp:Math.ceil(S.q/12)});
         return {B:[t],W:[{p:[[-310,0,2],[-62,0,2]],tone:"road",arrow:1,flow:go2(2.2,"acc",3)},{p:[[62,40,2],[310,40,2]],tone:"road",arrow:1,flow:go2(2.4,"sun",nf(100-V))},{p:[[0,0,136],[0,0,184],[310,0,184]],tone:S.q?"road":"mute",arrow:1,flow:S.q?go2(2.4-S.q/25,"green",nf(V)):null}],
           L:[tg("lf",-190,0,2,"소금물 100kg/h"),tg("lp",200,40,2,`진한 액 ${r1(100-V)}kg/h`,{dy:30}),tg("lv",190,0,184,`수증기 ${r1(V)}kg/h`,{tone:S.q?"":"mute"}),under(t,`불 ${S.q}kW`,{tone:S.q?"sun":"mute"})],V:[[-310,0,0],[310,0,192],[0,100,0]]}; }},
      {n:"진해지는 양",k:"직접 해보기",h:"얼마나 진하게 할까요",legend:"가상의 숫자를 넣어 실제로 계산한 값이에요.",
       b:`<p>소금의 양은 변하지 않아요. 그래서 <b>목표 농도</b>가 정해지면 남길 액의 양과 날릴 물의 양이 정해져요.</p>`,
       c:S=>{ const xf=[5,10,20][S.xf], xp=Math.max(S.xp,xf+5), P=F*xf/xp, V=F-P; return ctl(picks("처음 농도","xf",["5%","10%","20%"],S.xf)+range("목표 농도","xp",xp,10,60,5,xp+"%","묽게","진하게"))+`<p>소금 ${xf}kg ÷ ${xp}% = 진한 액 <b>${r1(P)}kg</b>. 물 <b>${r1(V)}kg</b>을 날리니 열이 <b>${r1(kw(V))}kW</b> 들어요.</p>`; },
       r:`농도를 두 배로 올리면 날릴 물이 두 배가 되는 게 아니에요. 남기는 양이 반이 될 뿐이에요. 그래서 진할수록 더 힘들어요.`,
       scene:S=>{ const xf=[5,10,20][S.xf], xp=Math.max(S.xp,xf+5), P=F*xf/xp, a=part("chemplant1Tank","fd",-230,0,{w:80,d:80,h:112,lv:1,lm:"brine"}), e=part("chemplant1Tank","tk",0,0,{w:80,d:80,h:112,lv:.5,lm:"thick",cap:1,hot:2,vp:2}), b=part("chemplant1Tank","pd",230,0,{w:80,d:80,h:112,lv:Math.max(.06,P/F),lm:"thick"});
         return {B:[a,e,b],W:[{p:[[-180,0,2],[-50,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",3)},{p:[[50,0,2],[180,0,2]],tone:"road",arrow:1,flow:go2(2,"sun",nf(P))}],L:[above(a,`묽은 액 ${F}kg`),above(b,`진한 액 ${r1(P)}kg`,{tone:"sun"}),above(e,`물 ${r1(F-P)}kg 날려요`,{tone:"mute",dy:-46}),under(a,`소금 ${xf}%`),under(b,`소금 ${xp}%`)]}; }},
      {n:"통을 이어서",k:"직접 해보기",h:"증기를 다음 통에 다시 써요",legend:"증기 1kg이 물 1kg을 날린다고 보고 어림한 값이에요.",
       b:`<p>통에서 나온 수증기도 뜨거워요. 이 수증기로 <b>다음 통</b>을 데우면 새 증기를 아낄 수 있어요. 통을 이어서 써요.</p>`,
       c:S=>ctl(pickN("이은 통","n",[1,2,3,4],S.n,"개"))+`<p>날릴 물은 모두 50kg. 새 증기는 50 ÷ ${S.n} = <b>${r1(50/S.n)}kg</b>이면 돼요. ${S.n>1?"뒤 통일수록 압력을 낮춰야 끓어요.":"통 하나면 증기를 한 번만 써요."}</p>`,
       r:`실제로는 열이 조금씩 새서 이상적인 값보다 조금 더 들어요. 통이 늘수록 설비 값이 늘어서 보통 서너 개까지 이어요.`,
       scene:S=>{ const N=S.n, X=seq(N,i=>(i-(N-1)/2)*150), t=X.map((x,i)=>part("chemplant1Tank","e"+i,x,0,{w:76,d:76,h:108,lv:.5,lm:"brine",cap:1,hot:i?1:2,vp:i?1:2})), W=[{p:[[X[0]-190,0,30],[X[0]-44,0,30]],tone:"road",arrow:1,flow:go2(2,"bad",2)},...X.slice(1).map((x,i)=>({p:[[X[i],0,128],[X[i],0,150],[x,0,150],[x,0,70]],tone:"road",arrow:1,flow:go2(2,"green",1)})),{p:[[X[N-1],0,128],[X[N-1],0,150],[X[N-1]+190,0,150]],tone:"road",arrow:1,flow:go2(2,"green",1)}];
         return {B:t,W,L:[tg("st",X[0]-150,0,30,`새 증기 ${r1(50/N)}kg/h`,{tone:"sun"}),...t.map((b,i)=>under(b,`${i+1}번 통`,{tone:"mute"}))],V:[[X[0]-190,0,0],[X[N-1]+190,0,170]]}; }},
      {n:"설탕과 소금",k:"직접 해보기",h:"물질마다 졸이는 한계가 달라요",legend:"소금의 한계는 물 100g에 약 36g(26%)로 어림했어요.",
       b:`<p>끝까지 졸여 보면 물질마다 달라요. 소금물은 어느 농도에서 알갱이가 나오고, 설탕물은 점점 끈적해져요.</p>`,
       c:S=>{ const P=100*XF/S.xs, g=S.sub?0:grain(P); return ctl(picks("물질","sub",["소금물","설탕물"],S.sub)+range("목표 농도","xs",S.xs,10,80,5,S.xs+"%","묽게","진하게"))+`<p>${S.sub?`설탕물 ${S.xs}%는 ${sugarTxt(S.xs)}`:g>.05?`소금이 녹는 한계는 약 ${sat}%예요. 한계를 넘어 소금 <b>${r1(g)}kg</b>이 알갱이로 나왔어요.`:`소금물 ${S.xs}%는 아직 모두 녹아 있어요. 한계는 약 ${sat}%예요.`}</p>`; },
       r:`소금의 한계는 온도가 올라도 거의 그대로고, 설탕은 뜨거울수록 훨씬 많이 녹아요. 그래서 다루는 법이 달라요.`,
       scene:S=>{ const P=100*XF/S.xs, g=S.sub?0:grain(P), t=part("chemplant1Tank","tk",0,0,{w:92,d:92,h:128,lv:.55,lm:S.sub?"sugar":(S.xs>20?"thick":"brine"),cap:1,hot:2,vp:2,gr:Math.min(9,Math.round(g*3))});
         return {B:[t],W:[{p:[[-310,0,2],[-62,0,2]],tone:"road",arrow:1,flow:go2(2.2,"acc",3)},{p:[[62,40,2],[310,40,2]],tone:"road",arrow:1,flow:go2(2.6+(S.sub&&S.xs>60?2:0),"sun",nf(P))},{p:[[0,0,136],[0,0,184],[310,0,184]],tone:"road",arrow:1,flow:go2(2.2,"green",nf(100-P))}],
           L:[tg("lf",-190,0,2,"묽은 액 100kg/h"),tg("lp",200,40,2,`진한 액 ${r1(P)}kg/h`,{dy:30}),tg("lv",190,0,184,`수증기 ${r1(100-P)}kg/h`),above(t,g>.05?"소금 알갱이!":S.sub&&S.xs>60?"끈적해요":"",{tone:"sun",dy:-60}),under(t,S.sub?"설탕물":"소금물",{tone:"mute"})].filter(l=>l.text),V:[[-310,0,0],[310,0,192],[0,100,0]]}; }},
      {n:"낮은 압력",k:"직접 해보기",h:"공기를 빼면 낮은 온도에서 끓어요",legend:"끓는점은 물의 증기압 공식으로 계산했어요.",
       b:`<p>통 안의 공기를 빼서 압력을 낮추면 물이 더 <b>낮은 온도</b>에서 끓어요. 열에 약한 설탕물에 좋아요.</p>`,
       c:S=>{ const T=boil(PR[S.pr]), dT=120-T; return ctl(range("통 안 압력","pr",S.pr,0,4,1,PR[S.pr]+"kPa","20kPa","101kPa"))+`<p>물이 <b>${r1(T)}°C</b>에서 끓어요. 120°C 증기로 데우면 온도 차가 ${r1(dT)}°C라, 보통 압력의 ${r1(dT/(120-boil(101)))}배로 열이 잘 건너요.</p>`; },
       r:`101kPa가 보통 공기의 압력(1기압)이에요. 압력을 낮추려면 진공 펌프와 새지 않는 통이 필요해요.`,
       scene:S=>{ const T=boil(PR[S.pr]), c=part("clock","ga",-210,0,{t:PR[S.pr]/101*.9+.05,w:84,d:84,h:100}), t=part("chemplant1Tank","tk",0,0,{w:92,d:92,h:128,lv:.5,lm:"sugar",cap:1,hot:2,vp:PR[S.pr]<60?1:3}), p=part("hub","vp",210,0,{w:90,d:80,h:34,icon:"loop",m:"violet"});
         return {B:[c,t,p],W:[{p:[[0,0,136],[0,0,170],[210,0,170],[210,0,40]],tone:"road",arrow:1,flow:go2(2,"green",2)}],L:[above(c,`${PR[S.pr]}kPa`,{tone:"sun"}),under(c,"압력계"),above(t,`끓는점 ${r1(T)}°C`,{tone:"sun",dy:-60}),under(t,"설탕물"),under(p,"진공 펌프")],V:[[-210,0,0],[210,0,180]]}; }},
      {n:"마른 가루",k:"직접 해보기",h:"끝까지 졸이면 가루가 남아요",legend:"가상의 숫자를 넣어 실제로 계산한 값이에요.",
       b:`<p>진한 액 50kg(고체 10kg)에서 물을 더 날려 가루로 만들어요. 남기는 <b>물기</b>를 정해 보세요.</p>`,
       c:S=>{ const w=DRY[S.dry]/100, m=10/(1-w); return ctl(picks("남기는 물기","dry",DRY.map(v=>v+"%"),S.dry))+`<p>고체 10kg ÷ (1 − ${DRY[S.dry]}%) = <b>${r1(m)}kg</b>. 물 ${r1(50-m)}kg을 더 날렸어요. ${S.dry>3?"마지막 몇 %는 무게는 조금인데 열은 오래 들어요.":""}</p>`; },
       r:`마를수록 물이 알갱이 속에 갇혀서 속도가 느려져요. 그래서 마른 가루는 뜨거운 바람에 날리는 건조기에서 만들어요.`,
       scene:S=>{ const w=DRY[S.dry]/100, m=10/(1-w), k=3, t=part("chemplant1Tank","tk",-170,0,{w:84,d:84,h:116,lv:.5-S.dry*.06,lm:"thick",cap:1,hot:2,vp:Math.max(1,3-Math.floor(S.dry/2)),gr:Math.min(9,S.dry*2)}), a=stack0("s0",20,10,40,k), b=stack0("s1",160,10,m-10,k);
         return {B:[t,...a,...b],L:[above(a[1],"처음 50kg"),above(b.at(-1),`${r1(m)}kg`,{tone:"sun"}),under(a[0],"고체 + 물",{dy:44}),under(b[0],"가루 + 남은 물",{dy:44}),under(t,"건조 통",{tone:"mute"})],V:[[-170,0,160],[160,0,170]]}; }},
      {n:"열 계산",k:"직접 해보기",h:"열을 얼마나 쓸까요",legend:"물의 비열 4.18kJ/(kg·K), 증발열 2,257kJ/kg으로 계산했어요.",
       b:`<p>열은 두 군데 들어요. 끓는점까지 <b>데우는 열</b>과, 물을 날리는 <b>끓이는 열</b>이에요. 통을 이으면 끓이는 열이 줄어요.</p>`,
       c:S=>{ const P=100*XF/S.tx, V=F-P, sens=F*CP*(100-S.tin)/3600, N=[1,2,3][S.ne], lat=kw(V)/N, st=(sens+lat)*3600/LAM; return ctl(range("들어오는 물 온도","tin",S.tin,20,100,10,S.tin+"°C","찬물","끓는 물")+range("목표 농도","tx",S.tx,20,50,5,S.tx+"%","20%","50%")+picks("이은 통","ne",["1개","2개","3개"],S.ne))+`<p>${r1(sens)} + ${r1(lat)} = <b>${r1(sens+lat)}kW</b>. 증기로는 시간당 ${r1(st)}kg, 물 1kg 날리는 데 ${r1(st/V)}kg이에요.</p>`; },
       scene:S=>{ const P=100*XF/S.tx, V=F-P, sens=F*CP*(100-S.tin)/3600, N=[1,2,3][S.ne], k=3, t=part("chemplant1Tank","tk",-190,0,{w:84,d:84,h:116,lv:.5,lm:"brine",cap:1,hot:2,vp:2}), b0=stack1("a",40,sens,kw(V),k), b1=stack1("b",190,sens,kw(V)/N,k);
         return {B:[t,...b0,...b1],L:[above(b0[1],`한 통 ${r1(sens+kw(V))}kW`),above(b1[1],`${N}통 ${r1(sens+kw(V)/N)}kW`,{tone:"sun"}),under(b0[0],"데우기+끓이기",{dy:62,tone:"mute"}),under(t,"소금물",{tone:"mute"})],V:[[-190,0,0],[40,0,200],[190,0,200]]}; }}
    ]};
  // 막대 쌓기: 아래 소금(sun) 위에 물(acc)
  function stack0(id,x,solid,water,k){ return [part("bar",id+"a",x,0,{w:60,d:60,h:Math.max(2,solid*k),m:"sun",grow:1}),part("bar",id+"b",x,0,{w:60,d:60,z:solid*k,h:Math.max(2,water*k),m:"acc",grow:1})]; }
  // 막대 쌓기: 아래 데우는 열(acc) 위에 끓이는 열(bad)
  function stack1(id,x,a,b,k){ return [part("bar",id+"a",x,0,{w:60,d:60,h:Math.max(2,a*k),m:"acc",grow:1}),part("bar",id+"b",x,0,{w:60,d:60,z:a*k,h:Math.max(2,b*k),m:"bad",grow:1})]; }
})();

/* ═════════ 구멍이 뽑아내는 것 ═════════ */
const MEMB=(()=>{
  const TYPES=[["정밀여과","약 0.1㎛",[0,0,1,1],.9,"흙과 세균은 막아요. 단백질과 소금은 물과 함께 지나가요."],["한외여과","약 0.01㎛",[0,0,0,1],.6,"단백질 같은 큰 분자까지 막아요. 소금은 지나가요."],["나노여과","약 1nm",[0,0,0,.5],.35,"소금은 일부만 지나가요. 센물을 만드는 이온은 많이 막아요."],["역삼투","1nm보다 훨씬 작음",[0,0,0,0],.12,"소금 이온까지 거의 다 막아요. 거의 물만 지나가요."]];
  const ITEMS=[["흙","card"],["세균","green"],["단백질","violet"],["소금","sun"]];
  const FD=[[.05,.1,0],[.3,.5,0],[.12,.85,0],[.2,.28,1],[.38,.7,1],[.08,.58,1],[.28,.12,2],[.14,.4,2],[.36,.9,2],[.04,.3,3],[.2,.62,3],[.33,.34,3],[.1,.78,3],[.4,.2,3],[.25,.92,3],[.17,.05,4],[.35,.55,4],[.02,.68,4]];
  const WATER=FD.filter(a=>a[2]===4), SALT=FD.filter(a=>a[2]===3), J0=30, PI=27, PISEA=.78*35, AREAS=[4000,6000,9000], RCS=[30,40,50,60], PUMP=.8, REC=.9;
  const r1=v=>String(Math.round(v*10)/10), tg=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o}), nf=k=>Math.max(1,Math.min(4,Math.round(k)));
  // 막이 막히는 모형: 때(d)가 쌓일수록 물이 덜 나와요
  const sim=(iv,how)=>{ const IV=[2,5,10,20,999], K=.08; let d=0,b=1,sum=0; const L=IV[iv]; for(let day=1;day<=60;day++){ d+=1; let up=1; const J=b/(1+K*(d-.5)); if(day%L===0){ up=1-(how?6:.5)/24; d*=how?0:.25; b*=how?.985:.996; } sum+=J*up; } return sum/60; };
  const elec=(rc,ed,ar)=>{ const r=RCS[rc]/100, J=100/AREAS[ar]*1000, dp=PISEA/(1-r)+J, e=dp/r/PUMP-(ed?dp*(1-r)/r*REC:0); return {dp,J,e:e*.02778,ok:dp<=80}; };
  const pts=(S)=>{ const p=TYPES[S.mt][2], out=FD.map(a=>a.slice()); FD.forEach(([u,v,k],i)=>{ if(k===4||p[k]===1||(p[k]===.5&&i%2)) out.push([.56+u*.85,1-v*.9,k]); }); return out; };
  return {id:"membrane",title:"구멍이 뽑아내는 것",sub:"아주 작은 구멍이 뚫린 막으로 물과 섞인 것을 나눠요.",legend:EX,key:"막 여과 정밀여과 한외여과 역삼투 회수율 막힘 세척 에너지",
    init:()=>({step:0,mt:0,dp:5,p3:40,rc:3,day:0,wq:1,iv:1,how:0,rr:1,ed:1,ar:1}),
    goals:[["구멍 크기로 나누기",0],["압력과 흐르는 양",1],["역삼투의 원리",2],["회수율 계산",3],["막이 막히는 까닭",4],["닦아 내는 방법",5],["압력과 에너지 고르기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["막",TYPES[S.mt][0],0],["구멍",TYPES[S.mt][1],1]];
      if(s===1){ const dp=S.dp/5, J=80*dp; return [["압력",r1(dp)+"bar",0],["나오는 물",r1(J)+"L/㎡·h",1]]; }
      if(s===2){ const J=Math.max(0,S.p3-PI); return [["누르는 압력",S.p3+"bar",0],["바닷물의 삼투 압력","27bar",0],["나오는 물",J+"L/㎡·h",1]]; }
      if(s===3){ const r=S.rc*10+10, c=35/(1-r/100); return [["회수율",r+"%",0],["농축수",r1(c)+"g/L",1],["최소 압력",r1(.78*c)+"bar",1]]; }
      if(s===4){ const K=[.01,.08][S.wq], J=J0/(1+K*S.day); return [["지난 날",S.day+"일",0],["나오는 물",r1(J)+"L/㎡·h",1],["처음의",Math.round(J/J0*100)+"%",1]]; }
      if(s===5) return [["하루 평균 생산",Math.round(sim(S.iv,S.how)*100)+"%",1],["안 닦으면",Math.round(sim(4,0)*100)+"%",0]];
      const o=elec(S.rr,S.ed,S.ar); return [["필요한 압력",r1(o.dp)+"bar",o.ok?0:1],["전기",r1(o.e)+"kWh/㎥",1],["막 면적",num(AREAS[S.ar])+"㎡",0]]; },
    steps:[
      {n:"구멍 크기",k:"직접 해보기",h:"구멍보다 큰 것은 못 지나가요",
       b:`<p>막은 아주 작은 구멍이 뚫린 얇은 판이에요. 구멍보다 큰 것은 막히고, 작은 것은 물과 함께 지나가요.</p>`,
       c:S=>ctl(picks("막 고르기","mt",TYPES.map(t=>t[0]),S.mt))+`<p><b>${TYPES[S.mt][0]}</b>은 구멍이 ${TYPES[S.mt][1]}예요. ${TYPES[S.mt][4]}</p>`,
       r:`구멍이 작을수록 더 많이 걸러요. 대신 물을 밀어 넣을 힘, 곧 압력이 더 필요해요.`,
       scene:S=>{ const m=part("chemplant1Memb","mb",0,-30,{w:150,d:64,h:92,fm:"brine",pm:"clean",hs:TYPES[S.mt][3],pt:pts(S)}), p=TYPES[S.mt][2], K=ITEMS.map(([n,c],i)=>part("pack","k"+i,-195+i*130,125,{w:30,d:30,h:24,m:c}));
         return {B:[m,...K],W:[{p:[[-190,-30,2],[-90,-30,2]],tone:"road",arrow:1,flow:go2(2,"acc",2)},{p:[[90,-30,2],[190,-30,2]],tone:"road",arrow:1,flow:go2(2,"acc",1)}],L:[above(m,`구멍 ${TYPES[S.mt][1]}`,{tone:"sun",dy:-34}),tg("lf",-150,-30,2,"섞인 물",{dy:30}),tg("lp",150,-30,2,"걸러진 물",{dy:30}),...K.map((k,i)=>under(k,ITEMS[i][0]+" "+(p[i]===1?"통과":p[i]?"일부":"막힘"),{tone:p[i]===1?"":"sun",dy:32}))],V:[[-190,-30,0],[190,125,100]]}; }},
      {n:"눌러서 밀기",k:"직접 해보기",h:"세게 누를수록 물이 많이 나와요",legend:"가상의 숫자를 넣어 실제로 계산한 값이에요.",
       b:`<p>막 한쪽을 펌프로 누르면 물이 구멍을 지나가요. 누르는 힘이 클수록 <b>나오는 물</b>이 늘어요.</p>`,
       c:S=>{ const dp=S.dp/5, J=80*dp; return ctl(range("누르는 압력","dp",S.dp,1,10,1,r1(dp)+"bar","약하게","세게"))+`<p>${r1(dp)}bar × 80 = <b>${r1(J)}L</b>가 1㎡에서 한 시간에 나와요. 막이 10㎡이면 시간당 <b>${r1(J*10/1000)}㎥</b>예요.</p>`; },
       r:`압력에 비례해 나오는 건 물만 지나가는 깨끗한 막일 때예요. 소금이 있으면 3단계에서 보듯 달라져요.`,
       scene:S=>{ const dp=S.dp/5, J=80*dp, m=part("chemplant1Memb","mb",0,0,{w:150,d:64,h:92,fm:"water",pm:"clean",hs:.6,pt:[...WATER,...WATER.slice(0,Math.ceil(S.dp/3)).map(([u,v,k])=>[.6+u*.8,1-v*.8,k])]}), p=part("hub","pp",-240,0,{w:90,d:80,h:34,icon:"bolt",m:"violet"}), b=part("bucket","bk",230,0,{n:Math.round(J/16),max:10});
         return {B:[p,m,b],W:[{p:[[-190,0,2],[-90,0,2]],tone:"road",arrow:1,flow:go2(2.4-dp,"acc",3)},{p:[[90,0,2],[180,0,2]],tone:"road",arrow:1,flow:go2(2.6-dp,"acc",nf(dp*2))}],L:[above(p,`${r1(dp)}bar`,{tone:"sun"}),under(p,"펌프"),above(b,`${r1(J*10/1000)}㎥/h`,{tone:"sun",dy:-40}),under(b,"걸러진 물"),under(m,"막 10㎡")],V:[[-240,0,0],[230,0,130]]}; }},
      {n:"역삼투",k:"직접 해보기",h:"바닷물을 밀어서 마실 물을 만들어요",legend:"가상의 숫자를 넣어 실제로 계산한 값이에요.",
       b:`<p>소금물과 맹물 사이의 막에서는 물이 소금물 쪽으로 가려 해요(<b>삼투</b>). 소금물 쪽을 그 힘보다 세게 누르면 물이 거꾸로 나와요. 이게 <b>역삼투</b>예요.</p>`,
       c:S=>{ const J=Math.max(0,S.p3-PI); return ctl(range("누르는 압력","p3",S.p3,10,80,5,S.p3+"bar","약하게","세게"))+`<p>바닷물(소금 35g/L)의 삼투 압력은 약 <b>27bar</b>예요. ${S.p3<PI?"그보다 약해서 물이 도리어 바닷물 쪽으로 가요.":S.p3===PI?"힘이 같아서 물이 멈춰요.":`(${S.p3} − 27) × 1 = 마실 물이 <b>${J}L</b>/㎡·h 나와요.`}</p>`; },
       r:`삼투는 chem 앱의 ‘삼투’ 레슨과 같은 현상이에요. 바닷물 역삼투는 보통 55~70bar로 눌러요.`,
       scene:S=>{ const J=Math.max(0,S.p3-PI), pt=[...SALT,...WATER,...(J?WATER.slice(0,Math.min(3,Math.ceil(J/18))).map(([u,v,k])=>[.6+u*.8,1-v*.8,k]):[])], m=part("chemplant1Memb","mb",0,0,{w:150,d:64,h:92,fm:"brine",pm:"clean",hs:.12,pt}), p=part("hub","pp",-240,0,{w:90,d:80,h:34,icon:"bolt",m:"violet",st:S.p3<PI?"bad":"ok"}), t=part("chemplant1Tank","tk",230,0,{w:76,d:76,h:100,lv:J?Math.min(.9,.1+J/70):.03,lm:"water"});
         return {B:[p,m,t],W:[{p:[[-190,0,2],[-90,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",3)},{p:[[90,0,2],[184,0,2]],tone:J?"road":"mute",arrow:1,flow:J?go2(3-J/25,"acc",nf(J/12)):null}],L:[above(p,`${S.p3}bar`,{tone:S.p3<PI?"bad":"sun"}),under(p,"고압 펌프"),above(m,S.p3<PI?"물이 거꾸로 가요":`삼투 27bar < ${S.p3}bar`,{tone:S.p3<PI?"bad":"ok",dy:-34}),above(t,J?`${J}L/㎡·h`:"안 나와요",{tone:J?"sun":"mute"}),under(t,"마실 물")],V:[[-240,0,0],[230,0,130]]}; }},
      {n:"회수율",k:"직접 해보기",h:"공급한 물의 몇 %를 얻을까요",legend:"소금은 모두 막힌다고 보고 계산했어요.",
       b:`<p>막을 지나간 물의 비율이 <b>회수율</b>이에요. 많이 얻을수록 남은 물(<b>농축수</b>)이 짜져요.</p>`,
       c:S=>{ const r=S.rc*10+10, c=35/(1-r/100); return ctl(range("회수율","rc",S.rc,1,7,1,r+"%","적게","많이"))+`<p>공급 100L에서 ${r}L를 얻고 ${100-r}L가 남아요. 소금 35 ÷ ${(100-r)/100} = <b>${r1(c)}g/L</b>. 이 짠물보다 센 압력(약 <b>${r1(.78*c)}bar</b> 이상)이 필요해요.</p>`; },
       r:`농축수가 너무 짜면 막과 펌프가 압력을 못 견뎌요. 바닷물은 보통 한 번에 절반이 안 되게 얻어요.`,
       scene:S=>{ const r=S.rc*10+10, c=35/(1-r/100), k=1.3, m=part("chemplant1Memb","mb",-110,0,{w:150,d:64,h:92,fm:"brine",pm:"clean",hs:.12,pt:[...SALT,...WATER].slice(0,4+Math.round(r/12))}), a=part("bar","bp",100,0,{w:64,d:64,h:Math.max(4,r*k),m:"acc",grow:1}), b=part("bar","bb",260,0,{w:64,d:64,h:Math.max(4,(100-r)*k),m:"sun",grow:1});
         return {B:[m,a,b],W:[{p:[[-300,0,2],[-198,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",2)},{...link(m,a,{gap:20}),arrow:1,flow:go2(2,"acc",1)},{p:[[-50,46,2],[260,46,2],[260,38,2]],tone:"road",arrow:1,flow:go2(2,"sun",1)}],L:[above(a,`물 ${r}L`,{tone:"ok"}),above(b,`농축수 ${100-r}L`,{tone:"sun"}),under(a,"얻은 양"),under(b,`${r1(c)}g/L`),tg("lf",-230,0,2,"공급 100L",{dy:-30})],V:[[-250,0,0],[260,0,160]]}; }},
      {n:"막힐 때",k:"직접 해보기",h:"쓸수록 찌꺼기가 쌓여요",legend:"막이 막히는 모형으로 계산했어요. 숫자는 가상 값이에요.",
       b:`<p>물이 지나가고 나면 큰 알갱이는 막 앞에 쌓여요. 이 층이 두꺼워질수록 물이 덜 나와요. 날짜와 물 종류를 바꿔 보세요.</p>`,
       c:S=>{ const K=[.01,.08][S.wq], J=J0/(1+K*S.day); return ctl(picks("들어오는 물","wq",["맑은 물","흙탕물"],S.wq)+range("지난 날","day",S.day,0,30,1,S.day+"일","처음","30일"))+`<p>30 ÷ (1 + ${K}×${S.day}) = <b>${r1(J)}L</b>/㎡·h로 처음의 ${Math.round(J/J0*100)}%예요. 같은 압력인데도 줄었어요.</p>`; },
       r:`더 세게 눌러서 해결하면 찌꺼기가 단단하게 눌려 더 안 닦여요. 그래서 막 앞의 물을 이리저리 흘려 쌓이지 않게 해요.`,
       scene:S=>{ const K=[.01,.08][S.wq], J=J0/(1+K*S.day), fo=Math.min(1,1-J/J0), n=S.wq?10:4, extra=FD.filter(a=>a[2]===0||a[2]===1).slice(0,n).map(([u,v,k])=>[.25+u*.55,v,k]), m=part("chemplant1Memb","mb",-70,0,{w:150,d:64,h:92,fm:S.wq?"mix":"water",pm:"clean",hs:.6,fo,pt:extra}), b=part("bar","fl",190,0,{w:64,d:64,h:Math.max(4,J*3),m:J/J0<.5?"bad":"acc",grow:1});
         return {B:[m,b],W:[{p:[[-290,0,2],[-168,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",1)},{...link(m,b,{gap:30}),flow:go2(2+S.day/10,"acc",1)}],L:[above(m,fo>.05?"찌꺼기 층이 쌓여요":"깨끗해요",{tone:fo>.3?"bad":"mute",dy:-34}),above(b,`${r1(J)}L/㎡·h`,{tone:"sun"}),under(b,"나오는 물"),under(m,`${S.day}일째`)],V:[[-190,0,0],[190,0,130]]}; }},
      {n:"닦아 내기",k:"직접 해보기",h:"자주 닦을까, 가끔 닦을까",legend:"60일 동안의 평균 생산량을 가상의 모형으로 계산했어요.",
       b:`<p>막을 닦는 방법은 둘이에요. 물을 <b>거꾸로</b> 흘리면 빨라요. <b>약품</b>으로 씻으면 깨끗하지만 시간이 걸리고 막이 상해요.</p>`,
       c:S=>{ const a=sim(S.iv,S.how); return ctl(picks("닦는 방법","how",["거꾸로 흘리기","약품으로 씻기"],S.how)+picks("닦는 간격","iv",["2일","5일","10일","20일","안 닦음"],S.iv))+`<p>60일 평균 생산이 처음의 <b>${Math.round(a*100)}%</b>예요. ${S.iv===4?"안 닦으면 막이 계속 막혀요.":S.how?"약품은 자주 쓰면 막이 빨리 상해요.":"거꾸로 흘리기는 자주 해도 막이 덜 상해요."}</p>`; },
       r:`거꾸로 흘리기로 다 닦이지 않는 때는 남아요. 그래서 가끔 약품 씻기를 섞어서 써요.`,
       scene:S=>{ const v=[0,1,2,3,4].map(i=>sim(i,S.how)), B=chart(v,{sp:90,w:60,d:60,y:60,unit:170,id:"cv",lag:50,tone:i=>i===S.iv?"sun":"acc"}), m=part("chemplant1Memb","mb",0,-160,{w:130,d:56,h:82,fm:"mix",pm:"clean",hs:.6,fo:.2+S.iv*.1,pt:FD.filter(a=>a[2]===0).slice(0,S.iv+1).map(([u,vv,k])=>[.3+u*.4,vv,k])});
         return {B:[m,...B],L:[...B.map((b,i)=>above(b,`${Math.round(v[i]*100)}%`,{tone:i===S.iv?"sun":"mute"})),...["2일","5일","10일","20일","안 닦음"].map((t,i)=>under(B[i],t,{dy:36}))],V:[[0,-200,0],[0,60,190]]}; }},
      {n:"압력과 전기",k:"직접 해보기",h:"전기와 막 중 무엇을 아낄까요",legend:"시간당 100㎥의 마실 물을 만드는 가상의 공장이에요.",
       b:`<p>세 가지를 골라 전기를 가장 적게 쓰는 조합을 찾아요. <b>압력은 80bar를 넘기면 안 돼요.</b></p>`,
       c:S=>{ const o=elec(S.rr,S.ed,S.ar); return ctl(picks("회수율","rr",RCS.map(v=>v+"%"),S.rr)+picks("막 면적","ar",["작게","보통","넓게"],S.ar)+picks("에너지 회수 장치","ed",["없음","있음"],S.ed))+`<p>압력 <b>${r1(o.dp)}bar</b>, 전기 <b>${r1(o.e)}kWh/㎥</b>. ${o.ok?(S.ed?"버릴 힘을 되찾아 전기가 줄었어요.":"버리는 힘이 커서 전기가 많이 들어요."):"80bar를 넘어 막이 못 견뎌요!"}</p>`; },
       scene:S=>{ const o=elec(S.rr,S.ed,S.ar), p=part("hub","pp",-270,0,{w:90,d:80,h:34,icon:"bolt",m:"violet"}), m=part("chemplant1Memb","mb",-50,0,{w:150,d:64,h:92,fm:"brine",pm:"clean",hs:.12,st:o.ok?"ok":"bad",pt:[...SALT,...WATER.map(([u,vv,k])=>[.6+u*.8,1-vv*.8,k])]}), t=part("chemplant1Tank","tk",210,0,{w:76,d:76,h:100,lv:.6,lm:"water"}), e=part("chip","ed",90,125,{w:80,d:80,h:30,icon:"loop",m:S.ed?"sun":"off",st:S.ed?"ok":"off"});
         return {B:[p,m,t,e],W:[{p:[[-222,0,2],[-140,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",3)},{p:[[92,0,2],[166,0,2]],tone:"road",arrow:1,flow:go2(2,"acc",2)},{p:[[10,40,2],[10,125,2],[46,125,2]],tone:"road",arrow:1,flow:go2(2,"sun",2)}],L:[above(p,`${r1(o.dp)}bar`,{tone:o.ok?"sun":"bad"}),above(m,`막 ${num(AREAS[S.ar])}㎡`,{tone:"mute",dy:-34}),under(t,"마실 물 100㎥/h"),under(e,S.ed?"에너지 회수":"회수 없음",{tone:S.ed?"sun":"mute"}),under(p,"고압 펌프")],V:[[-270,0,0],[210,0,130],[90,125,0]]}; }}
    ]};
})();

/* ═════════ 물에 녹여서 걸러내기 ═════════ */
const ABSTOWER=(()=>{
  // 오염이 액체에 녹아 빠지는 비율(크렘저 식). A는 액체의 씻는 힘, N은 이론 단 수
  const phi=(A,N)=>Math.abs(A-1)<1e-6?N/(N+1):(Math.pow(A,N+1)-A)/(Math.pow(A,N+1)-1);
  const mm=(T,P)=>Math.exp(.03*(T-20))/P, HET=[.5,.9,3], KG=[40,.02], YIN=2000, GOAL=100;
  const r1=v=>String(Math.round(v*10)/10), p1=v=>r1(v*100)+"%", tg=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o});
  const tw=(o={})=>part("chemplant1Tower","ab",0,0,{w:76,d:76,h:230,...o});
  const wires=(cx,cy,remain,o={})=>{ const co=o.co, bad=remain>.3?"bad":"green";
    return [{p:co?[[cx-190,cy,214],[cx-44,cy,214]]:[[cx-190,cy,19],[cx-44,cy,19]],tone:"road",arrow:1,flow:go2(2,"bad",3)},{p:[[cx-190,cy,192],[cx-44,cy,192]],tone:"road",arrow:1,flow:go2(2.4,"acc",2)},
      {p:co?[[cx+44,cy,19],[cx+190,cy,19]]:[[cx,cy,232],[cx,cy,262],[cx+190,cy,262]],tone:"road",arrow:1,flow:go2(2,bad,remain>.3?2:1)},{p:[[cx+44,cy,6],[cx+190,cy,6]],tone:"road",arrow:1,flow:go2(2.4,"sun",2)}]; };
  const names=(cx,cy,o={})=>[tg("gi",cx-130,cy,o.co?214:19,o.gi||"더러운 기체",{tone:"bad"}),tg("li",cx-130,cy,192,o.li||"씻는 액체",{dy:o.co?32:-26}),tg("go",cx+130,cy,o.co?19:262,o.go||"깨끗해진 기체",{tone:"ok",dy:o.co?-26:-26}),tg("lo",cx+130,cy,6,o.lo||"오염을 녹인 액체",{tone:"sun",dy:32})];
  const V=cx=>[[cx-190,0,0],[cx+190,0,270]];
  const stripRemain=(T,Pk)=>{ const S=.5*mm(T,Pk?.5:1), ps=phi(S,3); return {ps,S}; };
  // 씻는 탑과 빼내는 탑을 함께 돌릴 때 씻는 탑에서 나가는 기체의 남은 비율
  const loop=(ps)=>{ const A=1.5, f=phi(A,3), g=1/A, x0=(1-ps)*g*f/(1+(1-ps)*g*f); return {x0,remain:1-f*(1-x0)}; };
  return {id:"absorber",title:"물에 녹여서 걸러내기",sub:"기체 속 오염을 액체에 녹여 빼내고, 그 액체를 다시 깨끗하게 만들어요.",legend:EX,key:"흡수탑 채움재 헨리의 법칙 압력 온도 이산화황 탈거 재생",
    init:()=>({step:0,fl:1,tp:0,h:4,gs:0,pg:5,P:2,T:20,lg:6,hh:4,lq:0,ls:6,ts:60,pv:0}),
    goals:[["마주 보며 씻기",0],["채움판이 하는 일",1],["기체가 녹는 정도",2],["압력과 온도의 영향",3],["깨끗해지는 정도 계산",4],["굴뚝 가스 씻기와 안전",5],["녹인 것을 다시 빼내기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const r=S.fl?1-phi(1.5,3):1-phi(1.5,1); return [["들어온 오염","100%",0],["남은 오염",p1(r),1]]; }
      if(s===1){ const N=S.h/2/HET[S.tp]; return [["탑 높이",r1(S.h/2)+"m",0],["이론 단",r1(N),1],["씻긴 정도",p1(phi(1.5,N)),1]]; }
      if(s===2){ const c=KG[S.gs]*S.pg/10; return [["기체 압력",r1(S.pg/10)+"기압",0],["녹은 양",c<.1?r1(c*1000)/1000+"g/L":r1(c)+"g/L",1]]; }
      if(s===3){ const m=mm(S.T,S.P/2); return [["m",r1(m),0],["씻긴 정도",p1(phi(1.5/m,3)),1]]; }
      if(s===4){ const A=S.lg/4, N=S.hh*2, f=phi(A,N); return [["씻는 힘 A",r1(A),0],["나가는 오염",r1(2*(1-f)*100)/100+"%",1],["씻긴 정도",p1(f),1]]; }
      if(s===5){ const m=S.lq?.05:2.5, A=S.ls/2/m, f=phi(A,4), y=YIN*(1-f); return [["나가는 SO₂",num(y)+"ppm",y<=GOAL?0:1],["목표","100ppm 이하",0]]; }
      const o=stripRemain(S.ts,S.pv), l=loop(o.ps); return [["빼낸 비율",p1(o.ps),0],["씻은 정도",p1(1-l.remain),1]]; },
    steps:[
      {n:"마주 보기",k:"직접 해보기",h:"위로 가는 기체, 아래로 가는 액체",legend:"씻는 힘 A=1.5, 이론 단 3으로 계산한 가상 값이에요.",
       b:`<p>탑 아래에서 기체가 올라가고, 위에서 액체가 쏟아져요. 서로 <b>마주 보고</b> 지나며 기체 속 오염을 액체에 녹여요.</p>`,
       c:S=>{ const r=S.fl?1-phi(1.5,3):1-phi(1.5,1); return ctl(picks("두 흐름","fl",["같은 방향","마주 보기"],S.fl))+`<p>${S.fl?`위로 갈수록 점점 깨끗한 액체를 만나서 오염이 <b>${p1(r)}</b>만 남아요.`:`기체와 액체가 한 번 만나고 끝나는 셈이라 오염이 <b>${p1(r)}</b>나 남아요.`}</p>`; },
       r:`마주 보는 흐름은 증류탑과 열교환기에서도 써요. 끝까지 가장 깨끗한 액체가 가장 깨끗한 기체를 만나게 해요.`,
       scene:S=>{ const r=S.fl?1-phi(1.5,3):1-phi(1.5,1), t=tw({pk:3,g0:S.fl?1:r,g1:S.fl?r:1,wet:.75,sp:.4});
         return {B:[t],W:wires(0,0,r,{co:!S.fl}),L:names(0,0,{co:!S.fl,go:`남은 오염 ${p1(r)}`}),V:V(0)}; }},
      {n:"채움판",k:"직접 해보기",h:"탑 안에서 기체와 액체가 만나요",legend:"채움재 한 단의 높이는 가상 값이에요.",
       b:`<p>탑 안의 <b>채움재</b>는 액체를 얇게 펴서 기체와 닿는 면을 넓혀요. 높이를 올리면 만나는 횟수(단 수)가 늘어요.</p>`,
       c:S=>{ const hm=S.h/2, N=hm/HET[S.tp]; return ctl(picks("속 구조","tp",["채움재","접시","빈 탑"],S.tp)+range("탑 높이","h",S.h,1,12,1,r1(hm)+"m","낮게","높게"))+`<p>${r1(hm)}m ÷ ${HET[S.tp]}m = <b>${r1(N)}단</b>이라서 오염의 <b>${p1(phi(1.5,N))}</b>가 씻겨요. ${S.tp===2?"비어 있으면 닿는 면이 좁아 높여도 덜 씻겨요.":N>5?"단이 많아질수록 늘어나는 효과가 작아져요.":""}</p>`; },
       r:`채움이 촘촘할수록 기체가 지나가기 어려워 압력이 떨어져요. 그만큼 송풍기 전기가 더 들어요.`,
       scene:S=>{ const hm=S.h/2, N=hm/HET[S.tp], r=1-phi(1.5,N), t=tw({tr:S.tp,pk:S.tp===2?0:Math.max(1,Math.min(8,Math.round(N))),g0:1,g1:r,wet:.75,sp:.4});
         return {B:[t],W:wires(0,0,r),L:names(0,0,{go:`남은 ${p1(r)}`}),V:V(0)}; }},
      {n:"녹는 정도",k:"직접 해보기",h:"잘 녹는 기체와 안 녹는 기체",legend:"녹는 양은 가상의 값이에요.",
       b:`<p>기체마다 물에 녹는 양이 달라요. 같은 기체라도 압력이 높을수록 많이 녹아요. 이걸 <b>헨리의 법칙</b>이라고 해요.</p>`,
       c:S=>{ const c=KG[S.gs]*S.pg/10; return ctl(picks("기체","gs",["잘 녹는 기체","잘 안 녹는 기체"],S.gs)+range("기체 압력","pg",S.pg,1,10,1,r1(S.pg/10)+"기압","낮게","높게"))+`<p>${KG[S.gs]} × ${r1(S.pg/10)} = 물 1L에 <b>${c<.1?r1(c*1000)/1000:r1(c)}g</b>이 녹아요. 압력이 두 배면 녹는 양도 두 배예요.</p>`; },
       r:`탄산음료 뚜껑을 열면 거품이 올라와요. 압력이 낮아져서 녹아 있던 이산화탄소가 빠져나오는 거예요.`,
       scene:S=>{ const c=KG[S.gs]*S.pg/10, ga=part("clock","ga",-250,0,{t:S.pg/10*.9+.05,w:84,d:84,h:100}), t=part("chemplant1Tank","tk",-60,0,{w:84,d:84,h:116,lv:.6,lm:c>8?"mix":"water"}), b=part("bar","dv",160,0,{w:64,d:64,h:Math.max(3,c/40*150),m:"sun",grow:1});
         return {B:[ga,t,b],L:[above(ga,`${r1(S.pg/10)}기압`,{tone:"sun"}),under(ga,KG[S.gs]>1?"잘 녹는 기체":"안 녹는 기체"),under(t,"물 1L"),above(b,`${c<.1?r1(c*1000)/1000:r1(c)}g`,{tone:"sun"}),under(b,"녹은 양")],V:[[-250,0,0],[160,0,170]]}; }},
      {n:"압력과 온도",k:"직접 해보기",h:"세게 누르고 식히면 더 잘 녹아요",legend:"씻는 힘을 정하는 값 m은 가상의 식으로 계산했어요.",
       b:`<p>기체를 더 많이 녹이려면 압력을 올리고 온도를 내려요. 뜨거워지면 녹았던 기체가 도로 빠져나와요.</p>`,
       c:S=>{ const P=S.P/2, m=mm(S.T,P), A=1.5/m, f=phi(A,3); return ctl(range("탑 압력","P",S.P,2,10,1,r1(P)+"기압","1기압","5기압")+range("온도","T",S.T,10,60,5,S.T+"°C","차갑게","뜨겁게"))+`<p>잘 안 녹는 정도 m = <b>${r1(m)}</b>, 씻는 힘 A = ${r1(A)}. 오염의 <b>${p1(f)}</b>가 씻겨요.</p>`; },
       r:`압력을 올리려면 압축기가, 식히려면 냉각 설비가 필요해요. 씻는 힘과 그 값을 함께 따져요.`,
       scene:S=>{ const P=S.P/2, m=mm(S.T,P), r=1-phi(1.5/m,3), ga=part("clock","ga",-260,0,{t:S.P/10*.9+.05,w:84,d:84,h:100}), th=part("bar","th",250,0,{w:44,d:44,h:S.T*2.2,m:S.T>40?"bad":"acc",grow:1}), t=tw({pk:3,g0:1,g1:r,wet:.75,sp:.4});
         return {B:[ga,t,th],W:[{p:[[-190,0,19],[-44,0,19]],tone:"road",arrow:1,flow:go2(2,"bad",3)},{p:[[0,0,232],[0,0,262],[130,0,262]],tone:"road",arrow:1,flow:go2(2,r>.3?"bad":"green",1)}],L:[above(ga,`${r1(P)}기압`,{tone:"sun"}),under(ga,"압력"),above(th,`${S.T}°C`,{tone:"sun"}),under(th,"온도"),tg("go",100,0,262,`남은 ${p1(r)}`,{tone:r>.3?"bad":"ok"})],V:[[-260,0,0],[250,0,270]]}; }},
      {n:"씻긴 정도",k:"직접 해보기",h:"액체를 얼마나, 탑을 얼마나 높게",legend:"가상의 숫자를 넣어 실제로 계산한 값이에요.",
       b:`<p>탑이 높고 액체가 많을수록 깨끗해져요. 액체가 모자라면 높여도 한계가 있어요. 처음 오염은 2%예요.</p>`,
       c:S=>{ const A=S.lg/4, N=S.hh*2, f=phi(A,N), out=2*(1-f); return ctl(range("액체 양","lg",S.lg,2,12,1,"A = "+r1(A),"적게","많이")+range("탑 높이","hh",S.hh,1,6,1,S.hh+"m","낮게","높게"))+`<p>A ${r1(A)}, ${N}단이라 나가는 오염은 <b>${r1(out*100)/100}%</b>예요. ${A<1?`A가 1보다 작으면 최대 <b>${p1(A)}</b>까지만 씻겨요.`:out<=.2?"목표(0.2% 이하)를 지켰어요!":"목표(0.2% 이하)에 못 미쳐요."}</p>`; },
       r:`물이 많을수록 녹인 물을 처리하는 일도 커져서 탑 높이와 균형을 맞춰요.`,
       scene:S=>{ const A=S.lg/4, N=S.hh*2, f=phi(A,N), r=1-f, t=tw({pk:Math.min(8,N),g0:1,g1:r,wet:Math.min(1,.3+A*.4),sp:.4});
         return {B:[t],W:wires(0,0,r),L:names(0,0,{gi:"오염 2%",go:`${r1(2*r*100)/100}%`,li:`A ${r1(A)}`}),V:V(0)}; }},
      {n:"굴뚝 가스",k:"직접 해보기",h:"연기 속 이산화황을 씻어요",legend:"가스 농도와 씻는 힘은 가상의 값이에요.",
       b:`<p>석탄이나 기름을 태운 가스에는 <b>이산화황</b>이 섞여 있어요. 눈과 목을 자극하는 가스라 굴뚝으로 그냥 내보내지 않고 씻어요.</p>`,
       c:S=>{ const m=S.lq?.05:2.5, A=S.ls/2/m, f=phi(A,4), y=YIN*(1-f); return ctl(picks("씻는 액체","lq",["물만","물 + 석회석 가루"],S.lq)+range("액체 양","ls",S.ls,2,8,1,r1(S.ls/2),"적게","많이"))+`<p>나가는 이산화황은 <b>${num(y)}ppm</b>${y<=GOAL?"으로 목표(100ppm)를 지켜요.":"이라 목표(100ppm)를 못 지켜요."} ${S.lq?"석회석이 반응해 석고로 굳어요.":"물만으로는 모자라요."}</p>`; },
       r:`일하는 사람은 가스 농도 경보기를 달고 환기하며 보호구를 써요. 굴뚝에는 농도를 재는 장치를 달아 늘 확인해요.`,
       scene:S=>{ const m=S.lq?.05:2.5, A=S.ls/2/m, f=phi(A,4), r=1-f, y=YIN*r, t=tw({pk:4,g0:1,g1:r,wet:.8,sp:.4,lm:S.lq?"mix":"water"}), b=part("tower","bo",-300,0,{w:80,d:70,h:110,icon:"bolt"}), c={id:"ch",...CYL,x:230,y:-20,z:0,w:40,d:40,h:240,tone:"dark"};
         return {B:[b,t,c],W:[{p:[[-260,0,19],[-44,0,19]],tone:"road",arrow:1,flow:go2(2,"bad",3)},{p:[[0,0,232],[0,0,262],[250,0,262],[250,0,246]],tone:"road",arrow:1,flow:go2(2,y>GOAL?"bad":"green",1)}],L:[above(b,"보일러"),tg("gi",-150,0,19,"이산화황 2,000ppm",{tone:"bad",dy:-26}),tg("go",120,0,262,`${num(y)}ppm`,{tone:y>GOAL?"bad":"ok"}),under(t,S.lq?"석회석 씻기":"물 씻기",{tone:"mute"}),above(c,"굴뚝",{dy:-26})],V:[[-300,0,0],[250,0,270]]}; }},
      {n:"다시 빼내기",k:"직접 해보기",h:"녹인 것을 빼야 액체를 또 써요",legend:"탑 단 수와 흐르는 양은 가상의 값이에요.",
       b:`<p>녹인 오염을 <b>다시 빼내면</b> 액체를 되돌려 쓸 수 있어요. 데우거나 압력을 낮추면 녹은 기체가 도로 나와요.</p>`,
       c:S=>{ const o=stripRemain(S.ts,S.pv), l=loop(o.ps); return ctl(range("빼내는 탑 온도","ts",S.ts,20,100,10,S.ts+"°C","차갑게","뜨겁게")+picks("빼내는 탑 압력","pv",["1기압","0.5기압"],S.pv))+`<p>녹은 오염의 <b>${p1(o.ps)}</b>를 빼냈어요. 되돌린 액체에 ${p1(l.x0)}가 남아서 씻는 탑은 <b>${p1(1-l.remain)}</b>를 씻어요.</p>`; },
       r:`빼낸 오염 가스는 모아서 따로 처리해요. 가열에 드는 열이 이 방식의 가장 큰 비용이에요.`,
       scene:S=>{ const o=stripRemain(S.ts,S.pv), l=loop(o.ps), a=part("chemplant1Tower","ab",-190,0,{w:76,d:76,h:230,pk:3,g0:1,g1:l.remain,wet:.75,sp:.4}), s=part("chemplant1Tower","st",190,0,{w:76,d:76,h:230,pk:3,g0:0,g1:o.ps,wet:.75,sp:.4,hot:S.ts>60?2:1,lm:"mix"});
         return {B:[a,s],W:[{p:[[-146,0,6],[0,0,6],[0,0,192],[146,0,192]],tone:"road",arrow:1,flow:go2(2,"sun",2)},{p:[[-380,0,19],[-234,0,19]],tone:"road",arrow:1,flow:go2(2,"bad",3)}],A:[{id:"lp",from:"st",to:"ab",w:.1}],L:[above(a,"씻는 탑",{dy:-60}),above(s,`빼내는 탑 ${S.ts}°C`,{tone:"sun",dy:-60}),tg("gl",-320,0,19,"더러운 기체",{tone:"bad"}),tg("ld",-30,0,192,"녹인 액체",{tone:"sun"}),tg("rt",0,0,380,`되돌린 액체 ${p1(l.x0)}`,{tone:"mute",dy:-10})],V:[[-380,0,0],[190,0,270]]}; }}
    ]};
})();

/* ═════════ 식혀서 알갱이로 ═════════ */
const CRYSTL=(()=>{
  const TT=[0,10,20,30,40,50,60,70,80], SEEDS=[0,.2,1,5];
  const s=T=>30*Math.exp(Math.log(174/30)/80*T), M=Math.round(s(80)-s(20));   // 물 100g에 녹는 양(g). 가상의 물질 X
  const r1=v=>String(Math.round(v*10)/10), tg=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o});
  const size=c=>1.5*Math.pow(c,-.4), seeded=ms=>.2*Math.pow((M+ms)/ms,1/3), crit=ms=>ms?1.5+3*Math.sqrt(ms):1;
  const stage=sd=>({L:sd?seeded(SEEDS[sd]):size(10),sp:sd?.08:.4});
  // 알갱이 모음: L 평균 크기(mm), spread 들쭉날쭉한 정도, fines 아주 작은 알갱이 비율
  const grains=(L,spread,n,px,py,fines=0)=>{ const r=rng(7); return seq(n,i=>{ const k=1+(r()*2-1)*spread, w=Math.min(30,Math.max(5,(7+L*15)*k*(r()<fines?.35:1))); return {id:"g"+i,x:px-140+(i%8)*35+(r()-.5)*5,y:py-80+Math.floor(i/8)*32+(r()-.5)*5,z:10,w,d:w,h:w*.85,tone:"",delay:i*8}; }); };
  const pad=(px,py)=>part("pad","pd",px,py,{w:300,d:170,h:10});
  const wash=(W)=>{ const Wc=M*.2/.8, imp=Wc*.02*Math.exp(-W/Wc), loss=W*.14, pure=100*(1-imp/(M-loss)); return {imp,loss,pure,Wc}; };
  const left=(t2,e)=>s(t2)*(100*(1-e/100))/100;
  return {id:"crystallizer",title:"식혀서 알갱이로",sub:"뜨거운 용액을 식히면 못 녹은 것이 알갱이가 되어 나와요.",legend:EX,key:"결정화 용해도 곡선 과포화 씨앗 걸러서 말리기 수득률",
    init:()=>({step:0,t:80,t1:80,t2:20,c:5,sd:2,st:0,w:30,e:0,sk:2,cr:3}),
    goals:[["식으면 줄어드는 용해도",0],["곡선에서 얻는 양 읽기",1],["천천히 식히면 큰 알갱이",2],["씨앗의 효과",3],["걸러서 말리기",4],["얻는 비율 계산",5],["알갱이 크기 고르기",6]],
    hud:S=>{ const st=S.step;
      if(st===0) return [["온도",S.t+"°C",0],["녹는 한계",r1(s(S.t))+"g",1],["나온 알갱이",r1(Math.max(0,s(80)-s(S.t)))+"g",1]];
      if(st===1){ const t2=Math.min(S.t2,S.t1-10); return [["식히기",S.t1+" → "+t2+"°C",0],["얻는 알갱이",r1(s(S.t1)-s(t2))+"g",1]]; }
      if(st===2){ const L=size(S.c); return [["식히는 속도",S.c+"°C/시간",0],["알갱이",r1(L)+"mm",1],["걸리는 시간",r1(60/S.c)+"시간",1]]; }
      if(st===3){ const a=stage(S.sd); return [["씨앗",SEEDS[S.sd]?SEEDS[S.sd]+"g":"없음",0],["알갱이",r1(a.L)+"mm",1],["고르기",a.sp>.2?"들쭉날쭉":"고르게",1]]; }
      if(st===4){ const w=wash(S.st>=2?S.w:0); return [["단계",["섞인 상태","걸러낸 뒤","씻은 뒤","말린 뒤"][S.st],0],["순도",r1(w.pure)+"%",1]]; }
      if(st===5){ const t2=S.t2, got=s(80)-left(t2,S.e); return [["얻은 양",r1(got)+"g",1],["얻은 비율",r1(got/s(80)*100)+"%",1]]; }
      const ms=SEEDS[S.sk], L=ms?seeded(ms):size(S.cr), fn=Math.max(0,Math.min(1,(S.cr-crit(ms))/crit(ms))); return [["크기",r1(L)+"mm",L>=.8&&L<=1.2?0:1],["아주 작은 것",Math.round(fn*100)+"%",fn<=.1?0:1],["시간",r1(60/S.cr)+"시간",60/S.cr<=24?0:1]]; },
    steps:[
      {n:"식히기",k:"직접 해보기",h:"식으면 녹을 수 있는 양이 줄어요",legend:"가상의 물질 X로 계산한 값이에요. 설탕처럼 식으면 덜 녹는 물질이에요.",
       b:`<p>80°C 물 100g에는 물질 X가 174g까지 녹아요. 식히면 녹을 수 있는 양이 줄어서, 못 녹은 것이 <b>알갱이</b>로 나와요.</p>`,
       c:S=>{ const g=Math.max(0,s(80)-s(S.t)); return ctl(range("온도","t",S.t,0,80,10,S.t+"°C","차갑게","뜨겁게"))+`<p>${S.t}°C에서 녹는 한계는 <b>${r1(s(S.t))}g</b>이에요. 들어 있는 174g에서 한계를 뺀 <b>${r1(g)}g</b>이 알갱이로 나왔어요.</p>`; },
       r:`물질마다 달라요. 소금은 식혀도 녹는 양이 거의 그대로라서 이 방법으로는 잘 안 나와요.`,
       scene:S=>{ const g=Math.max(0,s(80)-s(S.t)), k=.85, t=part("chemplant1Tank","tk",-190,0,{w:90,d:90,h:124,lv:.55,lm:"mix",gr:Math.min(9,Math.round(g/16))}), a=part("bar","lim",40,0,{w:60,d:60,h:Math.max(4,s(S.t)*k),m:"acc",grow:1}), b=part("bar","has",190,0,{w:60,d:60,h:174*k,m:"sun",grow:1});
         return {B:[t,a,b],L:[above(t,`${S.t}°C`,{tone:"sun",dy:-40}),under(t,g>1?`알갱이 ${r1(g)}g`:"모두 녹아 있어요",{tone:g>1?"sun":"mute"}),above(a,`${r1(s(S.t))}g`),under(a,"녹는 한계"),above(b,"174g",{tone:"mute"}),under(b,"들어 있는 양")],V:[[-190,0,0],[190,0,200]]}; }},
      {n:"곡선 읽기",k:"직접 해보기",h:"곡선에서 알갱이 양을 읽어요",legend:"가상의 곡선에서 읽은 값이에요. 물 100g 기준이에요.",
       b:`<p>온도마다 녹는 한계를 이은 선이 <b>용해도 곡선</b>이에요. 시작 온도의 값에서 끝 온도의 값을 빼면 나오는 알갱이 양이에요.</p>`,
       c:S=>{ const t2=Math.min(S.t2,S.t1-10), y=s(S.t1)-s(t2); return ctl(range("시작 온도","t1",S.t1,30,80,10,S.t1+"°C","30°C","80°C")+range("끝 온도","t2",t2,0,S.t1-10,10,t2+"°C","0°C",(S.t1-10)+"°C"))+`<p>${r1(s(S.t1))} − ${r1(s(t2))} = <b>${r1(y)}g</b>. 시작에 녹아 있던 양의 ${r1(y/s(S.t1)*100)}%가 알갱이가 돼요.</p>`; },
       r:`곡선이 가파른 물질일수록 조금만 식혀도 알갱이가 많이 나와요. 곡선이 평평하면 졸여서 물을 날려야 해요.`,
       scene:S=>{ const t2=Math.min(S.t2,S.t1-10), B=chart(TT.map(s),{sp:66,w:46,d:56,unit:.9,id:"cu",lag:20,tone:i=>TT[i]===S.t1?"sun":TT[i]===t2?"green":"acc"}), i1=TT.indexOf(S.t1), i2=TT.indexOf(t2);
         return {B,L:[above(B[i1],`${S.t1}°C ${r1(s(S.t1))}g`,{tone:"sun"}),under(B[i2],`${t2}°C ${r1(s(t2))}g`,{tone:"ok",dy:30})],V:[[0,0,170]]}; }},
      {n:"천천히 식히기",k:"직접 해보기",h:"서두르면 잔 알갱이만 생겨요",legend:"식히는 속도와 크기의 관계는 가상의 식이에요.",
       b:`<p>빨리 식히면 알갱이가 한꺼번에 많이 생겨서 <b>작아요</b>. 천천히 식히면 생긴 알갱이가 <b>커져요</b>. 대신 시간이 오래 걸려요.</p>`,
       c:S=>{ const L=size(S.c); return ctl(range("식히는 속도","c",S.c,1,20,1,S.c+"°C/시간","천천히","빨리"))+`<p>80°C에서 20°C까지 <b>${r1(60/S.c)}시간</b>이 걸리고, 알갱이는 평균 <b>${r1(L)}mm</b>예요.</p>`; },
       r:`크기가 작으면 걸러내기 어렵고 말리기도 힘들어요. 그래서 하루쯤 걸려도 천천히 식히는 일이 많아요.`,
       scene:S=>{ const L=size(S.c), n=Math.min(40,Math.round(4*Math.pow(1.5/L,3))), t=part("chemplant1Tank","tk",-230,0,{w:84,d:84,h:116,lv:.5,lm:"mix",gr:5});
         return {B:[t,pad(70,0),...grains(L,.12,n,70,0)],W:[{...link(t,pad(70,0),{gap:12,z:2}),flow:go2(2,"sun",2)}],L:[under(t,`${S.c}°C/시간`,{tone:"sun"}),above(pad(70,0),`평균 ${r1(L)}mm · ${n}${n>=40?"개 이상":"개"}`,{tone:"sun",dy:-26}),under(pad(70,0),"쏟아낸 알갱이",{tone:"mute"})],V:[[-230,0,0],[220,0,120]]}; }},
      {n:"씨앗",k:"직접 해보기",h:"씨앗 위에 알갱이를 키워요",legend:"식히는 속도는 시간당 10°C로 두고 가상의 식으로 계산했어요.",
       b:`<p>작은 알갱이(<b>씨앗</b>)를 미리 넣으면 새로 생기는 것보다 씨앗이 <b>자라요</b>. 씨앗 수만큼 알갱이가 생겨 크기가 고르게 돼요.</p>`,
       c:S=>{ const a=stage(S.sd); return ctl(picks("씨앗","sd",["없음","0.2g","1g","5g"],S.sd))+`<p>${S.sd?`씨앗 ${SEEDS[S.sd]}g 위에 ${M}g이 붙어서 알갱이가 평균 <b>${r1(a.L)}mm</b>로 고르게 커요. 씨앗이 많으면 알갱이가 작아져요.`:`씨앗이 없으면 아무 데서나 알갱이가 생겨 <b>크기가 들쭉날쭉</b>해요. 평균은 ${r1(a.L)}mm예요.`}</p>`; },
       r:`씨앗은 알갱이가 막 생길 만큼만 식었을 때 넣어요. 너무 식은 뒤에 넣으면 그새 새 알갱이가 생겨요.`,
       scene:S=>{ const a=stage(S.sd), n=Math.min(40,Math.max(3,Math.round(8/Math.pow(a.L,3)))), t=part("chemplant1Tank","tk",-230,0,{w:84,d:84,h:116,lv:.5,lm:"mix",gr:S.sd?3:1});
         return {B:[t,pad(70,0),...grains(a.L,a.sp,n,70,0)],W:[{...link(t,pad(70,0),{gap:12,z:2}),flow:go2(2,"sun",2)}],L:[under(t,SEEDS[S.sd]?`씨앗 ${SEEDS[S.sd]}g`:"씨앗 없음",{tone:"sun"}),above(pad(70,0),`평균 ${r1(a.L)}mm`,{tone:"sun",dy:-26}),under(pad(70,0),a.sp>.2?"들쭉날쭉":"고르게",{tone:"mute"})],V:[[-230,0,0],[220,0,120]]}; }},
      {n:"거르고 말리기",k:"직접 해보기",h:"알갱이를 걸러 씻고 말려요",legend:"가상의 숫자를 넣어 실제로 계산한 값이에요.",
       b:`<p>걸러낸 알갱이 겉에는 불순물이 섞인 물기가 남아요. 깨끗한 물로 <b>씻고</b> 말려서 마무리해요.</p>`,
       c:S=>{ const w=wash(S.st>=2?S.w:0), mo=[44,20,20,.5][S.st], tx=[`알갱이 ${M}g이 물 100g에 떠 있어요.`,`알갱이에 물 ${r1(w.Wc)}g이 붙어 순도는 ${r1(wash(0).pure)}%예요.`,`불순물 ${r1(w.imp)}g, 녹은 알갱이 ${r1(w.loss)}g이에요.`,`순도 <b>${r1(w.pure)}%</b>, 알갱이 ${r1(M-w.loss)}g이에요.`][S.st]; return ctl(picks("단계","st",["섞인 상태","걸러낸 뒤","씻은 뒤","말린 뒤"],S.st)+(S.st>=2?range("씻는 물","w",S.w,0,60,10,S.w+"g","안 씻음","많이"):""))+`<p>물기 ${mo}%. ${tx}</p>`; },
       r:`씻는 물이 많으면 알갱이가 녹아요. 차가운 물을 조금씩 쓰는 게 좋아요.`,
       scene:S=>{ const w=wash(S.st>=2?S.w:0), a=part("chemplant1Tank","tk",-250,0,{w:80,d:80,h:112,lv:.6,lm:"mix",gr:6,st:S.st===0?"ok":"off"}), f=part("belt","fl",0,0,{w:190,d:60,h:34}), d=part("hub","dr",230,0,{w:90,d:80,h:34,icon:"bolt",m:S.st===3?"bad":"off"}), on=[a,f,f,d][S.st];
         return {B:[a,f,d],W:[{...link(a,f,{gap:14,z:2}),flow:S.st<2?go2(2,"sun",2):null},{...link(f,d,{gap:14,z:2}),flow:S.st>1?go2(2,"sun",2):null}],L:[under(a,"식힌 통"),under(f,"거르는 벨트"),under(d,"건조기"),above(on,[`물기 44%`,`물기 20% · 순도 ${r1(w.pure)}%`,`씻는 물 ${S.w}g · 순도 ${r1(w.pure)}%`,"물기 0.5%"][S.st],{tone:"sun",dy:-60}),...(on===f?[]:[above(f,`순도 ${r1(w.pure)}%`,{tone:"mute",dy:-26,id:"pu"})])],V:[[-250,0,0],[230,0,120]]}; }},
      {n:"남는 양",k:"직접 해보기",h:"물에 남은 것은 얼마일까요",legend:"가상의 곡선과 숫자로 계산한 값이에요.",
       b:`<p>다 식혀도 물에는 그 온도의 <b>한계만큼</b> 녹아 있어요. 더 얻으려면 더 식히거나, 물을 날려서 한계 양을 줄여요.</p>`,
       c:S=>{ const L=left(S.t2,S.e), got=s(80)-L; return ctl(range("끝 온도","t2",S.t2,0,60,10,S.t2+"°C","0°C","60°C")+range("미리 날린 물","e",S.e,0,40,10,S.e+"%","안 날림","40%"))+`<p>물에 남는 양 <b>${r1(L)}g</b>. 얻은 알갱이는 174 − ${r1(L)} = <b>${r1(got)}g</b>(${r1(got/174*100)}%)예요.</p>`; },
       r:`남은 물(모액)은 버리지 않고 다시 뜨겁게 데워 새 용액에 섞기도 해요. 그러면 거의 버리는 양이 없어요.`,
       scene:S=>{ const L=left(S.t2,S.e), got=s(80)-L, k=.8, t=part("chemplant1Tank","tk",-200,0,{w:84,d:84,h:116,lv:.5*(1-S.e/100)+.1,lm:"mix",gr:Math.min(9,Math.round(got/16))}), a=part("bar","gt",20,0,{w:60,d:60,h:Math.max(3,got*k),m:"sun",grow:1}), b=part("bar","lf",150,0,{w:60,d:60,h:Math.max(3,L*k),m:"acc",grow:1});
         return {B:[t,a,b],L:[above(a,`${r1(got)}g`,{tone:"sun"}),under(a,"얻은 알갱이"),above(b,`${r1(L)}g`),under(b,"물에 남은 양"),under(t,S.e?`물 ${S.e}% 날림`:"물 그대로",{tone:"mute"})],V:[[-200,0,0],[150,0,160]]}; }},
      {n:"크기 고르기",k:"직접 해보기",h:"목표 크기를 맞춰 보세요",legend:"식히는 속도와 씨앗의 효과는 가상의 식으로 계산했어요.",
       b:`<p>손님이 <b>0.8~1.2mm</b> 알갱이를 원해요. 아주 작은 가루는 10% 이하, 하루(24시간) 안에 끝내야 해요. 씨앗과 속도를 골라 봐요.</p>`,
       c:S=>{ const ms=SEEDS[S.sk], L=ms?seeded(ms):size(S.cr), fn=Math.max(0,Math.min(1,(S.cr-crit(ms))/crit(ms))), h=60/S.cr, ok=L>=.8&&L<=1.2&&fn<=.1&&h<=24; return ctl(picks("씨앗","sk",["없음","0.2g","1g","5g"],S.sk)+range("식히는 속도","cr",S.cr,1,20,1,S.cr+"°C/시간","천천히","빨리"))+`<p>크기 <b>${r1(L)}mm</b>, 아주 작은 가루 <b>${Math.round(fn*100)}%</b>, <b>${r1(h)}시간</b>. ${ok?"모두 맞췄어요!":L<.8?"알갱이가 너무 작아요.":L>1.2?"알갱이가 너무 커요.":fn>.1?"빨리 식혀서 잔 가루가 생겼어요.":"시간이 24시간을 넘어요."}</p>`; },
       r:`크기와 시간, 가루의 양을 한꺼번에 맞추는 게 실제 일이에요. 한쪽을 좋게 하면 다른 쪽이 나빠져요.`,
       scene:S=>{ const ms=SEEDS[S.sk], L=ms?seeded(ms):size(S.cr), fn=Math.max(0,Math.min(1,(S.cr-crit(ms))/crit(ms))), n=Math.min(40,Math.max(3,Math.round(8/Math.pow(L,3)))), h=60/S.cr, ok=L>=.8&&L<=1.2&&fn<=.1&&h<=24;
         return {B:[pad(0,0),...grains(L,ms?.08:.4,n,0,0,fn)],L:[above(pad(0,0),ok?"목표를 맞췄어요!":`평균 ${r1(L)}mm`,{tone:ok?"ok":"sun",dy:-26}),under(pad(0,0),`${r1(h)}시간 · 가루 ${Math.round(fn*100)}%`,{tone:"mute"})],V:[[0,0,60]]}; }}
    ]};
})();

/* ═════════ 끓는점으로 나누기: 단계 더하기 ═════════ */
{
  const eq=(a,x)=>a*x/(1+(a-1)*x), R=4, share=v=>Math.round(v*100)+"%", r1=v=>String(Math.round(v*10)/10);
  const drum=(id,x,y,z,d,h,tone)=>({id,...CYL,x:x-d/2,y:y-d/2,z,w:d,d,h,tone}), tag=(id,x,y,z,text,dy=0,tone="")=>({id,x,y,z,text,dy,tone});
  // keep.js와 같은 계단 방식(원료 50% 포화 액체, 제품 위 90%·아래 10%). 되돌림 R이 모자라면 null
  const stairs=(a,Rr)=>{ const join=(.5*Rr+.9)/(Rr+1); if(eq(a,.5)<=join+1e-9) return null; const rows=[]; let x=.1; do { const y=eq(a,x); rows.push(y); x=y<join?((Rr+1)*y+.1)/(Rr+2):((Rr+1)*y-.9)/Rr; } while(x<.9&&rows.length<60); return rows.length<60?rows.length:null; };
  const AL=[15,20,30,50,80], AA=[1.5,3,6];
  // 제품을 꺼내지 않고 전부 되돌릴 때, 접시마다 위로 올라가는 증기의 A 비율
  const total=(a,n)=>{ const v=[]; let x=.5; for(let i=0;i<n;i++){ v.push(eq(a,x)); x=v[i]; } return v; };
  more(KEEP["column"],{init:{al:30,nt:3,aa:1},goals:[["끓는점 차이와 단 수",0],["접시마다 달라지는 순도",1]],steps:[
    {n:"끓는점 차이",k:"직접 해보기",h:"차이가 작으면 단이 늘어요",legend:"원료 50%, 제품 90%와 10%, 되돌림 R=4로 계산한 가상의 짝이에요.",
     b:`<p>끓는점이 가까운 두 액체는 증기 속 비율이 잘 달라지지 않아요. 이때 상대 휘발도가 1에 가까워서 <b>단이 훨씬 많이</b> 필요해요.</p>`,
     c:S=>{ const a=S.al/10, N=stairs(a,R); return ctl(range("상대 휘발도","al",S.al,15,80,5,r1(a),"1.5 (가까움)","8 (멂)"))+`<p>상대 휘발도(α) ${r1(a)}이면 A 10%를 90%로 올리는 데 ${N?`<b>${N}단</b>`:"<b>60단도 모자라요</b>"}이 필요해요. 차이가 작을수록 단이 확 늘어요.</p>`; },
     r:`끓는점이 가까운 짝은 아주 키 큰 탑을 쓰거나 되돌림을 더 늘려요. 에너지도 그만큼 더 들어요.`,
     hud:S=>{ const a=S.al/10, N=stairs(a,R); return [["상대 휘발도",r1(a),0],["단 수",N?N+"단":"60단 넘음",1],["되돌림 R",R,0]]; },
     scene:S=>{ const a=S.al/10, N=stairs(a,R), n=N?Math.min(10,N):10, B=[],L=[]; for(let i=0;i<n;i++){ B.push(drum("tray"+i,-220,0,i*30,100,7,"dark"),drum("liq"+i,-220,0,i*30+7,88,15,"acc")); }
       const v=AL.map(x=>stairs(x/10,R)||60), bars=v.map((k,i)=>({id:"cb"+i,x:-30+i*84-31,y:-31,z:0,w:62,d:62,h:Math.max(6,k*5),tone:AL[i]===S.al?"sun":"acc",grow:1,delay:i*40}));
       L.push(tag("tw",-220,0,n*30+10,N?N+"단":"60단 넘음",-30,"sun"),...bars.map((b,i)=>({id:"cl"+i,x:b.x+31,y:b.y+31,z:b.h,dy:-26,text:v[i]>=60?"60+":String(v[i]),tone:AL[i]===S.al?"sun":"mute"})),...bars.map((b,i)=>({id:"cu"+i,x:b.x+31,y:b.y+31,z:0,dy:i%2?62:34,text:"α "+(AL[i]/10),tone:AL[i]===S.al?"sun":"mute"})));
       return {B:[...B,...bars],L,V:[[-220,0,330],[250,0,0]]}; }},
    {n:"접시마다",k:"직접 해보기",h:"접시마다 조금씩 더 순해져요",legend:"제품을 꺼내지 않고 전부 되돌릴 때를 가상의 짝으로 계산했어요.",
     b:`<p>제품을 꺼내지 않고 전부 되돌리면, 증기는 접시를 하나 지날 때마다 <b>조금씩 더 순해져요</b>. 접시를 늘리면서 증기 속 A를 따라가요.</p>`,
     c:S=>{ const a=AA[S.aa], v=total(a,S.nt); return ctl(picks("상대 휘발도","aa",AA.map(x=>String(x)),S.aa)+range("접시 수","nt",S.nt,1,8,1,S.nt+"개","1개","8개"))+`<p>접시 ${S.nt}개를 지나면 증기 속 A가 50%에서 <b>${share(v.at(-1))}</b>로 올라요. ${S.aa===0?"차이가 작으면 조금씩만 순해져요.":v.at(-1)>.95?"거의 순수한 A예요.":""}</p>`; },
     r:`제품을 안 꺼내는 이 상태가 가장 순하게 만드는 한도예요. 단 수의 최솟값을 어림할 때 써요.`,
     hud:S=>{ const v=total(AA[S.aa],S.nt); return [["접시",S.nt+"개",0],["증기 A",share(v.at(-1)),1]]; },
     scene:S=>{ const a=AA[S.aa], v=total(a,S.nt), B=[],L=[]; v.forEach((y,i)=>{ const x=i?v[i-1]:.5; B.push(drum("tray"+i,-60,0,i*34,100,7,"dark"),drum("liq"+i,-60,0,i*34+7,88,5+22*x,"acc")); const s=i%2?-1:1; L.push(tag("pv"+i,-60+s*130,-s*130,i*34+20,share(y),0,i===v.length-1?"sun":"mute")); });
       return {B,L:[...L,tag("tw",-60,0,v.length*34+8,"접시 "+S.nt+"개",-30)],W:[{p:[[-60,0,6],[-60,0,v.length*34+30]],tone:"acc thick",arrow:1,over:1}],V:[[-60,0,320],[-60,0,0],[160,0,0],[-280,0,0]]}; }}
  ]});
}
