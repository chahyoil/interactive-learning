"use strict";
/* ═════════ 5장 우리 곁의 원소 ═════════ */

/* 새 부품 셋 */
// 기체 병: mix=[[색,개수,둘이 붙은 분자면 1],…], seed 흩는 순서, water 1이면 물이 찬 병, dot 점 크기
ART.chem5Jar=(w,d,h,o)=>{ const r=rng(o.seed||7), k=o.dot||4.4, L=[], f=v=>v.toFixed(1), dot=(a,b,q,c)=>`<circle cx="${f(a)}" cy="${f(b)}" r="${f(q)}" style="fill:${c};stroke-width:1"/>`;
  for(const [c,n,two] of o.mix||[]) for(let i=0;i<n;i++){ const x=8+r()*(w-16), y=8+r()*(d-16), z=7+r()*(h-16), t=r()*6.283; L.push([x+y+z,c,x,y,z,two,t]); }
  L.sort((a,b)=>a[0]-b[0]); const wa=o.water?"rgba(110,175,235,":"rgba(185,215,238,";
  let s=pg([[0,0,0],[w,0,0],[w,d,0],[0,d,0]],wa+".35)")+pg([[0,0,0],[w,0,0],[w,0,h],[0,0,h]],wa+".2)",NOL)+pg([[0,0,0],[0,d,0],[0,d,h],[0,0,h]],wa+".2)",NOL);
  for(const [,c,x,y,z,two,t] of L){ const [a,b]=P(x,y,z); if(two){ const dx=Math.cos(t)*k*.8, dy=Math.sin(t)*k*.5; s+=dot(a-dx,b-dy,k,c)+dot(a+dx,b+dy,k,c); } else s+=dot(a,b,k*1.2,c); }
  return s+cube(0,0,0,w,d,h,["rgba(255,255,255,.1)",wa+".2)",wa+".28)"])+onT(w*.08,d*.1,w*.1,d*.8,h,"rgba(255,255,255,.35)")+line([[w*.92,d,h*.85],[w*.92,d,h*.2]],"rgba(255,255,255,.75)",3); };
SIZE.chem5Jar=[150,110,130];
// 금속판: el=Fe|Al|Cu|Ag|Au|Mg|St(스테인리스), rust 0~1 녹, tarn 0~1과 tc 겉색이 변함, film 0~1과 fc 겉의 막(crack 1 갈라짐, 2 들떠 떨어짐), drop 물방울 수, scr 1 긁힌 자국
ART.chem5Plate=(w,d,h,o)=>{ const M={Fe:["#dfe6ee","#a9b4c0","#7d8996"],Al:["#f5f8fb","#ccd5de","#a3aebb"],Cu:["#f0b996","#c67a4c","#96552f"],Au:["#ffe79a","#e0b02c","#a87c12"],Ag:["#ffffff","#c9d2dc","#9aa6b4"],Mg:["#eef2f6","#bcc5ce","#949fab"],St:["#f2f6fa","#bfcad6","#8f9dac"]}[o.el||"Fe"], r=rng(o.seed||3), RU=["#d99a72","#b0603a","#7f4022"];
  let s=cube(0,0,0,w,d,h,M)+onT(w*.1,d*.22,w*.55,d*.07,h,"rgba(255,255,255,.55)")+onT(w*.22,d*.4,w*.34,d*.05,h,"rgba(255,255,255,.35)");
  if(o.tarn){ const a=`class="n" opacity="${Math.min(.92,o.tarn).toFixed(2)}"`; s+=onT(0,0,w,d,h,o.tc||"#2b2b30",a)+onF(0,0,w,h,d,o.tc||"#2b2b30",a)+onR(0,0,d,h,w,o.tc||"#2b2b30",a); }
  if(o.scr) s+=line([[w*.14,d*.78,h],[w*.86,d*.22,h]],"#4d5560",3.4);
  const n=Math.round((o.rust||0)*18); for(let i=0;i<18;i++){ const x=w*(.1+r()*.8), y=d*(.12+r()*.76), q=r(); if(i>=n) continue; const rr=(5+q*9)*(.6+o.rust*.8); s+=disc(x,y,h,rr,i%3?RU[1]:RU[2],NOL)+disc(x+1,y+1,h,rr*.5,RU[0],NOL); }
  if(o.rust>.75) for(let i=0;i<4;i++) s+=cube(w*(.18+i*.19),d*(.3+(i%2)*.3),h,13,10,3,RU);
  for(const [u,v] of [[.25,.36],[.62,.62],[.8,.3],[.42,.78]].slice(0,o.drop||0)) s+=disc(w*u,d*v,h,9,"rgba(110,180,240,.8)")+disc(w*u-2,d*v-2,h+.5,3,"rgba(255,255,255,.9)",NOL);
  if(o.film){ const t=2+o.film*6, F=o.crack===2?RU:[o.fc||"rgba(160,210,255,.45)","rgba(140,190,240,.45)","rgba(120,170,225,.5)"];
    if(!o.crack) s+=cube(0,0,h,w,d,t,F);
    else { const tw=w/4, td=d/3; for(let i=0;i<4;i++) for(let j=0;j<3;j++){ const q=r(); if(o.crack===2&&q<.25) continue; const lift=o.crack===2?q*7:0, sh=o.crack===2?(q-.5)*8:0; s+=cube(i*tw+3+sh,j*td+3,h+lift,tw-(o.crack===2?6:8),td-(o.crack===2?6:8),t,F); } } }
  return s; };
SIZE.chem5Plate=[170,120,14];
// 사람 모양을 bands=[[색,몫],…]로 아래부터 채워요. kind:"plant"이면 화분에 심은 풀
ART.chem5Body=(w,d,h,o)=>{ const [a,b]=P(w/2,d/2,0), f=v=>v.toFixed(1);
  if(o.kind==="plant"){ let s=cyl(w/2,d/2,0,w*.32,h*.16,MAT.card); const top=b-h*.16; s+=`<path class="i" d="M${f(a)} ${f(top)}C${f(a-7)} ${f(top-h*.3)} ${f(a+7)} ${f(top-h*.5)} ${f(a)} ${f(b-h*.97)}" style="fill:none;stroke:#3b8152;stroke-width:5"/>`;
    for(const [k,sd] of [[.32,-1],[.46,1],[.6,-1],[.74,1],[.88,-1]]){ const y=b-h*k, x=a+sd*h*.1; s+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(h*.11)}" ry="${f(h*.045)}" transform="rotate(${sd*-24} ${f(x)} ${f(y)})" style="fill:#55a66d"/>`; } return s; }
  const H=h*.985, id="c5b"+(++ART.chem5Body.n), sh=st=>`<circle cx="${f(a)}" cy="${f(b-h*.9)}" r="${f(h*.085)}" style="${st}"/>`+[[-.035,.83,.07,.07,0],[-.13,.79,.26,.35,.05],[-.205,.775,.06,.33,.03],[.145,.775,.06,.33,.03],[-.12,.47,.105,.47,.035],[.015,.47,.105,.47,.035]].map(([x,y,ww,hh,rx])=>`<rect x="${f(a+x*h)}" y="${f(b-y*h)}" width="${f(ww*h)}" height="${f(hh*h)}" rx="${f(rx*h)}" style="${st}"/>`).join("");
  let s=sh("fill:var(--line-art,#1c3032);stroke:var(--line-art,#1c3032);stroke-width:7")+`<clipPath id="${id}">${sh("")}</clipPath><g clip-path="url(#${id})"><rect x="${f(a-h*.3)}" y="${f(b-h)}" width="${f(h*.6)}" height="${f(h)}" style="fill:#c8d3de"/>`; let cum=0;
  for(const [c,fr] of o.bands||[]){ s+=`<rect x="${f(a-h*.3)}" y="${f(b-(cum+fr)*H)}" width="${f(h*.6)}" height="${f(fr*H+.6)}" style="fill:${c}"/>`; cum+=fr; if(cum<.999) s+=`<path class="i" d="M${f(a-h*.3)} ${f(b-cum*H)}h${f(h*.6)}" style="stroke:rgba(255,255,255,.75);stroke-width:1.6"/>`; }
  return s+`<ellipse class="n" cx="${f(a-h*.03)}" cy="${f(b-h*.92)}" rx="${f(h*.03)}" ry="${f(h*.02)}" style="fill:#fff;opacity:.6"/></g>`; };
ART.chem5Body.n=0; SIZE.chem5Body=[100,70,250];
// 이 장에서 함께 쓰는 도우미
ART.chem5Jar.kit={
  at:(sx,sy)=>[sx/(2*C)+sy,sy-sx/(2*C)],
  f:(v,d=1)=>v.toLocaleString("ko-KR",{minimumFractionDigits:d,maximumFractionDigits:d}),
  f2:v=>v.toLocaleString("ko-KR",{maximumFractionDigits:2}),
  sup:s=>String(s).replace(/[-0-9]/g,c=>"⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]),
  kbig:v=>{ for(const [u,k] of [["해",1e20],["경",1e16],["조",1e12],["억",1e8],["만",1e4]]) if(v>=k) return num(v/k)+u; return num(v); },
  // 화면과 나란한 고리 모양으로 작은 공을 흩어요(불꽃, 별의 폭발)
  burst(id,cx,cy,z0,R,n,col,sz=22){ return seq(n,i=>{ const t=i/n*2*Math.PI, u=R*Math.cos(t)/(2*C); return part("atomO",id+i,cx+u,cy-u,{z:z0+R*Math.sin(t),w:sz,d:sz,h:sz*1.3,el:"X",c:typeof col==="function"?col(i):col,text:"",delay:i*18}); }); },
  tag:(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone}),
  // 두 부품 가운데를 곧게 잇는 화살표
  ray(a,b,o={}){ const ax=a.x+a.w/2, ay=a.y+a.d/2, bx=b.x+b.w/2, by=b.y+b.d/2, l=Math.hypot(bx-ax,by-ay)||1, ux=(bx-ax)/l, uy=(by-ay)/l, ka=(a.w+a.d)/4+12, kb=(b.w+b.d)/4+14; return {p:[[ax+ux*ka,ay+uy*ka,2],[bx-ux*kb,by-uy*kb,2]],tone:"road",arrow:1,...o}; }
};

/* ═════════ 1. 공기 속 원소 ═════════ */
const AIR=(()=>{
  const K=ART.chem5Jar.kit, fx=K.f, f2=K.f2;
  // 마른 공기: 이름, 식, 부피(=분자 수) %, 몰 질량 g/mol, 색, 두 원자 분자
  const GAS=[["질소","N₂",78.08,28.014,"#4a72dd",1],["산소","O₂",20.95,31.998,"#e0493a",1],["아르곤","Ar",0.93,39.948,"#63bccb",0],["이산화탄소","CO₂",0.042,44.009,"#434c58",0]];
  const SUMW=GAS.reduce((a,g)=>a+g[2]*g[3],0), MW=SUMW/100, MP=GAS.map(g=>g[2]*g[3]/SUMW*100), NS=[100,1000,10000];
  // 결합을 끊는 에너지 kJ/mol
  const BOND=[["N₂","N2",945,3],["O₂","O2",498,2],["H₂","H2",436,1],["Cl₂","Cl2",242,1]];
  const zone=o=>o<18?0:o<23.5?1:2;
  // 비활성 기체: 이름, 기호, 껍질, 공기 속 ppm, 쓰임
  const NOB=[["헬륨","He",[2],5.24,"풍선, MRI 식히기"],["네온","Ne",[2,8],18.18,"붉은 주황빛 간판"],["아르곤","Ar",[2,8,8],9340,"용접할 때 공기 막기"],["크립톤","Kr",[2,8,18,8],1.14,"사진기 섬광등"],["제논","Xe",[2,8,18,18,8],.087,"자동차 전조등, 우주선 엔진"]];
  const vol=p=>p>=1000?fx(p/1000,1)+"L":p>=1?fx(p,1)+"mL":fx(p,3)+"mL", ARS=NOB.reduce((a,g)=>a+g[3],0);
  const dF=c=>5.35*Math.log(c/280);
  // 하늘 꼭대기에서 날아가는 몫: 맥스웰 분포의 꼬리
  const ESC=[["수소 원자","H",1.008],["헬륨","He",4.003],["질소","N₂",28.014],["산소","O₂",31.998]], VE=11200;
  const vbar=(M,T)=>Math.sqrt(8*8.314*T/(Math.PI*M/1000)), lgTail=(M,T)=>{ const x=VE/Math.sqrt(2*8.314*T/(M/1000)), sp=Math.sqrt(Math.PI);
    if(x<3){ const t=1/(1+.3275911*x), e=t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))))*Math.exp(-x*x); return Math.log10(e+2*x/sp*Math.exp(-x*x)); }
    return (-x*x)/Math.LN10+Math.log10(2*x/sp+1/(x*sp)*(1-1/(2*x*x))); };
  const share=l=>l>-6?`100만 개 중 ${num(10**l*1e6)}개`:l>-14?`1조 개 중 ${f2(10**l*1e12)}개`:`사실상 0 (10${K.sup(Math.round(l))})`;
  return {id:"airgas",title:"공기 속 원소",sub:"숨 쉬는 공기는 여러 기체가 섞인 것이에요. 원소마다 하는 일이 달라요.",legend:SIM,key:"공기 질소 산소 아르곤 이산화탄소 오존 비활성 기체 온실 기체 헬륨 ppm",
    init:()=>({step:0,ni:0,mode:0,bi:0,o2:21,oz:0,du:300,ng:0,co:420,eg:1,tk:1000}),
    goals:[["공기를 이루는 기체",0],["질소와 산소의 성질",1],["오존과 비활성 기체",3],["열을 붙잡는 기체",5],["헬륨이 귀한 까닭",6]],
    hud:S=>{ const s=S.step; if(s===0){ const c=Math.round(NS[S.ni]*GAS[3][2]/100); return [["공기 1몰",fx(MW,2)+"g",0],["이산화탄소",`${c}개 / ${num(NS[S.ni])}개`,1]]; }
      if(s===1) return [["쪼개는 에너지",BOND[S.bi][2]+"kJ/mol",1],["결합",BOND[S.bi][3]+"겹",0]]; if(s===2) return [["산소",S.o2+"%",1],["상태",["모자람","알맞음","너무 많음"][zone(S.o2)],0]];
      if(s===3) return S.oz?[["주의보 기준","0.12ppm",1]]:[["모은 두께",fx(S.du/100,1)+"mm",1],["상태",S.du<220?"오존 구멍":"보통",0]];
      if(s===4) return [["공기 속",f2(NOB[S.ng][3])+"ppm",0],["공기 1m³ 속",vol(NOB[S.ng][3]),1]]; if(s===5) return [["이산화탄소",S.co+"ppm",0],["더 붙잡는 열",fx(dF(S.co),2)+"W/m²",1]];
      const g=ESC[S.eg]; return [["평균 빠르기",fx(vbar(g[2],S.tk)/1000,2)+"km/s",0],["벗어날 만큼 빠른 몫",share(lgTail(g[2],S.tk)),1]]; },
    steps:[
      {n:"섞인 비율",k:"직접 해보기",h:"공기 분자를 세어 봐요",
       b:`<p>공기는 한 가지 기체가 아니에요. 분자를 한 움큼 모아 <b>종류별로 세어</b> 보면 대부분 질소와 산소예요.</p>`,
       c:S=>{ const n=NS[S.ni], c=GAS.map(g=>Math.round(n*g[2]/100)); return ctl(picks("모은 분자 수","ni",["100개","1,000개","1만 개"],S.ni)+GAP+picks("견주는 기준","mode",["개수로","무게로"],S.mode))+`<p>${num(n)}개 중 질소 ${num(c[0])}개, 산소 ${num(c[1])}개, 아르곤 ${num(c[2])}개, 이산화탄소 <b>${c[3]}개</b>예요.${c[3]?"":" 이산화탄소는 아직 없어요."}</p>${S.mode?`<p>무게로는 질소 ${f2(MP[0])}%, 산소 ${f2(MP[1])}%예요. 산소가 질소보다 무거워서 몫이 커져요.</p>`:""}`; },
       r:`실제 공기에는 수증기가 0~4% 더 섞여 날씨마다 달라요. 위 숫자는 수증기를 뺀 마른 공기예요.`,
       scene:S=>{ const j=part("chem5Jar","jar",-230,60,{mix:GAS.slice(0,3).map((g,i)=>[g[4],[78,21,1][i],g[5]]),seed:11}), v=S.mode?MP:GAS.map(g=>g[2]), B=GAS.map((g,i)=>part("bar","g"+i,-20+i*110,-70,{w:64,d:56,h:Math.max(4,v[i]*2.1),m:["acc","bad","teal","sun"][i],grow:1,delay:i*60}));
         return {B:[j,...B],L:[under(j,"분자 100개를 모은 병"),...B.map((b,i)=>above(b,`${GAS[i][1]} ${f2(v[i])}%`,{tone:i===3?"sun":""}))]}; }},
      {n:"게으른 질소",k:"직접 해보기",h:"질소는 왜 잘 반응하지 않을까요?",
       b:`<p>질소 원자 둘은 <b>세 겹 결합</b>으로 단단히 붙어 있어요. 쪼개기 어려우니 공기의 78%를 차지하면서도 거의 반응하지 않아요.</p>`,
       c:S=>{ const b=BOND[S.bi], kg=b[2]/334.4; return ctl(picks("어떤 분자를 쪼갤까요?","bi",BOND.map(x=>x[0]),S.bi))+`<p>${b[0]} 1몰을 원자로 쪼개려면 <b>${b[2]}kJ</b>이 들어요. 20°C 물 ${fx(kg,1)}kg을 끓는점까지 데울 만큼이에요. ${["세 겹이라 넷 중 가장 단단해요.","질소의 절반쯤이라 산소는 훨씬 쉽게 반응해요.","한 겹이지만 작은 원자끼리라 꽤 단단해요.","한 겹이고 약해서 염소는 아주 잘 반응해요."][S.bi]}</p>`; },
       r:`식물은 공기 속 질소를 바로 못 써요. 번개, 콩 뿌리의 세균, 비료 공장이 질소를 쪼개 흙에 넣어 줘요.`,
       scene:S=>{ const b=BOND[S.bi], m=part("molO","mol",-210,40,{f:b[1],w:150,d:110,h:170,k:1.1}), B=BOND.map((x,i)=>part("bar","be"+i,30+i*95,-60,{w:60,d:54,h:x[2]*.18,m:i===S.bi?"sun":"steel",grow:1,delay:i*60}));
         return {B:[m,...B],L:[under(m,b[0]+" 분자"),...B.map((x,i)=>above(x,`${BOND[i][0]} ${BOND[i][2]}`,{tone:i===S.bi?"sun":"mute"}))]}; }},
      {n:"산소의 두 얼굴",k:"직접 해보기",h:"산소는 적어도, 많아도 위험해요",
       b:`<p>산소는 숨 쉬고 불을 태우는 데 꼭 필요해요. 그런데 <b>너무 적어도, 너무 많아도</b> 위험해요. 산소 비율을 바꿔 봐요.</p>`,
       c:S=>{ const z=zone(S.o2); return ctl(range("공기 속 산소","o2",S.o2,10,35,1,S.o2+"%","10%","35%"))+`<p>${[`산소가 ${S.o2}%면 <b>모자란 공기</b>예요. 숨이 가빠지고, 더 낮으면 정신을 잃을 수 있어요. 불꽃도 약해지거나 꺼져요.`,`${S.o2}%는 <b>알맞은 공기</b>예요. 숨 쉬기 편하고 불도 보통으로 타요.`,`숨쉬기는 괜찮지만 <b>불이 훨씬 잘 붙고 세게 타요.</b> 산소통 곁에서 불을 쓰지 않는 까닭이에요.`][z]}</p>`; },
       r:`일터에서는 산소 18% 이상 23.5% 미만을 알맞은 공기로 정해요. 쇠를 녹슬게 하는 것도 산소예요(‘쇠와 구리와 금’ 레슨).`,
       scene:S=>{ const z=zone(S.o2), k=S.o2<13?0:.35+(S.o2-13)*.06, j=part("chem5Jar","jar",-210,20,{mix:[["#4a72dd",100-S.o2,1],["#e0493a",S.o2,1]],seed:5}), p=part("person","man",40,-120,{w:56,d:56,h:110,m:z?"acc":"bad"}), fl=part("burnerO","fire",120,100,{w:70,d:70,h:150,off:!k,k:k||1});
         return {B:[j,p,fl],L:[under(j,`분자 100개 중 산소 ${S.o2}개`),above(p,z?"편안해요":"숨이 차요",{tone:z?"ok":"bad"}),above(fl,!k?"꺼졌어요":S.o2<18?"약한 불꽃":z<2?"보통 불꽃":"센 불꽃",{tone:z===2?"bad":z?"":"mute",dy:-26-Math.max(0,75+75*k-150)})]}; }},
      {n:"오존",k:"직접 해보기",h:"하늘에선 방패, 땅에선 오염",
       b:`<p>산소 원자 셋이 붙은 <b>오존</b>(O₃)은 높은 하늘에서는 자외선을 막는 방패, 땅 가까이에서는 오염 물질이에요.</p>`,
       c:S=>ctl(picks("어디에 있는 오존?","oz",["높은 하늘","땅 가까이"],S.oz)+(S.oz?"":GAP+range("오존의 양","du",S.du,100,450,10,S.du+" DU","적음","많음")))+`<p>${S.oz?"햇빛이 자동차 배기가스 같은 물질과 만나 생겨요. 한국은 1시간 평균 <b>0.12ppm</b>이 넘으면 오존 주의보를 내려요.":`모두 땅으로 모으면 두께가 <b>${fx(S.du/100,1)}mm</b>뿐이에요. ${S.du<220?"220 DU보다 적으면 <b>오존 구멍</b>이라고 해요.":"이 얇은 층이 해로운 자외선을 많이 막아요."}`}</p>`,
       r:`프레온 가스를 줄이기로 약속(몬트리올 의정서)한 뒤로 오존층은 천천히 회복되고 있어요.`,
       scene:S=>{ const g=part("pad","gnd",0,0,{w:380,d:240,h:8}), sun=part("atomO","sun",-240,-170,{z:300,w:70,d:70,h:90,el:"X",c:"#ffc93d",text:""}), man=part("person","man",80,50,{z:8,w:44,d:44,h:80,m:S.oz?"sun":"acc"}), V=[[-280,-200,0],[200,130,390]];
         if(S.oz){ const o3=part("molO","o3",-90,-20,{z:8,f:"O3",w:100,d:70,h:110}); return {B:[g,sun,man,o3],L:[under(g,"땅"),above(sun,"햇빛",{tone:"sun"}),above(o3,"땅 가까이 오존: 오염 물질",{tone:"bad"})],W:[{p:[[-240,-170,300],[-110,-40,130]],tone:"sun",arrow:1,over:1}],V}; }
         const th=3+S.du/100*4, lay=part("pad","ozl",0,0,{z:220,w:380,d:240,h:th,m:"sun"}), o3=part("molO","o3",-150,-90,{z:232+th,f:"O3",w:90,d:70,h:100}), xs=[-100,-20,60,140], pass=Math.max(0,Math.min(4,Math.round((330-S.du)/60)));
         return {B:[g,sun,man,lay,o3],L:[under(g,"땅"),above(sun,"햇빛 속 자외선",{tone:"sun"}),under(lay,`오존층 (모으면 ${fx(S.du/100,1)}mm)`,{tone:S.du<220?"bad":"",dy:th+40})],W:[...xs.map((x,i)=>({p:[[x,90,380],[x,90,222+th]],tone:"acc",arrow:i<pass?0:1,over:1})),...xs.slice(0,pass).map(x=>({p:[[x,90,218],[x,90,12]],tone:"bad",arrow:1,over:1}))],V}; }},
      {n:"비활성 기체",k:"직접 해보기",h:"거의 반응하지 않아서 쓸모 있어요",
       b:`<p>헬륨, 네온, 아르곤 같은 <b>비활성 기체</b>는 바깥 껍질이 꽉 차서 거의 반응하지 않아요(1장 ‘전자가 앉는 자리’). 그래서 다른 것을 지키거나 빛을 내는 데 써요.</p>`,
       c:S=>{ const g=NOB[S.ng]; return ctl(picks("어떤 기체?","ng",NOB.map(x=>x[0]),S.ng))+`<p>공기 1m³에 ${g[0]}이 <b>${vol(g[3])}</b> 들어 있어요. 쓰임: ${g[4]}.</p><p>${S.ng===2?`공기 속 비활성 기체의 ${fx(g[3]/ARS*100,1)}%가 아르곤이라 가장 값싸게 얻어요.`:`아르곤이 ${g[0]}보다 ${num(NOB[2][3]/g[3])}배 많아요.`}</p>`; },
       scene:S=>{ const g=NOB[S.ng], sh=part("shellO","sh",-190,30,{w:170,d:120,h:230,n:g[2],el:g[1],text:g[1],on:g[2].length,a:20}), u=[part("balloonO","use",140,-40,{w:80,d:70,h:170,c:"#58b9cc",text:"He"}),part("monitor","use",140,-40,{text:"NEON",fs:26}),part("ingotO","use",140,-40,{el:"Fe",w:130,d:70,h:40}),part("monitor","use",140,-40,{icon:"bolt",c:"#ffe79a"}),part("monitor","use",140,-40,{icon:"star",c:"#a9c8ff"})][S.ng];
         return {B:[sh,u],L:[under(sh,`${g[0]} · 바깥 껍질이 꽉 참`),under(u,g[4],{tone:"sun"})]}; }},
      {n:"온실 기체",k:"직접 해보기",h:"아주 조금인 CO₂가 열을 붙잡아요",legend:"널리 쓰는 어림식 5.35 × ln(C ÷ 280)으로 계산했어요.",
       b:`<p>질소와 산소처럼 같은 원자 둘이 붙은 분자는 땅이 내놓는 열(적외선)을 거의 그냥 보내요. <b>CO₂</b>처럼 원자 셋이 붙은 분자는 휘며 떨면서 그 열을 붙잡아요.</p>`,
       c:S=>{ const d=dF(S.co); return ctl(range("공기 속 이산화탄소","co",S.co,280,840,10,S.co+"ppm","280ppm","840ppm"))+`<p>${S.co===280?"산업 혁명 전 공기예요. 이때를 기준으로 견줘요.":`산업 혁명 전보다 땅 1m²마다 <b>${fx(d,2)}W</b>의 열을 더 붙잡아요.`} ${S.co>=400&&S.co<=440?"요즘 공기가 이쯤이에요(약 420ppm).":S.co>=560?`처음의 ${fx(S.co/280,1)}배예요. 두 배면 결국 약 3°C 오른다고 봐요.`:""}</p>`; },
       r:`공기의 0.04%뿐인데도 영향이 커요. 수증기와 메테인도 열을 붙잡는 온실 기체예요.`,
       scene:S=>{ const d=dF(S.co), gl=part("globe","earth",-150,40,{w:150,d:150,h:190}), m=part("molO","co2",-150,40,{z:240,f:"CO2",w:170,d:100,h:150,k:1.1}), th=part("thermoO","th",130,-100,{w:40,d:34,h:160,v:.15+d/7}), bar=part("bar","df",170,110,{w:70,d:60,h:6+d*36,m:"bad",grow:1}), n=Math.min(6,Math.round(d*1.3));
         const back=seq(n,i=>{ const t=.4+i*1.05, dx=Math.cos(t)*95, dy=Math.sin(t)*95; return {p:[[-150+dx,40+dy,330],[-150+dx*.75,40+dy*.75,205]],tone:"bad",arrow:1,over:1}; });
         return {B:[gl,m,th,bar],L:[under(gl,"지구"),above(m,"CO₂ 분자",{tone:"mute"}),under(th,"온도"),above(bar,`${fx(d,2)}W/m²`,{tone:"bad"})],W:[{p:[[-60,-340,400],[-170,-10,215]],tone:"sun",arrow:1,over:1},...back],V:[[-60,-340,400]]}; }},
      {n:"귀한 헬륨",k:"직접 해보기",h:"가벼운 헬륨은 우주로 빠져나가요",legend:"맥스웰 분포로 어림한 값이에요. 실제로는 다른 길로도 빠져나가요.",
       b:`<p>가벼운 헬륨은 하늘 꼭대기에서 <b>우주로 빠져나가요.</b> 그곳 알갱이의 빠르기를 견줘 봐요.</p>`,
       c:S=>{ const g=ESC[S.eg], v=vbar(g[2],S.tk), l=lgTail(g[2],S.tk); return ctl(picks("어떤 알갱이?","eg",ESC.map(x=>x[0]),S.eg)+GAP+range("하늘 꼭대기 온도","tk",S.tk,600,1500,100,S.tk+"K","600K","1500K"))+`<p>평균 초속 <b>${fx(v/1000,1)}km</b>, 벗어나려면 11.2km가 필요해요. 그보다 빠른 알갱이는 ${share(l)}예요. ${S.eg<2?"오랜 세월 조금씩 새어 나가요.":"무거워서 지구가 붙잡아 둬요."}</p>`; },
       r:`헬륨은 땅속 우라늄 같은 원소가 천천히 붕괴하며 생겨 천연가스와 함께 갇혀 있어요.`,
       scene:S=>{ const E=ESC.map(g=>vbar(g[2],S.tk)), u=190/VE, B=[...ESC.map((g,i)=>part("bar","v"+i,-220+i*110,-20,{w:60,d:54,h:Math.max(4,E[i]*u),m:i===S.eg?"acc":"steel",grow:1,delay:i*50})),part("bar","esc",220,-20,{w:60,d:54,h:190,m:"sun",grow:1})];
         return {B,L:[...ESC.map((g,i)=>under(B[i],g[1],{tone:i===S.eg?"":"mute"})),above(B[S.eg],`${fx(E[S.eg]/1000,1)}km/s`,{tone:"sun"}),above(B[4],"벗어나는 빠르기 11.2km/s",{tone:"mute"}),under(B[4],"탈출")]}; }}
    ]};
})();

/* ═════════ 2. 짜고 톡 쏘는 원소들 ═════════ */
const SALTS=(()=>{
  const K=ART.chem5Jar.kit, fx=K.f;
  // 1족 금속: 이름, 기호, 껍질, 밀도 g/cm³, 첫 이온화 에너지 kJ/mol, 거품 수
  const AL=[["리튬","Li",[2,1],0.534,520,4],["나트륨","Na",[2,8,1],0.968,496,9],["칼륨","K",[2,8,8,1],0.862,419,16]];
  const MIX=[["물","묽어질 뿐","물에 묽혀 쓰는 것은 괜찮아요. 제품에 적힌 만큼만 묽혀요."],["산성 세제","염소 기체","<b>염소 기체</b>가 나올 수 있어요. 눈과 목, 폐를 상하게 해요. 변기 세정제 가운데 산성인 것이 많아요."],["암모니아 든 세제","클로라민","<b>클로라민</b> 같은 해로운 기체가 나올 수 있어요. 일부 유리 세정제에 암모니아가 들어 있어요."]];
  const NH2CL={a:[["N",0,.15,0],["H",-.75,.6,.3],["H",.75,.6,.3],["Cl",0,-1.25,0]],b:[[0,1],[0,2],[0,3]]};
  const CLS=h=>h<=60?"단물":h<=120?"조금 센물":h<=180?"센물":"아주 센물";
  const FW=[["리튬","Li","#e8335a","진한 빨강"],["나트륨","Na","#ffc21a","노랑"],["칼슘","Ca","#ff7a2a","주황"],["스트론튬","Sr","#e8262b","빨강"],["바륨","Ba","#7ad24a","초록"],["구리","Cu","#2f7fe0","파랑"],["스트론튬과 구리","Sr+Cu","#9b4fd6","보라"]];
  // 배터리: 이름, 기호, 내주는 전자 수, 원자량. 1g이 담는 전기 mAh = 전자 수 × 96485 ÷ 원자량 ÷ 3.6
  const BAT=[["리튬","Li",1,6.94],["나트륨","Na",1,22.99],["마그네슘","Mg",2,24.305],["아연","Zn",2,65.38],["납","Pb",2,207.2]], cap=b=>b[2]*96485/b[3]/3.6;
  const CA=.95*40.078/100.086, SEA=.422; // 껍데기의 95%가 탄산 칼슘, 바닷물 1L에 칼슘 0.422g
  return {id:"alkali",title:"짜고 톡 쏘는 원소들",sub:"소금, 수돗물, 조개껍데기, 배터리 속에 숨은 금속과 염소 이야기예요.",legend:EX,key:"알칼리 금속 리튬 나트륨 칼륨 염소 소독 락스 칼슘 센물 불꽃놀이 배터리",
    init:()=>({step:0,al:1,cl:5,mx:0,sg:10,hd:120,fw:3,bm:0,mah:4000}),
    goals:[["1족 금속과 물",0],["염소로 소독하기",1],["섞으면 안 되는 세제",2],["칼슘과 센물",3],["불꽃놀이와 배터리",5]],
    hud:S=>{ const s=S.step; if(s===0){ const a=AL[S.al]; return [["바깥 전자","1개",0],["떼는 에너지",a[4]+"kJ/mol",1],["밀도",a[3]+"g/cm³",0]]; }
      if(s===1) return [["남은 염소",fx(S.cl/10,1)+"mg/L",1],["정한 범위","0.1~4.0mg/L",0]]; if(s===2) return [["섞어도 될까요?",S.mx?"안 돼요":"괜찮아요",1]];
      if(s===3){ const ca=S.sg*CA; return [["껍데기",S.sg+"g",0],["칼슘",fx(ca,1)+"g",1],["바닷물",fx(ca/SEA,0)+"L",0]]; } if(s===4) return [["센 정도",S.hd+"mg/L",1],["분류",CLS(S.hd),0]];
      if(s===5) return [["넣은 금속",FW[S.fw][1],0],["색",FW[S.fw][3],1]]; const b=BAT[S.bm]; return [["1g이 담는 전기",num(cap(b))+"mAh",1],["필요한 금속",fx(S.mah/cap(b),1)+"g",0]]; },
    steps:[
      {n:"물에 넣으면",k:"직접 해보기",h:"1족 금속은 물과 세게 반응해요",
       b:`<p>리튬, 나트륨, 칼륨은 바깥 전자가 하나뿐이라 잘 내줘요. 물을 만나면 <b>수소 거품</b>을 내며 반응하고, 아래 줄로 갈수록 세져요.</p>`,
       c:S=>{ const a=AL[S.al]; return ctl(picks("어떤 금속?","al",AL.map(x=>x[0]),S.al))+`<p>${a[0]}은 밀도가 ${a[3]}g/cm³로 물보다 가벼워 <b>물 위에 떠요.</b> 바깥 전자를 떼는 데 ${a[4]}kJ/mol이 들어요. ${["셋 중 가장 얌전하게 거품을 내요.","녹아서 동그랗게 굴러다니며 거품을 내요.","가장 세서 생긴 수소에 불이 붙기도 해요."][S.al]}</p>`; },
       r:`공기 속 물기와도 반응해서 기름 속에 보관해요. 이 실험은 전문가가 보호 장비를 갖추고 아주 작은 조각으로만 해요.`,
       scene:S=>{ const a=AL[S.al], sh=part("shellO","sh",-190,30,{w:150,d:110,h:210,n:a[2],el:a[1],text:a[1],on:a[2].length,a:30}), bk=part("beakerO","bk",120,-30,{w:150,d:150,h:130,v:.62,b:a[5]});
         return {B:[sh,bk],L:[under(sh,`${a[0]} · 바깥 전자 1개`),under(bk,"물"),above(bk,S.al===2?"수소에 불이 붙기도":"수소 거품",{tone:S.al===2?"bad":"sun"})]}; }},
      {n:"소독하는 염소",k:"직접 해보기",h:"수돗물 속 아주 적은 염소",
       b:`<p>소금 속 염소는 얌전한 이온이지만, 염소 기체(Cl₂)는 세균을 죽일 만큼 센 물질이에요. 그래서 수돗물에 <b>아주 조금</b> 넣어 소독해요.</p>`,
       c:S=>{ const c=S.cl/10, n=55.51*70.9*1000/c; return ctl(range("물 1L 속 염소","cl",S.cl,1,40,1,fx(c,1)+"mg","0.1mg","4.0mg"))+`<p>물 분자 약 <b>${big(n)}개</b>에 염소 분자 1개꼴이에요. ${c<=.1?"수도꼭지에서 0.1mg/L 이상 남게 정해요. 오는 길에 세균이 다시 자라지 않게요.":c>=4?"먹는물에서 넘으면 안 되는 <b>가장 큰 값</b>이에요.":"이렇게 조금만 있어도 세균을 막아요."}</p>`; },
       r:`수영장 냄새는 염소 자체보다, 염소가 땀이나 오줌과 만나 생긴 물질의 냄새예요.`,
       scene:S=>{ const c=S.cl/10, bk=part("beakerO","bk",-160,20,{w:150,d:150,h:140,v:.72}), m=part("molO","cl2",40,-120,{f:"Cl2",w:140,d:90,h:140,k:1.2}), b=part("bar","clb",170,80,{w:74,d:64,h:Math.max(4,c*40),m:"acc",grow:1}), lim=part("pad","lim",170,80,{z:160,w:96,d:86,h:3});
         return {B:[bk,m,b,lim],L:[under(bk,"수돗물 1L"),above(m,"Cl₂",{tone:"mute"}),under(b,fx(c,1)+"mg/L",{tone:"sun"}),above(lim,"넘으면 안 돼요 4.0",{tone:"bad"})]}; }},
      {n:"섞으면 위험",k:"직접 해보기",h:"락스와 다른 세제를 섞으면?",
       b:`<p>락스 속 <b>차아염소산 나트륨</b>은 염소를 품고 있어요. 다른 세제와 만나면 그 염소가 해로운 기체로 빠져나올 수 있어요. 까닭만 알아 둬요.</p>`,
       c:S=>ctl(picks("락스와 함께 쓰면?","mx",MIX.map(x=>x[0]),S.mx))+`<p>${MIX[S.mx][2]}</p><p>그래서 세제는 <b>하나씩</b> 쓰고, 바꿀 때는 물로 헹구고 창문을 열어요.</p>`,
       r:`그래서 염소계 표백제 통에는 ‘섞으면 위험’ 표시가 붙어 있어요. 라벨을 먼저 읽는 습관이 좋은 안전장치예요.`,
       scene:S=>{ const a=part("flaskO","fa",-220,40,{w:90,d:80,h:120,c:["#fff6c8","#ecd98a"]}), b=part("flaskO","fb",-20,-130,{w:90,d:80,h:120,c:[["#d6ecff","#8fc2ef"],["#ffd2cc","#ef8f84"],["#dcf5d6","#8fcf86"]][S.mx]}), out=S.mx===0?part("beakerO","out",170,80,{w:110,d:110,h:100,v:.6}):part("molO","out",170,80,S.mx===1?{f:"Cl2",w:120,d:80,h:120}:{mol:NH2CL,w:120,d:80,h:130});
         return {B:[a,b,out],L:[under(a,"락스"),above(b,MIX[S.mx][0]),above(out,MIX[S.mx][1],{tone:S.mx?"bad":"ok"})],W:[K.ray(a,out),K.ray(b,out)]}; }},
      {n:"칼슘 껍데기",k:"직접 해보기",h:"조개는 바닷물에서 칼슘을 모아요",legend:"껍데기의 95%를 탄산 칼슘, 바닷물 1L에 칼슘 0.42g으로 보고 계산했어요.",
       b:`<p>조개는 바닷물에 녹은 <b>칼슘 이온</b>(Ca²⁺)과 탄산 이온을 모아 껍데기(탄산 칼슘)를 쌓아요. 달걀 껍데기와 석회암도 같은 물질이에요.</p>`,
       c:S=>{ const ca=S.sg*CA; return ctl(range("껍데기 무게","sg",S.sg,2,60,2,S.sg+"g","2g","60g"))+`<p>${S.sg}g짜리 껍데기에는 칼슘이 약 <b>${fx(ca,1)}g</b> 있어요. 바닷물 ${fx(ca/SEA,0)}L에 녹은 칼슘을 모두 모은 만큼이에요.</p>`; },
       r:`어른 몸의 칼슘은 1kg쯤이고 99%가 뼈와 이에 있어요. 뼈는 칼슘과 인산이 붙은 다른 광물이에요.`,
       scene:S=>{ const ca=S.sg*CA, L=ca/SEA, sh=part("powderO","shell",-200,40,{w:70+S.sg*1.2,d:70+S.sg*1.2,h:22+S.sg*.5,c:"#f6f1e6"}), ion=part("atomO","ca",-10,-120,{el:"Ca",q:"2+",w:56,d:56,h:84}), sea=part("beakerO","sea",160,60,{w:150,d:150,h:140,v:Math.min(.95,.12+L/60),c:["#a9d6f0","#5aa3d6","#3f86bd"]});
         return {B:[sh,ion,sea],L:[under(sh,`껍데기 ${S.sg}g`),above(ion,"칼슘 이온",{tone:"mute"}),under(sea,`바닷물 ${fx(L,0)}L`,{tone:"sun"})],W:[K.ray(sea,ion,{flow:go2(1.8,"green",2)}),K.ray(ion,sh)]}; }},
      {n:"센물",k:"직접 해보기",h:"칼슘이 많이 녹은 물",
       b:`<p>칼슘과 마그네슘 이온이 많이 녹은 물을 <b>센물</b>이라고 해요. 석회암 땅을 지나온 물에 많아요. 끓이면 하얀 물때가 남아요.</p>`,
       c:S=>ctl(range("1L에 녹은 양(탄산 칼슘으로 셈)","hd",S.hd,0,300,10,S.hd+"mg","0mg","300mg"))+`<p>이 물은 <b>${CLS(S.hd)}</b>이에요. ${S.hd?`날마다 1.5L씩 끓이면 1년에 물때가 많아야 ${fx(S.hd*.5475,0)}g 쌓여요.`:"녹은 칼슘이 없어서 물때도 생기지 않아요."}</p>`,
       r:`센물도 마시기에는 괜찮아요. 다만 비누 거품이 덜 나고(‘생활 속 화학’ 앱) 주전자와 보일러에 물때가 껴요.`,
       scene:S=>{ const n=Math.round(S.hd/10), j=part("chem5Jar","jar",-180,10,{water:1,mix:[["#9cc9ee",30,1],["#5fae52",Math.ceil(n*.75),0],["#a3d98f",Math.floor(n*.25),0]],seed:9,dot:4}), sc=part("powderO","scale",150,0,{w:40+S.hd*.4,d:40+S.hd*.4,h:6+S.hd*.12,c:"#f4f1ea"});
         return {B:[j,sc],L:[under(j,`물 1L · ${CLS(S.hd)}`),above(j,"초록 점: 칼슘·마그네슘",{tone:"mute"}),under(sc,S.hd?`1년 물때 ${fx(S.hd*.5475,0)}g`:"물때 없음",{tone:"sun"})]}; }},
      {n:"불꽃놀이",k:"직접 해보기",h:"색은 금속 염에서 나와요",
       b:`<p>불꽃놀이 화약에는 <b>금속 염</b>이 들어 있어요. 같은 화약이라도 어떤 금속을 넣느냐에 따라 터질 때 색이 달라져요.</p>`,
       c:S=>{ const f=FW[S.fw]; return ctl(picks("넣은 금속","fw",FW.map(x=>x[0]),S.fw))+`<p>${f[0]} 염은 <b>${f[3]}</b> 빛을 내요. ${S.fw===1?"아주 조금 섞여도 노랑이 다른 색을 덮어서 조심해요.":S.fw===5?"파랑은 온도를 잘 맞춰야 해서 가장 만들기 어려운 색으로 꼽혀요.":S.fw===6?"빨강과 파랑을 함께 넣어 보라를 만들어요.":""}</p>`; },
       r:`원소마다 다른 색이 나는 까닭은 ‘생활 속 화학’ 앱의 ‘불꽃과 색’에서 다뤄요.`,
       scene:S=>{ const f=FW[S.fw], col=S.fw===6?(i=>i%2?"#2f7fe0":"#e8262b"):f[2], sp=K.burst("sp",60,-60,250,100,14,col,24), core=part("atomO","core",60,-60,{z:236,w:30,d:30,h:40,el:"X",c:f[2],text:""}), tube=part("bar","tube",60,-60,{w:34,d:34,h:70,m:"navy"}), salt=part("powderO","salt",-200,90,{w:90,d:90,h:34,c:"#f7f4ee"});
         return {B:[tube,salt,core,...sp],L:[under(salt,f[1]+" 염"),under(tube,"쏘아 올리는 통"),K.tag("cl",60,-60,360,f[3],"sun",-20)],W:[{p:[[60,-60,72],[60,-60,190]],tone:"sun"}],V:[[60,-60,380]]}; }},
      {n:"배터리의 리튬",k:"직접 해보기",h:"가장 가벼운 금속이 전기를 가장 많이",legend:"패러데이 상수(96,485C/mol)로 계산한 이론값이에요.",
       b:`<p>배터리는 금속이 내준 <b>전자</b>를 흘려 보내요. 전자 수와 원자 무게로 1g이 담는 전기를 셈해요.</p>`,
       c:S=>{ const b=BAT[S.bm], c=cap(b), g=S.mah/c; return ctl(picks("어떤 금속?","bm",BAT.map(x=>x[0]),S.bm)+range("휴대폰 배터리","mah",S.mah,1000,5000,500,num(S.mah)+"mAh","1,000","5,000"))+`<p>${b[0]} 1g은 이론상 <b>${num(c)}mAh</b>를 담아요. 이 배터리에는 ${fx(g,1)}g이 필요해요${S.bm?`(리튬의 ${fx(cap(BAT[0])/c,1)}배).`:". 가볍고 전자를 잘 내줘서 1등이에요."}</p>`; },
       r:`실제로는 리튬 이온이 흑연과 금속 산화물 사이를 오가서 배터리가 훨씬 무거워요.`,
       scene:S=>{ const ph=part("phone","ph",-250,40,{w:70,d:36,h:140,icon:"bolt"}), B=BAT.map((b,i)=>part("bar","cp"+i,-110+i*100,-40,{w:60,d:54,h:Math.max(6,cap(b)/cap(BAT[0])*175),m:i===S.bm?"sun":"steel",grow:1,delay:i*50}));
         return {B:[ph,...B],L:[under(ph,num(S.mah)+"mAh"),above(ph,`${BAT[S.bm][1]} 1g에 ${num(cap(BAT[S.bm]))}mAh`,{tone:"sun"}),...B.map((x,i)=>under(x,BAT[i][1],{tone:i===S.bm?"sun":"mute"}))]}; }}
    ]};
})();

/* ═════════ 3. 쇠와 구리와 금 ═════════ */
const METALS=(()=>{
  const K=ART.chem5Jar.kit, fx=K.f;
  // 산화물이 생길 때 나오는 열을 산소 원자 1개로 나눈 값(kJ/mol). 금은 거의 0
  const ORE=[["금","Au",0,"땅에서 금덩이 그대로 나와요. 사람이 가장 먼저 쓴 금속 가운데 하나예요.","아주 오래전"],["구리","Cu",157,"숯불로 광석을 달궈 뽑았어요.","기원전 5000년쯤"],["철","Fe",275,"더 센 불이 필요해서 구리보다 늦었어요.","기원전 1200년쯤"],["알루미늄","Al",559,"숯불로는 떼어 낼 수 없어요. 전기로 뽑는 법이 나온 뒤에야 흔해졌어요.","1886년"]];
  const COND=[["마른 공기",0,0,0],["물만 (산소 뺌)",.06,3,1],["물과 공기",.6,3,0],["소금물과 공기",1,3,0]];
  // 막 ÷ 금속 부피 = 산화물 몰 질량 × 금속 밀도 ÷ (금속 원자 수 × 금속 원자량 × 산화물 밀도)
  const PB=[["마그네슘","Mg",40.30,3.58,24.305,1.738,1],["알루미늄","Al",101.96,3.95,26.98,2.70,2],["철","Fe",159.69,5.24,55.845,7.874,2]], pbr=p=>p[2]*p[5]/(p[6]*p[4]*p[3]);
  const crAt=cr=>{ const a=cr/51.996, b=(100-cr)/55.845; return a/(a+b); }, ORD=(()=>{ const r=rng(21), o=seq(25,i=>i); for(let i=24;i>0;i--){ const j=Math.floor(r()*(i+1)); [o[i],o[j]]=[o[j],o[i]]; } return o; })();
  // 전선: 이름, 기호, 비저항(×10⁻⁸Ω·m, 20°C), 밀도 g/cm³
  const WI=[["은","Ag",1.59,10.49],["구리","Cu",1.68,8.96],["금","Au",2.44,19.32],["알루미늄","Al",2.65,2.70],["철","Fe",9.71,7.87]], AREA=[1.5,2.5,4,6], wt=w=>w[2]*w[3]/(1.68*8.96);
  const WD=["가장 잘 통하지만 비싸서 전선으로는 잘 안 써요.","은 다음으로 잘 통하고 잘 늘어나서 <b>집 안 전선</b>은 거의 구리예요.","녹슬지 않아서 작은 단자에 얇게 입혀요.","","전선으로는 거의 안 써요."];
  const YL=["새것","1년","10년","100년","1,000년","3,000년"], AG=[0,.55,.72,.85,.9,.9], CU=[0,.35,.55,.85,.9,.9], FE=[0,.6,1,1,1,1];
  const RC=[["알루미늄을",95],["구리를",85],["철을",70]], CAN=.015*14*.95, CH=.015;
  const row=(i,o)=>part("chem5Plate","pl"+i,-255+i*170,0,{w:150,d:110,h:14,seed:i+2,...o});
  return {id:"metals",title:"쇠와 구리와 금",sub:"금속을 땅에서 꺼내고, 녹을 막고, 골라 쓰고, 다시 쓰는 이야기예요.",legend:SIM,key:"금속 광석 녹 산화 알루미늄 스테인리스 크롬 구리 전선 저항 금 재활용",
    init:()=>({step:0,ore:1,day:0,pm:1,scr:0,cr:18,wm:1,wa:1,yi:0,rm:0,cans:10}), enter:S=>{ S.scr=0; },
    acts:{scr:S=>{ S.scr=S.scr?0:1; }},
    goals:[["광석에서 금속 꺼내기",0],["녹이 생기는 조건",1],["겉을 지키는 막",2],["전선에 쓰는 금속",4],["변하지 않는 금과 다시 쓰기",5]],
    hud:S=>{ const s=S.step; if(s===0){ const o=ORE[S.ore]; return [["떼어 내는 에너지",o[2]?o[2]+"kJ/mol":"거의 0",1],["손에 넣은 때",o[4],0]]; }
      if(s===1) return [["날짜",S.day+"일",0],["가장 많이 녹슨 곳",S.day?"소금물":"없음",1]]; if(s===2){ const r=pbr(PB[S.pm]); return [["막 ÷ 금속 부피",fx(r,2)+"배",1],["막",r<1?"틈이 생김":r<2?"꼭 맞음":"들떠 떨어짐",0]]; }
      if(s===3) return [["크롬",S.cr+"%",1],["원자 25개 중",Math.round(25*crAt(S.cr))+"개",0]];
      if(s===4){ const w=WI[S.wm]; return [["저항",fx(w[2]/AREA[S.wa],2)+"Ω",1],["같은 저항일 때 무게",`구리의 ${fx(wt(w),2)}배`,0]]; }
      if(s===5) return [["지난 시간",YL[S.yi],1],["그대로인 금속","금",0]]; return [["아끼는 에너지",RC[S.rm][1]+"%",1],[`캔 ${S.cans}개로 아낀 전기`,fx(S.cans*CAN,1)+"kWh",0]]; },
    steps:[
      {n:"캐내는 순서",k:"직접 해보기",h:"산소와 단단히 붙을수록 늦게 썼어요",legend:"산화물이 생길 때 나오는 열(표준값)을 산소 원자 1개로 나눈 값이에요.",
       b:`<p>금속은 땅속에서 대개 <b>산소와 붙은 광석</b>으로 있어요. 산소와 단단히 붙은 금속일수록 떼어 내기 어려워서 사람이 늦게 손에 넣었어요.</p>`,
       c:S=>{ const o=ORE[S.ore]; return ctl(picks("어떤 금속?","ore",ORE.map(x=>x[0]),S.ore))+`<p>${o[3]} ${o[2]?`산소 원자 하나를 떼어 내는 데 <b>${o[2]}kJ/mol</b>이 들어요.`:"산소와 거의 붙지 않아요."} 손에 넣은 때: ${o[4]}.</p>`; },
       r:`산소를 떼어 내는 일은 ‘화학 반응’ 앱의 산화 환원 이야기예요. 지금도 알루미늄 공장은 전기를 아주 많이 써요.`,
       scene:S=>{ const B=[], L=[]; ORE.forEach((o,i)=>{ const x=-240+i*160, hh=12+o[2]*.3, b=part("bar","ped"+i,x,30,{w:96,d:84,h:hh,m:i===S.ore?"sun":"steel",grow:1,delay:i*60}), g=part("ingotO","ing"+i,x,30,{z:hh,el:o[1],w:84,d:50,h:30}); B.push(b,g); L.push(under(b,o[0],{tone:i===S.ore?"":"mute"})); if(i===S.ore) L.push(above(g,o[2]?o[2]+"kJ":"거의 0",{tone:"sun"})); }); return {B,L}; }},
      {n:"녹스는 까닭",k:"직접 해보기",h:"못 네 개를 두 주 동안 지켜봐요",legend:"녹스는 빠르기는 설명을 위해 만든 예시예요.",
       b:`<p>철판 네 개를 서로 다른 곳에 두었어요. 왼쪽부터 마른 공기, 기름으로 덮은 산소 뺀 물, 물과 공기, 소금물과 공기예요. 어디가 먼저 녹슬까요?</p>`,
       c:S=>ctl(range("지난 날","day",S.day,0,14,1,S.day+"일","0일","14일"))+`<p>${S.day?`${S.day}일째: 소금물 쪽이 가장 많이 녹슬고, 마른 공기 쪽은 그대로예요. 녹은 <b>물과 산소가 둘 다</b> 있어야 생겨요.`:"처음에는 넷 다 반짝여요. 날짜를 옮겨 보세요."}</p>`,
       r:`바닷가의 자동차와 다리가 빨리 녹스는 까닭이 소금이에요. 겨울에 길에 뿌린 염화 칼슘도 차를 녹슬게 해요.`,
       scene:S=>{ const B=COND.map((c,i)=>row(i,{el:"Fe",rust:Math.min(1,c[1]*S.day/14),drop:c[2],film:c[3]?.4:0,fc:"rgba(255,214,110,.4)"})); return {B,L:B.map((p,i)=>(i%2?above:under)(p,COND[i][0],{tone:i===3&&S.day?"bad":"mute"}))}; }},
      {n:"지켜 주는 막",k:"직접 해보기",h:"알루미늄은 왜 잘 안 삭을까요?",legend:"산화물과 금속의 몰 질량, 밀도로 계산한 부피 비예요.",
       b:`<p>알루미늄은 사실 철보다 산소와 더 잘 붙어요. 그래도 잘 안 삭는 까닭은 겉에 생긴 <b>얇은 막</b>이 꼭 맞게 덮기 때문이에요.</p>`,
       c:S=>{ const p=PB[S.pm], r=pbr(p); return ctl(picks("어떤 금속?","pm",PB.map(x=>x[0]),S.pm)+act("scr",S.scr?"긁기 전으로":"겉을 긁어 보기",1))+`<p>막의 부피가 금속의 <b>${fx(r,2)}배</b>예요. ${r<1?"모자라서 막에 틈이 생겨요.":r<2?"꼭 맞아서 빈틈없이 덮어요.":"부풀어 들뜨고 떨어져 나가요."} ${S.scr?(S.pm===1?"긁어도 곧 <b>새 막이 다시 덮여요.</b>":S.pm===2?"긁힌 자리부터 녹이 퍼져요.":"긁힌 자리도 틈 많은 막이 될 뿐이에요."):""}</p>`; },
       r:`알루미늄 막은 몇 나노미터로 아주 얇아요. 이 막을 일부러 두껍게 키운 것이 ‘알루마이트’로, 냄비와 노트북 겉에 써요.`,
       scene:S=>{ const p=PB[S.pm], r=pbr(p), pl=part("chem5Plate","plate",-70,0,{w:240,d:170,h:16,el:p[1],film:.6,crack:S.pm===1?0:S.pm?2:1,scr:S.scr,rust:S.pm===2&&S.scr?.35:0,seed:6}), b=part("bar","pbr",210,60,{w:66,d:60,h:r*70,m:r<1||r>2?"bad":"green",grow:1});
         return {B:[pl,b],L:[under(pl,`${p[0]} 판`),above(pl,r<1?"틈이 생긴 막":r<2?"꼭 맞는 막":"들뜬 녹",{tone:r<1||r>2?"bad":"ok",dy:-40}),above(b,fx(r,2)+"배",{tone:"sun"}),under(b,"막 ÷ 금속")]}; }},
      {n:"스테인리스",k:"직접 해보기",h:"철에 크롬을 섞어요",
       b:`<p>철에 <b>크롬</b>을 10.5% 넘게 섞으면 녹이 잘 슬지 않는 <b>스테인리스강</b>이 돼요. 알루미늄처럼 크롬이 겉에 얇은 막을 만들어요.</p>`,
       c:S=>{ const a=crAt(S.cr); return ctl(range("섞은 크롬(무게로)","cr",S.cr,0,20,1,S.cr+"%","0%","20%"))+`<p>${!S.cr?"크롬이 없으면 그냥 철이에요. 금방 녹슬어요.":S.cr<10.5?`크롬 ${S.cr}%로는 막이 군데군데 끊겨 <b>녹이 슬어요.</b>`:"크롬이 겉에 막을 만들어 <b>녹을 막아요.</b> 흠이 나도 다시 생겨요."} 원자로 세면 100개 중 ${Math.round(a*100)}개가 크롬이에요.</p>`; },
       r:`흔한 ‘18-8’ 스테인리스는 크롬 18%, 니켈 8%예요. 니켈은 질기게 해요. 섞은 금속은 2장 ‘전자의 바다’에서도 봐요.`,
       scene:S=>{ const n=Math.round(25*crAt(S.cr)), cr=new Set(ORD.slice(0,n)), A=seq(25,i=>part("atomO","ga"+i,-258+(i%5)*44,-88+Math.floor(i/5)*44,cr.has(i)?{el:"Cr",c:"#7d8fb8",w:40,d:40,h:52}:{el:"Fe",w:40,d:40,h:52})), ok=S.cr>=10.5, pl=part("chem5Plate","plate",150,0,{w:200,d:140,h:16,el:ok?"St":"Fe",rust:ok?0:(10.5-S.cr)/10.5*.85,film:ok?.4:0,seed:8});
         return {B:[...A,pl],L:[under(A[24],`원자 25개 중 크롬 ${n}개`),above(pl,ok?"스테인리스":"녹스는 철",{tone:ok?"ok":"bad"})]}; }},
      {n:"구리 전선",k:"직접 해보기",h:"전기가 잘 통하는 금속 고르기",
       b:`<p>전선에는 <b>저항</b>이 작아 전기가 잘 통하는 금속을 써요. 길이 100m, 굵기 2.5mm²인 전선으로 견줘요. 막대가 낮을수록 잘 통해요.</p>`,
       c:S=>{ const w=WI[S.wm], R=w[2]/AREA[S.wa]; return ctl(picks("어떤 금속?","wm",WI.map(x=>x[0]),S.wm))+`<p>저항 <b>${fx(R,2)}Ω</b>, 10A를 흘리면 ${num(R*100)}W가 열로 빠져요. ${S.wm===3?`구리보다 1.6배 굵어야 하지만 무게는 ${fx(wt(w),2)}배라서 송전선에 써요.`:S.wm===4?`저항이 구리의 ${fx(w[2]/1.68,1)}배라 `+WD[4]:WD[S.wm]}</p>`; },
       r:`굵을수록 저항이 줄어서 에어컨처럼 전기를 많이 쓰는 기기는 굵은 전선을 써요.`,
       scene:S=>{ const w=WI[S.wm], ig=part("ingotO","ing",-250,60,{el:{Ag:"Al"}[w[1]]||w[1],w:120,d:60,h:36}), B=WI.map((x,i)=>part("bar","rs"+i,-90+i*95,-40,{w:58,d:52,h:8+x[2]/AREA[S.wa]*28,m:i===S.wm?"sun":"steel",grow:1,delay:i*50}));
         return {B:[ig,...B],L:[under(ig,w[0]),...B.map((b,i)=>under(b,WI[i][1],{tone:i===S.wm?"":"mute"})),above(B[S.wm],fx(w[2]/AREA[S.wa],2)+"Ω",{tone:"sun"})]}; }},
      {n:"변하지 않는 금",k:"직접 해보기",h:"오랜 세월이 지나면 어떻게 될까요?",legend:"바깥에 둔다고 보고 그린 예시예요. 빠르기는 곳마다 달라요.",
       b:`<p>금은 산소와도, 물과도, 공기 속 황과도 거의 반응하지 않아요. 전자를 아주 꽉 붙들고 있어서 잘 내주지 않기 때문이에요.</p>`,
       c:S=>ctl(range("지난 시간","yi",S.yi,0,5,1,YL[S.yi],"새것","3,000년"))+`<p>${["넷 다 새것처럼 반짝여요.","은은 공기 속 황과 만나 검어지고, 철은 벌써 녹슬어요.","구리는 어두운 갈색이 됐어요. 금은 그대로예요.","구리 겉은 <b>초록 녹</b>으로 덮이고, 바깥의 철은 크게 삭았어요.","철은 거의 삭아 없어졌어요. 금만 처음 모습 그대로예요.","3,000년이 지나도 <b>금은 반짝여요.</b> 투탕카멘의 황금 가면은 3,300년쯤 됐어요."][S.yi]}</p>`,
       r:`자유의 여신상은 구리로 덮여 처음엔 붉은 갈색이었다가 수십 년 만에 초록이 됐어요. 이 초록 막이 안쪽을 지켜 줘요.`,
       scene:S=>{ const y=S.yi, B=[row(0,{el:"Au"}),row(1,{el:"Ag",tarn:AG[y],tc:"#2b2b30"}),row(2,{el:"Cu",tarn:CU[y],tc:y<3?"#6e4128":"#4fa58a"}),row(3,{el:"Fe",rust:FE[y],h:y>=4?6:14})];
         return {B,L:B.map((p,i)=>(i%2?above:under)(p,["금","은","구리","철"][i],{tone:i===0?"sun":"mute"}))}; }},
      {n:"다시 쓰기",k:"직접 해보기",h:"녹여서 다시 쓰면 에너지를 아껴요",legend:"알루미늄 1kg을 뽑는 전기 약 14kWh, 캔 15g, 휴대폰 충전 15Wh로 어림했어요.",
       b:`<p>금속은 녹여서 다시 쓸 수 있어요. 광석에서 산소를 떼어 내는 큰일을 <b>건너뛰니</b> 에너지가 훨씬 적게 들어요.</p>`,
       c:S=>{ const m=RC[S.rm]; return ctl(picks("어떤 금속?","rm",["알루미늄","구리","철"],S.rm)+GAP+range("모은 알루미늄 캔","cans",S.cans,1,20,1,S.cans+"개","1개","20개"))+`<p>${m[0]} 다시 쓰면 새로 만들 때 에너지의 <b>${m[1]}%쯤</b>을 아껴요. 캔 ${S.cans}개를 다시 쓰면 약 ${fx(S.cans*CAN,1)}kWh, 휴대폰 ${num(S.cans*CAN/CH)}번 충전할 전기를 아껴요.</p>`; },
       r:`알루미늄은 여러 번 녹여도 성질이 거의 그대로라 캔이 다시 캔이 되기도 해요.`,
       scene:S=>{ const m=RC[S.rm], a=part("bar","new",-260,60,{w:80,d:70,h:170,m:"steel",grow:1}), b=part("bar","re",-130,60,{w:80,d:70,h:Math.max(4,170*(100-m[1])/100),m:"green",grow:1}), cans=seq(S.cans,i=>({id:"can"+i,...CYL,x:40+(i%5)*36,y:-120+Math.floor(i/5)*36,z:0,w:28,d:28,h:46,tone:"acc",delay:i*15})), ph=part("phone","ph",250,110,{w:56,d:30,h:100,icon:"bolt"});
         return {B:[a,b,...cans,ph],L:[under(a,"새로 만들기 100"),under(b,`다시 쓰기 ${100-m[1]}`,{tone:"ok"}),K.tag("cl",112,40,0,`캔 ${S.cans}개`,"mute",30),under(ph,`충전 ${num(S.cans*CAN/CH)}번`,{tone:"sun"})]}; }}
    ]};
})();

/* ═════════ 4. 몸을 이루는 원소 ═════════ */
const TRACE=(()=>{
  const K=ART.chem5Jar.kit, fx=K.f;
  // 몸무게에서 차지하는 몫 %, 원자량, 색. 나머지(칼륨, 황, 나트륨, 염소, 마그네슘 등)는 원자량 32로 어림
  const BODY=[["산소","O",65,15.999,"#e0493a",8],["탄소","C",18.5,12.011,"#434c58",6],["수소","H",9.5,1.008,"#dfe6ee",1],["질소","N",3.2,14.007,"#4a72dd",7],["칼슘","Ca",1.5,40.078,"#5fae52"],["인","P",1.0,30.974,"#ef9035"],["나머지","",1.3,32,"#8e72c9"]];
  const MASS=BODY.map(b=>b[2]/100), CNT=(()=>{ const n=BODY.map(b=>b[2]/b[3]), s=n.reduce((a,b)=>a+b); return n.map(x=>x/s); })();
  const HB=150*1.34, PL=3; // 피 1L에 헤모글로빈 150g, 1g이 산소 1.34mL. 물에 녹은 산소 3mL
  const TX=4*126.904/(15*12.011+11*1.008+4*126.904+14.007+4*15.999); // 티록신 C₁₅H₁₁I₄NO₄ 속 요오드 몫
  // 70kg 어른 몸 속 양(mg, 어림), 원자량, 하는 일
  const TR=[["철","Fe",26,4000,55.845,"피가 산소를 나르게 해요."],["아연","Zn",30,2300,65.38,"수백 가지 효소가 일하게 도와요."],["구리","Cu",29,80,63.546,"철을 쓰고 에너지를 만드는 효소에 들어가요."],["요오드","I",53,15,126.904,"갑상샘 호르몬의 재료예요."],["셀레늄","Se",34,15,78.971,"몸을 지키는 효소에 들어가요."],["코발트","Co",27,1.5,58.933,"비타민 B12 한가운데에 있어요."]];
  const amt=mg=>mg>=1000?fx(mg/1000,1)+"g":mg>=10?num(mg)+"mg":fx(mg,1)+"mg";
  // 하루 권장량과 상한(어른 남자, 한국 영양소 섭취기준 어림)
  const DS=[["셀레늄","µg",60,400],["아연","mg",10,35],["철","mg",10,45]], score=(q,u)=>q<1?30+130*q:q<=u?160:Math.max(14,160-(q-u)*55);
  const ORI=[["수소","빅뱅","우주가 생기고 몇 분 만에 만들어졌어요."],["탄소·질소·산소","별 속","별 속에서 가벼운 원자핵이 합쳐져 생겼고, 별이 숨을 다하며 우주로 뿌렸어요."],["칼슘","큰 별의 폭발","아주 큰 별이 일생 끝에 터질 때 많이 생겨 흩어졌어요."],["철","별의 폭발","별이 터질 때 많이 생겼어요. 작은 별의 잔해(백색 왜성)가 터질 때 특히 많아요."],["요오드·금","중성자별 충돌","철보다 무거운 원소 중 많은 수가 중성자별끼리 부딪칠 때 생겨요. 2017년에 실제로 관측했어요."]];
  const POS={air:[-220,0],plant:[0,-170],man:[220,0],soil:[0,170]}, TOP={air:100,plant:180,man:120,soil:22}, NM={air:"공기",plant:"식물",man:"사람",soil:"흙"};
  const CYC=[{el:"C",o:["air","plant","man","soil"],t:{air:"이산화탄소(CO₂) 속에 있어요. 바람을 타고 온 세상을 떠다녀요.",plant:"잎이 햇빛으로 CO₂를 붙잡아 당분을 만들어요. 이것이 <b>광합성</b>이에요.",man:"식물을 먹으면 탄소가 몸의 일부가 돼요. 일부는 숨으로 바로 공기에 돌아가요.",soil:"똥과 죽은 몸을 작은 생물이 분해하며 CO₂를 내놓아 공기로 돌려보내요."}},
    {el:"N",o:["air","soil","plant","man"],t:{air:"질소 분자(N₂)로 떠다녀요. 세 겹 결합이라 그대로는 거의 못 써요.",soil:"콩 뿌리의 세균과 번개가 N₂를 쪼개 흙 속 질소 화합물로 바꿔요.",plant:"뿌리가 흙 속 질소를 빨아들여 단백질을 만들어요.",man:"먹어서 단백질을 얻어요. 오줌과 죽은 몸은 흙으로 가고, 세균이 다시 N₂로 돌려보내요."}}];
  return {id:"life",title:"몸을 이루는 원소",sub:"우리 몸은 몇 가지 원소로 거의 다 채워져 있고, 아주 조금 필요한 원소도 있어요.",legend:SIM,key:"인체 원소 산소 탄소 수소 질소 철 헤모글로빈 요오드 갑상샘 미량 원소 셀레늄 별 핵융합 탄소 순환 질소 순환",
    init:()=>({step:0,kg:50,bm:0,hb:0,slot:4,yr:10,src:0,tr:0,ds:0,dx:2,ori:0,cy:0,at:0,lap:0}), enter:S=>{ S.at=0; S.lap=0; },
    changed:(S,k)=>{ if(k==="cy"){ S.at=0; S.lap=0; } },
    acts:{next:S=>{ S.at=(S.at+1)%4; if(!S.at) S.lap++; }},
    goals:[["몸을 이루는 원소",0],["철과 요오드가 하는 일",1],["조금 필요한 원소와 알맞은 양",3],["원소가 온 곳",5],["원소가 도는 길",6]],
    hud:S=>{ const s=S.step; if(s===0) return S.bm?[["가장 많은 원자","수소",0],["수소 원자",fx(CNT[2]*100,1)+"%",1]]:[["몸무게",S.kg+"kg",0],["산소",fx(S.kg*.65,1)+"kg",1]];
      if(s===1){ const v=S.hb?PL:HB*S.slot/4+PL; return [["피 1L 속 산소",num(v)+"mL",1],["실은 자리",S.hb?"없음":S.slot+" / 4",0]]; }
      if(s===2){ const mg=.15*365*S.yr; return [["필요한 요오드",mg>=1000?fx(mg/1000,1)+"g":num(mg)+"mg",1],["쌀알로",num(mg/20)+"톨",0]]; }
      if(s===3){ const t=TR[S.tr]; return [["몸 속 양",amt(t[3]),1],["원자 수",K.kbig(t[3]/1000/t[4]*6.022e23)+"개",0]]; }
      if(s===4){ const d=DS[S.ds]; return [["하루 먹는 양",num(S.dx/2*d[2])+d[1],1],["상한",d[3]+d[1],0]]; }
      if(s===5) return [["생긴 곳",ORI[S.ori][1],1],["몸 속 원자 중 수소",fx(CNT[2]*100,0)+"%",0]]; const c=CYC[S.cy]; return [["지금 있는 곳",NM[c.o[S.at]],1],["돈 바퀴",S.lap+"바퀴",0]]; },
    steps:[
      {n:"네 가지 원소",k:"직접 해보기",h:"몸은 무엇으로 되어 있을까요?",
       b:`<p>몸을 원소로 나눠 보면 <b>산소, 탄소, 수소, 질소</b> 네 가지가 거의 다예요. 몸의 60%쯤이 물(H₂O)이라 산소와 수소가 많아요.</p>`,
       c:S=>ctl(range("몸무게","kg",S.kg,20,100,5,S.kg+"kg","20kg","100kg")+picks("견주는 기준","bm",["무게로","원자 개수로"],S.bm))+(S.bm?`<p>원자 개수로 세면 수소가 <b>${fx(CNT[2]*100,0)}%</b>로 가장 많아요. 가장 가벼운 원자라 무게로는 9.5%뿐이에요.</p>`:`<p>산소 ${fx(S.kg*.65,1)}kg, 탄소 ${fx(S.kg*.185,1)}kg, 수소 ${fx(S.kg*.095,1)}kg, 질소 ${fx(S.kg*.032,1)}kg. 네 가지가 몸무게의 <b>96%</b>예요.</p>`),
       r:`탄소는 단백질, 지방, 탄수화물 같은 큰 분자의 뼈대예요. 칼슘과 인은 주로 뼈에 있어요.`,
       scene:S=>{ const v=S.bm?CNT:MASS, ord=v.map((x,i)=>i).sort((a,b)=>v[b]-v[a]), bd=part("chem5Body","body",-200,30,{w:110,d:80,h:270,bands:ord.map(i=>[BODY[i][4],v[i]])}), T=[0,1,2,3].map(i=>part("tileO","t"+i,30+i*85,-50,{el:BODY[i][1],no:BODY[i][5],name:BODY[i][0],w:70,d:16,h:88}));
         return {B:[bd,...T],L:[under(bd,S.bm?"원자 개수로 채운 몸":`몸무게 ${S.kg}kg`),...T.map((t,i)=>under(t,S.bm?fx(v[i]*100,1)+"%":fx(S.kg*v[i],1)+"kg",{tone:(S.bm?i===2:i===0)?"sun":"mute"}))]}; }},
      {n:"철과 산소",k:"직접 해보기",h:"피 속 철이 산소를 날라요",legend:"피 1L에 헤모글로빈 150g, 1g이 산소 1.34mL를 싣는다고 보고 계산했어요.",
       b:`<p>피가 빨간 것은 <b>헤모글로빈</b> 속 철 때문이에요. 헤모글로빈 하나에 철이 4개 있고, 철마다 산소 분자를 하나씩 실어요.</p>`,
       c:S=>{ const v=HB*S.slot/4+PL; return ctl(picks("산소를 싣는 방법","hb",["헤모글로빈과 함께","물에 녹기만"],S.hb)+(S.hb?"":GAP+range("산소가 붙은 철","slot",S.slot,0,4,1,S.slot+"개","0개","4개")))+`<p>${S.hb?`물에 녹기만 하면 피 1L에 산소가 <b>${PL}mL</b>쯤뿐이에요. 헤모글로빈이 있으면 ${num((HB+PL)/PL)}배 넘게 실어요.`:`피 1L가 산소를 <b>${num(v)}mL</b> 실어요. ${S.slot===4?"네 자리가 모두 찼어요. 허파를 막 지난 피는 거의 이래요.":S.slot?"빈 자리가 남았어요.":"산소를 모두 내려놓은 상태예요."}`}</p>`; },
       r:`일산화탄소는 산소보다 200배쯤 세게 철 자리에 붙어 산소 자리를 빼앗아요. 그래서 아주 위험해요.`,
       scene:S=>{ const pad=part("pad","hbp",-130,0,{w:270,d:250,h:10,m:"bad"}), sq=[[-65,-65],[65,-65],[-65,65],[65,65]], fe=sq.map(([dx,dy],i)=>part("atomO","fe"+i,-130+dx,dy,{z:10,el:"Fe",w:50,d:50,h:66,dim:S.hb})), ox=S.hb?[]:sq.slice(0,S.slot).map(([dx,dy],i)=>part("molO","ox"+i,-130+dx,dy,{z:76,f:"O2",w:90,d:60,h:100,k:1.1})), v=S.hb?PL:HB*S.slot/4+PL, b=part("bar","o2b",190,60,{w:70,d:64,h:Math.max(4,v*.8),m:"acc",grow:1});
         return {B:[pad,...fe,...ox,b],L:[under(pad,S.hb?"헤모글로빈 없이":"헤모글로빈 하나 (철 4개)"),above(b,num(v)+"mL",{tone:"sun"}),under(b,"피 1L 속 산소")]}; }},
      {n:"요오드와 소금",k:"직접 해보기",h:"평생 필요한 요오드는 얼마일까요?",legend:"하루 0.15mg, 쌀 한 톨 0.02g으로 계산했어요.",
       b:`<p>목의 갑상샘은 <b>요오드</b>로 호르몬을 만들어요. 그 호르몬(티록신) 무게의 ${fx(TX*100,0)}%가 요오드예요. 하루 필요량은 0.15mg쯤이에요.</p>`,
       c:S=>{ const mg=.15*365*S.yr; return ctl(range("햇수","yr",S.yr,1,80,1,S.yr+"년","1년","80년")+picks("어디서 얻나요?","src",["요오드 넣은 소금","미역과 다시마"],S.src))+`<p>${S.yr}년 동안 모두 <b>${mg>=1000?fx(mg/1000,1)+"g":num(mg)+"mg"}</b>, 쌀알 ${num(mg/20)}톨 무게쯤이에요. ${S.src?"해조류에 많아서, 우리나라는 소금에 따로 넣지 않는 편이에요.":"많은 나라가 소금에 요오드를 조금 넣어요."}</p>`; },
       r:`요오드가 모자라 갑상샘이 커지는 일을 막으려고 요오드 넣은 소금이 널리 퍼졌어요.`,
       scene:S=>{ const gr=Math.round(.15*365*S.yr/20), n=Math.min(100,gr), src=part("powderO","src",-220,40,{w:110,d:110,h:44,c:S.src?"#3f5f3a":"#ffffff"}), io=part("atomO","io",-220,-150,{el:"I",w:60,d:60,h:84}), G=seq(n,i=>part("pack","gr"+i,60+(i%10)*17,-80+Math.floor(i/10)*17,{w:11,d:7,h:5,m:"white",delay:i*6}));
         return {B:[src,io,...G],L:[under(src,S.src?"미역·다시마":"요오드 넣은 소금"),above(io,"요오드 I",{tone:"sun"}),K.tag("gl",160,100,0,`쌀알 ${num(gr)}톨${gr>100?" (100톨만 그림)":""}`,"mute",28)]}; }},
      {n:"미량 원소",k:"직접 해보기",h:"적지만 없으면 안 되는 미량 원소",legend:"70kg 어른 기준으로 흔히 인용하는 어림값이에요. 사람마다 달라요.",
       b:`<p>몸무게의 0.01%도 안 되지만 없으면 안 되는 원소들이 있어요. 이것을 <b>미량 원소</b>라고 해요. 막대는 한 칸이 10배씩 커지는 눈금이에요.</p>`,
       c:S=>{ const t=TR[S.tr]; return ctl(picks("어떤 원소?","tr",TR.map(x=>x[0]),S.tr))+`<p>몸에 <b>${amt(t[3])}</b> 있어요. ${t[5]} 원자로 세면 약 ${K.kbig(t[3]/1000/t[4]*6.022e23)}개나 돼요.</p>`; },
       r:`대부분 효소나 단백질 한가운데에 끼어 일을 도와요. 양은 적어도 원자 개수는 어마어마해요.`,
       scene:S=>{ const t=TR[S.tr], tl=part("tileO","tile",-260,60,{el:t[1],no:t[2],name:t[0],w:100,d:20,h:120}), B=TR.map((x,i)=>part("bar","tb"+i,-110+i*85,-30,{w:54,d:50,h:12+Math.log10(x[3]*10)*36,m:i===S.tr?"sun":"steel",grow:1,delay:i*40}));
         return {B:[tl,...B],L:[...B.map((b,i)=>under(b,TR[i][1],{tone:i===S.tr?"":"mute"})),above(B[S.tr],amt(t[3]),{tone:"sun"})]}; }},
      {n:"많으면 독",k:"직접 해보기",h:"양이 독을 만들어요",legend:"곡선은 설명을 위한 그림이에요. 숫자는 한국 영양소 섭취기준(어른 남자)의 어림값이에요.",
       b:`<p>필요한 원소도 너무 많으면 해로워요. ‘<b>양이 독을 만든다</b>’는 말이 있어요. 권장량과 상한 사이가 알맞은 범위예요.</p>`,
       c:S=>{ const d=DS[S.ds], q=S.dx/2, u=d[3]/d[2]; return ctl(picks("어떤 원소?","ds",DS.map(x=>x[0]),S.ds)+GAP+range("하루 먹는 양(권장량의 몇 배)","dx",S.dx,0,20,1,fx(q,1)+"배","0배","10배"))+`<p>하루 ${num(q*d[2])}${d[1]}: 권장량 ${d[2]}${d[1]}의 ${fx(q,1)}배예요. ${q<.5?"<b>모자라요.</b> 오래 이어지면 몸이 제 일을 못 해요.":q<=u?"알맞은 범위예요.":`상한 ${d[3]}${d[1]}을 넘었어요. <b>많으면 오히려 해로워요.</b>`}</p>`; },
       r:`납이나 수은처럼 몸에 필요한 양이 없는 원소도 있어요. 이런 것은 조금만 쌓여도 해로워요.`,
       scene:S=>{ const d=DS[S.ds], u=d[3]/d[2], B=seq(21,i=>part("bar","d"+i,-250+i*25,0,{w:20,d:56,h:score(i/2,u),m:i===S.dx?"sun":(i/2<.5||i/2>u)?"bad":"green",grow:1,delay:i*12}));
         return {B,L:[above(B[S.dx],fx(S.dx/2,1)+"배",{tone:"sun"}),under(B[0],"0배"),under(B[20],"10배"),under(B[Math.min(20,Math.floor(u*2))],"상한",{tone:"bad"})]}; }},
      {n:"별에서 온 원소",k:"직접 해보기",h:"몸 속 원자는 어디서 왔을까요?",
       b:`<p>몸을 이루는 원자는 모두 우주 어딘가에서 만들어졌어요. 별 속에서는 원자핵이 합쳐지며 새 원소가 생겨요(<b>핵융합</b>).</p>`,
       c:S=>{ const o=ORI[S.ori]; return ctl(picks("어떤 원소?","ori",ORI.map(x=>x[0]),S.ori))+`<p>${o[2]}${S.ori?"":` 몸 속 원자 100개 중 <b>${fx(CNT[2]*100,0)}개</b>가 이렇게 오래된 수소예요.`}</p>`; },
       r:`그래서 ‘우리는 별의 먼지로 만들어졌다’고 말해요. 원자핵이 쪼개지는 핵분열은 다른 앱에서 다뤄요.`,
       scene:S=>{ const h=CNT[2], bd=part("chem5Body","body",-220,40,{w:100,d:70,h:250,bands:[[S.ori?"#dfe6ee":"#ffd35c",h],[S.ori?"#ffd35c":"#8e72c9",1-h]]}), X=130, Y=-40, B=[bd], o=S.ori;
         if(o===0) B.push(...K.burst("sp",X,Y,190,120,16,i=>i%2?"#fff3b0":"#ffffff",18),part("atomO","core",X,Y,{z:160,w:50,d:50,h:64,el:"X",c:"#fff8d6",text:""}));
         if(o===1) B.push(part("atomO","core",X,Y,{z:60,w:150,d:150,h:190,el:"X",c:"#ffc93d",text:""}));
         if(o===2||o===3) B.push(...K.burst("sp",X,Y,180,115,14,i=>i%2?"#ff9a5a":"#ffd35c",22),part("atomO","core",X,Y,{z:150,w:46,d:46,h:60,el:"X",c:"#ffffff",text:""}));
         if(o===4) B.push(...K.burst("sp",X,Y,180,115,14,"#f3c74d",18),part("atomO","core",X-30,Y+30,{z:150,w:46,d:46,h:60,el:"X",c:"#a9c8ff",text:""}),part("atomO","ns",X+30,Y-30,{z:150,w:46,d:46,h:60,el:"X",c:"#a9c8ff",text:""}));
         return {B,L:[under(bd,S.ori?"노랑: 별에서 온 원자":"노랑: 빅뱅에서 온 수소"),K.tag("src",X,Y,330,ORI[o][1],"sun")],V:[[X,Y,340]]}; }},
      {n:"원소가 도는 길",k:"직접 해보기",h:"원자 하나를 따라가 봐요",
       b:`<p>원자는 없어지지 않고 자리만 옮겨요. 같은 원자가 공기, 식물, 몸, 흙을 돌고 또 돌아요. 원자 하나를 따라가 봐요.</p>`,
       c:S=>{ const c=CYC[S.cy], k=c.o[S.at]; return ctl(picks("어떤 원소?","cy",["탄소","질소"],S.cy)+act("next","다음 자리로"))+`<p><b>${NM[k]}</b>: ${c.t[k]}</p>`; },
       r:`지금 내 몸의 탄소 원자도 예전에는 공룡이나 나무의 몸이었을지 몰라요. 화석 연료를 태우면 땅속 탄소가 공기로 빨리 돌아와요.`,
       scene:S=>{ const c=CYC[S.cy], k=c.o[S.at], ob={air:part("chem5Jar","air",...POS.air,{w:120,d:100,h:100,mix:[["#4a72dd",24,1],["#e0493a",7,1],["#434c58",S.cy?0:3,0]],seed:4,dot:3.6}),plant:part("chem5Body","plant",...POS.plant,{kind:"plant",w:90,d:70,h:180}),man:part("person","man",...POS.man,{w:60,d:60,h:120,m:"acc"}),soil:part("pad","soil",...POS.soil,{w:150,d:120,h:22,m:"card"})};
         const tok=part("atomO","tok",...POS[k],{z:TOP[k]+6,el:c.el,w:46,d:46,h:62}), W=c.o.map((a,i)=>K.ray(ob[a],ob[c.o[(i+1)%4]],{flow:i===S.at?go2(1.4,"sun",2):null}));
         return {B:[...Object.values(ob),tok],L:[...Object.keys(ob).map(n=>under(ob[n],NM[n],{tone:n===k?"sun":"mute"}))],W}; }}
    ]};
})();
