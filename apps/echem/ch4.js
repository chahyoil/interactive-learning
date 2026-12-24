"use strict";
/* ═════════ 전기화학 4장: 부식 막기와 연료전지 ═════════ */

/* ───── 새 부품 1: 금속판(물방울, 칠한 자리, 막, 흠집)과 배(kind:"ship") ───── */
ART.echem4Plate=(w,d,h,o)=>{
  if(o.kind==="ship"){
    const D=d, red=["#e08a76","#b4503c","#8f3a2b"];
    let s=pg([[w,D/2,h],[w*.8,0,h],[w*.73,D*.2,0],[w*.87,D/2,0]],"#35445f");
    s+=pg([[0,D,h],[w*.8,D,h],[w*.73,D*.8,0],[w*.07,D*.8,0]],"#5b6c8a")+pg([[0,D*.9,h*.5],[w*.77,D*.9,h*.5],[w*.73,D*.8,0],[w*.07,D*.8,0]],red[1]);
    s+=pg([[w*.8,D,h],[w,D/2,h],[w*.87,D/2,0],[w*.73,D*.8,0]],"#44546f")+pg([[w*.77,D*.9,h*.5],[w*.935,D/2,h*.5],[w*.87,D/2,0],[w*.73,D*.8,0]],red[2]);
    s+=pg([[0,0,h],[w*.8,0,h],[w,D/2,h],[w*.8,D,h],[0,D,h]],"#c3cedb")+cube(w*.1,D*.2,h,w*.24,D*.55,34,MAT.white)+cube(w*.16,D*.34,h+34,w*.08,D*.26,22,MAT.bad);
    if(o.rust) for(const [fx,fz] of [[.2,.2],[.34,.34],[.47,.16],[.58,.3],[.66,.18]]) s+=pg([[w*fx,D*.93,h*fz+9],[w*fx+17,D*.93,h*fz+5],[w*fx+12,D*.93,h*fz-6],[w*fx-3,D*.93,h*fz-3]],"#b5651d",NOL);
    const k=Math.max(.18,o.left??1);
    for(let i=0;i<(o.zn||0);i++) s+=cube(w*(.1+i*.11),D*.9,h*.18,30*k+6,9,15*k+4,MAT.steel);
    return s;
  }
  const coat=o.coat||0, base=h-coat, m=MAT[o.m||"steel"];
  let s=cube(0,0,0,w,d,base,m); if(coat) s+=cube(0,0,base,w,d,coat,MAT[o.cm||"acc"]);
  if(o.scratch) s+=onT(w*.47,d*.06,w*.07,d*.88,h,o.rusty?"#a9571f":m[1]);
  for(const [fx,fy,r,c] of o.spots||[]) s+=disc(w*fx,d*fy,h,r,c,NOL);
  if(o.drop){ const R=Math.min(w,d)*.44, [a,b]=P(w/2,d/2,h), col=v=>v===0?"var(--bad)":v===1?"var(--acc)":"rgba(120,180,240,.12)";
    s+=disc(w/2,d/2,h,R,"rgba(120,180,240,.45)");
    s+=`<ellipse class="i" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="${(R*.8*RX).toFixed(1)}" ry="${(R*.8*RY).toFixed(1)}" style="fill:none;stroke:${col(o.rim)};stroke-width:${(R*.2).toFixed(1)};opacity:.75"/>`;
    s+=disc(w/2,d/2,h,R*.45,col(o.mid),'class="n" opacity=".75"'); }
  return s;
};
SIZE.echem4Plate=[260,170,34];

/* ───── 새 부품 2: 연료전지 조각. kind = plate(전극) | mem(막) | stack(쌓은 전지) | lamp(전구) ───── */
ART.echem4Cell=(w,d,h,o)=>{
  const m=MAT[o.m||"steel"];
  if(o.kind==="mem") return cube(0,0,0,w,d,h,MAT.sun)+onR(d*.1,h*.1,d*.8,h*.8,w,"rgba(255,255,255,.35)");
  if(o.kind==="stack"){ const n=Math.max(1,Math.min(24,o.cells||1)), e=12, g=(w-e*2)/n; let s=cube(0,0,0,e,d,h,MAT.navy);
    for(let i=0;i<n;i++) s+=cube(e+i*g,4,4,g*.72,d-8,h-12,i%2?MAT.steel:MAT.sun);
    return s+cube(w-e,0,0,e,d,h,MAT.navy); }
  if(o.kind==="lamp"){ const [a,b]=P(w/2,d/2,h*.66), r=h*.3;
    return cyl(w/2,d/2,0,w*.34,h*.22,MAT.navy)+cyl(w/2,d/2,h*.22,w*.18,h*.16,MAT.steel)+(o.lit?`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(r*1.55).toFixed(1)}" style="fill:var(--sun-l);opacity:.45"/>`:"")+`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r.toFixed(1)}" style="fill:${o.lit?"var(--sun)":"#e6ecf3"}"/>`; }
  let s=cube(0,0,0,w,d,h,m);
  for(let i=0;i<4;i++) s+=onR(d*(.12+i*.21),h*.1,d*.1,h*.8,w,"rgba(16,26,48,.4)");
  if(o.text) s+=word(o.text,"T",w/2,d/2,h,o.fs||18,"#1c2940");
  return s;
};
SIZE.echem4Cell=[40,120,120];

/* ───── 새 부품 3: 기체 통. fill(0~1)만큼 차요 ───── */
ART.echem4Tank=(w,d,h,o)=>{
  const r=w/2-3, x=w/2, y=d/2, H=h-16, m=MAT[o.m||"teal"], [a,b]=P(x,y,0), rx=r*RX, ry=r*RY, q=v=>v.toFixed(1);
  let s=disc(x,y,0,r,"rgba(150,185,225,.35)"); const f=Math.max(0,Math.min(1,o.fill??1));
  if(f>.01) s+=cyl(x,y,1,r-2,H*f,m);
  s+=`<path d="M${q(a-rx)} ${q(b-H)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-H)}" style="fill:rgba(150,190,235,.18)"/><ellipse cx="${q(a)}" cy="${q(b-H)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.3)"/>`;
  s+=cyl(x,y,H,r*.22,12,MAT.steel);
  if(o.text) s+=word(o.text,"F",x,y+r*.8,H*.55,o.fs||19,"#1c2940");
  return s;
};
SIZE.echem4Tank=[80,80,130];

/* ═════════ 1. 녹은 작은 전지예요 ═════════ */
const CORRCELL=(()=>{
  const RED="var(--bad)", BLUE="var(--acc)";
  const tag=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,text,tone,dy});
  const plate=(o={})=>part("echem4Plate","pl",0,0,o);
  const WATER=[["마른 공기",0,"물이 없으면 이온이 다닐 길이 없어요. 이 작은 전지는 거의 <b>멈춰</b> 있어요."],["수돗물",2,"녹은 이온이 조금이라 전류가 <b>천천히</b> 흘러요. 그래도 녹은 슬어요."],["소금물",9,"이온이 많아 전류가 <b>잘 흘러요.</b> 그래서 훨씬 빨리 녹슬어요."]];
  const PAIR=[["구리",.34,"card"],["아연",-.76,"white"]];
  return {id:"corrosion-cell",title:"녹은 작은 전지예요",sub:"쇳덩이 하나 위에서도 전지처럼 전자가 옮겨 가요.",legend:"그림은 원리를 보여 주는 모형이에요.",key:"부식 녹 산화 환원 갈바니 물방울 소금물 이종 금속",
    init:()=>({step:0,mid:-1,rim:-1,ne:0,nfe:0,water:1,pair:0,who:-1,area:1}),
    goals:[["쇠 위의 두 자리",0],["물방울 속 산소 차이",1],["녹는 곳과 받는 곳",3],["소금물이 빠른 이유",4],["다른 금속이 닿을 때",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["자리","두 곳",0]]; if(s===1) return [["칠한 자리",`${(S.mid>=0)+(S.rim>=0)} / 2`,1]]; if(s===2) return [["철 1개가 내는 전자",S.ne?S.ne+"개":"?",1]];
      if(s===3) return [["산소 분자 1개가 받는 전자","4개",0],["철이 내는 전자",S.nfe?S.nfe*2+"개":"?",1]]; if(s===4) return [["물",WATER[S.water][0],0],["녹스는 빠르기(예시)",String(WATER[S.water][1]),1]];
      if(s===5) return [["철","-0.44 V",0],[PAIR[S.pair][0],(PAIR[S.pair][1]>0?"+":"")+PAIR[S.pair][1].toFixed(2)+" V",1]]; return [["녹는 자리 1칸의 전류",S.area+"배",1]]; },
    steps:[
      {n:"두 자리",k:"개념",h:"한 쇳덩이에 두 극이 생겨요",
       b:`<p>녹은 <b>작은 전지</b>가 만드는 일이에요. 쇠가 녹는 자리(-극)와 전자를 쓰는 자리(+극)가 따로 생겨요.</p><p>전자는 쇠 속으로, 이온은 물속으로 다녀요. 이런 일을 <b>부식</b>이라고 해요.</p>`,
       r:`두 자리는 눈에 안 보일 만큼 작고 가까울 때도 많고, 시간이 지나며 옮겨 다니기도 해요.`,
       scene:()=>{ const a=plate({spots:[[.22,.55,26,RED],[.78,.45,26,BLUE]]}); return {B:[a],L:[tag("an",-73,8,34,"녹는 자리 (-극)","bad",-48),tag("ca",73,-8,34,"받는 자리 (+극)","",-48),under(a,"쇳덩이 하나")],W:[{p:[[-73,8,36],[73,-8,36]],tone:"solid",over:1,arrow:1,flow:go2(2,"sun",3)}]}; }},
      {n:"물방울",k:"직접 해보기",h:"어디가 녹을지 칠해 보세요",
       b:`<p>물방울 <b>가장자리</b>는 공기와 가까워 산소가 많아요. <b>가운데</b>는 산소가 모자라요. 두 곳에 할 일을 정해 주세요.</p>`,
       c:S=>ctl(picks("가운데","mid",["철이 녹음","산소가 받음"],S.mid)+GAP+picks("가장자리","rim",["철이 녹음","산소가 받음"],S.rim))+`<p>${S.mid<0||S.rim<0?"두 곳을 모두 골라 보세요.":S.mid===0&&S.rim===1?"<b>맞아요.</b> 산소가 많은 가장자리에서 받고, 모자란 가운데의 철이 녹아요.":"산소를 받으려면 <b>산소가 많은 곳</b>이 유리해요. 다시 골라 보세요."}</p>`,
       r:`그래서 물방울 자국은 흔히 가운데가 패이고, 녹 부스러기는 그 둘레에 쌓여요.`,
       scene:S=>{ const a=plate({drop:1,mid:S.mid,rim:S.rim}), ok=S.mid===0&&S.rim===1; return {B:[a],L:[tag("m",0,0,34,"가운데",ok?"bad":"mute",-30),tag("e",70,-50,34,"가장자리",ok?"":"mute",-52),under(a,"쇠 위의 물방울")]}; }},
      {n:"녹는 곳",k:"직접 해보기",h:"철은 전자를 내놓고 녹아요",
       b:`<p>철 원자가 전자를 두고 물속으로 들어가 <b>Fe²⁺</b> 이온이 돼요. 전자를 잃는 일이 <b>산화</b>예요. 전자는 몇 개일까요?</p>`,
       c:S=>ctl(picks("Fe → Fe²⁺ + 전자 ?개","ne",["1개","2개","3개"],S.ne-1>=0?S.ne-1:-1).replace(/data-val="(\d)"/g,(m,i)=>`data-val="${+i+1}"`))+`<p>${!S.ne?"오른쪽과 왼쪽의 전하 합이 같아야 해요.":S.ne===2?"<b>맞아요.</b> 0 = (+2) + (-2)예요. 전자는 쇠를 타고 받는 자리로 가요.":`전하 합이 ${2-S.ne>0?"+":""}${2-S.ne}이 돼서 왼쪽의 0과 안 맞아요.`}</p>`,
       r:`처음 생긴 Fe²⁺는 물속에서 산소를 더 만나 Fe³⁺가 되기도 해요.`,
       scene:S=>{ const a=plate({spots:[[.3,.5,30,"#7a3d20"]]}), ion=part("pack","fe",-52,0,{z:110,w:62,d:46,h:38,m:"bad",text:"Fe²⁺"}), es=seq(S.ne,i=>part("pack","el"+i,30+i*46,0,{z:34,w:30,d:30,h:22,m:"sun",text:"e⁻"})); return {B:[a,ion,...es],L:[above(ion,"물속으로",{tone:"bad"}),under(a,"철")],W:[{p:[[-52,0,36],[-52,0,106]],tone:"bad",arrow:1,over:1}]}; }},
      {n:"받는 곳",k:"직접 해보기",h:"산소가 그 전자를 받아요",
       b:`<p>받는 자리에서는 <b>O₂ + 2H₂O + 4e⁻ → 4OH⁻</b>예요. 전자를 얻는 <b>환원</b>이죠. 산소 분자 1개의 짝이 되려면 철은 몇 개 녹아야 할까요?</p>`,
       c:S=>ctl(picks("녹는 철 원자","nfe",["1개","2개","4개"],[1,2,4].indexOf(S.nfe)).replace(/data-val="(\d)"/g,(m,i)=>`data-val="${[1,2,4][i]}"`))+`<p>${!S.nfe?"내놓은 전자와 받는 전자의 수가 같아야 해요.":S.nfe===2?"<b>맞아요.</b> 2 × 2 = 4개예요. 생긴 Fe²⁺와 OH⁻가 만나 녹의 재료가 돼요.":S.nfe<2?"전자가 2개 모자라요.":"전자가 4개 남아요."}</p>`,
       r:`그 뒤로도 산소와 물이 더 붙어 붉은 녹(수화된 산화철)이 돼요.`,
       scene:S=>{ const o2=part("echem4Tank","o2",150,0,{w:70,d:70,h:96,text:"O₂",m:"acc"}), fe=seq(S.nfe,i=>part("pack","f"+i,-170+(i%2)*56,-28+Math.floor(i/2)*60,{w:46,d:46,h:36,m:"bad",text:"Fe"})), es=seq(S.nfe*2,i=>part("pack","el"+i,-30+(i%4)*4,-106+i*31,{w:26,d:24,h:18,m:"sun",text:"e⁻",fs:11})); return {B:[o2,...es,...fe],L:[above(o2,"전자 4개 필요",{tone:"mute"}),tag("fl",-140,40,0,S.nfe?`철 ${S.nfe}개`:"철을 골라 보세요",S.nfe===2?"ok":"mute",56)],V:[[-200,0,60],[0,110,0]]}; }},
      {n:"소금물",k:"직접 해보기",h:"소금물은 왜 빨리 녹슬까요?",
       b:`<p>전지가 돌려면 물속에서 <b>이온이 다녀야</b> 해요. 물을 바꿔 가며 비교해 보세요.</p>`,
       c:S=>ctl(picks("쇠에 닿은 것","water",WATER.map(x=>x[0]),S.water))+`<p>${WATER[S.water][2]}</p>`,
       r:`소금의 염화 이온은 쇠의 보호막을 깨기도 해요. 겨울에 뿌린 제설제가 차를 녹슬게 하는 까닭이에요.`,legend:EX,
       scene:S=>{ const v=WATER[S.water][1], a=part("echem4Plate","pl",-90,0,{w:220,d:150,drop:S.water?1:0,mid:S.water?0:-1,rim:S.water?1:-1,spots:v>5?[[.5,.5,24,"#a9571f"],[.36,.6,12,"#a9571f"],[.62,.38,14,"#a9571f"]]:v?[[.5,.5,11,"#a9571f"]]:[]}), b=part("bar","sp",180,0,{h:4+v*18,m:v>5?"bad":"sun",grow:1}); return {B:[a,b],L:[under(a,WATER[S.water][0]),above(b,v?(v>5?"빨라요":"느려요"):"거의 멈춤",{tone:v>5?"bad":"mute"})],V:[[180,0,210]]}; }},
      {n:"닿은 금속",k:"직접 해보기",h:"다른 금속이 닿으면 누가 녹죠?",
       b:`<p>금속마다 전자를 내놓으려는 정도가 달라요. 표준 전위가 <b>더 낮은 쪽</b>이 보통 먼저 녹아요. 철은 -0.44 V예요.</p>`,
       c:S=>ctl(picks("철에 붙일 금속","pair",PAIR.map(x=>x[0]),S.pair)+GAP+picks("녹는 쪽은?","who",["철","붙인 금속"],S.who))+`<p>${S.who<0?"녹는 쪽을 골라 보세요.":S.who===(S.pair?1:0)?`<b>맞아요.</b> ${S.pair?"아연(-0.76 V)이 대신 녹아요.":"구리에 닿은 철은 더 빨리 녹아요."} 이것이 <b>갈바니 부식</b>이에요.`:"전위를 다시 견줘 보세요. 낮은 쪽이 전자를 내놓아요."}</p>`,
       scene:S=>{ const z=S.pair, done=S.who===(z?1:0), fe=part("echem4Plate","pl",-75,0,{w:150,d:130,spots:done&&!z?[[.6,.5,26,"#a9571f"],[.4,.72,12,"#a9571f"]]:[]}), ot=part("echem4Plate","ot",75,0,{w:150,d:130,m:PAIR[z][2],spots:done&&z?[[.4,.5,24,"#8c949f"],[.62,.3,12,"#8c949f"]]:[]}); return {B:[fe,ot],L:[under(fe,"철"),under(ot,PAIR[z][0]),...(done?[tag("go",z?75:-75,0,34,"여기가 녹아요","bad",-50)]:[])],W:[{p:z?[[60,0,36],[-60,0,36]]:[[-60,0,36],[60,0,36]],tone:"solid",over:1,arrow:1,flow:done?go2(1.6):null}]}; }},
      {n:"넓이",k:"직접 해보기",h:"작은 쪽이 녹으면 더 위험해요",
       b:`<p>받는 자리가 넓으면 전자를 많이 써요. 그 전자를 <b>좁은 녹는 자리</b>가 혼자 대야 해요. 구리판의 넓이를 키워 보세요.</p>`,
       c:S=>ctl(range("받는 넓이 ÷ 녹는 넓이","area",S.area,1,10,1,S.area+"배","비슷","아주 넓음"))+`<p>${S.area===1?"넓이가 비슷하면 녹는 일이 고르게 나뉘어요.":`좁은 철 한 칸이 감당하는 전류가 약 <b>${S.area}배</b>가 돼요. 깊게 빨리 파여요.`}</p>`,
       r:`구리판에 쇠못을 박으면 못이 빨리 상해요. 녹슨 재료가 약해지는 이야기는 material 앱으로 이어져요.`,legend:"산소가 넓이만큼 고르게 닿는다고 본 어림이에요.",
       scene:S=>{ const k=S.area, W=70+k*26, fe=part("echem4Plate","pl",-150,0,{w:70,d:120,spots:[[.5,.5,10+k*2.2,"#a9571f"]]}), cu=part("echem4Plate","ot",-105+W/2,0,{w:W,d:120,m:"card"}); return {B:[fe,cu],L:[under(fe,"좁은 철",{tone:k>4?"bad":"mute"}),tag("cu",-105+W/2,0,34,`구리 ${k}배`,"sun",-52)],V:[[230,0,0]]}; }}
    ]};
})();

/* ═════════ 2. 얼마나 빨리 줄어들까 ═════════ */
const CORRRATE=(()=>{
  const F=96485, M=55.85, RHO=7.87, YEAR=365*24*3600;
  const gram=(amp,sec)=>amp*sec*M/(2*F);                 // 패러데이 법칙 (철, 전자 2개)
  const mmYear=uA=>gram(uA*1e-6,YEAR)/RHO*10;            // µA/cm² → mm/년
  const ENV=[["마른 실내",.001,"물이 거의 없어서 아주 천천히 녹슬어요."],["도시 바깥",.04,"비와 이슬에 자주 젖고, 공기 속 오염 물질도 거들어요."],["바닷가",.12,"소금기가 붙어 물기를 오래 붙잡아요. 덥고 습하면 더 빨라요."]];
  const RT=[.05,.1,.3], MIN=6;
  const tag=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,text,tone,dy});
  const left=S=>(S.now-MIN)/RT[S.rt];
  return {id:"corrosion-rate",title:"얼마나 빨리 줄어들까",sub:"부식 전류를 알면 줄어드는 질량과 두께를 셀 수 있어요.",legend:"패러데이 법칙으로 실제 계산한 값이에요.",key:"부식 속도 전류 밀도 패러데이 수명 두께 점검 주기",
    init:()=>({step:0,ma:10,area:1,j:10,env:1,thick:6,now:9,rt:1,gap:5,fast:0}),
    goals:[["전류로 질량 세기",0],["두께로 바꾸기",1],["환경마다 다른 속도",3],["수명 어림하기",4],["점검 주기 정하기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["1년 전하",big(S.ma/1000*YEAR)+" C",0],["녹은 철",num(gram(S.ma/1000,YEAR))+" g",1]];
      if(s===1) return [["녹은 철",num(gram(.01,YEAR))+" g",0],["깎인 두께",(gram(.01,YEAR)/RHO/(S.area*1e4)*10).toFixed(3)+" mm",1]];
      if(s===2) return [["1년에",mmYear(S.j).toFixed(2)+" mm",0],["10년에",(mmYear(S.j)*10).toFixed(1)+" mm",1]];
      if(s===3) return [["1년에 깎임(어림)",ENV[S.env][1]+" mm",1]]; if(s===4) return [["두께",S.thick+" mm",0],["다 없어질 때까지",num(S.thick/ENV[S.env][1])+"년",1]];
      if(s===5) return [["여유 두께",(S.now-MIN).toFixed(1)+" mm",0],["남은 시간",num(left(S))+"년",1]];
      return [["남은 수명","20년",0],["다음 점검 때 두께",(8-.1*(S.fast?2:1)*S.gap).toFixed(1)+" mm",1]]; },
    steps:[
      {n:"전류와 양",k:"직접 해보기",h:"전류를 알면 녹은 양이 보여요",
       b:`<p>철 1개가 녹으면 전자 2개가 나와요. 그래서 흐른 <b>전하</b>를 세면 녹은 철의 양을 알아요. <b>패러데이 법칙</b>이에요.</p>`,
       c:S=>ctl(range("부식 전류","ma",S.ma,1,100,1,S.ma+" mA","약함","셈"))+`<p>${S.ma} mA × 1년 ÷ (2 × 96485) × 55.85 = <b>${num(gram(S.ma/1000,YEAR))} g</b></p>`,
       r:`작은 전류라도 1년 내내 흐르면 꽤 많은 쇠가 사라져요.`,
       scene:S=>{ const g=gram(S.ma/1000,YEAR), a=part("echem4Plate","pl",-110,0,{w:200,d:150,spots:[[.5,.5,8+S.ma*.4,"#a9571f"]]}), b=part("bar","g",150,0,{h:4+g*.2,m:"bad",grow:1}); return {B:[a,b],L:[under(a,"쇠판"),above(b,`1년에 ${num(g)} g`,{tone:"bad"})],V:[[150,0,215]]}; }},
      {n:"두께로",k:"직접 해보기",h:"같은 양도 넓으면 얇게 깎여요",
       b:`<p>10 mA가 1년 흘러 녹은 철을 넓이에 고르게 폈어요. 두께는 <b>질량 ÷ 밀도 ÷ 넓이</b>예요. 철의 밀도는 7.87 g/cm³예요.</p>`,
       c:S=>ctl(range("녹는 넓이","area",S.area,.1,5,.1,S.area.toFixed(1)+" m²","좁게","넓게"))+`<p>${num(gram(.01,YEAR))} g ÷ 7.87 ÷ ${num(S.area*1e4)} cm² = <b>${(gram(.01,YEAR)/RHO/(S.area*1e4)*10).toFixed(3)} mm</b></p>`,
       r:`실제로는 고르게 깎이지 않고 한 곳만 깊게 파이기도 해요. 그러면 훨씬 빨리 뚫려요.`,
       scene:S=>{ const w=90+S.area*44, a=part("echem4Plate","pl",0,0,{w,d:150,spots:[]}), mm=gram(.01,YEAR)/RHO/(S.area*1e4)*10; return {B:[a],L:[under(a,`넓이 ${S.area.toFixed(1)} m²`),tag("t",0,0,34,`${mm.toFixed(3)} mm 깎임`,S.area<.5?"bad":"sun",-40)],V:[[-160,0,0],[160,0,90]]}; }},
      {n:"전류 밀도",k:"직접 해보기",h:"10년 뒤 쇠판은 얼마나 얇을까요?",
       b:`<p>1 cm²마다 흐르는 전류를 <b>전류 밀도</b>라고 해요. 철은 1 µA/cm²가 1년에 약 0.012 mm예요. 왼쪽은 새 판, 오른쪽은 10년 뒤예요.</p>`,
       c:S=>ctl(range("전류 밀도","j",S.j,1,60,1,S.j+" µA/cm²","느림","빠름"))+`<p>${mmYear(S.j)*10<6?`10년 뒤 두께는 <b>${(8-mmYear(S.j)*10).toFixed(1)} mm</b>예요.`:`10년에 ${(mmYear(S.j)*10).toFixed(1)} mm가 깎여 <b>${(8-mmYear(S.j)*10).toFixed(1)} mm</b>만 남아요. 위험해요.`}</p>`,
       r:`처음 두께를 8 mm로 잡은 계산이에요. 녹이 덮이면 속도가 달라질 수 있어요.`,
       scene:S=>{ const t=8-mmYear(S.j)*10, a=part("echem4Plate","new",-120,0,{w:150,d:150,h:64}), b=part("echem4Plate","pl",120,0,{w:150,d:150,h:Math.max(4,t*8),spots:[[.4,.4,6+S.j*.3,"#a9571f"],[.65,.66,4+S.j*.22,"#a9571f"]]}); return {B:[a,b],L:[under(a,"새 판 8 mm"),under(b,`10년 뒤 ${t.toFixed(1)} mm`,{tone:t<4?"bad":"sun"})]}; }},
      {n:"환경",k:"직접 해보기",h:"어디에 두느냐가 속도를 정해요",
       b:`<p>칠하지 않은 보통 강철을 세 곳에 뒀어요. <b>습기, 소금기, 온도</b>가 속도를 크게 바꿔요.</p>`,
       c:S=>ctl(picks("놓는 곳","env",ENV.map(e=>e[0]),S.env))+`<p>${ENV[S.env][2]}</p>`,
       r:`막대 값은 자릿수를 보는 어림이에요. 같은 바닷가라도 파도와의 거리에 따라 크게 달라요.`,legend:"흔히 알려진 범위에서 고른 어림값이에요.",
       scene:S=>{ const B=chart(ENV.map(e=>e[1]),{sp:160,w:80,d:80,unit:1500,id:"en",tone:i=>i===S.env?(i===2?"bad":"sun"):"steel"}); return {B,L:B.map((b,i)=>(i===1?under:above)(b,`${ENV[i][0]} ${ENV[i][1]} mm`,{tone:i===S.env?"sun":"mute"}))}; }},
      {n:"수명",k:"직접 해보기",h:"두께 ÷ 속도 = 버티는 시간",
       b:`<p>고르게 깎인다면 시간은 나눗셈 한 번이에요. 두께와 장소를 바꿔 보세요.</p>`,
       c:S=>ctl(range("처음 두께","thick",S.thick,1,12,1,S.thick+" mm","얇게","두껍게")+picks("놓는 곳","env",ENV.map(e=>e[0]),S.env))+`<p>${S.thick} ÷ ${ENV[S.env][1]} = <b>${num(S.thick/ENV[S.env][1])}년</b>. ${S.env?"뚫리기 훨씬 전에 약해지니 그대로 믿으면 안 돼요.":"마른 곳에서는 녹이 거의 걱정거리가 아니에요."}</p>`,
       scene:S=>{ const y=S.thick/ENV[S.env][1], a=part("echem4Plate","pl",-100,0,{w:170,d:140,h:S.thick*8}), c=part("clock","ck",130,0,{t:Math.max(.03,Math.min(1,y/100)),st:y<60?"bad":"ok",w:90,d:90,h:110}); return {B:[a,c],L:[under(a,`두께 ${S.thick} mm`),above(c,`${num(y)}년`,{tone:y<60?"bad":"ok"})],V:[[130,0,160]]}; }},
      {n:"허용 두께",k:"직접 해보기",h:"뚫리기 전에 바꿔야 해요",
       b:`<p>탱크나 배관은 버티는 데 필요한 <b>최소 두께</b>가 있어요. 여기서는 6 mm예요. 남은 시간은 (지금 두께 - 6) ÷ 속도예요.</p>`,
       c:S=>ctl(range("지금 잰 두께","now",S.now,6,10,.5,S.now.toFixed(1)+" mm","한계","여유")+picks("깎이는 속도 (1년)","rt",RT.map(v=>v+" mm"),S.rt))+`<p>${S.now===MIN?"여유가 없어요. <b>지금</b> 고치거나 바꿔야 해요.":`(${S.now.toFixed(1)} - 6) ÷ ${RT[S.rt]} = <b>${num(left(S))}년</b>`}</p>`,
       scene:S=>{ const a=part("echem4Plate","new",-120,0,{w:150,d:140,h:36,m:"bad"}), b=part("echem4Plate","pl",120,0,{w:150,d:140,h:S.now*6}); return {B:[a,b],L:[under(a,"최소 6 mm",{tone:"bad"}),under(b,`지금 ${S.now.toFixed(1)} mm`,{tone:S.now<7?"bad":"ok"})]}; }},
      {n:"점검 주기",k:"직접 해보기",h:"언제 다시 재 볼까요?",
       b:`<p>지금 8 mm, 속도는 1년에 0.1 mm예요. 남은 수명은 20년이에요. 속도가 빨라질 수도 있으니 <b>넉넉히 일찍</b> 재요.</p>`,
       c:S=>{ const t=8-.1*(S.fast?2:1)*S.gap; return ctl(range("다시 잴 때까지","gap",S.gap,1,20,1,S.gap+"년 뒤","자주","가끔")+picks("그사이 속도는?","fast",["그대로","2배로"],S.fast))+`<p>${t<MIN-1e-9?"<b>늦었어요.</b> 재기 전에 최소 두께 밑으로 내려가요.":S.gap<=10?"<b>남은 수명의 절반 안</b>이에요. 배관 점검에서 흔히 쓰는 기준이에요.":"지금 속도면 괜찮아도, 빨라지면 놓칠 수 있어요."}</p>`; },
       scene:S=>{ const t=8-.1*(S.fast?2:1)*S.gap, bad=t<MIN-1e-9, a=part("echem4Plate","pl",-90,0,{w:170,d:140,h:Math.max(4,t*7),spots:bad?[[.5,.5,28,"var(--bad)"]]:[]}), c=part("clock","ck",140,0,{t:Math.max(.03,S.gap/20),st:bad?"bad":"ok",w:90,d:90,h:110}); return {B:[a,c],L:[under(a,`그때 ${t.toFixed(1)} mm`,{tone:bad?"bad":"ok"}),above(c,`${S.gap}년 뒤`,{tone:"sun"})],V:[[140,0,160]]}; }}
    ]};
})();

/* ═════════ 3. 대신 녹는 금속 ═════════ */
const SACRIFICE=(()=>{
  const F=96485, YEAR=365*24*3600, ZN=65.38, EFF=.95;
  const kg=(amp,yr)=>amp*yr*YEAR*ZN/(2*F)/EFF/1000;
  const MET=[["마그네슘",-2.37,"white"],["아연",-.76,"steel"],["구리",.34,"card"]];
  const NEED=2, ONE=.5, LOAD=[.5,1,2], USE=20*.85;
  const PLACE=["바닷물 속 배","흙 속 탱크","온수기 속"], PICK=["마그네슘","알루미늄 합금","아연","구리"], AH=[1200,2500,780];
  const GOOD=[[1,2],[0],[0]];
  const WHY=["바닷물은 전류가 잘 통해요. 알루미늄 합금이나 아연이면 충분하고 오래 가요.","흙은 전류가 잘 안 통할 때가 많아요. 전압 차가 큰 <b>마그네슘</b>이 밀어 줘요.","맹물은 전류가 잘 안 통해요. 온수기 속 막대에는 흔히 <b>마그네슘</b>을 써요."];
  const tag=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,text,tone,dy});
  const life=S=>USE/kg(LOAD[S.load],1);
  return {id:"sacrificial-anode",title:"대신 녹는 금속",sub:"더 잘 녹는 금속을 붙여 두면 철 대신 녹아 줘요.",legend:"그림은 원리를 보여 주는 모형이에요.",key:"희생 양극 아연도금 선박 마그네슘 주석 도금 음극 보호",
    init:()=>({step:0,met:1,zn:0,coat:1,cut:0,amp:1,yr:1,load:1,past:0,tin:-1,place:0,pick:-1}),
    goals:[["대신 녹는 조건",0],["배를 지키는 아연",1],["긁힌 도금 비교",2],["양극 질량과 교체",4],["장소에 맞는 금속",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["철","-0.44 V",0],[MET[S.met][0],(MET[S.met][1]>0?"+":"")+MET[S.met][1].toFixed(2)+" V",1]];
      if(s===1) return [["필요한 전류",NEED+" A",0],["아연이 대는 전류",Math.min(NEED,S.zn*ONE).toFixed(1)+" A",1]];
      if(s===2) return [["흠집 난 철",!S.cut?"흠집 없음":S.coat?"안 녹슬어요":"녹슬어요",1]];
      if(s===3) return [["녹은 아연",kg(S.amp,S.yr).toFixed(1)+" kg",1]];
      if(s===4) return [["쓸 수 있는 아연",USE+" kg",0],["남은 양",Math.max(0,USE-kg(LOAD[S.load],S.past)).toFixed(1)+" kg",1]];
      if(s===5) return [["철","-0.44 V",0],["주석","-0.14 V",1]];
      return [["고른 금속",S.pick<0?"–":PICK[S.pick],1]]; },
    steps:[
      {n:"대신",k:"직접 해보기",h:"어떤 금속이 대신 녹아 줄까요?",
       b:`<p>철보다 <b>전자를 더 잘 내놓는</b> 금속을 이어 두면, 그쪽이 녹고 철은 전자를 받아 남아요. 이 금속이 <b>희생 양극</b>이에요.</p>`,
       c:S=>ctl(picks("철에 이을 금속","met",MET.map(m=>m[0]),S.met))+`<p>${S.met<2?`${MET[S.met][0]}의 전위(${MET[S.met][1].toFixed(2)} V)가 철보다 낮아요. <b>${MET[S.met][0]}이 대신 녹아요.</b>`:"구리(+0.34 V)는 철보다 높아요. 거꾸로 <b>철이 더 빨리 녹아요.</b>"}</p>`,
       r:`둘은 금속끼리 이어지고, 같은 물이나 흙에 닿아 있어야 해요. 하나라도 끊기면 보호가 안 돼요.`,
       scene:S=>{ const fe=part("echem4Plate","pl",100,0,{w:170,d:140,spots:S.met===2?[[.45,.5,28,"#a9571f"],[.7,.7,12,"#a9571f"]]:[]}), a=part("echem4Plate","an",-130,0,{w:100,d:100,h:52,m:MET[S.met][2],spots:S.met<2?[[.4,.5,18,"#8c949f"],[.7,.3,10,"#8c949f"]]:[]}); return {B:[a,fe],L:[under(a,MET[S.met][0],{tone:S.met<2?"bad":"mute"}),under(fe,"철",{tone:S.met<2?"ok":"bad"})],W:[{p:S.met<2?[[-78,0,54],[14,0,36]]:[[14,0,36],[-78,0,54]],tone:"solid",over:1,arrow:1,flow:go2(1.6)}]}; }},
      {n:"배",k:"직접 해보기",h:"배 몸통에 아연 덩어리를 붙여요",
       b:`<p>칠이 벗겨진 곳을 지키려면 전류가 2 A 필요하다고 해요. 덩어리 하나는 0.5 A를 대요. 몇 개를 붙일까요?</p>`,
       c:S=>ctl(range("아연 덩어리","zn",S.zn,0,6,1,S.zn+"개","없음","6개"))+`<p>${S.zn*ONE>=NEED?"전류가 넉넉해요. 쇠 대신 <b>아연이 녹아요.</b>":S.zn?`${(NEED-S.zn*ONE).toFixed(1)} A가 모자라요. 일부 쇠는 여전히 녹슬어요.`:"지켜 주는 것이 없어 벗겨진 곳부터 녹슬어요."}</p>`,
       r:`큰 배는 덩어리를 훨씬 많이 달고, 필요한 전류는 물살과 칠 상태에 따라 달라져요.`,legend:EX,
       scene:S=>{ const s=part("echem4Plate","ship",0,0,{kind:"ship",w:420,d:130,h:88,zn:S.zn,rust:S.zn*ONE<NEED}); return {B:[s],L:[under(s,S.zn*ONE>=NEED?"보호되는 배":"녹스는 배",{tone:S.zn*ONE>=NEED?"ok":"bad"})],V:[[0,0,180]]}; }},
      {n:"긁힘",k:"직접 해보기",h:"아연도금은 긁혀도 버텨요",
       b:`<p>쇠에 아연을 얇게 입힌 것이 <b>아연도금 강판</b>이에요. 페인트와 함께 긁어 보고 비교해 보세요.</p>`,
       c:S=>ctl(picks("쇠에 입힌 것","coat",["페인트","아연"],S.coat)+GAP+picks("흠집","cut",["없음","긁기"],S.cut))+`<p>${!S.cut?"흠집이 없으면 둘 다 물과 산소를 막아 줘요.":S.coat?"드러난 쇠 곁의 <b>아연이 대신 녹아서</b> 쇠는 남아요.":"페인트는 막기만 해요. 드러난 쇠가 <b>녹슬기 시작해요.</b>"}${S.cut&&S.coat?" 흠집이 아주 넓으면 못 지켜요.":""}</p>`,
       scene:S=>{ const a=part("echem4Plate","pl",0,0,{w:270,d:170,h:46,coat:12,cm:S.coat?"white":"acc",scratch:S.cut,rusty:!S.coat}); return {B:[a],L:[under(a,S.coat?"아연을 입힌 쇠":"페인트 칠한 쇠"),...(S.cut?[tag("s",0,0,46,S.coat?"아연이 대신 녹아요":"녹이 슬어요",S.coat?"ok":"bad",-46)]:[])]}; }},
      {n:"닳는 양",k:"직접 해보기",h:"아연은 얼마나 닳을까요?",
       b:`<p>아연 1개가 녹으면 전자 2개를 내요. <b>전류 × 시간</b>으로 닳는 질량이 나와요. 아연은 1 mol이 65.38 g이에요.</p>`,
       c:S=>ctl(range("보호 전류","amp",S.amp,.2,3,.2,S.amp.toFixed(1)+" A","작게","크게")+range("지난 시간","yr",S.yr,1,5,1,S.yr+"년","1년","5년"))+`<p>${S.amp.toFixed(1)} A × ${S.yr}년 → <b>${kg(S.amp,S.yr).toFixed(1)} kg</b></p>`,
       legend:"전자의 95%만 보호에 쓰인다고 보고 계산했어요.",
       scene:S=>{ const m=kg(S.amp,S.yr), a=part("echem4Plate","an",-110,0,{w:110,d:110,h:56,m:"steel",spots:[[.5,.5,8+S.amp*9,"#8c949f"]]}), b=part("bar","g",130,0,{h:4+m*1.15,m:"sun",grow:1}); return {B:[a,b],L:[under(a,"아연 양극"),above(b,`${m.toFixed(1)} kg`,{tone:"sun"})],V:[[130,0,210]]}; }},
      {n:"교체",k:"직접 해보기",h:"다 닳기 전에 갈아 끼워요",
       b:`<p>아연 20 kg 중 85%인 17 kg까지 쓰고 바꿔요. 남은 덩어리는 모양이 작아져 전류를 제대로 못 대요.</p>`,
       c:S=>ctl(picks("보호 전류","load",LOAD.map(v=>v+" A"),S.load)+GAP+range("지난 시간","past",S.past,0,4,.5,S.past+"년","새것","4년"))+`<p>이 전류면 약 <b>${life(S).toFixed(1)}년</b> 써요. ${S.past>=life(S)?"벌써 바꿀 때가 지났어요.":`${(life(S)-S.past).toFixed(1)}년 뒤에 바꿔요.`}</p>`,
       legend:"쓸 수 있는 비율은 모양에 따라 보통 80~90%로 잡아요.",
       scene:S=>{ const rest=Math.max(.15,1-kg(LOAD[S.load],S.past)/20), over=S.past>=life(S), s=part("echem4Plate","ship",-40,0,{kind:"ship",w:360,d:120,h:80,zn:4,left:rest,rust:over}), b=part("bar","g",230,0,{h:4+rest*120,m:over?"bad":"green",grow:1}); return {B:[s,b],L:[under(s,over?"바꿀 때":"보호 중",{tone:over?"bad":"ok"}),above(b,`남은 ${Math.round(rest*100)}%`,{tone:over?"bad":"sun"})],V:[[230,0,170]]}; }},
      {n:"주석 도금",k:"직접 해보기",h:"주석은 긁히면 반대가 돼요",
       b:`<p>통조림 깡통에는 쇠에 <b>주석</b>을 입히기도 해요. 주석(-0.14 V)은 철(-0.44 V)보다 높아요. 긁혀서 물이 닿으면 누가 녹을까요?</p>`,
       c:S=>ctl(picks("공기와 물이 닿는 흠집에서","tin",["주석이 녹아요","철이 녹아요"],S.tin))+`<p>${S.tin<0?"녹는 쪽을 골라 보세요.":S.tin?"<b>맞아요.</b> 넓은 주석이 받는 자리, 좁은 흠집의 철이 녹는 자리가 돼요.":"전위가 낮은 쪽이 전자를 내놓아요. 다시 골라 보세요."}</p>`,
       r:`찌그러진 통조림을 조심하는 까닭 중 하나예요. 캔 속처럼 산소가 없으면 사정이 달라요.`,
       scene:S=>{ const a=part("echem4Plate","pl",0,0,{w:270,d:170,h:46,coat:9,cm:"white",scratch:1,rusty:S.tin===1}); return {B:[a],L:[under(a,"주석을 입힌 쇠"),tag("s",0,0,46,S.tin===1?"철이 파여요":"흠집",S.tin===1?"bad":"sun",-46)]}; }},
      {n:"금속 고르기",k:"직접 해보기",h:"장소에 맞는 양극을 골라요",
       b:`<p>막대는 금속 1 kg이 대신 녹으며 낼 수 있는 <b>전하</b>(어림, Ah)예요. 장소를 바꿔 알맞은 금속을 고르세요.</p>`,
       c:S=>ctl(picks("지킬 곳","place",PLACE,S.place)+GAP+picks("붙일 금속","pick",PICK,S.pick))+`<p>${S.pick<0?"금속을 골라 보세요.":GOOD[S.place].includes(S.pick)?WHY[S.place]:S.pick===3?"구리는 철보다 높아서 철을 지키지 못해요.":S.place?"전류가 잘 안 통하는 곳에서는 전압 차가 더 커야 해요.":"마그네슘은 바닷물에서 너무 빨리 닳아요."}</p>`,
       legend:"합금과 환경에 따라 달라지는 어림값이에요.",
       scene:S=>{ const B=chart(AH,{sp:160,w:76,d:76,unit:.072,id:"ah",tone:i=>i===S.pick?(GOOD[S.place].includes(i)?"green":"bad"):"steel"}); return {B,L:B.map((b,i)=>(i===0?under:above)(b,`${PICK[i]} ${num(AH[i])}`,{tone:i===S.pick?"sun":"mute"}))}; }}
    ]};
})();

/* ═════════ 4. 막고 입히기 ═════════ */
const PROTCOAT=(()=>{
  const F=96485, LAYER=[["맨쇠","물과 산소가 바로 닿아요."],["기름","기름 막이 잠깐 막아 줘요. 닦이면 사라지니 <b>다시 발라야</b> 해요."],["페인트","마른 막이 오래 막아요. 작은 구멍으로는 조금씩 스며요."],["두 번 칠","한 겹의 구멍을 다음 겹이 덮어서 <b>스며들 길이 길어져요.</b>"]];
  // 양극산화 산화알루미늄 막 두께(µm). 전류 1.5 A/dm², 효율 85%, 밀도 3.0 g/cm³ 로 어림
  const film=min=>1.5/100*min*60*101.96/(6*F)*.85/3*1e4;
  const AREA=Math.PI*.5*1000, amps=pc=>AREA*pc/100*.02;   // 지름 0.5 m, 1 km 관. 맨쇠 1 m²에 약 20 mA
  const SIT=["자동차 겉","땅속 긴 배관","바닷속 다리 기둥","부엌 싱크대"], WAY=["페인트·도금","칠+외부 전원","칠+희생 양극","스테인리스"], FIT=[0,1,2,3];
  const WHY=["아연도금 위에 페인트를 겹쳐 칠해요. 보기 좋고 긁혀도 버텨요.","긴 관은 겉에 칠하고, 흠집 난 곳은 <b>밖에서 넣는 전류</b>로 지켜요.","두꺼운 칠에 <b>알루미늄 합금 덩어리</b>를 함께 써요. 외부 전원을 쓰기도 해요.","자주 젖고 닦는 곳은 칠이 벗겨져요. <b>스스로 막이 생기는</b> 재료가 맞아요."];
  // 비용 예시: [이름, 처음 비용, 되풀이 주기(년), 되풀이 비용]
  const COST=[["칠 안 함",30,10,35],["페인트",40,7,12],["아연도금",55,30,30]];
  const cost=(c,y)=>c[1]+Math.floor((y-1)/c[2])*c[3];
  const tag=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,text,tone,dy});
  return {id:"protect-coat",title:"막고 입히기",sub:"물과 산소를 막거나, 전류를 넣어 쇠를 지켜요.",legend:"그림은 원리를 보여 주는 모형이에요.",key:"페인트 양극산화 알루미늄 스테인리스 크롬 외부 전원 음극 보호",
    init:()=>({step:0,layer:0,prep:0,min:30,cut:0,wet:0,on:0,bare:5,sit:0,way:-1,yr:10}),
    goals:[["막아서 지키기",0],["양극산화 막 두께",2],["스스로 생기는 막",3],["전류로 지키기",4],["상황에 맞게 고르기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["덮은 것",LAYER[S.layer][0],1]]; if(s===1) return [["칠",S.prep?"잘 붙었어요":"들떠요",1]]; if(s===2) return [["시간",S.min+"분",0],["산화막(어림)",num(film(S.min))+" µm",1]];
      if(s===3) return [["긁힌 막",!S.cut?"멀쩡":S.wet?"못 생겨요":"다시 생겨요",1]]; if(s===4) return [["드러난 쇠",num(AREA*S.bare/100)+" m²",0],["필요한 전류",amps(S.bare).toFixed(1)+" A",1]];
      if(s===5) return [["곳",SIT[S.sit],0],["고른 방법",S.way<0?"–":WAY[S.way],1]]; return [["지난 시간",S.yr+"년",0],["가장 싼 것",COST.reduce((a,b)=>cost(b,S.yr)<cost(a,S.yr)?b:a)[0],1]]; },
    steps:[
      {n:"겹쳐 막기",k:"직접 해보기",h:"물과 산소를 못 닿게 해요",
       b:`<p>녹은 <b>물과 산소</b>가 있어야 잘 슬어요. 쇠를 덮으면 둘이 닿기 어려워져요. 하나씩 덮어 보세요.</p>`,
       c:S=>ctl(picks("덮기","layer",LAYER.map(l=>l[0]),S.layer))+`<p>${LAYER[S.layer][1]}</p>`,
       r:`이렇게 덮는 것을 도장, 피복이라고 해요. 공구에 기름을 얇게 바르는 것도 같은 생각이에요.`,
       scene:S=>{ const c=[0,6,14,26][S.layer], a=part("echem4Plate","pl",0,0,{w:260,d:170,h:34+c,coat:c,cm:S.layer===1?"sun":"acc",spots:S.layer===0?[[.35,.4,20,"#a9571f"],[.65,.65,14,"#a9571f"]]:[]}), w=part("pack","w",-60,0,{z:150,w:56,d:46,h:34,m:"acc",text:"H₂O"}), o=part("pack","o",60,0,{z:150,w:56,d:46,h:34,m:"white",text:"O₂"}); return {B:[a,w,o],L:[under(a,LAYER[S.layer][0])],W:[-60,60].map(x=>({p:[[x,0,148],[x,0,36+c]],tone:S.layer?"cut":"bad",over:1,arrow:S.layer?0:1}))}; }},
      {n:"바탕 손질",k:"직접 해보기",h:"녹 위에 칠하면 어떻게 될까요?",
       b:`<p>칠은 바탕에 잘 붙어야 막 구실을 해요. 녹과 기름이 남은 쇠에 칠할지, 닦고 칠할지 골라 보세요.</p>`,
       c:S=>ctl(picks("순서","prep",["녹 위에 바로","닦고 칠하기"],S.prep))+`<p>${S.prep?"깨끗한 쇠에 막이 딱 붙어요. <b>오래 버텨요.</b>":"속의 녹이 물기를 품고 부풀어 <b>칠이 들떠요.</b> 틈으로 다시 물이 들어와요."}</p>`,
       r:`다리나 배를 다시 칠할 때는 모래나 작은 쇠구슬을 뿜어 바탕부터 벗겨 내기도 해요.`,
       scene:S=>{ const a=part("echem4Plate","pl",0,0,{w:260,d:170,h:46,coat:12,cm:"acc",spots:S.prep?[]:[[.3,.4,24,"#a9571f"],[.62,.6,30,"#a9571f"],[.75,.25,15,"#a9571f"]]}); return {B:[a],L:[under(a,S.prep?"닦고 칠한 쇠":"녹 위에 칠한 쇠"),tag("s",0,0,46,S.prep?"딱 붙었어요":"들뜨고 터져요",S.prep?"ok":"bad",-60)]}; }},
      {n:"양극산화",k:"직접 해보기",h:"알루미늄 막을 일부러 두껍게",
       b:`<p>알루미늄은 저절로 얇은 산화막이 생겨요. 알루미늄을 <b>+극</b>에 달고 전기를 흘리면 훨씬 두꺼워져요. <b>양극산화</b>예요.</p>`,
       c:S=>ctl(range("전기를 흘리는 시간","min",S.min,10,60,5,S.min+"분","짧게","길게"))+`<p>1 dm²에 1.5 A면 약 <b>${num(film(S.min))} µm</b>예요. 흐른 전하만큼 막이 자라요.</p>`,
       r:`막에는 작은 구멍이 많아서, 색을 들인 뒤 구멍을 막아 마무리해요.`,legend:"전류 효율 85%로 어림 계산했어요. 막은 실제보다 두껍게 그렸어요.",
       scene:S=>{ const c=film(S.min)*1.6, a=part("echem4Plate","pl",70,0,{w:190,d:150,h:30+c,coat:c,cm:"violet",m:"white"}), ps=part("breaker","ps",-180,0,{open:0}); return {B:[ps,a],L:[under(ps,"전원"),under(a,"알루미늄 (+극)"),tag("f",70,0,30+c,`막 ${num(film(S.min))} µm`,"sun",-40)],W:[{...link(a,ps),flow:go2(1.6)}]}; }},
      {n:"스테인리스",k:"직접 해보기",h:"긁혀도 스스로 다시 덮어요",
       b:`<p><b>스테인리스강</b>에는 크롬이 약 10.5% 넘게 들어 있어요. 크롬이 산소와 만나 아주 얇고 촘촘한 막을 만들어요.</p>`,
       c:S=>ctl(picks("흠집","cut",["없음","긁기"],S.cut)+GAP+picks("흠집이 있는 곳","wet",["공기가 닿는 곳","소금물 고인 틈"],S.wet))+`<p>${!S.cut?"막은 눈에 안 보일 만큼 얇아요.":S.wet?"산소가 모자라고 소금기가 있으면 막이 <b>다시 못 생겨</b> 콕콕 파일 수 있어요.":"드러난 크롬이 산소를 만나 <b>금방 다시 막</b>을 만들어요."}${S.cut&&S.wet?" 녹이 ‘잘 안’ 스는 강철이지, 안 스는 강철은 아니에요.":""}</p>`,
       scene:S=>{ const bad=S.cut&&S.wet, a=part("echem4Plate","pl",0,0,{w:270,d:170,h:42,coat:6,cm:"teal",scratch:S.cut&&S.wet,rusty:true,spots:bad?[[.5,.3,10,"#6e3410"],[.5,.7,13,"#6e3410"]]:[]}); return {B:[a],L:[under(a,"스테인리스"),tag("s",0,0,42,!S.cut?"크롬 산화막":bad?"파여요":"막이 다시 생겼어요",bad?"bad":"ok",-46)]}; }},
      {n:"외부 전원",k:"직접 해보기",h:"밖에서 전자를 밀어 넣어요",
       b:`<p>전원의 -극을 관에, +극을 따로 묻은 전극에 이어요. 관이 전자를 받기만 해서 덜 녹아요. <b>외부 전원 방식</b>이에요.</p>`,
       c:S=>ctl(picks("전원","on",["끄기","켜기"],S.on)+GAP+range("칠이 벗겨진 비율","bare",S.bare,1,100,1,S.bare+"%","조금","맨쇠"))+`<p>${S.on?`1 km 관에 약 <b>${amps(S.bare).toFixed(1)} A</b>면 돼요. 칠이 좋을수록 전류가 적게 들어요.`:"전원이 꺼지면 벗겨진 곳이 녹슬어요."}</p>`,
       legend:"지름 0.5 m 관, 맨쇠 1 m²에 20 mA로 어림했어요. 흙마다 달라요.",
       scene:S=>{ const ps=part("breaker","ps",0,-140,{open:S.on?0:1}), an=part("echem4Plate","an",-190,40,{w:60,d:60,h:56,m:"navy"}), pipe=part("echem4Plate","pl",130,40,{w:250,d:56,h:52,coat:8,cm:"acc",spots:S.on?[]:[[.3,.5,6+S.bare*.1,"#a9571f"],[.7,.5,4+S.bare*.1,"#a9571f"]]}); return {B:[ps,an,pipe],L:[above(ps,S.on?"전원 켬":"전원 끔",{tone:S.on?"ok":"bad"}),under(an,"묻은 전극 (+)"),under(pipe,"배관 (-)")],W:[{...link(ps,pipe,{turn:"x"}),flow:S.on?go2(2):null},{...link(an,ps,{turn:"y"}),flow:S.on?go2(2):null}]}; }},
      {n:"골라 보기",k:"직접 해보기",h:"어디에 어떤 방법을 쓸까요?",
       b:`<p>방법마다 잘 맞는 곳이 있어요. 곳을 고르고, 가장 어울리는 방법을 짝지어 보세요.</p>`,
       c:S=>ctl(picks("지킬 곳","sit",SIT,S.sit)+GAP+picks("대표 방법","way",WAY,S.way))+`<p>${S.way<0?"방법을 골라 보세요.":S.way===FIT[S.sit]?WHY[S.sit]:"다른 방법이 더 흔해요. 칠이 벗겨지는지, 전기를 댈 수 있는지 떠올려 보세요."}</p>`,
       scene:S=>{ const ok=S.way===FIT[S.sit], it=S.sit===2?part("echem4Plate","it",0,0,{w:90,d:90,h:150,coat:0,spots:[]}):S.sit===1?part("echem4Plate","it",0,0,{w:300,d:60,h:56,coat:8,cm:"acc"}):S.sit===3?part("echem4Plate","it",0,0,{w:210,d:140,h:60,coat:6,cm:"white",spots:[[.5,.5,42,"#8ea0b6"]]}):part("echem4Plate","it",0,0,{kind:"plate",w:220,d:130,h:64,coat:30,cm:"bad"}); return {B:[it],L:[under(it,SIT[S.sit]),...(S.way<0?[]:[tag("s",0,0,it.h,ok?"잘 어울려요":"다시 골라요",ok?"ok":"bad",-44)])],V:[[0,0,190]]}; }},
      {n:"비용",k:"직접 해보기",h:"싼 방법은 기간에 따라 달라요",
       b:`<p>처음 값이 싸도 자주 다시 하면 비싸져요. <b>처음 비용 + 되풀이 비용</b>을 견줘 보세요.</p>`,
       c:S=>ctl(range("쓸 기간","yr",S.yr,5,60,5,S.yr+"년","짧게","길게"))+`<p>${COST.map(c=>`${c[0]} <b>${cost(c,S.yr)}</b>`).join(", ")}</p>`,
       r:`칠 안 함은 10년마다 새로, 페인트는 7년마다 다시, 아연도금은 30년 간다고 친 예시예요.`,legend:EX,
       scene:S=>{ const v=COST.map(c=>cost(c,S.yr)), low=Math.min(...v), B=chart(v,{sp:165,w:80,d:80,unit:.8,id:"co",tone:i=>v[i]===low?"green":"steel"}); return {B,L:B.map((b,i)=>above(b,`${COST[i][0]} ${v[i]}`,{tone:v[i]===low?"ok":"mute"}))}; }}
    ]};
})();

/* ═════════ 5. 연료전지가 전기를 내는 법 ═════════ */
const FUELCELL=(()=>{
  const F=96485, E0=237100/(2*F), HHV=1.48;
  // 전류 밀도(A/cm²)에 따른 셀 전압 모형
  const volt=i=>i<=0?1:1-.055*Math.log(1+i/.01)-.17*i-.00003*Math.exp(6*i);
  const tag=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,text,tone,dy});
  const an=(o={})=>part("echem4Cell","an",-90,0,{m:"steel",...o}), mem=(o={})=>part("echem4Cell","mem",0,0,{kind:"mem",w:22,...o}), ca=(o={})=>part("echem4Cell","ca",90,0,{m:"navy",...o});
  const h2=(o={})=>part("echem4Tank","h2",-250,0,{text:"H₂",...o}), o2=(o={})=>part("echem4Tank","o2",250,0,{text:"O₂",m:"acc",...o});
  const wire=(on,o={})=>({p:[[-90,0,122],[-90,0,196],[90,0,196],[90,0,122]],tone:"solid",over:1,arrow:1,flow:on?go2(2,"sun",3):null,...o});
  return {id:"fuel-cell",title:"연료전지가 전기를 내는 법",sub:"수소를 태우지 않고, 전자를 도선으로 돌려 전기를 얻어요.",legend:"그림은 원리를 보여 주는 모형이에요.",key:"연료전지 수소 산소 고분자 전해질 막 스택 전압 전류",
    init:()=>({step:0,go:0,path:0,nh:0,nw:0,v:.7,i:.4,cells:100,dev:0,time:2}),
    goals:[["수소 쪽에서 일어나는 일",0],["전자와 H⁺의 길",1],["물이 생기는 식",2],["전류를 늘리면",4],["쌓아서 전압 키우기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["전자",S.go?"2개 나옴":"–",1]]; if(s===1) return [["지금 따라가는 것",S.path?"H⁺":"전자",1]]; if(s===2) return [["받는 전자",S.nh?S.nh+"개":"?",0],["생기는 물",S.nw?S.nw+"개":"?",1]];
      if(s===3) return [["이론 전압","약 1.23 V",0],["실제 전압",S.v.toFixed(2)+" V",1]]; if(s===4) return [["셀 전압",volt(S.i).toFixed(2)+" V",0],["1 cm²의 전력",(volt(S.i)*S.i).toFixed(2)+" W",1]];
      if(s===5) return [["쌓은 수",S.cells+"장",0],["전체 전압",num(S.cells*.7)+" V",1]]; return [["만들 수 있는 전기",S.dev?"담아 둔 만큼":"연료를 주는 동안",1]]; },
    steps:[
      {n:"수소 쪽",k:"직접 해보기",h:"수소가 전자를 내놓아요",
       b:`<p><b>연료전지</b>는 연료를 넣는 동안 전기를 내요. -극에 온 수소 분자는 <b>H₂ → 2H⁺ + 2e⁻</b>로 갈라져요.</p>`,
       c:S=>ctl(picks("수소","go",["들어오기 전","-극에 닿기"],S.go))+`<p>${S.go?"<b>H⁺ 2개와 전자 2개</b>가 됐어요. 전자를 내놓았으니 산화예요.":"수소 분자 하나가 기다리고 있어요."}</p>`,
       r:`전극에는 백금 같은 <b>촉매</b>를 발라 수소가 잘 갈라지게 해요.`,
       scene:S=>{ const a=an(), t=h2(), B=S.go?[0,1].flatMap(i=>[part("pack","hp"+i,-20,-35+i*70,{z:40,w:38,d:38,h:30,m:"bad",text:"H⁺"}),part("pack","e"+i,-90,-30+i*60,{z:120,w:30,d:30,h:20,m:"sun",text:"e⁻"})]):[part("pack","mol",-160,0,{z:50,w:62,d:38,h:32,m:"white",text:"H₂"})]; return {B:[t,a,...B],L:[under(t,"수소"),under(a,"-극")],W:[{...link(t,a),flow:go2(1.8,"acc")}],V:[[40,0,170]]}; }},
      {n:"두 갈래",k:"직접 해보기",h:"H⁺는 막으로, 전자는 도선으로",
       b:`<p>가운데 <b>막</b>은 H⁺는 지나게 하고 전자는 막아요. 그래서 전자는 바깥 도선으로 돌아가며 일을 해요.</p>`,
       c:S=>ctl(picks("따라가 보기","path",["전자","H⁺"],S.path))+`<p>${S.path?"H⁺는 막을 <b>곧장 건너</b> +극으로 가요.":"전자는 막을 못 지나 <b>전구를 거쳐</b> +극으로 가요. 이 흐름이 전기예요."}</p>`,
       r:`이런 막을 쓰는 것을 고분자 전해질 막 연료전지(PEMFC)라고 해요. 막은 촉촉해야 잘 통해요.`,
       scene:S=>{ const lamp=part("echem4Cell","lp",0,0,{kind:"lamp",z:196,w:44,d:44,h:66,lit:1}), B=[an(),mem(),ca(),lamp]; return {B,L:[under(B[0],"-극"),under(B[2],"+극"),tag("m",0,60,0,"막","sun",62),above(lamp,"전구",{tone:S.path?"mute":"sun"})],W:[wire(!S.path),{p:[[-66,0,60],[66,0,60]],tone:S.path?"bad":"road",over:1,arrow:1,flow:S.path?go2(1.4,"bad",3):null}]}; }},
      {n:"산소 쪽",k:"직접 해보기",h:"+극에서는 물이 생겨요",
       b:`<p>+극에서 산소가 H⁺와 전자를 받아요. 식을 채워 보세요.<br><b>O₂ + ? H⁺ + ? e⁻ → ? H₂O</b></p>`,
       c:S=>ctl(picks("H⁺와 전자 (각각)","nh",["2개","4개"],[2,4].indexOf(S.nh)).replace(/data-val="(\d)"/g,(m,i)=>`data-val="${[2,4][i]}"`)+GAP+picks("물 분자","nw",["1개","2개","4개"],[1,2,4].indexOf(S.nw)).replace(/data-val="(\d)"/g,(m,i)=>`data-val="${[1,2,4][i]}"`))+`<p>${!S.nh||!S.nw?"산소 원자 수부터 맞춰 보세요.":S.nh===4&&S.nw===2?"<b>맞아요.</b> 전체는 2H₂ + O₂ → 2H₂O예요. 나오는 것은 주로 물이에요.":S.nw!==2?"산소 원자가 왼쪽 2개예요. 물 수를 다시 봐요.":"물 2개에는 수소 원자가 4개 있어요."}</p>`,
       scene:S=>{ const c=ca(), t=o2(), w=seq(S.nw,i=>part("pack","w"+i,0,-90+i*60,{w:48,d:44,h:32,m:"acc",text:"H₂O",fs:12})); return {B:[...w,c,t],L:[under(c,"+극"),under(t,"산소"),tag("wt",0,-40,32,S.nw?`물 ${S.nw}개`:"물은 몇 개?",S.nw===2?"ok":"mute",-34)],W:[{...link(t,c),flow:go2(1.8,"acc")}],V:[[-40,100,0]]}; }},
      {n:"전압",k:"직접 해보기",h:"이론과 실제는 달라요",
       b:`<p>25도에서 이론 전압은 <b>237,100 J ÷ (2 × 96485) ≈ ${E0.toFixed(2)} V</b>예요. 전류를 뽑으면 실제로는 더 낮아져요.</p>`,
       c:S=>ctl(range("실제 셀 전압","v",S.v,.5,.9,.05,S.v.toFixed(2)+" V","전류 많이","전류 적게"))+`<p>수소의 열(1.48 V에 해당) 중 <b>${pct(S.v/HHV)}</b>가 전기가 되고, 나머지는 대부분 열이 돼요.</p>`,
       r:`물을 액체로 친 발열량이 기준이에요. 기준을 바꾸면 효율 숫자도 달라져요.`,legend:"전압에서 바로 계산했어요.",
       scene:S=>{ const v=[HHV,E0,S.v], B=chart(v,{sp:165,w:80,d:80,unit:110,id:"vt",tone:i=>["steel","acc","sun"][i]}); return {B,L:B.map((b,i)=>above(b,`${["수소의 열","이론","실제"][i]} ${v[i].toFixed(2)} V`,{tone:i===2?"sun":"mute"}))}; }},
      {n:"전류 그래프",k:"직접 해보기",h:"전류를 늘리면 전압이 내려가요",
       b:`<p>막대는 1 cm²마다 뽑는 전류를 늘릴 때의 <b>셀 전압</b>이에요. 슬라이더로 한 칸씩 골라 보세요.</p>`,
       c:S=>ctl(range("전류 밀도","i",S.i,0,1.4,.2,S.i.toFixed(1)+" A/cm²","안 뽑음","많이"))+`<p>${S.i<.01?"전류를 안 뽑으면 전압은 높지만 전력은 0이에요.":S.i<.5?"처음에는 반응을 일으키는 데 전압이 뚝 떨어져요.":S.i<1.1?"가운데에서는 저항 때문에 거의 고르게 내려가요.":"많이 뽑으면 산소가 제때 못 와서 급히 떨어져요."}</p>`,
       r:`전력은 전압 × 전류예요. 전류가 크다고 늘 더 세지는 않아요.`,legend:"모양을 보여 주는 예시 모형이에요.",
       scene:S=>{ const k=Math.round(S.i/.2), v=seq(8,j=>volt(j*.2)), B=chart(v,{sp:62,w:46,d:60,unit:180,id:"iv",lag:30,tone:j=>j===k?"sun":"acc"}); return {B,L:[above(B[k],`${v[k].toFixed(2)} V`,{tone:"sun"})],V:[[0,0,240]]}; }},
      {n:"쌓기",k:"직접 해보기",h:"여러 장을 겹쳐 전압을 키워요",
       b:`<p>한 장은 1 V도 안 돼요. 여러 장을 <b>직렬</b>로 쌓은 것을 <b>스택</b>이라고 해요. 한 장이 0.7 V라고 해요.</p>`,
       c:S=>ctl(range("쌓은 장 수","cells",S.cells,1,400,1,S.cells+"장","1장","400장"))+`<p>0.7 V × ${S.cells}장 = <b>${num(S.cells*.7)} V</b>. 여기에 200 A를 뽑으면 약 <b>${(S.cells*.7*200/1000).toFixed(1)} kW</b>예요.</p>`,
       r:`수소차의 스택은 보통 수백 장을 쌓아요. 장 수는 전압을, 넓이는 전류를 키워요.`,
       scene:S=>{ const w=40+S.cells*.8, s=part("echem4Cell","st",0,0,{kind:"stack",w,d:130,h:120,cells:Math.ceil(S.cells/17)}); return {B:[s],L:[above(s,`${num(S.cells*.7)} V`,{tone:"sun"}),under(s,`${S.cells}장`)],V:[[-190,0,0],[190,0,0]]}; }},
      {n:"배터리와",k:"직접 해보기",h:"배터리와 무엇이 다를까요?",
       b:`<p>배터리는 재료를 <b>안에 담고</b> 있고, 연료전지는 <b>밖에서 받아</b> 써요. ev 앱의 리튬 배터리와 견줘 보세요.</p>`,
       c:S=>ctl(picks("어느 쪽","dev",["연료전지","배터리"],S.dev)+GAP+range("더 오래 쓰려면","time",S.time,1,4,1,S.time+"배","조금","많이"))+`<p>${S.dev?`전지 자체를 약 <b>${S.time}배</b>로 늘려야 해요.`:`전기를 내는 스택은 그대로 두고 <b>수소 통만</b> 약 ${S.time}배로 늘려요.`}</p>`,
       scene:S=>{ if(S.dev){ const B=seq(S.time,i=>part("echem4Cell","b"+i,(i-(S.time-1)/2)*90,0,{m:"green",w:60,d:130,h:100,text:"+"})); return {B,L:[tag("bt",0,0,100,`배터리 ${S.time}개`,"sun",-44)],V:[[-200,0,0],[200,0,140]]}; }
          const s=part("echem4Cell","st",120,0,{kind:"stack",w:110,d:120,h:110,cells:8}), t=seq(S.time,i=>part("echem4Tank","t"+i,-200+i*80,(i%2)*-10,{w:66,d:66,h:120,text:"H₂"})); return {B:[...t,s],L:[tag("tk",-200+(S.time-1)*40,0,120,`수소 통 ${S.time}개`,"sun",-44),under(s,"스택은 그대로")],V:[[-200,0,0],[200,0,170]]}; }}
    ]};
})();

/* ═════════ 6. 수소를 만들고 쓰는 순환 ═════════ */
const H2CYCLE=(()=>{
  const F=96485, HHV=1.48, CELLS=100, MH=2.016;
  const kgH=(amp,hr)=>CELLS*amp*hr*3600/(2*F)*MH/1000;
  // 25도에서 압축 수소의 밀도(kg/m³). 압축 인자 Z ≈ 1 + 0.00062×압력(bar)
  const dens=bar=>bar*1e5*MH/1000/(8.314*298.15*(1+.00062*bar));
  const P_=[1,200,350,700];
  const WHEN=["오늘 밤에 다시 쓰기","몇 달 뒤 겨울에 쓰기","공장 원료로 쓰기"], TOOL=["배터리","수소"], FIT=[0,1,1];
  const WHY=["몇 시간 뒤라면 <b>배터리</b>가 잃는 전기가 훨씬 적어요.","큰 저장고에 오래 두려면 <b>수소</b>가 유리할 수 있어요. 대신 왕복 손실이 커요.","수소 자체가 필요한 곳은 다시 전기로 바꿀 것 없이 <b>수소</b>를 써요."];
  const ASK=[["산화수가 올라갔어요","전자를 잃었어요"],["전지 전압을 구해요","환원 전위의 차"],["농도가 달라졌어요","네른스트 식"],["석출 질량을 구해요","패러데이 법칙"],["철 대신 녹여요","희생 양극"],["왕복 효율을 구해요","효율끼리 곱하기"]];
  const ANS=[1,4,0,3,5,2];   // 보기 순서를 섞어요
  const tag=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,text,tone,dy});
  const tank=(cx,o={})=>part("echem4Tank","tk",cx,0,{w:110,d:110,h:160,text:"H₂",...o});
  const ely=(cx,o={})=>part("echem4Cell","ely",cx,0,{kind:"stack",w:100,d:120,h:100,cells:8,...o});
  const fc=(cx,o={})=>part("echem4Cell","fc",cx,0,{kind:"stack",w:100,d:120,h:100,cells:8,...o});
  return {id:"hydrogen-cycle",title:"수소를 만들고 쓰는 순환",sub:"전기로 수소를 만들고, 다시 전기로 바꾸면 얼마나 남을까요?",legend:"식으로 실제 계산한 값이에요.",key:"수전해 전해조 왕복 효율 수소 저장 압축 재생에너지 되짚기",
    init:()=>({step:0,amp:500,hr:2,ve:1.85,vf:.7,bar:2,when:0,tool:-1,q:0,a:-1,okset:0}),
    changed:(S,k)=>{ if(k==="q") S.a=-1; if(k==="a"&&ANS[S.a]===S.q) S.okset|=1<<S.q; },
    goals:[["수소의 양 계산하기",0],["두 효율 알기",2],["왕복 효율 곱하기",3],["저장하는 방법",4],["앱 전체 되짚기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["흐른 전류",S.amp+" A × "+CELLS+"장",0],["만든 수소",kgH(S.amp,S.hr).toFixed(1)+" kg",1]];
      if(s===1) return [["셀 전압",S.ve.toFixed(2)+" V",0],["전해조 효율",pct(HHV/S.ve),1]]; if(s===2) return [["셀 전압",S.vf.toFixed(2)+" V",0],["연료전지 효율",pct(S.vf/HHV),1]];
      if(s===3) return [["넣은 전기","100 kWh",0],["돌려받은 전기",num(100*S.vf/S.ve)+" kWh",1]]; if(s===4) return [["압력",P_[S.bar]+" bar",0],["5 kg의 부피",num(5/dens(P_[S.bar])*1000)+" L",1]];
      if(s===5) return [["알맞은 쪽",S.tool===FIT[S.when]?TOOL[S.tool]:"?",1]]; return [["맞힌 짝",`${ASK.filter((_,i)=>S.okset>>i&1).length} / ${ASK.length}`,1]]; },
    steps:[
      {n:"수소 만들기",k:"직접 해보기",h:"전기로 물을 나눠 수소를 얻어요",
       b:`<p>물을 전기분해하는 장치가 <b>전해조</b>예요. 수소 분자 1개에 전자 2개가 들어요. 100장을 직렬로 쌓았어요.</p>`,
       c:S=>ctl(range("전류","amp",S.amp,100,1000,100,S.amp+" A","작게","크게")+range("시간","hr",S.hr,1,10,1,S.hr+"시간","1시간","10시간"))+`<p>100장 × ${S.amp} A × ${S.hr}시간 ÷ (2 × 96485) × 2 g ≈ <b>${kgH(S.amp,S.hr).toFixed(1)} kg</b></p>`,
       legend:"전류 효율 100%로 계산했어요. 실제로는 조금 덜 모여요.",
       scene:S=>{ const e=ely(-110), t=tank(130,{fill:Math.min(1,kgH(S.amp,S.hr)/38)}); return {B:[e,t],L:[under(e,"전해조"),above(t,`${kgH(S.amp,S.hr).toFixed(1)} kg`,{tone:"sun"}),under(t,"수소 통")],W:[{...link(e,t),flow:go2(S.amp>500?1:2,"acc",3)}]}; }},
      {n:"전해조 효율",k:"직접 해보기",h:"넣은 전기가 다 수소가 되진 않아요",
       b:`<p>셀 전압이 <b>1.48 V</b>면 넣은 전기만큼이 수소의 열이 돼요. 그보다 높인 전압은 열로 빠져요. 효율은 1.48 ÷ 전압이에요.</p>`,
       c:S=>ctl(range("전해조 셀 전압","ve",S.ve,1.6,2.4,.05,S.ve.toFixed(2)+" V","천천히","빠르게"))+`<p>1.48 ÷ ${S.ve.toFixed(2)} = <b>${pct(HHV/S.ve)}</b></p>`,
       r:`전압을 높이면 수소가 빨리 나오지만 효율은 떨어져요. 펌프 같은 주변 장치 몫은 뺐어요.`,
       scene:S=>{ const B=chart([100,100*HHV/S.ve],{sp:190,w:90,d:90,unit:1.6,id:"ef",tone:i=>i?"acc":"sun"}); return {B,L:[above(B[0],"넣은 전기 100",{tone:"mute"}),above(B[1],`수소 ${num(100*HHV/S.ve)}`,{tone:"sun"})],V:[[0,0,210]]}; }},
      {n:"전지 효율",k:"직접 해보기",h:"수소를 전기로 바꿀 때도 잃어요",
       b:`<p>연료전지의 효율은 거꾸로 <b>전압 ÷ 1.48</b>이에요. 전류를 많이 뽑으면 전압이 내려가요.</p>`,
       c:S=>ctl(range("연료전지 셀 전압","vf",S.vf,.55,.8,.05,S.vf.toFixed(2)+" V","많이 뽑기","적게 뽑기"))+`<p>${S.vf.toFixed(2)} ÷ 1.48 = <b>${pct(S.vf/HHV)}</b></p>`,
       r:`남는 열을 난방이나 온수에 쓰면 에너지를 더 살릴 수 있어요.`,
       scene:S=>{ const B=chart([100,100*S.vf/HHV],{sp:190,w:90,d:90,unit:1.6,id:"ef",tone:i=>i?"sun":"acc"}); return {B,L:[above(B[0],"수소 100",{tone:"mute"}),above(B[1],`전기 ${num(100*S.vf/HHV)}`,{tone:"sun"})],V:[[0,0,210]]}; }},
      {n:"왕복 효율",k:"직접 해보기",h:"두 효율은 더하지 않고 곱해요",
       b:`<p>전기 → 수소 → 전기로 한 바퀴 돌면 <b>남은 것에서 또 일부</b>만 남아요. 그래서 곱해요. 이것이 <b>왕복 효율</b>이에요.</p>`,
       c:S=>ctl(range("전해조 전압","ve",S.ve,1.6,2.4,.05,S.ve.toFixed(2)+" V","효율 높음","낮음")+range("연료전지 전압","vf",S.vf,.55,.8,.05,S.vf.toFixed(2)+" V","효율 낮음","높음"))+`<p>${pct(HHV/S.ve)} × ${pct(S.vf/HHV)} ≈ <b>${pct(S.vf/S.ve)}</b></p>`,
       legend:"압축과 운반까지 넣으면 더 낮아져요.",
       scene:S=>{ const v=[100,100*HHV/S.ve,100*S.vf/S.ve], B=chart(v,{sp:165,w:80,d:80,unit:1.6,id:"rt",tone:i=>["sun","acc","green"][i]}); return {B,L:B.map((b,i)=>above(b,`${["전기","수소","다시 전기"][i]} ${num(v[i])}`,{tone:i===2?"ok":"mute"}))}; }},
      {n:"모아 두기",k:"직접 해보기",h:"가벼운 수소는 부피가 커요",
       b:`<p>수소는 같은 무게라면 자리를 아주 많이 차지해요. 그래서 <b>높은 압력</b>으로 눌러 담아요. 5 kg을 담아 볼게요.</p>`,
       c:S=>ctl(picks("압력","bar",P_.map(p=>p+" bar"),S.bar))+`<p>1 m³에 약 <b>${dens(P_[S.bar]).toFixed(S.bar?0:2)} kg</b>이 들어가요. ${S.bar?S.bar===3?"2배로 눌러도 2배보다 적게 담겨요.":"눌러 담을수록 통이 작아져요.":"보통 공기 압력에서는 방 하나만 한 통이 필요해요."}</p>`,
       r:`아주 차갑게 액체로 만들거나, 땅속 빈 공간에 넣는 방법도 있어요. 누르는 데도 전기가 들어요.`,
       scene:S=>{ const s=[[220,230],[120,190],[96,160],[76,130]][S.bar], t=tank(0,{w:s[0],d:s[0],h:s[1],text:P_[S.bar]+" bar",fs:S.bar<3?19:15}); return {B:[t],L:[above(t,`약 ${num(5/dens(P_[S.bar])*1000)} L`,{tone:S.bar?"sun":"bad"}),under(t,"수소 5 kg")],V:[[0,0,250]]}; }},
      {n:"재생 전기",k:"직접 해보기",h:"남는 햇빛 전기를 어디에 담죠?",
       b:`<p>낮에 태양광 전기가 남았어요. 언제, 무엇에 쓸지에 따라 알맞은 그릇이 달라요.</p>`,
       c:S=>ctl(picks("쓸 곳","when",WHEN,S.when)+GAP+picks("담을 곳","tool",TOOL,S.tool))+`<p>${S.tool<0?"담을 곳을 골라 보세요.":S.tool===FIT[S.when]?WHY[S.when]:S.when?"배터리에 그토록 많이, 오래 담거나 원료로 쓰기는 어려워요.":"수소로 돌면 전기의 절반 넘게 잃어요. 다시 골라 보세요."}</p>`,
       legend:"흔한 경우예요. 실제로는 값과 안전 조건도 따져요.",
       scene:S=>{ const sun=part("echem4Plate","pv",-200,0,{w:130,d:120,h:20,m:"navy"}), bt=part("echem4Cell","bt",70,-100,{m:"green",w:70,d:100,h:90,text:"+"}), t=part("echem4Tank","tk",70,110,{text:"H₂",fill:S.tool===1?1:.15}); return {B:[sun,bt,t],L:[under(sun,"태양광"),above(bt,"배터리",{tone:S.tool===0?"sun":"mute"}),under(t,"수소",{tone:S.tool===1?"sun":"mute"})],W:[{...link(sun,bt,{at:-80}),flow:S.tool===0?go2(1.6):null},{...link(sun,t,{at:-80}),flow:S.tool===1?go2(1.6):null}]}; }},
      {n:"되짚기",k:"직접 해보기",h:"앱 전체를 짝지어 봐요",
       b:`<p>전자가 옮겨 가는 일을 여러 눈으로 봤어요. 일을 하나 고르고 맞는 열쇠를 짝지어 보세요.</p>`,
       c:S=>ctl(range("이럴 때","q",S.q,0,5,1,`${S.q+1}번`,"1번","6번")+`<p><b>${ASK[S.q][0]}</b></p>`+picks("열쇠","a",ANS.map(i=>ASK[i][1]),S.a))+`<p>${S.a<0?"열쇠를 골라 보세요.":ANS[S.a]===S.q?"<b>맞아요.</b> 다음 일도 골라 보세요.":"다른 열쇠예요. 다시 골라 보세요."}</p>`,
       scene:S=>{ const B=ASK.map((_,i)=>{ const ok=S.okset>>i&1; return part("echem4Tank","k"+i,(i-2.5)*100,0,{w:64,d:64,h:ok?120:64,fill:ok?1:0,m:"green",text:String(i+1)}); }); return {B,L:[above(B[S.q],ASK[S.q][0],{tone:"sun"})],V:[[0,0,190]]}; }}
    ]};
})();
