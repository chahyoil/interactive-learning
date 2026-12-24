"use strict";
/* ═════════ 4장 휘어진 시공간: 기존 gravity·hole 늘리기 + TIDE, GRAVCLK, LENS, GRAVWAVE ═════════ */
const [TIDE,GRAVCLK,LENS,GRAVWAVE]=(()=>{
/* ───────── 새 부품 세 개: rel4Ball(공·별·블랙홀), rel4Tide(바다 낀 지구), rel4Galaxy(은하) ───────── */
const K4={hole:["#4a4f60","#171922","#07080c"],moon:["#f1f3f6","#cdd3dc","#9ba5b4"],earth:["#a9dbff","#58a0e0","#2f6fb0"],star:["#fff8d2","#ffd95f","#f2ab2c"],rock:["#e0d2b4","#b9a074","#8f7a52"],ghost:["#f4f6f9","#dfe5ec","#c3ccd8"]};
const mt4=(o,d)=>K4[o.m]||mat(o,d);
const q4=v=>v.toFixed(1);
ART.rel4Ball=(w,d,h,o)=>{ const m=mt4(o,"acc"), r=h/2, [a,b]=P(w/2,d/2,h/2); let s="";
  if(o.glow) s+=`<circle class="n" cx="${q4(a)}" cy="${q4(b)}" r="${q4(r*1.9)}" style="fill:#ffd95f;opacity:.22"/><circle class="n" cx="${q4(a)}" cy="${q4(b)}" r="${q4(r*1.4)}" style="fill:#ffd95f;opacity:.3"/>`;
  if(o.disc) s+=`<ellipse class="n" cx="${q4(a)}" cy="${q4(b)}" rx="${q4(r*1.9)}" ry="${q4(r*.62)}" style="fill:none;stroke:#f0a040;stroke-width:${q4(r*.24)};opacity:.95"/>`;
  s+=`<circle cx="${q4(a)}" cy="${q4(b)}" r="${q4(r)}" style="fill:${m[2]}"/><circle class="n" cx="${q4(a-r*.12)}" cy="${q4(b-r*.12)}" r="${q4(r*.84)}" style="fill:${m[1]}"/><circle class="n" cx="${q4(a-r*.3)}" cy="${q4(b-r*.32)}" r="${q4(r*.42)}" style="fill:${m[0]}"/>`;
  if(o.disc){ const rx=r*1.9, ry=r*.62; s+=`<path class="n" d="M${q4(a-rx)} ${q4(b)}A${q4(rx)} ${q4(ry)} 0 0 0 ${q4(a+rx)} ${q4(b)}" style="fill:none;stroke:#f0a040;stroke-width:${q4(r*.24)}"/>`; }
  return s; };
SIZE.rel4Ball=[36,36,36];
// 위에서 본 지구와 바다: k 부푼 정도, a 달이 있는 방향(라디안), sp 지구가 돈 각도, pin 해변 표지판의 방향
ART.rel4Tide=(w,d,h,o)=>{ const R=w*.37, k=o.k??.2, a=o.a??0, sp=o.sp??0, cx=w/2, cy=d/2, n=56;
  const edge=z=>Array.from({length:n},(_,i)=>{ const t=i/n*2*Math.PI, r=R*(1+k*Math.cos(2*(t-a))); return [cx+r*Math.cos(t),cy+r*Math.sin(t),z]; });
  const disk=(r,z)=>Array.from({length:n},(_,i)=>{ const t=i/n*2*Math.PI; return [cx+r*Math.cos(t),cy+r*Math.sin(t),z]; });
  let s=pg(edge(0),"#2f6fb0")+pg(edge(5),"#6fb2ea")+pg(disk(R*.62,5),"#a58d62")+pg(disk(R*.62,8),"#8fc486");
  for(let i=0;i<3;i++){ const tb=sp+i*2.1, pc=[cx+R*.34*Math.cos(tb),cy+R*.34*Math.sin(tb)]; s+=pg(Array.from({length:12},(_,j)=>{ const f=j/12*2*Math.PI, rr=R*.2*(1+.3*Math.sin(3*f+i)); return [pc[0]+rr*Math.cos(f),pc[1]+rr*Math.sin(f),8.4]; }),"#5ba06a"); }
  if(o.pin!==undefined){ const r=R*(1+k*Math.cos(2*(o.pin-a)))+2, x=cx+r*Math.cos(o.pin), y=cy+r*Math.sin(o.pin); s+=cube(x-3,y-3,5,6,6,26,MAT.bad)+cube(x-3,y-3,31,14,6,8,MAT.sun); }
  return s; };
SIZE.rel4Tide=[190,190,10];
// 은하: 노란 빛무리와 소용돌이 팔
ART.rel4Galaxy=(w,d,h,o)=>{ const [a,b]=P(w/2,d/2,h/2), rx=w*.5, ry=rx*.5, op=o.op??1; let s="";
  [[1,.16],[.78,.22],[.55,.3],[.34,.4]].forEach(([k,p])=>{ s+=`<ellipse class="n" cx="${q4(a)}" cy="${q4(b)}" rx="${q4(rx*k)}" ry="${q4(ry*k)}" style="fill:#ffe39a;opacity:${p*op}"/>`; });
  s+=`<path class="n" d="M${q4(a-rx*.9)} ${q4(b+ry*.2)}Q${q4(a-rx*.2)} ${q4(b-ry*1.1)} ${q4(a+rx*.5)} ${q4(b-ry*.5)}M${q4(a+rx*.9)} ${q4(b-ry*.2)}Q${q4(a+rx*.2)} ${q4(b+ry*1.1)} ${q4(a-rx*.5)} ${q4(b+ry*.5)}" style="fill:none;stroke:#fff6d8;stroke-width:${q4(rx*.07)};opacity:${.7*op}"/>`;
  return s+`<ellipse class="n" cx="${q4(a)}" cy="${q4(b)}" rx="${q4(rx*.16)}" ry="${q4(ry*.16)}" style="fill:#fffdf0;opacity:${op}"/>`; };
SIZE.rel4Galaxy=[150,150,20];

/* ───────── 계산과 글 도우미 ───────── */
const c0=299792458, G=6.67e-11, MS=2e30, GME=3.986e14, RE=6.371e6, YEAR=3.156e7, DAY=86400, LY=9.461e15, PC=3.086e16, GPC=3.086e25, ARC=206265;
const gEarth=GME/RE**2, SUP={"-":"⁻","0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"};
const fx=(v,n=1)=>Number(v.toFixed(n)).toLocaleString("ko-KR",{maximumFractionDigits:n});
const sci=(v,dg=1)=>{ if(!v) return "0"; let e=Math.floor(Math.log10(Math.abs(v))), m=v/10**e, s=m.toFixed(dg); if(+s>=10){ e++; s=(m/10).toFixed(dg); } return (dg?s:s.replace(/\.0*$/,""))+"×10"+[...String(e)].map(ch=>SUP[ch]).join(""); };
// 초 → 알맞은 단위의 글
const dur=s=>{ const a=Math.abs(s); return a<1e-6?fx(s*1e9,1)+" ns":a<1e-3?fx(s*1e6,1)+" μs":a<1?fx(s*1e3,1)+" ms":a<60?fx(s,1)+"초":a<3600?fx(s/60,1)+"분":a<DAY?fx(s/3600,1)+"시간":a<YEAR*2?fx(s/DAY,1)+"일":a<YEAR*1e4?fx(s/YEAR,1)+"년":sci(s/YEAR,1)+"년"; };
const rs=m=>2*G*m/c0**2;
const tg=(id,x,y,z,text,dy=-30,tone)=>({id,x,y,z,dy,text,tone});
// 그림 평면(화면과 나란한 면)의 점: 가로 u, 세로 v
const bp=(u,v,z0=0)=>[u/C,0,v+u/(2*C)+z0];
const lab=(id,u,v,text,dy=-30,tone)=>{ const [x,y,z]=bp(u,v); return tg(id,x,y,z,text,dy,tone); };
const wr=(pts,tone="sun",arrow=0,o={})=>({p:pts.map(([u,v])=>bp(u,v)),tone,arrow,...o});
// 화면 평면 위에 공 하나(중심이 u,v)
const ball=(id,u,v,s,m,o={})=>part("rel4Ball",id,u/C,0,{w:s,d:s,h:s,z:v+u/(2*C)-s/2,m,...o});
const gal=(id,u,v,s,o={})=>part("rel4Galaxy",id,u/C,0,{w:s,d:s,h:s*.13,z:v+u/(2*C)-s*.065,...o});
const flat=(art,id,u,v,o={})=>part(art,id,u/C,0,{z:v+u/(2*C),...o});   // 발 밑이 (u,v)인 부품
const ring3=(cx,cy,z,r,n=72)=>Array.from({length:n+1},(_,i)=>[cx+r*Math.cos(i/n*2*Math.PI),cy+r*Math.sin(i/n*2*Math.PI),z]);
const ringB=(u,v,r,n=72)=>Array.from({length:n+1},(_,i)=>[u+r*Math.cos(i/n*2*Math.PI),v+r*Math.sin(i/n*2*Math.PI)]);
const bx=(id,u,v,w,d,h,tone="")=>({id,x:u/C-w/2,y:-d/2,z:v+u/(2*C),w,d,h,tone});
const run={run:(S,dt)=>{ S.t=(S.t+dt/6)%1; }};
const playHere=(name,text)=>ctl(playBtn(name,text,16));

/* ───────── TIDE: 잡아 늘리는 중력 ───────── */
const TIDE=(()=>{
  const MOON=7.35e22, DM=3.84e8, K0=3.2e6;             // 달 질량, 달까지 거리, 그림용 끌림 상수(가까운 공 80)
  const pull=(p,m)=>{ const dx=m[0]-p[0], dy=m[1]-p[1], r=Math.hypot(dx,dy), g=K0/(r*r); return [g*dx/r,g*dy/r]; };
  const lvl=a=>(1+Math.cos(2*a))/2;                    // 해변의 물 높이(0~1)
  const WP=2*Math.PI/24.84;                            // 지구가 달에 대해 한 바퀴 도는 데 24시간 50분쯤
  const PIN=.7, lg=v=>10+22*Math.log2(1+v);
  const moonAt=(id,cx,cy,a,D,s=40)=>part("rel4Ball",id,cx+D*Math.cos(a),cy+D*Math.sin(a),{w:s,d:s,h:s,z:0,m:"moon"});
  const rocheMsg=a=>a<2.44?"행성에 너무 가까워서 조각조각 갈라져요.":"아직은 뭉친 채로 돌 수 있어요.";
  const heightWord=l=>l>.85?"만조(물이 가장 높아요)":l<.15?"간조(물이 가장 낮아요)":l>.5?"물이 높은 편이에요":"물이 낮은 편이에요";
  const arrowSet=(S)=>{
    const mp=[-290,0], ps=[["near",-90,0],["mid",40,0],["far",170,0],["up",40,130],["dn",40,-130]], gm=pull([40,0],mp), out=[];
    for(const [id,u,v] of ps){ const g=pull([u,v],mp), rel=S.mode===1; const vec=rel?[(g[0]-gm[0])*1.6,(g[1]-gm[1])*1.6]:g;
      const L=Math.hypot(...vec); if(L<1.5) continue; const d=[vec[0]/L,vec[1]/L], a=[u+d[0]*20,v+d[1]*20], b=[a[0]+vec[0],a[1]+vec[1]];
      out.push(wr([a,b],id==="up"||id==="dn"?"acc":"sun",1,{over:1})); }
    return out;
  };
  return {id:"tidal",title:"잡아 늘리는 중력",sub:"가까운 쪽과 먼 쪽의 끌림 차이가 바다를 부풀려요.",
    legend:"그림은 이해를 돕기 위해 크게 과장했어요.",key:"조석 밀물 썰물 조석력 달 바다 로슈 한계 블랙홀 스파게티",
    init:()=>({step:0,mode:0,am:0,hr:6,x:1,m:3,a:3,t:0}),acts:run,
    goals:[["끌림의 차이",0],["바다가 부푸는 까닭",2],["하루 두 번의 밀물",4],["세기가 세제곱으로 변해요",5],["가까운 블랙홀",6],["위성이 부서지는 경계",7]],
    hud:S=>{ const s=S.step;
      if(s===0){ const d=[200,330,460]; return [["가까운 공",fx((200/d[0])**2,2)+"배",0],["가운데 공",fx((200/d[1])**2,2)+"배",1],["먼 공",fx((200/d[2])**2,2)+"배",0]]; }
      if(s===1) return [["보는 방법",["그대로","가운데 공 기준"][S.mode],1]];
      if(s===2) return [["바다가 부푼 곳","달 쪽과 반대쪽"]];
      if(s===3){ const l=lvl(PIN-S.am*Math.PI/180); return [["달 방향",S.am+"°"],["해변 물 높이",Math.round(l*100)+"%",1]]; }
      if(s===4){ const l=lvl(PIN+WP*S.hr); return [["시각",fx(S.hr,1)+"시간"],["해변 물 높이",Math.round(l*100)+"%",1]]; }
      if(s===5) return [["달까지 거리",fx(S.x,2)+"배"],["끌림",fx(1/S.x**2,2)+"배"],["조석 힘",fx(1/S.x**3,2)+"배",1]];
      if(s===6){ const M=10**S.m*MS, da=2*2*G*M/rs(M)**3; return [["블랙홀 질량","태양의 "+sci(10**S.m,0)+"배"],["머리와 발 끌림 차이",sci(da/9.8,1)+" g",1]]; }
      return [["위성 궤도",fx(S.a,2)+" 반지름"],["경계","2.44 반지름",1]]; },
    steps:[
      {n:"끌림 차이",k:"개념",h:"가까운 쪽이 더 세게 끌려요",
       b:"<p>달이 한 줄로 선 공 세 개를 끌어당겨요. 가까운 공은 세게, 먼 공은 약하게 끌려요.</p><p>중력은 멀수록 약해지니까요. 이 <b>끌림의 차이</b>가 조석의 시작이에요.</p>",
       r:"달의 중력은 지구 전체를 끌어요. 지구에서 가까운 쪽 땅도, 먼 쪽 땅도 끌리는 힘이 달라요.",
       scene:()=>{ const mp=[-290,0], xs=[-90,40,170], B=[ball("moon",-290,0,46,"moon"),...xs.map((u,i)=>ball("b"+i,u,0,34,"sun"))], W=xs.map((u,i)=>{ const L=Math.hypot(...pull([u,0],mp)); return wr([[u-20,0],[u-20-L,0]],"sun",1,{over:1}); });
         return {B,W,L:[lab("m",-290,0,"달",-42),lab("n",-90,0,"가까운 공",-40),lab("c",40,0,"가운데 공",28),lab("f",170,0,"먼 공",-40)],V:[[-340,0],[220,0]].map(([u,v])=>bp(u,v))}; }},
      {n:"늘어나는 쪽",k:"직접 해보기",h:"가운데를 기준으로 보면요?",
       b:"<p>가운데 공이 받는 끌림을 기준으로 빼 보세요. 가까운 공은 달 쪽으로, 먼 공은 반대쪽으로 벗어나요.</p>",
       c:S=>ctl(picks("보는 방법","mode",["그대로","가운데 공 기준"],S.mode))+"<p>"+(S.mode?"<b>앞뒤로는 늘어나고, 옆으로는 눌려요.</b> 옆의 공은 안쪽으로 모여요.":"모든 화살표가 달 쪽이에요. 길이만 조금씩 달라요.")+"</p>",
       r:"달 쪽으로 공이 길쭉하게 늘어나는 이 모양이 조석의 바탕이에요.",
       scene:S=>({B:[ball("moon",-290,0,46,"moon"),ball("b0",-90,0,34,"sun"),ball("b1",40,0,34,"sun"),ball("b2",170,0,34,"sun"),ball("up",40,130,34,"acc"),ball("dn",40,-130,34,"acc")],W:arrowSet(S),L:[lab("m",-290,0,"달",-42),lab("n",-90,0,"가까움",-40),lab("f",170,0,"멀음",-40)],V:[bp(-340,-160),bp(230,160)]})},
      {n:"부푼 바다",k:"개념",h:"바다가 두 군데로 부풀어요",
       b:"<p>달 쪽 바다 물은 땅보다 세게 끌려가 불룩해져요. 반대쪽 바다 물은 땅보다 약하게 끌려 뒤에 남아 또 불룩해져요.</p>",
       r:"그래서 바다는 지구 둘레에서 길쭉한 럭비공 모양에 가까워져요. 높이 차이는 곳마다 달라요.",
       legend:"위에서 본 지구예요. 바다가 부푼 정도는 크게 과장했어요.",
       scene:()=>{ const e=part("rel4Tide","earth",-120,0,{k:.26,a:0,sp:.4}), mo=moonAt("moon",-120,0,0,300);
         return {B:[e,mo],W:[{p:[[-30,0,4],[135,0,4]],tone:"mute"}],L:[tg("pn",-120+.37*190*1.26+4,0,12,"달 쪽 바다",-34),tg("pf",-120-.37*190*1.26-4,0,12,"반대쪽 바다",-34,"mute"),above(mo,"달")]}; }},
      {n:"달 위치",k:"직접 해보기",h:"해변이 가리키는 쪽에 따라 달라요",
       b:"<p>달이 지구 둘레를 돌면 부푼 곳도 따라 돌아요. 해변에 서 있는 사람에게는 물이 들어오고 나가요.</p>",
       c:S=>ctl(range("달의 방향","am",S.am,0,360,5,S.am+"°","0°","360°"))+"<p>"+heightWord(lvl(PIN-S.am*Math.PI/180))+".</p>",
       r:"해변이 달 쪽이나 그 반대쪽을 향하면 밀물, 옆을 향하면 썰물이에요.",
       legend:"붉은 깃발이 해변이에요. 지구는 멈춰 있다고 두었어요.",
       scene:S=>{ const a=S.am*Math.PI/180, e=part("rel4Tide","earth",-60,0,{k:.26,a,sp:.4,pin:PIN}), mo=moonAt("moon",-60,0,a,250);
         return {B:[e,mo],L:[under(mo,"달")],V:[[-220,-220,0],[220,220,60]]}; }},
      {n:"하루 두 번",k:"직접 해보기",h:"밀물은 하루에 두 번 와요",
       b:"<p>달은 거의 가만히 있고 지구가 돌아요. 그래서 해변은 부푼 곳을 하루에 두 번 지나가요.</p><p>달이 다시 같은 자리에 오기까지는 약 24시간 50분이에요.</p>",
       c:S=>ctl(range("시각","hr",S.hr,0,25,.5,fx(S.hr,1)+"시간","0","25시간"))+"<p>지금은 <b>"+heightWord(lvl(PIN+WP*S.hr))+"</b>. 높은 때는 약 12시간 25분마다 와요.</p>",
       r:"태양도 바다를 당겨요. 힘은 달의 절반쯤이고, 보름과 그믐에는 둘이 겹쳐 물이 크게 차올라요.",
       legend:"막대는 해변의 물 높이예요. 노란 막대가 지금이에요.",
       scene:S=>{ const e=part("rel4Tide","earth",-120,-90,{k:.26,a:0,sp:WP*S.hr,pin:PIN+WP*S.hr}), mo=moonAt("moon",-120,-90,0,270,34), cur=Math.round(S.hr);
         const bars=seq(26,i=>part("bar","h"+i,-150+i*13.5,150,{w:10,d:30,h:6+lvl(PIN+WP*i)*80,m:i===cur?"sun":"acc"}));
         return {B:[e,mo,...bars],L:[tg("now",-150+cur*13.5,150,6+lvl(PIN+WP*cur)*80+4,"지금",-26,"ok"),above(mo,"달")]}; }},
      {n:"세제곱",k:"직접 해보기",h:"가까워질수록 훨씬 세져요",
       b:"<p>끌림은 거리의 제곱에 반비례해 약해져요. 그런데 끌림의 <b>차이</b>는 거리의 세제곱에 반비례해요.</p>",
       c:S=>ctl(range("달까지 거리","x",S.x,.25,2,.05,fx(S.x,2)+"배","0.25배","2배"))+"<p>거리가 "+fx(S.x,2)+"배면 끌림은 "+fx(1/S.x**2,2)+"배, 조석 힘은 <b>"+fx(1/S.x**3,2)+"배</b>예요.</p>",
       r:"달이 지금의 절반 거리로 오면 끌림은 4배지만 조석 힘은 8배가 돼요.",
       legend:"막대 높이는 값을 줄여 그렸어요. 바다가 부푼 정도도 한계까지만 그렸어요.",
       scene:S=>{ const D=90+140*S.x, e=part("rel4Tide","earth",-170,0,{k:Math.min(.34,.12/S.x**3),a:0,sp:.4}), mo=moonAt("moon",-170,0,0,D+60,40),
         b1=part("bar","pull",-110,150,{w:46,d:46,h:lg(1/S.x**2),m:"sun"}), b2=part("bar","tide",30,150,{w:46,d:46,h:lg(1/S.x**3),m:"bad"});
         return {B:[e,mo,b1,b2],L:[above(b1,"끌림 "+fx(1/S.x**2,1)+"배",{dy:-40}),under(b2,"조석 "+fx(1/S.x**3,1)+"배",{tone:"bad"}),under(mo,"달")],V:[[-250,-120,0],[250,200,170]]}; }},
      {n:"블랙홀 곁",k:"직접 해보기",h:"블랙홀 곁에서는 몸이 늘어나요",
       b:"<p>머리와 발이 블랙홀에서 다른 거리에 있으면 끌림도 달라서 몸이 길게 늘어나요. 지평선에서 키 2 m의 사람을 따져 봐요.</p>",
       c:S=>{ const M=10**S.m*MS, da=2*2*G*M/rs(M)**3/9.8; return ctl(range("블랙홀 질량(태양의 10ⁿ배)","m",S.m,1,7,1,"10"+SUP[S.m]+"배","10배","1000만배"))+"<p>머리와 발의 끌림 차이는 <b>"+sci(da,1)+" g</b>예요. "+(da>100?"몸이 찢어져요.":da>1?"몹시 괴로워요.":"거의 느끼지 못해요.")+"</p>"; },
       r:"큰 블랙홀일수록 지평선이 넓고 차이가 작아요. 초거대 블랙홀은 안으로 얌전히 들어가요.",
       legend:"지평선 위에서 발부터 떨어지는 사람이에요. 몸의 늘어남은 과장했어요.",
       scene:S=>{ const M=10**S.m*MS, da=2*2*G*M/rs(M)**3/9.8, sf=1+Math.min(1.7,Math.log10(1+da)/4.5), hh=62*sf, u=0, z0=-70, aL=10+Math.min(70,Math.log10(1+da)*9);
         const body={id:"body",x:u/C-9,y:-9,z:z0+u/(2*C),w:18,d:18,h:hh,tone:"acc"}, head=ball("head",u,z0+hh+12,24,"rock");
         return {B:[ball("bh",0,200,110,"hole",{disc:1}),body,head],W:[wr([[0,z0+hh+34],[0,z0+hh+34+aL]],"sun",1,{over:1}),wr([[0,z0-6],[0,z0-6-aL*.6]],"acc",1,{over:1})],L:[lab("bh",0,200,"블랙홀",-86),lab("p",90,z0+hh/2,"사람",-4)],V:[bp(-120,-140),bp(120,310)]}; }},
      {n:"부서지는 달",k:"직접 해보기",h:"위성이 부서지는 경계가 있어요",
       b:"<p>위성이 행성에 너무 가까우면 조석 힘이 위성을 뭉치게 하는 힘보다 세져요. 그 경계가 <b>로슈 한계</b>예요.</p>",
       c:S=>ctl(range("위성 궤도 반지름","a",S.a,1.2,4,.05,fx(S.a,2)+"배","1.2배","4배"))+"<p>행성 반지름의 "+fx(S.a,2)+"배 거리예요. "+rocheMsg(S.a)+"</p>",
       r:"밀도가 같은 액체 덩어리라면 약 2.44배예요. 단단한 바위는 더 가까이 갈 수 있어요. 토성 고리는 이 안쪽이에요.",
       legend:"위에서 본 모습이에요. 조각 수는 그림이에요.",
       scene:S=>{ const R=45, r=S.a*R, B=[part("rel4Ball","pl",0,0,{w:90,d:90,h:90,z:0,m:"violet"})], rg=rng(7);
         if(S.a>=2.44) B.push(part("rel4Ball","mo",r*Math.cos(-.6),r*Math.sin(-.6),{w:26,d:26,h:26,z:0,m:"moon"}));
         else for(let j=0;j<9;j++){ const an=-.6+(j-4)*.2, rr=r+(rg()-.5)*10; B.push(part("rel4Ball","f"+j,rr*Math.cos(an),rr*Math.sin(an),{w:12,d:12,h:12,z:0,m:"moon"})); }
         return {B,W:[{p:ring3(0,0,2,r),tone:"mute"},{p:ring3(0,0,2,2.44*R),tone:"bad"}],L:[tg("rl",2.44*R*Math.cos(2.3),2.44*R*Math.sin(2.3),4,"로슈 한계",-14,"bad"),tg("mv",r*Math.cos(-.6),r*Math.sin(-.6),14,S.a>=2.44?"위성":"부서진 조각",-30)],V:[[-200,-200,0],[200,200,100]]}; }}
    ]};
})();

/* ───────── GRAVCLK: 중력 속의 시계 ───────── */
const GRAVCLK=(()=>{
  // 하루 동안의 시계 차이(초). alt는 km. 원궤도, 지구 자전은 뺐어요.
  const gain=alt=>DAY*GME/c0**2*(1/RE-1/(RE+alt*1000)), loss=alt=>DAY*GME/(2*c0**2*(RE+alt*1000)), net=alt=>gain(alt)-loss(alt);
  const us=v=>(v>=0?"+":"−")+fx(Math.abs(v)*1e6,1)+" μs";
  const STARS=[{n:"지구",gm:GME,R:RE,px:70},{n:"태양",gm:G*MS,R:6.957e8,px:104},{n:"백색왜성",gm:G*MS,R:6.0e6,px:46},{n:"중성자별",gm:1.4*G*MS,R:1.2e4,px:26}];
  const rate=s=>Math.sqrt(1-2*s.gm/c0**2/s.R);
  const lost=s=>3600*(1-rate(s));                       // 먼 곳의 1시간 동안 표면 시계가 덜 가는 양(초)
  const sat=(id,u,v)=>[bx(id+"b",u,v,34,22,26,"sun"),bx(id+"l",u-50,v+3,56,4,24,"acc"),bx(id+"r",u+50,v+3,56,4,24,"acc")];
  const clk=(id,u,v,t,o={})=>flat("clock",id,u,v,{t,...o});
  const mix=x=>["중력만","속도만","둘 다"][x];
  return {id:"gravclock",title:"중력 속의 시계",sub:"높은 곳과 낮은 곳, 별 표면의 시계는 서로 다르게 가요.",
    legend:"시계 바늘의 차이는 크게 과장했어요.",key:"중력 시간 지연 GPS 위성 시계 별 표면 지평선 인터스텔라",
    init:()=>({step:0,t:0,h:100,e:2,alt:20200,hrs:12,s:1,x:9.6}),acts:run,
    goals:[["높을수록 빨리 가요",0],["높이에 따른 차이 계산",1],["위성 시계의 두 효과",2],["하루에 쌓이는 오차",4],["별 표면의 시계",5],["지평선 곁의 시간",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["높은 곳 시계","더 빨라요",1],["낮은 곳 시계","더 느려요"]];
      if(s===1){ const d=gEarth*S.h/c0**2; return [["높이 차이",fx(S.h,0)+" m"],["1년 동안 벌어짐",dur(d*YEAR),1]]; }
      if(s===2){ const g=gain(20200), l=loss(20200); return [["중력 효과",S.e===1?"0":us(g)],["속도 효과",S.e===0?"0":us(-l)],["하루 합",us((S.e===1?0:g)-(S.e===0?0:l)),1]]; }
      if(s===3) return [["중력 효과",us(gain(S.alt))],["속도 효과",us(-loss(S.alt))],["하루 합",us(net(S.alt)),1]];
      if(s===4){ const e=net(20200)*S.hrs/24; return [["시계 어긋남",fx(e*1e6,1)+" μs"],["위치 어긋남",fx(e*c0/1000,2)+" km",1]]; }
      if(s===5){ const t=STARS[S.s]; return [["별",t.n],["2GM/(Rc²)",sci(2*t.gm/c0**2/t.R,1)],["1시간에 덜 가요",dur(lost(t)),1]]; }
      const e=10**-S.x, r=Math.sqrt(e/(1+e)); return [["가까운 곳","1시간"],["먼 곳",dur(3600/r),1]]; },
    steps:[
      {n:"느린 시계",k:"개념",h:"낮은 곳의 시계가 더 느려요",
       b:"<p>중력이 센 곳일수록 시간이 느리게 가요. 건물 1층 시계는 꼭대기 시계보다 아주 조금 느려요.</p><p>등가 원리에서 이어지는 결과예요.</p>",
       c:()=>playHere("run","1년 지나 보기"),
       r:"1959년에 높이 22.5 m인 탑에서, 위아래 빛의 진동수 차이로 이 효과를 처음 확인했어요.",
       legend:"시계 바늘 차이는 보이도록 과장했어요. 위의 시계가 6바퀴 돌 때 아래는 5바퀴 돌아요.",
       scene:S=>({B:[flat("tower","tw",0,-110,{w:70,d:70,h:250}),clk("hi",-150,60,(S.t*6)%1),clk("lo",-150,-110,(S.t*5)%1)],W:[wr([[-110,-100],[-30,-100]],"mute"),wr([[-110,90],[-30,90]],"mute")],L:[lab("ph",-150,160,"높은 곳 시계",-24),lab("pl",-150,-110,"낮은 곳 시계",56)],V:[bp(-220,-150),bp(70,170)]})},
      {n:"높이 차이",k:"직접 해보기",h:"높이가 다르면 얼마나 벌어질까요?",
       b:"<p>지표 근처에서 높이 차이가 h면 시계의 빠르기 차이는 <b>gh/c²</b>이에요. g는 중력 가속도예요.</p>",
       c:S=>ctl(range("두 시계의 높이 차이","h",S.h,1,1000,1,fx(S.h,0)+" m","1 m","1000 m"))+"<p>비율은 "+sci(gEarth*S.h/c0**2,1)+"이고, 1년이면 <b>"+dur(gEarth*S.h/c0**2*YEAR)+"</b> 벌어져요.</p>",
       r:"2010년에는 33 cm 높이 차이를 원자시계로 잰 실험이 있었어요.",
       scene:S=>{ const th=40+220*Math.log10(S.h)/3; return {B:[flat("tower","tw",0,-110,{w:70,d:70,h:th}),clk("hi",-150,-110+th-40,.5),clk("lo",-150,-110,.5)],W:[wr([[-110,-110],[-110,-110+th]],"sun",1,{over:1})],L:[lab("hh",-110,-110+th/2,fx(S.h,0)+" m",-6),lab("ph",-150,-110+th+50,"높은 시계",-24),lab("pl",-150,-110,"낮은 시계",56)],V:[bp(-220,-150),bp(70,220)]}; }},
      {n:"두 효과",k:"직접 해보기",h:"위성 시계에는 힘이 둘 겹쳐요",
       b:"<p>GPS 위성(높이 약 20,200 km)은 높아서 시계가 빨라지고, 빠르게 날아서 시계가 느려져요. 두 값을 합쳐 봐요.</p><p>자세한 보정은 sat 앱에서 다뤄요.</p>",
       c:S=>ctl(picks("켜 볼 효과","e",[0,1,2].map(mix),S.e))+"<p>하루 합은 <b>"+us((S.e===1?0:gain(20200))-(S.e===0?0:loss(20200)))+"</b>예요.</p>",
       r:"중력 쪽이 약 45.7 μs, 속도 쪽이 약 7.2 μs예요. 합은 하루에 약 38.5 μs 빨라요.",
       legend:"원궤도, 지구 자전은 뺀 근사예요. 바늘 차이는 과장했어요.",
       scene:S=>{ const g=S.e===1?0:gain(20200), l=S.e===0?0:loss(20200), n=g-l; return {B:[ball("earth",-160,-30,150,"earth"),clk("ce",-160,45,.5),...sat("sat",130,70),clk("cs",230,-10,.5+n*1e6/40*.1)],
         W:[g?wr([[70,-20],[70,70]],"sun",1,{over:1}):null,l?wr([[190,70],[190,-20]],"bad",1,{over:1}):null].filter(Boolean),L:[lab("e",-160,-110,"지표",56),lab("s",130,70,"GPS 위성",-62),g?lab("g",70,25,"+45.7 μs",-6,"ok"):null,l?lab("l",190,25,"−7.2 μs",-6,"bad"):null].filter(Boolean),V:[bp(-250,-120),bp(270,150)]}; }},
      {n:"고도 바꾸기",k:"직접 해보기",h:"어느 높이에서 효과가 지워질까요?",
       b:"<p>위성이 높을수록 중력 효과는 커지고, 느려지는 효과는 줄어요. 고도를 바꾸며 합을 살펴봐요.</p>",
       c:S=>ctl(range("위성 고도","alt",S.alt,400,40000,100,num(S.alt)+" km","400 km","40,000 km"))+"<p>합은 하루 <b>"+us(net(S.alt))+"</b>예요. "+(Math.abs(net(S.alt))<1e-6?"서로 거의 지워져요.":net(S.alt)<0?"느려지는 쪽이 커요.":"빨라지는 쪽이 커요.")+"</p>",
       r:"고도 약 3,200 km에서 두 효과가 비기고, 국제우주정거장 고도(약 400 km)에서는 시계가 느려져요.",
       legend:"막대 높이는 하루에 어긋나는 시간(μs)에 비례해요.",
       scene:S=>{ const g=gain(S.alt)*1e6, l=loss(S.alt)*1e6, n=g-l, u=-150+170*S.alt/40000, B=[ball("earth",-240,0,110,"earth"),...sat("sat",u,40),bx("bg",100,-120,40,40,6+g*1.6,"sun"),bx("bl",220,-120,40,40,6+l*1.6,"bad"),bx("bn",340,-120,40,40,6+Math.abs(n)*1.6,n<0?"bad":"acc")];
         return {B,L:[lab("pg",100,-120+6+g*1.6,"+"+fx(g,1),-14),lab("pl",220,-120+6+l*1.6,"−"+fx(l,1),-14,"bad"),lab("pn",340,-120+6+Math.abs(n)*1.6,(n<0?"−":"+")+fx(Math.abs(n),1),-14),lab("t1",100,-120,"중력",52),lab("t2",220,-120,"속도",52),lab("t3",340,-120,"합",52),lab("es",u,40,"위성",-40)],V:[bp(-300,-170),bp(400,120)]}; }},
      {n:"쌓이는 오차",k:"직접 해보기",h:"보정하지 않으면 얼마나 틀릴까요?",
       b:"<p>GPS는 위성 신호가 도착한 시각 차이에 빛의 속도를 곱해 거리를 재요. 시계가 어긋나면 위치도 그만큼 틀려요.</p>",
       c:S=>{ const e=net(20200)*S.hrs/24; return ctl(range("보정 없이 지난 시간","hrs",S.hrs,1,24,1,S.hrs+"시간","1시간","24시간"))+"<p>시계가 "+fx(e*1e6,1)+" μs 어긋나고, 거리로는 <b>"+(e*c0>=1000?fx(e*c0/1000,1)+" km":fx(e*c0,0)+" m")+"</b>예요.</p>"; },
       r:"어림이에요. 실제 위치 오차는 위성 배치에 따라 달라요. 그래서 위성 시계에 미리 보정을 넣어 둬요.",
       legend:"지도의 눈금은 비율을 줄여 그렸어요.",
       scene:S=>{ const e=net(20200)*S.hrs/24*c0, d=130*e/(net(20200)*c0), tru=part("pad","map",0,0,{w:300,d:220,h:8}), P1={id:"p1",x:-110,y:-6,z:8,w:12,d:12,h:30,tone:"acc"}, P2={id:"p2",x:-110+d,y:-6,z:8,w:12,d:12,h:30,tone:"bad"};
         return {B:[tru,P1,P2],W:[{p:[[-104,0,10],[-104+d,0,10]],tone:"bad",arrow:1,over:1}],L:[tg("t",-104,0,8,"진짜 위치",52),tg("g",-104+d,0,42,"GPS가 말하는 위치",-34,"bad")],V:[[-160,-120,0],[160,120,60]]}; }},
      {n:"별 표면",k:"직접 해보기",h:"더 무거운 별에서는 훨씬 느려요",
       b:"<p>별 표면의 시계는 먼 곳에서 보면 <b>√(1−2GM/(Rc²))</b>배의 빠르기로 가요. 별이 작고 무거울수록 더 느려져요.</p>",
       c:S=>ctl(picks("별 고르기","s",STARS.map(t=>t.n),S.s))+"<p>먼 곳에서 1시간이 지나는 동안 표면 시계는 <b>"+dur(lost(STARS[S.s]))+"</b> 덜 가요.</p>",
       r:"백색왜성과 중성자별의 크기는 어림값이에요. 지구와 태양의 차이는 아주 작아요.",
       legend:"바늘 차이는 크게 과장했어요. 별 크기는 비례하지 않아요.",
       scene:S=>{ const t=STARS[S.s], r=rate(t); return {B:[ball("star",-170,0,t.px,["earth","star","ghost","hole"][S.s]),clk("far",60,-60,.5),clk("surf",210,-60,.5*(1-(1-r)*8))],L:[lab("ps",-170,0,t.n,-t.px/2-26),lab("pf",60,-60,"먼 곳 시계",56),lab("pb",210,-60,"표면 시계",56)],V:[bp(-250,-120),bp(270,70)]}; }},
      {n:"영화 속",k:"직접 해보기",h:"지평선 곁에서는 1시간이 몇 년?",
       b:"<p>블랙홀의 지평선 가까이 멈춰 있는 시계는 먼 곳 시계보다 상상할 수 없이 느려요. 지평선까지의 거리를 줄여 봐요.</p>",
       c:S=>{ const e=10**-S.x, r=Math.sqrt(e/(1+e)); return ctl(range("지평선에서 떨어진 거리","x",S.x,1,10,.1,"Rₛ×10^−"+fx(S.x,1),"멀어요","가까워요"))+"<p>가까운 곳의 1시간은 먼 곳의 <b>"+dur(3600/r)+"</b>이에요.</p>"; },
       r:"영화 〈인터스텔라〉에는 그런 별에서 1시간이 지구의 7년인 장면이 나와요. 영화 속 설정이에요.",
       legend:"Rₛ는 슈바르츠실트 반지름이에요. 정지해 있는 시계를 가정했어요.",
       scene:S=>{ const e=10**-S.x, r=Math.sqrt(e/(1+e)); return {B:[ball("bh",-190,10,120,"hole",{disc:1}),ball("pl",-80,10,26,"rock"),clk("near",70,-70,.1),clk("far",220,-70,.5)],L:[lab("a",-190,10,"블랙홀",-84),lab("b",-80,10,"행성",-28),lab("n",70,-70,"가까운 1시간",-72),lab("f",220,-70,"먼 곳 "+dur(3600/r),56,"bad")],V:[bp(-300,-110),bp(280,100)]}; }}
    ]};
})();

/* ───────── LENS: 중력렌즈 ───────── */
const LENS=(()=>{
  // 렌즈는 1 Gpc, 뒤의 천체는 2 Gpc에 있다고 둔 어림(우주 팽창은 무시)이에요.
  const FAC=GPC/(GPC*2*GPC);                                    // D_ls/(D_l·D_s)
  const thE=M=>Math.sqrt(4*G*M/c0**2*FAC)*ARC;                  // 아인슈타인 고리 반지름(초각)
  const massOf=th=>(th/ARC)**2*c0**2/(4*G)/FAC;                 // 고리 반지름(초각) → 렌즈 질량(kg)
  const TYPES=[{n:"태양",m:MS,b:6.957e8,w:"태양 가장자리"},{n:"은하",m:1e11*MS,b:5e3*PC,w:"중심에서 5 kpc"},{n:"은하단",m:1e14*MS,b:2e5*PC,w:"중심에서 200 kpc"}];
  const alpha=t=>4*G*t.m/(c0**2*t.b)*ARC;
  const R3=110, imgs=b=>{ const s=Math.sqrt(b*b+4), mu=(b*b+2)/(2*b*s); return {p:(b+s)/2,m:(b-s)/2,mp:mu+.5,mm:mu-.5}; };
  const sz=mu=>Math.min(46,14+9*Math.sqrt(mu));
  const rays=(h,tag)=>[wr([[-270,6],[0,h],[270,4]],"sun",1,{over:1}),wr([[-270,-6],[0,-h],[270,-4]],"sun",1,{over:1})];
  const obs=()=>ball("obs",290,0,34,"acc"), src=()=>ball("src",-290,0,40,"star",{glow:1});
  const STARS6=[[1.6,.6],[2,2.2],[2.5,3.5],[3.1,4.5],[3.8,5.5],[4.5,1.3]];
  return {id:"lensing",title:"중력렌즈",sub:"은하와 은하단이 뒤에 있는 별빛을 휘어요.",
    legend:"휘는 각도는 그림에서 크게 과장했어요.",key:"중력렌즈 아인슈타인 고리 일식 1919 퀘이사 암흑물질 굴절",
    init:()=>({step:0,k:0,b:.6,n:11,e:0,th:4,q:0}),
    goals:[["은하가 빛을 휘게 해요",0],["고리가 생기는 까닭",2],["1919년의 일식",4],["숨은 질량 재기",5],["여러 개로 보이는 퀘이사",6],["유리 렌즈와 다른 점",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["휘는 원인","은하의 중력"],["보이는 별","두 개"]];
      if(s===1){ const t=TYPES[S.k]; return [["렌즈",t.n],["휘는 각도",fx(alpha(t),1)+"초각",1]]; }
      if(s===2){ if(S.b<.04) return [["모양","아인슈타인 고리",1]]; const i=imgs(S.b); return [["별 위치",fx(S.b,2)+" θE"],["밝은 상",fx(i.mp,1)+"배"],["어두운 상",fx(i.mm,1)+"배",1]]; }
      if(s===3) return [["렌즈 질량","태양의 "+sci(10**S.n,1)+"배"],["고리 반지름",fx(thE(10**S.n*MS),2)+"초각",1]];
      if(s===4) return [["보이는 하늘",S.e?"일식 중":"한밤"],["태양 가장자리 별",S.e?"약 1.75초각 밀림":"그대로",1]];
      if(s===5) return [["고리 반지름",fx(S.th,1)+"초각"],["렌즈 질량","태양의 "+sci(massOf(S.th)/MS,1)+"배",1]];
      if(s===6) return [["보이는 상",["고리","두 개","네 개"][S.q],1]];
      return [["유리","한 점에 모여요"],["중력","한 점이 아니에요",1]]; },
    steps:[
      {n:"굽는 빛",k:"개념",h:"은하가 앞을 막고 있어요",
       b:"<p>멀리 있는 별과 우리 사이에 은하가 있어요. 별빛은 은하의 중력으로 휘어서 위아래 두 길로 우리 눈에 와요.</p><p>우리에게는 별이 두 곳에서 보여요.</p>",
       r:"빛이 휘는 정도는 4GM/(c²b)로 어림해요. M은 렌즈 질량, b는 렌즈 곁을 지나는 거리예요.",
       legend:"진한 선이 실제 빛의 길이에요. 점선은 우리가 느끼는 방향이에요.",
       scene:()=>({B:[src(),gal("lens",0,0,150),obs(),ball("im1",-290,156,30,"ghost"),ball("im2",-290,-156,30,"ghost")],W:[...rays(78),wr([[0,78],[-280,150]],"mute"),wr([[0,-78],[-280,-150]],"mute")],L:[lab("s",-290,0,"진짜 별",56),lab("g",0,0,"은하(렌즈)",92),lab("o",290,0,"관찰자",-34),lab("i",-290,156,"보이는 별",-34,"mute")],V:[bp(-330,-190),bp(330,200)]})},
      {n:"휘는 정도",k:"직접 해보기",h:"태양보다 은하가 더 휠까요?",
       b:"<p>휘는 각도는 <b>α = 4GM/(c²b)</b>예요. 질량이 클수록 많이 휘어요. 렌즈 종류를 바꿔 계산해 봐요.</p>",
       c:S=>{ const t=TYPES[S.k]; return ctl(picks("렌즈","k",TYPES.map(x=>x.n),S.k))+"<p>"+t.w+"를 지나는 빛은 <b>"+fx(alpha(t),1)+"초각</b> 휘어요.</p>"; },
       r:"은하와 은하단의 질량과 거리는 어림값이에요. 은하단은 태양 10¹⁴배 정도로 두었어요.",
       scene:S=>{ const t=TYPES[S.k], h=30+30*Math.log10(alpha(t)*3), L=S.k===0?ball("lens0",0,0,42,"star",{glow:1}):S.k===1?gal("lens1",0,0,120):gal("lens2",0,0,130);
         const extra=S.k===2?[gal("g2",-70,50,64),gal("g3",72,-44,64)]:[]; return {B:[src(),L,...extra,obs()],W:rays(h),L:[lab("s",-290,0,"별",56),lab("o",290,0,"관찰자",-34),lab("g",0,0,t.n,S.k===0?56:92),lab("a",0,h,fx(alpha(t),1)+"초각",-30,"ok")],V:[bp(-330,-190),bp(330,200)]}; }},
      {n:"고리 맞추기",k:"직접 해보기",h:"별이 렌즈 바로 뒤에 오면요?",
       b:"<p>정면에서 본 하늘이에요. 뒤의 별을 렌즈 중심에서 옮겨 보세요. 정확히 일직선이 되면 상이 고리로 이어져요.</p>",
       c:S=>{ const i=imgs(S.b); return ctl(range("별이 중심에서 벗어난 정도","b",S.b,0,2,.02,fx(S.b,2)+" θE","일직선","멀리"))+"<p>"+(S.b<.04?"<b>아인슈타인 고리</b>가 보여요.":"상이 두 개예요. 바깥 상이 "+fx(i.mp/i.mm,1)+"배 더 밝아요.")+"</p>"; },
       r:"θE는 아인슈타인 고리의 각반지름이에요. 중심에서 멀어질수록 두 상 중 하나는 점점 어두워져요.",
       legend:"정면에서 본 하늘이에요. 상의 크기는 밝기에 맞게 그렸어요.",
       scene:S=>{ const i=imgs(S.b), near=S.b<.04, B=[gal("lens",0,0,120,{op:.8}),ball("src",S.b*R3,0,20,"ghost")], W=[], L=[lab("s",S.b*R3,0,"진짜 별",34,"mute")];
         if(near){ W.push(wr(ringB(0,0,R3),"sun thick")); L.push(lab("r",0,R3,"고리",-24)); }
         else{ B.push(ball("ip",i.p*R3,0,sz(i.mp),"star",{glow:1}),ball("im",i.m*R3,0,sz(i.mm),"star",{glow:1})); L.push(lab("lp",i.p*R3,0,"밝은 상",-sz(i.mp)/2-24),lab("lm",i.m*R3,0,"어두운 상",-sz(i.mm)/2-24)); W.push(wr(ringB(0,0,R3),"mute")); }
         return {B,W,L,V:[bp(-170,-150),bp(260,150)]}; }},
      {n:"고리 크기",k:"직접 해보기",h:"질량이 크면 고리도 커요",
       b:"<p>고리의 각반지름 <b>θE</b>는 렌즈 질량 M의 제곱근에 비례해요. 질량이 4배면 고리는 2배가 돼요.</p><p>렌즈와 뒤의 별까지의 거리도 영향을 줘요.</p>",
       c:S=>{ const M=10**S.n*MS; return ctl(range("렌즈 질량","n",S.n,10,13,.1,"태양의 10^"+fx(S.n,1)+"배","10¹⁰배","10¹³배"))+"<p>고리 반지름은 <b>"+fx(thE(M),2)+"초각</b>이에요. 1초각은 1도의 3,600분의 1이에요.</p>"; },
       r:"렌즈는 약 33억 광년, 뒤의 별은 약 65억 광년에 있다고 둔 어림이에요.",
       legend:"고리 크기는 비율을 줄여 그렸어요.",
       scene:S=>{ const th=thE(10**S.n*MS), R=40+60*Math.log10(th/.2); return {B:[gal("lens",0,0,70)],W:[wr(ringB(0,0,R),"sun thick")],L:[lab("r",0,R,"θE "+fx(th,2)+"초각",-24),lab("g",0,0,"은하",58,"mute")],V:[bp(-170,-150),bp(170,150)]}; }},
      {n:"일식의 별",k:"직접 해보기",h:"1919년 일식이 보여 준 것",
       b:"<p>1919년 개기일식 때 태양 곁의 별을 찍어 평소 위치와 비교했어요. 별빛이 휘어서 별이 태양에서 밀려나 보였어요.</p>",
       c:S=>ctl(picks("하늘","e",["한밤의 하늘","일식 중"],S.e))+"<p>"+(S.e?"태양에 가까운 별일수록 더 많이 밀려나요.":"별은 제자리에 있어요.")+"</p>",
       r:"예측은 1.75초각이에요. 뉴턴 식으로 구한 값은 그 절반이에요.",
       legend:"별의 밀림은 크게 과장했어요. 노랑 공이 보이는 위치예요.",
       scene:S=>{ const B=[], W=[], L=[]; STARS6.forEach(([b,a],i)=>{ const r=40*b, sh=S.e?26/b:0, u=(r+sh)*Math.cos(a), v=(r+sh)*Math.sin(a); B.push(ball("st"+i,u,v,18,"star",{glow:1})); if(S.e) W.push(wr([[r*Math.cos(a),r*Math.sin(a)],[u,v]],"bad",1,{over:1})); });
         if(S.e) B.push(ball("sun",0,0,84,"star",{glow:1}),ball("moon",0,0,80,"hole")); else W.push(wr(ringB(0,0,40),"mute"));
         L.push(lab("t",0,0,S.e?"달이 가린 태양":"태양이 올 자리",S.e?-62:-50,S.e?"":"mute")); return {B,W,L,V:[bp(-210,-190),bp(210,190)]}; }},
      {n:"숨은 질량",k:"직접 해보기",h:"고리 크기로 질량을 재요",
       b:"<p>고리나 휜 호의 크기를 알면 거꾸로 렌즈 질량을 구할 수 있어요. 빛을 내는 별이 아니어도 돼요.</p>",
       c:S=>ctl(range("관측한 고리 반지름","th",S.th,.5,20,.5,fx(S.th,1)+"초각","0.5초각","20초각"))+"<p>렌즈는 태양의 약 <b>"+sci(massOf(S.th)/MS,1)+"배</b> 질량이에요.</p>",
       r:"은하단은 이렇게 잰 질량이 눈에 보이는 별과 가스보다 훨씬 커요. 암흑물질 이야기는 cosmos 앱에서 이어져요.",
       legend:"거리는 앞 단계와 같다고 둔 어림이에요. 고리 크기는 비율을 줄여 그렸어요.",
       scene:S=>{ const R=40+50*Math.log10(S.th/.5), B=[gal("g1",-30,20,56),gal("g2",34,-18,56),gal("g3",4,36,48)], W=[]; [.4,2.2,4.1].forEach(a=>W.push(wr(ringB(0,0,R,40).filter((_,i)=>{ const t=i/40*2*Math.PI; return t>=a&&t<=a+.5; }),"sun thick")));
         W.push(wr(ringB(0,0,R),"mute")); return {B,W,L:[lab("r",R*.72,-R*.72,"반지름 "+fx(S.th,1)+"초각",34),lab("c",0,0,"은하단",-60,"mute")],V:[bp(-190,-170),bp(190,170)]}; }},
      {n:"여러 개의 상",k:"직접 해보기",h:"퀘이사가 네 개로 보여요",
       b:"<p>밝은 천체 <b>퀘이사</b>가 렌즈 뒤에 있으면 같은 퀘이사가 여러 개로 보일 수 있어요. 은하가 둥글지 않으면 네 개도 가능해요.</p>",
       c:S=>ctl(picks("뒤의 퀘이사 위치","q",["똑바로 정렬","조금 비껴","은하가 길쭉"],S.q)),
       r:"상마다 빛이 지나온 길이 달라 도착 시각이 며칠에서 1년 넘게 달라요. 이 차이로 우주 팽창 속도를 재기도 해요(cosmos 앱).",
       legend:"정면에서 본 하늘이에요. 은하와 상의 크기는 그림이에요.",
       scene:S=>{ const B=[gal("lens",0,0,100,{op:.85})], W=[], L=[lab("g",0,0,"은하",-54,"mute")];
         if(S.q===0){ W.push(wr(ringB(0,0,R3),"sun thick")); L.push(lab("r",0,R3,"고리",-24)); }
         else if(S.q===1){ const i=imgs(.7); B.push(ball("q0",i.p*R3,0,sz(i.mp),"star",{glow:1}),ball("q1",i.m*R3,0,sz(i.mm),"star",{glow:1})); L.push(lab("a",i.p*R3,0,"상",-sz(i.mp)/2-24),lab("b",i.m*R3,0,"상",-sz(i.mm)/2-24)); }
         else [[6,95],[94,-4],[-6,-92],[-90,6]].forEach(([u,v],j)=>{ B.push(ball("q"+j,u,v,26,"star",{glow:1})); L.push(lab("l"+j,u,v,"상 "+(j+1),-42)); });
         return {B,W,L,V:[bp(-170,-150),bp(260,150)]}; }},
      {n:"유리와 달라요",k:"개념",h:"유리 렌즈는 한 점에 모아요",
       b:"<p>유리 렌즈는 빛을 한 점(초점)에 모아요. 중력렌즈는 질량 가까이 지나는 빛일수록 더 크게 휘어서 한 점에 모이지 않아요.</p>",
       r:"그래서 중력렌즈는 선명한 상 대신 고리나 호처럼 늘어진 모양을 만들기도 해요.",
       legend:"위는 유리 렌즈, 아래는 중력렌즈예요. 휘는 정도는 과장했어요.",
       scene:()=>{ const v0=105, v1=-105, pts=[], ys=[-40,-20,0,20,40]; for(let i=0;i<=12;i++){ const s=-1+2*i/12; pts.push([11*(1-s*s),v0+60*s+0*s]); } for(let i=12;i>=0;i--){ const s=-1+2*i/12; pts.push([-11*(1-s*s),v0+60*s]); }
         const lens=prism("glass",pts.map(([x,z])=>[x,z]),{axis:"y",y:-10,t:20,tone:"acc"}), W=[];
         ys.forEach(y=>W.push(wr([[-270,v0+y],[0,v0+y],[200,v0]],"sun",0)));
         [35,60,85].forEach(b=>[1,-1].forEach(sg=>{ const xc=b*b/45; W.push(wr([[-270,v1+sg*b],[0,v1+sg*b],[xc*1.5,v1-sg*b*.5]],"sun",0)); }));
         return {B:[lens,ball("mass",0,v1,34,"hole")],W,L:[lab("a",-220,v0+70,"유리 렌즈",-14),lab("b",-220,v1+96,"중력렌즈",-14),lab("f",200,v0,"한 점",-24,"ok"),lab("m",0,v1,"질량",-40)],V:[bp(-300,-200),bp(260,210)]}; }}
    ]};
})();

/* ───────── GRAVWAVE: 시공간의 물결 ───────── */
const GRAVWAVE=(()=>{
  const late=s=>s<YEAR*.9?dur(s):big(s/YEAR)+"년";
  const SRC=[["달",3.844e8,"384,400 km"],["태양",1.496e11,"1억 4,960만 km"],["가장 가까운 별",4.24*LY,"4.24광년"],["은하 중심",26000*LY,"약 2만 6천 광년"],["13억 광년 밖",1.3e9*LY,"약 13억 광년"]];
  const TC=G*28.1*MS/c0**3;                                       // 합쳐지는 쌍의 처프 질량 28.1 태양질량(36+29)
  const tauOf=p=>.2*Math.pow(.025,p/100);
  const fgw=t=>Math.pow(5/(256*t),3/8)*Math.pow(TC,-5/8)/Math.PI;  // 합치기 t초 전의 중력파 진동수(1차 근사)
  const sepOf=f=>Math.cbrt(G*65*MS/(Math.PI*f)**2)/1000;          // 두 블랙홀 사이 거리(km)
  const LENS_=[["내 키 2 m",2],["LIGO 팔 4 km",4000],["지구 지름",1.2742e7],["지구와 태양",1.496e11]];
  const cmp=d=>d<1e-16?"양성자 지름의 약 "+num(1.7e-15/d)+"분의 1이에요.":d<1e-12?"원자핵 크기와 비슷해요.":"수소 원자 하나 크기와 비슷해요.";
  const LAT=3.002e6;                                              // 두 검출기 사이 3,002 km
  const surf=(S,A=26)=>{ const W=[]; for(let i=-5;i<=5;i++) for(const sw of [0,1]) W.push({p:seq(41,j=>{ const a=i*50, b=(j-20)*13, x=sw?b:a, y=sw?a:b, r=Math.hypot(x,y); return [x,y,A*Math.sin(2*Math.PI*(r/150-S.t))*60/(60+r)]; }),tone:"mute"}); return W; };
  const bh=(id,x,y,z,s=40)=>part("rel4Ball",id,x,y,{w:s,d:s,h:s,z,m:"hole"});
  const arm=(id,x1,y1,x2,y2,w,tone="dark")=>prism(id,Math.abs(y2-y1)<1e-6?[[x1,y1-w],[x2,y1-w],[x2,y1+w],[x1,y1+w]]:[[x1-w,y1],[x1+w,y1],[x1+w,y2],[x1-w,y2]],{axis:"z",z:1,t:5,tone});
  return {id:"gravwave",title:"시공간의 물결",sub:"무거운 물체가 흔들리면 시공간에 물결이 번져요.",
    legend:"그림의 물결은 크게 과장했어요.",key:"중력파 LIGO GW150914 블랙홀 합체 간섭계 2015 중성자별",
    init:()=>({step:0,t:0,d:0,tau:20,l:1,ph:0,ang:45,v:0}),acts:run,
    goals:[["물결이 생기는 까닭",0],["퍼지는 속도",1],["합쳐지는 블랙홀의 신호",2],["얼마나 늘어날까요",3],["레이저로 재는 법",4],["2015년의 관측",5],["빛으로 못 보던 것",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["흔드는 것","무거운 물체"],["물결 속도","빛과 같아요",1]];
      if(s===1){ const p=SRC[S.d]; return [["거리",p[2]],["도착까지",late(p[1]/c0),1]]; }
      if(s===2){ const t=tauOf(S.tau), f=fgw(t); return [["합치기 전",dur(t)],["진동수",fx(f,0)+" Hz"],["두 블랙홀 거리",num(sepOf(f))+" km",1]]; }
      if(s===3){ const L=LENS_[S.l][1]; return [["길이 변화율","10⁻²¹"],["늘어나는 양",sci(1e-21*L,1)+" m",1]]; }
      if(s===4) return [["두 팔 길이 차이",fx(4*Math.cos(S.ph*Math.PI/180),1)+"×10⁻¹⁸ m",1],["팔 길이","4 km"]];
      if(s===5) return [["도착 시간 차이",fx(LAT/c0*1000*Math.cos(S.ang*Math.PI/180),1)+" ms",1],["최대","10.0 ms"]];
      return [["보는 방법",["빛","중력파"][S.v]],["합쳐지는 블랙홀",S.v?"신호가 보여요":"깜깜해요",1]]; },
    steps:[
      {n:"시공간 물결",k:"개념",h:"흔들리면 물결이 번져요",
       b:"<p>연못에 돌을 던지면 물결이 번지죠. 무거운 물체가 가속하며 움직이면 시공간에도 물결이 번져요. 이게 <b>중력파</b>예요.</p>",
       c:()=>playHere("run","물결 보기"),auto:["run",16],
       r:"아인슈타인이 1916년에 이런 파동을 예측했어요. 서로 도는 물체일수록 물결이 커요.",
       legend:"격자가 출렁이는 모습은 비유예요. 두 검은 공이 서로 돌아요.",
       scene:S=>{ const a=S.t*Math.PI*6; return {B:[bh("b1",26*Math.cos(a),26*Math.sin(a),42),bh("b2",-26*Math.cos(a),-26*Math.sin(a),42)],W:surf(S),L:[tg("p",0,0,95,"서로 도는 블랙홀",-8)],V:[[-270,-270,-40],[270,270,100]]}; }},
      {n:"퍼지는 속도",k:"직접 해보기",h:"빛과 같은 속도로 퍼져요",
       b:"<p>중력파는 빛의 속도 c로 퍼져요. 걸리는 시간은 거리 ÷ c예요. 먼 곳에서 일어난 일일수록 오래전에 일어난 일이에요.</p>",
       c:S=>{ const p=SRC[S.d]; return ctl(picks("파동이 출발한 곳","d",SRC.map(x=>x[0]),S.d))+"<p>"+p[2]+" 떨어진 곳이라면 <b>"+late(p[1]/c0)+"</b> 걸려요.</p>"; },
       r:"2015년에 관측한 신호는 약 13억 년 전에 일어난 두 블랙홀의 합침에서 왔어요.",
       legend:"거리는 그림에서 크게 줄였어요.",
       scene:S=>{ const a=bh("src",-240,0,0,52), e=part("rel4Ball","earth",200,0,{w:70,d:70,h:70,z:0,m:"earth"});
         return {B:[a,e],W:[{...link(a,e),flow:go2(1.8,"sun",3)}],L:[under(a,"파동이 출발한 곳"),under(e,"지구"),tg("t",-20,0,22,"도착까지 "+late(SRC[S.d][1]/c0),-26,"ok")],V:[[-300,0,60],[260,0,0]]}; }},
      {n:"합쳐지는 쌍",k:"직접 해보기",h:"가까워질수록 빨리 돌아요",
       b:"<p>두 블랙홀은 파동을 내보내며 에너지를 잃고 점점 가까워져요. 그럴수록 돌고 도는 속도가 빨라지고 진동수도 올라가요.</p>",
       c:S=>{ const t=tauOf(S.tau), f=fgw(t); return ctl(range("합치기까지 남은 시간","tau",S.tau,0,100,1,dur(t),"0.2초","5 ms")+playBtn("run","돌려 보기",16))+"<p>진동수는 <b>"+fx(f,0)+" Hz</b>, 두 블랙홀은 "+num(sepOf(f))+" km 떨어져 있어요.</p>"; },
       r:"36과 29 태양 질량의 한 쌍을 첫 근사식으로 계산했어요. 합칠 때에 가까울수록 틀려요.",
       legend:SIM,
       scene:S=>{ const t=tauOf(S.tau), f=fgw(t), s=sepOf(f)/6, a=S.t*Math.PI*6, W=[0,1,2].map(k=>({p:ring3(0,0,2,70+k*2600/f),tone:"mute"}));
         return {B:[bh("b1",s/2*Math.cos(a),s/2*Math.sin(a),0,46),bh("b2",-s/2*Math.cos(a),-s/2*Math.sin(a),0,46)],W,L:[tg("t",0,0,50,"합치기 "+dur(t)+" 전",-12)],V:[[-220,-220,0],[220,220,60]]}; }},
      {n:"늘어나는 양",k:"직접 해보기",h:"거리가 거의 변하지 않아요",
       b:"<p>중력파가 지나가면 두 점 사이 거리가 아주 조금 늘었다 줄어요. 2015년 신호의 비율은 약 <b>10⁻²¹</b>이었어요.</p>",
       c:S=>{ const d=1e-21*LENS_[S.l][1]; return ctl(picks("길이를 재는 것","l",LENS_.map(x=>x[0]),S.l))+"<p>길이가 <b>"+sci(d,1)+" m</b> 변해요. "+cmp(d)+"</p>"; },
       r:"지구와 태양 사이 거리가 수소 원자 하나만큼 변하는 정도예요.",
       legend:"늘어난 모습은 보이도록 크게 과장했어요.",
       scene:S=>{ const L=240, B=[{id:"rod",x:-L/2,y:-14,z:0,w:L,d:28,h:16,tone:"acc"},{id:"gh",x:-L/2,y:-14,z:30,w:L*1.12,d:28,h:16,tone:"ghost thin"}];
         return {B,W:[{p:[[-L/2,-46,2],[L/2,-46,2]],tone:"solid",arrow:1,over:1},{p:[[L/2,-46,32],[L*.62,-46,32]],tone:"bad",arrow:1,over:1}],L:[tg("a",0,-46,8,LENS_[S.l][0],-10),tg("b",L*.62,-46,32,"늘어난 양 ΔL",-24,"bad")],V:[[-160,-90,0],[190,70,60]]}; }},
      {n:"레이저 팔",k:"직접 해보기",h:"빛으로 두 팔의 길이를 비교해요",
       b:"<p>L자 모양의 두 팔 끝에 거울이 있어요. 레이저를 둘로 나눠 보냈다가 합치면, 팔 길이 차이가 빛의 밝기 변화로 나타나요.</p>",
       c:S=>ctl(range("물결이 지나가는 순간","ph",S.ph,0,360,10,S.ph+"°","0°","360°"))+"<p>"+(Math.cos(S.ph*Math.PI/180)>.1?"가로 팔이 늘고 세로 팔은 줄어요.":Math.cos(S.ph*Math.PI/180)<-.1?"가로 팔이 줄고 세로 팔은 늘어요.":"두 팔 길이가 같아요.")+"</p>",
       r:"LIGO의 팔은 4 km예요. 빛이 팔 안을 수백 번 오가게 해서 효과를 키워요.",
       legend:"팔의 늘어남은 크게 과장했어요. 실제 변화는 10⁻¹⁸ m쯤이에요.",
       scene:S=>{ const s=Math.cos(S.ph*Math.PI/180), Lx=150*(1+.14*s), Ly=150*(1-.14*s);
         return {B:[{id:"las",x:-190,y:-16,z:0,w:50,d:32,h:30,tone:"dark"},{id:"spl",x:-10,y:-10,z:0,w:20,d:20,h:22,tone:"acc"},{id:"det",x:-16,y:-170,z:0,w:32,d:50,h:30,tone:"sun"},
           arm("ax",14,0,Lx,0,5),arm("ay",0,14,0,Ly,5),{id:"mx",x:Lx,y:-15,z:0,w:8,d:30,h:26,tone:"dark"},{id:"my",x:-15,y:Ly,z:0,w:30,d:8,h:26,tone:"dark"}],
           W:[{p:[[-140,0,12],[Lx,0,12]],tone:"sun"},{p:[[0,0,12],[0,Ly,12]],tone:"sun"},{p:[[0,0,12],[0,-130,12]],tone:"sun",arrow:1}],L:[tg("l",-165,0,38,"레이저",-6),tg("d",0,-145,36,"빛 검출기",-6),tg("x",Lx,0,30,"가로 팔",-14),tg("y",0,Ly,30,"세로 팔",-14)],V:[[-200,-200,0],[230,230,60]]}; }},
      {n:"2015년 신호",k:"직접 해보기",h:"두 곳에 거의 동시에 도착했어요",
       b:"<p>2015년 9월 14일, 미국의 두 LIGO 검출기가 거의 같은 신호를 잡았어요. 두 곳은 3,002 km 떨어져 있어요.</p>",
       c:S=>{ const dt=LAT/c0*1000*Math.cos(S.ang*Math.PI/180); return ctl(range("파동이 오는 방향","ang",S.ang,0,90,1,S.ang+"°","두 곳을 잇는 방향","수직"))+"<p>도착 시각 차이는 <b>"+fx(dt,1)+" ms</b>예요. 실제 신호는 약 7 ms 차이였어요.</p>"; },
       r:"이 발견은 2017년 노벨 물리학상으로 이어졌어요. 두 곳만으로는 하늘의 고리 모양 범위까지만 좁혀져요.",
       legend:"선은 파동의 마루예요. 두 곳을 잇는 거리는 비율을 줄여 그렸어요.",
       scene:S=>{ const a=S.ang*Math.PI/180, d=[Math.cos(a),-Math.sin(a)], A=[-150,-60], Bp=[150,-60], fr=P0=>wr([[P0[0]-130*Math.sin(a),P0[1]-130*Math.cos(a)],[P0[0]+130*Math.sin(a),P0[1]+130*Math.cos(a)]],"sun");
         return {B:[ball("a",A[0],A[1],34,"acc"),ball("b",Bp[0],Bp[1],34,"acc")],W:[fr(A),fr(Bp),wr([[A[0]+20,A[1]],[Bp[0]-20,Bp[1]]],"mute"),wr([[-250,90],[-250+80*d[0],90+80*d[1]]],"acc",1,{over:1})],L:[lab("a",A[0],A[1],"워싱턴주 검출기",56),lab("b",Bp[0],Bp[1],"루이지애나주 검출기",56),lab("w",-250,90,"파동이 오는 방향",30,"mute")],V:[bp(-300,-130),bp(240,150)]}; }},
      {n:"새로 본 우주",k:"직접 해보기",h:"빛으로는 못 보던 것을 봐요",
       b:"<p>합쳐지는 블랙홀 두 개는 스스로 빛을 내지 않아서 망원경에는 보이지 않아요. 중력파로는 신호를 잡을 수 있어요.</p>",
       c:S=>ctl(picks("무엇으로 볼까요?","v",["빛으로 보기","중력파로 보기"],S.v))+"<p>"+(S.v?"소리처럼 점점 빨라지는 신호가 와요.":"별도 빛도 없어 아무것도 안 보여요.")+"</p>",
       r:"2017년 8월에는 두 중성자별의 충돌을 중력파와 빛으로 모두 봤어요. 감마선은 약 1.7초 늦게 왔어요.",
       legend:"오른쪽 화면은 신호가 커지는 모양을 그린 예시예요.",auto:["run",16],
       scene:S=>{ const a=S.t*Math.PI*6, chirp=seq(40,i=>{ const t=i/39; return .5+.5*(.15+.8*t*t)*Math.sin(2*Math.PI*(2+10*t*t)); }), m=part("monitor","mon",190,0,S.v?{data:chirp}:{icon:"eye",c:"#8a99ad"}), s1=bh("b1",-190+22*Math.cos(a),22*Math.sin(a),0,40), s2=bh("b2",-190-22*Math.cos(a),-22*Math.sin(a),0,40);
         return {B:[s1,s2,m],W:[S.v?{p:[[-130,0,40],[110,0,40]],tone:"sun",arrow:1,flow:go2(1.6,"sun",3)}:{p:[[-130,0,40],[110,0,40]],tone:"mute"}],L:[tg("p",-190,0,60,"합쳐지는 블랙홀",-12),under(m,S.v?"중력파 검출기":"망원경")],V:[[-260,-60,0],[260,60,100]]}; }}
    ]};
})();

/* ───────── 기존 gravity에 두 단계 더하기: 구슬과 달 ───────── */
{
  const EPS=50, GMQ=1e6, R0=150, DT=.025, NP=720, LIM=250;
  const vcirc=Math.sqrt(GMQ*R0*R0/Math.pow(R0*R0+EPS*EPS,1.5));
  const H=r=>20-130*70/Math.sqrt(r*r+70*70);                       // 질량 둘레의 휘어진 면(비유)
  // 질량 곁에서 구슬이 굴러가는 길을 실제로 계산해요(누름 적분)
  const orbit=memo(k=>{ let x=R0,y=0,vx=0,vy=k*vcirc; const acc=(x,y)=>{ const d=Math.pow(x*x+y*y+EPS*EPS,1.5); return [-GMQ*x/d,-GMQ*y/d]; }; let [ax,ay]=acc(x,y); const p=[[x,y]];
    for(let i=1;i<NP;i++){ vx+=ax*DT/2; vy+=ay*DT/2; x+=vx*DT; y+=vy*DT; [ax,ay]=acc(x,y); vx+=ax*DT/2; vy+=ay*DT/2; p.push([x,y]); if(Math.hypot(x,y)>LIM) break; }
    const rr=p.map(q=>Math.hypot(...q)); return {p,rmin:Math.min(...rr),rmax:Math.max(...rr),out:rr.at(-1)>LIM-14}; });
  const wayWord=o=>o.out?"너무 빨라서 멀리 휘어 날아가요.":o.rmin<35?"중심 가까이까지 빠져들어요.":o.rmax-o.rmin<18?"거의 둥근 길을 돌아요.":"길쭉한 타원을 그리며 돌아요.";
  const GMM=GME, DMOON=3.844e8, aMoon=GMM/DMOON**2, vMoon=Math.sqrt(GMM/DMOON);
  const len=m=>m<1?fx(m*1000,2)+" mm":m<1000?fx(m,1)+" m":fx(m/1000,1)+" km";
  more(KEEP["gravity"],{init:{sv:.6,q:0,tm:60},acts:{roll:(S,dt)=>{ S.q=(S.q+dt/6)%1; }},
    goals:[["구슬이 도는 길",0],["달이 떨어지는 양",1]],steps:[
    {n:"구슬",k:"직접 해보기",h:"비탈에서 구슬이 굴러요",
     b:"<p>휘어진 격자 위의 구슬은 가장 곧은 길로 굴러요. 가운데 질량의 비탈 때문에 길이 휘어 보여요.</p><p>옆으로 밀어 주는 속도를 바꿔 봐요.</p>",
     c:S=>{ const o=orbit(S.sv); return ctl(range("옆으로 밀어 주는 속도","sv",S.sv,0,1.6,.05,fx(S.sv,2)+"배","0","1.6배")+playBtn("roll","굴려 보기",16))+"<p>"+wayWord(o)+" (1배는 원 궤도)</p>"; },
     r:"구슬 놀이는 비유예요. 실제 시공간은 공간뿐 아니라 시간도 함께 휘어요.",
     legend:"고무판은 비유예요. 노란 선은 구슬이 지나가는 길이에요.",
     hud:S=>{ const o=orbit(S.sv); return [["속도",fx(S.sv,2)+"배"],["가장 가까울 때",fx(o.rmin/R0,2)+"배 거리",1]]; },
     scene:S=>{ const o=orbit(S.sv), i=Math.floor(S.q*(o.p.length-1)), [x,y]=o.p[i], W=[]; const g=[];
       for(let a=-5;a<=5;a++) for(const sw of [0,1]) W.push({p:seq(41,j=>{ const u=a*50, w=(j-20)*12.5, X=sw?w:u, Y=sw?u:w; return [X,Y,H(Math.hypot(X,Y))]; }),tone:"mute"});
       W.push({p:o.p.map(([a,b])=>[a,b,H(Math.hypot(a,b))+3]),tone:"sun"});
       return {B:[part("rel4Ball","mass",0,0,{w:56,d:56,h:56,z:H(0),m:"star",glow:1}),part("rel4Ball","marble",x,y,{w:24,d:24,h:24,z:H(Math.hypot(x,y)),m:"acc"})],W,L:[tg("m",0,0,H(0)+90,"큰 질량",-8),tg("b",x,y,H(Math.hypot(x,y))+34,"구슬",-8)],V:[[-270,-270,-140],[270,270,60]]}; }},
    {n:"달",k:"직접 해보기",h:"달은 계속 지구 쪽으로 떨어져요",
     b:"<p>달은 옆으로 날아가면서 지구 쪽으로 계속 떨어져요. 그래서 곧게 가지 않고 둥글게 돌아요.</p>",
     c:S=>ctl(range("지난 시간","tm",S.tm,1,120,1,S.tm+"초","1초","120초"))+"<p>달은 옆으로 <b>"+len(vMoon*S.tm)+"</b> 가는 동안 지구 쪽으로 <b>"+len(aMoon*S.tm**2/2)+"</b> 떨어져요.</p>",
     r:"달은 지구 반지름의 약 60배 멀리 있어요. 중력은 3,600분의 1이라 1분에 사과가 1초에 떨어지는 만큼 떨어져요.",
     legend:"각도와 떨어지는 거리는 보이도록 크게 과장했어요.",
     hud:S=>[["옆으로 간 거리",len(vMoon*S.tm)],["지구 쪽으로 떨어진 양",len(aMoon*S.tm**2/2),1]],
     scene:S=>{ const R=260, ce=-190, ph=S.tm/120*.55, mp=[ce+R*Math.cos(ph),R*Math.sin(ph)], tp=[ce+R,R*Math.tan(ph)];
       return {B:[ball("earth",ce,0,100,"earth"),ball("moon",mp[0],mp[1],36,"moon"),ball("gh",tp[0],tp[1],28,"ghost")],
         W:[wr(seq(31,i=>[ce+R*Math.cos(i/30*.6),R*Math.sin(i/30*.6)]),"sun"),wr([[ce+R,0],[ce+R,R*Math.tan(.6)]],"mute"),wr([[tp[0],tp[1]],[mp[0],mp[1]]],"bad",1,{over:1})],
         L:[lab("e",ce,0,"지구",-76),lab("m",mp[0],mp[1],"달",-34),lab("g",tp[0]+20,tp[1],"곧장 갔다면",100,"mute"),lab("d",(tp[0]+mp[0])/2,(tp[1]+mp[1])/2,len(aMoon*S.tm**2/2),30,"bad")],V:[bp(-270,-100),bp(110,230)]}; }}
  ]});
}
/* ───────── 기존 hole에 두 단계 더하기: 탈출 속도와 떨어지는 시간 ───────── */
{
  const MASS=[["태양 1개",MS],["태양 10개",10*MS],["400만 태양(우리은하 중심)",4e6*MS],["65억 태양(M87)",6.5e9*MS]];
  const fall=M=>2*rs(M)/(3*c0);                                    // 정지 상태에서 떨어져 지평선→중심까지 자기 시계로 걸리는 시간
  more(KEEP["hole"],{init:{rr:4,bm:0,q2:0},acts:{fall:(S,dt)=>{ S.q2=(S.q2+dt/5)%1; }},
    goals:[["탈출 속도가 c가 되는 곳",0],["지평선 안에서 남은 시간",1]],steps:[
    {n:"탈출 속도",k:"직접 해보기",h:"그 반지름에서 속도가 c예요",
     b:"<p>별을 완전히 벗어나는 속도는 <b>v = √(2GM/r)</b>이에요. 이 식에 r = Rₛ를 넣으면 정확히 빛의 속도 c가 나와요.</p>",
     c:S=>ctl(range("별의 반지름 r","rr",S.rr,1,25,.5,fx(S.rr,1)+" Rₛ","1 Rₛ","25 Rₛ"))+"<p>탈출 속도는 빛의 <b>"+fx(100/Math.sqrt(S.rr),0)+"%</b>예요.</p>",
     r:"지구 표면은 약 11 km/s, 태양 표면은 약 620 km/s예요. 그래서 빛은 벗어날 수 있어요.",
     legend:"점선 원이 Rₛ예요. 위로 향한 화살표 길이가 탈출 속도예요.",
     hud:S=>[["반지름",fx(S.rr,1)+" Rₛ"],["탈출 속도",num(c0/Math.sqrt(S.rr)/1000)+" km/s",1]],
     scene:S=>{ const rp=24*Math.sqrt(S.rr), v=1/Math.sqrt(S.rr), tip=rp+16+110*v;
       return {B:[ball("star",0,0,2*rp,S.rr<=1?"hole":"star",{glow:S.rr>1?1:0})],W:[wr(ringB(0,0,24),"mute"),wr([[0,rp+8],[0,tip]],v>.99?"bad":"sun",1,{over:1})],L:[lab("r",0,0,S.rr<=1?"블랙홀":"별",rp+30),lab("v",0,tip,"탈출 속도",-28,"ok")],V:[bp(-200,-150),bp(200,300)]}; }},
    {n:"떨어지는 시간",k:"직접 해보기",h:"지평선에서 중심까지는 얼마나 걸려요?",
     b:"<p>멀리서 가만히 떨어지기 시작한 사람이 지평선에서 중심까지 가는 데는 자기 시계로 약 <b>2Rₛ/(3c)</b>가 걸려요.</p>",
     c:S=>ctl(picks("블랙홀 질량","bm",MASS.map(x=>x[0]),S.bm)+playBtn("fall","떨어져 보기",16))+"<p>걸리는 시간은 <b>"+dur(fall(MASS[S.bm][1]))+"</b>이에요.</p>",
     r:"먼 곳에서는 지평선에 닿는 순간을 볼 수 없어요. 두 질량은 어림값이에요.",
     legend:"그림의 크기는 비례하지 않아요. 떨어지는 사람은 점으로 그렸어요.",
     hud:S=>[["블랙홀",MASS[S.bm][0]],["남은 시간",dur(fall(MASS[S.bm][1])),1]],
     scene:S=>{ const v=170*(1-S.q2*S.q2); return {B:[ball("bh",0,0,110,"hole",{disc:1}),ball("man",0,v,22,"acc")],W:[wr(ringB(0,0,55),"mute")],L:[lab("h",0,0,"블랙홀",86),lab("p",0,v,"떨어지는 사람",-26)],V:[bp(-170,-150),bp(170,230)]}; }}
  ]});
}
return [TIDE,GRAVCLK,LENS,GRAVWAVE];
})();
