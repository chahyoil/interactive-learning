"use strict";
/* ═════════ 2장 반도체 ═════════
   기존 diode, mosfet에 단계를 잇고, LEDS, BJT, SENSOR를 새로 만들어요. 계산 도우미를 함께 쓰려고 한 함수 안에 모두 넣었어요. */
const [LEDS,BJT,SENSOR]=(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), f=(v,k=2)=>(+v.toFixed(k)).toLocaleString("ko-KR",{maximumFractionDigits:k});
  const ohm=r=>r>=1000?f(r/1000,1)+" kΩ":f(r,0)+" Ω", mA=i=>i>=1?f(i,1)+" A":i>=.0995?f(i*1e3,0)+" mA":f(i*1e3,1)+" mA";
  // 전선: 바닥 위의 점들 [x,y]. 전류가 클수록 짐이 빨리 흘러요
  const wire=(a,flow,o={})=>({p:a.map(q=>[q[0],q[1],q[2]??2]),tone:"road",flow,...o});
  const run=(i,full,t="sun",n=5)=>i>full*.004?{n,dur:clamp(2.4*Math.sqrt(full/i),1.2,12),tone:t}:null;
  const COLORS=Object.keys(BAND), bandsOf=r=>{ const e=Math.floor(Math.log10(r)+1e-9)-1, two=Math.round(r/10**e); return [COLORS[Math.floor(two/10)],COLORS[two%10],COLORS[e],"금색"]; };
  const E12=[10,12,15,18,22,27,33,39,47,56,68,82], upR=r=>{ for(let e=0;e<7;e++) for(const k of E12) if(k*10**e>=r-1e-6) return k*10**e; };
  const res=(id,x,y,o={})=>part("resistor",id,x,y,{z:-18,...o}); // 다리가 바닥의 전선 높이에 오게
  const roof=(b,t,o={})=>above(b,t,{dy:-(b.w+b.d)/4-22,...o}); // 납작한 부품 위 이름표
  const hotM=t=>t>150?"bad":t>85?"sun":"navy";

  /* ───── 이 장에서 새로 그린 부품 ───── */
  const lie=(xa,xb,y,z,r,c,end)=>{ const q=(x,t)=>P(x,y+Math.cos(t)*r,z+Math.sin(t)*r), A=[], E=[]; for(let i=0;i<=10;i++) A.push(q(xa,Math.PI*(1.02-i*.116))); for(let i=10;i>=0;i--) A.push(q(xb,Math.PI*(1.02-i*.116))); for(let i=0;i<24;i++) E.push(q(xb,i*Math.PI/12)); return `<polygon points="${pts(A)}" style="fill:${c}"/><polygon points="${pts(E)}" style="fill:${end||c}"/>`; };
  // 누운 원통 부품. kind: diode | zener | cell(전지), flip이면 줄무늬(또는 +)가 왼쪽
  ART.circuit2Axial=(w,d,h,o)=>{ const y=d/2, z=h/2, r=h*.42, cell=o.kind==="cell", a=cell?6:w*.24, b=cell?w-6:w*.76, L=b-a;
    if(cell){ const nub=lie(o.flip?0:b,o.flip?a:w,y,z,r*.34,"#c3ccd6","#dfe6ee"), cap=o.flip?[a,a+L*.3]:[b-L*.3,b]; let s=o.flip?nub:""; s+=lie(a,b,y,z,r,"#35445f",o.flip?"#93a3b6":"#f6c667")+lie(cap[0],cap[1],y,z,r,"var(--sun)",o.flip?"var(--sun)":"#f6c667"); if(o.flip) s+=lie(cap[1],b,y,z,r,"#35445f","#93a3b6"); return s+(o.flip?"":nub)+word("+","F",(cap[0]+cap[1])/2,y+r*.8,z+r*.3,h*.42,"#23211d")+word("−","F",o.flip?b-L*.15:a+L*.15,y+r*.8,z+r*.3,h*.42,"#fff"); }
    const c=o.kind==="zener"?"#e08a4c":"#39414f", k=o.kind==="zener"?"#23211d":"#e6ecf3", s0=o.flip?a+L*.12:b-L*.24;
    return wireLeg([[0,y,z],[a,y,z]])+lie(a,b,y,z,r,c,o.kind==="zener"?"#c06c33":"#252c38")+lie(s0,s0+L*.13,y,z,r,k,k)+lie(s0+L*.13,b,y,z,r,c,o.kind==="zener"?"#c06c33":"#252c38")+wireLeg([[b,y,z],[w,y,z]]); };
  // 느끼는 부품. kind: ldr(빛) | ntc(온도) | button(버튼, on이면 눌림) | sonar(초음파)
  ART.circuit2Sense=(w,d,h,o)=>{ const x=w/2, y=d/2;
    if(o.kind==="button"){ const t=o.on?h*.12:h*.34; return cube(0,0,0,w,d,h*.42,MAT.navy)+cube(3,3,h*.42,w-6,d-6,h*.08,MAT.steel)+[[8,8],[w-8,8],[8,d-8],[w-8,d-8]].map(([a,b])=>disc(a,b,h*.5,3,"#6b7787",NOL)).join("")+cyl(x,y,h*.5,w*.27,t,MAT.bad); }
    if(o.kind==="sonar"){ let s=cube(0,0,0,w*.3,d,h,MAT.teal); for(const k of [.26,.74]) s+=lie(w*.3,w*.92,d*k,h*.54,h*.36,"#aab6c4","#eef3f8")+lie(w*.9,w*.93,d*k,h*.54,h*.27,"#35445f","#35445f"); return s; }
    const face=(yy,r,c,oo="")=>pg(seq(28,i=>[x+Math.cos(i*Math.PI/14)*r,yy,h*.66+Math.sin(i*Math.PI/14)*r]),c,oo), r=h*.31, legs=wireLeg([[x-w*.16,y,0],[x-w*.16,y,h*.42]])+wireLeg([[x+w*.16,y,0],[x+w*.16,y,h*.42]]);
    if(o.kind==="ntc") return legs+glow(x,y,h*.66,r*.8,"#ff7a4d",o.hot||0)+face(y-7,r*.78,"#23303d")+face(y+7,r*.78,o.hot>.6?"#c9543a":"#3f5f7a")+face(y+7,r*.3,"rgba(255,255,255,.35)",NOL);
    const Y=y+6, zig=seq(9,i=>[x+(i%2?1:-1)*r*.52,Y,h*.66+r*(.66-i*.165)]); return legs+face(y-6,r,"#b98a4a")+face(Y,r,"#f3dcae")+line(zig,"#c2452f",3.6)+line([[x-r*.52,Y,h*.66+r*.66],[x-r*.16,Y,h*.66+r*.9]],"#c2452f",3.6); };
  // 빛. kind: street(가로등, b 밝기) | ledbulb(LED 전구) | paper(빛이 닿은 종이, c 색) | chip(흰 LED 속, c 나오는 빛, u 노란 가루 양) | trail(흔들린 LED 자국, n개, u 켜진 비율)
  ART.circuit2Light=(w,d,h,o)=>{ const x=w/2, y=d/2;
    if(o.kind==="paper") return cube(0,0,0,w,d,h,MAT.white)+disc(x,y,h,w*.4,o.c,NOL)+disc(x,y,h,w*.4,"none",'class="k"');
    if(o.kind==="trail"){ let s=cube(0,0,0,w,d,h,MAT.navy); for(let i=0;i<o.n;i++) s+=onT(i*w/o.n,d*.3,Math.max(1.5,w/o.n*o.u),d*.4,h,"#ff8a7a"); return s; }
    if(o.kind==="chip"){ const [a,b]=P(x,y,h*.34), R=w*.4, rx=R*RX, ry=R*RY; let s=cube(0,0,0,w,d,h*.34,MAT.white)+disc(x,y,h*.34,R,"#cfd9e4")+cube(x-17,y-17,h*.34,34,34,13,["#a9c8ff","#3f77e8","#2a55b0"]); s=glow(x,y,h*.7,R,o.c,.8)+s+`<path d="M${(a-rx).toFixed(1)} ${b.toFixed(1)}A${rx.toFixed(1)} ${(rx*.95).toFixed(1)} 0 0 1 ${(a+rx).toFixed(1)} ${b.toFixed(1)}A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${(a-rx).toFixed(1)} ${b.toFixed(1)}Z" style="fill:${o.c};fill-opacity:.36"/>`; const r=rng(4); for(let i=0;i<Math.round(o.u*46);i++){ const t=Math.PI*(.08+.84*r()), k=Math.sqrt(r())*.82; s+=`<circle class="n" cx="${(a+Math.cos(t)*rx*k).toFixed(1)}" cy="${(b-Math.sin(t)*rx*.85*k).toFixed(1)}" r="3.4" style="fill:#f0b921"/>`; } return s; }
    if(o.kind==="ledbulb"){ const [a,q]=P(x,y,h*.7), r=h*.24; return cyl(x,y,0,w*.3,h*.1,MAT.navy)+cyl(x,y,h*.1,w*.2,h*.16,MAT.steel)+glow(x,y,h*.68,h*.3,"#ffcf4d",1)+`<path d="M${(a-w*.24).toFixed(1)} ${(q+h*.44).toFixed(1)}L${(a-r).toFixed(1)} ${(q+h*.1).toFixed(1)}H${(a+r).toFixed(1)}L${(a+w*.24).toFixed(1)} ${(q+h*.44).toFixed(1)}Q${a.toFixed(1)} ${(q+h*.52).toFixed(1)} ${(a-w*.24).toFixed(1)} ${(q+h*.44).toFixed(1)}Z" style="fill:#e6ecf3"/><path d="M${(a-r).toFixed(1)} ${(q+h*.1).toFixed(1)}C${(a-r*1.5).toFixed(1)} ${(q-h*.32).toFixed(1)} ${(a+r*1.5).toFixed(1)} ${(q-h*.32).toFixed(1)} ${(a+r).toFixed(1)} ${(q+h*.1).toFixed(1)}Q${a.toFixed(1)} ${(q+h*.17).toFixed(1)} ${(a-r).toFixed(1)} ${(q+h*.1).toFixed(1)}Z" style="fill:#fff6d2"/>`; }
    const b=o.b??0, top=h*.9; let s=cyl(x,y,0,11,8,MAT.steel)+line([[x,y,8],[x,y,top],[x,y+d*.36,h]],"var(--line-art)",9)+line([[x,y,8],[x,y,top],[x,y+d*.36,h]],"#8fa0b3",6); s+=glow(x,y+d*.44,h-14,26,"#ffcf4d",b)+(b>0?pg([[x-9,y+d*.36,h-10],[x+9,y+d*.36,h-10],[x+44,y+d*.36+30,0],[x-44,y+d*.36+30,0]],`rgba(255,207,77,${.26*b})`,NOL):"")+cube(x-12,y+d*.3,h-9,24,34,9,MAT.navy)+onF(x-9,h-13,18,5,y+d*.3+34,b>0?"#ffe28a":"#8c949f"); return s; };
  Object.assign(SIZE,{circuit2Axial:[130,38,38],circuit2Sense:[60,48,100],circuit2Light:[90,110,170]});

  /* ═════════ 기존 레슨 잇기: 다이오드 ═════════ */
  { const GV=[0,.7,.3], VB=6, IL=.5, zen=v=>{ const open=v*1000/1220, on=open>5.1, out=on?5.1:open, il=out/1000, iz=on?(v-5.1)/220-il:0; return {out,on,il,iz}; };
    more(KEEP["diode"],{init:{gd:1,back:0,vin:9},goals:[["거꾸로 꽂아도 지키기",0],["넘치는 전압 잘라 내기",1]],steps:[
      {n:"거꾸로",k:"직접 해보기",h:"전지를 거꾸로 끼웠어요",legend:SIM,
       b:`<p>장난감에 전지를 거꾸로 끼우면 칩에 전압이 반대로 걸려요. 전선 가운데에 다이오드를 하나 넣어 막아 볼까요?</p>`,
       c:S=>ctl(picks("지키는 부품","gd",["없음","보통 0.7 V","쇼트키 0.3 V"],S.gd)+GAP+picks("전지","back",["바로","거꾸로"],S.back))+`<p>${S.back?(S.gd?"다이오드가 길을 막아서 전류가 거의 흐르지 않아요. <b>칩은 무사해요.</b>":"전류가 반대로 밀려들어요. <b>칩이 망가질 수 있어요.</b>"):S.gd?`${VB} V에서 ${GV[S.gd]} V를 뺀 <b>${f(VB-GV[S.gd])} V</b>가 가요. 다이오드에서 ${f(GV[S.gd]*IL)} W가 열로 나가요.`:"6 V가 그대로 가요. 하지만 거꾸로 끼웠을 때 막을 것이 없어요."}</p>`,
       r:`쇼트키 다이오드는 금속과 반도체를 맞붙여서 잃는 전압이 작아요. 대신 거꾸로 새는 전류는 더 많아요.`,
       hud:S=>[["칩이 받는 전압",S.back?(S.gd?"거의 0 V":"−6 V"):f(VB-GV[S.gd])+" V",1],["전류",S.back&&S.gd?"거의 0":S.back?"거꾸로":"0.5 A",0]],
       scene:S=>{ const dead=S.back&&!S.gd, stop=S.back&&S.gd, c=part("circuit2Axial","cell",-190,-70,{kind:"cell",flip:S.back,w:134,d:52,h:52,z:-24}), g=S.gd?part("circuit2Axial","guard",10,-70,{kind:"diode",z:-17}):null, u=part("ic","toy",205,15,{m:dead?"bad":stop?"off":"green",icon:dead?"x":stop?"play":"star",w:120,d:80,h:40});
         return {B:[c,...(g?[g]:[]),u],L:[under(c,S.back?"거꾸로 낀 전지":"전지 6 V",{tone:S.back?"bad":"mute"}),...(g?[above(g,S.back?"막힘":`−${GV[S.gd]} V`,{tone:S.back?"ok":""})]:[]),roof(u,dead?"망가짐":stop?"꺼졌지만 무사":`${f(VB-GV[S.gd])} V`,{tone:dead?"bad":"ok"}),under(u,"장난감 칩")],
           W:[wire([[-120,-70],[205,-70],[205,100],[-285,100],[-285,-70],[-262,-70]],stop?null:{n:6,dur:dead?3:5,tone:dead?"bad":"sun",rev:dead?1:0})]}; }},
      {n:"제너",k:"직접 해보기",h:"정한 전압을 넘으면 새게 해요",legend:SIM,
       b:`<p>거꾸로 건 전압이 어느 값을 넘으면 다이오드도 길을 열어요. 이 값을 일부러 맞춘 것이 <b>제너 다이오드</b>예요. 이 부품은 5.1 V예요.</p>`,
       c:S=>{ const z=zen(S.vin); return ctl(range("전원 전압","vin",S.vin,3,12,.5,f(S.vin,1)+" V","3 V","12 V"))+`<p>${z.on?`넘치는 만큼 제너가 <b>${mA(z.iz)}</b>를 옆길로 흘려보내요. 칩은 5.1 V 근처를 지켜요.`:`아직 5.1 V에 못 미쳐서 제너가 닫혀 있어요. 전원이 낮으면 칩의 전압도 낮아요.`}</p>`; },
       r:`옆길로 보낸 전류는 열이 돼요. 그래서 적은 전류로 기준 전압을 만들거나, 튀는 전압을 막는 데 주로 써요.`,
       hud:S=>{ const z=zen(S.vin); return [["칩이 받는 전압",f(z.out,1)+" V",1],["제너 전류",mA(z.iz),0],["제너의 열",f(z.iz*5.1*1000,0)+" mW",0]]; },
       scene:S=>{ const z=zen(S.vin), k=part("knob","vin",-255,0,{t:(S.vin-3)/9,w:72,d:72,h:56}), r=res("rs",-115,0,{bands:bandsOf(220)}), q=part("circuit2Axial","guard",125,-85,{kind:"zener",flip:1,z:-17}), u=part("ic","toy",125,85,{m:"green",icon:"star",w:104,d:62});
         return {B:[k,r,q,u],L:[above(k,`전원 ${f(S.vin,1)} V`),under(r,"220 Ω"),above(q,z.on?`새는 길 ${mA(z.iz)}`:"닫힘",{tone:z.on?"sun":"mute"}),under(u,`칩 ${f(z.out,1)} V`,{tone:"ok"})],
           W:[wire([[-215,0],[20,0]],run(z.il+z.iz,.03,"sun",3)),wire([[20,0],[20,-85],[225,-85],[225,85]],run(z.iz,.03,"bad",3)),wire([[20,0],[20,85],[225,85]],run(z.il,.03,"sun",3)),wire([[225,85],[225,165],[-255,165],[-255,42]],run(z.il+z.iz,.03,"sun",5))]}; }}
    ]});
  }

  /* ═════════ 기존 레슨 잇기: 모스펫 ═════════ */
  { const VG=[2.5,3.3,5,10], ron=S=>.01+.1/(VG[S.vg]-2), heat=S=>S.am**2*ron(S), tj=S=>25+62*heat(S);
    const DR=[["칩의 핀",.02],["구동 칩",1]], FQ=[1e3,1e4,2e4,1e5], tsw=S=>20e-9/DR[S.dr][1], psw=S=>12*3*tsw(S)*FQ[S.fq], tm=t=>t>=1e-6?f(t*1e6,1)+" µs":f(t*1e9,0)+" ns", hz=v=>v>=1000?f(v/1000,0)+" kHz":f(v,0)+" Hz";
    const HB=[[1,0,0,1],[0,1,1,0],[0,0,0,0],[1,0,1,0]];
    more(KEEP["mosfet"],{init:{vg:1,am:3,dr:0,fq:2,hb:0,rot:0},
      acts:{turn:(S,dt)=>{ const d=S.hb===0?1:S.hb===1?-1:0; S.rot=(S.rot+d*dt*5)%(2*Math.PI); return d?undefined:false; }},
      goals:[["활짝 열어야 덜 뜨거워요",0],["빨리 켜고 끄기",1],["네 개로 모터 방향 바꾸기",2]],steps:[
      {n:"켜진 저항",k:"직접 해보기",h:"덜 열린 문은 뜨거워져요",legend:SIM,
       b:`<p>통로가 열려도 저항이 조금 남아요. 문턱인 2 V를 겨우 넘기면 이 저항이 커서 <b>전류² × 저항</b>만큼 뜨거워져요.</p>`,
       c:S=>{ const t=tj(S); return ctl(picks("게이트 전압","vg",VG.map(v=>v+" V"),S.vg)+GAP+range("모터 전류","am",S.am,1,5,.5,f(S.am,1)+" A","1 A","5 A"))+`<p>${f(S.am,1)}² × ${f(ron(S),3)} Ω = <b>${f(heat(S))} W</b>예요. ${t>150?"이대로면 식을 새 없이 타 버려요. 게이트 전압을 높이세요.":t>85?"만지면 델 만큼 뜨거워요. 오래 쓰기에는 불안해요.":"방열판 없이도 견딜 만해요."}</p>`; },
       r:`설명서에서 R<sub>DS(on)</sub>을 찾고, 그 값을 몇 V에서 쟀는지 꼭 같이 봐요.`,
       hud:S=>[["통로 저항",f(ron(S)*1000,0)+" mΩ",0],["열",f(heat(S))+" W",0],["짐작한 온도",tj(S)>150?"150 °C 넘음":f(tj(S),0)+" °C",1]],
       scene:S=>{ const t=tj(S), b=part("battery","supply",-235,0), m=part("motor","mo",-20,-115,{rot:.4}), q=part("tr","fet",190,0,{tab:1,text:"MOS",m:hotM(t),w:76,d:52,h:112}), g=part("ic","pin",0,40,{text:"칩",w:90,d:60}), h=part("bar","heat",300,-60,{w:36,d:36,h:clamp(t,25,170)*.9,m:t>150?"bad":t>85?"sun":"green",grow:1});
         return {B:[b,m,q,g,h],L:[under(b,"12 V"),above(m,`${f(S.am,1)} A`),above(h,t>150?"타요!":f(t,0)+" °C",{tone:t>150?"bad":t>85?"sun":"ok"}),under(g,`게이트 ${VG[S.vg]} V`)],
           W:[wire([[-235,-34],[-235,-115],[190,-115],[190,-30]],run(S.am,5)),wire([[190,30],[190,140],[-235,140],[-235,34]],run(S.am,5)),wire([[52,40],[118,40],[118,8],[148,8]],null)]}; }},
      {n:"켜는 시간",k:"직접 해보기",h:"게이트도 채워야 열려요",legend:SIM,
       b:`<p>게이트는 작은 물통 같아요. 전하 20 nC를 채우는 동안 문이 <b>반쯤 열린</b> 채로 있고, 그때마다 열이 나요.</p>`,
       c:S=>{ const w=psw(S); return ctl(picks("게이트를 채우는 쪽","dr",["칩의 핀 20 mA","구동 칩 1 A"],S.dr)+GAP+picks("1초에 켜고 끄는 횟수","fq",["1천","1만","2만","10만"],S.fq))+`<p>한 번 여는 데 <b>${tm(tsw(S))}</b> 걸려요. ${w>2?"너무 자주 바꿔서 여닫는 열만으로도 위험해요. 더 힘센 구동 칩이 필요해요.":w>.3?"여닫을 때 나는 열이 눈에 띄게 커졌어요.":"여닫을 때 나는 열이 아주 작아요."}</p>`; },
       r:`12 V × 3 A × 여닫는 시간 × 횟수로 어림했어요. 2만 번을 넘기면 사람 귀에 삑 소리가 잘 안 들려요.`,
       hud:S=>[["여는 시간",tm(tsw(S)),0],["여닫는 열",f(psw(S),psw(S)<.01?4:3)+" W",1]],
       scene:S=>{ const e=clamp(tsw(S)*FQ[S.fq],0,.1), u=S.dr, w=psw(S), v=t=>{ t%=1; return t<e?t/Math.max(e,1e-6):t<.5?1:t<.5+e?1-(t-.5)/Math.max(e,1e-6):0; }, d=part("ic","pin",-245,0,{text:u?"구동":"칩",m:u?"acc":"navy",w:u?120:96,d:u?76:60}), q=part("tr","fet",-60,0,{tab:1,text:"MOS",m:w>2?"bad":w>.3?"sun":"navy",w:76,d:52,h:112}), m=part("monitor","scope",140,0,{w:170,d:60,h:140,data:seq(161,i=>v(i/80)*.9+.04),st:w>2?"bad":w>.3?"busy":"ok"}), h=part("bar","heat",300,0,{w:36,d:36,h:4+clamp(w,0,4)*34,m:w>2?"bad":w>.3?"sun":"green",grow:1});
         return {B:[d,q,m,h],L:[roof(d,u?"1 A로 채워요":"20 mA로 채워요"),under(q,"게이트 20 nC"),above(m,"통로가 열린 정도",{tone:"mute",dy:-40}),above(h,f(w,w<.01?4:2)+" W",{tone:w>2?"bad":w>.3?"sun":"ok"})],W:[{...link(d,q),flow:{n:u?5:2,dur:u?.9:4,tone:"acc"}},link(q,m)],V:[[300,0,170]]}; }},
      {n:"방향 바꾸기",k:"직접 해보기",h:"네 개면 모터가 거꾸로도 돌아요",legend:"부품을 단순하게 그린 예시예요. 노란 짐은 전류 방향이에요.",
       b:`<p>모스펫 네 개를 H 모양으로 놓은 회로가 <b>H 브리지</b>예요. 어느 둘을 켜느냐에 따라 모터에 흐르는 방향이 바뀌어요.</p>`,
       c:S=>ctl(picks("켤 스위치","hb",["1번과 4번","2번과 3번","모두 끄기","1번과 3번"],S.hb)+GAP+playBtn("turn","모터 돌려 보기",16))+`<p>${["전류가 모터를 <b>왼쪽에서 오른쪽으로</b> 지나요.","전류가 <b>오른쪽에서 왼쪽으로</b> 지나서 거꾸로 돌아요.","전류가 들어오지 않아 모터가 서서히 멈춰요.","위아래가 바로 이어져 <b>합선</b>이에요. 모터는 안 돌고 모스펫이 타요."][S.hb]}</p>`,
       r:`위아래를 바꿀 때는 둘 다 끄는 짧은 쉬는 시간을 꼭 넣어요. 드론과 전기차 모터도 이 방식을 넓혀 써요.`,
       hud:S=>[["모터",["바로 돌기","거꾸로 돌기","멈춤","멈춤"][S.hb],1],["전원",S.hb===3?"합선":"괜찮아요",S.hb===3?1:0]],
       scene:S=>{ const on=HB[S.hb], bad=S.hb===3, at=[[-135,-112],[150,-112],[-135,112],[150,112]], q=at.map(([x,y],i)=>part("tr","h"+i,x,y,{tab:1,text:i+1+"번",fs:19,on:!!on[i],m:on[i]?(bad?"bad":"acc"):"navy"})), m=part("motor","mo",5,0,{rot:S.rot,off:S.hb>1}), b=part("battery","supply",-290,-50);
         const top=[[-290,-84],[-290,-205]], end=[[-290,205],[-290,-16]], F=S.hb===0?[...top,[-135,-205],[-135,0],[150,0],[150,205],...end]:S.hb===1?[...top,[150,-205],[150,0],[-135,0],[-135,205],...end]:bad?[...top,[-135,-205],[-135,205],...end]:null;
         return {B:[b,...q,m],L:[above(b,"전지"),{id:"mo",x:85,y:-25,z:0,dy:0,text:["바로 돌아요","거꾸로 돌아요","멈춤","멈춤"][S.hb],tone:S.hb<2?"ok":"mute"},...(bad?[{id:"sh",x:-135,y:0,z:0,dy:0,text:"합선!",tone:"bad"}]:[])],
           W:[wire([...top,[150,-205],[150,205],...end]),wire([[-135,-205],[-135,205]]),wire([[-135,0],[150,0]]),...(F?[wire(F,{n:bad?10:8,dur:bad?2.4:6,tone:bad?"bad":"sun"})]:[])]}; }}
    ]});
  }

  /* ═════════ 빛을 내는 반도체 ═════════ */
  const LED_=(()=>{
    const KIND=[["적외선",940,"white"],["빨강",630,"red"],["노랑",590,"yellow"],["초록",525,"green"],["파랑",465,"blue"]], eV=i=>1240/KIND[i][1];
    const C2=[["빨강","red",2],["초록","green",3],["파랑","blue",3]], V2=[3,5,12], pickR=S=>{ const vf=C2[S.c][2], v=V2[S.v], left=v-vf, need=left/.01, R=left>0?upR(need):0; return {vf,v,left,need,R,i:left>0?left/R:0}; };
    const str=S=>{ const n=S.n, left=12-2*n, R=left>0?upR(left/.01):0, i=left>0?left/R:0, one=10/1000; return S.par?{R:1000,i:one,tot:n*one,eff:2/12,on:1}:{R,i,tot:i,eff:left>0?2*n/12:0,on:left>0}; };
    const HZ=[20,60,120,250,500], G=2.2, feel=v=>Math.pow(v,1/G), hex=a=>"#"+a.map(v=>Math.round(255*feel(clamp(v,0,1))).toString(16).padStart(2,"0")).join("");
    const mixName=S=>{ const a=[S.r,S.g,S.b], m=Math.max(...a); if(!m) return "깜깜해요"; const k=a.map(v=>v>=m*.5?1:0).join(""); return {100:"빨강 쪽","010":"초록 쪽","001":"파랑 쪽",110:"노랑 쪽","011":"청록 쪽",101:"자홍 쪽",111:"흰빛 쪽"}[k]; };
    const white=q=>{ const b=Math.exp(-2.6*q), y=(1-b)*.8, s=b+y, c=[y+b*.12,y*(.97-.2*q)+b*.27,y*.18+b*1.6], m=Math.max(...c); return {b:b/s,y:y/s,c:hex(c.map(v=>v/m)),name:q<.12?"파란빛":b/s>.45?"푸르스름한 흰빛":b/s>.24?"낮빛 같은 흰빛":"따뜻한 전구빛"}; };
    const kwh=(w,h)=>w*h*365/1000;
    return {id:"led",title:"빛을 내는 반도체",sub:"색마다 필요한 전압이 달라요. 밝기와 색을 숫자로 다뤄 봐요.",legend:SIM,key:"LED 발광 다이오드 파장 PWM 형광체 감마 루멘 조명",
      init:()=>({step:0,k:1,c:0,v:1,n:2,par:0,hz:1,du:50,gm:0,r:100,g:60,b:0,q:50,h:5}),
      goals:[["색과 전압의 관계",0],["색에 맞는 저항",1],["여러 개를 잇는 법",2],["깜박여서 밝기 조절",3],["눈이 느끼는 밝기",4],["세 색으로 모든 색",5],["흰빛을 만드는 법",6],["전구와 전기 쓰임 견주기",7]],
      hud:S=>{ const s=S.step; if(s===0) return [["빛의 파장",KIND[S.k][1]+" nm",0],["필요한 전압","약 "+f(eV(S.k),1)+" V",1]]; if(s===1){ const a=pickR(S); return [["저항 몫",f(Math.max(0,a.left),0)+" V",0],["전류",mA(a.i),1]]; } if(s===2){ const a=str(S); return [["전지에서 나온 전류",mA(a.tot),0],["빛 쪽에 쓴 전력",pct(a.eff),1]]; }
        if(s===3) return [["깜박임",`1초에 ${HZ[S.hz]}번`,0],["평균 밝기",S.du+"%",1]]; if(s===4) return [["첫 칸의 빛",S.gm?"3%":"20%",0],["느끼는 밝기",S.gm?"20%":"48%",1]]; if(s===5) return [["섞인 빛",mixName(S),1]]; if(s===6){ const w=white(S.q/100); return [["파랑",pct(w.b),0],["노랑",pct(w.y),0],["빛깔",w.name,1]]; } return [["백열전구",f(kwh(60,S.h),1)+" kWh",0],["LED 전구",f(kwh(9,S.h),1)+" kWh",1]]; },
      steps:[
        {n:"색과 전압",k:"직접 해보기",h:"파란빛일수록 높이 뛰어내려요",
         b:`<p>LED 속 전자는 높은 곳에서 낮은 곳으로 떨어지며 빛을 내요. 떨어지는 높이가 클수록 파란빛이 나와요. 이 높이는 <b>재료</b>가 정해요.</p>`,
         c:S=>ctl(picks("어떤 LED를 켤까요?","k",KIND.map(k=>k[0]),S.k))+`<p>1240 ÷ ${KIND[S.k][1]} nm ≈ <b>${f(eV(S.k),1)}</b>이에요. 전압이 약 ${f(eV(S.k),1)} V는 돼야 해요. ${S.k?"":"눈에는 안 보이지만 리모컨이 이 빛으로 신호를 보내요."}</p>`,
         r:`실제 부품은 이보다 조금 높기도 해요. 보통 빨강은 약 2 V, 초록과 파랑은 약 3 V로 계산해요.`,
         scene:S=>{ const B=[], L=[]; KIND.forEach((k,i)=>{ const x=-250+i*125, h=eV(i)*46, on=i===S.k, b=part("bar","st"+i,x,0,{w:66,d:66,h,m:on?"acc":"steel",grow:1}), l=part("led","l"+i,x,0,{z:h,c:k[2],b:on&&i?1:0}); B.push(b,l); if(on) L.push(above(l,`${k[0]} 약 ${f(eV(i),1)} V`,{tone:"sun",dy:-34})); L.push(under(b,k[1]+" nm")); }); return {B,L}; }},
        {n:"저항 고르기",k:"직접 해보기",h:"남는 전압은 저항이 맡아요",
         b:`<p>전원 전압에서 LED 몫을 빼고, 목표 전류 0.01 A로 나누면 필요한 저항이 나와요. 색과 전원을 바꿔 보세요.</p>`,
         c:S=>{ const a=pickR(S); return ctl(picks("LED 색","c",C2.map(c=>c[0]),S.c)+GAP+picks("전원","v",V2.map(v=>v+" V"),S.v))+`<p>${a.left>0?`(${a.v} − ${a.vf}) ÷ 0.01 = ${f(a.need,0)} Ω이에요. ${a.R>a.need+1?`그 값은 안 팔아서 바로 위인 <b>${ohm(a.R)}</b>을 써요.`:`마침 <b>${ohm(a.R)}</b> 부품이 있어요.`}`:"LED 몫을 빼면 남는 전압이 없어요. <b>거의 켜지지 않아요.</b>"}</p>`; },
         r:`저항은 10, 12, 15, 18, 22, 27, 33처럼 정해진 값으로 팔아요. LED에는 조금 큰 쪽을 골라야 안전해요.`,
         scene:S=>{ const a=pickR(S), b=part("battery","bat",-240,-70), r=res("rr",-50,-70,{bands:a.R?bandsOf(a.R):["검정","검정","검정","금색"]}), l=part("led","led",150,-70,{c:C2[S.c][1],b:a.i/.011}), u=400/a.v, s1=part("pad","s1",-190+a.vf*u/2,40,{w:a.vf*u-4,d:46,h:16,m:"sun"}), s2=a.left>0?part("pad","s2",-190+a.vf*u+a.left*u/2,40,{w:a.left*u-4,d:46,h:16,m:"steel"}):null;
           return {B:[b,r,l,s1,...(s2?[s2]:[])],L:[above(b,a.v+" V"),above(r,a.R?ohm(a.R):"0 Ω"),above(l,mA(a.i),{tone:a.i?"ok":"bad"}),{id:"t1",x:s1.x+s1.w/2,y:40,z:16,dy:0,text:`LED ${a.vf} V`,tone:"sun"},...(s2?[{id:"t2",x:s2.x+s2.w/2,y:40,z:16,dy:a.v===12?0:34,text:`저항 ${a.left} V`,tone:"mute"}]:[])],W:[wire([[-240,-70],[141,-70]],run(a.i,.01)),wire([[159,-70],[270,-70],[270,120],[-240,120],[-240,-36]],run(a.i,.01))]}; }},
        {n:"여러 개",k:"직접 해보기",h:"한 줄로 이으면 덜 버려요",
         b:`<p>12 V로 빨간 LED 여러 개를 켜요. 한 줄로 이으면 <b>같은 전류를 돌려써서</b> 저항이 버리는 전기가 줄어요.</p>`,
         c:S=>{ const a=str(S); return ctl(range("LED 수","n",S.n,1,6,1,S.n+"개","1개","6개")+GAP+picks("잇는 법","par",["한 줄로","저마다 따로"],S.par))+`<p>${S.par?`한 줄마다 10 V를 저항이 버려요. 전류도 <b>${S.n}배</b>가 필요해요. 그래도 하나가 나가면 나머지는 켜져 있어요.`:a.on?`LED가 ${S.n*2} V를 쓰고, 저항은 ${12-S.n*2} V만 맡아요. 저항은 ${ohm(a.R)}이에요.`:"2 V씩 여섯 개면 12 V가 꽉 차요. 전류를 다스릴 저항 몫이 없어서 <b>이렇게는 못 써요.</b>"}</p>`; },
         r:`LED 조명은 몇 개씩 묶은 줄을 다시 여러 줄로 나란히 놓아요. 조명 띠도 세 개쯤씩 묶여 있어요.`,
         scene:S=>{ const a=str(S), B=[], L=[], W=[], b=part("battery","bat",-285,0); B.push(b); L.push(above(b,"12 V"));
           if(!S.par){ const r=res("r0",-155,0,{w:120,bands:a.R?bandsOf(a.R):["검정","검정","검정","금색"]}); B.push(r); L.push(under(r,a.R?ohm(a.R):"저항 몫 0 V",{tone:a.R?"mute":"bad"})); let last=-250; seq(S.n,i=>{ const x=-50+i*66, l=part("led","l"+i,x,0,{b:a.on?1:0}); B.push(l); W.push(wire([[last,0],[x-9,0]],run(a.i,.01,"sun",i?1:3))); last=x+9; }); W.push(wire([[last,0],[last+60,0],[last+60,110],[-285,110],[-285,34]],run(a.i,.01))); }
           else { const ys=seq(S.n,i=>(i-(S.n-1)/2)*62); ys.forEach((y,i)=>{ B.push(res("r"+i,-20,y,{w:120,bands:bandsOf(1000)}),part("led","l"+i,130,y,{b:1})); W.push(wire([[-170,0],[-170,y],[121,y]],run(.01,.01,"sun",2)),wire([[139,y],[230,y],[230,190]],run(.01,.01,"sun",2))); }); W.push(wire([[-285,0],[-170,0]],run(a.tot,.01,"sun",2)),wire([[230,190],[-285,190],[-285,34]],run(a.tot,.01))); L.push(under(B.at(-2),"저마다 1 kΩ",{dy:52})); }
           return {B,L,W}; }},
        {n:"깜박이기",k:"직접 해보기",h:"아주 빨리 껐다 켜요",
         b:`<p>전류를 줄이는 대신 <b>켜 둔 시간의 비율</b>로 밝기를 낮출 수 있어요. LED를 0.1초 동안 휙 흔들면 이런 자국이 남아요.</p>`,
         c:S=>ctl(range("1초에 깜박이는 횟수","hz",S.hz,0,4,1,HZ[S.hz]+"번","20번","500번")+range("켜 둔 비율","du",S.du,10,100,10,S.du+"%","10%","100%"))+`<p>${S.du===100?"꺼지는 때가 없어서 자국이 이어져요.":HZ[S.hz]<60?"가만히 봐도 깜박임이 느껴져서 눈이 피곤해요.":HZ[S.hz]<250?"가만히 보면 이어진 빛 같지만, <b>흔들면 끊긴 자국</b>이 보여요.":"흔들어도 자국이 촘촘해서 거의 이어져 보여요."}</p>`,
         r:`깜박이는 동안의 전류는 늘 같아서 빛깔이 덜 변해요. 휴대폰 카메라로 찍으면 줄무늬가 보이는 조명도 있어요.`,
         scene:S=>{ const n=Math.round(HZ[S.hz]*.1), t=part("circuit2Light","tr",-30,40,{kind:"trail",w:480,d:60,h:8,n,u:S.du/100}), l=part("led","led",268,40,{w:76,d:76,h:140,b:feel(S.du/100)}); return {B:[t,l],L:[above(l,`평균 ${S.du}%`,{tone:"sun",dy:-40}),{id:"tx",x:-30,y:70,z:0,dy:72,text:S.du===100?"0.1초 동안 이어진 자국":`0.1초 동안 켜진 자국 ${n}개`,tone:"mute"}],W:[wire([[180,-60],[-230,-60]],null,{tone:"acc",arrow:1})],V:[[-260,0,120]]}; }},
        {n:"눈의 느낌",k:"직접 해보기",h:"빛을 반으로 줄여도 반 같지 않아요",
         b:`<p>눈은 어두운 쪽의 차이를 더 잘 느껴요. 빛의 양을 다섯 칸으로 나눠 올릴 때, 어떻게 나눠야 고르게 밝아질까요?</p>`,
         c:S=>ctl(picks("칸을 나누는 법","gm",["빛을 똑같이","느낌에 맞춰"],S.gm))+`<p>${S.gm?"빛은 3%, 13%, 33%, 61%, 100%로 올렸어요. 기둥 높이가 <b>고르게</b> 올라가요.":"빛은 20%씩 올렸는데 첫 칸에서 느낌이 확 뛰고, 뒤쪽 칸은 <b>차이가 잘 안 나요.</b>"}</p>`,
         r:`느끼는 밝기를 빛의 양의 1/2.2 제곱으로 어림했어요. 화면과 조명의 밝기 단추도 이런 곡선으로 맞춰요. 감마 보정이라고 해요.`,
         scene:S=>{ const v=seq(5,i=>S.gm?Math.pow((i+1)/5,G):(i+1)/5), B=[], L=[]; v.forEach((q,i)=>{ const x=-250+i*125, h=feel(q)*110, b=part("bar","st"+i,x,0,{w:66,d:66,h,m:"teal",grow:1}), l=part("led","l"+i,x,0,{z:h,c:"yellow",b:q}); B.push(b,l); L.push(under(b,`빛 ${pct(q)}`),above(l,`느낌 ${pct(feel(q))}`,{tone:"sun",dy:-34})); }); return {B,L}; }},
        {n:"세 색 섞기",k:"직접 해보기",h:"빨강, 초록, 파랑으로 물들여요",
         b:`<p>LED 세 개의 빛을 한 종이에 비춰요. 물감과 달리 빛은 <b>섞을수록 밝아져요.</b></p>`,
         c:S=>ctl(range("빨강","r",S.r,0,100,10,S.r+"%","0","100")+range("초록","g",S.g,0,100,10,S.g+"%","0","100")+range("파랑","b",S.b,0,100,10,S.b+"%","0","100")),
         r:`세 색이 비슷하면 흰빛이에요. 화면의 점 하나도 작은 세 빛으로 되어 있어요.`,
         scene:S=>{ const T=[["r","red","빨강","bad"],["g","green","초록","green"],["b","blue","파랑","acc"]], paper=part("circuit2Light","paper",140,0,{kind:"paper",w:230,d:230,h:8,c:hex([S.r/100,S.g/100,S.b/100])}), l=T.map(([k,c],i)=>part("led","m"+i,-200,(i-1)*110,{c,b:S[k]?feel(S[k]/100):0})); return {B:[...l,paper],L:[...l.map((b,i)=>above(b,`${T[i][2]} ${S[T[i][0]]}%`,{dy:-34})),under(paper,mixName(S),{tone:"sun"})],W:l.map((b,i)=>({p:[[-160,(i-1)*110,2],[14,(i-1)*76,2]],tone:"mute",flow:S[T[i][0]]?{n:Math.ceil(S[T[i][0]]/34),dur:1.8,tone:T[i][3]}:null}))}; }},
        {n:"흰빛",k:"직접 해보기",h:"파란 LED에 노란 가루를 덮어요",legend:"노란 가루의 양과 빛깔은 단순한 모형으로 계산했어요.",
         b:`<p>흰빛만 내는 반도체는 따로 없어요. 파란 LED 위에 <b>형광체</b>를 덮으면 파란빛 일부가 노란빛으로 바뀌고, 둘이 섞여 희게 보여요.</p>`,
         c:S=>{ const w=white(S.q/100); return ctl(range("형광체 양","q",S.q,0,100,5,S.q+"%","없음","듬뿍"))+`<p>${S.q?`파랑 ${pct(w.b)}, 노랑 ${pct(w.y)}가 섞여 <b>${w.name}</b>이 돼요.`:"가루가 없으면 그냥 <b>파란 LED</b>예요."}</p>`; },
         r:`밝은 파란 LED를 만든 세 사람이 2014년 노벨 물리학상을 받았어요. 덕분에 흰 LED 조명이 널리 퍼졌어요.`,
         scene:S=>{ const w=white(S.q/100), c=part("circuit2Light","dome",-150,10,{kind:"chip",w:180,d:180,h:70,c:w.c,u:S.q/100}), pa=part("circuit2Light","paper",75,-60,{kind:"paper",w:150,d:150,h:8,c:w.c}), b=part("bar","bb",215,30,{w:40,d:40,h:4+w.b*120,m:"acc",grow:1}), y=part("bar","by",300,30,{w:40,d:40,h:4+w.y*120,m:"sun",grow:1}); return {B:[c,pa,b,y],L:[under(c,"흰 LED 속"),above(b,`파랑 ${pct(w.b)}`),under(y,`노랑 ${pct(w.y)}`),roof(pa,w.name,{tone:"sun"})],V:[[215,30,130]]}; }},
        {n:"전구와 견주기",k:"직접 해보기",h:"같은 밝기, 다른 전기 요금",
         b:`<p>둘 다 800 lm쯤으로 밝기가 비슷해요. 백열전구는 60 W, LED 전구는 9 W를 써요. 백열전구가 쓴 전기는 <b>거의 다 열</b>이 돼요.</p>`,
         c:S=>ctl(range("하루에 켜는 시간","h",S.h,1,12,1,S.h+"시간","1시간","12시간"))+`<p>1년에 <b>${f(kwh(51,S.h),1)} kWh</b>를 아껴요. 1 kWh에 150원이라고 치면 ${num(kwh(51,S.h)*150)}원이에요.</p>`,
         r:`루멘(lm)은 나오는 빛의 양이에요. LED도 받은 전기의 절반 넘게 열이 되곤 해서, 뒤쪽을 식혀 줘야 오래 가요.`,
         scene:S=>{ const a=part("bulb","old",-230,0,{w:92,d:92,h:150}), l=part("circuit2Light","new",60,0,{kind:"ledbulb",w:92,d:92,h:150}), x=part("bar","k0",-115,0,{w:54,d:54,h:4+kwh(60,S.h)*.6,m:"bad",grow:1}), y=part("bar","k1",175,0,{w:54,d:54,h:4+kwh(9,S.h)*.6,m:"green",grow:1}); return {B:[a,x,l,y],L:[under(a,"백열전구 60 W"),under(l,"LED 전구 9 W"),above(x,`1년 ${f(kwh(60,S.h),1)} kWh`,{tone:"bad"}),above(y,`1년 ${f(kwh(9,S.h),1)} kWh`,{tone:"ok"})],V:[[-115,0,170]]}; }}
      ]};
  })();

  /* ═════════ 작은 전류로 큰 전류 ═════════ */
  const BJT_=(()=>{
    const IB=[0,10,30], BE=[100,200,300], amp=S=>{ const w=BE[S.be]*S.ib*1e-6, max=4.8/240; return {w,i:Math.min(w,max),full:w>=max}; };
    const RB=[100,1000,4700,10000], sw=S=>{ const ib=4.3/RB[S.rb], can=100*ib, full=11.8/118, i=Math.min(can,full), v=12-i*118; return {ib,can,i,v,w:v*i,full:can>=full}; };
    const lossB=i=>.3*i, lossM=i=>.05*i*i;
    const dar=S=>{ const ib=S.fi*1e-6, one=100*ib, two=S.two?100*one:one, max=(5-2-(S.two?.9:.2))/330; return {ib,one,i:Math.min(two,max)}; };
    const hot=S=>{ const k=S.op/100, v=k?Math.max(.2,12-12*k):12, w=v*k, t=25+w*(S.fin?12:60); return {k,v,w,t}; };
    return {id:"bjt",title:"작은 전류로 큰 전류",sub:"베이스에 조금 흘리면 백 배쯤 큰 전류가 따라와요.",legend:SIM,key:"트랜지스터 BJT NPN 베이스 컬렉터 이미터 증폭률 달링턴 환류 다이오드 방열판",
      init:()=>({step:0,q:1,ib:60,be:0,rb:2,la:3,two:0,fi:4,on:1,dio:0,op:50,fin:0}), enter:S=>{ S.on=1; },
      acts:{flip:S=>{ S.on=S.on?0:1; }},
      goals:[["얇은 가운데 층",0],["증폭률로 전류 구하기",1],["베이스 저항 정하기",2],["모스펫과 고르기",3],["두 개 겹쳐 더 크게",4],["모터가 만드는 높은 전압",5],["어중간하면 뜨거운 까닭",6]],
      hud:S=>{ const s=S.step; if(s===0) return [["베이스",IB[S.q]+" µA",0],["컬렉터",IB[S.q]/10+" mA",1]]; if(s===1){ const a=amp(S); return [["베이스",S.ib+" µA",0],["컬렉터",mA(a.i),1]]; } if(s===2){ const a=sw(S); return [["베이스 전류",mA(a.ib),0],["전등 전류",mA(a.i),1],["트랜지스터의 열",f(a.w)+" W",0]]; } if(s===3) return [["보통 트랜지스터",f(lossB(S.la))+" W",0],["모스펫",f(lossM(S.la))+" W",1]]; if(s===4){ const a=dar(S); return [["손가락",S.fi+" µA",0],["LED",mA(a.i),1]]; }
        if(s===5) return [["모터 전류",S.on?"0.5 A":S.dio?"맴돌며 줄어요":"갈 곳이 없어요",0],["튀는 전압",S.on?"아직 없음":S.dio?"12.7 V":"수십 V 이상",1]]; const a=hot(S); return [["트랜지스터에 걸린 전압",f(a.v,1)+" V",0],["열",f(a.w)+" W",0],["짐작한 온도",a.t>150?"150 °C 넘음":f(a.t,0)+" °C",1]]; },
      steps:[
        {n:"조금 열기",k:"직접 해보기",h:"조금 흘리면 많이 흘러요",
         b:`<p>수도꼭지를 살짝 돌리면 물이 콸콸 나오죠. <b>트랜지스터</b>의 꼭지는 가운데의 아주 얇은 <b>베이스</b>예요. 여기에 전류를 조금 흘려 보세요.</p>`,
         c:S=>ctl(picks("베이스 전류","q",["0","10 µA","30 µA"],S.q))+`<p>${S.q?`베이스가 얇아서 이미터에서 온 전자의 대부분이 <b>컬렉터로 지나가요.</b> 베이스로 빠지는 건 백에 하나쯤이에요.`:"베이스에 아무것도 안 흘리면 전자가 문턱을 넘지 못해요."}</p>`,
         r:`청록색 짐은 전자예요. 전류의 방향은 전자와 반대라서 컬렉터에서 이미터로 흐른다고 말해요.`,
         scene:S=>{ const D=140, box=(id,x,w,t,face,top)=>({id,x,y:-D/2,z:0,w,d:D,h:62,tone:t,face,fs:19}), lanes=S.q?S.q===1?[0]:[-42,0,42]:[]; return {B:[box("em",-245,200,"acc","이미터"),box("ba",-45,60,"sun",""),box("co",15,230,"acc","컬렉터"),{...part("circuit2Sense","tap",-15,150,{kind:"button",on:S.q>0,w:58,d:54,h:46})}],L:[{id:"ba",x:-15,y:-D/2,z:62,dy:-30,text:"얇은 p형 베이스",tone:"sun"},{id:"n1",x:-145,y:-D/2,z:62,dy:-24,text:"n형",tone:"mute"},{id:"n2",x:130,y:-D/2,z:62,dy:-24,text:"n형",tone:"mute"}],W:[...lanes.map(y=>({p:[[-225,y,64],[225,y,64]],tone:"mute",over:1,flow:{n:S.q===1?4:6,dur:2.2,tone:"acc"}})),{p:[[-15,66,64],[-15,76,0],[-15,122,0]],tone:"road",flow:S.q?{n:1,dur:S.q===1?4.5:2,tone:"acc"}:null}]}; }},
        {n:"증폭률",k:"직접 해보기",h:"몇 배로 커질까요?",
         b:`<p>컬렉터 전류 ÷ 베이스 전류가 <b>증폭률</b>이에요. 부품마다 100배도, 300배도 있어요.</p>`,
         c:S=>{ const a=amp(S); return ctl(range("베이스 전류","ib",S.ib,0,200,10,S.ib+" µA","0","200 µA")+picks("증폭률","be",BE.map(b=>b+"배"),S.be))+`<p>${S.ib?`${S.ib} µA × ${BE[S.be]} = ${mA(a.w)}예요. ${a.full&&a.w>.0201?"전구 저항 때문에 <b>20 mA</b>에서 멈춰요. 활짝 열렸어요.":a.full?"딱 문이 활짝 열린 때예요.":"베이스를 조절하는 대로 전구가 밝아져요."}`:"베이스 전류가 없으면 전구도 꺼져 있어요."}</p>`; },
         r:`같은 이름의 부품도 증폭률이 제각각이고 온도에도 바뀌어요. 그래서 정확한 배율을 믿지 않게 회로를 짜요.`,
         scene:S=>{ const a=amp(S), b=part("battery","bat",-245,0), l=part("bulb","bu",-30,-115,{b:a.i/.02}), q=part("tr","q",195,0,{text:"NPN",on:a.i>0,w:74,d:52,h:110}), k=part("knob","kn",0,45,{t:S.ib/200,w:70,d:70,h:54}); return {B:[b,l,q,k],L:[under(b,"5 V"),above(l,mA(a.i),{tone:"sun"}),above(q,`${BE[S.be]}배`),under(k,`베이스 ${S.ib} µA`)],W:[wire([[-245,-34],[-245,-115],[195,-115],[195,-30]],run(a.i,.02)),wire([[195,30],[195,150],[-245,150],[-245,34]],run(a.i,.02)),wire([[44,45],[120,45],[120,8],[152,8]],run(S.ib,1200,"acc",1))]}; }},
        {n:"스위치로",k:"직접 해보기",h:"작은 칩으로 큰 전등을 켜요",
         b:`<p>칩의 핀은 5 V지만 20 mA쯤만 낼 수 있어요. 12 V, 100 mA 전등을 켜려면 베이스 저항을 얼마로 할까요?</p>`,
         c:S=>{ const a=sw(S); return ctl(picks("베이스 저항","rb",RB.map(ohm),S.rb))+`<p>(5 − 0.7) ÷ ${num(RB[S.rb])} Ω = <b>${mA(a.ib)}</b>예요. ${a.ib>.02?"전등은 켜지지만 칩의 핀이 견디기 힘들어요.":a.can>.15?"100배면 넉넉해서 활짝 열려요. <b>알맞아요.</b>":a.can>.085?"필요한 만큼에 살짝 모자라요. 증폭률이 낮은 부품이면 더 어두워져요.":"100배 해도 모자라서 전등이 어둡고 트랜지스터가 데워져요."}</p>`; },
         r:`스위치로 쓸 때는 계산한 것보다 베이스 전류를 몇 배 넉넉히 줘요. 증폭률은 가장 나쁜 값으로 잡아요.`,
         scene:S=>{ const a=sw(S), c=part("ic","mcu",-245,60,{text:"칩",m:a.ib>.02?"bad":"navy",w:100,d:66}), r=res("rb",-75,60,{bands:bandsOf(RB[S.rb])}), q=part("tr","q",110,60,{text:"NPN",on:true,m:a.w>.2?"sun":"navy",w:74,d:52,h:110}), l=part("bulb","bu",110,-120,{b:Math.pow(a.i/.1,1.6)}), b=part("battery","bat",-90,-120); return {B:[c,r,q,l,b],L:[roof(c,a.ib>.02?"힘들어요":"핀 5 V",{tone:a.ib>.02?"bad":""}),under(r,ohm(RB[S.rb])),above(l,mA(a.i),{tone:"sun"}),above(b,"12 V")],W:[wire([[-190,60],[68,60]],run(a.ib,.05,"acc",3)),wire([[-58,-120],[110,-120],[110,30]],run(a.i,.1)),wire([[110,90],[110,150],[250,150],[250,-190],[-90,-190],[-90,-152]],run(a.i,.1))]}; }},
        {n:"견주기",k:"직접 해보기",h:"모스펫과 무엇이 다를까요?",
         b:`<p>베이스에는 켜 둔 동안 계속 전류를 흘려야 해요. 모스펫의 게이트는 전압만 걸어 두면 돼요. 열은 누가 덜 날까요?</p>`,
         c:S=>{ const d=lossB(S.la)-lossM(S.la); return ctl(range("흐르는 전류","la",S.la,1,10,1,S.la+" A","1 A","10 A"))+`<p>보통 트랜지스터는 0.3 V × ${S.la} A, 모스펫은 ${S.la}² × 0.05 Ω으로 계산해요. ${Math.abs(d)<.01?"둘이 <b>똑같아지는 곳</b>이에요.":d>0?"여기서는 <b>모스펫이 시원해요.</b>":"전류가 커지자 <b>모스펫이 더 뜨거워졌어요.</b>"}</p>`; },
         r:`요즘 낮은 전압 스위치는 저항이 훨씬 작은 모스펫을 많이 써요. 수백 V에 큰 전류라면 둘을 합친 IGBT도 써요.`,
         scene:S=>{ const one=(id,x,t,tab,w)=>{ const q=part("tr",id,x,0,{text:t,tab,m:w>3.5?"bad":w>1.2?"sun":"navy",w:92,d:62,h:136,fs:22}), b=part("bar","h"+id,x+110,0,{w:54,d:54,h:4+w*30,m:w>3.5?"bad":w>1.2?"sun":"green",grow:1}); return {q,b,w}; }, a=one("qa",-220,"NPN",0,lossB(S.la)), b=one("qb",90,"MOS",1,lossM(S.la)); return {B:[a.q,a.b,b.q,b.b],L:[above(a.b,f(a.w)+" W"),above(b.b,f(b.w)+" W"),above(a.q,`베이스에 계속 ${f(S.la*20,0)} mA`,{dy:-44}),above(b.q,"게이트 전류는 거의 0",{dy:-44})],V:[[200,0,170]]}; }},
        {n:"겹치기",k:"직접 해보기",h:"손가락으로 LED를 켜요",
         b:`<p>손가락을 지나는 전류는 몇 µA뿐이에요. 첫 트랜지스터가 키운 전류를 둘째의 베이스에 넣으면 <b>100 × 100배</b>가 돼요.</p>`,
         c:S=>{ const a=dar(S); return ctl(picks("트랜지스터","two",["하나","둘"],S.two)+GAP+range("손가락 전류","fi",S.fi,1,10,1,S.fi+" µA","1 µA","10 µA"))+`<p>${S.two?`${S.fi} µA의 1만 배면 ${f(S.fi*10,0)} mA라서 넉넉해요. 저항이 막아 주는 <b>${mA(a.i)}</b>까지 켜져요.`:`100배 해도 <b>${mA(a.i)}</b>라서 LED가 희미해요.`}</p>`; },
         r:`이렇게 겹친 것을 달링턴이라고 해요. 대신 켜졌을 때 남는 전압이 0.9 V쯤으로 커서 큰 전류에서는 뜨거워요.`,
         scene:S=>{ const a=dar(S), h=part("person","me",-290,40,{w:52,d:52,h:88,m:"violet"}), q1=S.two?part("tr","q1",-120,40,{text:"첫째",on:true}):null, q2=part("tr","q",60,40,{text:S.two?"둘째":"NPN",on:true}), l=part("led","led",60,-120,{b:Math.sqrt(a.i/.0085)}), b=part("battery","bat",-110,-120); return {B:[h,...(q1?[q1]:[]),q2,l,b],L:[above(h,"손가락"),...(q1?[under(q1,mA(a.one),{dy:44})]:[]),above(l,mA(a.i),{tone:"sun",dy:-34}),above(b,"5 V"),{id:"f0",x:S.two?-205:-115,y:40,z:0,dy:-24,text:S.fi+" µA",tone:"mute"}],W:[wire([[-255,40],[S.two?-156:24,40]],{n:1,dur:5,tone:"acc"}),...(q1?[wire([[-84,40],[24,40]],{n:2,dur:2.6,tone:"acc"})]:[]),wire([[-78,-120],[51,-120]],run(a.i,.0085,"sun",3)),wire([[69,-120],[150,-120],[150,40],[96,40]],run(a.i,.0085,"sun",3)),wire([[60,66],[60,120],[215,120],[215,-190],[-110,-190],[-110,-152]],run(a.i,.0085))]}; }},
        {n:"튀는 전압",k:"직접 해보기",h:"모터를 끄는 순간이 위험해요",
         b:`<p>모터 속 코일은 흐르던 전류를 <b>계속 흐르게 하려고</b> 해요. 갑자기 끊으면 전압이 확 치솟아요. 다이오드로 돌아갈 길을 내 줘요.</p>`,
         c:S=>ctl(picks("되돌리는 다이오드","dio",["없음","있음"],S.dio)+GAP+act("flip",S.on?"트랜지스터 끄기":"다시 켜기"))+`<p>${S.on?"지금은 모터에 0.5 A가 흘러요. 이제 꺼 보세요.":S.dio?"전류가 다이오드로 <b>맴돌며</b> 줄어들어요. 트랜지스터는 12.7 V쯤만 견디면 돼요.":"5 mH × 0.5 A ÷ 10 µs면 <b>250 V</b>예요. 그 전에 트랜지스터가 먼저 뚫려요."}</p>`,
         r:`환류 다이오드라고 해요. 릴레이나 솔레노이드처럼 코일이 든 부품에는 거의 빠지지 않아요.`,
         scene:S=>{ const boom=!S.on&&!S.dio, b=part("battery","bat",-255,-10), m=part("motor","mo",0,-90,{off:!S.on,rot:.4}), d=S.dio?part("circuit2Axial","fw",0,-190,{kind:"diode",flip:1,z:-17}):null, q=part("tr","q",200,10,{text:"NPN",on:!!S.on,m:boom?"bad":"navy",w:74,d:52,h:110}), s=part("monitor","scope",-60,70,{w:130,d:54,h:104,data:seq(81,i=>S.on||i<30?.05:S.dio?.05+.21:.05+(i<44?.95*Math.sin(Math.PI*Math.min(1,(i-30)/14)*.86+.2):.2)),st:boom?"bad":"ok"}); return {B:[b,m,...(d?[d]:[]),q,s],L:[under(b,"12 V"),under(s,"트랜지스터 전압"),...(d?[above(d,S.on?"쉬는 중":"맴도는 길",{tone:S.on?"mute":"ok"})]:[]),above(q,boom?"뚫렸어요!":S.on?"켜짐":"무사히 꺼짐",{tone:boom?"bad":S.on?"":"ok"})],W:[wire([[-255,-44],[-255,-90],[200,-90],[200,-20]],S.on?{n:5,dur:3.4,tone:"sun"}:null),wire([[200,40],[200,150],[-255,150],[-255,24]],S.on?{n:5,dur:3.4,tone:"sun"}:null),...(d?[wire([[90,-90],[90,-190],[-90,-190],[-90,-90]],null),...(S.on?[]:[wire([[-90,-90],[90,-90],[90,-190],[-90,-190],[-90,-90]],{n:4,dur:3.4,tone:"green"})])]:[])]}; }},
        {n:"뜨거워짐",k:"직접 해보기",h:"반쯤 열었을 때 가장 뜨거워요",
         b:`<p>12 V, 1 A 전등을 트랜지스터로 어둡게 해요. 트랜지스터의 열은 <b>걸린 전압 × 전류</b>예요. 언제 가장 뜨거울까요?</p>`,
         c:S=>{ const a=hot(S); return ctl(range("문을 연 정도","op",S.op,0,100,5,S.op+"%","닫힘","활짝")+picks("방열판","fin",["없음","있음"],S.fin))+`<p>${S.op===0?"전류가 없어서 전압이 걸려도 열이 안 나요.":S.op===100?"활짝 열면 남는 전압이 0.2 V뿐이라 시원해요.":a.t>150?"150 °C를 넘어서 <b>타 버려요.</b> 방열판을 달거나 더 열어 주세요.":`${f(a.v,1)} V × ${f(a.k)} A = <b>${f(a.w)} W</b>예요. ${a.t>85?"뜨겁지만 아직 버텨요.":"이 정도면 견딜 수 있어요."}`}</p>`; },
         r:`그래서 완전히 켜고 끄기만 되풀이하는 PWM이 시원해요. 방열판은 공기와 닿는 넓이를 늘려 줘요.`,
         scene:S=>{ const a=hot(S), B=[], q=part("tr","q",-130,20,{text:"NPN",tab:1,m:hotM(a.t),w:100,d:62,h:140,fs:24}), l=part("bulb","bu",240,20,{b:Math.pow(a.k,1.6),w:88,d:88,h:146}), t=part("bar","tb",60,20,{w:50,d:50,h:clamp(a.t,25,170)*.9,m:a.t>150?"bad":a.t>85?"sun":"green",grow:1}); if(S.fin) seq(6,i=>B.push(part("bar","fin"+i,-190+i*24,-55,{w:9,d:66,h:120,m:"steel",delay:i*40}))); return {B:[...B,q,t,l,part("battery","bat",-295,20)],L:[under(q,S.fin?"방열판을 붙임":"방열판 없음",{dy:66}),above(t,a.t>150?"타요!":f(a.t,0)+" °C",{tone:a.t>150?"bad":a.t>85?"sun":"ok"}),above(l,`${f(a.k*12*a.k,1)} W`),under(l,"전등")],W:[wire([[-295,-14],[-295,-130],[240,-130],[240,-26]],run(a.k,1)),wire([[240,68],[240,130],[-130,130],[-130,58]],run(a.k,1,"sun",4)),wire([[-186,20],[-262,20]],run(a.k,1,"sun",1))],V:[[60,20,170]]}; }}
      ]};
  })();

  /* ═════════ 세상을 느끼는 부품 ═════════ */
  const SENSOR_=(()=>{
    const lux=S=>10**S.lx, ldr=l=>1e4*Math.pow(10/l,.7), vL=l=>5*1e4/(1e4+ldr(l)), place=l=>l<3?"촛불 하나 정도":l<30?"어두운 골목":l<300?"저녁의 거실":l<3000?"밝은 교실":"맑은 날 그늘";
    const ntc=t=>1e4*Math.exp(3950*(1/(t+273.15)-1/298.15)), vT=t=>5*ntc(t)/(1e4+ntc(t)), TT=seq(8,i=>-10+i*10), guess=t=>{ const v=vT(t), i=clamp(Math.floor((t+10)/10),0,6), a=vT(TT[i]), b=vT(TT[i+1]); return {v,i,t:TT[i]+10*(a-v)/(a-b)}; };
    // 버튼을 다섯 번 누른 기록: [시각(ms), 값]. 붙거나 떨어질 때 몇 ms 동안 튀어요
    const RAW=(()=>{ const r=rng(11), E=[]; for(const [t,d] of [[50,80],[230,75],[420,90],[600,70],[790,85]]) for(const [s,v] of [[t,1],[t+d,0]]){ let at=s, k=v; E.push([at,k]); for(let i=0;i<(v?3:2)*2;i++){ at+=.2+r()*2.3; k=1-k; E.push([at,k]); } } return E; })();
    const WT=[0,1,2,5,10,20,50,100], count=memo(w=>{ let st=0, n=0; RAW.forEach(([t,v],i)=>{ const end=RAW[i+1]?.[0]??1200; if(v!==st&&end-t>=w){ st=v; n+=v; } }); return n; }), rawAt=t=>{ let v=0; for(const [a,b] of RAW){ if(a>t) break; v=b; } return v; };
    const PU=[0,100,1e4], reads=S=>{ const r=rng(77); const a=seq(10+S.rd,()=>r()<.5?0:1).slice(-10); return S.pu?a.map(()=>S.dn?0:1):S.dn?a.map(()=>0):a; };
    const snd=t=>331.3+.606*t, TS=[0,20,35], echo=S=>{ const t=2*S.cm/100/snd(TS[S.te]); return {t,back:t*343.4/2*100}; };
    // 해 질 녘 빛 40번 재기
    const DUSK=(()=>{ const r=rng(7); let n=0; return seq(40,i=>{ n=n*.35+(r()-.5)*19; return Math.max(2,56-1.3*i+n); }); })(), comp=memo(g=>{ let on=0, k=0; const out=DUSK.map(l=>{ if(!on&&l<30){ on=1; k++; } else if(on&&l>30+g){ on=0; k++; } return on; }); return {out,k}; });
    const TH=[3,10,30,100,300], day=(()=>{ const r=rng(9); let n=0; return seq(1440,m=>{ const t=m/60, d=t<12.5?t-6:19-t; n=n*.8+(r()-.5)*.45; return 10**(Math.max(-.6,d<0?2.6+4.1*d:2.6+2.2*(1-Math.exp(-1.2*d)))+n); }); })();
    const lampDay=memo((th,ra,under)=>{ let on=1, k=0, dark=0, min=0; const out=day.map(l=>{ const s=l+(under&&on?35:0); if(!on&&s<TH[th]){ on=1; k++; } else if(on&&s>TH[th]*(ra?2:1)){ on=0; k++; } if(on) min++; else if(l<10) dark++; return on; }); return {out,k,dark,min}; });
    return {id:"sensor",title:"세상을 느끼는 부품",sub:"빛, 온도, 손끝을 전압으로 바꿔서 자동 가로등까지 만들어요.",legend:SIM,key:"조도 센서 서미스터 바운스 디바운스 풀업 초음파 비교기 히스테리시스",
      init:()=>({step:0,lx:2,tc:23,wt:0,pu:0,dn:0,rd:0,cm:120,te:1,gap:0,th:1,ra:0,un:1}),
      acts:{read:S=>{ S.rd++; }},
      goals:[["빛을 전압으로",0],["표에서 온도 찾기",1],["버튼의 떨림 거르기",2],["떠 있는 입력 붙잡기",3],["메아리로 거리 재기",4],["문턱을 두 개 두기",5],["자동 가로등 완성",6]],
      hud:S=>{ const s=S.step; if(s===0) return [["센서 저항",ohm(ldr(lux(S))),0],["가운데 전압",f(vL(lux(S)))+" V",1]]; if(s===1){ const a=guess(S.tc); return [["잰 전압",f(a.v)+" V",0],["찾은 온도",f(a.t,1)+" °C",1]]; } if(s===2) return [["진짜 누른 횟수","5번",0],["센 횟수",count(WT[S.wt])+"번",1]]; if(s===3){ const a=reads(S); return [["읽은 값",a.at(-1),1],["새는 전류",S.dn&&S.pu?mA(3.3/PU[S.pu]):"거의 0",0]]; } if(s===4){ const a=echo(S); return [["걸린 시간",f(a.t*1000,1)+" ms",0],["계산한 거리",f(a.back,0)+" cm",1]]; }
        if(s===5) return [["켜고 끈 횟수",comp(S.gap).k+"번",1]]; const a=lampDay(S.th,S.ra,S.un); return [["하루에 켠 시간",f(a.min/60,1)+"시간",0],["켜고 끈 횟수",a.k+"번",1],["어두운데 꺼진 때",a.dark+"분",a.dark>5?1:0]]; },
      steps:[
        {n:"빛 센서",k:"직접 해보기",h:"밝으면 저항이 뚝 떨어져요",
         b:`<p>빛 센서는 밝을수록 저항이 작아져요. 10 kΩ 저항과 한 줄로 이으면, 5 V를 나눠 갖는 <b>가운데 전압</b>이 밝기를 알려 줘요.</p>`,
         c:S=>{ const l=lux(S); return ctl(range("밝기","lx",S.lx,0,4,.5,num(l)+" lx","1 lx","1만 lx"))+`<p>${place(l)}예요. 5 V × 10 ÷ (10 + ${f(ldr(l)/1000,ldr(l)<1e3?2:1)}) = <b>${f(vL(l))} V</b>${vL(l)>4.7?"예요. 더 밝아져도 전압이 거의 안 변해요.":"예요."}</p>`; },
         r:`밝은 쪽 차이를 재려면 짝이 되는 저항을 더 작게 골라요. 빛 센서는 부품마다 값 차이가 커서 직접 재서 맞춰요.`,
         scene:S=>{ const l=lux(S), v=vL(l), u=part("bulb","sun",-85,-185,{b:.12+S.lx*.22,w:84,d:84,h:136}), b=part("battery","bat",-265,0), s=part("circuit2Sense","ldr",-85,0,{kind:"ldr",w:76,d:52,h:116}), r=res("r",130,0,{bands:bandsOf(1e4)}), m=part("meter","me",205,-160,{text:f(v)+"V",dial:.7}); return {B:[u,b,s,r,m],L:[above(u,num(l)+" lx",{tone:"sun"}),under(s,ohm(ldr(l))),under(r,"10 kΩ"),above(b,"5 V"),under(m,"가운데 전압")],W:[wire([[-85,-138],[-85,-34]],{n:1+Math.round(S.lx),dur:1.6,tone:"sun"},{tone:"mute"}),wire([[-265,0],[-97,0]],run(v,5,"acc",3)),wire([[-73,0],[245,0],[245,110],[-265,110],[-265,34]],run(v,5,"acc")),wire([[15,0],[15,-160],[158,-160]])]}; }},
        {n:"온도 센서",k:"직접 해보기",h:"전압을 표에서 찾아 온도로",
         b:`<p><b>서미스터</b>는 따뜻해지면 저항이 줄어요. 줄어드는 모양이 휘어 있어서, 칩은 미리 만든 표에서 양옆 두 칸을 찾아 그 사이를 나눠요.</p>`,
         c:S=>{ const a=guess(S.tc), i=a.i; return ctl(range("진짜 온도","tc",S.tc,-10,60,1,S.tc+" °C","−10 °C","60 °C"))+table(["표의 온도","표의 전압"],[i,i+1].map(j=>[TT[j]+" °C",f(vT(TT[j]))+" V"]))+`<p>${f(a.v)} V는 두 칸 사이에 있어요. 나눠 보면 <b>${f(a.t,1)} °C</b>예요.</p>`; },
         r:`표가 촘촘할수록 더 정확해요. 25 °C에서 10 kΩ인 서미스터로 계산했어요.`,
         scene:S=>{ const a=guess(S.tc), s=part("circuit2Sense","ntc",-285,0,{kind:"ntc",hot:clamp((S.tc-15)/45,0,1),w:76,d:52,h:116}), B=TT.map((t,i)=>part("bar","tt"+i,-165+i*62,0,{w:42,d:42,h:vT(t)*34,m:i===a.i||i===a.i+1?"sun":"acc",grow:1})); return {B:[s,...B],L:[under(s,`${f(a.v)} V`),under(B[0],"−10 °C"),under(B[7],"60 °C"),above(B[a.i],`${TT[a.i]}~${TT[a.i+1]} °C 사이`,{tone:"sun",dy:a.i<1?-24:-28})]}; }},
        {n:"버튼 떨림",k:"직접 해보기",h:"한 번 눌렀는데 여러 번이래요",
         b:`<p>버튼 속 쇠붙이는 붙을 때 공처럼 통통 튀어요. 이걸 <b>바운스</b>라고 해요. 다섯 번 누른 기록을 칩이 세게 해 봐요.</p>`,
         c:S=>{ const n=count(WT[S.wt]); return ctl(range("이만큼 그대로면 인정","wt",S.wt,0,7,1,WT[S.wt]+" ms","바로","100 ms"))+`<p>${n>5?`튀는 것까지 세어서 <b>${n}번</b>이래요. 조금 기다렸다가 인정하게 해 보세요.`:n===5?`튀는 동안은 무시해서 <b>딱 5번</b>이에요. 사람은 이 짧은 기다림을 못 느껴요.`:`너무 오래 기다려요. 짧게 누른 것을 놓쳐서 <b>${n}번</b>만 셌어요.`}</p>`; },
         r:`이렇게 거르는 일을 디바운싱이라고 해요. 보통 5~20 ms쯤 기다리고, 저항과 콘덴서로 거르기도 해요.`,
         scene:S=>{ const n=count(WT[S.wt]), b=part("circuit2Sense","btn",-240,0,{kind:"button",on:true,w:104,d:96,h:84}), m=part("monitor","scope",-10,0,{w:220,d:60,h:160,data:seq(221,i=>rawAt(48+i*.05)*.86+.06),st:n===5?"ok":"bad"}), c=part("meter","cnt",225,0,{text:n+"번",dial:n===5?.5:.9,w:92,d:50,h:138}); return {B:[b,m,c],L:[under(b,"버튼"),under(m,"누른 순간 11 ms",{dy:92}),under(c,"칩이 센 횟수"),above(c,n===5?"맞아요":"틀려요",{tone:n===5?"ok":"bad"})],W:[link(b,m),link(m,c)]}; }},
        {n:"떠 있는 입력",k:"직접 해보기",h:"아무 데도 안 이으면 0일까요?",
         b:`<p>버튼을 떼면 핀이 어디에도 안 이어져 <b>아무 값</b>이나 나와요. 저항으로 3.3 V에 살짝 붙잡아요.</p>`,
         c:S=>ctl(picks("붙잡는 저항","pu",["없음","100 Ω","10 kΩ"],S.pu)+GAP+picks("버튼","dn",["뗌","누름"],S.dn)+GAP+act("read","한 번 더 읽기"))+`<p>${S.dn?(S.pu===1?"0이지만 <b>33 mA</b>가 헛되이 흘러 전지가 닳아요.":S.pu?"0이에요. 새는 전류는 0.3 mA뿐이에요.":"땅에 닿은 동안은 0으로 잘 읽혀요."):S.pu?"저항이 핀을 3.3 V로 끌어당겨서 늘 1이에요.":"누르지도 않았는데 0과 1이 <b>멋대로</b> 나와요."}</p>`,
         r:`풀업 저항이라고 해요. 많은 칩은 핀 안에 풀업이 있어서 프로그램으로 켜요.`,
         scene:S=>{ const a=reads(S), b=part("battery","bat",-265,-120), r=S.pu?res("r",-110,-120,{bands:bandsOf(PU[S.pu]),hot:S.pu===1&&S.dn?1:0}):null, k=part("circuit2Sense","btn",10,0,{kind:"button",on:!!S.dn,w:76,d:70,h:60}), c=part("ic","mcu",190,-120,{text:"칩",w:110,d:70}), i=S.dn&&S.pu?3.3/PU[S.pu]:0, H=a.map((v,j)=>part("bar","rd"+j,-190+j*46,190,{w:30,d:30,h:v?46:6,m:v?"sun":"steel"})); return {B:[b,...(r?[r]:[]),k,c,...H],L:[above(b,"3.3 V"),...(r?[above(r,ohm(PU[S.pu]))]:[]),under(k,S.dn?"누름":"뗌"),roof(c,`읽은 값 ${a.at(-1)}`,{tone:!S.pu&&!S.dn?"bad":"ok"}),{id:"hist",x:17,y:190,z:0,dy:58,text:"최근에 읽은 열 번",tone:"mute"}],W:[...(r?[wire([[-265,-120],[10,-120]],run(i,.033,"bad",3))]:[]),wire([[10,-120],[130,-120]]),wire([[10,-120],[10,-40]],run(i,.033,"bad",2)),wire([[10,40],[10,90],[-265,90],[-265,-86]],run(i,.033,"bad",4))]}; }},
        {n:"거리",k:"직접 해보기",h:"메아리가 오는 시간을 재요",
         b:`<p><b>초음파 센서</b>는 안 들리는 높은 소리를 쏘고 메아리를 기다려요. 갔다가 오는 시간이라 <b>반으로 나눠야</b> 거리예요.</p>`,
         c:S=>{ const a=echo(S), e=Math.round(a.back)-S.cm; return ctl(range("상자까지 거리","cm",S.cm,10,300,10,S.cm+" cm","10 cm","300 cm")+picks("공기 온도","te",TS.map(t=>t+" °C"),S.te))+`<p>${f(a.t*1000,1)} ms 걸렸어요. 센서가 20 °C 소리 빠르기로 계산하면 <b>${f(a.back,0)} cm</b>예요. ${e?`온도 때문에 ${Math.abs(e)} cm ${e>0?"멀게":"가깝게"} 나왔어요.`:"거의 맞아요."}</p>`; },
         r:`문 앞 자동 전등은 보통 사람 몸의 적외선이 움직이는 것을 느끼는 PIR 센서를 써요.`,
         scene:S=>{ const s=part("circuit2Sense","sonar",-270,0,{kind:"sonar",w:56,d:120,h:74}), x=-180+S.cm*1.5, w=part("pack","wall",x+28,0,{w:56,d:170,h:120,m:"card"}), T=.7+S.cm/110; return {B:[s,w],L:[under(s,"초음파 센서"),above(w,`${S.cm} cm`)],W:[{p:[[-232,31,40],[x-6,31,40]],tone:"mute",flow:{n:2,dur:T,tone:"acc"}},{p:[[x-6,-31,40],[-232,-31,40]],tone:"mute",flow:{n:2,dur:T,tone:"sun"}}],V:[[340,0,130]]}; }},
        {n:"문턱 두 개",k:"직접 해보기",h:"해 질 녘에 전등이 깜박깜박해요",
         b:`<p><b>비교기</b>는 전압이 문턱보다 큰지만 답해요. 30 lx보다 어두우면 켜게 했더니, 구름이 지날 때마다 깜박여요. 끄는 문턱을 더 높여 봐요.</p>`,
         c:S=>{ const a=comp(S.gap); return ctl(range("두 문턱 사이","gap",S.gap,0,20,2,S.gap+" lx","0","20 lx"))+`<p>${S.gap?`30보다 어두우면 켜고, <b>${30+S.gap}</b>보다 밝아야 꺼요. `:"켜는 값과 끄는 값이 같아요. "}${a.k===1?"이제 <b>한 번만</b> 켜져요.":`저녁 동안 <b>${a.k}번</b>이나 켜지고 꺼져요.`}</p>`; },
         r:`히스테리시스라고 해요. 에어컨과 냉장고도 켜는 온도와 끄는 온도를 다르게 둬서 자주 껐다 켜지 않아요.`,
         scene:S=>{ const a=comp(S.gap), B=DUSK.map((l,i)=>part("bar","d"+i,-268+i*12.2,0,{w:11,d:34,h:l*2.2,m:a.out[i]?"sun":"steel"})), l=part("circuit2Light","lamp",285,-20,{kind:"street",b:1}), ln=(v,t)=>({p:[[-275,18,v*2.2],[222,18,v*2.2]],tone:t,over:1}); return {B:[...B,l],L:[{id:"lo",x:-275,y:18,z:66,dy:20,text:"켜기 30 lx",tone:"sun"},...(S.gap?[{id:"hi",x:222,y:18,z:(30+S.gap)*2.2,dy:-22,text:`끄기 ${30+S.gap} lx`,tone:"mute"}]:[]),{id:"ax",x:-20,y:18,z:0,dy:34,text:"노란 기둥은 전등이 켜진 때",tone:"mute"}],W:[ln(30,"sun"),...(S.gap?[ln(30+S.gap,"mute")]:[])]}; }},
        {n:"가로등",k:"직접 해보기",h:"빛 센서로 가로등을 완성해요",legend:"기둥은 한 시간씩의 밝기예요. 노랑은 등이 켜진 때, 보라는 켜고 끈 때예요.",
         b:`<p>하루 빛을 1분마다 재며 켜고 꺼요. 하루 <b>두 번만</b> 바뀌고, 어두운데 꺼진 때가 없게 맞춰 보세요.</p>`,
         c:S=>{ const a=lampDay(S.th,S.ra,S.un); return ctl(range("켜는 밝기","th",S.th,0,4,1,TH[S.th]+" lx","3 lx","300 lx")+picks("끄는 밝기","ra",["켜는 값과 같게","두 배로"],S.ra)+GAP+picks("센서 자리","un",["등 위쪽","등 바로 아래"],S.un))+`<p>${a.k>40?"제 불빛을 아침으로 알고 끄고, 어두우니 또 켜요. <b>밤새 깜박여요.</b>":a.k>2?`해 뜰 때와 질 때 깜박여요. 끄는 밝기를 높여 보세요.`:a.dark>5?"늦게 켜져서 길이 어두운 때가 있어요. 켜는 밝기를 높여 보세요.":"아침에 한 번 꺼지고, 저녁에 한 번 켜져요. <b>완성이에요!</b>"}</p>`; },
         scene:S=>{ const a=lampDay(S.th,S.ra,S.un), B=seq(24,h=>{ const on=a.out.slice(h*60,h*60+60).reduce((x,y)=>x+y,0)/60, l=Math.log10(Math.max(.3,day[h*60+30])); return part("bar","h"+h,-250+h*17,60,{w:13,d:40,h:8+(l+.6)*24,m:on>.95?"sun":on>.02?"violet":"steel",grow:1}); }), bad=a.k>2, la=part("circuit2Light","lamp",245,40,{kind:"street",b:1,w:100,d:120,h:200}), s=part("circuit2Sense","ldr",245,S.un?150:30,{kind:"ldr",w:46,d:34,h:70,z:S.un?0:208}); return {B:[...B,la,s],L:[{id:"say",x:245,y:40,z:0,dy:S.un?-24:44,text:bad?"깜박깜박":a.dark>5?"조금 늦어요":"잘돼요",tone:bad?"bad":a.dark>5?"sun":"ok"},S.un?under(s,"센서"):{...above(s,"센서"),x:s.x+90,dy:26,z:s.z+40},{id:"t0",x:-250,y:60,z:0,dy:36,text:"0시",tone:"mute"},{id:"t12",x:-46,y:60,z:0,dy:36,text:"낮 12시",tone:"mute"}],V:[[245,40,300]]}; }}
      ]};
  })();
  return [LED_,BJT_,SENSOR_];
})();
