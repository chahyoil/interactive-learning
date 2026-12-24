"use strict";
/* ═════════ 4장 함께 사는 생태계 ═════════ */

/* ───────── 4장 전용 부품 (3종: plant4Tree, plant4Critter, plant4Patch) ───────── */
{
  const TRUNK=["#a07850","#7c5938","#5a3e24"], ROCK=["#b7bec7","#8f98a3","#6c7580"], CHAR=["#5c5957","#3d3b3a","#262423"], SAND=["#f2ddb2","#d9bd86","#bc9d63"], MUD=["#9c8d7a","#7c6e5d","#5e5244"], WATER=["#8ecae6","#4a9ec7","#2f779c"];
  const q=v=>v.toFixed(1);

  // 1) 나무·소나무·관목·풀·이끼·선인장·그루터기
  ART.plant4Tree=(w,d,h,o)=>{
    const k=o.kind||"tree", m=mat(o,k==="pine"?"teal":"green"), cx=w/2, cy=d/2;
    let s="";
    if(k==="moss"){
      s+=cube(w*.08,d*.1,0,w*.84,d*.8,h*.52,ROCK);
      const col=o.m?m[1]:"#78ab5a", lit=o.m?m[0]:"#b8d88a";
      [[.32,.34,.18],[.62,.42,.22],[.46,.66,.16],[.7,.68,.12]].forEach(([u,v,r],i)=>{
        s+=disc(w*u,d*v,h*.52+1,w*r,i%2?lit:col);
      });
      return s;
    }
    if(k==="grass"){
      const base=o.dry?SAND:["#98c973","#7a5e42","#5a432d"];
      s+=cube(0,0,0,w,d,Math.min(16,h*.28),base);
      const z0=Math.min(16,h*.28), blades=o.cnt||7, gCol=o.dry?"#d4ae5a":m[1], gLit=o.dry?"#f0d48a":m[0];
      for(let i=0;i<blades;i++){
        const u=.18+(i%4)*.21, v=.22+Math.floor(i/4)*.42, bh=h*(.42+((i*37)%10)*.045), lean=(i%2?1:-1)*w*.08;
        s+=pg([[w*u-4,d*v,z0],[w*u+4,d*v,z0],[w*u+lean,d*v,z0+bh]],i%2?gLit:gCol);
      }
      return s;
    }
    if(k==="cactus"){
      s+=cube(0,0,0,w,d,10,SAND);
      const r=Math.min(w,d)*.16;
      s+=cyl(cx,cy,10,r,h*.82,m);
      s+=cyl(cx-w*.24,cy,h*.36,r*.72,h*.32,m)+cube(cx-w*.24,cy-r*.4,h*.34,w*.24,r*.8,r*1.1,m);
      s+=cyl(cx+w*.24,cy,h*.48,r*.72,h*.28,m)+cube(cx,cy-r*.4,h*.46,w*.24,r*.8,r*1.1,m);
      return s;
    }
    if(k==="stump"){
      const bm=o.burn?CHAR:TRUNK, r=Math.min(w,d)*.22;
      s+=disc(cx,cy,0,r*1.35,"rgba(30,25,20,.16)",NOL)+cyl(cx,cy,0,r,Math.max(18,h*.42),bm);
      s+=disc(cx,cy,Math.max(18,h*.42),r*.78,o.burn?"#4a4846":"#e8cfa5",NOL);
      if(o.sprout){
        s+=line([[cx+r*.9,cy,10],[cx+r*1.5,cy,h*.55]],"#55a66d",2.6);
        const [a,b]=P(cx+r*1.5,cy,h*.62);
        s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(w*.14)}" style="fill:${MAT.green[1]}"/>`;
      }
      return s;
    }
    if(k==="shrub"){
      const r=Math.min(w,d)*.28;
      s+=disc(cx,cy,0,r*1.6,"rgba(25,40,25,.14)",NOL);
      [[.32,.46,.32,.9],[.68,.54,.3,.85],[.5,.5,.46,1.05]].forEach(([u,v,hz,sc],i)=>{
        const [a,b]=P(w*u,d*v,h*hz);
        s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r*sc)}" style="fill:${m[i===2?0:1]}"/>`;
      });
      return s;
    }
    if(k==="pine"){
      const tr=Math.min(w,d)*.11;
      s+=disc(cx,cy,0,Math.min(w,d)*.34,"rgba(20,35,30,.16)",NOL)+cyl(cx,cy,0,tr,h*.32,TRUNK);
      const tiers=[[h*.24,h*.62,w*.42,m[2]],[h*.48,h*.82,w*.34,m[1]],[h*.68,h,w*.24,m[0]]];
      tiers.forEach(([z1,z2,rad,col])=>{
        const [tx,ty]=P(cx,cy,z2), [bx,by]=P(cx,cy,z1), rx=rad*1.12;
        s+=`<path d="M${q(tx)} ${q(ty)}L${q(bx-rx)} ${q(by)}Q${q(bx)} ${q(by+rad*.42)} ${q(bx+rx)} ${q(by)}Z" style="fill:${col}"/>`;
      });
      if(o.snow){
        const [tx,ty]=P(cx,cy,h), [bx,by]=P(cx,cy,h*.84), rx=w*.13;
        s+=`<path d="M${q(tx)} ${q(ty)}L${q(bx-rx)} ${q(by)}Q${q(bx)} ${q(by+5)} ${q(bx+rx)} ${q(by)}Z" style="fill:#f7fafc"/>`;
      }
      return s;
    }
    // 기본 활엽수 ("tree")
    const tr=Math.min(w,d)*.11, th=h*.46;
    s+=disc(cx,cy,0,Math.min(w,d)*.36,"rgba(25,40,25,.15)",NOL)+cyl(cx,cy,0,tr,th,TRUNK);
    if(o.bare){
      s+=line([[cx,cy,th*.8],[cx-w*.22,cy,h*.78]],TRUNK[1],3.4)+line([[cx,cy,th*.85],[cx+w*.22,cy,h*.82]],TRUNK[1],3.4)+line([[cx,cy,th*.9],[cx,cy-d*.18,h*.92]],TRUNK[2],2.8);
      if(o.bud){
        [[-.22,.78],[.22,.82],[0,.92]].forEach(([u,hz])=>{
          const [a,b]=P(cx+w*u,cy,h*hz);
          s+=`<circle cx="${q(a)}" cy="${q(b)}" r="6.5" style="fill:${MAT.green[0]}"/>`;
        });
      }
      return s;
    }
    const cr=Math.min(w,d)*.32*(o.full??1);
    [[cx-w*.16,cy+d*.08,h*.64,cr*.85,m[2]],[cx+w*.16,cy-d*.06,h*.68,cr*.85,m[1]],[cx,cy,h*.78,cr,m[0]]].forEach(([px,py,pz,r,col])=>{
      const [a,b]=P(px,py,pz);
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${col}"/>`;
    });
    if(o.bloom){
      [[-.14,.74],[.12,.82],[.02,.68]].forEach(([u,hz])=>{
        const [a,b]=P(cx+w*u,cy+d*.1,h*hz);
        s+=`<circle cx="${q(a)}" cy="${q(b)}" r="4.5" style="fill:var(--sun-l)"/>`;
      });
    }
    return s;
  };
  SIZE.plant4Tree=[84,84,130];

  // 2) 동물·곤충·물고기·버섯·꽃
  ART.plant4Critter=(w,d,h,o)=>{
    const k=o.kind||"deer", cx=w/2, cy=d/2;
    let s="";
    if(k==="fungi"){
      s+=cube(w*.06,d*.18,0,w*.88,d*.64,h*.22,TRUNK);
      const z0=h*.22, spots=[[.32,.46,.12,.42,MAT.sun],[.64,.52,.15,.54,MAT.bad],[.48,.66,.1,.32,MAT.card]];
      spots.forEach(([u,v,r,mh,cm])=>{
        s+=cyl(w*u,d*v,z0,w*r*.42,h*mh,MAT.white);
        const [a,b]=P(w*u,d*v,z0+h*mh), rx=w*r*1.65, ry=w*r*1.05;
        s+=`<path d="M${q(a-rx)} ${q(b+2)}A${q(rx)} ${q(ry*1.25)} 0 0 1 ${q(a+rx)} ${q(b+2)}Z" style="fill:${cm[1]}"/>`;
        s+=`<circle class="n" cx="${q(a-rx*.35)}" cy="${q(b-ry*.38)}" r="2.6" style="fill:#fff7ea"/><circle class="n" cx="${q(a+rx*.28)}" cy="${q(b-ry*.48)}" r="2.2" style="fill:#fff7ea"/>`;
      });
      return s;
    }
    if(k==="flower"){
      const z0=6, fm=mat(o,"sun");
      s+=disc(cx,cy,0,w*.28,"rgba(30,50,25,.14)",NOL)+line([[cx,cy,z0],[cx,cy,h*.62]],"#3b8152",3.5);
      s+=pg([[cx,cy,h*.28],[cx-w*.22,cy,h*.42],[cx-w*.08,cy,h*.36]],"#55a66d")+pg([[cx,cy,h*.34],[cx+w*.22,cy,h*.48],[cx+w*.08,cy,h*.4]],"#55a66d");
      const [a,b]=P(cx,cy,h*.7), pr=Math.min(w,h)*.16;
      for(let i=0;i<5;i++){
        const ag=i*Math.PI*2/5-Math.PI/2;
        s+=`<circle cx="${q(a+Math.cos(ag)*pr*1.15)}" cy="${q(b+Math.sin(ag)*pr*1.15)}" r="${q(pr*.82)}" style="fill:${fm[0]}"/>`;
      }
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(pr*.72)}" style="fill:var(--sun-d)"/>`;
      return s;
    }
    if(k==="bee"){
      const [a,b]=P(cx,cy,h*.56), rx=w*.26, ry=h*.2;
      s+=disc(cx,cy,2,w*.24,"rgba(20,25,35,.12)",NOL);
      s+=`<ellipse cx="${q(a-rx*.2)}" cy="${q(b-ry*1.15)}" rx="${q(rx*.52)}" ry="${q(ry*.95)}" transform="rotate(-18 ${q(a-rx*.2)} ${q(b-ry*1.15)})" style="fill:rgba(240,248,255,.85)"/>`;
      s+=`<ellipse cx="${q(a+rx*.3)}" cy="${q(b-ry*1.05)}" rx="${q(rx*.45)}" ry="${q(ry*.82)}" transform="rotate(14 ${q(a+rx*.3)} ${q(b-ry*1.05)})" style="fill:rgba(240,248,255,.78)"/>`;
      s+=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:var(--sun)"/>`;
      s+=`<path class="n" d="M${q(a-rx*.35)} ${q(b-ry*.9)}V${q(b+ry*.9)}M${q(a+rx*.15)} ${q(b-ry*.92)}V${q(b+ry*.92)}" style="stroke:#23211d;stroke-width:4.5"/>`;
      s+=`<circle cx="${q(a+rx*.92)}" cy="${q(b-ry*.15)}" r="${q(ry*.62)}" style="fill:#2d2a26"/><circle class="n" cx="${q(a+rx*1.1)}" cy="${q(b-ry*.28)}" r="2" style="fill:#fff"/>`;
      return s;
    }
    if(k==="bird"){
      const bm=mat(o,"sun"), [a,b]=P(cx,cy,h*.56), r=Math.min(w,h)*.24;
      s+=disc(cx,cy,0,w*.2,"rgba(20,30,40,.12)",NOL);
      s+=`<polygon points="${q(a-r*1.5)},${q(b+r*.2)} ${q(a-r*.6)},${q(b-r*.15)} ${q(a-r*.7)},${q(b+r*.55)}" style="fill:${bm[2]}"/>`;
      s+=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(r*1.1)}" ry="${q(r*.78)}" style="fill:${bm[1]}"/>`;
      s+=`<ellipse cx="${q(a-r*.08)}" cy="${q(b+r*.06)}" rx="${q(r*.68)}" ry="${q(r*.42)}" style="fill:${bm[0]}"/>`;
      s+=`<circle cx="${q(a+r*.85)}" cy="${q(b-r*.48)}" r="${q(r*.52)}" style="fill:${bm[1]}"/>`;
      s+=`<polygon points="${q(a+r*1.28)},${q(b-r*.55)} ${q(a+r*1.72)},${q(b-r*.38)} ${q(a+r*1.28)},${q(b-r*.28)}" style="fill:#eeb04a"/>`;
      s+=`<circle class="n" cx="${q(a+r*.98)}" cy="${q(b-r*.56)}" r="2.2" style="fill:#1c2940"/>`;
      return s;
    }
    if(k==="fish"){
      const fm=mat(o,"teal"), [a,b]=P(cx,cy,h*.52), rx=w*.3, ry=h*.2;
      s+=`<polygon points="${q(a-rx*1.38)},${q(b-ry*.85)} ${q(a-rx*.75)},${q(b)} ${q(a-rx*1.38)},${q(b+ry*.85)}" style="fill:${fm[2]}"/>`;
      s+=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:${fm[1]}"/>`;
      s+=`<ellipse class="n" cx="${q(a+rx*.08)}" cy="${q(b-ry*.28)}" rx="${q(rx*.62)}" ry="${q(ry*.3)}" style="fill:${fm[0]}"/>`;
      s+=`<circle class="n" cx="${q(a+rx*.55)}" cy="${q(b-ry*.15)}" r="2.8" style="fill:#1c2940"/>`;
      return s;
    }
    if(k==="rabbit"){
      const rm=mat(o,"white"), [a,b]=P(cx,cy,h*.36), r=Math.min(w,h)*.24;
      s+=disc(cx,cy,0,w*.28,"rgba(25,30,35,.15)",NOL);
      s+=`<circle cx="${q(a-r*.95)}" cy="${q(b+r*.12)}" r="${q(r*.38)}" style="fill:${rm[0]}"/>`;
      s+=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(r*1.05)}" ry="${q(r*.8)}" style="fill:${rm[1]}"/>`;
      s+=`<ellipse cx="${q(a+r*.55)}" cy="${q(b-r*1.35)}" rx="${q(r*.24)}" ry="${q(r*.7)}" transform="rotate(-12 ${q(a+r*.55)} ${q(b-r*1.35)})" style="fill:${rm[0]}"/>`;
      s+=`<ellipse cx="${q(a+r*.92)}" cy="${q(b-r*1.3)}" rx="${q(r*.24)}" ry="${q(r*.7)}" transform="rotate(10 ${q(a+r*.92)} ${q(b-r*1.3)})" style="fill:${rm[1]}"/>`;
      s+=`<circle cx="${q(a+r*.72)}" cy="${q(b-r*.48)}" r="${q(r*.58)}" style="fill:${rm[0]}"/>`;
      s+=`<circle class="n" cx="${q(a+r*.95)}" cy="${q(b-r*.55)}" r="2.3" style="fill:#1c2940"/>`;
      return s;
    }
    // 사슴("deer") 또는 늑대("wolf")
    const wolf=k==="wolf", bm=o.m?mat(o,"navy"):(wolf?MAT.navy:MAT.card);
    s+=disc(cx,cy,0,w*.34,"rgba(20,25,35,.16)",NOL);
    // 다리 4개
    [[.28,.34],[.28,.66],[.72,.34],[.72,.66]].forEach(([u,v])=>{
      s+=line([[w*u,d*v,2],[w*u,d*v,h*.38]],bm[2],3.6);
    });
    // 몸통
    s+=cube(w*.2,d*.3,h*.34,w*.58,d*.4,h*.28,bm);
    // 꼬리
    if(wolf) s+=line([[w*.2,cy,h*.52],[w*.02,cy,h*.36]],bm[2],5.5);
    else s+=cube(w*.12,d*.42,h*.52,w*.1,d*.16,h*.12,MAT.white);
    // 목과 머리
    s+=cube(w*.66,d*.36,h*.54,w*.16,d*.28,h*(wolf?.2:.3),bm);
    s+=cube(w*.68,d*.34,h*(wolf?.64:.74),w*.28,d*.32,h*.22,bm);
    // 귀 또는 뿔
    if(wolf){
      s+=pg([[w*.74,d*.38,h*.86],[w*.8,d*.38,h*1.02],[w*.86,d*.38,h*.86]],bm[2]);
      s+=pg([[w*.74,d*.62,h*.86],[w*.8,d*.62,h*1.02],[w*.86,d*.62,h*.86]],bm[2]);
    }else{
      s+=line([[w*.76,d*.4,h*.94],[w*.72,d*.32,h*1.12]],TRUNK[2],2.2)+line([[w*.76,d*.6,h*.94],[w*.72,d*.68,h*1.12]],TRUNK[2],2.2);
    }
    const [ex,ey]=P(w*.88,d*.66,h*(wolf?.78:.87));
    s+=`<circle class="n" cx="${q(ex)}" cy="${q(ey)}" r="2.3" style="fill:#1c2940"/>`;
    return s;
  };
  SIZE.plant4Critter=[74,62,68];

  // 3) 지형·토양 단면·고도별 산·물/갯벌 블록
  ART.plant4Patch=(w,d,h,o)=>{
    const k=o.kind||"soil";
    let s="";
    if(k==="mountain"){
      const sh=o.shift||0; // 0~1 온난화 이동
      const cols=[
        sh>.7?["#a8dcb6","#55a66d","#3b8152"]:["#8fc986","#4c945c","#346e42"],
        sh>.5?["#c6d87a","#8ca843","#637a2b"]:["#a8dcb6","#55a66d","#3b8152"],
        sh>.75?["#a8dcb6","#55a66d","#3b8152"]:["#8dc8c4","#4a9f9b","#357c79"],
        sh>.82?["#8dc8c4","#4a9f9b","#357c79"]:["#f4f7fb","#dce5f0","#becad9"]
      ];
      const tiers=4, th=h/tiers;
      for(let i=0;i<tiers;i++){
        const inset=i*.12, tw=w*(1-inset*2), td=d*(1-inset*2);
        const hMul=i===3?Math.max(.22,1-sh*.72):1;
        s+=cube(w*inset,d*inset,i*th,tw,td,th*hMul,cols[i]);
      }
      if(o.lvl!==undefined){
        const z=Math.min(h*.95,Math.max(4,o.lvl*h));
        const ins=Math.min(.36,(z/h)*.44);
        s+=line([[w*ins,d*(1-ins),z],[w*(1-ins),d*(1-ins),z],[w*(1-ins),d*ins,z]],"var(--bad)",3.2);
      }
      return s;
    }
    if(k==="pool"){
      const pm=o.env==="mud"?MUD:WATER, bot=o.env==="mud"?ROCK:SAND;
      s+=cube(0,0,0,w,d,h*.36,bot)+cube(0,0,h*.36,w,d,h*.64,pm);
      for(let i=0;i<3;i++) s+=line([[w*(.16+i*.1),d*(.26+i*.22),h],[w*(.48+i*.12),d*(.26+i*.22),h]],"rgba(255,255,255,.55)",1.8);
      if(o.text) s+=word(o.text,"F",w/2,d,h*.66,o.fs||15,"#fff");
      return s;
    }
    // 기본 지형·토양 단면 ("soil")
    const topMap={green:MAT.green,sand:SAND,dry:["#e5cf8e","#c7aa5e","#9e823f"],snow:MAT.white,burn:CHAR,rock:ROCK,water:WATER,mud:MUD,acc:MAT.acc,teal:MAT.teal};
    const tm=topMap[o.env||"green"]||MAT.green;
    const soilH=o.soil!==undefined?Math.max(0,Math.min(.62,o.soil)):.38;
    const rockH=Math.max(.15,.72-soilH), topH=Math.max(.18,1-rockH-soilH);
    s+=cube(0,0,0,w,d,h*rockH,ROCK);
    if(soilH>0.03) s+=cube(0,0,h*rockH,w,d,h*soilH,TRUNK);
    s+=cube(0,0,h*(rockH+soilH),w,d,h*topH,tm);
    if(o.text) s+=word(o.text,"T",w/2,d/2,h,o.fs||16,o.env==="snow"||o.env==="sand"||o.env==="dry"?"#23211d":"#fff");
    return s;
  };
  SIZE.plant4Patch=[140,120,42];
}

/* ───────── 1. 기존 레슨 KEEP["web"] 이어 붙이기 (5단계 → 8단계) ───────── */
{
  const TIERS=["풀 (생산자)","메뚜기 (1차)","개구리 (2차)","뱀 (3차)","매 (4차)"];
  const TONES=["green","acc","sun","violet","bad"];
  const pyr=eff=>seq(5,i=>100000*Math.pow(eff/100,i));
  const RM_INFO=[
    {n:"그대로",eff:"여섯 종이 여러 먹이 길로 이어져 있어요. 한 종을 골라 빼 보세요.",hit:[]},
    {n:"풀",eff:"생산자가 사라지면 토끼·쥐부터 매까지 <b>다섯 종 모두</b> 먹이가 끊겨요.",hit:[1,2,3,4,5]},
    {n:"토끼",eff:"여우는 쥐를 대신 먹을 수 있어 충격을 일부 버텨요. 대신 쥐에게 사냥이 몰려요.",hit:[2,4]},
    {n:"쥐",eff:"뱀과 매는 주된 먹이가 줄고, 여우는 토끼에 더 크게 기대게 돼요.",hit:[1,3,4,5]},
    {n:"여우",eff:"포식자가 줄어 토끼와 쥐가 늘고, 늘어난 초식동물이 풀을 더 많이 뜯어요.",hit:[0,1,2]}
  ];
  more(KEEP["web"],{
    init:{eff:10,rm:0,dec:80},
    goals:[["먹이 사슬이 짧은 까닭",0],["한 종이 빠진 먹이그물",1],["분해자가 닫는 고리",2]],
    steps:[
      {n:"피라미드",k:"직접 해보기",h:"먹이 사슬은 왜 짧을까요?",legend:SIM,
       b:`<p>단계마다 많은 에너지가 열로 빠져나가, 남은 양을 쌓으면 위가 좁은 <b>에너지 피라미드</b>가 돼요.</p>`,
       c:S=>{ const e=pyr(S.eff); return ctl(range("단계마다 넘어가는 비율","eff",S.eff,5,20,1,S.eff+"%","5%","20%"))+`<p>풀 100,000 kJ에서 매에겐 <b>${num1(e[4])} kJ</b>만 남아요. ${e[4]<20?"너무 적어 그 위 단계는 버티기 어려워요.":"비율을 높여도 다섯째 층은 여전히 좁아요."}</p>`; },
       r:`그래서 자연의 먹이 사슬은 대개 4~5단계뿐이에요. 꼭대기 포식자일수록 넓은 삶터가 필요해요.`,
       hud:S=>{ const e=pyr(S.eff); return [["풀 (1단계)","100,000 kJ",0],["매 (5단계)",num1(e[4])+" kJ",1]]; },
       scene:S=>{
         const e=pyr(S.eff), B=[], L=[], W=[];
         e.forEach((v,i)=>{
           const sc=Math.pow(v/100000,.26), w=Math.max(26,Math.round(210*sc)), z=i*44;
           const b=part("bar","py"+i,0,0,{w,d:w,h:34,z,m:TONES[i],delay:i*40});
           B.push(b);
           const side=i%2?-1:1, lx=side*225;
           W.push({p:[[side*(w/2+6),0,z+17],[lx-side*18,0,z+17]],tone:"mute"});
           L.push({id:"pl"+i,x:lx,y:0,z:z+17,dy:0,text:`${TIERS[i].split(" ")[0]} ${v>=10?num(v):v.toFixed(1)} kJ`,tone:i===4?"sun":""});
         });
         return {B,L,W,V:[[-260,0,0],[260,0,220]]};
       }},
      {n:"종 빼기",k:"직접 해보기",h:"그물에서 한 종을 빼 볼까요?",legend:"사라진 종은 회색, 영향을 받는 연결은 점선으로 표시했어요.",
       b:`<p>생태계는 좋은 생물과 나쁜 생물로 나뉘지 않고 서로 이어져 있어요. 한 종이 사라지면 다른 종들의 먹이 길이 달라져요.</p>`,
       c:S=>ctl(picks("사라질 종","rm",RM_INFO.map(x=>x.n),S.rm))+`<p>${RM_INFO[S.rm].eff}</p>`,
       r:`먹이 길이 여러 갈래로 얽혀 있을수록 한 종이 줄어도 충격이 덜해요. 반대로 생산자처럼 토대가 흔들리면 전체가 흔들려요.`,
       hud:S=>[["뺀 종",RM_INFO[S.rm].n,0],["영향받는 종",S.rm?RM_INFO[S.rm].hit.length+"종":"없음",1]],
       scene:S=>{
         const nodes=[
           ["풀","plant4Tree",-240,0,{kind:"grass",w:76,d:70,h:56},1],
           ["토끼","plant4Critter",-30,135,{kind:"rabbit",w:66,d:58,h:58},2],
           ["쥐","plant4Critter",-30,-135,{kind:"deer",w:64,d:54,h:50,m:"steel"},3],
           ["뱀","plant4Critter",175,-150,{kind:"fish",w:66,d:54,h:46,m:"violet"},0],
           ["여우","plant4Critter",175,150,{kind:"wolf",w:72,d:60,h:66,m:"sun"},4],
           ["매","plant4Critter",260,0,{kind:"bird",w:68,d:56,h:62,m:"bad"},0]
         ];
         const rmIdx=S.rm===0?-1:S.rm===1?0:S.rm===2?1:S.rm===3?2:4;
         const edges=[[0,1],[0,2],[1,4],[2,4],[2,3],[3,5],[2,5]];
         const B=nodes.map(([nm,art,x,y,o,pick],i)=>{
           const dead=i===rmIdx, aff=RM_INFO[S.rm].hit.includes(i);
           return part(art,"wn"+i,x,y,{...o,st:dead?"off":"ok",...(dead?{m:"off"}:{}),...(pick?{hit:["rm",S.rm===pick?0:pick]}:{})});
         });
         const L=nodes.map(([nm],i)=>{
           const dead=i===rmIdx, aff=RM_INFO[S.rm].hit.includes(i);
           const fn=i===1||i===4?under:above;
           return fn(B[i],dead?nm+" (없음)":nm,{tone:dead?"bad":aff?"sun":""});
         });
         const W=edges.map(([a,b])=>{
           const cut=a===rmIdx||b===rmIdx;
           return {...link(B[a],B[b],{at:(B[a].x+B[b].x)/2}),tone:cut?"cut":"road",arrow:1,flow:cut?null:go2(1.8,"sun",1)};
         });
         return {B,L,W,V:[[-280,-190,0],[300,190,80]]};
       }},
      {n:"분해자",k:"직접 해보기",h:"낙엽과 사체는 어디로 갈까요?",legend:SIM,
       b:`<p>먹히지 않은 잎과 사체는 <b>분해자</b>가 부숴 흙의 양분으로 돌려보내요. 이 고리가 끊기면 풀이 자라기 어려워요.</p>`,
       c:S=>{ const grow=Math.round(20+.8*S.dec); return ctl(range("분해자 활동","dec",S.dec,0,100,20,S.dec+"%","멈춤","활발"))+`<p>낙엽 100 중 <b>${S.dec}</b>이 양분으로 돌아가 풀이 ${grow}% 수준으로 자라요. ${S.dec===0?"낙엽만 쌓이고 양분이 돌아오지 못해요.":S.dec<60?"분해가 느려 낙엽이 많이 남아요.":"양분이 빠르게 돌아 숲이 푸르게 자라요."}</p>`; },
       r:`버섯, 곰팡이, 세균, 지렁이가 분해자예요. 먹이그물의 끝과 시작을 이어 줘요.`,
       hud:S=>[["돌아온 양분",S.dec+" / 100",1],["쌓인 낙엽",(100-S.dec)+" / 100",0]],
       scene:S=>{
         const grow=20+.8*S.dec, g=part("plant4Tree","gr",-210,15,{kind:"grass",w:96,d:84,h:28+grow*.48,dry:S.dec<30?1:0});
         const r=part("plant4Critter","rb",20,-135,{kind:"rabbit",w:68,d:58,h:62});
         const f=part("plant4Critter","fg",200,35,{kind:"fungi",w:88,d:76,h:74,st:S.dec?"ok":"off"});
         const pile=part("bar","lt",200,-120,{w:58,d:52,h:Math.max(6,(100-S.dec)*1.1),m:"card",grow:1});
         const B=[g,r,f,pile];
         const L=[under(g,"풀 (생산자)",{tone:S.dec<30?"bad":"ok"}),above(r,"토끼 (소비자)"),under(f,"버섯·세균 (분해자)",{tone:S.dec?"sun":"bad"}),above(pile,`남은 낙엽 ${100-S.dec}`,{tone:S.dec<40?"bad":"mute"})];
         const W=[
           {...link(g,r,{turn:"y"}),arrow:1,flow:S.dec?go2(1.8,"green",1):null},
           {...link(r,f,{turn:"x"}),arrow:1,flow:go2(2,"sun",1)},
           {...link(f,g,{turn:"y"}),arrow:1,tone:S.dec?"road":"cut",flow:S.dec?go2(2.8-S.dec*.016,"acc",2):null}
         ];
         return {B,L,W,V:[[-260,-170,0],[260,150,110]]};
       }}
    ]
  });
}

/* ───────── 2. POPULATION: 개체 수는 어떻게 변할까 (7단계) ───────── */
const POPULATION=(()=>{
  const expSeq=memo(r=>seq(11,t=>10*Math.pow(1+r/100,t)));
  const logSeq=memo(K=>{ const a=[20]; for(let t=0;t<12;t++){ const n=a.at(-1); a.push(Math.max(1,n+.58*n*(1-n/K))); } return a; });
  const wxSeq=memo(w=>{
    const rnd=rng(w===2?77:42), a=[140], ks=[];
    for(let t=0;t<12;t++){
      let K=300, shock=1;
      if(w===0) K=280+Math.round(rnd()*40);
      else if(w===1){ if(t===4||t===5){ K=110; shock=.68; } else K=290+Math.round(rnd()*25); }
      else { K=130+Math.round(rnd()*240); if(K<180) shock=.78; }
      ks.push(K);
      const n=a.at(-1), next=Math.max(15,(n+.5*n*(1-n/K))*shock);
      a.push(next);
    }
    return {a:a.slice(1),ks};
  });
  // RK4 포식자-먹이 모형 (수용력 포함해 발산 방지)
  const ppSim=memo((preyR,hunt)=>{
    const a=preyR/100, b=hunt/1000, c=.28, d=.32, K=220, dt=.1;
    let D=80, W=18; const out=[[D,W]];
    const f=(x,y)=>[a*x*(1-x/K)-b*x*y, c*b*x*y-d*y];
    for(let step=0;step<24;step++){
      for(let s=0;s<5;s++){
        const [k1x,k1y]=f(D,W);
        const [k2x,k2y]=f(D+k1x*dt/2,W+k1y*dt/2);
        const [k3x,k3y]=f(D+k2x*dt/2,W+k2y*dt/2);
        const [k4x,k4y]=f(D+k3x*dt,W+k3y*dt);
        D=Math.max(4,D+dt*(k1x+2*k2x+2*k3x+k4x)/6);
        W=Math.max(2,W+dt*(k1y+2*k2y+2*k3y+k4y)/6);
      }
      out.push([D,W]);
    }
    return out;
  });
  const invCount=(inv,yr)=>{ const r=inv?.28:.85; return Math.min(16,Math.max(1,Math.round(16/(1+15*Math.exp(-r*(yr-1)))))); };
  const fishSim=memo(H=>{
    let n=300, tot=0; const arr=[n];
    for(let t=0;t<15;t++){
      const catchN=Math.min(n,H); tot+=catchN;
      const grown=n+.6*n*(1-n/400)-catchN;
      n=Math.max(0,grown); arr.push(n);
    }
    return {arr,tot:Math.round(tot),end:Math.round(n)};
  });
  return {
    id:"population",title:"개체 수는 어떻게 변할까",sub:"먹이와 공간, 포식자에 따라 생물 수가 어떻게 오르내리는지 모형으로 돌려 봐요.",
    legend:SIM,key:"개체군 복리 지수 성장 수용력 로지스틱 포식자 외래종 어획량 모형",
    init:()=>({step:0,r:30,yr:6,K:300,wx:0,preyR:55,hunt:20,py:0,inv:0,iy:5,harv:55}),
    enter:S=>{ S.py=0; },
    acts:{stepPP:S=>{ S.py=(S.py+1)%25; return S.py<24; }},
    goals:[["비율대로 늘어나는 복리 성장",0],["먹이와 공간의 한계(수용력)",1],["날씨가 흔드는 개체 수",2],["포식자와 먹이의 오르내림",3],["천적 없는 외래종 확산",4],["지속 가능한 잡이 양",5],["단순한 모형의 한계",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const v=expSeq(S.r); return [["처음","10마리",0],[`${S.yr}년 뒤`,num(v[S.yr])+"마리",1]]; }
      if(s===1){ const v=logSeq(S.K); return [["수용력 (K)",S.K+"마리",0],["12년 뒤",num(v[12])+"마리",1]]; }
      if(s===2){ const {a}=wxSeq(S.wx); return [["가장 적을 때",num(Math.min(...a))+"마리",1],["가장 많을 때",num(Math.max(...a))+"마리",0]]; }
      if(s===3){ const [D,W]=ppSim(S.preyR,S.hunt)[S.py]; return [["시간",S.py+"년",0],["사슴",num(D)+"마리",1],["늑대",num(W)+"마리",1]]; }
      if(s===4){ const c=invCount(S.inv,S.iy); return [["퍼진 구역",`${c} / 16칸`,1],["점유율",Math.round(c/16*100)+"%",0]]; }
      if(s===5){ const f=fishSim(S.harv); return [["15년 뒤 물고기",num(f.end)+"마리",f.end?0:1],["15년 누적 잡이",num(f.tot)+"마리",1]]; }
      return [["이 모형이 담은 것","출생·먹이·포식",0],["실제 자연","훨씬 복잡해요",1]];
    },
    steps:[
      {n:"복리 성장",k:"직접 해보기",h:"해마다 비율대로 불어나요",
       b:`<p>먹이가 넉넉할 때 토끼 10마리가 일정 비율로 늘면 복리 이자처럼 <b>지수 성장</b>을 해요.</p>`,
       c:S=>{ const v=expSeq(S.r); return ctl(range("연 순증가율","r",S.r,10,50,5,S.r+"%","10%","50%")+range("지난 해","yr",S.yr,1,10,1,S.yr+"년","1년","10년"))+`<p>10 × (1 + ${S.r/100})<sup>${S.yr}</sup> = <b>${num(v[S.yr])}마리</b>. ${S.yr>=8?"뒷부분에서 막대가 가파르게 치솟아요.":"해가 갈수록 늘어나는 폭이 커져요."}</p>`; },
       r:`단순한 모형이에요. 실제 자연에서는 먹이와 자리가 곧 모자라 끝없이 못 늘어요.`,
       scene:S=>{
         const v=expSeq(S.r), mx=v[10], B=chart(v.slice(1),{x:-200,sp:48,w:36,d:54,unit:180/mx,id:"ex",tone:i=>i===S.yr-1?"sun":"acc"});
         const rb=part("plant4Critter","rb",-300,70,{kind:"rabbit",w:70,d:60,h:62});
         return {B:[rb,...B],L:[under(rb,"처음 10마리"),above(B[S.yr-1],`${S.yr}년 · ${num(v[S.yr])}마리`,{tone:"sun"})],V:[[-320,90,0],[240,0,210]]};
       }},
      {n:"수용력",k:"직접 해보기",h:"먹이와 자리가 한계를 정해요",
       b:`<p>한 숲이 먹여 살릴 수 있는 최대 수를 <b>수용력</b>이라고 해요. 개체 수가 수용력에 가까워지면 늘어나는 속도가 줄어들어 S자 모양이 돼요.</p>`,
       c:S=>{ const v=logSeq(S.K); return ctl(range("수용력 (먹이·자리)","K",S.K,100,500,50,S.K+"마리","100마리","500마리"))+`<p>처음 20마리로 시작해 <b>${num(S.K/2)}마리</b>쯤에서 가장 빠르게 늘고, 12년 뒤 <b>${num(v[12])}마리</b>에서 멈춰 서요.</p>`; },
       r:`수용력은 고정된 숫자가 아니라 비가 얼마나 오는지, 숲이 얼마나 넓은지에 따라 해마다 달라져요.`,
       scene:S=>{
         const v=logSeq(S.K).slice(1), B=chart(v,{x:-170,sp:40,w:30,d:52,unit:185/500,id:"lg",tone:i=>v[i]>S.K*.9?"green":"acc"});
         const zK=S.K*(185/500), p=part("plant4Patch","hp",-285,30,{kind:"soil",w:110,d:96,h:34,env:"green"}), d=part("plant4Critter","dr",-285,20,{kind:"deer",w:66,d:54,h:62,z:34});
         const W=[{p:[[-195,0,zK],[285,0,zK]],tone:"sun",over:1}];
         return {B:[p,d,...B],W,L:[under(p,"숲 삶터"),above(B[11],`수용력 ${S.K}마리`,{tone:"sun"})],V:[[-310,60,0],[300,0,210]]};
       }},
      {n:"날씨 흔들림",k:"직접 해보기",h:"가뭄과 풍년이 수를 흔들어요",
       b:`<p>먹이 경쟁 말고도 가뭄이나 큰 추위 같은 날씨 변화가 개체 수를 흔들어요. 같은 숲에서 세 가지 날씨를 비교해 봐요.</p>`,
       c:S=>{ const {a}=wxSeq(S.wx); return ctl(picks("날씨 조건","wx",["평년","가뭄 2년","변덕 날씨"],S.wx))+`<p>${["평년에는 수용력 300마리 부근에서 잔잔히 오르내려요.","5~6년째 가뭄으로 풀이 말라 "+num(Math.min(...a))+"마리까지 줄었다가 천천히 회복해요.","해마다 비가 들쭉날쭉해 수가 크게 출렁여요."][S.wx]}</p>`; },
       r:`날씨처럼 개체 수와 상관없이 닥치는 요인을 밀도 비의존 요인이라고 해요. 단순 모형에 시드 난수로 변동을 더했어요.`,
       scene:S=>{
         const {a,ks}=wxSeq(S.wx), B=chart(a,{x:-165,sp:40,w:30,d:52,unit:185/380,id:"wx",tone:i=>ks[i]<180?"bad":ks[i]>320?"green":"acc"});
         const p=part("plant4Patch","wp",-285,30,{kind:"soil",w:110,d:96,h:34,env:S.wx===1?"dry":"green"}), g=part("plant4Tree","wg",-285,25,{kind:"grass",w:70,d:62,h:50,z:34,dry:S.wx===1?1:0});
         const mi=a.indexOf(Math.min(...a));
         return {B:[p,g,...B],L:[under(p,["평년 숲","가뭄 든 숲","변덕스러운 숲"][S.wx]),above(B[mi],`${mi+1}년 · ${num(a[mi])}마리`,{tone:ks[mi]<180?"bad":"sun"})],V:[[-310,60,0],[300,0,210]]};
       }},
      {n:"늑대와 사슴",k:"직접 해보기",h:"포식자와 먹이가 엇갈려 오르내려요",
       b:`<p>사슴이 늘면 늑대의 먹이가 풍족해져 뒤따라 늑대도 늘어요. 늑대가 많아지면 사슴이 줄고, 곧 늑대도 줄어요.</p>`,
       c:S=>{ const [D,W]=ppSim(S.preyR,S.hunt)[S.py]; return ctl(range("사슴 출생률","preyR",S.preyR,40,80,5,S.preyR+"%","느림","빠름")+range("늑대 사냥 효율","hunt",S.hunt,10,30,5,S.hunt,"낮음","높음")+GAP+playBtn("stepPP","세월 흘려보내기",260))+`<p>${S.py}년째 사슴 <b>${num(D)}마리</b>, 늑대 <b>${num(W)}마리</b>예요. 둘은 한쪽이 나쁜 관계가 아니라 서로의 수를 조절해요.</p>`; },
       scene:S=>{
         const pts=ppSim(S.preyR,S.hunt), [D,W]=pts[S.py];
         const p=part("plant4Patch","fp",-230,0,{kind:"soil",w:170,d:150,h:34,env:"green"});
         const dr=part("plant4Critter","d1",-275,-20,{kind:"deer",w:68,d:58,h:58+D*.12,z:34});
         const wf=part("plant4Critter","w1",-185,25,{kind:"wolf",w:68,d:58,h:54+W*.5,z:34});
         const bd=part("bar","bd",70,-55,{w:68,d:58,h:Math.max(8,D*.85),m:"green",grow:1});
         const bw=part("bar","bw",215,35,{w:68,d:58,h:Math.max(8,W*3.8),m:"sun",grow:1});
         return {B:[p,dr,wf,bd,bw],L:[under(p,`${S.py}년째 숲`),above(bd,`사슴 ${num(D)}마리`,{tone:"ok"}),under(bw,`늑대 ${num(W)}마리`,{tone:"sun"})],V:[[-310,-80,0],[270,110,200]]};
       }},
      {n:"외래종 확산",k:"직접 해보기",h:"천적이 없으면 빠르게 퍼져요",
       b:`<p>새 삶터에 천적이나 경쟁자가 없으면 옮겨 온 생물이 빠르게 자리를 넓혀요.</p>`,
       c:S=>{ const c=invCount(S.inv,S.iy); return ctl(picks("새 삶터 조건","inv",["천적 없음","천적·경쟁자 있음"],S.inv)+range("지난 해","iy",S.iy,1,10,1,S.iy+"년","1년","10년"))+`<p>${S.iy}년 만에 16구역 중 <b>${c}칸</b>을 채웠어요. ${S.inv?"천적과 경쟁자가 속도를 늦춰요.":"천적이 없어 금방 들판을 채워요."}</p>`; },
       r:`외래종이 나쁜 생물인 것은 아니에요. 원래 살던 곳에서는 천적과 균형을 이뤄 살았어요.`,
       scene:S=>{
         const c=invCount(S.inv,S.iy), B=[];
         for(let i=0;i<16;i++){
           const r=Math.floor(i/4), col=i%4, on=i<c;
           B.push(part("pad","g"+i,-135+col*90,-120+r*80,{w:76,d:66,h:on?24:12,m:on?"sun":"green",delay:i*18}));
         }
         return {B,L:[{id:"lb1",x:-135,y:-150,z:30,dy:-30,text:`새로 퍼진 구역 ${c}칸`,tone:"sun"},{id:"lb2",x:135,y:150,z:12,dy:36,text:`기존 식물 ${16-c}칸`,tone:"ok"}],V:[[-210,-160,0],[220,170,60]]};
       }},
      {n:"알맞은 잡이",k:"직접 해보기",h:"너무 많이 잡으면 씨가 말라요",
       b:`<p>수용력 400마리인 물고기 떼에서 매년 일정 수를 잡아요. 너무 많이 잡으면 어미까지 줄어 수확이 떨어져요.</p>`,
       c:S=>{ const f=fishSim(S.harv); return ctl(range("매년 잡는 양","harv",S.harv,0,100,5,S.harv+"마리","0마리","100마리"))+`<p>15년간 <b>${num(f.tot)}마리</b>를 잡았고 <b>${num(f.end)}마리</b>가 남았어요. ${f.end===0?"번식 속도를 넘어 씨가 말랐어요!":S.harv>=50&&S.harv<=60?"절반쯤에서 오래오래 가장 많이 잡아요.":"물고기가 넉넉히 남아 있어요."}</p>`; },
       r:`수용력 절반쯤일 때 번식이 가장 활발해요. 실제 어업은 더 여유 있게 한도를 정해요.`,
       scene:S=>{
         const f=fishSim(S.harv), B=chart(f.arr.slice(1),{x:-155,sp:31,w:24,d:48,unit:180/400,id:"fs",tone:i=>f.arr[i+1]<60?"bad":f.arr[i+1]<180?"sun":"teal"});
         const pl=part("plant4Patch","pl",-275,20,{kind:"pool",w:115,d:96,h:36,env:"water"}), fi=part("plant4Critter","fi",-275,20,{kind:"fish",w:62,d:50,h:50,z:36,st:f.end?"ok":"off",m:f.end?"teal":"off"});
         return {B:[pl,fi,...B],L:[under(pl,f.end?`남은 물고기 ${num(f.end)}`:`고갈됨`,{tone:f.end?"ok":"bad"}),above(B[14],`누적 ${num(f.tot)}마리`,{tone:"sun"})],V:[[-310,60,0],[300,0,200]]};
       }},
      {n:"모형의 한계",k:"개념",h:"모의실험은 단순한 모형이에요",legend:EX,
       b:`<p>방금 돌려 본 식들은 모든 개체가 나이와 힘이 같고, 바깥에서 오가는 무리도 없다고 가정한 <b>단순한 모형</b>이에요.</p><p>실제 자연에서는 질병, 계절, 이동, 사람의 땅 이용이 함께 얽혀요. 모형은 정확한 예언이 아니라 <b>큰 흐름을 이해하는 지도</b>예요.</p>`,
       r:`생태학자들은 단순한 모형으로 먼저 원리를 살핀 뒤, 현장 조사 자료를 덧붙여 예측을 다듬어요.`,
       scene:()=>{
         const c=part("monitor","md",0,0,{w:126,d:62,h:106,data:[.15,.3,.55,.82,.94,.96,.95]});
         const ns=[["나이·번식",-245,-125,"acc","clock"],["이동·연결",245,-125,"green","globe"],["질병·기생",-245,125,"bad","bolt"],["기후·사람",245,125,"sun","eye"]].map(([t,x,y,m,ic],i)=>({b:part("safe","f"+i,x,y,{w:66,d:58,h:66,m,icon:ic}),t,i}));
         return {B:[c,...ns.map(x=>x.b)],L:[above(c,"단순한 수식 모형",{tone:"sun"}),...ns.map(x=>(x.i<2?above:under)(x.b,x.t))],W:ns.map(x=>({...link(x.b,c,{at:x.b.x>0?130:-130}),arrow:1})),V:[[-290,-175,0],[290,175,120]]};
       }}
    ]
  };
})();

/* ───────── 3. NICHE: 각자 사는 자리 (7단계) ───────── */
const NICHE=(()=>{
  const compSim=memo(ov=>{
    const a=ov/100; let n1=20, n2=20;
    for(let t=0;t<45;t++){
      const d1=.34*n1*(1-(n1+a*n2)/100), d2=.26*n2*(1-(n2+a*n1)/100);
      n1=Math.max(0,n1+d1); n2=Math.max(0,n2+d2);
    }
    return [Math.round(n1),Math.round(n2)];
  });
  const LAYERS=["꼭대기","가운데","아래 줄기"];
  const RELS=[
    {n:"상리 공생",hEff:"+ 이득",pEff:"+ 이득",host:"콩과 식물",part:"뿌리혹세균",txt:"식물은 설탕을 주고 세균은 질소 양분을 만들어요. 둘 다 함께 잘 자라요.",hc:"ok",pc:"ok",hv:90,pv:90},
    {n:"편리 공생",hEff:"0 영향 없음",pEff:"+ 이득",host:"큰 나무",part:"줄기 이끼",txt:"이끼는 높은 줄기에 붙어 햇빛을 얻어요. 큰 나무는 별 해를 입지 않아요.",hc:"mute",pc:"ok",hv:75,pv:85},
    {n:"기생",hEff:"- 손해",pEff:"+ 이득",host:"참나무",part:"겨우살이",txt:"겨우살이는 숙주 줄기에서 물과 양분을 가져가요. 다만 숙주가 죽으면 자신도 살기 어려워요.",hc:"bad",pc:"ok",hv:45,pv:85}
  ];
  const COVER=[10,28,74,92,95,88,62,22]; // 3월~10월 나뭇잎 덮임(%)
  return {
    id:"niche",title:"각자 사는 자리",sub:"비슷한 생물들이 어떻게 경쟁을 피하고 서로 기대며 함께 사는지 살펴봐요.",
    legend:SIM,key:"생태적 지위 경쟁 배타 분서 상리 공생 편리 공생 기생 층상 구조",
    init:()=>({step:0,ov:80,b1:0,b2:0,bee:60,rel:0,mo:4,can:80}),
    enter:()=>{},acts:{},
    goals:[["생물마다 다른 생태적 지위",0],["먹이가 겹칠 때의 경쟁 배타",1],["높이를 나눠 함께 살기",2],["꽃과 벌의 서로 돕는 관계",3],["상리·편리·기생의 차이",4],["계절을 나눠 쓰는 숲",5],["층마다 빛을 나누는 식물 공동체",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["같은 숲","세 종이 공존",0],["비결","역할이 달라요",1]];
      if(s===1){ const [a,b]=compSim(S.ov); return [["빠른 종 A",a+"마리",0],["느린 종 B",b+"마리",1]]; }
      if(s===2){ const pos=[S.b1,S.b2,2], cnt=i=>pos.filter(x=>x===i).length, minF=Math.min(...pos.map(x=>Math.round(90/cnt(x)))); return [["겹침 없는 층",new Set(pos).size+" / 3층",1],["가장 적은 먹이",minF+"점",0]]; }
      if(s===3){ const p=Math.round(100*(1-Math.exp(-S.bee/32))); return [["열매 맺힘",p+"%",1],["벌의 꿀 저장",Math.round(S.bee*.9)+" g",0]]; }
      if(s===4){ const r=RELS[S.rel]; return [[r.host,r.hEff,0],[r.part,r.pEff,1]]; }
      if(s===5){ const cov=COVER[S.mo-3]; return [["나뭇잎 덮임",cov+"%",0],["숲 바닥 햇빛",(100-cov)+"%",1]]; }
      const l1=100-S.can, l2=Math.round(l1*.55), l3=Math.round(l2*.5);
      return [["큰 나무 위","100%",0],["바닥 풀밭",l3+"%",1]];
    },
    steps:[
      {n:"사는 자리",k:"개념",h:"생물마다 사는 방식과 자리가 있어요",legend:EX,
       b:`<p>한 숲에 여러 생물이 함께 살 수 있는 까닭은 각자의 <b>생태적 지위</b>가 다르기 때문이에요. 사는 위치, 먹는 먹이, 활동하는 시간이 모두 포함돼요.</p><p>같은 주소에 살아도 직업이 다르면 부딪히지 않아요.</p>`,
       r:`생태적 지위는 생물의 ‘집 주소’가 아니라 ‘직업’에 가까워요.`,
       scene:()=>{
         const p=part("plant4Patch","sp",0,0,{kind:"soil",w:260,d:180,h:34,env:"green"});
         const tr=part("plant4Tree","tr",-70,-30,{kind:"tree",w:96,d:96,h:150,z:34});
         const bd=part("plant4Critter","bd",-55,-20,{kind:"bird",w:52,d:44,h:48,z:184,m:"sun"});
         const dr=part("plant4Critter","dr",65,10,{kind:"deer",w:68,d:58,h:62,z:34});
         const fg=part("plant4Critter","fg",-95,65,{kind:"fungi",w:66,d:56,h:52,z:34});
         return {B:[p,tr,bd,dr,fg],L:[above(bd,"새 · 나무 위 벌레",{tone:"sun"}),above(dr,"사슴 · 풀밭"),under(fg,"버섯 · 땅 낙엽",{tone:"ok"})],V:[[-170,-110,0],[170,130,240]]};
       }},
      {n:"경쟁 배타",k:"직접 해보기",h:"같은 먹이를 두 종이 다투면?",
       b:`<p>두 종이 같은 먹이와 자리를 쓰면 번식이 빠른 쪽이 자리를 차지해요. 이를 <b>경쟁 배타</b>라고 해요.</p>`,
       c:S=>{ const [a,b]=compSim(S.ov); return ctl(range("먹이 겹침 정도","ov",S.ov,20,100,10,S.ov+"%","거의 다름","완전히 같음"))+`<p>45세대 뒤 종 A <b>${a}마리</b>, 종 B <b>${b}마리</b>. ${b<12?"먹이가 거의 같아 종 B가 밀렸어요.":"먹이가 덜 겹칠수록 함께 살아남아요."}</p>`; },
       r:`로트카–볼테라 경쟁 모형으로 계산했어요. 자연에서는 먹이를 조금씩 나눠 공존하는 경우가 많아요.`,
       scene:S=>{
         const [a,b]=compSim(S.ov);
         const fd=part("plant4Tree","fd",0,-10,{kind:"grass",w:92,d:80,h:52});
         const c1=part("plant4Critter","c1",-200,35,{kind:"rabbit",w:64,d:54,h:56,m:"acc"});
         const c2=part("plant4Critter","c2",200,35,{kind:"rabbit",w:64,d:54,h:56,m:b<12?"off":"sun",st:b<12?"off":"ok"});
         const b1=part("bar","b1",-200,-95,{w:54,d:48,h:Math.max(8,a*1.6),m:"acc",grow:1});
         const b2=part("bar","b2",200,-95,{w:54,d:48,h:Math.max(6,b*1.6),m:b<12?"bad":"sun",grow:1});
         return {B:[fd,c1,c2,b1,b2],L:[under(fd,`먹이 겹침 ${S.ov}%`),above(b1,`종 A · ${a}`),above(b2,`종 B · ${b}`,{tone:b<12?"bad":"sun"})],W:[{...link(fd,c1,{turn:"y"}),flow:go2(1.5,"acc",1)},{...link(fd,c2,{turn:"y"}),tone:b<12?"cut":"road",flow:b<12?null:go2(1.8,"sun",1)}],V:[[-260,-140,0],[260,120,180]]};
       }},
      {n:"높이 나누기",k:"직접 해보기",h:"나무 층을 나누면 함께 살아요",legend:EX,
       b:`<p>나무 층마다 먹이가 90점씩 있어요. 딱따구리는 <b>아래 줄기</b>에 있어요. 박새와 곤줄박이 자리를 정해 보세요.</p>`,
       c:S=>{ const pos=[S.b1,S.b2,2], cnt=i=>pos.filter(x=>x===i).length, f1=Math.round(90/cnt(S.b1)), f2=Math.round(90/cnt(S.b2)), f3=Math.round(90/cnt(2));
         return ctl(picks("박새 자리","b1",LAYERS,S.b1)+picks("곤줄박이 자리","b2",LAYERS,S.b2))+`<p>박새 ${f1} · 곤줄박이 ${f2} · 딱따구리 ${f3}점. ${new Set(pos).size===3?"세 층으로 나뉘어 <b>모두 90점</b>이에요!":"같은 층에 몰리면 먹이가 줄어요."}</p>`; },
       r:`이렇게 먹이 자리나 시간을 나눠 경쟁을 줄이는 일을 분서라고 해요.`,
       scene:S=>{
         const zs=[178,108,38], tr=part("plant4Tree","tr",0,0,{kind:"tree",w:116,d:116,h:210});
         const b1=part("plant4Critter","bd0",-135,0,{kind:"bird",w:56,d:46,h:48,z:zs[S.b1],m:"sun"});
         const b2=part("plant4Critter","bd1",135,0,{kind:"bird",w:56,d:46,h:48,z:zs[S.b2],m:"acc"});
         const b3=part("plant4Critter","bd2",10,115,{kind:"bird",w:56,d:46,h:48,z:38,m:"bad"});
         return {B:[tr,b1,b2,b3],L:[{id:"bl0",x:-205,y:0,z:zs[S.b1]+24,dy:0,text:`박새 (${LAYERS[S.b1]})`,tone:"sun"},{id:"bl1",x:205,y:0,z:zs[S.b2]+24,dy:0,text:`곤줄박이 (${LAYERS[S.b2]})`,tone:""},under(b3,"딱따구리 (아래 줄기)",{tone:"mute"})],V:[[-280,-40,0],[280,150,245]]};
       }},
      {n:"꽃과 벌",k:"직접 해보기",h:"꽃은 꿀을, 벌은 꽃가루를 옮겨요",
       b:`<p>서로에게 필요한 것을 주고받아 둘 다 이득을 보는 관계를 <b>상리 공생</b>이라고 해요. 벌의 방문이 늘면 둘 다 어떻게 변할까요?</p>`,
       c:S=>{ const pol=Math.round(100*(1-Math.exp(-S.bee/32))), nec=Math.round(S.bee*.9); return ctl(range("벌의 방문 정도","bee",S.bee,0,100,10,S.bee+"%","없음","활발"))+`<p>꽃은 열매를 <b>${pol}%</b> 맺고, 벌은 꿀 <b>${nec} g</b>을 모아요. ${S.bee===0?"방문이 없으면 열매도 꿀도 얻지 못해요.":"서로 다른 이득을 얻으며 함께 번성해요."}</p>`; },
       r:`꽃 모양과 벌의 몸이 오랜 세월 서로 맞춰 변해 온 공진화 이야기는 진화(evo) 앱에서 이어져요.`,
       scene:S=>{
         const pol=Math.round(100*(1-Math.exp(-S.bee/32)));
         const fl=part("plant4Critter","fl",-190,10,{kind:"flower",w:84,d:74,h:96});
         const be=part("plant4Critter","be",30,-20,{kind:"bee",w:76,d:62,h:72,z:24,st:S.bee?"ok":"off"});
         const br=part("bar","fr",225,10,{w:64,d:56,h:Math.max(8,pol*1.7),m:"sun",grow:1});
         return {B:[fl,be,br],L:[under(fl,"꽃 (꿀 제공)"),above(be,"벌 (꽃가루 이동)",{tone:S.bee?"sun":"mute"}),above(br,`열매 ${pol}%`,{tone:"ok"})],W:[{...link(fl,be,{off:-16}),arrow:1,flow:S.bee?go2(2.4-S.bee*.014,"sun",2):null},{...link(be,fl,{off:16}),arrow:1,flow:S.bee?go2(2.4-S.bee*.014,"green",2):null}],V:[[-240,-80,0],[275,90,185]]};
       }},
      {n:"공생과 기생",k:"직접 해보기",h:"한쪽만 이득인 관계도 있어요",legend:EX,
       b:`<p>함께 산다고 늘 둘 다 이득은 아니에요. 세 관계를 눌러 누가 얻고 내주는지 보세요.</p>`,
       c:S=>{ const r=RELS[S.rel]; return ctl(picks("관계 고르기","rel",RELS.map(x=>x.n),S.rel))+`<p><b>${r.host}</b>(${r.hEff})와 <b>${r.part}</b>(${r.pEff}). ${r.txt}</p>`; },
       r:`기생 생물도 자연에서는 숙주의 수가 지나치게 늘지 않도록 조절하는 한 축을 맡아요.`,
       scene:S=>{
         const r=RELS[S.rel];
         const h=part("plant4Tree","hs",-185,10,{kind:"tree",w:94,d:94,h:145,m:S.rel===2?"sun":"green"});
         const pt=S.rel===0?part("plant4Critter","pt",20,20,{kind:"fungi",w:74,d:62,h:64}):S.rel===1?part("plant4Tree","pt",20,20,{kind:"moss",w:76,d:68,h:52}):part("plant4Tree","pt",20,20,{kind:"shrub",w:72,d:66,h:64,m:"bad"});
         const b1=part("bar","bh",195,-85,{w:52,d:48,h:r.hv*1.4,m:S.rel===2?"bad":"green",grow:1});
         const b2=part("bar","bp",225,85,{w:52,d:48,h:r.pv*1.4,m:"sun",grow:1});
         const W=[{...link(h,pt,{off:-12}),arrow:1,tone:S.rel===1?"mute":"road",flow:S.rel===1?null:go2(1.6,S.rel===2?"bad":"sun",2)}];
         if(S.rel===0) W.push({...link(pt,h,{off:12}),arrow:1,flow:go2(1.6,"green",2)});
         return {B:[h,pt,b1,b2],L:[under(h,r.host),above(pt,r.part),above(b1,`${r.host} ${r.hEff}`,{tone:r.hc}),under(b2,`${r.part} ${r.pEff}`,{tone:r.pc})],W,V:[[-240,-125,0],[285,135,175]]};
       }},
      {n:"계절 나누기",k:"직접 해보기",h:"봄꽃은 큰 나무보다 먼저 펴요",
       b:`<p>숲 바닥 봄꽃은 큰 나무에 잎이 나기 전에 서둘러 꽃피고 양분을 저장해요. 달을 옮겨 보세요.</p>`,
       c:S=>{ const cov=COVER[S.mo-3], lit=100-cov; return ctl(range("계절","mo",S.mo,3,10,1,S.mo+"월","3월","10월"))+`<p>나뭇잎이 <b>${cov}%</b>를 가려 바닥 빛은 <b>${lit}%</b>예요. ${S.mo<=4?"봄꽃이 활짝 피어 광합성할 황금 시간이에요.":S.mo<=8?"어두워 그늘에 강한 식물만 버텨요.":"단풍이 지며 바닥에 다시 빛이 들어와요."}</p>`; },
       r:`얼레지·현호색은 3~4월에 양분을 모으고 여름엔 땅속 알뿌리로 쉬어요.`,
       scene:S=>{
         const cov=COVER[S.mo-3], lit=100-cov, bare=S.mo===3, bud=S.mo===4, aut=S.mo>=9;
         const p=part("plant4Patch","fp",-40,10,{kind:"soil",w:220,d:160,h:32,env:aut?"dry":"green"});
         const tr=part("plant4Tree","tr",-85,-10,{kind:"tree",w:104,d:104,h:168,z:32,bare:bare?1:0,bud:bud?1:0,full:cov/100*.55+.55,m:aut?"sun":"green"});
         const fl=part("plant4Critter","fl",10,35,{kind:"flower",w:66,d:58,h:S.mo<=4?78:36,z:32,m:S.mo<=4?"sun":"off",st:S.mo<=4?"ok":"off"});
         const lb=part("bar","lb",205,0,{w:58,d:52,h:Math.max(8,lit*1.7),m:"sun",grow:1});
         return {B:[p,tr,fl,lb],L:[above(tr,`${S.mo}월 큰 나무`),under(fl,S.mo<=4?"봄꽃 활짝!":"땅속 휴식",{tone:S.mo<=4?"sun":"mute"}),above(lb,`바닥 빛 ${lit}%`,{tone:"sun"})],V:[[-180,-100,0],[255,110,210]]};
       }},
      {n:"숲의 층",k:"직접 해보기",h:"층마다 남은 햇빛을 써요",
       b:`<p>큰 나무·작은 나무·떨기나무·풀이 <b>층상 구조</b>를 이뤄요. 위층이 가리고 남은 빛을 아래층이 써요.</p>`,
       c:S=>{ const l1=100-S.can, l2=Math.round(l1*.55), l3=Math.round(l2*.5);
         return ctl(range("큰 나무 잎 울창함","can",S.can,30,90,10,S.can+"%","성김","울창함"))+`<p>햇빛이 100% → <b>${l1}%</b> → <b>${l2}%</b> → <b>${l3}%</b>로 줄어요. 아래층일수록 적은 빛으로 버텨요.</p>`; },
       r:`식물 층이 다양할수록 숨을 곳과 먹이가 늘어 새와 곤충도 풍부해져요.`,
       scene:S=>{
         const l1=100-S.can, l2=Math.round(l1*.55), l3=Math.round(l2*.5);
         const t1=part("plant4Tree","l0",-225,0,{kind:"tree",w:92,d:92,h:175,full:.65+S.can*.005});
         const t2=part("plant4Tree","l1",-75,0,{kind:"tree",w:72,d:72,h:118,m:"acc"});
         const t3=part("plant4Tree","l2",75,0,{kind:"shrub",w:72,d:72,h:76,m:"teal"});
         const t4=part("plant4Tree","l3",225,0,{kind:"grass",w:78,d:72,h:46});
         const B=[t1,t2,t3,t4], vals=[100,l1,l2,l3], nms=["큰 나무","작은 나무","떨기나무","풀·이끼"];
         const L=B.map((b,i)=>(i%2?under:above)(b,`${nms[i]} ${vals[i]}%`,{tone:i===0?"sun":""}));
         return {B,L,V:[[-280,-60,0],[280,80,210]]};
       }}
    ]
  };
})();

/* ───────── 4. SUCCESSION: 숲이 되살아나는 법 (7단계) ───────── */
const SUCCESSION=(()=>{
  const STAGES=[
    {n:"지의류·풀",k:"moss",m:"acc",why:"맨바위를 잘게 부숴 첫 흙을 만들고 풀이 뿌리내리게 해요."},
    {n:"떨기나무",k:"shrub",m:"teal",why:"풀보다 조금 깊은 흙에서 자라며 바람을 막아 줘요."},
    {n:"소나무(양수)",k:"pine",m:"teal",why:"햇빛이 강한 빈땅에서 빠르게 자라 숲에 그늘을 만들어요."},
    {n:"참나무(음수)",k:"tree",m:"green",why:"어린 묘목이 그늘을 잘 견뎌 소나무 숲을 이어받아요."}
  ];
  const CUTS=[
    {n:"매년",h:.4,div:25,lbl:"잔디·한해살이풀",txt:"나무 싹이 자라기 전에 매번 잘려 짧은 풀만 남아요."},
    {n:"5년마다",h:3,div:65,lbl:"억새·떨기나무",txt:"키 작은 떨기나무와 여러해살이풀이 섞여 자라요."},
    {n:"25년마다",h:12,div:90,lbl:"소나무·참나무 섞임",txt:"밝은 틈과 그늘이 공존해 다양한 식물이 함께 살아요."},
    {n:"안 벰",h:22,div:75,lbl:"울창한 참나무 숲",txt:"그늘이 짙어 음지 나무가 중심이 된 안정된 숲이 돼요."}
  ];
  const ENVS=[
    {n:"따뜻·습함",tf:1.4,rf:1.3,soil:1,yr:40,k:"tree",ev:"green",note:"비와 열이 넉넉하고 흙도 남아 회복이 가장 빨라요."},
    {n:"온대 산",tf:1.0,rf:1.0,soil:1,yr:80,k:"tree",ev:"green",note:"우리나라 산불 뒤 숲이 큰 나무로 자라는 대략의 기간이에요."},
    {n:"건조 초원",tf:1.0,rf:.55,soil:1,yr:110,k:"grass",ev:"dry",note:"비가 적어 큰 나무 숲 대신 초원 단계에서 안정돼요."},
    {n:"고산 지대",tf:.45,rf:.9,soil:1,yr:200,k:"pine",ev:"snow",note:"여름이 짧고 추워 나무가 아주 천천히 자라요."},
    {n:"화산 바위",tf:.8,rf:.9,soil:0,yr:320,k:"moss",ev:"rock",note:"바위가 흙이 되는 1차 천이부터 시작해 수백 년이 걸려요."}
  ];
  const stageOf=age=>age<20?0:age<50?1:age<85?2:age<125?3:4;
  const recPct=(k2,yr)=>Math.round(100/(1+Math.exp(-(yr-(k2?28:95))/(k2?14:22))));
  return {
    id:"succession",title:"숲이 되살아나는 법",sub:"아무것도 없는 맨땅과 불탄 자리가 어떻게 다시 울창한 숲이 되는지 따라가요.",
    legend:SIM,key:"천이 1차 천이 2차 천이 지의류 이끼 양수 음수 극상 산불 교란",
    init:()=>({step:0,age:30,ord:[],msg:"",gap:1,gy:10,kind2:1,ry:30,cut:2,env:4}),
    enter:S=>{ S.ord=[]; S.msg=""; },
    acts:{
      p0:S=>pickOrd(S,0),p1:S=>pickOrd(S,1),p2:S=>pickOrd(S,2),p3:S=>pickOrd(S,3),
      resetOrd:S=>{ S.ord=[]; S.msg=""; }
    },
    goals:[["맨바위의 개척자 지의류·이끼",0],["흙이 깊어지며 변하는 식물",1],["양지 나무에서 음지 나무로",2],["다 자란 숲과 숲틈",3],["산불 뒤 빠른 2차 천이",4],["잦은 교란이 미치는 영향",5],["환경별 회복 시간 어림하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["시작 땅","흙 없는 맨바위",0],["첫 생물","지의류·이끼",1]];
      if(s===1){ const sd=Math.min(45,Math.round(S.age*.3)); return [["흐른 시간",S.age+"년",0],["흙 두께",sd+" cm",1]]; }
      if(s===2) return [["맞춘 순서",`${S.ord.length} / 4`,1]];
      if(s===3){ const lit=S.gap?Math.round(8+67*Math.exp(-S.gy/12)):8; return [["바닥 햇빛",lit+"%",1],["상태",S.gap?`${S.gy}년째 회복 중`:"안정된 숲",0]]; }
      if(s===4) return [["방식",S.kind2?"2차 천이":"1차 천이",0],["숲 회복 정도",recPct(S.kind2,S.ry)+"%",1]];
      if(s===5){ const c=CUTS[S.cut]; return [["대표 키",c.h+" m",0],["종 다양성",c.div+"점",1]]; }
      const e=ENVS[S.env]; return [["선택한 곳",e.n,0],["어림 시간",`약 ${e.yr}년`,1]];
    },
    steps:[
      {n:"개척자",k:"개념",h:"맨바위에 이끼와 지의류가 먼저 와요",legend:EX,
       b:`<p>화산이 식은 바위처럼 흙이 전혀 없는 곳에서 숲이 생기는 과정을 <b>1차 천이</b>라고 해요. 가장 먼저 <b>지의류</b>와 이끼가 바위에 붙어 자라요.</p><p>이들이 바위를 조금씩 부수고 썩어 얇은 흙을 만들기 시작해요.</p>`,
       r:`지의류는 곰팡이와 조류가 한 몸처럼 사는 공생 생물이에요. 물과 양분이 아주 적은 바위에서도 버텨요.`,
       scene:()=>{
         const r1=part("plant4Patch","r1",-140,15,{kind:"soil",w:155,d:130,h:38,soil:0,env:"rock"});
         const r2=part("plant4Patch","r2",140,15,{kind:"soil",w:155,d:130,h:40,soil:.12,env:"rock"});
         const m1=part("plant4Tree","m1",120,-5,{kind:"moss",w:72,d:64,h:42,z:40});
         const m2=part("plant4Tree","m2",175,30,{kind:"moss",w:58,d:52,h:34,z:40});
         return {B:[r1,r2,m1,m2],W:[{...link(r1,r2),arrow:1,flow:go2(2,"green",2)}],L:[under(r1,"흙 없는 맨바위"),above(m1,"지의류·이끼 정착",{tone:"ok"}),under(r2,"얇은 흙 시작")],V:[[-230,-80,0],[240,110,120]]};
       }},
      {n:"흙과 키",k:"직접 해보기",h:"흙이 깊어질수록 키 큰 식물이 들어와요",
       b:`<p>이끼와 풀이 죽어 쌓이면 흙이 두꺼워지고 물도 잘 머금어요. 시간을 움직여 흙 두께와 식물의 키 변화를 보세요.</p>`,
       c:S=>{ const st=stageOf(S.age), sd=Math.min(45,Math.round(S.age*.3)), nm=["지의류·이끼","풀밭","떨기나무","소나무(양수)","참나무 숲"][st];
         return ctl(range("흐른 시간","age",S.age,0,150,10,S.age+"년","0년","150년"))+`<p>흙이 약 <b>${sd} cm</b> 쌓였고 <b>${nm}</b> 단계예요. 먼저 온 식물이 다음 식물이 살 땅을 준비해요.</p>`; },
       r:`생물이 자라면서 빛과 흙 조건을 바꾸고, 바뀐 조건이 또 다음 생물을 불러들이는 흐름이 천이예요.`,
       scene:S=>{
         const st=stageOf(S.age), soil=Math.min(.58,S.age/240);
         const p=part("plant4Patch","sp",-40,10,{kind:"soil",w:220,d:160,h:44,soil,env:st===0?"rock":"green"});
         const kinds=["moss","grass","shrub","pine","tree"], hs=[44,62,84,132,162];
         const t1=part("plant4Tree","t1",-80,-10,{kind:kinds[st],w:84,d:84,h:hs[st],z:44});
         const t2=part("plant4Tree","t2",10,30,{kind:kinds[Math.max(0,st-1)],w:68,d:68,h:hs[Math.max(0,st-1)]*.82,z:44});
         const sb=part("bar","sb",210,0,{w:58,d:52,h:Math.max(8,Math.min(45,S.age*.3)*3.6),m:"card",grow:1});
         return {B:[p,t1,t2,sb],L:[under(p,["맨바위·이끼","풀밭","떨기나무","양지 나무","혼합 숲"][st]),above(sb,`흙 ${Math.min(45,Math.round(S.age*.3))} cm`,{tone:"sun"})],V:[[-180,-100,0],[260,120,210]]};
       }},
      {n:"순서 맞추기",k:"직접 해보기",h:"양지 나무 뒤에 음지 나무가 와요",legend:EX,
       b:`<p>소나무 같은 <b>양수</b>는 밝은 곳에서 빨리 자라지만 제 그늘 아래선 어린싹이 잘 못 커요. 참나무 같은 <b>음수</b>는 그늘을 견디며 뒤를 이어요.</p>`,
       c:S=>{ const btns=STAGES.map((x,i)=>`<button type="button" data-act="p${i}" ${S.ord.includes(i)?"disabled":""}>${x.n}</button>`).join("");
         return ctl(`<div class="lb">맨땅에서 숲까지 순서대로 눌러 보세요</div><div class="picks">${btns}</div>${S.ord.length?GAP+act("resetOrd","처음부터 다시",1):""}`)+`<p>${S.msg||"가장 먼저 맨바위에 자리 잡는 식물부터 골라 보세요."}</p>`; },
       scene:S=>{
         const B=[], L=[];
         for(let i=0;i<4;i++){
           const x=-225+i*150, ok=S.ord.length>i;
           const pad=part("pad","sl"+i,x,20,{w:118,d:100,h:12,m:ok?"green":"pad"});
           B.push(pad);
           if(ok){
             const st=STAGES[i], h=[46,74,126,152][i];
             const tr=part("plant4Tree","st"+i,x,15,{kind:st.k,w:78,d:78,h,z:12,m:st.m});
             B.push(tr);
             L.push(i%2?under(pad,`${i+1}. ${st.n}`,{tone:i===3?"ok":"sun"}):above(tr,`${i+1}. ${st.n}`,{tone:"sun"}));
           }else L.push(under(pad,`${i+1}단계 ?`,{tone:"mute"}));
         }
         return {B,L,V:[[-290,-60,0],[290,90,190]]};
       }},
      {n:"안정과 숲틈",k:"직접 해보기",h:"다 자란 숲도 빈틈에서 커요",
       b:`<p>큰 변화가 잦아든 숲을 <b>극상</b>이라고 해요. 늙은 나무가 쓰러져 <b>숲틈</b>이 열리면 다시 풀과 어린 나무가 솟아요.</p>`,
       c:S=>{ const lit=S.gap?Math.round(8+67*Math.exp(-S.gy/12)):8;
         return ctl(picks("가운데 나무","gap",["서 있음","쓰러져 틈 생김"],S.gap)+(S.gap?range("쓰러진 뒤","gy",S.gy,0,30,5,S.gy+"년","직후","30년 뒤"):""))+`<p>바닥 빛 <b>${lit}%</b>. ${!S.gap?"위층이 빽빽해 바닥이 어두워요.":S.gy<10?"밝아진 틈에서 풀과 어린싹이 솟아요.":S.gy<25?"어린 나무가 빠르게 틈을 메워요.":"다시 키가 맞먹으며 빈틈이 닫혀요."}</p>`; },
       r:`안정된 숲은 멈춘 그림이 아니라, 틈이 생기고 메워지며 균형을 유지해요.`,
       scene:S=>{
         const p=part("plant4Patch","gp",0,0,{kind:"soil",w:310,d:190,h:32,env:"green"});
         const sides=[[-110,-45],[110,-45],[-110,55],[110,55]].map(([x,y],i)=>part("plant4Tree","ot"+i,x,y,{kind:"tree",w:80,d:80,h:150,z:32}));
         const mid=!S.gap?part("plant4Tree","md",0,5,{kind:"tree",w:84,d:84,h:156,z:32}):S.gy===0?part("plant4Tree","md",0,5,{kind:"stump",w:66,d:66,h:46,z:32,sprout:1}):S.gy<=10?part("plant4Tree","md",0,5,{kind:"shrub",w:72,d:72,h:60+S.gy*2,z:32,m:"sun"}):part("plant4Tree","md",0,5,{kind:"tree",w:76,d:76,h:75+S.gy*2.4,z:32,m:"acc"});
         return {B:[p,...sides,mid],L:[under(p,"안정된 숲 (극상)"),above(mid,!S.gap?"빽빽한 큰 나무":S.gy===0?"열린 숲틈!":`${S.gy}년째 자라는 중`,{tone:S.gap?"sun":"ok"})],V:[[-200,-120,0],[200,130,220]]};
       }},
      {n:"산불 뒤",k:"직접 해보기",h:"흙과 씨앗이 남으면 빨라요",
       b:`<p>산불 뒤엔 흙과 뿌리, 땅속 씨앗이 남아 있어요. 여기서 다시 자라는 일을 <b>2차 천이</b>라고 해요.</p>`,
       c:S=>{ const r1=recPct(0,S.ry), r2=recPct(1,S.ry);
         return ctl(picks("시작 조건","kind2",["화산 맨바위 (1차)","산불 난 숲 (2차)"],S.kind2)+range("지난 시간","ry",S.ry,0,100,10,S.ry+"년","0년","100년"))+`<p>${S.ry}년 뒤 회복률은 1차 <b>${r1}%</b>, 2차 <b>${r2}%</b>예요.</p>`; },
       r:`흙을 새로 만드는 수백 년을 건너뛰어 훨씬 빠르게 숲이 돌아와요.`,
       scene:S=>{
         const p=recPct(S.kind2,S.ry), ev=S.ry===0?(S.kind2?"burn":"rock"):p<30?(S.kind2?"dry":"rock"):"green";
         const pt=part("plant4Patch","fp",-95,10,{kind:"soil",w:180,d:145,h:38,soil:S.kind2?.48:Math.min(.3,S.ry/300),env:ev});
         const k=S.ry===0?(S.kind2?"stump":"moss"):p<35?"grass":p<70?"shrub":"tree";
         const t=part("plant4Tree","ft",-95,5,{kind:k,w:84,d:84,h:44+p*1.15,z:38,burn:S.kind2&&S.ry===0?1:0});
         const b1=part("bar","b1",135,-75,{w:58,d:50,h:Math.max(8,recPct(0,S.ry)*1.7),m:S.kind2?"steel":"sun",grow:1});
         const b2=part("bar","b2",235,75,{w:58,d:50,h:Math.max(8,recPct(1,S.ry)*1.7),m:S.kind2?"green":"steel",grow:1});
         return {B:[pt,t,b1,b2],L:[under(pt,S.kind2?"산불 뒤 땅":"화산 맨바위"),above(b1,`1차 ${recPct(0,S.ry)}%`,{tone:S.kind2?"mute":"sun"}),under(b2,`2차 ${recPct(1,S.ry)}%`,{tone:S.kind2?"ok":"mute"})],V:[[-210,-110,0],[290,130,205]]};
       }},
      {n:"자주 베면",k:"직접 해보기",h:"자주 베면 숲이 멈춰 서요",legend:EX,
       b:`<p>풀을 깎거나 나무를 베는 일을 <b>교란</b>이라고 해요. 베어 내는 간격을 바꿔 보세요.</p>`,
       c:S=>{ const c=CUTS[S.cut]; return ctl(picks("베어 내는 간격","cut",CUTS.map(x=>x.n),S.cut))+`<p><b>${c.lbl}</b>(키 약 ${c.h} m). ${c.txt}</p>`; },
       r:`적당한 빈틈이 있으면 양지·음지 식물이 함께 살아요. 도시 잔디밭 이야기는 도시 속 자연(city) 앱과 이어져요.`,
       scene:S=>{
         const c=CUTS[S.cut], p=part("plant4Patch","cp",-105,10,{kind:"soil",w:190,d:145,h:34,env:"green"});
         const ks=["grass","shrub","pine","tree"], hs=[42,76,125,165];
         const t1=part("plant4Tree","c1",-140,-5,{kind:ks[S.cut],w:82,d:82,h:hs[S.cut],z:34});
         const t2=part("plant4Tree","c2",-65,35,{kind:S.cut===2?"tree":ks[S.cut],w:70,d:70,h:hs[S.cut]*.82,z:34,m:S.cut===2?"green":undefined});
         const dv=part("bar","dv",175,0,{w:64,d:58,h:c.div*1.8,m:S.cut===2?"sun":"acc",grow:1});
         return {B:[p,t1,t2,dv],L:[under(p,c.lbl),above(dv,`종 다양성 ${c.div}점`,{tone:S.cut===2?"sun":""})],V:[[-220,-90,0],[230,110,205]]};
       }},
      {n:"회복 시간",k:"직접 해보기",h:"어디가 가장 오래 걸릴까요?",legend:"온도·강수량·흙 유무로 어림한 대표 기간이에요.",
       b:`<p>숲이 제 모습을 되찾는 시간은 <b>따뜻함, 비의 양, 흙이 남았는지</b>에 따라 크게 달라져요. 다섯 곳을 견줘 보세요.</p>`,
       c:S=>{ const e=ENVS[S.env]; return ctl(picks("환경 고르기","env",ENVS.map(x=>x.n),S.env))+`<p><b>${e.n}</b>은 약 <b>${e.yr}년</b> 걸려요. ${e.note}</p>`; },
       r:`실제로는 주변 숲에서 씨앗이 얼마나 가까이 날아오는지도 회복 속도를 크게 좌우해요.`,
       scene:S=>{
         const e=ENVS[S.env], B=chart(ENVS.map(x=>x.yr),{x:-85,sp:66,w:46,d:58,unit:175/320,id:"et",tone:i=>i===S.env?"sun":ENVS[i].yr>180?"bad":"acc"});
         const p=part("plant4Patch","ep",-245,35,{kind:"soil",w:115,d:96,h:34,soil:e.soil?.45:0,env:e.ev});
         const t=part("plant4Tree","et",-245,30,{kind:e.k,w:72,d:72,h:e.k==="moss"?46:e.k==="grass"?54:112,z:34,snow:S.env===3?1:0});
         return {B:[p,t,...B],L:[under(p,e.n),above(B[S.env],`${e.n} · 약 ${e.yr}년`,{tone:"sun"})],V:[[-310,80,0],[250,0,210]]};
       }}
    ]
  };
  function pickOrd(S,i){
    const next=S.ord.length;
    if(i===next){ S.ord.push(i); S.msg=S.ord.length===4?`<b>완성!</b> ${STAGES[i].why}`:`맞아요! ${STAGES[i].why}`; }
    else { S.msg=`‘${STAGES[i].n}’은 아직 일러요. ${next===0?"먼저 바위에 붙어 흙을 만드는 생물이 필요해요.":next===1?"풀이 자란 뒤 키 작은 떨기나무가 들어와요.":"먼저 양지 나무가 그늘을 만들어 줘야 해요."}`; }
  }
})();

/* ───────── 5. BIOME: 곳곳이 다른 숲과 들 (7단계) ───────── */
const BIOME=(()=>{
  function classify(t,r){
    if(t<-2) return {n:"툰드라",ev:"snow",k:"moss",m:"steel",note:"땅이 오래 얼어 있어 이끼와 작은 풀만 자라요."};
    if(t<5) return r<300?{n:"툰드라",ev:"snow",k:"moss",m:"steel",note:"춥고 비도 적어 나무가 자라지 못해요."}:{n:"타이가 (침엽수림)",ev:"snow",k:"pine",m:"teal",note:"긴 겨울을 버티는 침엽수가 넓게 펼쳐져요."};
    if(r<250+Math.max(0,t)*12) return {n:"사막",ev:"sand",k:"cactus",m:"green",note:"비가 아주 적어 물을 아끼는 식물이 듬성듬성 살아요."};
    if(t>=20) return r>=2000?{n:"열대 우림",ev:"green",k:"tree",m:"green",note:"덥고 비가 넉넉해 1년 내내 울창한 숲을 이뤄요."}:{n:"사바나",ev:"dry",k:"shrub",m:"sun",note:"건기와 우기가 뚜렷해 풀밭 사이로 나무가 흩어져요."};
    return r>=750?{n:"온대 숲",ev:"green",k:"tree",m:"acc",note:"사계절이 뚜렷해 가을에 잎을 떨구는 나무가 많아요."}:{n:"온대 초원",ev:"dry",k:"grass",m:"sun",note:"큰 나무가 자라기엔 비가 모자라 넓은 풀밭이 펼쳐져요."};
  }
  const BIOS=[
    {n:"열대 우림",npp:2200,ev:"green",k:"tree",m:"green",txt:"따뜻하고 비가 많아 지구 육지에서 가장 많은 양분을 만들어요."},
    {n:"온대 숲",npp:1200,ev:"green",k:"tree",m:"acc",txt:"봄부터 가을까지 활발히 자라고 겨울엔 잎을 떨궈 쉬어요."},
    {n:"타이가",npp:800,ev:"snow",k:"pine",m:"teal",txt:"가늘고 단단한 바늘잎으로 추위와 눈 무게를 견뎌요."},
    {n:"초원",npp:600,ev:"dry",k:"grass",m:"sun",txt:"비가 적은 대신 뿌리가 깊어 기름진 검은 흙이 쌓여요."},
    {n:"툰드라",npp:140,ev:"snow",k:"moss",m:"steel",txt:"땅속 영구동토 때문에 짧은 여름에만 이끼와 풀이 자라요."},
    {n:"사막",npp:90,ev:"sand",k:"cactus",m:"green",txt:"낮밤 기온 차가 크고 물이 귀해 가시와 두꺼운 줄기로 버텨요."}
  ];
  const KRS=[
    {n:"제주·남해안",t:"약 15℃",ty:"난대 상록 활엽수림",tr:"동백·후박나무",k:"tree",m:"green",txt:"겨울이 따뜻해 사계절 초록 잎을 달고 있는 나무가 많아요."},
    {n:"중부 산지",t:"약 11℃",ty:"온대 낙엽 활엽수림",tr:"참나무·소나무",k:"tree",m:"acc",txt:"우리나라 숲의 대부분으로 가을 단풍과 겨울 낙엽이 뚜렷해요."},
    {n:"강원 높은 산",t:"약 5℃",ty:"아고산 침엽수림",tr:"구상나무·분비나무",k:"pine",m:"teal",txt:"추운 높은 산등성이에서 바늘잎 나무가 살아가요."}
  ];
  return {
    id:"biome",title:"곳곳이 다른 숲과 들",sub:"기온과 비가 지구의 숲·초원·사막을 어떻게 나누고, 기후 변화가 경계를 어떻게 옮기는지 봐요.",
    legend:SIM,key:"생물군계 바이옴 열대우림 사막 초원 온대숲 타이가 툰드라 수목한계선 고도 갯벌",
    init:()=>({step:0,temp:14,rain:1200,bio:0,sumT:16,mRain:800,alt:1000,kr:1,warm:2}),
    enter:()=>{},acts:{},
    goals:[["기온과 강수량이 정하는 생물군계",0],["여섯 생물군계의 생산량 비교",1],["키 큰 나무가 자라는 조건",2],["산 높이에 따라 바뀌는 숲",3],["우리나라의 세 가지 숲",4],["기온 상승으로 올라가는 경계",5],["바다와 갯벌 생태계",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const b=classify(S.temp,S.rain); return [["생물군계",b.n,1],["기후",`${S.temp}℃ · ${num(S.rain)}mm`,0]]; }
      if(s===1){ const b=BIOS[S.bio]; return [["생물군계",b.n,0],["연간 생산량",`${num(b.npp)} g/㎡`,1]]; }
      if(s===2){ const need=250+S.sumT*18, ok=S.sumT>=10&&S.mRain>=need; return [["필요 강수량",num(need)+"mm",0],["자라는 모습",ok?"키 큰 숲":S.sumT<10?"툰드라·이끼":"초원·사막",1]]; }
      if(s===3){ const ta=20-.6*S.alt/100; return [["해발 고도",num(S.alt)+" m",0],["어림 기온",ta.toFixed(1)+"℃",1]]; }
      if(s===4){ const k=KRS[S.kr]; return [["지역",k.n,0],["대표 숲",k.ty,1]]; }
      if(s===5){ const up=Math.round(S.warm/.6*100), rem=Math.max(0,Math.round((600-up)/600*100)); return [["경계 상승",`약 ${num(up)} m`,1],["남은 고산대",rem+"%",1]]; }
      return [["지구 광합성","바다도 큰 몫",0],["갯벌","탄소를 오래 저장",1]];
    },
    steps:[
      {n:"기후 찾기",k:"직접 해보기",h:"온도와 비가 생물군계를 정해요",
       b:`<p>비슷한 기후가 펼쳐진 곳에는 닮은 식물 공동체인 <b>생물군계</b>(바이옴)가 자리 잡아요. 기온과 비를 직접 넣어 보세요.</p>`,
       c:S=>{ const b=classify(S.temp,S.rain); return ctl(range("연평균 기온","temp",S.temp,-10,28,2,S.temp+"℃","-10℃","28℃")+range("연 강수량","rain",S.rain,100,3200,100,num(S.rain)+"mm","100mm","3,200mm"))+`<p>이 기후는 <b>${b.n}</b>이에요. ${b.note}</p>`; },
       scene:S=>{
         const b=classify(S.temp,S.rain);
         const p=part("plant4Patch","bp",-210,15,{kind:"soil",w:155,d:135,h:38,env:b.ev});
         const t=part("plant4Tree","bt",-210,10,{kind:b.k,w:84,d:84,h:b.k==="moss"?46:b.k==="grass"?56:136,z:38,m:b.m,snow:b.ev==="snow"?1:0});
         // 오른쪽: 기온(x) × 강수량(y) 기후 판
         const map=part("pad","mp",155,10,{w:220,d:190,h:12,m:"steel"});
         const tx=155-90+((S.temp+10)/38)*180, ry=10+75-((S.rain-100)/3100)*150;
         const pin=part("bar","pn",tx,ry,{w:22,d:22,h:52,z:12,m:"bad"});
         return {B:[p,t,map,pin],L:[above(t,b.n,{tone:"sun"}),above(pin,`${S.temp}℃ · ${num(S.rain)}mm`,{tone:"bad"}),under(map,"기온(가로) × 비(세로)")],V:[[-295,-90,0],[285,125,195]]};
       }},
      {n:"여섯 삶터",k:"직접 해보기",h:"생물군계마다 만드는 양분이 달라요",legend:"1㎡당 1년에 식물이 만드는 마른 유기물 무게(어림 대표값)예요.",
       b:`<p>같은 넓이여도 햇빛·온도·물이 넉넉할수록 식물이 1년에 새로 만드는 양(순일차생산량)이 훨씬 커요.</p>`,
       c:S=>{ const b=BIOS[S.bio]; return ctl(picks("생물군계","bio",BIOS.map(x=>x.n),S.bio))+`<p><b>${b.n}</b>은 1㎡당 약 <b>${num(b.npp)} g/년</b>이에요. ${b.txt}</p>`; },
       r:`열대 우림은 지구 땅의 일부지만 육지 광합성에서 매우 큰 비중을 차지해요.`,
       scene:S=>{
         const b=BIOS[S.bio], B=chart(BIOS.map(x=>x.npp),{x:-70,sp:58,w:42,d:54,unit:175/2200,id:"bn",tone:i=>i===S.bio?"sun":"green"});
         const p=part("plant4Patch","pv",-235,35,{kind:"soil",w:115,d:96,h:34,env:b.ev});
         const t=part("plant4Tree","pt",-235,30,{kind:b.k,w:72,d:72,h:b.k==="moss"?44:b.k==="grass"?52:118,z:34,m:b.m,snow:b.ev==="snow"?1:0});
         return {B:[p,t,...B],L:[under(p,b.n),above(B[S.bio],`${b.n} ${num(b.npp)}g`,{tone:"sun"})],V:[[-305,85,0],[265,0,210]]};
       }},
      {n:"나무의 조건",k:"직접 해보기",h:"키 큰 나무는 어디서 자랄까요?",
       b:`<p>키 큰 나무는 여름이 어느 정도 따뜻해야 하고(약 10℃ 이상), 더울수록 증발이 늘어 비도 더 많이 내려야 해요.</p>`,
       c:S=>{ const need=250+S.sumT*18, ok=S.sumT>=10&&S.mRain>=need;
         return ctl(range("여름 평균 기온","sumT",S.sumT,4,24,2,S.sumT+"℃","4℃","24℃")+range("연 강수량","mRain",S.mRain,150,1500,150,num(S.mRain)+"mm","150mm","1,500mm"))+`<p>${ok?`따뜻함과 물(${num(S.mRain)}mm ≥ ${num(need)}mm)이 모두 맞아 <b>키 큰 숲</b>이 자라요.`:S.sumT<10?"여름이 너무 추워 <b>수목 한계선</b> 밖이에요. 나무 대신 이끼와 작은 풀이 자라요.":`더운 만큼 증발이 커 물이 약 ${num(need)}mm 필요해요. 나무 대신 <b>초원이나 사막</b>이 돼요.`}</p>`; },
       scene:S=>{
         const need=250+S.sumT*18, ok=S.sumT>=10&&S.mRain>=need;
         const k=S.sumT<10?"moss":!ok?(S.mRain<350?"cactus":"grass"):S.sumT<14?"pine":"tree";
         const ev=S.sumT<10?"snow":!ok?(S.mRain<350?"sand":"dry"):"green";
         const p=part("plant4Patch","tp",-95,10,{kind:"soil",w:190,d:150,h:36,env:ev});
         const h=ok?Math.min(165,95+(S.mRain-need)/10+(S.sumT-10)*3):k==="moss"?42:58;
         const t1=part("plant4Tree","tt",-115,0,{kind:k,w:84,d:84,h,z:36,snow:ev==="snow"?1:0});
         const t2=part("plant4Tree","t2",-50,35,{kind:k,w:66,d:66,h:h*.78,z:36,snow:ev==="snow"?1:0});
         const b1=part("bar","wr",140,-55,{w:54,d:48,h:Math.max(10,S.sumT*6.5),m:S.sumT>=10?"sun":"steel",grow:1});
         const b2=part("bar","mr",245,45,{w:54,d:48,h:Math.max(10,S.mRain*.11),m:S.mRain>=need?"teal":"bad",grow:1});
         return {B:[p,t1,t2,b1,b2],L:[under(p,ok?"키 큰 숲 가능":"나무가 살기 어려움",{tone:ok?"ok":"bad"}),above(b1,`여름 ${S.sumT}℃`),under(b2,`비 ${num(S.mRain)}mm`,{tone:S.mRain>=need?"ok":"bad"})],V:[[-210,-100,0],[290,130,205]]};
       }},
      {n:"산의 높이",k:"직접 해보기",h:"산을 오를수록 숲의 모습이 바뀌어요",
       b:`<p>산은 100 m 오를 때마다 기온이 대략 <b>0.6℃</b>씩 내려가요. 한 산을 오르는 일은 북쪽으로 수백 km 가는 것과 비슷해요.</p>`,
       c:S=>{ const ta=20-.6*S.alt/100, z=S.alt<700?"난대 상록수":S.alt<1700?"온대 낙엽수":S.alt<2500?"냉대 침엽수":"고산 관목·풀밭";
         return ctl(range("해발 고도","alt",S.alt,0,3000,200,num(S.alt)+" m","0 m","3,000 m"))+`<p>바닷가가 20℃라면 해발 ${num(S.alt)} m는 약 <b>${ta.toFixed(1)}℃</b>예요. 여기서는 <b>${z}</b>가 주로 자라요.</p>`; },
       r:`한라산과 백두산처럼 높은 산에서는 아래쪽 활엽수림부터 꼭대기 고산 풀밭까지 층층이 보여요.`,
       scene:S=>{
         const ta=20-.6*S.alt/100, lv=S.alt/3000;
         const mt=part("plant4Patch","mt",-60,0,{kind:"mountain",w:240,d:220,h:195,lvl:lv});
         const k=S.alt<700?"tree":S.alt<1700?"tree":S.alt<2500?"pine":"moss", m=S.alt<700?"green":S.alt<1700?"acc":S.alt<2500?"teal":"steel";
         const tr=part("plant4Tree","at",210,10,{kind:k,w:88,d:88,h:k==="moss"?54:140,m,snow:S.alt>=2400?1:0});
         return {B:[mt,tr],L:[under(mt,`해발 ${num(S.alt)} m · 약 ${ta.toFixed(1)}℃`,{tone:"sun"}),above(tr,S.alt<700?"상록 활엽수":S.alt<1700?"낙엽 활엽수":S.alt<2500?"침엽수":"고산 풀·이끼")],V:[[-200,-120,0],[275,120,220]]};
       }},
      {n:"우리나라 숲",k:"직접 해보기",h:"우리나라는 사계절이 뚜렷한 온대 숲이에요",legend:EX,
       b:`<p>우리나라는 대부분 온대 낙엽 활엽수림이지만, 남쪽 바닷가와 높은 산꼭대기에는 다른 숲도 함께 펼쳐져 있어요.</p>`,
       c:S=>{ const k=KRS[S.kr]; return ctl(picks("지역 고르기","kr",KRS.map(x=>x.n),S.kr))+`<p><b>${k.ty}</b>(연평균 ${k.t}, 대표 나무: ${k.tr}). ${k.txt}</p>`; },
       r:`같은 나라 안에서도 위도와 산 높이 덕분에 다양한 식물과 숲 풍경을 만날 수 있어요.`,
       scene:S=>{
         const B=[], L=[];
         KRS.forEach((k,i)=>{
           const x=-210+i*210, on=i===S.kr;
           const p=part("plant4Patch","kp"+i,x,20,{kind:"soil",w:130,d:110,h:on?42:28,env:i===2?"snow":"green"});
           const t=part("plant4Tree","kt"+i,x,15,{kind:k.k,w:80,d:80,h:on?138:104,z:on?42:28,m:k.m,snow:i===2?1:0});
           B.push(p,t);
           L.push((i%2?above:under)(i%2?t:p,k.n,{tone:on?"sun":"mute"}));
         });
         return {B,L,V:[[-295,-70,0],[295,110,200]]};
       }},
      {n:"움직이는 경계",k:"직접 해보기",h:"더워지면 숲의 경계가 올라가요",
       b:`<p>기온이 오르면 서늘한 곳을 찾는 나무는 더 높은 곳으로 밀려나 산꼭대기 자리가 좁아져요.</p>`,
       c:S=>{ const up=Math.round(S.warm/.6*100), rem=Math.max(0,600-up), pctRem=Math.round(rem/600*100);
         return ctl(range("평균 기온 상승","warm",S.warm,0,4,.5,`+${S.warm.toFixed(1)}℃`,"0℃","+4℃"))+`<p>경계가 약 <b>${num(up)} m</b> 올라가 고산 침엽수 자리가 <b>${pctRem}%</b>(${num(rem)} m)만 남아요.</p>`; },
       r:`나무는 이동이 느려 빠른 온난화를 따라가기 어려워요. 기후 변화는 날씨와 기후(earth) 앱에서 이어져요.`,
       scene:S=>{
         const up=Math.round(S.warm/.6*100), rem=Math.max(0,600-up), pctRem=Math.round(rem/600*100);
         const mt=part("plant4Patch","wm",-90,0,{kind:"mountain",w:230,d:210,h:190,shift:S.warm/4});
         const pt=part("plant4Tree","wp",-90,0,{kind:"pine",w:52,d:52,h:Math.max(30,72*(pctRem/100)+14),z:190-(S.warm/4)*32,m:pctRem<30?"bad":"teal",snow:S.warm<2?1:0});
         const br=part("bar","wb",205,10,{w:66,d:58,h:Math.max(8,pctRem*1.75),m:pctRem<35?"bad":"teal",grow:1});
         return {B:[mt,pt,br],L:[under(mt,`경계 +${num(up)} m 상승`),above(br,`남은 고산대 ${pctRem}%`,{tone:pctRem<35?"bad":"ok"})],V:[[-220,-120,0],[265,120,255]]};
       }},
      {n:"바다와 갯벌",k:"개념",h:"물속과 갯벌에도 큰 생태계가 있어요",legend:EX,
       b:`<p>육지 밖에도 거대한 생태계가 펼쳐져요. 바다 윗층의 <b>식물성 플랑크톤</b>은 지구 산소와 광합성의 큰 몫을 맡아요.</p><p>밀물과 썰물이 오가는 <b>갯벌</b>에서는 갈대·칠면초·미세조류와 게·철새가 어우러지고, 펄 속에 탄소가 오래 쌓여요.</p>`,
       r:`우리나라 서해안과 남해안은 세계적으로도 손꼽히는 넓은 갯벌을 품고 있어요.`,
       scene:()=>{
         const p1=part("plant4Patch","c0",-210,10,{kind:"pool",w:140,d:125,h:40,env:"mud"});
         const p2=part("plant4Patch","c1",0,10,{kind:"pool",w:140,d:125,h:46,env:"water"});
         const p3=part("plant4Patch","c2",210,10,{kind:"pool",w:140,d:125,h:62,env:"water"});
         const g=part("plant4Tree","cg",-235,-5,{kind:"grass",w:66,d:56,h:46,z:40});
         const bd=part("plant4Critter","cb",-175,25,{kind:"bird",w:52,d:44,h:46,z:40,m:"white"});
         const f1=part("plant4Critter","cf1",0,10,{kind:"fish",w:58,d:48,h:46,z:46,m:"sun"});
         const f2=part("plant4Critter","cf2",210,10,{kind:"fish",w:66,d:52,h:52,z:62,m:"teal"});
         return {B:[p1,p2,p3,g,bd,f1,f2],L:[under(p1,"갯벌 (갈대·철새)"),above(f1,"얕은 바다 (해조류·물고기)"),under(p3,"넓은 바다 (플랑크톤)",{tone:"sun"})],V:[[-295,-70,0],[295,110,145]]};
       }}
    ]
  };
})();

/* ───────── 6. 기존 레슨 KEEP["cycle"] 이어 붙이기 (6단계 → 8단계) ───────── */
{
  const FAGES=[
    {n:"어린 숲",rate:4,stock:40,k:"shrub",h:76,txt:"연간 흡수량과 쌓인 탄소 모두 아직 적어요."},
    {n:"자라는 숲",rate:10,stock:180,k:"tree",h:126,txt:"줄기가 굵어져 매년 가장 빠르게 흡수해요."},
    {n:"다 자란 숲",rate:3,stock:380,k:"tree",h:168,txt:"흡수는 느려지지만 막대한 탄소를 품고 있어요."}
  ];
  more(KEEP["cycle"],{
    init:{emit:10,sink:5,area:10,fage:1},
    goals:[["지구 탄소 저장고와 수지",0],["숲이 흡수하는 이산화탄소",1]],
    steps:[
      {n:"탄소 예산",k:"직접 해보기",h:"남는 탄소가 대기에 쌓여요",legend:"단위 GtC = 탄소 10억 톤. 현재 지구 규모의 대표 어림값이에요.",
       b:`<p>배출된 탄소 중 숲과 바다가 흡수하지 못한 몫은 해마다 대기에 그대로 쌓여요.</p>`,
       c:S=>{ const net=S.emit-S.sink, ten=net*10;
         return ctl(range("연간 배출량","emit",S.emit,2,12,1,S.emit+" GtC","2","12")+range("숲·바다 순흡수","sink",S.sink,2,7,1,S.sink+" GtC","2","7"))+`<p>매년 <b>${net>0?"+"+net:net} GtC</b>씩 변해 10년이면 <b>${ten>0?"+"+ten:ten} GtC</b>예요. ${net>0?"대기 탄소가 계속 늘어요.":net===0?"대기 탄소가 유지돼요.":"대기 탄소가 줄어요."}</p>`; },
       r:`대기 약 880, 숲·흙 약 2,000, 깊은 바다엔 수만 GtC의 탄소가 있어요.`,
       hud:S=>{ const net=S.emit-S.sink; return [["연간 대기 변화",(net>0?"+":"")+net+" GtC",1],["10년 누적",(net*10>0?"+":"")+net*10+" GtC",net>0?1:0]]; },
       scene:S=>{
         const net=S.emit-S.sink, atm=880+net*10;
         const fu=part("bar","fu",-260,30,{w:64,d:58,h:28+S.emit*8,m:"bad",grow:1});
         const at=part("bar","at",-40,0,{w:84,d:74,h:Math.max(40,(atm-700)*.52),m:net>0?"sun":"acc",grow:1});
         const fo=part("plant4Tree","fo",190,-95,{kind:"tree",w:82,d:82,h:122});
         const oc=part("plant4Patch","oc",190,105,{kind:"pool",w:116,d:96,h:44,env:"water"});
         const B=[fu,at,fo,oc];
         const L=[under(fu,`배출 ${S.emit} GtC`,{tone:"bad"}),above(at,`10년 뒤 대기 ${num(atm)} GtC`,{tone:net>0?"bad":"ok"}),above(fo,"숲·토양 흡수"),under(oc,`바다 흡수 (합 ${S.sink})`)];
         const W=[
           {...link(fu,at),arrow:1,flow:go2(Math.max(.7,2.4-S.emit*.14),"bad",Math.min(4,Math.ceil(S.emit/3)))},
           {...link(at,fo,{at:70}),arrow:1,flow:go2(1.8,"green",Math.max(1,Math.round(S.sink/3)))},
           {...link(at,oc,{at:70}),arrow:1,flow:go2(1.8,"acc",Math.max(1,Math.round(S.sink/3)))}
         ];
         return {B,L,W,V:[[-305,-140,0],[265,165,205]]};
       }},
      {n:"숲의 흡수",k:"직접 해보기",h:"숲 1 ha는 얼마나 흡수할까요?",legend:"온대 숲 대표 어림값(CO₂ 톤)으로 계산했어요. 나무 종류와 기후마다 달라요.",
       b:`<p>연간 흡수량과 이미 쌓인 저장량은 숲의 나이에 따라 달라요.</p>`,
       c:S=>{ const f=FAGES[S.fage], up=S.area*f.rate, st=S.area*f.stock, cars=Math.round(up/2);
         return ctl(range("숲 넓이","area",S.area,1,50,1,S.area+" ha","1 ha","50 ha")+picks("숲의 나이","fage",FAGES.map(x=>x.n),S.fage))+`<p>연간 <b>${num(up)}톤</b>(차 약 ${num(cars)}대분), 저장 <b>${num(st)}톤</b>. ${f.txt}</p>`; },
       r:`오래된 숲을 베면 이미 쌓인 탄소가 공기로 빠져나가요.`,
       hud:S=>{ const f=FAGES[S.fage]; return [["연간 CO₂ 흡수",num(S.area*f.rate)+"톤",1],["이미 저장한 양",num(S.area*f.stock)+"톤",0]]; },
       scene:S=>{
         const f=FAGES[S.fage], up=S.area*f.rate, st=S.area*f.stock;
         const p=part("plant4Patch","fp",-145,15,{kind:"soil",w:165,d:140,h:36,env:"green"});
         const t1=part("plant4Tree","ft1",-175,-5,{kind:f.k,w:84,d:84,h:f.h,z:36});
         const t2=part("plant4Tree","ft2",-110,35,{kind:f.k,w:72,d:72,h:f.h*.85,z:36,m:"acc"});
         const b1=part("bar","bu",95,-65,{w:62,d:54,h:Math.max(10,up/500*175),m:"sun",grow:1});
         const b2=part("bar","bs",235,65,{w:62,d:54,h:Math.max(10,st/19000*175),m:"green",grow:1});
         return {B:[p,t1,t2,b1,b2],L:[under(p,`${f.n} ${S.area} ha`),above(b1,`연간 흡수 ${num(up)}톤`,{tone:"sun"}),under(b2,`저장량 ${num(st)}톤`,{tone:"ok"})],V:[[-250,-115,0],[290,135,215]]};
       }}
    ]
  });
}
