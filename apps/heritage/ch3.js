"use strict";
/* ═════════ 3장 바람을 타고 바다로 ═════════
   새 부품 3개: heritage3Ship(위에서 본 배), heritage3Wind(바람 화살표), heritage3Sea(바다 판) */
ART.heritage3Ship=(w,d,h,o)=>{
  const R=Math.PI/180, hd=o.hd??0, wd=o.wd??0, kind=o.kind||"fa", sa=Math.max(0,o.sa??40), nm=o.nm||1, bl=o.bl??.35, fl=o.fl||0, sh=Math.max(.05,Math.min(1,o.sh??1)), ls=o.ls||1, dim=o.dm?1:0;
  const L=Math.min(w,d)*.8, hh=11, cx=w/2, cy=d/2, wood=dim?MAT.off:MAT.card;
  const U=a=>[Math.cos(a*R),Math.sin(a*R)], F=U(hd), N=U(hd+90), at=(f,s,z)=>[cx+F[0]*f+N[0]*s,cy+F[1]*f+N[1]*s,z];
  const out=[[.5,0],[.37,.12],[-.28,.17],[-.5,.12],[-.5,-.12],[-.28,-.17],[.37,-.12]].map(([f,s])=>[f*L,s*L]);
  let s="";
  out.forEach((a,i)=>{ const b=out[(i+1)%out.length], p=at(a[0],a[1],0), q=at(b[0],b[1],0), mid=at((a[0]+b[0])/2,(a[1]+b[1])/2,0);
    let nx=q[1]-p[1], ny=-(q[0]-p[0]); if(nx*(mid[0]-cx)+ny*(mid[1]-cy)<0){ nx=-nx; ny=-ny; }
    if(nx+ny>1e-6) s+=pg([[p[0],p[1],hh],[q[0],q[1],hh],[q[0],q[1],0],[p[0],p[1],0]],ny>nx?wood[1]:wood[2]); });
  s+=pg(out.map(([f,q])=>at(f,q,hh)),wood[0])+line([at(-.46*L,0,hh),at(.44*L,0,hh)],"rgba(90,60,30,.45)",1.4);
  // 돛: 같은 쪽(바람이 가는 쪽)으로 돌려요
  const lee=a=>Math.cos((a-wd)*R), aft=lee(hd+180+sa)>=lee(hd+180-sa)?hd+180+sa:hd+180-sa, A=U(aft), nA=lee(aft+90)>=lee(aft-90)?U(aft+90):U(aft-90);
  const masts=[[.12],[.26,-.2],[.32,.02,-.28]][nm-1], Ls=L*(kind==="sq"?.62:.5)*[1,.78,.62][nm-1]*ls;
  const Hm=h-hh-4, z0=hh+4, z1=z0+Math.max(6,(Hm-10)*sh), ph=(Hm-10)/8, panels=Math.max(1,Math.round(sh*8));
  const tint=o.sc==="bad"?["#ffc9c0","#f3a99e"]:o.sc==="sun"?["#ffe7a6","#f5d27a"]:dim?["#eceff3","#dde2e8"]:["#fffdf6","#f1ead8"];
  const strips=[]; let rig="";
  masts.forEach(m=>{ const [bx,by]=at(m*L,0,0); rig+=line([[bx,by,hh],[bx,by,hh+Hm]],"#5b3b1f",3.4);
    const pt=[]; for(let j=0;j<=8;j++){ const t=j/8, al=kind==="sq"?(t-.5)*Ls:t*Ls, env=Math.sin(Math.PI*t), off=bl*Ls*.22*env+(fl?(j%2?1:-1)*fl*Ls*.06*env:0); pt.push([bx+A[0]*al+nA[0]*off,by+A[1]*al+nA[1]*off]); }
    for(let j=0;j<8;j++){ const a=pt[j], b=pt[j+1]; let g=pg([[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]],tint[j%2]);
      if(kind==="bt") for(let k=1;k<=panels;k++){ const zz=Math.min(z1,z0+ph*k); g+=line([[a[0],a[1],zz],[b[0],b[1],zz]],"#6b4a2a",1.5); }
      strips.push([a[0]+b[0]+a[1]+b[1],g]); }
    if(kind==="sq") strips.push([1e6,line(pt.map(q=>[q[0],q[1],z1]),"#5b3b1f",3)]); });
  return s+rig+strips.sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join("");
};
ART.heritage3Wind=(w,d,h,o)=>{
  const R=Math.PI/180, a=(o.wd??0)*R, c=Math.cos(a), s=Math.sin(a), k=Math.max(.25,Math.min(1,o.k??1)), L=Math.min(w,d)*.92*(.55+.45*k), cx=w/2, cy=d/2;
  const T=([f,q])=>[cx+f*c-q*s,cy+f*s+q*c,h];
  return pg([[-L/2,-8],[L/2-34,-8],[L/2-34,-24],[L/2,0],[L/2-34,24],[L/2-34,8],[-L/2,8]].map(T),"var(--acc-l)")+[-38,38].map(q=>line([[-L/2+8,q],[L/2-52,q]].map(T),"var(--acc)",3)).join("");
};
ART.heritage3Sea=(w,d,h,o)=>{
  const al=o.al, m=al?[`rgba(207,233,247,${al})`,`rgba(157,203,232,${al})`,`rgba(127,182,220,${al})`]:["#cfe9f7","#9dcbe8","#7fb6dc"]; let s=cube(0,0,0,w,d,h,m);
  for(let i=0;i<Math.floor(w/80);i++) for(let j=0;j<Math.floor(d/70);j++){ const x=38+i*80+(j%2)*40, y=32+j*70; if(x+16<w&&y+6<d) s+=line([[x-14,y,h],[x-5,y-3,h],[x+5,y+3,h],[x+14,y,h]],"rgba(255,255,255,.85)",1.8); }
  return s;
};
SIZE.heritage3Ship=[128,128,96]; SIZE.heritage3Wind=[110,110,4]; SIZE.heritage3Sea=[560,320,6];

/* 세 레슨이 함께 쓰는 도우미는 부품 함수에 붙여 숨겨 둬요 */
ART.heritage3Ship.h=(()=>{
  const R=Math.PI/180;
  // 바람 각(바람 쪽 0°, 뒤쪽 180°)에 따른 배 속도 비율: 예시 값
  const T={fa:[[0,0],[40,0],[45,.3],[60,.55],[90,.85],[120,1],[150,.95],[180,.78]], sq:[[0,0],[60,0],[70,.18],[90,.55],[120,.9],[150,1],[180,1]], bt:[[0,0],[45,0],[50,.25],[60,.5],[90,.85],[120,.95],[150,.9],[180,.7]]};
  const polar=(k,th)=>{ const t=T[k]; for(let i=1;i<t.length;i++) if(th<=t[i][0]){ const [a,b]=t[i-1], [c,e]=t[i]; return b+(e-b)*(th-a)/(c-a); } return t.at(-1)[1]; };
  const f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR"), f2=v=>(Math.round(v*100)/100).toLocaleString("ko-KR",{minimumFractionDigits:2});
  const hm=h=>{ const m=Math.round(h*60), a=Math.floor(m/60), b=m%60; return a?`${a}시간 ${b}분`:`${b}분`; };
  const on6=b=>({...b,z:6});
  const sea=(w=560,d=320,o={})=>part("heritage3Sea","sea",0,0,{w,d,...o});
  const ship=(id,x,y,o={})=>part("heritage3Ship",id,x,y,{z:6,...o});
  const wind=(x,y,o={})=>part("heritage3Wind","wind",x,y,{z:6,...o});
  const trim=th=>Math.max(12,Math.min(90,th/2));
  // 바람 쪽으로 가는 지그재그: xs에서 xe까지, 각 al, 방향 바꾸는 횟수 t
  const zig=(xs,xe,al,t)=>{ const Lx=xs-xe, a=Lx*Math.tan(al*R)/t, p=[[xs,0]]; for(let k=1;k<=t;k++) p.push([xs-Lx*(k-.5)/t,(k%2?1:-1)*a/2]); p.push([xe,0]); return p; };
  const seaFor=p=>sea(560,Math.max(320,Math.round(2*Math.max(...p.map(q=>Math.abs(q[1])))+110)));
  // 옆에서 본 배, 앞에서 본 배: 상자로 만든 단면 그림
  const side=(o={})=>{ const y=-16, zb=6, lean=o.lean||0, sh=Math.max(.12,o.sh??1), top=zb+26+150, mx=z=>lean*(z-zb-26)/150, zs=zb+34, zt=zs+(top-zs-8)*sh;
    return [prism("hull",[[-120,zb+22],[-96,zb],[100,zb],[132,zb+26]],{axis:"y",y,t:32,tone:o.ht||"sun"}),
      rod("mast",[0,zb+26],[lean,top],{y:y+11,t:10,width:8,tone:o.mt||"dark"}),
      prism("sail",[[mx(zs),zs],[-106,zs+6],[mx(zt),zt]],{axis:"y",y:y+14,t:5,tone:o.st||""})]; };
  const front=(phi,sh,o={})=>{ const c=Math.cos(phi*R), s=Math.sin(phi*R), rot=([x,z])=>[x*c+z*s,-x*s+z*c], hull=[[-34,-10],[34,-10],[44,16],[-44,16]].map(rot), dz=6-Math.min(...hull.map(q=>q[1])),
      mv=([x,z])=>{ const q=rot([x,z]); return [q[0],q[1]+dz]; }, hs=Math.max(.04,sh), sail=[[-40,30],[40,30],[40,30+110*hs],[-40,30+110*hs]].map(mv);
    return [prism("hull",hull.map(([x,z])=>[x,z+dz]),{axis:"y",y:-18,t:36,tone:o.ht||"sun"}), rod("mast",mv([0,16]),mv([0,150]),{y:-4,t:8,width:8,tone:o.mt||"dark"}), prism("sail",sail,{axis:"y",y:2,t:4,tone:o.st||""})]; };
  return {R,polar,f1,f2,hm,on6,sea,ship,wind,trim,zig,seaFor,side,front};
})();

/* ═════════ 1. 돛은 바람을 어떻게 받나 ═════════ */
const SAILWIND=(()=>{
  const H=ART.heritage3Ship.h, {f1,R}=H, F=(A,v)=>.6*A*v*v, V6=6;
  const zone=th=>th<45?"바람 정면 구역이라 돛이 펄럭이고 배가 가지 못해요":th<80?"바람 쪽으로 비스듬히 가요. 느려요":th<105?"옆바람이에요. 잘 가요":th<165?"비스듬히 뒤에서 부는 바람이에요. 가장 빨라요":"바로 뒤에서 부는 바람이에요. 꽤 빨라요";
  const net=S=>S.oar*2+[0,1,-1][S.tide];
  return {id:"sail-wind",title:"돛은 바람을 어떻게 받나",sub:"바람이 돛을 밀어 배가 가요. 돛 넓이와 각도가 힘을 정해요.",legend:EX,key:"돛 바람 풍력 양력 돛 넓이 노 조류 풍력 발전",
    init:()=>({step:0,open:60,A:40,v:6,be:45,cm:0,w:6,th:90,oar:1,tide:0}), enter:S=>{}, acts:{},
    goals:[["뒤바람을 받는 돛",0],["돛 넓이와 힘 계산",1],["날개처럼 휘는 돛",2],["바람 세기와 돛 모양",3],["바람과 갈 수 있는 길",4],["바람 없는 날",5],["풍력 발전과 이어 보기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const A=40*S.open/100; return [["돛 넓이",num(A)+"m²",0],["미는 힘",num(F(A,V6))+"N",1]]; }
      if(s===1) return [["돛 넓이",S.A+"m²",0],["바람",S.v+"m/s",0],["미는 힘",num(F(S.A,S.v))+"N",1]];
      if(s===2){ const Fn=864*Math.sin((90-S.be)*R)*(S.cm?1.4:1); return [["앞으로",num(Fn*Math.sin(S.be*R))+"N",1],["옆으로",num(Fn*Math.cos(S.be*R))+"N",0]]; }
      if(s===3) return [["바람",S.w+"m/s",0],["미는 힘",num(F(40,S.w))+"N",1]];
      if(s===4){ const sp=H.polar("fa",S.th)*V6; return [["바람과 이루는 각",S.th+"°",0],["예시 속도",f1(sp)+"노트",1]]; }
      if(s===5) return [["노 젓는 속도",S.oar?"2노트":"0노트",0],["조류",["없음","+1노트","-1노트"][S.tide],0],["합친 속도",f1(net(S))+"노트",1]];
      return [["바람이 2배면","힘 4배",1]]; },
    steps:[
      {n:"돛 펴기",k:"직접 해보기",h:"뒤에서 부는 바람을 받아요",
       b:`<p>큰 천이 바람을 받으면 바람이 천을 밀어요. 천이 배에 매여 있으니 배도 같이 가요. 이 천이 <b>돛</b>이에요.</p>`,
       c:S=>{ const A=40*S.open/100; return ctl(range("돛을 편 정도","open",S.open,0,100,10,S.open+"%","접음","활짝"))+`<p>${S.open?`돛 넓이 ${num(A)}m²가 바람을 받아 <b>${num(F(A,V6))}N</b>의 힘이 나와요.`:"돛을 접으면 바람이 그냥 지나가요. 배는 가만히 있어요."}</p>`; },
       r:`바람 6m/s로 계산한 값이에요. 같은 돛이어도 바람이 세지면 힘이 훨씬 커져요.`,
       scene:S=>{ const A=40*S.open/100, f=F(A,V6), sea=H.sea(), sh=H.ship("s",-30,10,{kind:"sq",hd:0,sa:90,sh:Math.max(.06,S.open/100),bl:S.open?.55:0}), wd=H.wind(-210,-105,{k:.6}), b=H.on6(part("bar","fb",190,10,{w:50,d:50,h:4+f/864*150,m:"sun",grow:1})); return {B:[sea,sh,wd,b],L:[above(sh,S.open?`돛 ${num(A)}m²`:"돛을 접었어요"),above(wd,"바람 6m/s",{tone:"mute"}),above(b,num(f)+"N",{tone:"sun"})],V:[[250,0,160]]}; }},
      {n:"넓이와 힘",k:"직접 해보기",h:"돛이 클수록, 바람이 셀수록 커요",legend:SIM,
       b:`<p>돛이 받는 힘은 어림해서 <b>0.6 × 돛 넓이 × 바람 속도의 제곱</b>(N)이에요. 공기가 돛에 부딪혀 미는 힘이에요.</p>`,
       c:S=>{ const f=F(S.A,S.v); return ctl(range("돛 넓이","A",S.A,10,100,10,S.A+"m²","작게","크게")+range("바람 세기","v",S.v,2,14,1,S.v+"m/s","약함","강함"))+`<p>0.6 × ${S.A} × ${S.v}² = <b>${num(f)}N</b>, 약 ${num(f/9.8)}kg 무게를 매다는 힘이에요. 바람이 두 배면 힘은 <b>네 배</b>예요.</p>`; },
       r:`모양 값을 1로 두고 어림했어요. 실제 힘은 돛 모양과 바람 각도에 따라 달라요.`,
       scene:S=>{ const f=F(S.A,S.v), u=150/(4*f), sea=H.sea(), sh=H.ship("s",-60,10,{kind:"sq",hd:0,sa:90,sh:.3+.7*S.A/100,ls:.7+.3*S.A/100,bl:.5}), B=chart([f,2*f,4*f],{x:20,y:10,sp:120,w:46,d:56,unit:u,id:"fv",lag:60,tone:i=>["acc","sun","bad"][i]}).map(H.on6); return {B:[sea,sh,...B],L:[above(sh,`돛 ${S.A}m², 바람 ${S.v}m/s`),...B.map((b,i)=>above(b,num(f*[1,2,4][i])+"N",{tone:i?"mute":"sun",dy:i===1?-96:-26})),...B.map((b,i)=>under(b,["지금","돛 2배","바람 2배"][i],{tone:"mute"}))],V:[[250,0,150]]}; }},
      {n:"날개 돛",k:"직접 해보기",h:"휜 돛은 날개처럼 당겨요",
       b:`<p>옆바람에도 배는 앞으로 가요. 돛이 날개처럼 살짝 휘면 바람이 휜 면을 따라 흐르며 돛을 끌어당겨요. 이 힘이 <b>양력</b>이에요.</p>`,
       c:S=>{ const Fn=864*Math.sin((90-S.be)*R)*(S.cm?1.4:1), ff=Fn*Math.sin(S.be*R), fs=Fn*Math.cos(S.be*R); return ctl(range("돛과 배 줄이 이루는 각","be",S.be,10,80,5,S.be+"°","모음","폄")+picks("돛 모양","cm",["납작한 판","살짝 휜 돛"],S.cm))+`<p>앞으로 가는 힘 <b>${num(ff)}N</b>, 옆으로 미는 힘 ${num(fs)}N. ${S.be<25?"돛을 너무 모으면 옆으로만 밀려요.":S.be>65?"돛을 너무 펴면 바람이 돛 옆을 스쳐 힘이 작아져요.":"중간쯤에서 앞으로 가는 힘이 가장 커요."}</p>`; },
       r:`옆미끄럼은 길쭉한 배 바닥이 막아 줘요. 휜 돛이 1.4배라는 값은 예시예요.`,
       scene:S=>{ const Fn=864*Math.sin((90-S.be)*R)*(S.cm?1.4:1), ff=Fn*Math.sin(S.be*R), fs=Fn*Math.cos(S.be*R), sea=H.sea(), sh=H.ship("s",0,10,{kind:"fa",hd:270,sa:S.be,bl:S.cm?.7:0}), wd=H.wind(-210,-105,{k:.8}), l1=ff/864*150+14, l2=fs/864*150+14; return {B:[sea,sh,wd],L:[above(wd,"바람",{tone:"mute"}),{id:"ff",x:0,y:10-l1,z:46,dy:-18,text:"앞으로 "+num(ff)+"N",tone:"ok"},{id:"fs",x:l2,y:10,z:46,dy:12,text:"옆으로 "+num(fs)+"N",tone:"mute"}],W:[{p:[[0,10,46],[0,10-l1,46]],tone:"acc",arrow:1,over:1},{p:[[0,10,46],[l2,10,46]],tone:"mute",arrow:1,over:1}],V:[[0,-120,100]]}; }},
      {n:"돛의 배",k:"직접 해보기",h:"바람 세기에 따라 돛이 달라져요",
       b:`<p>바람이 없으면 돛은 축 늘어져요. 바람이 불면 돛이 둥글게 <b>부풀고</b>, 아주 세면 팽팽하게 당겨져요. 바람을 바꿔 보세요.</p>`,
       c:S=>ctl(range("바람 세기","w",S.w,0,20,1,S.w+"m/s","없음","폭풍"))+`<p>${S.w<2?"돛이 처졌어요. 힘이 거의 없어요.":S.w<10?"돛이 부풀어 바람을 가득 받아요.":S.w<15?"돛이 팽팽해졌어요. 힘이 커서 조심해야 해요.":"너무 세요. 이 돛으로는 위험해서 돛을 줄여야 해요."} 힘은 <b>${num(F(40,S.w))}N</b>이에요.</p>`,
       r:`‘센 바람’의 기준은 배와 돛마다 달라요. 돛을 줄이는 법은 다음 레슨에서 봐요.`,
       scene:S=>{ const v=S.w, bl=v<2?.05:v<10?.2+.07*v:.9-(v-10)*.05, sea=H.sea(), sh=H.ship("s",50,10,{kind:"sq",hd:0,sa:90,bl,fl:v<2?1:0,sc:v>=15?"bad":""}), wd=H.wind(-210,-105,{k:.25+.75*v/20}); return {B:[sea,sh,wd],L:[above(sh,v<2?"축 처졌어요":v<10?"부풀었어요":v<15?"팽팽해요":"너무 세요",{tone:v>=15?"bad":""}),above(wd,"바람 "+v+"m/s",{tone:"mute"})],V:[[250,0,100]]}; }},
      {n:"갈 수 있는 길",k:"직접 해보기",h:"바람 방향에 따라 갈 길이 달라져요",
       b:`<p>배는 아무 쪽으로나 가지 못해요. 뱃머리가 바람과 이루는 각에 따라 잘 가는 길과 못 가는 길이 있어요. 각도를 돌려 보세요.</p>`,
       c:S=>{ const sp=H.polar("fa",S.th)*V6; return ctl(range("뱃머리와 바람이 이루는 각","th",S.th,0,180,15,S.th+"°","바람 정면","바람 등짐"))+`<p>${zone(S.th)}. 예시 속도는 <b>${f1(sp)}노트</b>예요.</p>`; },
       r:`속도는 모두 예시 값이에요. 실제로는 배 모양과 돛에 따라 달라지고, 못 가는 구역의 각도도 달라요.`,
       scene:S=>{ const th=S.th, sp=H.polar("fa",th)*V6, hd=180-th, sea=H.sea(), sh=H.ship("s",0,10,{kind:"fa",hd,sa:th<45?0:H.trim(th),fl:th<45?1:0}), wd=H.wind(-210,-105), u=a=>[Math.cos(a*R),Math.sin(a*R)], e1=u(135), e2=u(225); return {B:[sea,sh,wd],L:[above(sh,f1(sp)+"노트",{tone:th<45?"bad":"sun"}),above(wd,"바람",{tone:"mute"}),{id:"nogo",x:-170,y:10,z:8,dy:0,text:"못 가는 구역",tone:"bad"}],W:[{p:[[0,10,8],[210*e1[0],10+210*e1[1],8]],tone:"bad",over:1},{p:[[0,10,8],[210*e2[0],10+210*e2[1],8]],tone:"bad",over:1}],V:[[0,-150,0],[0,170,0]]}; }},
      {n:"바람 없는 날",k:"직접 해보기",h:"바람이 멈추면 노와 조류를 써요",
       b:`<p>바람이 없으면 돛은 힘이 없어요. 이럴 때는 노를 젓거나, 바닷물이 한 방향으로 흐르는 <b>조류</b>를 타고 가요.</p>`,
       c:S=>{ const n=net(S); return ctl(picks("노","oar",["쉬기","젓기"],S.oar)+GAP+picks("조류","tide",["없음","가는 쪽","반대쪽"],S.tide))+`<p>노 ${S.oar*2}노트 + 조류 ${[0,1,-1][S.tide]}노트 = <b>${f1(n)}노트</b>. ${n>1.5?"잘 가요.":n>0?"느리지만 앞으로 가요.":n===0?"제자리에서 흔들려요.":"뒤로 밀려요!"}</p>`; },
       r:`노 2노트와 조류 1노트는 예시예요. 조류는 하루에 두 번쯤 방향이 바뀌어서 때를 맞추면 도움이 돼요.`,
       scene:S=>{ const n=net(S), x=-40+n*45, sea=H.sea(), sh=H.ship("s",x,10,{kind:"sq",hd:0,sa:90,bl:0,fl:1,sh:.9}), tw=S.tide?[-100,120].map((y,i)=>({p:[[-250,y,8],[250,y,8]],tone:"mute",over:1,flow:{...go2(2.4,"acc",3),rev:S.tide===2?1:0}})):[]; return {B:[sea,sh,{id:"start",x:-43,y:-60,z:6,w:6,d:140,h:1,tone:"ghost"}],L:[above(sh,f1(n)+"노트",{tone:n<0?"bad":"sun"}),{id:"cur",x:-210,y:100,z:8,dy:-20,text:S.tide?(S.tide===1?"조류 →":"← 조류"):"조류 없음",tone:"mute"},{id:"st",x:-40,y:90,z:8,dy:-18,text:"출발선",tone:"mute"}],W:tw}; }},
      {n:"풍력",k:"개념",h:"같은 바람의 힘, 다른 쓰임",
       b:`<p>돛이 바람의 힘으로 배를 밀듯이, 풍력 발전기는 바람의 힘으로 날개를 돌려요. 둘 다 바람이 셀수록 힘이 훨씬 커져요.</p><p>바람을 전기로 바꾸는 방법은 power 앱에서 이어서 배워요.</p>`,
       r:`바람의 힘은 속도의 제곱쯤으로 커져요. 그래서 바람 속도를 재는 일이 항해에도 발전에도 중요해요.`,
       scene:()=>{ const sea=H.sea(), sh=H.ship("s",-90,20,{kind:"sq",hd:0,sa:90,bl:.55}), wd=H.wind(-215,-110,{k:.7}), hz=6+150, tw={id:"tw",x:173,y:-7,z:6,w:14,d:14,h:150,tone:"acc",...CYL}, hub={id:"hub",x:170,y:-10,z:hz-6,w:20,d:20,h:12,tone:"dark"}, bl=[90,210,330].map((a,i)=>rod("bl"+i,[180,hz],[180+70*Math.cos(a*R),hz+70*Math.sin(a*R)],{y:-3,t:6,width:10,tone:"sun"})); return {B:[sea,sh,wd,tw,hub,...bl],L:[above(sh,"돛이 밀어요"),{id:"wt",x:180,y:0,z:hz+80,dy:-14,text:"풍력 발전기",tone:"sun"},under(wd,"바람",{tone:"mute"})],V:[[180,0,260]]}; }}
    ]};
})();

/* ═════════ 2. 바람 거슬러 가기 ═════════ */
const TACKING=(()=>{
  const H=ART.heritage3Ship.h, {f1,hm,R}=H, V6=6, NM=1.852, cos=a=>Math.cos(a*R), K40=40;
  const vmgOf=th=>H.polar("fa",th)*V6*cos(th), best=()=>{ let b=45; for(let a=45;a<=90;a+=5) if(vmgOf(a)>vmgOf(b)) b=a; return b; };
  const route=p=>({p:p.map(([x,y])=>[x,y,7]),tone:"sun",over:1}), straight=(a,b)=>({p:[[a,0,7],[b,0,7]],tone:"mute",over:1});
  const goal=()=>part("pack","goal",-215,0,{z:6,w:40,d:36,h:30,m:"sun"});
  const reset=S=>{ S.px=170; S.py=0; S.sg=1; S.mv=0; S.tk=0; S.tm=0; S.msg=0; S.fin=0; S.trail=[[170,0]]; };
  const wedge=(x,y,len=130)=>[135,225].map(a=>({p:[[x,y,8],[x+len*Math.cos(a*R),y+len*Math.sin(a*R),8]],tone:"bad",over:1}));
  const BOAT=[["전통 가로돛 배",70,"sq"],["전통 세로돛 배",55,"fa"],["현대 요트",45,"fa"]];
  const t5=(D,a)=>{ const path=D/cos(a), sp=H.polar("fa",a)*V6; return {path,sp,time:path/NM/sp}; };
  return {id:"tacking",title:"바람 거슬러 가기: 지그재그",sub:"바람 쪽 목적지는 비스듬히 번갈아 가면 닿을 수 있어요.",legend:EX,key:"지그재그 바람 거슬러 beating 방향 바꾸기 요트 각도",
    init:()=>{ const S={step:0,th:0,tp:60,al:45,D:10,a5:60,t6:3,bt:0}; reset(S); return S; }, enter:S=>{ if(S.step===3) reset(S); },
    acts:{ go:S=>{ if(S.fin) return; const hd=(180-S.sg*45)*R, dx=Math.cos(hd)*K40, dy=Math.sin(hd)*K40; if(Math.abs(S.py+dy)>150){ S.msg=1; return; } S.msg=0; S.px+=dx; S.py+=dy; S.mv++; S.tm+=12; if(S.px<=-180){ S.px=-180; S.fin=1; } S.trail.push([S.px,S.py]); },
      tack:S=>{ if(S.fin) return; S.sg=-S.sg; S.tk++; S.tm+=8; S.msg=0; }, reset:S=>reset(S) },
    goals:[["바람 정면으로는 못 가요",0],["비스듬히 가며 다가가기",1],["붙는 각과 길이",2],["키를 돌려 지그재그",3],["걸리는 시간 계산",4],["방향 바꾸는 값",5],["요트와 견주기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const sp=H.polar("fa",S.th)*V6; return [["바람과 이루는 각",S.th+"°",0],["예시 속도",f1(sp)+"노트",0],["목적지 쪽으로",f1(sp*cos(S.th))+"노트",1]]; }
      if(s===1) return [["각도",S.tp+"°",0],["목적지 쪽 속도",f1(vmgOf(S.tp))+"노트",1],["가장 좋은 각",best()+"°",0]];
      if(s===2) return [["붙는 각",S.al+"°",0],["가는 길이",f1(10/cos(S.al))+"km",1],["곧장 거리","10km",0]];
      if(s===3) return [["걸린 시간",num(S.tm)+"분",0],["방향 바꾼 횟수",S.tk+"번",0],["남은 거리",f1(Math.max(0,(S.px+180)/K40))+"km",1]];
      if(s===4){ const r=t5(S.D,S.a5); return [["가는 길이",f1(r.path)+"km",0],["예시 속도",f1(r.sp)+"노트",0],["걸리는 시간",hm(r.time),1]]; }
      if(s===5){ const t=[1,2,3,4,6,8][S.t6], r=t5(10,60); return [["방향 바꾸기",t+"번",0],["길 폭",f1(r.path/t*Math.sin(60*R))+"km",1],["전체 시간",hm(r.time+t*8/60),1]]; }
      const b=BOAT[S.bt]; return [["붙는 각",b[1]+"°",0],["10km 가는 길",f1(10/cos(b[1]))+"km",1]]; },
    steps:[
      {n:"정면은 못 가요",k:"직접 해보기",h:"바람 쪽으로 곧장 가 볼까요?",
       b:`<p>목적지가 바람이 불어오는 쪽에 있어요. 돛은 바람이 밀어야 힘이 나서 <b>바람 정면</b>으로는 갈 수 없어요. 뱃머리를 돌려 보세요.</p>`,
       c:S=>{ const sp=H.polar("fa",S.th)*V6; return ctl(pickN("뱃머리와 바람이 이루는 각","th",[0,20,40,60],S.th,"°"))+`<p>${sp<=0?"돛이 펄럭이기만 하고 배가 <b>서 버렸어요</b>.":`배가 움직여요. 예시 속도 <b>${f1(sp)}노트</b>예요. 목적지와는 비스듬하게 가요.`}</p>`; },
       r:`돛이 펄럭이는 것을 러핑이라고 해요. 바람과 이루는 각이 약 45°보다 작으면 못 가는 것으로 봤어요(예시).`,
       scene:S=>{ const sp=H.polar("fa",S.th)*V6, sea=H.sea(), sh=H.ship("s",150,0,{kind:"fa",hd:180-S.th,sa:sp>0?H.trim(S.th):0,fl:sp>0?0:1}), wd=H.wind(-60,-110); return {B:[sea,sh,wd,goal()],L:[above(sh,sp>0?f1(sp)+"노트":"서 버렸어요",{tone:sp>0?"sun":"bad"}),above(goal(),"목적지",{tone:"mute"}),above(wd,"바람",{tone:"mute"})],W:[straight(110,-190),...wedge(150,0)]}; }},
      {n:"비스듬히",k:"직접 해보기",h:"비스듬히 가도 목적지에 가까워져요",legend:SIM,
       b:`<p>정면은 못 가도 비스듬히는 가요. 이때 <b>목적지 쪽으로 다가가는 속도</b>는 배 속도 × cos(각도)예요. 각도를 바꿔 보세요.</p>`,
       c:S=>{ const sp=H.polar("fa",S.tp)*V6, v=vmgOf(S.tp), bs=best(); return ctl(range("바람과 이루는 각","tp",S.tp,45,90,5,S.tp+"°","45°","90°"))+`<p>${f1(sp)} × cos ${S.tp}° = <b>${f1(v)}노트</b>. ${S.tp===bs?"이 각도가 가장 빨리 다가가요.":`가장 빨리 다가가는 각은 ${bs}° 근처예요.`}</p>`; },
       r:`바람 쪽으로 너무 붙이면 배가 느려져요. 그래서 아슬아슬한 각보다 조금 넓게 가는 게 빠를 때가 많아요.`,
       scene:S=>{ const as=seq(10,i=>45+i*5), B=chart(as.map(vmgOf),{x:-225,y:0,sp:50,w:34,d:56,unit:150/1.8,id:"vm",lag:30,tone:i=>as[i]===S.tp?"sun":as[i]===best()?"acc":""}).map(H.on6), i=(S.tp-45)/5; return {B:[H.sea(560,200),...B],L:[above(B[i],f1(vmgOf(S.tp))+"노트",{tone:"sun"}),under(B[i],S.tp+"°",{tone:"sun"}),...(i>2?[under(B[0],"45°",{tone:"mute"})]:[]),...(i<7?[under(B[9],"90°",{tone:"mute"})]:[])]}; }},
      {n:"좁게 붙기",k:"직접 해보기",h:"더 바람 쪽으로 붙으면 지름길이에요",legend:SIM,
       b:`<p>배가 바람에 가깝게 붙을수록 지그재그가 덜 퍼져요. 바람 쪽으로 10km 가려면 가야 할 길은 <b>10 ÷ cos(각도)</b>km예요.</p>`,
       c:S=>ctl(range("가장 가깝게 붙는 각","al",S.al,30,70,5,S.al+"°","30°","70°"))+`<p>${S.al}°면 길이 <b>${f1(10/cos(S.al))}km</b>예요. 곧장 가는 길의 ${f1(1/cos(S.al))}배예요. ${S.al<=40?"이렇게 붙는 배는 드물어요.":S.al>=60?"각이 넓은 배는 많이 돌아가요.":"이 앱에서는 약 45°를 예시로 써요."}</p>`,
       r:`배마다 붙을 수 있는 각이 달라요. 돛 종류별 차이는 ‘돛의 종류’ 레슨에서 봐요.`,
       scene:S=>{ const p=H.zig(170,-170,S.al,3), sea=H.seaFor(p), sh=H.ship("s",170,0,{kind:"fa",hd:180-S.al,sa:20}); return {B:[sea,sh,goal()],L:[above(sh,"출발"),above(goal(),"목적지",{tone:"mute"}),{id:"len",x:0,y:0,z:8,dy:26,text:`길이 ${f1(10/cos(S.al))}km`,tone:"sun"}],W:[straight(130,-190),route(p)],V:[[0,Math.max(...p.map(q=>q[1]))+40,0],[0,Math.min(...p.map(q=>q[1]))-40,0]]}; }},
      {n:"키 돌리기",k:"직접 해보기",h:"키를 돌려 지그재그로 가요",
       b:`<p>이제 직접 몰아 봐요. <b>나아가기</b>는 1km를 가요. <b>방향 바꾸기</b>는 반대쪽 비스듬한 길로 돌아요. 기슭에 닿지 않게 목적지까지 가요.</p>`,
       c:S=>ctl(act("go","나아가기")+act("tack","방향 바꾸기",1)+act("reset","처음부터",1))+`<p>${S.fin?`도착했어요! 나아가기 ${S.mv}번, 방향 바꾸기 ${S.tk}번, <b>${num(S.tm)}분</b> 걸렸어요.`:S.msg?"기슭이에요! 방향을 바꿔야 해요.":!S.mv&&!S.tk?"정면이 아니라 비스듬히 가야 해요. 나아가기를 눌러 보세요.":`목적지까지 ${f1((S.px+180)/K40)}km 남았어요.`}</p>`,
       r:`방향을 바꿀 때마다 배가 잠깐 서서 속도를 잃어요(예시 8분). 그래서 자주 바꾸면 손해예요.`,
       scene:S=>{ const hd=180-S.sg*45, sea=H.sea(520,300), sh=H.ship("s",S.px,S.py,{kind:"fa",hd,sa:20}), lands=[-168,168].map((y,i)=>part("pad","land"+i,0,y,{w:520,d:36,h:8,m:"green"})); return {B:[sea,...lands,sh,goal()],L:[above(sh,S.fin?"도착!":S.msg?"기슭!":"",{tone:S.fin?"ok":"bad"}),above(goal(),"목적지",{tone:"mute"}),{id:"sh0",x:200,y:-168,z:8,dy:-22,text:"기슭",tone:"mute"},{id:"sh1",x:200,y:168,z:8,dy:-22,text:"기슭",tone:"mute"}].filter(l=>l.text),W:[...(S.trail.length>1?[route(S.trail)]:[]),...wedge(S.px,S.py,110)]}; }},
      {n:"걸리는 시간",k:"직접 해보기",h:"바람 쪽으로 가는 데 얼마나 걸릴까요?",legend:SIM,
       b:`<p>바람 쪽 목적지까지 거리를 정하고 붙는 각을 골라 봐요. 각에 따라 가는 길과 속도가 모두 달라져서 걸리는 시간이 달라요.</p>`,
       c:S=>{ const r=t5(S.D,S.a5), all=[45,60,75].map(a=>t5(S.D,a).time), fast=Math.min(...all)===r.time; return ctl(range("목적지까지 거리","D",S.D,2,20,1,S.D+"km","2km","20km")+GAP+pickN("바람과 이루는 각","a5",[45,60,75],S.a5,"°"))+`<p>${S.a5}°로 가면 길이 ${f1(r.path)}km, 속도 ${f1(r.sp)}노트라서 <b>${hm(r.time)}</b> 걸려요. ${fast?"세 각 가운데 가장 빨라요.":"더 빠른 각이 있어요."}</p>`; },
       r:`숫자는 모두 예시예요. 실제로는 조류와 바람의 변화 때문에 이렇게 딱 맞지 않아요.`,
       scene:S=>{ const p=H.zig(170,-170,S.a5,6), sea=H.seaFor(p), sh=H.ship("s",170,0,{kind:"fa",hd:180-S.a5,sa:20}); return {B:[sea,sh,goal()],L:[above(sh,"출발"),above(goal(),`바람 쪽 ${S.D}km`,{tone:"mute"}),{id:"len",x:0,y:0,z:8,dy:26,text:`길이 ${f1(t5(S.D,S.a5).path)}km`,tone:"sun"}],W:[straight(130,-190),route(p)],V:[[0,Math.max(...p.map(q=>q[1]))+40,0],[0,Math.min(...p.map(q=>q[1]))-40,0]]}; }},
      {n:"방향 바꾸기",k:"직접 해보기",h:"자주 바꾸면 손해, 안 바꾸면 멀리 벗어나요",legend:SIM,
       b:`<p>방향을 바꿀 때 배가 잠깐 멈추고 속도를 되찾아야 해요(예시 8분). 하지만 바꾸는 횟수가 적으면 길 한쪽으로 멀리 벗어나요.</p>`,
       c:S=>{ const t=[1,2,3,4,6,8][S.t6], r=t5(10,60); return ctl(picks("방향 바꾸는 횟수","t6",[1,2,3,4,6,8].map(v=>v+"번"),S.t6))+`<p>가는 시간 ${hm(r.time)} + 방향 바꾸기 ${t}×8분 = <b>${hm(r.time+t*8/60)}</b>. 길 폭은 최대 <b>${f1(r.path/t*Math.sin(60*R))}km</b>예요.</p>`; },
       r:`좁은 물길이나 바위가 있는 바다에서는 자주 바꾸고, 넓은 바다에서는 적게 바꿔요. 숫자는 예시예요.`,
       scene:S=>{ const t=[1,2,3,4,6,8][S.t6], p=H.zig(170,-170,60,t), sea=H.seaFor(p), sh=H.ship("s",170,0,{kind:"fa",hd:120,sa:20}), B=p.slice(1,-1).filter(q=>q[0]<70).map((q,i)=>H.on6(part("bar","k"+i,q[0],q[1],{w:14,d:14,h:12,m:"bad"}))); return {B:[sea,sh,goal(),...B],L:[above(sh,"출발"),above(goal(),"목적지",{tone:"mute"}),{id:"cnt",x:0,y:0,z:8,dy:-26,text:`방향 바꾸기 ${t}번`,tone:"sun"}],W:[straight(130,-190),route(p)],V:[[0,Math.max(...p.map(q=>q[1]))+40,0],[0,Math.min(...p.map(q=>q[1]))-40,0]]}; }},
      {n:"요트",k:"직접 해보기",h:"같은 원리가 요트에도 쓰여요",legend:SIM,
       b:`<p>요트도 바람 쪽으로 갈 때 지그재그로 가요. 배마다 붙을 수 있는 각이 달라서, 각이 좁은 배가 같은 길을 더 짧게 가요.</p>`,
       c:S=>{ const b=BOAT[S.bt]; return ctl(picks("배 종류","bt",BOAT.map(x=>x[0]),S.bt))+`<p>붙을 수 있는 각은 약 <b>${b[1]}°</b>(예시). 바람 쪽으로 10km 가려면 <b>${f1(10/cos(b[1]))}km</b>를 가야 해요.</p>`; },
       r:`현대 요트는 긴 용골과 날개 같은 돛 덕에 더 좁은 각까지 붙어요. 각도는 예시이고 배마다 달라요.`,
       scene:S=>{ const b=BOAT[S.bt], p=H.zig(170,-170,b[1],4), sea=H.seaFor(p), sh=H.ship("s",170,0,{kind:b[2],hd:180-b[1],sa:b[2]==="sq"?55:20}); return {B:[sea,sh,goal()],L:[above(sh,b[0]),above(goal(),"목적지",{tone:"mute"}),{id:"len",x:0,y:0,z:8,dy:26,text:`길이 ${f1(10/cos(b[1]))}km`,tone:"sun"}],W:[straight(130,-190),route(p)],V:[[0,Math.max(...p.map(q=>q[1]))+40,0],[0,Math.min(...p.map(q=>q[1]))-40,0]]}; }}
    ]};
})();

/* ═════════ 3. 돛 줄 당기고 풀기 ═════════ */
const SAILTRIM=(()=>{
  const H=ART.heritage3Ship.h, {f1,f2,R}=H, A0=100, FMAX=8000, HC=8, RM=470400, F=(a,v)=>.6*A0*a/100*v*v;
  const fwd=(ps,be)=>be<ps?Math.sin((ps-be)*R)*Math.sin(be*R):0;
  const heel=(a,v)=>Math.asin(Math.min(.99,F(a,v)*HC/RM))/R;
  const draft=c=>(20+c)/(1.025*.7*20*6); // 20m × 6m 배, 20t + 짐
  const LIM=Math.atan((1.8-draft(20))/3)/R;
  const CAP=[40000,88000,140000], CASE=[[1,1],[.1,.1],[0,0]];
  return {id:"sail-trim",title:"돛 줄 당기고 풀기",sub:"줄로 돛의 각도와 넓이를 바꿔 바람의 힘을 알맞게 받아요.",legend:EX,key:"돛줄 줄이기 흘수 돛대 버팀줄 경사 폭풍 돛 내리기",
    init:()=>({step:0,ps:90,be:45,v2:8,a2:100,v3:12,c4:20,sy:0,v5:10,v6:10,a6:100,pl:0}), enter:S=>{}, acts:{},
    goals:[["돛 줄로 각도 맞추기",0],["센 바람에 돛 줄이기",1],["너무 센 힘의 위험",2],["짐과 흘수",3],["돛대 지키기",4],["배가 기우는 정도",5],["폭풍에서 돛 내리기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const r=fwd(S.ps,S.be)/Math.pow(Math.sin(S.ps/2*R),2); return [["바람이 오는 각",S.ps+"°",0],["가장 좋은 돛 각",S.ps/2+"°",0],["효율",Math.round(r*100)+"%",1]]; }
      if(s===1) return [["돛이 받는 힘",num(F(S.a2,S.v2))+"N",1],["한계",num(FMAX)+"N",0]];
      if(s===2){ const f=F(100,S.v3); return [["바람",S.v3+"m/s",0],["힘",num(f)+"N",1],["한계 대비",Math.round(f/FMAX*100)+"%",1]]; }
      if(s===3){ const T=draft(S.c4); return [["흘수",f2(T)+"m",1],["물 위 높이",f2(1.8-T)+"m",0]]; }
      if(s===4){ const M=F(100,S.v5)*HC; return [["돌리는 힘",num(M)+"N·m",1],["돛대가 버티는 힘",num(CAP[S.sy])+"N·m",0]]; }
      if(s===5) return [["기운 각",f1(heel(S.a6,S.v6))+"°",1],["물 넘는 각","약 "+Math.round(LIM)+"°",0]];
      const f=F(100*CASE[S.pl][0],24); return [["바람","24m/s",0],["돛이 받는 힘",num(f)+"N",1],["기운 각",f1(heel(100*CASE[S.pl][0],24))+"°",1]]; },
    steps:[
      {n:"줄 당기기",k:"직접 해보기",h:"줄을 당기면 돛이 몸을 세워요",legend:SIM,
       b:`<p>돛에 매단 줄을 <b>돛줄</b>이라고 해요. 줄을 당기면 돛이 배 쪽으로 모이고, 풀면 바깥으로 벌어져요. 바람 방향마다 알맞은 각이 달라요.</p>`,
       c:S=>{ const r=fwd(S.ps,S.be)/Math.pow(Math.sin(S.ps/2*R),2); return ctl(pickN("바람이 오는 각","ps",[60,90,135,180],S.ps,"°")+GAP+range("돛 각도","be",S.be,10,90,5,S.be+"°","당김","풂"))+`<p>이 바람에서 가장 좋은 각은 약 <b>${S.ps/2}°</b>예요. 지금은 앞으로 가는 힘을 <b>${Math.round(r*100)}%</b> 얻어요. ${S.be>=S.ps?"돛이 바람과 나란해서 펄럭여요.":""}</p>`; },
       r:`바람 각의 절반쯤에 돛을 두는 건 납작한 판으로 어림한 규칙이에요. 실제 돛은 모양에 따라 조금 달라요.`,
       scene:S=>{ const r=fwd(S.ps,S.be)/Math.pow(Math.sin(S.ps/2*R),2), sea=H.sea(), sh=H.ship("s",-30,10,{kind:"fa",hd:180-S.ps,sa:S.be,fl:S.be>=S.ps?1:0}), wd=H.wind(-215,-105), b=H.on6(part("bar","eff",210,10,{w:50,d:50,h:4+r*140,m:r>.85?"acc":"sun",grow:1})); return {B:[sea,sh,wd,b],L:[above(sh,`돛 ${S.be}°`),above(wd,"바람",{tone:"mute"}),above(b,Math.round(r*100)+"%",{tone:"sun"}),under(b,"효율",{tone:"mute"})],V:[[250,0,150]]}; }},
      {n:"돛 줄이기",k:"직접 해보기",h:"센 바람에는 돛을 줄여요",legend:SIM,
       b:`<p>바람이 세면 돛이 받는 힘이 너무 커져요. 이때 돛 일부를 접어 <b>돛 넓이를 줄여요</b>. 힘이 안전한 한계를 넘지 않게 맞춰 보세요.</p>`,
       c:S=>{ const f=F(S.a2,S.v2), rec=Math.max(10,Math.min(100,Math.floor(FMAX/(.6*A0*S.v2*S.v2)*100/5)*5)); return ctl(range("바람 세기","v2",S.v2,4,24,1,S.v2+"m/s","약함","폭풍")+range("펼친 돛","a2",S.a2,10,100,10,S.a2+"%","조금","전부"))+`<p>힘 ${num(f)}N, 한계 ${num(FMAX)}N. ${f>FMAX?`한계를 <b>넘었어요</b>. ${rec}% 이하로 줄여요.`:"한계 안이라 안전해요."}</p>`; },
       r:`한계 8,000N은 예시예요. 돛대와 줄이 버티는 힘, 배 크기에 따라 달라요.`,
       scene:S=>{ const f=F(S.a2,S.v2), u=150/Math.max(f,FMAX), sea=H.sea(), sh=H.ship("s",-70,10,{kind:"sq",hd:0,sa:90,sh:Math.max(.1,S.a2/100),bl:.5}), wd=H.wind(-215,-105,{k:.3+.7*S.v2/24}), a=H.on6(part("bar","now",110,10,{w:44,d:56,h:4+f*u,m:f>FMAX?"bad":"acc",grow:1})), b=H.on6(part("bar","lim",200,10,{w:44,d:56,h:4+FMAX*u,m:"sun",grow:1})); return {B:[sea,sh,wd,a,b],L:[above(sh,`돛 ${S.a2}%`),above(wd,"바람 "+S.v2+"m/s",{tone:"mute"}),above(a,"지금 "+num(f)+"N",{tone:f>FMAX?"bad":"ok"}),under(b,"한계 "+num(FMAX)+"N",{tone:"sun"})],V:[[260,0,150]]}; }},
      {n:"위험 보기",k:"직접 해보기",h:"너무 세게 받으면 어떻게 될까요?",legend:SIM,
       b:`<p>돛을 줄이지 않고 바람만 세게 해 봐요. 힘이 한계를 넘을수록 돛과 줄, 돛대가 어떻게 되는지 옆에서 살펴봐요.</p>`,
       c:S=>{ const r=Math.round(F(100,S.v3)/FMAX*100); return ctl(pickN("바람 세기","v3",[8,12,16,20,25],S.v3,"m/s"))+`<p>힘 ${num(F(100,S.v3))}N은 한계의 <b>${r}%</b>예요. ${r<=100?"돛대가 곧게 서 있고 줄도 편안해요.":r<=150?"돛대가 휘고 줄이 팽팽해요. 배가 많이 기울어요.":r<=250?"돛이 찢어지고 줄이 끊어질 수 있어요.":"돛대가 부러질 위험이 아주 커요."}</p>`; },
       r:`실제로는 낡은 목재나 젖은 줄처럼 약한 곳이 먼저 끊어져요. 기준 비율은 예시예요.`,
       scene:S=>{ const r=F(100,S.v3)/FMAX, tn=r>1.5?"bad":r>1?"sun":"", B=H.side({lean:Math.min(55,r*22),sh:1,st:tn,mt:r>2.5?"bad":"dark"}); return {B:[H.sea(460,200),...B],L:[{id:"p1",x:-30,y:0,z:190,dy:-12,text:`한계의 ${Math.round(r*100)}%`,tone:r>1?"bad":"ok"},{id:"p2",x:-120,y:0,z:50,dy:30,text:"돛",tone:"mute"}],V:[[0,0,230]]}; }},
      {n:"짐과 흘수",k:"직접 해보기",h:"짐을 실을수록 배가 깊이 잠겨요",legend:SIM,
       b:`<p>배에 짐을 실으면 무거워진 만큼 물을 더 밀어내야 떠요. 그래서 물에 잠기는 깊이, 곧 <b>흘수</b>가 늘어요.</p>`,
       c:S=>{ const T=draft(S.c4); return ctl(range("짐 무게","c4",S.c4,0,60,10,S.c4+"t","빈 배","가득"))+`<p>배 20t + 짐 ${S.c4}t면 흘수 <b>${f2(T)}m</b>, 물 위에 남는 높이 ${f2(1.8-T)}m예요. ${T>.8?"수심 0.8m 갯벌에서는 바닥에 걸려요.":"수심 0.8m 갯벌도 지나가요."}</p>`; },
       r:`물 위에 남는 높이가 낮으면 배가 기울 때 물이 넘기 쉬워요. 길이 20m, 폭 6m 배로 어림했어요.`,
       scene:S=>{ const k=24, T=draft(S.c4), zw=.8*k, zb=zw-T*k, n=Math.round(S.c4/10), hull=prism("hull",[[-72,zb+43],[-52,zb],[52,zb],[72,zb+43]],{axis:"y",y:-40,t:80,tone:T>.8?"bad":"sun"}), pk=seq(n,i=>part("pack","pk"+i,-34+(i%3)*34,0,{z:zb+43+Math.floor(i/3)*20,w:30,d:44,h:20,m:"card"})); return {B:[part("pad","bed",0,0,{z:-6,w:360,d:150,h:6,m:"card"}),part("heritage3Sea","sea",0,0,{w:320,d:120,h:zw,z:0,al:.5}),hull,...pk],L:[{id:"dr",x:120,y:0,z:zw,dy:-4,text:`흘수 ${f2(T)}m`,tone:T>.8?"bad":"sun"},{id:"bd",x:-120,y:0,z:0,dy:34,text:"갯벌 수심 0.8m",tone:"mute"}],V:[[0,0,140]]}; }},
      {n:"돛대 지키기",k:"직접 해보기",h:"버팀줄이 돛대를 붙잡아 줘요",legend:SIM,
       b:`<p>돛대는 바람 힘을 받아 쓰러지려는 막대예요. 돛대 위에서 배 둘레로 묶은 <b>버팀줄</b>이 쓰러지지 않게 붙잡아 줘요.</p>`,
       c:S=>{ const M=F(100,S.v5)*HC, cap=CAP[S.sy]; return ctl(picks("버팀줄","sy",["없음","2줄","4줄"],S.sy)+GAP+range("바람 세기","v5",S.v5,4,24,1,S.v5+"m/s","약함","폭풍"))+`<p>돛대가 버티는 힘 <b>${num(cap)}N·m</b>, 바람이 돌리는 힘 ${num(M)}N·m. ${M>cap?"돛대가 버티지 못해요.":M>cap*.7?"버티지만 여유가 적어요.":"여유 있게 버텨요."}</p>`; },
       r:`돛대 힘은 예시예요. 실제 돛대는 굵기, 나무 종류, 줄 묶는 법에 따라 달라요.`,
       scene:S=>{ const M=F(100,S.v5)*HC, q=M/CAP[S.sy], lean=Math.min(55,q*20), B=H.side({lean,sh:.8,st:q>1?"sun":"",mt:q>1?"bad":"dark"}), top=6+26+150, W=[]; if(S.sy>=1) W.push({p:[[lean,-6,top],[-110,-6,6+22]],tone:"solid",over:1},{p:[[lean,-6,top],[120,-6,6+24]],tone:"solid",over:1}); if(S.sy>=2) W.push({p:[[lean,10,top],[-110,10,6+22]],tone:"solid",over:1},{p:[[lean,10,top],[120,10,6+24]],tone:"solid",over:1}); return {B:[H.sea(460,200),...B],L:[{id:"p1",x:-20,y:0,z:top+10,dy:-14,text:q>1?"버티지 못해요":`${Math.round(q*100)}% 쓰는 중`,tone:q>1?"bad":"ok"}],W,V:[[0,0,230]]}; }},
      {n:"기운 정도",k:"직접 해보기",h:"바람에 배가 얼마나 기울까요?",legend:SIM,
       b:`<p>바람이 돛을 옆으로 밀면 배가 한쪽으로 <b>기울어요</b>. 기울면 스스로 일어서려는 힘이 생겨서 어느 정도에서 균형이 잡혀요.</p>`,
       c:S=>{ const phi=heel(S.a6,S.v6); return ctl(range("바람 세기","v6",S.v6,0,24,1,S.v6+"m/s","없음","폭풍")+range("펼친 돛","a6",S.a6,10,100,10,S.a6+"%","조금","전부"))+`<p>배가 <b>${f1(phi)}°</b> 기울었어요. 물이 넘치기 시작하는 약 ${Math.round(LIM)}°까지 ${phi<LIM*.6?"여유가 있어요.":phi<LIM?"여유가 얼마 없어요.":"물이 넘쳐요!"}</p>`; },
       r:`배 40t과 복원력은 예시로 어림했어요. 실제 기울기는 배 모양과 짐 놓은 곳에 따라 달라요.`,
       scene:S=>{ const phi=heel(S.a6,S.v6), B=H.front(phi,S.a6/100,{st:phi>=LIM?"bad":""}); return {B:[H.sea(380,160),...B,H.wind(-140,-90,{k:.3+.7*S.v6/24})],L:[{id:"p1",x:0,y:0,z:190,dy:-14,text:`${f1(phi)}° 기울어요`,tone:phi>=LIM?"bad":"sun"}],V:[[0,0,220]]}; }},
      {n:"폭풍",k:"직접 해보기",h:"폭풍에서는 큰 돛을 내려요",legend:SIM,
       b:`<p>폭풍이 오면 먼저 돛을 줄이고, 아주 세면 큰 돛을 내려요. 바람이 24m/s로 불 때 어떻게 하면 좋을지 골라 봐요.</p>`,
       c:S=>{ const a=100*CASE[S.pl][0], f=F(a,24), phi=heel(a,24); return ctl(picks("어떻게 할까요?","pl",["돛 활짝","작은 돛만","돛 모두 내림"],S.pl))+`<p>${[`힘 ${num(f)}N으로 ${f1(phi)}° 기울어 물이 넘치고 돛대도 위험해요.`,`힘 ${num(f)}N으로 ${f1(phi)}°만 기울어요. 작은 돛으로 뱃머리를 파도 쪽으로 돌릴 수 있어요.`,"힘은 0N이라 안전해 보여요. 하지만 배를 돌릴 힘이 없어 파도에 옆으로 떠밀릴 수 있어요."][S.pl]}</p>`; },
       r:`실제 대응은 배와 바다마다 달라요. 항구로 피하기, 짐 묶기 같은 준비도 함께 해요.`,
       scene:S=>{ const a=CASE[S.pl][0], phi=heel(100*a,24), B=H.front(phi,Math.max(.04,[1,.2,0][S.pl]),{st:phi>=LIM?"bad":""}); return {B:[H.sea(380,160),...B,H.wind(-140,-90,{k:1})],L:[{id:"p1",x:0,y:0,z:190,dy:-14,text:["돛 활짝","작은 돛만","돛 모두 내림"][S.pl],tone:S.pl===1?"ok":S.pl?"mute":"bad"}],V:[[0,0,220]]}; }}
    ]};
})();

/* ═════════ 4. 돛의 종류 ═════════ */
const RIGTYPE=(()=>{
  const H=ART.heritage3Ship.h, {f1}=H, V6=6, F=(A,v)=>.6*A*v*v;
  const NAMES={sq:"가로돛",fa:"세로돛",bt:"대나무 살 돛"};
  const SEAS=[["넓고 바람이 일정한 바다","sq","먼 바다에는 비슷한 방향의 바람이 오래 불어요. 단순하고 튼튼한 <b>가로돛</b>이 어울려요."],["바람이 자주 바뀌는 연안","fa","바람 방향이 자주 바뀌어요. 돛을 빨리 돌리기 쉬운 <b>세로돛</b>이 어울려요."],["좁은 물길과 강","bt","방향을 자주 바꾸고 돛을 자주 줄여야 해요. 접고 펴기 쉬운 <b>살 돛</b>이 어울려요."]];
  const FX=[["바람","계절에 따라 바람이 크게 바뀌는 바다에서는 그 바람을 잘 받는 돛 모양이 자랐어요."],["물 깊이","갯벌과 얕은 바다가 많은 곳에는 바닥이 평평한 배가 어울려요. 우리나라 서해가 그래요."],["재료","그 지역에서 많이 나는 나무와 섬유로 배와 돛을 만들었어요. 소나무가 많은 우리나라는 소나무 배가 많아요."],["짐","싣는 짐이 쌀이면 넓은 배, 사람이면 빠른 배가 좋아요. 짐에 따라 배 모양이 달라졌어요."]];
  return {id:"rig-type",title:"돛의 종류",sub:"돛은 모양마다 잘 가는 길이 달라요. 가로돛, 세로돛, 대나무 살 돛을 견줘요.",legend:EX,key:"가로돛 세로돛 대나무 살 돛 정크 삼각돛 돛대 한선",
    init:()=>({step:0,a1:180,a2:90,fd:8,nm:1,sea:0,fx:0}), enter:S=>{}, acts:{},
    goals:[["가로돛은 뒤바람에 강해요",0],["세로돛은 앞쪽 바람에도 가요",1],["접고 펴는 살 돛",2],["한국 배의 돛",3],["돛 수와 다루기",4],["바다에 따른 돛",5],["지역마다 다른 배",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["바람이 오는 각",S.a1+"°",0],["예시 속도",f1(H.polar("sq",S.a1)*V6)+"노트",1]];
      if(s===1) return [["세로돛",f1(H.polar("fa",S.a2)*V6)+"노트",1],["가로돛",f1(H.polar("sq",S.a2)*V6)+"노트",0]];
      if(s===2){ const A=60*S.fd/8; return [["펼친 칸",S.fd+" / 8",0],["돛 넓이",num(A)+"m²",0],["힘",num(F(A,10))+"N",1]]; }
      if(s===3) return [["돛대","2개(예시)",0],["돛 모양","가로돛",0]];
      if(s===4) return [["돛 하나의 넓이",f1(90/S.nm)+"m²",0],["돛 하나가 받는 힘",num(F(90/S.nm,10))+"N",1]];
      if(s===5) return [["바다",SEAS[S.sea][0],0],["어울리는 돛",NAMES[SEAS[S.sea][1]],1]];
      return [["고른 까닭",FX[S.fx][0],1]]; },
    steps:[
      {n:"가로돛",k:"직접 해보기",h:"뒤에서 오는 바람에 힘이 세요",
       b:`<p>돛대에 가로로 매단 네모난 돛이 <b>가로돛</b>이에요. 만들기 쉽고 튼튼해요. 바람이 뒤에서 불 때 배를 시원하게 밀어요.</p>`,
       c:S=>{ const sp=H.polar("sq",S.a1)*V6; return ctl(pickN("바람이 오는 각","a1",[60,90,135,180],S.a1,"°"))+`<p>예시 속도 <b>${f1(sp)}노트</b>. ${S.a1>=135?"바람이 뒤에서 오니 돛이 바람을 가득 받아요.":S.a1===90?"옆바람에서는 돛을 비스듬히 돌려야 해서 느려요.":"바람이 앞쪽에서 오면 거의 못 가요."}</p>`; },
       r:`바람이 뒤에서 불 때는 가로돛이 유리해요. 속도는 모두 예시 값이에요.`,
       scene:S=>{ const sp=H.polar("sq",S.a1)*V6, sea=H.sea(), sh=H.ship("s",0,10,{kind:"sq",hd:180-S.a1,sa:sp>0?H.trim(S.a1):90,fl:sp>0?0:1}), wd=H.wind(-215,-105); return {B:[sea,sh,wd],L:[above(sh,sp>0?f1(sp)+"노트":"못 가요",{tone:sp>0?"sun":"bad"}),above(wd,"바람",{tone:"mute"})]}; }},
      {n:"세로돛",k:"직접 해보기",h:"옆바람과 앞쪽 바람에도 가요",
       b:`<p>돛이 배 길이 방향으로 놓인 것이 <b>세로돛</b>이에요. 돛을 좌우로 돌려 쓸 수 있어서 바람이 앞쪽에서 불어도 비스듬히 갈 수 있어요.</p>`,
       c:S=>{ const a=H.polar("fa",S.a2)*V6, b=H.polar("sq",S.a2)*V6; return ctl(pickN("바람이 오는 각","a2",[60,90,135,180],S.a2,"°"))+`<p>세로돛 <b>${f1(a)}노트</b>, 가로돛 ${f1(b)}노트예요. ${S.a2<=90?"세로돛이 더 잘 가요.":S.a2<180?"비슷해요.":"바로 뒤바람은 가로돛이 더 빨라요."}</p>`; },
       r:`삼각돛도 세로돛에 들어가요. 속도는 모두 예시 값이에요.`,
       scene:S=>{ const a=H.polar("fa",S.a2)*V6, b=H.polar("sq",S.a2)*V6, sea=H.sea(620,320), s1=H.ship("a",-120,40,{kind:"fa",hd:180-S.a2,sa:a>0?H.trim(S.a2):0,fl:a>0?0:1}), s2=H.ship("b",130,40,{kind:"sq",hd:180-S.a2,sa:b>0?H.trim(S.a2):90,fl:b>0?0:1,dm:1}), wd=H.wind(-240,-120); return {B:[sea,s1,s2,wd],L:[above(s1,"세로돛 "+f1(a)+"노트",{tone:"sun"}),above(s2,"가로돛 "+f1(b)+"노트",{tone:"mute"}),above(wd,"바람",{tone:"mute"})]}; }},
      {n:"대나무 살",k:"직접 해보기",h:"살 따라 접고 펴는 돛이에요",
       b:`<p>동아시아에는 돛에 대나무 살을 가로로 댄 배가 있어요. 줄 하나로 돛이 <b>병풍처럼</b> 접히고 펴져서 넓이를 쉽게 바꿔요.</p>`,
       c:S=>{ const A=60*S.fd/8; return ctl(range("펴 올린 칸","fd",S.fd,1,8,1,S.fd+" / 8칸","1칸","8칸"))+`<p>돛 넓이 ${num(A)}m². 바람 10m/s에서 힘 <b>${num(F(A,10))}N</b>. ${S.fd<=3?"조금만 펴서 센 바람에 대비해요.":S.fd<8?"바람에 맞춰 칸을 골라요.":"활짝 폈어요."}</p>`; },
       r:`살이 돛을 받쳐 줘서 찢어져도 번지기 어렵다고 알려져 있어요. 이 앱의 숫자는 예시예요.`,
       scene:S=>{ const sea=H.sea(), sh=H.ship("s",30,10,{kind:"bt",hd:0,sa:70,sh:S.fd/8,bl:.3,ls:1.15}), wd=H.wind(-215,-105,{k:.7}); return {B:[sea,sh,wd],L:[above(sh,`${S.fd} / 8칸 폈어요`),above(wd,"바람 10m/s",{tone:"mute"})]}; }},
      {n:"한국 배",k:"개념",h:"한국 전통 배의 돛은 어떻게 생겼을까요",
       b:`<p>옛 한국 배는 네모난 가로돛을 단 모습이 많이 그려져 있어요. 큰 배에는 돛대를 두 개 세운 그림도 있어요. 그림과 복원마다 조금씩 달라요.</p>`,
       r:`돛대 수와 돛 소재는 배마다, 시대마다 달랐다고 알려져 있어요. 여기 그림은 예시예요.`,
       scene:()=>{ const sea=H.sea(), sh=H.ship("s",0,10,{kind:"sq",hd:0,sa:90,nm:2,bl:.5,ls:1.1}), wd=H.wind(-215,-105,{k:.7}); return {B:[sea,sh,wd],L:[above(sh,"돛대 둘, 가로돛(예시)",{tone:"sun"}),under(sh,"한국 전통 배 예시 그림",{tone:"mute"}),above(wd,"바람",{tone:"mute"})]}; }},
      {n:"돛의 수",k:"직접 해보기",h:"돛이 많으면 다루기 쉬워져요",legend:SIM,
       b:`<p>같은 넓이를 돛 하나로 달 수도 있고, 여러 개로 나눠 달 수도 있어요. 나누면 돛 하나가 작아서 줄을 당기기 쉬워요.</p>`,
       c:S=>ctl(pickN("돛대 수","nm",[1,2,3],S.nm,"개"))+`<p>전체 돛 넓이 90m². 돛 하나는 ${f1(90/S.nm)}m²라서 10m/s 바람에서 <b>${num(F(90/S.nm,10))}N</b>을 다뤄요. ${S.nm===1?"돛이 하나라 한꺼번에 돌려야 해요.":"돛을 하나씩 나눠 돌릴 수 있어요."}</p>`,
       r:`돛이 많으면 줄도 많고 손도 더 가요. 그래서 큰 배일수록 돛을 나눈 경우가 많았어요(예시).`,
       scene:S=>{ const sea=H.sea(), sh=H.ship("s",0,10,{kind:"sq",hd:0,sa:90,nm:S.nm,bl:.5}), wd=H.wind(-215,-105,{k:.7}); return {B:[sea,sh,wd],L:[above(sh,`돛 ${S.nm}개, 하나에 ${f1(90/S.nm)}m²`,{tone:"sun"}),above(wd,"바람",{tone:"mute"})]}; }},
      {n:"쓰이는 바다",k:"직접 해보기",h:"바다에 따라 알맞은 돛이 달라요",
       b:`<p>돛마다 잘하는 바다가 달라요. 어떤 바다를 건너는지 고르면, 그 바다에 어울리는 돛이 밝게 나타나요.</p>`,
       c:S=>ctl(picks("어떤 바다?","sea",SEAS.map(s=>s[0]),S.sea))+`<p>${SEAS[S.sea][2]}</p>`,
       r:`실제로는 한 가지 돛만 쓰지 않고 배와 나라마다 섞어 썼어요. 여기서는 큰 흐름만 말해요.`,
       scene:S=>{ const sel=SEAS[S.sea][1], ks=["sq","fa","bt"], B=ks.map((k,i)=>H.ship("r"+i,-200+i*200,20,{kind:k,hd:0,sa:k==="fa"?30:k==="bt"?60:90,dm:k===sel?0:1,bl:.4})); return {B:[H.sea(640,260),...B],L:B.map((b,i)=>above(b,ks[i]===sel?NAMES[ks[i]]+" ★":NAMES[ks[i]],{tone:ks[i]===sel?"sun":"mute"}))}; }},
      {n:"지역 차이",k:"직접 해보기",h:"배 모양이 지역마다 다른 까닭",
       b:`<p>같은 바다 일이라도 지역마다 배가 달라요. 바람, 물 깊이, 구하기 쉬운 나무, 싣는 짐이 달랐기 때문이에요. 하나씩 눌러 봐요.</p>`,
       c:S=>ctl(picks("무엇이 다를까요?","fx",FX.map(f=>f[0]),S.fx))+`<p>${FX[S.fx][1]}</p>`,
       r:`정해진 정답은 없어요. 여러 까닭이 겹쳐서 지역마다 다른 배가 생겼어요.`,
       scene:S=>{ const sea=H.sea(), sh=H.ship("s",-110,10,{kind:S.fx===0?"fa":"sq",hd:0,sa:S.fx===0?30:90,bl:.45}), B=[sea,sh], L=[above(sh,"한 지역의 배")], k=S.fx;
         if(k===0){ B.push(H.wind(60,-60,{k:1}),H.wind(60,70,{k:.5})); L.push({id:"x",x:60,y:5,z:8,dy:-4,text:"바람 모양이 달라요",tone:"sun"}); }
         if(k===1){ B.push(part("pad","l0",150,-120,{w:180,d:50,h:8,m:"green",z:0}),part("pad","l1",150,120,{w:180,d:50,h:8,m:"green",z:0})); L.push({id:"x",x:150,y:0,z:8,dy:-4,text:"얕은 갯벌",tone:"sun"}); }
         if(k===2) { seq(4,i=>B.push(part("pack","lg"+i,100+(i%2)*60,-30+Math.floor(i/2)*60,{z:6,w:50,d:44,h:26,m:"card"}))); L.push({id:"x",x:130,y:0,z:36,dy:-30,text:"가까이서 구한 나무",tone:"sun"}); }
         if(k===3) { seq(4,i=>B.push(part("pack","cg"+i,100+(i%2)*60,-30+Math.floor(i/2)*60,{z:6,w:50,d:44,h:26,m:i%2?"sun":"acc"}))); L.push({id:"x",x:130,y:0,z:36,dy:-30,text:"싣는 짐",tone:"sun"}); }
         return {B,L}; }}
    ]};
})();

/* ═════════ 5. 배는 얼마나 빨라요 ═════════ */
const SHIPSPEED=(()=>{
  const H=ART.heritage3Ship.h, {f1,R}=H, NM=1.852, sp=v=>7*(1-Math.exp(-v/5));
  const RT=[["가까운 섬",150],["먼 항구",800],["바다 건너",1500]];
  return {id:"ship-speed",title:"배는 얼마나 빨라요",sub:"노트와 해리로 속도를 읽고, 하루 거리와 걸리는 날수를 계산해요.",legend:EX,key:"노트 해리 하루 거리 조류 파도 매듭 줄 추측 항법 속도",
    init:()=>({step:0,w:6,kn:4,kn3:4,hr:1,rt:1,kn4:4,h4:24,cu:0,wv:0,kn6:4,dy:10}), enter:S=>{}, acts:{},
    goals:[["바람과 배 속도",0],["노트의 뜻",1],["하루 가는 거리",2],["목적지까지 날수",3],["조류와 파도의 영향",4],["매듭 줄로 속도 재기",5],["느리게 멀리",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["바람",S.w+"m/s",0],["예시 속도",f1(sp(S.w))+"노트",1]];
      if(s===1) return [["속도",S.kn+"노트",0],["한 시간에",f1(S.kn*NM)+"km",1]];
      if(s===2){ const h=[12,24][S.hr], nm=S.kn3*h; return [["하루 거리",num(nm)+"해리",0],["킬로미터",num(nm*NM)+"km",1]]; }
      if(s===3){ const day=S.kn4*NM*S.h4; return [["하루 거리",num(day)+"km",0],["걸리는 날",Math.ceil(RT[S.rt][1]/day)+"일",1]]; }
      if(s===4){ const sw=4*(1-.1*S.wv); return [["물에 대한 속도",f1(sw)+"노트",0],["땅에서 속도",f1(sw+S.cu)+"노트",1]]; }
      if(s===5) return [["28초 동안","매듭 "+S.kn6+"개",1],["속도",S.kn6+"노트",0]];
      return [["항해 날수",S.dy+"일",0],["배가 간 거리",num(4*NM*24*S.dy)+"km",1]]; },
    steps:[
      {n:"바람과 속도",k:"직접 해보기",h:"바람이 세져도 속도에는 한계가 있어요",legend:SIM,
       b:`<p>바람이 세면 배가 빨라져요. 하지만 어느 정도부터는 바람이 더 세져도 속도가 별로 늘지 않아요. 바람을 올려 보세요.</p>`,
       c:S=>ctl(range("바람 세기","w",S.w,0,14,2,S.w+"m/s","없음","강풍"))+`<p>예시 속도는 <b>${f1(sp(S.w))}노트</b>예요. ${S.w>=10?"바람이 더 세져도 속도는 조금만 늘어요.":S.w===0?"바람이 없으면 배도 거의 서 있어요.":"바람이 세질수록 빨라져요."}</p>`,
       r:`긴 배일수록 높은 속도를 낼 수 있어요. 한계 7노트는 예시이고, 배마다 달라요.`,
       scene:S=>{ const vs=seq(8,i=>i*2), B=chart(vs.map(sp),{x:-217,y:0,sp:62,w:40,d:56,unit:150/7,id:"sp",lag:30,tone:i=>vs[i]===S.w?"sun":""}).map(H.on6), i=S.w/2; return {B:[H.sea(560,200),...B],L:[above(B[i],f1(sp(S.w))+"노트",{tone:"sun"}),under(B[i],S.w+"m/s",{tone:"sun"}),...(i>1?[under(B[0],"0",{tone:"mute"})]:[]),...(i<6?[under(B[7],"14",{tone:"mute"})]:[])]}; }},
      {n:"노트의 뜻",k:"직접 해보기",h:"1노트는 1시간에 1해리예요",legend:SIM,
       b:`<p>배의 속도는 <b>노트</b>로 말해요. 1노트는 한 시간에 <b>1해리</b> 가는 빠르기고, 1해리는 1,852m예요(약 1.85km).</p>`,
       c:S=>ctl(range("배 속도","kn",S.kn,1,12,1,S.kn+"노트","1","12"))+`<p>${S.kn}노트는 한 시간에 ${S.kn}해리, 곧 <b>${f1(S.kn*NM)}km</b>예요. 초속으로는 약 ${f1(S.kn*.5144)}m예요.</p>`,
       r:`1해리는 위도 1분(1/60도)에 해당하는 길이쯤이에요. 그래서 바다 지도에 쓰기 편해요.`,
       scene:S=>{ const t=seq(12,i=>H.on6(part("pad","t"+i,-240+i*40,60,{w:36,d:40,h:6,m:i<S.kn?"acc":"pad"}))), sh=H.ship("s",-240+S.kn*40-20,-80,{kind:"sq",hd:0,sa:90,bl:.5}); return {B:[H.sea(620,320),...t,sh],L:[above(sh,`1시간에 ${S.kn}해리`,{tone:"sun"}),under(t[0],"출발",{tone:"mute"}),under(t[11],`${f1(S.kn*NM)}km`,{tone:"sun"})]}; }},
      {n:"하루 거리",k:"직접 해보기",h:"하루에 얼마나 갈까요?",legend:SIM,
       b:`<p>배는 밤에도 달릴 수 있어요. <b>속도 × 시간</b>이 간 거리예요. 하루에 몇 시간 가는지에 따라 하루 거리가 달라져요.</p>`,
       c:S=>{ const h=[12,24][S.hr], nm=S.kn3*h, km=nm*NM; return ctl(range("배 속도","kn3",S.kn3,1,8,1,S.kn3+"노트","1","8")+picks("하루에 가는 시간","hr",["낮에만 12시간","밤낮 24시간"],S.hr))+`<p>${S.kn3}노트 × ${h}시간 = <b>${num(nm)}해리</b>, 약 ${num(km)}km예요. 서울~부산 직선거리(약 325km)의 ${f1(km/325)}배예요.</p>`; },
       r:`쉬지 않고 같은 속도로 간다고 본 값이에요. 바람이 바뀌면 하루 거리도 매일 달라져요.`,
       scene:S=>{ const km=S.kn3*[12,24][S.hr]*NM, B=chart(seq(5,i=>(i+1)*km),{x:-260,y:0,sp:130,w:46,d:56,unit:150/(5*km),id:"dd",lag:60,tone:i=>i===4?"sun":"acc"}).map(H.on6); return {B:[H.sea(640,200),...B],L:[...B.map((b,i)=>above(b,`${num(km*(i+1))}km`,{tone:i===4?"sun":"mute",dy:i%2?-110:-26})),...B.map((b,i)=>under(b,`${i+1}일`,{tone:"mute"}))]}; }},
      {n:"며칠 걸릴까",k:"직접 해보기",h:"목적지까지 며칠 걸릴까요?",legend:SIM,
       b:`<p>거리를 하루 거리로 나누면 날수가 나와요. 소수가 남으면 하루를 더 가니 <b>올림</b>해요.</p>`,
       c:S=>{ const day=S.kn4*NM*S.h4, d=RT[S.rt][1]; return ctl(range("배 속도","kn4",S.kn4,2,8,1,S.kn4+"노트","느림","빠름")+range("하루 가는 시간","h4",S.h4,8,24,4,S.h4+"시간","8","24")+picks("목적지","rt",RT.map(r=>r[0]),S.rt))+`<p>${num(d)} ÷ ${num(day)} = ${f1(d/day)}일, <b>${Math.ceil(d/day)}일</b> 걸려요.</p>`; },
       r:`거리는 예시예요. 실제로는 바람과 항구 들르기 때문에 더 걸려요.`,
       scene:S=>{ const day=S.kn4*NM*S.h4, ds=RT.map(r=>Math.ceil(r[1]/day)), mx=Math.max(...ds), B=chart(ds,{x:-150,y:0,sp:150,w:60,d:56,unit:150/mx,id:"dy",lag:60,tone:i=>i===S.rt?"sun":"acc"}).map(H.on6); return {B:[H.sea(560,200),...B],L:[...B.map((b,i)=>above(b,ds[i]+"일",{tone:i===S.rt?"sun":"mute"})),...B.map((b,i)=>under(b,RT[i][0],{tone:"mute"}))]}; }},
      {n:"조류와 파도",k:"직접 해보기",h:"물이 흐르고 출렁이면 달라져요",legend:SIM,
       b:`<p>배 속도는 <b>물에 대한 속도</b>예요. 조류가 같은 방향으로 흐르면 땅에서 보기에 더 빠르고, 반대면 느려요. 파도가 크면 배도 느려져요.</p>`,
       c:S=>{ const sw=4*(1-.1*S.wv), g=sw+S.cu; return ctl(range("조류","cu",S.cu,-2,2,.5,(S.cu>0?"+":"")+f1(S.cu)+"노트","반대 방향","같은 방향")+range("파도 높이","wv",S.wv,0,4,.5,f1(S.wv)+"m","잔잔","높음"))+`<p>물에 대한 속도 ${f1(sw)}노트 + 조류 ${f1(S.cu)}노트 = 땅에서 <b>${f1(g)}노트</b>예요. 하루(24시간)에 ${num(g*24*NM)}km 가요.</p>`; },
       r:`파도 1m마다 10% 느려진다는 값은 예시예요. 실제로는 파도 방향과 배 크기에 따라 달라요.`,
       scene:S=>{ const sw=4*(1-.1*S.wv), g=sw+S.cu, k=30, x0=-40, sh=H.ship("s",-170,0,{kind:"sq",hd:0,sa:90,bl:.5,sh:.8});
         const a1={p:[[x0,-90,8],[x0+sw*k,-90,8]],tone:"acc",arrow:1,over:1}, a2={p:[[x0+sw*k,-10,8],[x0+sw*k+S.cu*k,-10,8]],tone:"sun",arrow:1,over:1}, a3={p:[[x0,70,8],[x0+g*k,70,8]],tone:"solid",arrow:1,over:1};
         return {B:[H.sea(),sh],L:[above(sh,"물에서 "+f1(sw)+"노트"),{id:"l1",x:x0+sw*k,y:-90,z:8,dy:-22,text:"배 "+f1(sw),tone:"ok"},{id:"l2",x:x0+sw*k+S.cu*k,y:-10,z:8,dy:-22,text:S.cu?"조류 "+(S.cu>0?"+":"")+f1(S.cu):"조류 없음",tone:"sun"},{id:"l3",x:x0+g*k,y:70,z:8,dy:-22,text:"땅에서 "+f1(g),tone:"mute"}],W:[a1,...(S.cu?[a2]:[]),a3]}; }},
      {n:"매듭 줄",k:"직접 해보기",h:"매듭으로 배 속도를 쟀어요",legend:SIM,
       b:`<p>옛날 서양 배에서는 매듭을 일정한 간격으로 묶은 줄을 바다에 풀고, 모래시계가 다 흐를 때까지 풀려 나간 <b>매듭 수</b>를 셌어요.</p>`,
       c:S=>ctl(range("배 속도","kn6",S.kn6,1,10,1,S.kn6+"노트","1","10"))+`<p>모래시계 28초 동안 줄이 ${f1(S.kn6*.5144*28)}m 풀려요. 매듭 사이가 약 14.4m라서 <b>${S.kn6}개</b>가 지나가요.</p>`,
       r:`그래서 속도 단위를 노트(매듭)라고 불러요. 속도 × 시간으로 거리를 얻는 일은 4장 ‘추측 항법’으로 이어져요.`,
       scene:S=>{ const n=S.kn6, kx=i=>9-24*(i+1), kn=seq(n,i=>H.on6(part("bar","kn"+i,kx(i),0,{w:10,d:10,h:12,m:"sun"}))), sh=H.ship("s",60,0,{kind:"sq",hd:0,sa:90,bl:.5,sh:.7}), ck=part("clock","glass",200,-100,{z:6,t:28/60}); return {B:[H.sea(),sh,ck,...kn],L:[above(sh,S.kn6+"노트"),under(ck,"모래시계 28초",{tone:"mute"}),{id:"kc",x:kx(n-1),y:0,z:18,dy:-22,text:`매듭 ${n}개`,tone:"sun"}],W:[{p:[[9,0,8],[kx(n-1)-12,0,8]],tone:"solid",over:1}]}; }},
      {n:"느리게 멀리",k:"직접 해보기",h:"천천히 가도 쉬지 않으면 멀리 가요",legend:SIM,
       b:`<p>4노트는 자전거보다 느려요. 하지만 바람만 있으면 밤낮으로 쉬지 않고 가요. 날수를 늘려 걷는 사람과 견줘 봐요.</p>`,
       c:S=>{ const ship=4*NM*24*S.dy, walk=40*S.dy; return ctl(range("항해 날수","dy",S.dy,1,30,1,S.dy+"일","1일","30일"))+`<p>배 ${num(ship)}km, 걷는 사람 ${num(walk)}km. 배가 <b>${f1(ship/walk)}배</b> 멀리 가요.</p>`; },
       r:`4노트로 쉬지 않고 간다고 본 값이에요. 걷는 사람은 하루 40km로 봤어요. 실제 항해는 더 걸려요.`,
       scene:S=>{ const ship=4*NM*24*S.dy, walk=40*S.dy, u=150/5334, a=H.on6(part("bar","bs",-110,0,{w:70,d:56,h:Math.max(4,ship*u),m:"acc",grow:1})), b=H.on6(part("bar","bw",110,0,{w:70,d:56,h:Math.max(4,walk*u),m:"sun",grow:1})); return {B:[H.sea(460,200),a,b],L:[above(a,"배 "+num(ship)+"km",{tone:"ok"}),above(b,"걷는 사람 "+num(walk)+"km",{tone:"sun"}),under(a,"4노트, 밤낮",{tone:"mute"}),under(b,"하루 40km",{tone:"mute"})]}; }}
    ]};
})();
