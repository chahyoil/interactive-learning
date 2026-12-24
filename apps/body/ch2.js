"use strict";
/* ═════════ 2장 먹고 쓰기 ═════════ */

/* ───── 2장 부품: 물컵, 미토콘드리아, 네프론 ───── */
{ const mix=(h,t,k)=>{ const a=parseInt(h.slice(1),16), b=parseInt(t.slice(1),16); return "#"+[16,8,0].map(s=>Math.round(((a>>s)&255)*(1-k)+((b>>s)&255)*k).toString(16).padStart(2,"0")).join(""); };
  // 투명한 컵: lv(0~1) 만큼 c 색 물이 차요
  ART.body2Cup=(w,d,h,o)=>{ const r=w/2-3, x=w/2, y=d/2, lv=Math.max(0,Math.min(1,o.lv??.6)), c=o.c||"#a9d3f0", q=v=>v.toFixed(1), [a,b]=P(x,y,0), rx=r*RX, ry=r*RY; let s=disc(x,y,0,r,"rgba(150,185,225,.3)");
    if(lv>.004) s+=cyl(x,y,1.5,r*.9,Math.max(1.5,(h-8)*lv),[mix(c,"#ffffff",.35),c,mix(c,"#000000",.22)]);
    return s+`<path d="M${q(a-rx)} ${q(b-h)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-h)}" style="fill:rgba(190,215,240,.2)"/><ellipse cx="${q(a)}" cy="${q(b-h)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.16)"/><path class="i" d="M${q(a-rx*.72)} ${q(b-h*.82)}V${q(b-h*.18)}" style="stroke:rgba(255,255,255,.75);stroke-width:4"/>`; };
  // 미토콘드리아: dim(0~1) 산소가 모자란 정도, on 이면 ATP 불꽃
  ART.body2Mito=(w,d,h,o)=>{ const k=o.dim||0, f=mix("#f0a35c","#d8cbbf",k), f2=mix("#fbd3a3","#eee6de",k), cr=mix("#d9782f","#b3a597",k);
    const zz="M-31-50"+seq(8,i=>`L${-26+i*7.5} ${i%2?-36:-64}`).join("")+"L31-50";
    return bb(w,d,h,pa("M-46-50C-46-74-24-80 0-80C24-80 46-74 46-50C46-26 24-20 0-20C-24-20-46-26-46-50Z",f)+pa("M-37-50C-37-68-20-72 0-72C20-72 37-68 37-50C37-32 20-28 0-28C-20-28-37-32-37-50Z",f2,NN)+ln(zz,cr,3.4)+(o.on?[[38,-86,6],[48,-72,4.5],[26,-95,4]].map(([x,y,r])=>ci(x,y,r,"var(--sun)")).join(""):"")); };
  // 네프론: 실뭉치 핏줄(사구체)과 그것을 감싼 주머니, 이어지는 관
  ART.body2Neph=(w,d,h,o)=>{ const R=o.off?"#c9b3ae":RED, T="#f2d27c", tube=(p,c,k)=>ln(p,"var(--line-art,#23211d)",k+3)+ln(p,c,k);
    return bb(w,d,h,tube("M-50-74C-36-74-30-70-20-68",R,8)+tube("M-50-56C-38-56-30-58-20-60",o.off?"#b7a5a1":REDD,7)+tube("M-24.2-74.5A21 21 0 1 1-24.2-53.5","#f6d9cf",7)+tube("M10-50C22-42 30-46 32-36S20-24 28-15S42-6 48-3",T,9)+[[-14,-70],[-2,-73],[-12,-58],[1,-60],[-7,-65]].map(([x,y],i)=>ci(x,y,i===4?6:7.2,i%2?REDL:R)).join("")); };
  Object.assign(SIZE,{body2Cup:[80,80,110],body2Mito:[110,60,90],body2Neph:[100,60,120]});
}

/* ───── 음식이 지나가는 길: 단계 더하기 ───── */
{
  const ENZ=[["위의 효소(펩신)",2,1],["이자에서 온 효소",7.5,1.3]], work=(e,ph)=>Math.exp(-((ph-ENZ[e][1])**2)/(2*ENZ[e][2]**2)), PHS=seq(17,i=>1+i*.5);
  more(KEEP["digestion"],{init:{ph:2,enz:0,cut:0},goals:[["효소가 좋아하는 산성도",0],["쓸개즙이 기름을 쪼개는 까닭",1]],steps:[
    {n:"산성도",k:"직접 해보기",h:"효소마다 좋아하는 산성도가 달라요",legend:"효소가 일하는 정도는 모양만 보여 주는 모형이에요.",
     b:`<p>위 속은 레몬즙만큼 시큼한 <b>산성</b>이에요. 위의 효소는 여기서 가장 잘 일하고, 작은창자의 효소는 중성 가까이에서 잘 일해요.</p>`,
     c:S=>{ const w=work(S.enz,S.ph); return ctl(picks("효소","enz",ENZ.map(e=>e[0]),S.enz)+range("산성도","ph",S.ph,1,9,.5,"pH "+S.ph,"강한 산성","약한 염기성"))+`<p>pH ${S.ph}에서는 가장 잘 일할 때의 <b>${pct(w)}</b>만큼 일해요. ${S.ph<=3.5?"위 속과 비슷한 산성도예요.":S.ph<6?"위와 작은창자 사이쯤이에요.":"작은창자 속과 비슷해요."}</p>`; },
     r:`위산은 pH 1.5~3.5쯤이에요. 이자액이 산을 누그러뜨려서 작은창자 속은 pH 6~7.5쯤이 돼요.`,
     hud:S=>[["산성도","pH "+S.ph,0],["효소가 일하는 정도",pct(work(S.enz,S.ph)),1]],
     scene:S=>{ const i=Math.round((S.ph-1)*2), v=PHS.map(p=>work(S.enz,p)), B=chart(v,{x:-150,y:50,sp:22,w:18,d:50,unit:170,id:"ph",lag:15,tone:k=>k===i?"sun":S.enz?"acc":"bad"}), st=part("stomachO","stO",-250,130,{w:80,d:60,h:120}), gt=part("gutO","gtO",210,-150,{w:80,d:60,h:120});
       return {B:[st,gt,...B],L:[above(B[i],`pH ${S.ph} · ${pct(v[i])}`,{tone:"sun"}),under(st,"위 pH 2쯤",{tone:S.ph<=3.5?"sun":"mute"}),under(gt,"작은창자 pH 7쯤",{tone:S.ph>=6?"sun":"mute"})],V:[[-160,50,190],[210,50,0],[-250,130,0]]}; }},
    {n:"쓸개즙",k:"직접 해보기",h:"기름방울을 잘게 쪼개요",legend:"부피가 같은 방울을 똑같이 나눈다고 보고 계산했어요.",
     b:`<p>기름은 물과 섞이지 않고 큰 방울로 뭉쳐요. 간이 만들어 쓸개에 모아 둔 <b>쓸개즙</b>이 기름방울을 잘게 쪼개요. 효소는 방울의 겉에서만 일할 수 있어요.</p>`,
     c:S=>ctl(range("쪼갠 횟수","cut",S.cut,0,5,1,S.cut+"번","그대로","다섯 번"))+`<p>${S.cut?`방울이 <b>${big(8**S.cut)}개</b>가 됐어요. 지름이 반인 방울 8개로 나눌 때마다 겉넓이가 2배씩 늘어서, 지금은 <b>${2**S.cut}배</b>예요.`:"아직 큰 방울 하나예요. 효소는 겉에만 닿아서 일이 더뎌요."}</p>`,
     r:`쓸개즙에는 소화 효소가 없어요. 세제처럼 기름을 잘게 흩어 놓으면, 이자에서 온 효소가 지방을 쪼개요.`,
     hud:S=>[["방울 수",big(8**S.cut)+"개",0],["겉넓이",2**S.cut+"배",1]],
     scene:S=>{ const lv=part("liverO","lvO",-250,10,{w:100,d:60,h:110}), n=Math.min(4,2**S.cut), sp=150/n, sz=Math.max(6,150/2**S.cut*.86), B=[];
       for(let a=0;a<n;a++) for(let b=0;b<n;b++) for(let c=0;c<n;c++) B.push({id:"fd"+(a*16+b*4+c),x:-15+a*sp+(sp-sz)/2,y:-65+b*sp+(sp-sz)/2,z:c*sp+(sp-sz)/2,w:sz,d:sz,h:sz,...CYL,tone:"sun",delay:(a+b+c)*30});
       const bar=part("bar","sa",250,90,{w:56,d:56,h:20+2**S.cut*5,m:"sun",grow:1}), zone={x:-15,y:-65,w:150,d:150};
       return {B:[lv,...B,bar],L:[under(lv,"간과 쓸개"),{id:"dl",x:60,y:10,z:150,dy:-30,text:S.cut>2?`방울 ${big(8**S.cut)}개 (64개만 그렸어요)`:`기름방울 ${8**S.cut}개`,tone:"sun"},above(bar,`겉넓이 ${2**S.cut}배`,{tone:"sun"})],W:[{...link(lv,zone),flow:go2(1.6,"green")}],V:[[250,90,190],[-15,-65,150]]}; }}
  ]});
}

/* ───── 밥이 힘이 되기까지 ───── */
const ENERGY=(()=>{
  const bmrOf=S=>10*S.wt+6.25*S.ht-5*30+(S.sex?-161:5);
  const ACT=[["거의 앉아서",1.2],["가볍게 움직임",1.375],["꽤 움직임",1.55],["운동을 많이",1.725]];
  const ORGS=[["뇌","brainO",.2],["간","liverO",.2],["근육","muscleO",.2],["심장","heartO",.1]];
  // 탄수화물, 단백질, 지방(g). 널리 쓰이는 어림값
  const FOOD=[["밥 한 공기",65,5,1,"대부분이 탄수화물이에요."],["달걀 하나",0,6,5,"작지만 단백질과 지방이 함께 있어요."],["우유 한 컵",10,6,7,"세 가지가 고루 들어 있어요."],["식용유 한 숟가락",0,0,13,"거의 다 지방이라 양이 적어도 열량이 커요."]];
  const kcalOf=f=>[f[1]*4,f[2]*4,f[3]*9], NUT=["탄수화물","단백질","지방"], r10=v=>Math.round(v/10)*10;
  const atp=S=>2+28*S.o2/100, need=S=>300/atp(S), lact=S=>2*(1-S.o2/100)*need(S);
  const gly=t=>100*Math.exp(-t/10), share=t=>{ const c=.55*Math.exp(-t/10)+.05, p=.04+.14*(t/30)*Math.exp(1-t/30); return [c,1-c-p,p]; };
  const watt=S=>bmrOf(S)*4184/86400, used=S=>watt(S)+S.wk/.25, heat=S=>used(S)-S.wk;
  return {id:"energy",title:"밥이 힘이 되기까지",sub:"먹은 것이 몸을 움직이고 데우는 힘이 되기까지의 길이에요.",legend:SIM,key:"기초 대사량 칼로리 kcal 탄수화물 단백질 지방 글리코겐 미토콘드리아 ATP 젖산 케톤 체온",
    init:()=>({step:0,sex:0,wt:65,ht:170,act:1,food:0,kc:10000,o2:100,hr:12,wk:0}),
    goals:[["가만히 있어도 쓰는 열량",0],["하루에 쓰는 세 몫",1],["영양소마다 다른 열량",2],["글리코겐과 지방으로 쌓기",3],["세포 속 발전소",4],["산소가 모자랄 때",5],["굶으면 꺼내 쓰는 순서",6],["에너지가 열이 되는 몫",7]],
    hud:S=>{ const s=S.step, b=bmrOf(S);
      if(s===0) return [["기초 대사량",num(b)+"kcal",1],["한 시간에",num(b/24)+"kcal",0]];
      if(s===1){ const t=b*ACT[S.act][1]; return [["하루에 쓰는 열량",num(t)+"kcal",1],["기초 대사의 몫",pct(b/t),0]]; }
      if(s===2){ const k=kcalOf(FOOD[S.food]), m=argmax(k); return [["열량","약 "+num(r10(k[0]+k[1]+k[2]))+"kcal",1],["가장 큰 몫",NUT[m],0]]; }
      if(s===3) return [["글리코겐으로",num1(S.kc/1000)+"kg",0],["지방으로",num1(S.kc/9/1000)+"kg",1]];
      if(s===4) return [["연료","포도당·지방",0],["담는 곳","ATP",1]];
      if(s===5) return [["포도당 하나에 ATP",num(atp(S))+"개",1],["필요한 포도당",num(need(S))+"개",0]];
      if(s===6) return [["간의 글리코겐",num(gly(S.hr))+"g",0],["지방의 몫",pct(share(S.hr)[1]),1]];
      return [["몸이 쓰는 힘",num(used(S))+"W",0],["열로 나가는 힘",num(heat(S))+"W",1]]; },
    steps:[
      {n:"하루 열량",k:"직접 해보기",h:"가만히 있어도 열량을 써요",
       b:`<p>숨 쉬고 심장이 뛰고 체온을 지키는 데만 드는 열량을 <b>기초 대사량</b>이라고 해요. 키, 몸무게, 나이로 어림해요.</p>`,
       c:S=>ctl(picks("성별","sex",["남자","여자"],S.sex)+range("몸무게","wt",S.wt,40,100,1,S.wt+"kg","40kg","100kg")+range("키","ht",S.ht,140,195,1,S.ht+"cm","140cm","195cm"))+`<p>30살이면 10×${S.wt} + 6.25×${S.ht} − 150 ${S.sex?"− 161":"+ 5"} = <b>${num(bmrOf(S))}kcal</b>. 어림식이라 실제와 10% 넘게 다르기도 해요.</p>`,
       legend:"장기별 몫은 널리 알려진 어림값이에요.",
       scene:S=>{ const b=bmrOf(S), B=[], L=[]; ORGS.forEach(([t,a,k],i)=>{ const x=-225+i*150, bar=part("bar","ob"+i,x,30,{w:74,d:64,h:b*k*.36,m:i===2?"bad":"acc",grow:1,delay:i*60}), o={...part(a,"org"+i,x,30,{h:a==="muscleO"?120:a==="brainO"?80:90}),z:bar.h}; B.push(bar,o); L.push(under(bar,`${t} ${num(b*k)}kcal`,{tone:i<2?"sun":"mute"})); });
         return {B,L,V:[[-225,30,250],[225,30,0]]}; }},
      {n:"세 몫",k:"직접 해보기",h:"하루에 쓰는 열량은 세 몫이에요",
       b:`<p>하루에 쓰는 열량은 <b>기초 대사</b>, 움직이는 데 드는 몫, 그리고 먹은 것을 소화하는 데 드는 몫(약 10%)을 더한 거예요.</p>`,
       c:S=>{ const b=bmrOf(S), t=b*ACT[S.act][1]; return ctl(picks("하루를 어떻게 보내나요?","act",ACT.map(a=>a[0]),S.act))+`<p>기초 대사량 ${num(b)}kcal × ${ACT[S.act][1]} = 하루 <b>${num(t)}kcal</b>쯤이에요. 그중 기초 대사가 ${pct(b/t)}로 가장 큰 몫이에요.</p>`; },
       r:`곱하는 수(1.2~1.7쯤)도 어림이에요. 같은 사람도 날마다 움직임이 달라서 쓰는 양이 달라요.`,
       scene:S=>{ const b=bmrOf(S), t=b*ACT[S.act][1], dg=t*.1, mv=t-b-dg, u=.055, f=part("figure","fig",-210,0,{h:230,at:[["chest",.5],["arm",S.act/3],["leg",S.act/3]]}), b0=part("bar","sb",120,10,{w:80,d:70,h:b*u,m:"acc",grow:1}), b1={...part("bar","sd",120,10,{w:80,d:70,h:dg*u,m:"sun",grow:1}),z:b*u}, b2={...part("bar","sm",120,10,{w:80,d:70,h:mv*u,m:"green",grow:1}),z:(b+dg)*u};
         return {B:[f,b0,b1,b2],L:[under(b0,`기초 대사 ${num(b)}`,{tone:"sun"}),{id:"ld",x:b1.x+b1.w+70,y:b1.y+b1.d/2,z:b1.z+b1.h/2,dy:0,text:`소화 ${num(dg)}`,tone:"mute"},above(b2,`움직임 ${num(mv)}`,{tone:"ok"})],V:[[120,10,215]]}; }},
      {n:"세 영양소",k:"직접 해보기",h:"그램마다 내는 열량이 달라요",legend:"식품 성분은 널리 쓰이는 어림값이에요.",
       b:`<p>열량을 내는 영양소는 셋이에요. 1g마다 <b>탄수화물</b>과 <b>단백질</b>은 약 4kcal, <b>지방</b>은 약 9kcal를 내요.</p>`,
       c:S=>{ const f=FOOD[S.food], k=kcalOf(f), all=k[0]+k[1]+k[2]; return ctl(picks("무엇을 볼까요?","food",FOOD.map(x=>x[0]),S.food))+`<p>${f[1]}×4 + ${f[2]}×4 + ${f[3]}×9 = <b>약 ${num(r10(all))}kcal</b></p><p>${f[4]}${S.food===3?` 밥 한 공기의 ${pct(all/kcalOf(FOOD[0]).reduce((a,b)=>a+b))}쯤이에요.`:""}</p>`; },
       r:`물, 비타민, 무기질도 꼭 필요하지만 열량은 내지 않아요. 같은 음식도 양과 만드는 방법에 따라 성분이 달라요.`,
       scene:S=>{ const f=FOOD[S.food], k=kcalOf(f), bw=part("bowl","bw",-270,-100,{w:120,d:120,h:80,...(S.food===0?{}:{f:["#fff1c7","#fffdf6","#f2c94c"][S.food-1]})}), B=k.map((v,i)=>part("bar","nb"+i,-30+i*165,60,{w:64,d:58,h:Math.max(4,v*.6),m:["sun","bad","card"][i],grow:1,delay:i*60}));
         return {B:[bw,...B],L:[above(bw,f[0],{tone:"sun"}),...B.map((b,i)=>(i===2?under:above)(b,`${NUT[i]} ${f[i+1]}g · ${num(k[i])}kcal`,{tone:k[i]?"":"mute"}))],V:[[-30,60,180],[300,60,0]]}; }},
      {n:"쌓아 두기",k:"직접 해보기",h:"오래 둘 에너지는 지방으로",legend:"글리코겐 1g은 4kcal와 물 3g, 지방 1g은 9kcal로 어림했어요.",
       b:`<p>남는 에너지는 쌓아 둬요. 간과 근육에는 포도당을 엮은 <b>글리코겐</b>으로, 온몸의 지방 세포에는 <b>지방</b>으로 둬요. 어느 쪽이 가벼울까요?</p>`,
       c:S=>ctl(range("쌓아 둘 에너지","kc",S.kc,1000,40000,1000,num(S.kc)+"kcal","1,000","40,000"))+`<p>글리코겐으로 두면 붙잡은 물까지 <b>${num1(S.kc/1000)}kg</b>, 지방으로 두면 <b>${num1(S.kc/9/1000)}kg</b>이에요. 지방 쪽이 9분의 1쯤으로 가벼워요.</p>`,
       r:`글리코겐은 간과 근육을 합쳐 500g(약 2,000kcal)쯤만 둬요. 빨리 꺼내 쓸 몫만 글리코겐으로 두고, 오래 둘 것은 지방으로 쌓아요.`,
       scene:S=>{ const u=4.5, g=S.kc/4/1000, a=part("bar","gy",-40,40,{w:84,d:76,h:Math.max(3,g*u),m:"sun",grow:1}), w={...part("bar","gw",-40,40,{w:84,d:76,h:Math.max(3,g*3*u),m:"teal",grow:1}),z:Math.max(3,g*u)}, f=part("bar","ft",200,40,{w:84,d:76,h:Math.max(3,S.kc/9/1000*u),m:"card",grow:1}), lv=part("liverO","lvO",-300,-140,{w:90,d:50,h:90}), mu=part("muscleO","muO",-250,120,{h:120});
         return {B:[lv,mu,a,w,f],L:[above(w,`글리코겐+물 ${num1(S.kc/1000)}kg`,{tone:"sun"}),under(a,`글리코겐 ${num1(g)}kg`,{tone:"mute"}),above(f,`지방 ${num1(S.kc/9/1000)}kg`,{tone:"ok"}),above(lv,"간"),under(mu,"근육")],V:[[-40,40,190],[200,40,0]]}; }},
      {n:"발전소",k:"개념",h:"세포마다 작은 발전소가 있어요",
       b:`<p>세포 속 <b>미토콘드리아</b>는 포도당과 지방을 산소로 천천히 태워요. 나온 에너지는 <b>ATP</b>라는 작은 충전지에 담겨 근육을 당기고 물질을 나르는 데 쓰여요.</p><p>남은 이산화탄소는 숨으로 내보내요.</p>`,
       r:`ATP는 쓰자마자 다시 충전해서 써요. 하루 동안 다시 만드는 ATP를 모두 합치면 제 몸무게쯤 된다고 해요.`,
       scene:()=>{ const c=part("cellO","cl",-260,0,{w:110,d:70,h:140}), m=part("body2Mito","mt",60,0,{w:170,d:80,h:140,on:1}), g=part("sugar","in0",-80,-150,{h:60,w:50,d:40}), o=part("sugar","in1",60,-190,{h:60,w:50,d:40,text:"O₂",fs:24,m:"#bfe3ff"}), a=part("sugar","atp",270,40,{h:66,w:56,d:44,text:"ATP",fs:22,m:"#ffd15c"}), co=part("sugar","co2",240,-130,{h:56,w:50,d:40,text:"CO₂",fs:20,m:"#dfe6ee"});
         return {B:[c,g,o,m,co,a],L:[under(c,"세포 하나"),under(m,"미토콘드리아",{tone:"sun"}),above(g,"포도당"),above(o,"산소"),under(a,"ATP 충전지",{tone:"sun"}),above(co,"숨으로")],W:[{...link(c,m,{gap:20}),tone:"mute"},{...link(g,m,{turn:"x"}),flow:go2(1.8)},{...link(o,m),flow:go2(1.8,"acc")},{...link(m,a,{turn:"y"}),flow:go2(1.2,"sun",3)},{...link(m,co,{turn:"x"}),flow:go2(2,"acc",1)}]}; }},
      {n:"산소 부족",k:"직접 해보기",h:"산소가 모자라면 빨리 지쳐요",
       b:`<p>갑자기 힘껏 달리면 근육에 산소가 모자랄 수 있어요. 그러면 세포는 포도당을 반쯤만 쪼개 급히 ATP를 얻고, 남은 조각은 <b>젖산</b>이 돼요.</p>`,
       c:S=>ctl(range("산소가 넉넉한 정도","o2",S.o2,0,100,10,S.o2+"%","모자람","넉넉함"))+`<p>포도당 하나로 ATP <b>${num(atp(S))}개</b>를 얻어요. ATP 300개를 만들려면 포도당이 <b>${num(need(S))}개</b> 필요해요.${S.o2<50?` 산소가 넉넉할 때보다 ${num1(need(S)/10)}배 많아요.`:""}</p>`,
       r:`산소를 쓰면 포도당 하나에서 ATP를 30개쯤 얻는다고 어림해요. 젖산은 버려지지 않고, 나중에 심장과 간 등에서 다시 연료로 쓰여요.`,
       scene:S=>{ const n=Math.round(need(S)), k=Math.min(30,n), G=seq(k,i=>part("sugar","g"+i,-300+(i%6)*44,-150+Math.floor(i/6)*48,{delay:i*15})), m=part("body2Mito","mt",60,0,{w:170,d:80,h:140,dim:1-S.o2/100,on:S.o2>=50?1:0}), la=Math.min(12,Math.ceil(lact(S)/25)), Lc=seq(la,i=>part("sugar","la"+i,-200+(i%4)*44,120+Math.floor(i/4)*48,{text:"젖",fs:24,m:"#e6d3e8",delay:i*20})), a=part("sugar","atp",250,-100,{h:66,w:56,d:44,text:"ATP",fs:22,m:"#ffd15c"});
         return {B:[...G,m,a,...Lc],L:[{id:"gl",x:-190,y:-50,z:0,dy:-20,text:n>30?`포도당 ${n}개 (30개만 그렸어요)`:`포도당 ${n}개`,tone:"sun"},under(m,S.o2>=50?"산소로 태워요":"산소가 모자라요",{tone:S.o2>=50?"ok":"bad"}),above(a,"ATP 300개",{tone:"sun"}),...(la?[{id:"lal",x:-134,y:216,z:0,dy:20,text:`젖산 ${num(lact(S))}개`,tone:"mute"}]:[])],W:[{...link({x:-160,y:-100,w:10,d:10},m,{turn:"x"}),flow:go2(Math.max(.5,need(S)/30),"sun")},{...link(m,a,{turn:"y"}),flow:go2(1.2,"sun",3)}],V:[[-310,-160,0],[300,0,0],[-200,250,0]]}; }},
      {n:"굶으면",k:"직접 해보기",h:"굶으면 무엇부터 꺼내 쓸까요",legend:"연료를 바꿔 쓰는 순서를 보여 주는 모형이에요. 실제 속도는 사람마다 많이 달라요.",
       b:`<p>끼니 사이에는 간의 글리코겐을 꺼내 핏속 당을 맞춰요. 이것이 바닥나면 지방을 더 많이 쓰고, 근육의 단백질도 조금 헐어 당을 만들어요.</p>`,
       c:S=>{ const t=S.hr, g=gly(t); return ctl(range("마지막 끼니 뒤","hr",t,0,72,4,t+"시간","방금","3일"))+`<p>${t<8?"아직 먹은 것과 글리코겐으로 넉넉해요.":t<24?`간의 글리코겐이 <b>${num(g)}g</b> 남았어요. 지방을 쓰는 몫이 늘어요.`:t<48?"글리코겐이 거의 바닥났어요. 지방이 주된 연료가 되고, 단백질을 헐어 뇌에 줄 당을 만들어요.":"간이 지방으로 <b>케톤</b>을 만들어 뇌도 함께 써요. 덕분에 근육을 덜 헐어요."}</p>`; },
       r:`오래 굶으면 근육이 줄고 몸에 큰 부담이 돼요. 이 그림은 몸이 연료를 바꿔 쓰는 순서만 보여 줘요.`,
       scene:S=>{ const t=S.hr, sh=share(t), lv=part("liverO","lvO",-260,-60,{w:100,d:60,h:110}), cp=part("body2Cup","cp",-110,-150,{lv:gly(t)/100,c:"#f2c94c"}), B=sh.map((v,i)=>part("bar","fs"+i,-30+i*170,70,{w:66,d:60,h:Math.max(4,v*210),m:["sun","card","bad"][i],grow:1,delay:i*50})), kt=t>=48?[part("brainO","brO",-230,150,{w:90,d:60,h:100})]:[];
         return {B:[lv,cp,...B,...kt],L:[under(lv,"간"),above(cp,`글리코겐 ${num(gly(t))}g`,{tone:"sun"}),...B.map((b,i)=>(i===2?under:above)(b,`${["당","지방","단백질"][i]} ${pct(sh[i])}`,{tone:i===1?"ok":"mute"})),...(kt.length?[under(kt[0],"케톤도 써요",{tone:"sun"})]:[])],W:kt.length?[{...link(lv,kt[0]),flow:go2(1.6,"sun",2)}]:[],V:[[-30,70,200],[-230,150,0],[310,70,0]]}; }},
      {n:"열이 되는 몫",k:"직접 해보기",h:"쓴 에너지는 결국 열이 돼요",legend:"근육이 에너지의 25%를 힘으로 바꾼다고 어림했어요.",
       b:`<p>쉬는 동안 쓴 에너지는 거의 모두 <b>열</b>이 되어 체온을 지켜요. 근육도 에너지의 4분의 1쯤만 힘으로 바꾸고, 나머지는 열로 내놓아요.</p>`,
       c:S=>ctl(range("자전거 페달을 미는 힘","wk",S.wk,0,200,20,S.wk+"W","쉬기","힘껏"))+`<p>몸이 쓰는 힘은 <b>${num(used(S))}W</b>, 그중 열은 <b>${num(heat(S))}W</b>예요. ${S.wk?`페달로 간 건 ${S.wk}W뿐이라 몸이 금세 더워져요.`:"쉬기만 해도 전구 하나만큼 열을 내요."}</p>`,
       r:`기초 대사량 1,700kcal를 하루에 나눠 쓰면 82W쯤이에요. 더우면 땀을, 추우면 떨림을 써서 체온을 맞춰요.`,
       scene:S=>{ const k=Math.min(1,heat(S)/600), u=.21, f=part("figure","fig",-210,0,{h:230,at:[["chest",.3+.7*k],["arm",k],["leg",S.wk?1:0]]}), h=part("bar","ht",120,10,{w:80,d:70,h:heat(S)*u,m:"bad",grow:1}), w={...part("bar","wk",120,10,{w:80,d:70,h:Math.max(.1,S.wk*u),m:"green",grow:1}),z:heat(S)*u};
         return {B:[f,h,...(S.wk?[w]:[])],L:[under(h,`열 ${num(heat(S))}W`,{tone:"bad"}),...(S.wk?[above(w,`페달 ${S.wk}W`,{tone:"ok"})]:[above(h,"모두 열이 돼요",{tone:"mute"})])],V:[[120,10,200]]}; }}
    ]};
})();

/* ───── 핏속 당 맞추기 ───── */
const SUGAR=(()=>{
  // 혈당(mg/dL) 모형: 위 → 작은창자 → 피로 들어오고, 인슐린은 조금 늦게 따라와 일해요. 1분 간격으로 계산해요.
  const sim=memo((D,ka,s,a,ex,G0)=>{ let G=G0,I=0,X=0,Q1=D,Q2=0; const out=[];
    for(let t=0;t<=240;t++){ out.push(G); const m=ka*Q1, Ra=ka*Q2; Q1-=m; Q2+=m-Ra; const kx=t>=20&&t<20+ex?.012:0;
      G+=1.8*Ra-.01*(G-G0)-(kx+.00002*s*X)*G+(G<G0?.02*(G0-G):0)-(G>180?.01*(G-180):0);
      I+=a*.5*Math.max(0,G-G0)-.05*I; X+=.03*(I-X); } return out; });
  const run=(o={})=>sim(o.D??60,o.ka??1/20,o.s??1,o.a??1,o.ex??0,o.G0??90), R=Math.round;
  const top=g=>{ const m=Math.max(...g); return [R(m),g.indexOf(m)]; }, low=g=>R(Math.min(...g));
  const bars=(g,o={})=>{ const n=o.n||25, B=chart(seq(n,i=>Math.max(4,g[i*10]-60)),{x:o.x??-200,y:70,sp:o.sp||18,w:13,d:18,unit:1,id:"gc",lag:8,tone:o.tone||(()=>"acc")}); return B; };
  const back=g=>{ const [,tp]=top(g); for(let t=tp;t<=240;t++) if(g[t]<=g[0]+10) return t; return 240; };
  const FD=[["단 음료",1/8],["흰밥",1/20],["잡곡밥과 반찬",1/40]], DM=[{},{a:.03,G0:140},{s:.35,a:1.4,G0:120}], FB=[0,.4,1,2.5,5], FBN=["없음","약하게","보통","세게","아주 세게"];
  // 화면의 한 점(sx,sy)에 오도록 y 줄에서 x와 z를 구해요
  const at=(sx,sy,y)=>{ const x=sx/C+y; return {x,z:(x+y)/2-sy}; };
  const cellAt=(cx,cy,k)=>{ const [a,b]=P(cx,cy,0); return seq(4,i=>at(a+[-24,16,-10,24][i]*k,b+[-30,-40,-64,-62][i]*k,cy+60)); };
  return {id:"sugar",title:"핏속 당 맞추기",sub:"먹고 굶어도 핏속 포도당이 좁은 범위에 머무는 까닭이에요.",legend:"포도당 흡수와 인슐린을 단순하게 계산한 모형이에요. 사람마다 달라요.",key:"혈당 포도당 인슐린 글루카곤 이자 췌장 글리코겐 혈당 지수 GI 당뇨 되먹임",
    init:()=>({step:0,D:60,t:50,ins:0,when:0,fd:1,dm:0,ex:0,fb:2}),
    goals:[["먹은 뒤 오르내리는 혈당",0],["열쇠 노릇 하는 인슐린",1],["간이 넣고 꺼내는 당",2],["천천히 오르는 음식",3],["당뇨 두 가지",4],["움직이는 근육과 당",5],["되먹임 고리",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const g=run({D:S.D}); return [["혈당",R(g[S.t])+"mg/dL",1],["가장 높을 때",top(g)[0]+"mg/dL",0]]; }
      if(s===1) return [["세포 문",S.ins?"열림":"잠김",1],["포도당",S.ins?"세포 안으로":"핏속에 남음",0]];
      if(s===2) return [["신호",["인슐린","글루카곤","글루카곤"][S.when],1],["간의 글리코겐",["약 100g","약 80g","약 50g"][S.when],0]];
      if(s===3){ const [p,tp]=top(run({D:50,ka:FD[S.fd][1]})); return [["가장 높을 때",p+"mg/dL",1],["걸린 시간",tp+"분",0]]; }
      if(s===4){ const g=run(DM[S.dm]); return [["가장 높을 때",top(g)[0]+"mg/dL",1],["3시간 뒤",R(g[180])+"mg/dL",0]]; }
      if(s===5) return [["걷는 시간",S.ex+"분",0],["가장 높을 때",top(run({ex:S.ex}))[0]+"mg/dL",1]];
      const g=run({a:FB[S.fb]}); return [["가장 높을 때",top(g)[0]+"mg/dL",0],["가장 낮을 때",low(g)+"mg/dL",1]]; },
    steps:[
      {n:"먹은 뒤",k:"직접 해보기",h:"먹고 나면 혈당이 올랐다 내려와요",
       b:`<p>밥 속 녹말은 포도당으로 쪼개져 피로 들어가요. 그래서 먹고 나면 <b>혈당</b>(핏속 포도당)이 올랐다가 두세 시간 안에 돌아와요.</p>`,
       c:S=>{ const g=run({D:S.D}), [p,tp]=top(g); return ctl(range("먹은 탄수화물","D",S.D,0,120,10,S.D+"g","0g","120g")+range("먹은 뒤 지난 시간","t",S.t,0,240,10,S.t+"분","0분","4시간"))+`<p>${S.t}분 뒤 <b>${R(g[S.t])}mg/dL</b>. ${S.D?`가장 높을 때 ${p}(${tp}분 뒤), ${back(g)}분쯤이면 거의 제자리예요.`:"먹지 않으면 제자리에 머물러요."}</p>`; },
       r:`건강한 어른의 공복 혈당은 보통 70~99mg/dL이에요. 오르는 높이는 사람마다, 끼니마다 달라요.`,
       scene:S=>{ const g=run({D:S.D}), i=S.t/10, [p,tp]=top(g), pi=R(tp/10), B=bars(g,{tone:k=>k===i?"sun":"acc"}), bw=part("bowl","bw",-250,-150,{w:110,d:110,h:74});
         return {B:[bw,...B],L:[above(bw,`탄수화물 ${S.D}g`,{tone:"mute"}),above(B[i],`${S.t}분 · ${R(g[S.t])}`,{tone:"sun"}),...(S.D&&Math.abs(pi-i)>4?[above(B[pi],`가장 높음 ${p}`,{tone:"mute"})]:[])],V:[[-200,70,175],[232,70,0]]}; }},
      {n:"열쇠",k:"직접 해보기",h:"인슐린이 세포 문을 열어요",
       b:`<p>혈당이 오르면 배 속의 <b>이자</b>가 <b>인슐린</b>을 내보내요. 인슐린은 열쇠처럼 근육과 지방 세포의 문을 열어 포도당을 들여보내요.</p>`,
       c:S=>ctl(picks("인슐린","ins",["없을 때","있을 때"],S.ins))+`<p>${S.ins?"문이 열려 포도당이 세포 안으로 들어가요. 세포는 이걸 태우거나 쌓아 둬요.":"문이 잠겨서 포도당이 핏속에 남아요. 연료가 곁에 있는데도 세포가 쓰지 못해요."}</p>`,
       r:`뇌는 인슐린 없이도 포도당을 받아 써요. 그래서 혈당이 너무 낮아지면 뇌가 먼저 힘들어해요.`,
       scene:S=>{ const f=part("figure","fig",-300,-60,{h:190,at:[["belly",S.ins?1:.35]]}), c=part("cellO","cl",120,-20,{w:130,d:80,h:170,lock:1,open:S.ins}), v=part("vessel","vs",-60,120,{w:250,d:60,h:50}), sp=cellAt(120,-20,1.7), sg=seq(6,i=>S.ins&&i<4?part("sugar","sg"+i,sp[i].x,40,{z:sp[i].z-20}):part("sugar","sg"+i,-160+i*40,120,{z:50,delay:i*30})), k=S.ins?[part("keyO","key",60,-90,{z:150,w:50,d:30,h:50})]:[];
         return {B:[f,v,c,...sg,...k],L:[under(f,S.ins?"이자에서 인슐린이 나와요":"이자",{tone:S.ins?"sun":"mute"}),above(c,S.ins?"문이 열렸어요":"문이 잠겼어요",{tone:S.ins?"ok":"bad"}),under(v,"핏줄 속 포도당")],W:S.ins?[{p:[[-250,-60,120],[20,-80,170]],tone:"sun",flow:go2(1.4,"sun",2)}]:[]}; }},
      {n:"간 창고",k:"직접 해보기",h:"간은 당을 넣었다 꺼내요",legend:"간의 글리코겐 양과 내보내는 빠르기는 어림값이에요.",
       b:`<p>혈당이 오르면 간은 남는 포도당을 <b>글리코겐</b>으로 엮어 넣어 둬요. 끼니 사이에 혈당이 내려가면 이자가 <b>글루카곤</b>을 보내고, 간은 창고를 열어요.</p>`,
       c:S=>ctl(picks("언제일까요?","when",["밥 먹은 뒤","끼니 사이","밤새 자고 난 아침"],S.when))+`<p>${["인슐린이 많아요. 간이 포도당을 받아 글리코겐으로 쌓아요.","글루카곤이 늘어요. 간이 1시간에 포도당을 8g쯤 내보내 혈당을 지켜요.","밤새 8시간이면 8g × 8 = <b>64g</b>쯤 내보냈어요. 그래서 창고가 많이 비었어요."][S.when]}</p>`,
       r:`간이 내보내는 당은 글리코겐을 풀어서 얻기도 하고, 젖산이나 아미노산으로 새로 만들기도 해요.`,
       scene:S=>{ const w=S.when, lv=part("liverO","lvO",-130,-20,{w:130,d:70,h:140}), cp=part("body2Cup","cp",-300,-170,{lv:[1,.8,.5][w],c:"#f2c94c"}), v=part("vessel","vs",170,90,{w:240,d:60,h:50}), n=[6,3,2][w], sg=seq(n,i=>part("sugar","sg"+i,80+i*36,90,{z:50,delay:i*30})), k=w?[]:[part("keyO","key",-10,-170,{z:40,w:50,d:30,h:50})];
         return {B:[cp,lv,v,...sg,...k],L:[above(cp,`글리코겐 ${["약 100g","약 80g","약 50g"][w]}`,{tone:"sun"}),under(lv,"간"),under(v,w?"글루카곤: 당을 내보내요":"인슐린: 당을 넣어요",{tone:"sun"})],W:[{...link(lv,v,{turn:"x"}),flow:{n:w===2?3:2,dur:1.6,tone:w?"green":"sun",rev:w?0:1}}]}; }},
      {n:"천천히",k:"직접 해보기",h:"같은 양도 오르는 모양이 달라요",
       b:`<p>탄수화물 양이 같아도 얼마나 빨리 흡수되는지에 따라 혈당 곡선이 달라요. 섬유질, 단백질, 지방이 함께 있으면 위에서 천천히 내려가요.</p>`,
       c:S=>{ const [p,tp]=top(run({D:50,ka:FD[S.fd][1]})); return ctl(picks("탄수화물 50g을 무엇으로?","fd",FD.map(f=>f[0]),S.fd))+`<p>가장 높을 때 <b>${p}mg/dL</b>(${tp}분 뒤)예요. ${["빨리 들어와서 뾰족하게 올랐다가 빨리 내려와요.","중간 빠르기로 올랐다 내려와요.","낮고 완만하게 오르고 더 오래 이어져요."][S.fd]}</p>`; },
       r:`오르는 빠르기를 견준 값을 혈당 지수(GI)라고 해요. 같은 음식도 조리법, 함께 먹는 것, 사람에 따라 달라져요.`,
       scene:S=>{ const g=run({D:50,ka:FD[S.fd][1]}), [p,tp]=top(g), pi=R(tp/10), B=bars(g,{n:19,sp:22,x:-170,tone:k=>k===pi?"sun":"acc"}), fo=S.fd===0?part("body2Cup","fo",-270,-150,{lv:.8,c:"#f0a35c",w:80,d:80,h:100}):part("bowl","fo",-270,-150,{w:110,d:110,h:74,...(S.fd===2?{f:"#d9b98c"}:{})});
         return {B:[{...fo,id:"fo"+S.fd},...B],L:[above({...fo,id:"fo"},FD[S.fd][0],{tone:"mute"}),above(B[pi],`가장 높음 ${p}`,{tone:"sun"})],V:[[-170,70,175],[226,70,0]]}; }},
      {n:"당뇨",k:"직접 해보기",h:"열쇠가 없거나 잘 안 맞으면",
       b:`<p><b>1형 당뇨</b>는 이자가 인슐린을 거의 만들지 못해요. <b>2형 당뇨</b>는 인슐린이 있어도 세포가 잘 반응하지 않아요. 둘 다 혈당이 높게 오래 머물러요.</p>`,
       c:S=>{ const g=run(DM[S.dm]); return ctl(picks("어떤 경우일까요?","dm",["건강할 때","열쇠가 없음(1형)","잘 안 맞음(2형)"],S.dm))+`<p>가장 높을 때 <b>${top(g)[0]}mg/dL</b>, 세 시간 뒤 ${R(g[180])}mg/dL예요. ${["금세 제자리로 돌아와요.","열쇠가 없으니 문이 거의 열리지 않아요.","인슐린이 더 많이 나와도 문이 잘 안 열려요."][S.dm]}</p>`; },
       r:`당뇨는 병원에서 여러 검사로 진단하고 의사와 함께 관리해요. 이 그래프는 원리만 보여 주는 모형이에요.`,
       scene:S=>{ const g=run(DM[S.dm]), [p,tp]=top(g), pi=R(tp/10), B=bars(g,{n:19,sp:22,x:-170,tone:k=>k===pi?"sun":"acc"}), c=part("cellO","cl",-260,-150,{w:110,d:70,h:130,lock:1,open:S.dm?0:1}), k=S.dm===1?[]:[part("keyO","key",-140,-230,{z:30,w:50,d:30,h:50,...(S.dm?{m:"#c9b3ae"}:{})})];
         return {B:[c,...k,...B],L:[above(c,["문이 열려요","열쇠가 없어요","열쇠가 헛돌아요"][S.dm],{tone:S.dm?"bad":"ok"}),above(B[pi],`가장 높음 ${p}`,{tone:"sun"})],V:[[-170,70,175],[226,70,0]]}; }},
      {n:"운동하면",k:"직접 해보기",h:"움직이는 근육은 당을 더 가져가요",
       b:`<p>일하는 근육은 인슐린과 따로 포도당 문을 더 열어 당을 가져가요. 밥 먹고 20분 뒤부터 걸었다고 해 볼게요.</p>`,
       c:S=>{ const p=top(run({ex:S.ex}))[0], p0=top(run({}))[0]; return ctl(range("걷는 시간","ex",S.ex,0,60,10,S.ex+"분","안 걸음","60분"))+`<p>가장 높을 때 <b>${p}mg/dL</b>예요. ${S.ex?`안 걸을 때(${p0})보다 ${p0-p}만큼 낮아요. 초록 막대가 걷는 동안이에요.`:"걷는 시간을 늘려 보세요."}</p>`; },
       r:`근육은 운동이 끝난 뒤에도 한동안 글리코겐을 채우려고 포도당을 더 가져가요.`,
       scene:S=>{ const g=run({ex:S.ex}), [p,tp]=top(g), pi=R(tp/10), B=bars(g,{n:19,sp:22,x:-170,tone:k=>k*10>=20&&k*10<20+S.ex?"green":k===pi?"sun":"acc"}), m=part("muscleO","mu",-270,-140,{h:130,s:S.ex?.9:.15});
         return {B:[m,...B],L:[above(m,S.ex?`${S.ex}분 걷는 근육`:"쉬는 근육",{tone:S.ex?"ok":"mute"}),above(B[pi],`가장 높음 ${p}`,{tone:"sun"})],V:[[-170,70,175],[226,70,0]]}; }},
      {n:"되먹임",k:"직접 해보기",h:"오르면 낮추고 내리면 올려요",
       b:`<p>혈당이 오르면 인슐린이 내리고, 내려가면 글루카곤이 올려요. 결과가 다시 원인을 누그러뜨리는 이런 고리를 <b>되먹임</b>이라고 해요.</p>`,
       c:S=>{ const g=run({a:FB[S.fb]}), mn=low(g); return ctl(range("인슐린이 나오는 세기","fb",S.fb,0,4,1,FBN[S.fb],"없음","아주 세게"))+`<p>${!S.fb?`되먹임이 없으면 오른 혈당이 4시간 뒤에도 <b>${R(g[240])}mg/dL</b>예요.`:S.fb<3?`올랐다가 알맞게 돌아와요. 가장 낮을 때 ${mn}mg/dL예요.`:`너무 세면 지나치게 내려가 <b>${mn}mg/dL</b>까지 떨어져요. 그러면 글루카곤이 다시 올려요.`}</p>`; },
       r:`방 온도를 맞추는 온도 조절기와 같은 원리예요. 건강한 몸은 이 세기를 알맞게 맞춰 혈당을 좁은 범위에 지켜요.`,
       scene:S=>{ const g=run({a:FB[S.fb]}), mn=low(g), mi=R(g.indexOf(Math.min(...g))/10), B=bars(g,{tone:k=>g[k*10]<70?"bad":"acc"}), k=part("keyO","key",-270,-170,{h:30+S.fb*12,w:60,d:30,...(S.fb?{}:{m:"#c9b3ae"})}), lv=part("liverO","lvO",-300,10,{w:90,d:50,h:90});
         return {B:[k,lv,...B],L:[above(k,`인슐린 ${FBN[S.fb]}`,{tone:"sun"}),under(lv,"간과 글루카곤"),...(S.fb&&mn<g[0]-2?[under(B[mi],`가장 낮음 ${mn}`,{tone:mn<70?"bad":"mute"})]:[])],V:[[-200,70,175],[232,70,0]]}; }}
    ]};
})();

/* ───── 콩팥과 물 ───── */
const KIDNEY=(()=>{
  const day=S=>S.gfr*1.44, R=Math.round, L2=v=>(v<1?v.toFixed(2):v.toFixed(1)).replace(/\.?0+$/,"")+"L";
  // 거르는 것들: [이름, 육각형 글자, 색, 지나감, 다시 데려오는 몫]
  const SUB=[["물","물","#a9d3f0",1,"99%쯤"],["소금","소금","#ffffff",1,"99%쯤"],["포도당","당","#ffe08a",1,"거의 다"],["요소","요소","#cbb9ee",1,"절반쯤"],["단백질","단","#f3b3a6",0,"–"],["적혈구","",RED,0,"–"]];
  const subTxt=S=>{ const F=day(S); return [`하루 ${num(F)}L가 걸러지고 99%쯤을 다시 데려와요.`,`소금으로 치면 하루 <b>${num1(F*8.2/1000)}kg</b>쯤 걸러져요. 거의 다 데려오고 먹은 만큼만 내보내요.`,`하루 <b>${num(F*.9)}g</b>쯤 걸러지지만, 혈당이 보통이면 <b>거의 다</b> 다시 데려와요.`,`단백질을 쓰고 남은 찌꺼기예요. 하루 ${num(F*.3)}g쯤 걸러져 절반쯤 소변으로 나가요.`,"너무 커서 체를 거의 지나가지 못해요.","세포는 체를 지나가지 못하고 핏줄에 남아요."][S.sub]; };
  const WET=[["물을 많이 마심",3,0],["보통",1.6,0],["땀을 많이 흘림",1.6,1.5]], vol=w=>Math.max(.5,WET[w][1]+.2-WET[w][2]), thick=v=>Math.min(1200,600/v)/290;
  const mix=(a,b,k)=>"#"+[16,8,0].map(s=>R(((parseInt(a.slice(1),16)>>s)&255)*(1-k)+((parseInt(b.slice(1),16)>>s)&255)*k).toString(16).padStart(2,"0")).join("");
  const dark=uv=>Math.max(0,Math.min(1,(Math.log(3)-Math.log(uv))/Math.log(6))), col=uv=>mix("#fbf6d6","#d38b1e",dark(uv)), cname=uv=>{ const k=dark(uv); return k>.8?"아주 진한 노란색":k>.55?"진한 노란색":k>.3?"노란색":k>.1?"연한 노란색":"거의 맑은 색"; };
  const left=S=>100*Math.exp(-[.02,.25][S.lv]*S.tt);
  // 요소가 몸속 물 42L에 고루 퍼진다고 봐요. 건강한 콩팥은 1시간에 3.6L를 깨끗이 해요. 투석은 월·수·금 네 시간, 1시간에 12L
  const week=memo(k=>{ const V=42,P=3.6,K=[3.6,.36,.36][k]; let C=1; const out=[]; for(let h=0;h<24*7*(k===2?4:1);h++){ const d=Math.floor(h/24)%7, hr=h%24, on=k===2&&[0,2,4].includes(d)&&hr>=8&&hr<12; for(let i=0;i<10;i++) C+=(P-(K+(on?12:0))*C)/V*.1; if(h>=(k===2?24*21:0)) out.push(C); } return out; });
  const at=(sx,sy,y)=>{ const x=sx/C+y; return {x,z:(x+y)/2-sy}; };
  return {id:"kidney",title:"콩팥과 물",sub:"콩팥은 피를 걸러 쓸 것은 데려오고, 남는 것만 내보내요.",legend:SIM,key:"콩팥 신장 네프론 사구체 소변 항이뇨 호르몬 소금 나트륨 요소 간 해독 투석",
    init:()=>({step:0,gfr:125,ur:1.5,sub:2,wet:1,salt:0,lv:0,tt:0,uv:1.5,dia:0}),
    goals:[["거르는 양과 다시 데려오는 양",0],["작은 거름 장치 네프론",1],["물을 아끼는 호르몬",2],["소금이 붙잡는 물",3],["간이 내보내기 쉽게 바꾸기",4],["소변 색이 알려 주는 것",5],["콩팥 대신 투석",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["하루에 거르는 양",num(day(S))+"L",0],["다시 데려옴",((1-S.ur/day(S))*100).toFixed(1)+"%",1]];
      if(s===1) return [["체를 지나감",SUB[S.sub][3]?"예":"아니요",0],["다시 데려옴",SUB[S.sub][4],1]];
      if(s===2) return [["항이뇨 호르몬",["적게","보통","많이"][S.wet],1],["하루 소변",L2(vol(S.wet)),0]];
      if(s===3) return [["더 먹은 소금",S.salt+"g",0],["함께 머무는 물",L2(S.salt/8.2),1]];
      if(s===4) return [["몸에 남은 양",R(left(S))+"%",1],["모양",S.lv?"물에 녹음":"기름에 녹음",0]];
      if(s===5) return [["하루 소변",L2(S.uv),0],["색",cname(S.uv),1]];
      return [["가장 많을 때",num1(Math.max(...week(S.dia)))+"배",1],["콩팥이 거르는 힘",S.dia?"10%":"100%",0]]; },
    steps:[
      {n:"거르는 양",k:"직접 해보기",h:"하루에 욕조 하나만큼 걸러요",
       b:`<p>콩팥은 피의 물 부분을 걸러 소변을 만들어요. 그런데 걸러 낸 물은 거의 다 <b>다시 데려와요</b>. 얼마나 거르고 얼마나 데려올까요?</p>`,
       c:S=>{ const F=day(S); return ctl(range("1분에 거르는 양","gfr",S.gfr,90,140,5,S.gfr+"mL","90mL","140mL")+range("하루 소변","ur",S.ur,.8,2.4,.2,L2(S.ur),"0.8L","2.4L"))+`<p>${S.gfr}mL × 1,440분 = 하루 <b>${num(F)}L</b>를 걸러요. 소변이 ${L2(S.ur)}이니 <b>${((1-S.ur/F)*100).toFixed(1)}%</b>를 다시 데려와요.</p>`; },
       r:`건강한 젊은 어른은 보통 1분에 100~125mL쯤 걸러요. 나이가 들면 조금씩 줄고, 사람마다 달라요.`,
       scene:S=>{ const F=day(S), k=part("kidneyO","kd",-260,-40,{w:80,d:60,h:150}), big=part("body2Cup","big",20,-40,{w:150,d:150,h:180,lv:F/210,c:"#bfe0f5"}), sm=part("body2Cup","sm",280,-40,{w:70,d:70,h:90,lv:S.ur/2.6,c:"#f2d06b"});
         return {B:[k,big,sm],L:[under(k,"콩팥"),above(big,`하루 ${num(F)}L 거름`,{tone:"sun"}),under(big,`${num1(F-S.ur)}L는 다시 피로`,{tone:"ok"}),above(sm,`소변 ${L2(S.ur)}`,{tone:"mute"})],W:[{...link(k,big,{off:-28}),flow:go2(1.2,"sun",3)},{...link(big,k,{off:28}),flow:go2(1.2,"green",3)},{...link(big,sm),flow:go2(2.4,"sun",1)}],V:[[20,-40,200]]}; }},
      {n:"거름 장치",k:"직접 해보기",h:"작은 체가 100만 개쯤 있어요",legend:"하루에 걸러지는 양은 건강한 어른의 흔한 핏속 농도로 어림했어요.",
       b:`<p>콩팥 하나에는 <b>네프론</b>이라는 거름 장치가 100만 개쯤 있어요. 실뭉치 같은 핏줄이 체처럼 작은 것만 거르면, 이어진 관이 쓸 것을 다시 데려와요.</p>`,
       c:S=>ctl(picks("무엇이 지나갈까요?","sub",SUB.map(x=>x[0]),S.sub))+`<p>${subTxt(S)}</p>`,
       r:`혈당이 아주 높으면(어림으로 180mg/dL 넘게) 포도당을 다 데려오지 못해 소변에 섞여 나와요.`,
       scene:S=>{ const n=part("body2Neph","np",-40,0,{w:160,d:90,h:230}), [cx,cy]=P(-40,0,0), sc=(bx,by)=>[cx+bx*2.3,cy+by*2.3], it=SUB[S.sub], pass=it[3], q=pass?at(...sc(36,-18),70):at(...sc(-64,-84),70), o={z:q.z-20,w:52,d:44,h:60};
         const pc=S.sub===5?{...part("rbc","pc",q.x,70,{w:60,d:60,h:16}),z:q.z}:{...part("sugar","pc",q.x,70,{...o,text:it[1],fs:it[1].length>1?18:26,m:it[2]})}, r=at(...sc(-4,-98),70), lb=at(...sc(16,-104),0), tb=at(...sc(46,2),0);
         return {B:[n,pc],L:[{id:"glo",x:lb.x,y:0,z:lb.z,dy:-14,text:"실뭉치 핏줄",tone:"mute"},{id:"tub",x:tb.x,y:0,z:tb.z,dy:24,text:"다시 데려오는 관",tone:"mute"},above(pc,pass?`${it[0]}: 다시 데려옴 ${it[4]}`:`${it[0]}: 못 지나가요`,{tone:pass?"ok":"bad"})],V:[[-200,0,0],[160,80,0],[-120,0,300]]}; }},
      {n:"물 아끼기",k:"직접 해보기",h:"물이 모자라면 소변을 줄여요",legend:"하루 동안 물이 들고 나는 양을 어림한 모형이에요.",
       b:`<p>몸에 물이 모자라면 뇌 아래쪽에서 <b>항이뇨 호르몬</b>이 나와요. 이 신호를 받은 콩팥 관은 물 통로를 열어 물을 더 데려오고, 소변은 적고 진해져요.</p>`,
       c:S=>{ const v=vol(S.wet); return ctl(picks("오늘 어땠나요?","wet",WET.map(w=>w[0]),S.wet))+`<p>소변은 하루 <b>${L2(v)}</b>쯤이고, ${thick(v)<1?`피보다 묽어요.`:`피보다 <b>${num1(thick(v))}배</b> 진해요.`} ${["호르몬이 적게 나와 물 통로가 거의 닫혀요.","호르몬이 알맞게 나와요.","호르몬이 많이 나와 통로를 활짝 열어요. 그래도 모자라서 목이 말라요."][S.wet]}</p>`; },
       r:`콩팥은 소변을 피보다 4배쯤까지 진하게 만들 수 있어요. 그보다 물이 모자라면 목마름으로 물을 마시게 해요.`,
       scene:S=>{ const w=S.wet, v=vol(w), br=part("brainO","br",-280,-110,{w:80,d:60,h:100}), k=part("kidneyO","kd",-20,-20,{w:80,d:60,h:140}), ve=part("vessel","vs",-30,150,{w:200,d:60,h:46}), cp=part("body2Cup","cp",240,40,{lv:v/3.4,c:col(v*.8)});
         return {B:[br,k,ve,cp],L:[above(br,`항이뇨 호르몬 ${["적게","보통","많이"][w]}`,{tone:"sun"}),under(k,"콩팥"),under(ve,"핏줄로 돌아가는 물",{tone:"ok"}),above(cp,`소변 ${L2(v)}`,{tone:"mute"})],W:[{...link(br,k,{turn:"x"}),flow:go2(1.6,"sun",[1,2,4][w])},{...link(k,ve,{turn:"y"}),flow:go2(1.4,"acc",[1,2,4][w])},{...link(k,cp,{turn:"x"}),flow:go2(1.4,"green",[4,2,1][w])}]}; }},
      {n:"짠 음식",k:"직접 해보기",h:"소금은 물을 붙잡아요",legend:"세포 바깥 물의 소금 농도(1L에 약 8g)로 어림했어요.",
       b:`<p>몸속 물은 소금 농도를 거의 일정하게 지켜요. 짜게 먹으면 목이 말라 물을 더 마시고, 그 물이 잠시 몸에 머물러요. 콩팥은 하루이틀에 걸쳐 남는 소금과 물을 내보내요.</p>`,
       c:S=>ctl(range("평소보다 더 먹은 소금","salt",S.salt,0,10,1,S.salt+"g","0g","10g"))+`<p>${S.salt?`소금 ${S.salt}g을 몸속 물의 농도에 맞추려면 물 <b>${L2(S.salt/8.2)}</b>가 함께 머물러요. 그만큼 몸무게도 잠시 늘어요.`:"평소처럼 먹으면 들어온 만큼 내보내서 몸속 물이 그대로예요."}</p>`,
       r:`병원에서 쓰는 생리 식염수가 0.9%인 까닭도 몸속 물의 소금 농도와 맞추려는 거예요.`,
       scene:S=>{ const g=S.salt, sg=seq(g,i=>part("sugar","st"+i,-310+(i%5)*42,-40+Math.floor(i/5)*48,{text:"소금",fs:15,m:"#ffffff",delay:i*25})), cp=part("body2Cup","cp",40,-60,{w:120,d:120,h:160,lv:Math.max(.01,g/8.2/1.3),c:"#bfe0f5"}), k=part("kidneyO","kd",270,-60,{w:80,d:60,h:130});
         return {B:[...sg,cp,k],L:[...(g?[{id:"sl",x:-226,y:30,z:0,dy:30,text:`더 먹은 소금 ${g}g`,tone:"sun"}]:[]),above(cp,g?`함께 머무는 물 ${L2(g/8.2)}`:"늘어난 물 없음",{tone:g?"sun":"mute"}),under(k,g?"하루이틀에 걸쳐 내보내요":"콩팥",{tone:"mute"})],W:[{...link(cp,k),flow:g?go2(2.4,"green",2):null}],V:[[-320,-50,0],[-130,60,0]]}; }},
      {n:"간의 일",k:"직접 해보기",h:"간은 내보내기 쉽게 바꿔요",legend:"빠지는 빠르기는 설명을 위해 만든 예시예요.",
       b:`<p>콩팥은 물에 녹는 것을 잘 내보내요. 기름에 녹는 물질은 관에서 도로 빨려 들어가요. 그래서 <b>간</b>이 먼저 물에 잘 녹는 모양으로 바꿔 줘요.</p>`,
       c:S=>ctl(picks("어떤 모양일까요?","lv",["기름에 녹는 모양","간이 바꾼 모양"],S.lv)+range("지난 시간","tt",S.tt,0,24,2,S.tt+"시간","0시간","24시간"))+`<p>${S.tt}시간 뒤 몸에 <b>${R(left(S))}%</b>가 남아요. ${S.lv?"물에 잘 녹아서 소변으로 빠르게 나가요.":"관에서 도로 빨려 들어가 좀처럼 빠지지 않아요."}</p>`,
       r:`간은 독한 암모니아도 덜 해로운 요소로 바꿔요. 요소는 물에 잘 녹아 소변으로 나가요.`,
       scene:S=>{ const n=R(left(S)/10), lv=part("liverO","lvO",-270,-30,{w:100,d:60,h:120}), pc=seq(n,i=>part("sugar","pc"+i,-110+(i%5)*40,-40+Math.floor(i/5)*48,{text:" ",m:S.lv?"#a9d3f0":"#f2c94c",delay:i*20})), k=part("kidneyO","kd",150,-60,{w:80,d:60,h:120}), cp=part("body2Cup","cp",250,110,{w:70,d:70,h:90,lv:(100-left(S))/110,c:"#f2d06b"});
         return {B:[lv,...pc,k,cp],L:[under(lv,S.lv?"간이 물에 녹게 바꿨어요":"간",{tone:S.lv?"ok":"mute"}),{id:"pl",x:-30,y:60,z:0,dy:22,text:`몸에 남은 양 ${R(left(S))}%`,tone:"sun"},above(k,"콩팥"),above(cp,"소변으로",{tone:"mute"})],W:[{...link(k,cp,{turn:"y"}),flow:S.tt?go2(S.lv?1.2:3,"green",S.lv?3:1):null}],V:[[-130,-60,0],[100,30,0]]}; }},
      {n:"소변 색",k:"직접 해보기",h:"색으로 물의 양을 짐작해요",legend:"하루 색소 양이 같다고 보고 그린 그림이에요.",
       b:`<p>소변의 노란빛은 몸이 내보내는 색소 때문이에요. 하루에 나오는 색소 양은 거의 비슷해서, 물을 적게 내보내면 진해지고 많이 내보내면 옅어져요.</p>`,
       c:S=>ctl(range("하루 소변량","uv",S.uv,.5,3,.25,L2(S.uv),"0.5L","3L"))+`<p>같은 색소가 ${L2(S.uv)}에 풀려서 <b>${cname(S.uv)}</b>이에요.${S.uv<1?" 몸에 물이 모자라다는 신호일 수 있어요.":""}</p>`,
       r:`음식, 비타민, 약 때문에도 색이 바뀌어요. 붉거나 콜라처럼 진한 색이 계속되면 어른에게 알리고 병원에서 확인해요.`,
       scene:S=>{ const big=part("body2Cup","big",-190,-40,{w:140,d:140,h:180,lv:.75,c:col(S.uv)}), U=[.5,1,1.5,2,3], near=U.reduce((a,u,i)=>Math.abs(u-S.uv)<Math.abs(U[a]-S.uv)?i:a,0), sm=U.map((u,i)=>part("body2Cup","s"+i,10+i*80,120,{w:54,d:54,h:70,lv:.75,c:col(u)}));
         return {B:[big,...sm],L:[above(big,cname(S.uv),{tone:"sun"}),...sm.map((b,i)=>(i%2?under:above)(b,L2(U[i]),{tone:i===near?"sun":"mute"}))],V:[[10,120,100],[340,120,0]]}; }},
      {n:"투석",k:"직접 해보기",h:"콩팥이 쉬면 기계가 걸러요",legend:"요소가 몸속 물 42L에 고루 퍼진다고 보고 계산한 모형이에요.",
       b:`<p>콩팥이 많이 지치면 요소 같은 찌꺼기와 물이 몸에 쌓여요. 그때는 <b>투석</b> 기계가 피를 밖으로 꺼내 걸러서 돌려줘요. 흔히 일주일에 세 번, 한 번에 네 시간쯤 해요.</p>`,
       c:S=>{ const m=Math.max(...week(S.dia)); return ctl(picks("어떤 경우일까요?","dia",["건강한 콩팥","10%만 일함","10% + 투석"],S.dia))+`<p>일주일 동안 요소가 건강할 때의 <b>${num1(m)}배</b>까지 쌓여요. ${["콩팥이 쉬지 않고 걸러서 늘 비슷해요.","거르는 힘이 10%뿐이라 날마다 쌓여요.","투석하는 날 크게 내려가고, 쉬는 동안 다시 올라가요."][S.dia]}</p>`; },
       r:`콩팥을 이식받으면 투석 없이 지낼 수 있어요. 건강한 콩팥 하나로도 몸에 필요한 만큼 걸러요.`,
       scene:S=>{ const w=week(S.dia), v=seq(28,i=>w[i*6+5]), on=i=>S.dia===2&&[0,2,4].includes(Math.floor(i/4))&&i%4===1, B=chart(v,{x:-200,y:100,sp:15,w:11,d:40,unit:20,id:"wk",lag:8,tone:i=>on(i)?"green":v[i]>4?"bad":"acc"}), f=part("figure","fig",-300,-90,{h:180}), k=part("kidneyO","kd",-150,-200,{w:60,d:46,h:90,off:S.dia?1:0}), mc=part("monitor","mc",60,-170,{w:130,d:60,h:120,data:seq(56,i=>w[i*3]/8),st:S.dia===2?"ok":"off"});
         return {B:[f,k,mc,...B],L:[above(k,S.dia?"지친 콩팥":"건강한 콩팥",{tone:S.dia?"bad":"ok"}),above(mc,S.dia===2?"투석 기계":"투석 안 함",{tone:S.dia===2?"sun":"mute"}),above(B[27],`7일째 ${num1(v[27])}배`,{tone:"sun"}),under(B[0],"1일째",{tone:"mute"})],W:S.dia===2?[{...link(f,mc,{turn:"x"}),flow:go2(1.4,"bad",3)}]:[],V:[[-200,100,170],[205,100,0]]}; }}
    ]};
})();
