"use strict";
/* ═════════ 3장 에어컨과 히트펌프 ═════════ */

/* ───── 새 부품 3개: 실외기, 실내기, 찬 컵 ───── */
// 실외기: frost(0~1) 서리, ang 팬 각도
ART.hvac3Out=(w,d,h,o)=>{
  const fr=o.frost||0, off=o.st==="off", m=off?MAT.off:MAT.white, q=v=>v.toFixed(1), col=fr<.15?"#2b3a56":fr<.55?"#8da2bf":"#e8f3fc";
  let s=cube(0,0,0,w,d,5,MAT.navy)+cube(3,3,5,w-6,d-6,h-5,m);
  const n=Math.max(4,Math.round(h/11)), g=(h-5-16)/n;
  for(let i=0;i<n;i++){ const z=9+i*g, t=g*(.45+fr*.4); s+=onF(w*.1,z,w*.8,t,d-3,col,'class="k"')+onR(d*.1,z,d*.8,t,w-3,col,'class="k"'); }
  if(fr>.5) for(let i=0;i<6;i++) s+=onF(w*.14+i*w*.13,4,w*.05,8,d-3,"#e8f3fc",NOL);
  const [ox,oy]=P(0,0,h), cx=w/2, cy=d/2, r=Math.min(w,d)*.36, a0=o.ang||0;
  let f=`<circle class="n" cx="${q(cx)}" cy="${q(cy)}" r="${q(r*1.1)}" style="fill:#c9d4e2"/><circle class="n" cx="${q(cx)}" cy="${q(cy)}" r="${q(r)}" style="fill:#1b2740"/>`;
  for(let k=0;k<3;k++){ const a=a0+k*2.0944; f+=`<polygon class="n" points="${q(cx)},${q(cy)} ${q(cx+Math.cos(a-.42)*r*.92)},${q(cy+Math.sin(a-.42)*r*.92)} ${q(cx+Math.cos(a+.42)*r*.92)},${q(cy+Math.sin(a+.42)*r*.92)}" style="fill:${off?"#8c949f":"#9fb0c4"}"/>`; }
  f+=[.5,.78].map(k=>`<circle class="i" cx="${q(cx)}" cy="${q(cy)}" r="${q(r*k)}" style="fill:none;stroke:#4a5b79;stroke-width:1.2"/>`).join("")+`<circle class="n" cx="${q(cx)}" cy="${q(cy)}" r="${q(r*.14)}" style="fill:#35445f"/>`;
  s+=`<g transform="matrix(${PLANE.T.map(v=>v.toFixed(4)).join(" ")} ${q(ox)} ${q(oy)})">${f}</g>`;
  if(fr>.3) s+=onT(w*.08,d*.08,w*.84,d*.84,h+.5,"rgba(232,243,252,.55)",NOL);
  return s; };
// 실내기: flap(0/1) 바람문, drip(0~4) 물방울, st 상태
ART.hvac3In=(w,d,h,o)=>{
  const off=o.st==="off", m=off?MAT.off:MAT.white; let s=cube(0,0,0,w,d,h,m);
  for(let i=0;i<9;i++) s+=onT(w*.08+i*w*.1,d*.2,w*.05,d*.55,h,"rgba(10,18,34,.22)");
  s+=onF(w*.04,h*.1,w*.92,h*.2,d,"#26334f",'class="k"');
  if(o.flap!==0) s+=pg([[w*.04,d,h*.12],[w*.96,d,h*.12],[w*.96,d+10,h*.02],[w*.04,d+10,h*.02]],"#c9d4e2");
  s+=onF(w*.78,h*.5,w*.14,h*.22,d,"#16203a",'class="k"')+onF(w*.8,h*.6,w*.035,h*.06,d,LED[o.st||"ok"],'class="n led"');
  s+=onF(w*.06,h*.5,w*.5,h*.06,d,"#c5d1de",NOL)+onF(w*.06,h*.62,w*.32,h*.06,d,"#dfe6ee",NOL);
  for(let i=0;i<(o.drip||0);i++){ const [a,b]=P(w*(.16+.2*i),d+3,-6-i%2*8); s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3" style="fill:#7fb8ec"/>`; }
  return s; };
// 찬 컵: fill(0~1) 음료 양, dew(0~1) 겉 물방울, pool 고인 물, ice 얼음
ART.hvac3Cup=(w,d,h,o)=>{
  const r=Math.min(w,d)/2-3, x=w/2, y=d/2, q=v=>v.toFixed(1), fl=o.fill??.7, TH=[12,34,52,70,84,22,60,42,76,6,46,66,28,80], ZZ=[.7,.35,.55,.2,.6,.8,.15,.45,.3,.5,.75,.25,.65,.4];
  let s=(o.pool?disc(x,y,0,r*(1.1+o.pool*.6),"rgba(120,185,245,.5)",NOL):"");
  s+=cyl(x,y,1,r*.9,h*fl,["#cfe8fb","#8cc4f1","#5fa5de"]);
  if(o.ice) for(let i=0;i<3;i++) s+=cube(x-r*.55+i*r*.4,y-r*.25+(i%2)*r*.3,h*fl-3,r*.4,r*.4,r*.4,["#f3fbff","#d3ebf8","#b6d9ee"]);
  s+=cyl(x,y,0,r,h,["rgba(235,246,255,.4)","rgba(205,228,247,.35)","rgba(170,200,232,.3)"]);
  const n=Math.round((o.dew||0)*14);
  for(let i=0;i<n;i++){ const t=TH[i]*Math.PI/180-.3, z=h*(.1+ZZ[i]*.75), [a,b]=P(x+r*Math.cos(t),y+r*Math.sin(t),z); s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(2.2+(i%3)*.5)}" style="fill:#fff;stroke:#6fb4ea;stroke-width:1.2"/>`; if(i%3===0) s+=`<path class="i" d="M${q(a)} ${q(b+3)}v${q(6+i%4*2)}" style="fill:none;stroke:#8cc4f1;stroke-width:1.8"/>`; }
  return s; };
SIZE.hvac3Out=[110,70,90]; SIZE.hvac3In=[150,38,52]; SIZE.hvac3Cup=[64,64,92];

/* ───── 기존 레슨 KEEP["pump"]에 이어 붙이는 두 단계 ───── */
{
  const bx=(id,x,y,z,w,d,h,tone="",o={})=>({id,x,y,z,w,d,h,tone,...o});
  const PARTS=[["필터","실내 공기의 먼지를 걸러요. 막히면 바람이 약해져요."],["송풍기","긴 통 모양 팬이 공기를 차가운 관으로 밀어 보내요."],["물받이","냉방 때 관에 맺힌 물을 받아 호스로 내보내요."],["압축기","냉매를 눌러서 돌려요. 이 기계는 실외기 안에 있어요."],["실외 팬","열을 내보내거나 받도록 열교환기에 바람을 보내요."],["사방 밸브","냉매의 길을 바꿔요. 보통 실외기 안에 있어요."]];
  const MODES=["냉방","난방","반쯤 걸림"];
  more(KEEP["pump"],{init:{vm:0,pp:0},goals:[["사방 밸브가 길을 바꾸는 법",0],["실내기와 실외기의 속",1]],steps:[
    {n:"사방 밸브",k:"직접 해보기",h:"기찻길 갈림 선로처럼 길만 바꿔요",legend:"설명을 위해 단순하게 그린 그림이에요.",
     b:`<p>압축기에서 나온 뜨거운 냉매가 어느 쪽으로 갈지 정하는 부품이 <b>사방 밸브</b>예요.</p><p>압축기와 냉매는 그대로예요. 길만 바꿔서 냉방과 난방을 오가요.</p>`,
     c:S=>ctl(picks("밸브 위치","vm",MODES,S.vm))+`<p>${["뜨거운 냉매가 <b>실외기</b>로 가요. 실외기가 열을 내보내는 응축기, 실내기는 찬 증발기예요.","뜨거운 냉매가 <b>실내기</b>로 가요. 실내기가 방을 데우는 응축기가 돼요.","길이 반쯤 열려 뜨거운 냉매가 양쪽으로 새요. 냉방도 난방도 약해져요."][S.vm]}</p>`,
     r:`압축기에서 보면 냉매는 늘 같은 방향으로 돌아요. 바뀌는 건 두 기계가 맡는 일이에요.`,
     hud:S=>[["실내기",["증발기 (열 받음)","응축기 (열 내놓음)","어중간해요"][S.vm],1],["실외기",["응축기 (열 내놓음)","증발기 (열 받음)","어중간해요"][S.vm]]],
     scene:S=>{ const m=S.vm, cmp=bx("cmp",-300,-35,0,70,70,80,"dark",CYL), vv=part("hub","vv",-110,0,{icon:"split",w:76,d:70,h:40}), out=part("hvac3Out","out",170,-135,{st:"ok"}), ind=part("hvac3In","ind",170,135,{}), ev=bx("ev",286,-14,0,28,28,50,"dark");
      const hot=(on,rev)=>m===2?{tone:"sun",flow:go2(2.6,"sun",1)}:on?{tone:"bad",flow:go2(1.5,"bad",2)}:{tone:"acc",flow:{...go2(1.5,"acc",2),rev:1}};
      const hotOut=m===0, hotInd=m===1, ro=m===1?1:0;
      return {B:[cmp,vv,out,ind,ev],
       L:[under(cmp,"압축기"),above(vv,"사방 밸브",{tone:"sun"}),above(out,["응축기","증발기","어중간"][m],{tone:m===0?"bad":m===2?"sun":""}),under(out,"실외기"),above(ind,["증발기","응축기","어중간"][m],{tone:m===1?"bad":m===2?"sun":""}),under(ind,"실내기"),under(ev,"팽창 밸브",{tone:"mute"})],
       W:[{p:[[-230,-14,2],[-150,-14,2]],tone:"bad",flow:go2(1.4,"bad",2)},{p:[[-150,14,2],[-230,14,2]],tone:"acc",flow:go2(1.4,"acc",2)},
         {p:[[-72,-10,2],[-72,-135,2],[104,-135,2]],...hot(hotOut)},{p:[[-72,10,2],[-72,135,2],[86,135,2]],...hot(hotInd)},
         {p:[[226,-135,2],[300,-135,2],[300,-34,2]],tone:"sun",flow:{...go2(m===2?3:1.8,"sun",m===2?1:2),rev:ro}},{p:[[300,34,2],[300,135,2],[246,135,2]],tone:"acc",flow:{...go2(m===2?3:1.8,"acc",m===2?1:2),rev:ro}}],V:[[-300,0,100]]}; }},
    {n:"실내기와 실외기",k:"직접 해보기",h:"두 기계 속에 무엇이 들었을까요?",legend:"속을 단순하게 펼쳐 그린 그림이에요.",
     b:`<p>벽걸이 실내기와 실외기는 가는 관과 굵은 관, 배수 호스, 전선으로 이어져요.</p><p>부품을 눌러 어디에 있고 무슨 일을 하는지 봐요.</p>`,
     c:S=>ctl(picks("부품","pp",PARTS.map(p=>p[0]),S.pp))+`<p><b>${PARTS[S.pp][0]}</b>: ${PARTS[S.pp][1]}</p>`,
     r:`관 길이와 높이 차는 설명서 한도 안에서 설치해요. 관을 잇는 일은 전문가에게 맡겨요.`,
     hud:S=>[["고른 부품",PARTS[S.pp][0],1],["들어 있는 곳",S.pp<3?"실내기":"실외기"]],
     scene:S=>{ const p=S.pp, t=i=>p===i?"sun":"";
      const B=[bx("ish",-300,-45,0,150,70,70,"ghost"),bx("fi",-292,-38,36,134,6,28,p===0?"sun":""),bx("co",-292,-26,8,134,10,34,"acc thin"),bx("fa",-292,-6,8,134,26,26,p===1?"sun":"dark",{axis:"x",p:circleP()}),bx("tr",-292,-26,0,134,52,5,p===2?"sun":"dark"),
        bx("osh",80,-55,0,150,100,84,"ghost"),bx("cm",92,-35,0,44,44,52,p===3?"sun":"dark",CYL),bx("va",146,-30,0,28,26,26,p===5?"sun":"",{}),bx("oc",88,36,6,134,10,60,"acc thin"),bx("fn",150,-35,84,60,60,6,p===4?"sun":"dark",CYL)];
      const at=["fi","fa","tr","cm","fn","va"][p], b=B.find(x=>x.id===at);
      return {B,L:[under(B[0],"실내기 속"),under(B[5],"실외기 속"),above(b,PARTS[p][0],{tone:"sun"})],
       W:[{p:[[-150,-30,2],[-40,-30,2],[-40,-5,2],[80,-5,2]],tone:"bad",flow:go2(1.8,"bad",2)},{p:[[80,10,2],[-60,10,2],[-60,30,2],[-150,30,2]],tone:"acc",flow:go2(1.8,"acc",2)}],V:[[-300,-60,0],[230,60,0]]}; }}
  ]});
}

/* ───── PSYCHRO: 공기 속 물 ───── */
const PSYCHRO=(()=>{
  const bx=(id,x,y,z,w,d,h,tone="",o={})=>({id,x,y,z,w,d,h,tone,...o});
  const sat=t=>6.112*Math.exp(17.62*t/(243.12+t)), cap=t=>216.7*sat(t)/(273.15+t);   // 포화 수증기압(hPa), 포화 수증기량(g/m³)
  const dewP=(t,rh)=>{ const l=Math.log(sat(t)*rh/100/6.112); return 243.12*l/(17.62-l); };
  const hi=(c,rh)=>{ const T=c*9/5+32; if(T<80) return c; const H=-42.379+2.04901523*T+10.14333127*rh-.22475541*T*rh-.00683783*T*T-.05481717*rh*rh+.00122874*T*T*rh+.00085282*T*rh*rh-.00000199*T*T*rh*rh; return Math.max(c,(H-32)*5/9); };
  const TS=[0,5,10,15,20,25,30,35], TT=[18,20,22,24,26,28,30], RR=[30,40,50,60,70,80], f1=v=>v.toFixed(1), f0=v=>String(Math.round(v));
  const WX=[["건조한 날",28,40],["보통 날",28,60],["장마철",28,85]], SEASON=[["여름",24,27],["겨울",20,23]];
  const rhIn=(ot,it)=>Math.min(100,100*sat(ot)*.6/sat(it));
  return {id:"psychro",title:"공기 속 물",sub:"보이지 않는 수증기가 습도와 물방울을 만들어요.",legend:SIM,key:"습도 상대습도 이슬점 수증기 결로 체감 온도 건조",
    init:()=>({step:0,g:12,t:15,ta:26,rh3:60,wx:1,cup:8,se:0,t6:32,r6:60,ot:0,it:22}), enter:S=>{},
    goals:[["상대습도의 뜻",0],["온도와 최대 수증기량",1],["이슬점 계산",2],["물방울이 맺히는 조건",3],["더울 때 습도의 영향",5],["겨울에 건조한 까닭",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["수증기",S.g+" g/m³",0],["상대습도",f0(100*Math.min(1,S.g/cap(25)))+"%",1]]; if(s===1){ const c=cap(S.t); return [["최대 수증기량",f1(c)+" g/m³",1],["상대습도",f0(Math.min(100,1000/c))+"%",0]]; }
      if(s===2) return [["공기",S.ta+"℃ · "+S.rh3+"%",0],["이슬점",f1(dewP(S.ta,S.rh3))+"℃",1]];
      if(s===3){ const w=WX[S.wx], d=dewP(w[1],w[2]); return [["이슬점",f1(d)+"℃",0],["컵 겉",S.cup+"℃",1],["물방울",S.cup<d?"맺혀요":"안 맺혀요",1]]; }
      if(s===4) return [["계절",SEASON[S.se][0],0],["쾌적한 온도",`${SEASON[S.se][1]}~${SEASON[S.se][2]}℃`,1],["쾌적한 습도","40~60%",1]];
      if(s===5) return [["기온",S.t6+"℃",0],["체감",f0(hi(S.t6,S.r6))+"℃",1]]; return [["바깥 습도","60%",0],["실내 습도",f0(rhIn(S.ot,S.it))+"%",1]]; },
    steps:[
      {n:"습도란",k:"직접 해보기",h:"공기도 물을 품어요",legend:SIM,
       b:`<p>공기는 보이지 않는 스펀지 같아요. 물(수증기)을 품을 수 있는 양에 끝이 있어요.</p><p>지금 품은 양을 최대량으로 나눈 값이 <b>상대습도</b>예요.</p>`,
       c:S=>ctl(range("공기 속 수증기","g",S.g,0,23,1,S.g+" g","0 g","23 g"))+`<p>25℃ 공기 1 m³는 최대 ${f1(cap(25))} g을 품어요. ${S.g} ÷ ${f1(cap(25))} = <b>${f0(100*Math.min(1,S.g/cap(25)))}%</b>${S.g>=23?"로 가득 찼어요.":"예요."}</p>`,
       r:`‘상대’라는 이름은 그 온도의 최대량에 견주기 때문이에요. 온도가 바뀌면 같은 물도 값이 달라져요.`,
       scene:S=>{ const K=6, c=cap(25), a=bx("air",-190,-60,0,120,120,c*K,"ghost"), w=bx("wat",-182,-52,0,104,104,Math.max(1,S.g*K),"acc",{grow:1}), g=part("clock","hy",120,0,{t:Math.min(.999,S.g/c),w:96,d:96,h:110});
         return {B:[a,w,g],L:[above(a,`최대 ${f1(c)} g`,{tone:"mute"}),under(a,`지금 ${S.g} g`,{tone:"sun"}),under(g,`습도계 ${f0(100*Math.min(1,S.g/c))}%`)],V:[[-190,0,160]]}; }},
      {n:"표 읽기",k:"직접 해보기",h:"따뜻할수록 많이 품어요",legend:"1기압에서 계산한 최대 수증기량이에요.",
       b:`<p>공기 1 m³에는 물이 <b>10 g</b> 들어 있어요. 온도를 골라 최대량을 읽어 봐요.</p>`,
       c:S=>{ const c=cap(S.t); return ctl(pickN("공기 온도","t",TS,S.t,"℃")+GAP+table(["℃",...TS],[["g",...TS.map(t=>f1(cap(t)))]]))+`<p>${S.t}℃ 최대량은 ${f1(c)} g. ${c>=10?`10 ÷ ${f1(c)} = <b>${f0(1000/c)}%</b>예요.`:`못 품는 <b>${f1(10-c)} g</b>은 물방울이 돼요.`}</p>`; },
       r:`온도가 10℃ 오르면 최대량은 약 1.8배가 돼요.`,
       scene:S=>{ const u=5, v=TS.map(cap), B=chart(v,{sp:62,w:46,d:56,unit:u,id:"cp",lag:30,tone:i=>TS[i]===S.t?"sun":"acc"}), i=TS.indexOf(S.t), l=bx("lv",B[0].x-20,-34,0,B[7].x-B[0].x+B[0].w+40,68,10*u,"ghost");
         return {B:[...B,l],L:[above(B[i],`${S.t}℃ ${f1(v[i])} g`,{tone:"sun"}),{id:"l10",x:l.x+l.w+14,y:0,z:10*u,dy:0,text:"지금 10 g",tone:"mute"}]}; }},
      {n:"이슬점",k:"직접 해보기",h:"식히면 물방울이 생겨요",legend:SIM,
       b:`<p>공기를 식히면 품을 수 있는 양이 줄어요. 상대습도가 100%가 되는 온도가 <b>이슬점</b>이에요.</p><p>이슬점보다 더 식으면 물방울이 맺혀요.</p>`,
       c:S=>{ const d=dewP(S.ta,S.rh3); return ctl(range("공기 온도","ta",S.ta,10,35,1,S.ta+"℃","10℃","35℃")+range("상대습도","rh3",S.rh3,20,100,5,S.rh3+"%","건조","가득"))+`<p>${S.ta}℃, ${S.rh3}%인 공기는 <b>${f1(d)}℃</b>까지 식으면 물방울이 생겨요. 식힐 폭이 ${f1(S.ta-d)}℃예요.</p>`; },
       r:`상대습도가 높을수록 이슬점이 공기 온도에 가까워져요. 100%이면 둘이 같아요.`,
       scene:S=>{ const d=dewP(S.ta,S.rh3), k=4, o=16, a=part("bar","ba",-130,0,{w:80,d:80,h:(S.ta+o)*k,m:"acc",grow:1}), e=part("bar","bd",110,0,{w:80,d:80,h:Math.max(4,(d+o)*k),m:"sun",grow:1});
         return {B:[a,e],L:[above(a,`공기 ${S.ta}℃`),above(e,`이슬점 ${f1(d)}℃`,{tone:"sun"}),between("gap",a,e,`식힐 폭 ${f1(S.ta-d)}℃`,{tone:"mute"})],W:[{...link(a,e),tone:"acc",flow:go2(1.8,"acc",2)}]}; }},
      {n:"컵 겉의 물",k:"직접 해보기",h:"찬 컵에 물방울이 맺혀요",legend:"컵 겉은 음료 온도와 같다고 보았어요.",
       b:`<p>컵 겉에 닿은 공기가 <b>이슬점</b> 아래로 식으면 물이 맺혀요. 날씨와 컵 온도를 바꿔 봐요.</p>`,
       c:S=>{ const w=WX[S.wx], d=dewP(w[1],w[2]), g=d-S.cup; return ctl(picks("날씨 (28℃)","wx",WX.map(x=>`${x[0]} ${x[2]}%`),S.wx)+GAP+range("컵 겉 온도","cup",S.cup,2,26,1,S.cup+"℃","얼음물","미지근"))+`<p>이슬점은 ${f1(d)}℃예요. ${g>0?`컵이 ${f1(g)}℃ 더 차가워서 <b>물이 맺혀요.</b>`:"컵이 더 따뜻해서 <b>마른 채</b>예요."}</p>`; },
       r:`에어컨 찬 관에 물이 맺히는 것도 같은 일이에요.`,
       scene:S=>{ const w=WX[S.wx], d=dewP(w[1],w[2]), g=d-S.cup, k=g>0?Math.min(1,.2+g/8):0, cup=part("hvac3Cup","cup",0,0,{w:76,d:76,h:104,dew:k,pool:k>.6?(k-.6)*2.5:0,ice:S.cup<8?1:0,fill:.7}), a=part("bar","bc",-190,0,{w:60,d:60,h:(S.cup+4)*4,m:"acc",grow:1}), e=part("bar","bd",190,0,{w:60,d:60,h:(d+4)*4,m:"sun",grow:1});
         return {B:[cup,a,e],L:[above(cup,g>0?"물방울이 맺혀요":"마른 채예요",{tone:g>0?"":"mute"}),under(a,`컵 ${S.cup}℃`),under(e,`이슬점 ${f1(d)}℃`,{tone:"sun"})],V:[[0,0,150]]}; }},
      {n:"쾌적 범위",k:"직접 해보기",h:"계절마다 편한 곳이 달라요",legend:"쾌적한 범위는 널리 쓰는 어림값이에요.",
       b:`<p>여름에는 조금 서늘하게, 겨울에는 조금 따뜻하게 지내요. 습도는 둘 다 <b>40~60%</b>가 무난해요.</p>`,
       c:S=>{ const [n,lo,hi2]=SEASON[S.se]; return ctl(picks("계절","se",SEASON.map(x=>x[0]),S.se))+`<p>${n}에는 ${lo}~${hi2}℃, 40~60%가 편해요. 40%보다 낮으면 건조하고, 60%보다 높으면 눅눅해서 곰팡이가 자라기 쉬워요.</p>`; },
       r:`옷차림과 활동에 따라 달라져요. 어림값이니 내 몸에 맞게 조금씩 고쳐 봐요.`,
       scene:S=>{ const [,lo,hi2]=SEASON[S.se], B=[]; TT.forEach((t,i)=>RR.forEach((r,j)=>{ const ok=t>=lo&&t<=hi2&&r>=40&&r<=60; B.push(bx(`g${i}_${j}`,-155+j*62,-170+i*56,0,54,50,ok?24:6,ok?"acc":"",{delay:(i+j)*12})); }));
         const mid=B.find(b=>b.id==="g"+TT.indexOf(lo)+"_2"); return {B,L:[above(mid,"쾌적해요",{tone:"ok"}),{id:"t0",x:-190,y:-170+25,z:0,dy:0,text:"18℃",tone:"mute"},{id:"t1",x:-190,y:-170+6*56+25,z:0,dy:0,text:"30℃",tone:"mute"},{id:"r0",x:-155+27,y:200,z:0,dy:20,text:"30%",tone:"mute"},{id:"r1",x:-155+5*62+27,y:200,z:0,dy:20,text:"80%",tone:"mute"}]}; }},
      {n:"체감 온도",k:"직접 해보기",h:"더운데 습하면 더 힘들어요",legend:"널리 쓰는 체감지수 식으로 어림한 값이에요.",
       b:`<p>땀이 마르면서 몸의 열을 가져가요. 습도가 높으면 땀이 잘 안 마르고, 같은 기온도 더 덥게 느껴져요.</p>`,
       c:S=>{ const h=hi(S.t6,S.r6); return ctl(range("기온","t6",S.t6,28,36,1,S.t6+"℃","28℃","36℃")+range("습도","r6",S.r6,30,90,5,S.r6+"%","건조","습함"))+`<p>기온 ${S.t6}℃, 습도 ${S.r6}% → 체감 약 <b>${f0(h)}℃</b>예요. ${h>=41?"쉬엄쉬엄 쉬고 물을 마셔요.":h-S.t6>=3?`습도 때문에 ${f0(h-S.t6)}℃ 더 덥게 느껴요.`:"아직은 기온과 비슷해요."}</p>`; },
       r:`에어컨이 습기도 빼 주면 땀이 잘 말라서 같은 온도에서도 더 시원해요.`,
       scene:S=>{ const h=hi(S.t6,S.r6), p=part("person","p",-10,0,{w:50,d:50,h:112,m:h>=41?"bad":h>=33?"sun":"acc"}), a=part("bar","ba",-190,0,{w:60,d:60,h:S.t6*3.4,m:"acc",grow:1}), b=part("bar","bb",170,0,{w:60,d:60,h:h*3.4,m:h>=41?"bad":"sun",grow:1});
         return {B:[a,p,b],L:[under(a,`기온 ${S.t6}℃`),under(b,`체감 ${f0(h)}℃`,{tone:h>=41?"bad":"sun"}),above(p,S.r6>=70?"땀이 잘 안 말라요":S.r6>=50?"땀이 천천히 말라요":"땀이 잘 말라요",{tone:S.r6>=70?"bad":"mute"})],V:[[0,0,160]]}; }},
      {n:"겨울 건조",k:"직접 해보기",h:"따뜻하게 데우면 건조해져요",legend:"바깥 공기(습도 60%)만 데운 값이에요. 숨과 요리로 늘지는 않았어요.",
       b:`<p>겨울 바깥 공기는 물을 적게 품어요. 그 공기가 들어와 데워지면 품을 수 있는 양만 늘어서 <b>상대습도가 뚝</b> 떨어져요.</p>`,
       c:S=>{ const A=cap(S.ot)*.6, r=rhIn(S.ot,S.it); return ctl(range("바깥 온도","ot",S.ot,-10,10,1,S.ot+"℃","혹한","포근")+GAP+pickN("실내 온도","it",[18,20,22,24],S.it,"℃"))+`<p>바깥 물 ${f1(A)} g을 ${S.it}℃ 공기가 품으면 <b>${f0(r)}%</b>예요. ${r<30?"많이 건조해서 목과 피부가 말라요.":r<40?"조금 건조해요.":"괜찮은 편이에요."}</p>`; },
       r:`숨과 빨래로 물이 더해져서 실제는 조금 더 높아요. 가습기는 물을 자주 갈아 줘요.`,
       scene:S=>{ const A=cap(S.ot)*.6, r=rhIn(S.ot,S.it), k=6, oc=bx("oc",-225,-45,0,90,90,cap(S.ot)*k,"ghost"), ow=bx("ow",-218,-38,0,76,76,Math.max(2,A*k),"acc",{grow:1}), ic=bx("ic",95,-45,0,90,90,cap(S.it)*k,"ghost"), iw=bx("iw",102,-38,0,76,76,Math.max(2,A*k),"acc",{grow:1});
         return {B:[oc,ow,ic,iw],L:[under(oc,`바깥 ${S.ot}℃`),above(oc,"습도 60%",{tone:"mute"}),under(ic,`실내 ${S.it}℃`),above(ic,`습도 ${f0(r)}%`,{tone:r<30?"bad":r<40?"sun":"ok"})],W:[{p:[[-120,0,40],[80,0,40]],tone:"acc",arrow:1,flow:go2(1.8,"acc",2)}],V:[[-230,0,150]]}; }}
    ]};
})();

/* ───── DEHUMID: 에어컨이 습기를 빼는 법 ───── */
const DEHUMID=(()=>{
  const bx=(id,x,y,z,w,d,h,tone="",o={})=>({id,x,y,z,w,d,h,tone,...o});
  const sat=t=>6.112*Math.exp(17.62*t/(243.12+t)), xr=(t,rh)=>{ const e=sat(t)*rh/100; return 622*e/(1013.25-e); };   // 수증기량 g/kg
  const dewP=(t,rh)=>{ const l=Math.log(sat(t)*rh/100/6.112); return 243.12*l/(17.62-l); };
  const f1=v=>v.toFixed(1), f2=v=>v.toFixed(2), f0=v=>String(Math.round(v)), M=57, K=6, SRC=.1, X0=xr(26,80);
  const TYPES=[["압축기식","에어컨처럼 찬 관에 공기를 닿게 해서 물을 얻어요. 따뜻하고 습한 방에서 잘해요. 추우면 관에 서리가 껴서 약해져요.",5,2,""],["건조제식","습기를 먹는 건조제 바퀴를 돌리고, 그 습기를 열로 날려 모아요. 추운 곳에서도 잘하지만 열 때문에 전기를 더 써요.",3,4,"sun"],["냉각판식","작은 냉각판에 닿게 해서 물을 얻어요. 조용하고 작지만 모으는 양이 적어서 좁은 곳에 어울려요.",2,1,"acc"]];
  const MODES=[["창 닫고 가만히",0,0],["에어컨 냉방 24℃",.35,.6],["에어컨 제습 모드",.5,.4],["제습기",.6,.3],["창 열고 선풍기",-1,.03]];
  // 방 습도(%)를 시간(h)의 함수로. 벽과 가구가 습기를 머금어 K배 천천히 변한다고 봐요.
  const rhAt=(md,t)=>{ const [,r]=MODES[md]; let x; if(r===0) x=X0+SRC*1000/(M*K)*t; else if(r<0){ const b=.5, xe=xr(30,80); x=xe+(X0-xe)*Math.exp(-b*t); } else { const b=r*1000/(X0*M*K), xe=SRC/r*X0; x=xe+(X0-xe)*Math.exp(-b*t); }
    const e=1013.25*x/(622+x); return Math.min(100,100*e/sat(26)); };
  const reach=md=>{ for(let t=0;t<=12;t+=.1) if(rhAt(md,t)<=55) return t; return null; };
  const rhWall=(ws,fu)=>Math.min(100,100*sat(dewP(22,60))/sat(ws+(fu?2:0)));
  return {id:"dehumid",title:"에어컨이 습기를 빼는 법",sub:"찬 관에 맺힌 물이 방의 습기를 가져가요.",legend:SIM,key:"제습 제습기 응축수 곰팡이 장마 빨래 이슬점",
    init:()=>({step:0,tc:10,r0:80,r1:55,dt:0,pw:300,lh:5,rl:70,dh:0,ws:14,fu:0,md:0,hr:6}), enter:S=>{},
    goals:[["찬 관에서 생기는 물",0],["빼야 할 물의 양",1],["제습기의 종류",2],["제습기가 방을 데우는 까닭",3],["빨래와 곰팡이",5],["제습 방법 고르기",6]],
    hud:S=>{ const s=S.step; if(s===0){ const d=dewP(27,60); return [["방 공기 이슬점",f1(d)+"℃",0],["맺힌 물",f1(Math.max(0,xr(27,60)-xr(S.tc,100)))+" g/kg",1]]; }
      if(s===1) return [["빼야 할 물",f2(Math.max(0,(xr(26,S.r0)-xr(26,S.r1))*M/1000))+" L",1],["공기",M+" kg",0]];
      if(s===2) return [["방식",TYPES[S.dt][0],1],["따뜻한 방 / 추운 곳",`${TYPES[S.dt][2]} / ${TYPES[S.dt][3]}`,0]];
      if(s===3) return [["방에 남는 열",f0(S.pw+S.lh/10*680)+" W",1],["사람 수로 치면",f1((S.pw+S.lh/10*680)/100)+"명",0]];
      if(s===4){ const c=Math.max(0,(xr(26,100)-xr(26,S.rl))*M/1000); return [["공기가 더 품는 양",f2(c)+" L",1],["빨래 속 물","1.5 L",0]]; }
      if(s===5) return [["벽 표면",rhWall(S.ws,S.fu)>=99.5?"100%":f0(rhWall(S.ws,S.fu))+"%",1],["곰팡이 위험",rhWall(S.ws,S.fu)>=80?"높아요":rhWall(S.ws,S.fu)>=70?"조심":"낮아요",0]];
      const t=reach(S.md); return [[S.hr+"시간 뒤 습도",f0(rhAt(S.md,S.hr))+"%",1],["55%까지",t===null?"12시간 넘게":f1(t)+"시간",0],["전기",t===null?"–":f1(t*MODES[S.md][2])+" kWh",0]]; },
    steps:[
      {n:"차가운 관",k:"직접 해보기",h:"찬 관에 닿으면 물이 돼요",legend:"공기가 관 온도까지 식는 이상적인 경우예요.",
       b:`<p>에어컨 안에는 아주 차가운 관(증발기)이 있어요. 방 공기가 관에 닿아 이슬점 아래로 식으면 수증기가 물이 돼요.</p><p>이 물은 호스로 빠져나가요.</p>`,
       c:S=>{ const d=dewP(27,60), w=Math.max(0,xr(27,60)-xr(S.tc,100)); return ctl(range("찬 관의 온도","tc",S.tc,6,24,1,S.tc+"℃","아주 참","미지근"))+`<p>${w>0?`방 공기(27℃, 60%)의 이슬점은 ${f1(d)}℃예요. 관이 더 차서 공기 1 kg에서 물 <b>${f1(w)} g</b>이 나와요.`:`관이 이슬점 ${f1(d)}℃보다 따뜻해서 물이 안 나와요. 시원해지기만 해요.`}</p>`; },
       r:`실제로는 공기가 관에 다 닿지는 않아서 이보다 적게 나와요. 이상적인 최댓값이에요.`,
       scene:S=>{ const w=Math.max(0,xr(27,60)-xr(S.tc,100)), fins=seq(5,i=>bx("fin"+i,-62+i*20,-30,18,8,60,70,"acc thin")), cg=bx("cg",-80,-40,10,110,80,86,"ghost"), tray=bx("tray",-84,-36,0,118,72,6,"dark"), wat=bx("wat",-80,-32,6,110,64,Math.max(.1,w*3),"acc",{grow:1});
         return {B:[...fins,cg,tray,wat],L:[above(cg,`찬 관 ${S.tc}℃`),{id:"lin",x:-250,y:0,z:40,dy:-30,text:"방 공기 27℃",tone:"sun"},{id:"lout",x:230,y:0,z:40,dy:-30,text:`나온 공기 ${S.tc<dewP(27,60)?S.tc+"℃ 이하":"덜 식음"}`,tone:"mute"},under(tray,w>0?`맺힌 물 ${f1(w)} g`:"물 없음",{tone:w>0?"":"mute"})],W:[{p:[[-300,0,40],[-92,0,40]],tone:"sun",flow:go2(1.5,"sun",3)},{p:[[40,0,40],[240,0,40]],tone:"acc",flow:go2(1.5,"acc",3)}],V:[[-90,-40,120]]}; }},
      {n:"얼마나?",k:"직접 해보기",h:"방에서 빼야 할 물을 계산해요",legend:"방 공기만 계산한 값이에요. 방은 48 m³, 26℃예요.",
       b:`<p>방 공기는 약 57 kg(48 m³)이에요. 습도를 낮추려면 공기 1 kg의 물 차이에 57 kg을 곱한 만큼 빼야 해요.</p>`,
       c:S=>{ const a=xr(26,S.r0), z=xr(26,S.r1), L=Math.max(0,(a-z)*M/1000); return ctl(range("지금 습도","r0",S.r0,60,90,5,S.r0+"%","보통","눅눅")+range("목표 습도","r1",S.r1,40,60,5,S.r1+"%","뽀송","무난"))+`<p>물 ${f1(a)} g → ${f1(z)} g. 차이 ${f1(Math.max(0,a-z))} g × 57 kg = <b>${f2(L)} L</b>예요.</p>`; },
       r:`벽, 옷, 가구가 머금은 물이 계속 나와서 실제로는 더 오래, 더 많이 걸려요.`,
       scene:S=>{ const L=Math.max(0,(xr(26,S.r0)-xr(26,S.r1))*M/1000), u=part("hvac3In","ac",-190,0,{}), tk=bx("tk",95,-45,0,90,90,130,"ghost"), tw=bx("tw",103,-37,0,74,74,Math.max(1,L*150),"acc",{grow:1});
         return {B:[u,tk,tw],L:[above(u,"에어컨"),above(tk,`${f2(L)} L`,{tone:L>0?"sun":"mute"}),under(tk,"받은 물")],W:[{p:[[-110,12,6],[80,12,6]],tone:"acc",flow:go2(1.8,"acc",2)}],V:[[95,0,150]]}; }},
      {n:"제습기",k:"직접 해보기",h:"제습만 하는 기계도 있어요",legend:"방식별 솜씨는 대략 비교한 예시예요.",
       b:`<p>에어컨은 시원하게 하며 물도 빼요. 습기만 빼고 싶을 때는 <b>제습기</b>를 써요.</p><p>방식에 따라 잘하는 곳이 달라요.</p>`,
       c:S=>ctl(picks("방식","dt",TYPES.map(t=>t[0]),S.dt))+`<p>${TYPES[S.dt][1]}</p>`,
       r:`제품마다 달라요. 사용 설명서에서 쓸 수 있는 온도 범위를 확인해요.`,
       scene:S=>{ const T=TYPES[S.dt], b=bx("body",-175,-40,0,100,70,140,T[4],{face:["압축기","건조제","냉각판"][S.dt],fs:20}), a=part("bar","sm",60,0,{w:56,d:56,h:T[2]*26,m:"sun",grow:1}), c=part("bar","wt",190,0,{w:56,d:56,h:T[3]*26,m:"acc",grow:1});
         return {B:[b,a,c],L:[above(b,T[0]+" 제습기"),under(b,"제습기"),under(a,"따뜻한 방"),under(c,"추운 곳"),above(a,`${T[2]} / 5`,{tone:"mute"}),above(c,`${T[3]} / 5`,{tone:"mute"})],V:[[60,0,150]]}; }},
      {n:"방이 더워져요",k:"직접 해보기",h:"제습기는 방을 데워요",legend:"물 1 L가 되며 내놓는 열은 약 0.68 kWh로 계산했어요.",
       b:`<p>제습기는 열을 밖으로 내보내지 않아요. 쓴 전기와, 수증기가 물이 될 때 내놓는 열이 모두 방에 남아요.</p>`,
       c:S=>{ const L=S.lh/10, q=L*680, t=S.pw+q; return ctl(range("전력","pw",S.pw,200,600,50,S.pw+" W","작게","크게")+range("모으는 물","lh",S.lh,2,10,1,f1(L)+" L/h","적게","많이"))+`<p>${S.pw} W + 물 ${f1(L)} L/h × 680 = <b>${f0(t)} W</b>. 사람 약 ${f0(t/100)}명이 내는 열과 비슷해요.</p>`; },
       r:`에어컨은 열을 실외기로 내보내서 방이 덜 더워져요. 좁은 방에서 제습기만 켜면 후끈해져요.`,
       scene:S=>{ const L=S.lh/10, q=L*680, m=bx("m",-250,-35,0,90,70,130,"",{face:"제습기",fs:19}), e1=bx("e1",110,-35,0,70,70,S.pw/6,"sun",{grow:1}), e2=bx("e2",110,-35,S.pw/6,70,70,Math.max(2,q/6),"bad",{grow:1});
         return {B:[m,e1,e2],L:[above(m,"제습기"),under(e1,`전기 ${S.pw} W`,{tone:"mute"}),above(e2,`총 ${f0(S.pw+q)} W (물의 열 ${f0(q)} W)`,{tone:"bad"})],W:[{p:[[-150,0,60],[60,0,60]],tone:"bad",flow:go2(1.4,"bad",Math.max(1,Math.round((S.pw+q)/300)))}],V:[[110,0,150]]}; }},
      {n:"빨래",k:"직접 해보기",h:"장마철 빨래가 안 말라요",legend:"빨래 속 물 1.5 L와 제습기 0.6 L/h는 예시 값이에요.",
       b:`<p>탈수한 빨래 한 번에 물이 약 1.5 L 남는다고 해 봐요. 이 물이 모두 공기로 날아가야 말라요.</p><p>방 공기가 더 품을 수 있는 양을 볼까요?</p>`,
       c:S=>{ const c=Math.max(0,(xr(26,100)-xr(26,S.rl))*M/1000), rest=Math.max(0,1.5-c); return ctl(range("방 습도","rl",S.rl,50,90,5,S.rl+"%","보통","눅눅")+GAP+picks("제습기","dh",["끔","켬"],S.dh))+`<p>${S.dh?`제습기가 시간당 0.6 L를 거두면 다 마르는 데 약 <b>${f1(rest/.6)}시간</b>이에요.`:`창을 닫은 방은 ${f2(c)} L만 더 품어요. 나머지 <b>${f2(rest)} L</b>는 빨래에 남거나 벽에 맺혀요.`}</p>`; },
       r:`탈수를 한 번 더 하고 빨래 사이를 띄워 널면 훨씬 빨리 말라요. 마르는 동안 냄새도 줄어요.`,
       scene:S=>{ const c=Math.max(0,(xr(26,100)-xr(26,S.rl))*M/1000), rack=[bx("rp0",-290,-60,0,8,8,100,"dark"),bx("rp1",-290,60,0,8,8,100,"dark"),bx("rt",-290,-60,100,8,128,6,"dark"),...seq(3,i=>bx("cl"+i,-292,-48+i*40,36,12,32,64,""))], a=bx("wa",-110,-30,0,60,60,90,"acc",{grow:1}), b=bx("ca",0,-30,0,60,60,Math.max(2,c*60),"sun",{grow:1}), m=S.dh?[bx("dm",150,-35,0,80,70,120,"",{face:"제습기",fs:18})]:[];
         return {B:[...rack,a,b,...m],L:[under(rack[2],"젖은 빨래"),above(a,"빨래 속 물 1.5 L",{tone:""}),above(b,`공기가 품는 양 ${f2(c)} L`,{tone:"sun",dy:-26}),...(S.dh?[under(m[0],"0.6 L/h 거둠",{tone:"ok"})]:[])],W:S.dh?[{p:[[-60,0,50],[110,0,50]],tone:"acc",flow:go2(1.8,"acc",2)}]:[],V:[[-290,0,130],[190,0,0]]}; }},
      {n:"곰팡이",k:"직접 해보기",h:"찬 벽에 곰팡이가 생겨요",legend:"가구를 띄우면 벽이 2℃ 따뜻하다고 가정한 예시예요.",
       b:`<p>방 공기는 괜찮아도 찬 벽 가까이에서는 공기가 식어 습도가 올라가요. 80%가 넘는 날이 길면 곰팡이가 자라기 쉬워요.</p>`,
       c:S=>{ const r=rhWall(S.ws,S.fu), d=dewP(22,60); return ctl(range("벽 모서리 온도","ws",S.ws,10,22,1,S.ws+"℃","아주 참","따뜻"))+picks("가구","fu",["벽에 붙임","벽에서 띄움"],S.fu)+`<p>방은 22℃, 60%(이슬점 ${f1(d)}℃)예요. 벽 표면 습도는 <b>${f0(r)}%</b>. ${r>=80?"곰팡이가 자라기 쉬워요.":r>=70?"조심해야 해요.":"괜찮아요."}</p>`; },
       r:`환기와 제습, 가구 띄우기가 도움이 돼요. 자주 핀다면 그곳의 단열이 부족한 걸 수 있어요.`,
       scene:S=>{ const r=rhWall(S.ws,S.fu), n=r<70?0:r<80?3:r<90?6:10, P0=[[-120,.7],[-60,.4],[10,.8],[60,.3],[-30,.6],[100,.5],[-90,.2],[30,.45],[-150,.5],[130,.75]], sp=P0.slice(0,n).map(([x,z],i)=>bx("mo"+i,x-30,-123,20+z*100,12,3,12,"dark",{delay:i*40})), sofa=bx("sofa",-110,S.fu?-40:-118,6,180,50,50,"acc");
         return {B:[bx("fl",-180,-130,0,330,260,6,""),bx("w1",-180,-130,6,330,12,150,""),bx("w2",-180,-130,6,12,260,150,""),sofa,...sp],L:[above(sofa,S.fu?"벽에서 띄움":"벽에 붙임",{tone:"mute"}),{id:"wt",x:90,y:-125,z:160,dy:-22,text:`벽 표면 ${S.ws+(S.fu?2:0)}℃ · ${f0(r)}%`,tone:r>=80?"bad":r>=70?"sun":"ok"}],V:[[-180,-130,160],[150,130,0]]}; }},
      {n:"직접 제습",k:"직접 해보기",h:"6시간 안에 55%로 만들어요",legend:"제거량과 전기는 설명을 위한 예시 값이에요.",
       b:`<p>방은 26℃, 습도 80%예요. <b>6시간 안에 55% 이하</b>로 만들되 전기는 적게 써요.</p>`,
       c:S=>{ const t=reach(S.md), ok=t!==null&&t<=6; return ctl(picks("방법","md",MODES.map(m=>m[0]),S.md)+GAP+range("확인할 시각","hr",S.hr,1,8,1,S.hr+"시간","1시간","8시간"))+`<p>${S.hr}시간 뒤 습도 <b>${f0(rhAt(S.md,S.hr))}%</b>. ${t===null?"55%에 못 닿아요.":`55%까지 ${f1(t)}시간, ${f1(t*MODES[S.md][2])} kWh.`} ${ok?"달성!":"6시간 안엔 어려워요."}</p>`; },
       r:`비 오는 날 창을 열면 오히려 습해져요.`,
       scene:S=>{ const v=seq(9,i=>rhAt(S.md,i)), B=chart(v,{sp:46,w:36,d:50,unit:2,id:"rh",lag:20,tone:i=>i===S.hr?"sun":v[i]<=55?"acc":"bad"}), g=bx("tg",B[0].x-16,-30,0,B[8].x-B[0].x+B[0].w+32,60,110,"ghost");
         return {B:[...B,g],L:[above(B[S.hr],`${S.hr}시간 ${f0(v[S.hr])}%`,{tone:"sun"}),{id:"gl",x:g.x+g.w+20,y:0,z:110,dy:0,text:"목표 55%",tone:"ok"},{id:"mn",x:B[0].x,y:30,z:0,dy:50,text:MODES[S.md][0],tone:"mute"}]}; }}
    ]};
})();

/* ───── DEFROST: 겨울에 얼어붙는 실외기 ───── */
const DEFROST=(()=>{
  const bx=(id,x,y,z,w,d,h,tone="",o={})=>({id,x,y,z,w,d,h,tone,...o});
  const sat=t=>6.112*Math.exp(17.62*t/(243.12+t)), xr=(t,rh)=>{ const e=sat(t)*rh/100; return 622*e/(1013.25-e); };
  const f1=v=>v.toFixed(1), f2=v=>v.toFixed(2), f0=v=>String(Math.round(v));
  const cop=T=>.45*313.15/(48-T), OT=[-20,-15,-10,-5,0,5,10,15];
  const W3=[["건조한 영하 날",-8,40],["습한 영상 날",2,85],["눈 오는 날",0,95]];
  const diff=w=>Math.max(0,xr(w[1],w[2])-xr(w[1]-8,100)), thick=(w,mn)=>Math.min(6,.04*diff(w)*mn), flowOf=th=>Math.max(.55,1-.07*th);
  // 서리가 3 mm 쌓이면 6분 동안 녹이는 순환
  const sim=memo(k=>{ const w=W3[k], r=.04*diff(w), out=[]; let th=0, df=0, n=0; for(let m=0;m<=180;m++){ out.push({th,df:df>0,n}); if(df>0){ df--; th=Math.max(0,th-.5); } else { th+=r; if(th>=3){ df=6; n++; } } } return out; });
  const std=T=>Math.max(0,6*(1-.022*(7-T))), cold=T=>Math.max(0,6*(1-.008*(7-T))), load=T=>.16*(18-T), tin=T=>Math.min(18,T+std(T)/.16);
  const FEAT=[["중간 분사 압축기","압축하는 도중에 냉매를 더 넣어요. 추운 날에도 힘을 많이 내요."],["더 큰 열교환기","면이 넓어서 바깥 열을 더 많이 받아요. 서리가 껴도 잘 버텨요."],["바닥 판 히터","녹은 물이 바닥에서 다시 얼지 않게 바닥을 데워요."]];
  return {id:"defrost",title:"겨울에 얼어붙는 실외기",sub:"추운 날의 히트펌프는 성능이 내려가고 서리와 싸워요.",legend:SIM,key:"히트펌프 서리 제상 COP 보조 히터 한랭지용 실외기",
    init:()=>({step:0,cp:3,ot:0,wx:1,mn:60,dw:0,tm:0,ct:-5,bt:-12,bk:1,cf:0}), enter:S=>{},
    goals:[["바깥 공기에서 얻는 열",0],["추울수록 내려가는 COP",1],["서리가 끼는 날씨",2],["서리 녹이는 순환",3],["너무 추울 때의 부족",4],["보조 가열",5],["한랭지용의 비결",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["전기",f0(4000/S.cp)+" W",0],["공기에서",f0(4000-4000/S.cp)+" W",1]];
      if(s===1) return [["COP",f2(cop(S.ot)),1],["난방 4 kW에 전기",f0(4000/cop(S.ot))+" W",0]];
      if(s===2){ const t=thick(W3[S.wx],S.mn); return [["서리 두께",f1(t)+" mm",1],["열 받는 힘",f0(100*flowOf(t))+"%",0]]; }
      if(s===3){ const a=sim(S.dw+1)[S.tm]; return [["지금",a.df?"서리 녹이는 중":"난방 중",1],["서리",f1(a.th)+" mm",0],["녹인 횟수",a.n+"번",0]]; }
      if(s===4) return [["필요한 열",f1(load(S.ct))+" kW",1],["보통형",f1(std(S.ct))+" kW",0],["한랭지용",f1(cold(S.ct))+" kW",0]];
      if(s===5){ const sh=Math.max(0,load(S.bt)-std(S.bt)); return [["집 온도",S.bk?"18℃":f0(tin(S.bt))+"℃",1],["전기",f1(std(S.bt)/cop(S.bt)+(S.bk?sh:0))+" kW",0]]; }
      return [["고른 비결",FEAT[S.cf][0],1]]; },
    steps:[
      {n:"바깥 공기",k:"직접 해보기",h:"영하 공기에도 열이 있어요",legend:"실외기 바람은 시간당 2,000 m³라고 가정해 계산했어요.",
       b:`<p>바깥 공기가 차가워도 열은 들어 있어요. 히트펌프는 이 열을 냉매로 붙잡아 방으로 옮겨요.</p><p>난방 4 kW 가운데 전기로 만드는 건 일부뿐이에요.</p>`,
       c:S=>{ const e=4000/S.cp, a=4000-e; return ctl(range("성적 계수 COP","cp",S.cp,1,5,.5,String(S.cp),"1 (전기 히터)","5"))+`<p>전기 ${f0(e)} W + 공기에서 ${f0(a)} W = 난방 4,000 W. 실외기 바람은 ${f1(a/670)}℃쯤 차가워져요.</p>`; },
       r:`실외기에서 찬바람이 나오는 건 열을 빼앗겼기 때문이에요. 실외기 앞을 막지 않아요.`,
       scene:S=>{ const e=4000/S.cp, a=4000-e, chip=part("chip","el",-60,-150,{icon:"bolt"}), out=part("hvac3Out","out",-60,0,{}), ind=part("hvac3In","ind",250,0,{});
         return {B:[chip,out,ind],L:[above(chip,`전기 ${f0(e)} W`,{tone:"sun"}),above(out,"실외기"),above(ind,"방에 4,000 W",{tone:"bad"}),{id:"air",x:-300,y:0,z:30,dy:-30,text:`바깥 공기에서 ${f0(a)} W`,tone:"mute"}],W:[{p:[[-60,-118,2],[-60,-44,2]],tone:"sun",flow:go2(1.4,"sun",Math.max(1,Math.round(e/700)))},...(a>0?[{p:[[-300,0,30],[-125,0,30]],tone:"acc",flow:go2(1.4,"acc",Math.max(1,Math.round(a/700)))}]:[]),{p:[[-5,0,30],[170,0,30]],tone:"bad",flow:go2(1.2,"bad",6)}],V:[[-300,0,60]]}; }},
      {n:"COP 변화",k:"직접 해보기",h:"추울수록 성능이 내려가요",legend:"응축 40℃, 증발은 바깥보다 8℃ 낮고 효율은 이론 한계의 45%로 보았어요.",
       b:`<p>바깥이 추우면 냉매는 더 차가워져야 열을 받아요. 열을 퍼 올리는 높이가 커져서 <b>COP</b>가 내려가요.</p>`,
       c:S=>{ const car=313.15/(48-S.ot); return ctl(pickN("바깥 온도","ot",OT,S.ot,"℃"))+`<p>증발 ${S.ot-8}℃, 응축 40℃. 이론 한계 ${f1(car)} × 0.45 = COP <b>${f2(cop(S.ot))}</b>. 난방 4 kW에 전기가 ${f0(4000/cop(S.ot))} W 들어요.</p>`; },
       r:`0.45는 어림이에요. 실제 기기의 값은 제품과 운전 상태마다 달라요.`,
       scene:S=>{ const B=chart(OT.map(cop),{sp:64,w:48,d:56,unit:40,id:"cp",lag:30,tone:i=>OT[i]===S.ot?"sun":"acc"}), i=OT.indexOf(S.ot);
         return {B,L:[above(B[i],`${S.ot}℃ COP ${f2(cop(S.ot))}`,{tone:"sun"}),under(B[0],"추움",{tone:"mute"}),under(B[7],"포근",{tone:"mute"})]}; }},
      {n:"서리",k:"직접 해보기",h:"습한 영상 날씨에 서리가 껴요",legend:"서리 속도와 열 받는 힘은 어림한 예시예요.",
       b:`<p>실외기 관은 0℃ 아래가 되기도 해요. 공기 속 수증기가 얼어붙어 <b>서리</b>가 껴요.</p>`,
       c:S=>{ const w=W3[S.wx], t=thick(w,S.mn); return ctl(picks("날씨","wx",W3.map(x=>`${x[0]}`),S.wx)+GAP+range("지난 시간","mn",S.mn,0,120,10,S.mn+"분","처음","2시간"))+`<p>${w[0]}(${w[1]}℃, ${w[2]}%): ${diff(w)===0?"공기가 너무 말라서 서리가 거의 안 껴요.":`서리가 <b>${f1(t)} mm</b> 쌓였고 열 받는 힘이 ${f0(100*flowOf(t))}%로 줄었어요.`}</p>`; },
       r:`서리는 0℃ 안팎의 습한 날에 가장 잘 껴요. 아주 추우면 공기에 물이 적어서 오히려 덜 껴요.`,
       scene:S=>{ const w=W3[S.wx], t=thick(w,S.mn), u=part("hvac3Out","out",-60,0,{w:140,d:90,h:116,frost:Math.min(1,t/4)}), b=part("bar","cap",190,0,{w:60,d:60,h:flowOf(t)*120,m:t>2?"bad":"acc",grow:1});
         return {B:[u,b],L:[above(u,`서리 ${f1(t)} mm`,{tone:t>2?"bad":"mute"}),under(u,"실외기"),under(b,`열 받는 힘 ${f0(100*flowOf(t))}%`)],V:[[-60,0,150]]}; }},
      {n:"서리 녹이기",k:"직접 해보기",h:"잠깐 거꾸로 돌려 녹여요",legend:"3 mm에서 녹이기 시작해 6분 걸린다고 가정한 예시예요.",
       b:`<p>서리가 쌓이면 사방 밸브로 냉방처럼 돌려 뜨거운 냉매를 실외기에 보내요. 서리가 녹는 몇 분 동안 난방은 쉬어요.</p>`,
       c:S=>{ const a=sim(S.dw+1)[S.tm]; return ctl(picks("날씨","dw",[W3[1][0],W3[2][0]],S.dw)+GAP+range("지난 시간","tm",S.tm,0,179,1,S.tm+"분","처음","3시간"))+`<p>${S.tm}분: <b>${a.df?"서리를 녹이는 중":"난방 중"}</b>이에요. 서리 ${f1(a.th)} mm, 지금까지 ${a.n}번 녹였어요.</p>`; },
       r:`녹는 동안 실내기 팬은 멈춰서 찬바람이 안 나와요. 간격과 시간은 제품마다 달라요.`,
       scene:S=>{ const s=sim(S.dw+1), a=s[S.tm], v=seq(12,i=>{ const z=s.slice(i*15,i*15+15), f=z.filter(q=>q.df).length/15; return 4*(1-f); }), sel=Math.floor(S.tm/15), u=part("hvac3Out","out",-250,0,{frost:Math.min(1,a.th/3),st:a.df?"busy":"ok"}), B=chart(v,{x:-60,sp:34,w:26,d:50,unit:30,id:"hp",lag:15,tone:i=>i===sel?"sun":v[i]<4?"bad":"acc"});
         return {B:[u,...B],L:[above(u,a.df?"서리 녹이는 중":"난방 중",{tone:a.df?"bad":"ok"}),under(u,"실외기"),above(B[sel],a.df?"난방 멈춤":"난방 4 kW",{tone:a.df?"bad":"sun"})],V:[[-250,0,140],[330,0,0]]}; }},
      {n:"너무 추우면",k:"직접 해보기",h:"추울수록 모자라요",legend:"집의 열 손실과 기기 능력은 어림한 예시예요.",
       b:`<p>바깥이 추울수록 집은 열이 더 필요한데, 히트펌프가 내는 열은 오히려 줄어요. 둘이 만나는 온도 아래에서는 모자라요.</p>`,
       c:S=>{ const l=load(S.ct), a=std(S.ct), c=cold(S.ct); return ctl(range("바깥 온도","ct",S.ct,-25,10,1,S.ct+"℃","혹한","포근"))+`<p>필요한 열 ${f1(l)} kW. 보통형 ${f1(a)} kW, 한랭지용 ${f1(c)} kW예요. ${a>=l?"둘 다 충분해요.":c>=l?"<b>보통형만</b> 모자라요.":"<b>둘 다</b> 모자라요."}</p>`; },
       r:`모자라는 열은 다음 단계의 보조 가열이 채워요. 둘이 만나는 온도는 집의 단열에 따라 달라져요.`,
       scene:S=>{ const k=26, b1=part("bar","ld",-170,0,{w:64,d:64,h:Math.max(3,load(S.ct)*k),m:"sun",grow:1}), b2=part("bar","sd",0,0,{w:64,d:64,h:Math.max(3,std(S.ct)*k),m:"acc",grow:1}), b3=part("bar","cd",170,0,{w:64,d:64,h:Math.max(3,cold(S.ct)*k),m:"green",grow:1});
         return {B:[b1,b2,b3],L:[above(b1,`필요 ${f1(load(S.ct))} kW`,{tone:"sun"}),above(b2,`${f1(std(S.ct))} kW`,{tone:std(S.ct)<load(S.ct)?"bad":"ok"}),above(b3,`${f1(cold(S.ct))} kW`,{tone:cold(S.ct)<load(S.ct)?"bad":"ok"}),under(b1,"집이 필요한 열"),under(b2,"보통형"),under(b3,"한랭지용")]}; }},
      {n:"보조 가열",k:"직접 해보기",h:"모자라면 전기 히터가 도와요",legend:"집 열 손실 0.16 kW/℃, 보통형 기준 예시예요.",
       b:`<p>능력이 모자랄 때를 위해 전기 보조 히터를 달기도 해요. 히터는 전기 1로 열 1만 주기 때문에 COP가 1이에요.</p>`,
       c:S=>{ const sh=Math.max(0,load(S.bt)-std(S.bt)), hp=std(S.bt)/cop(S.bt); return ctl(range("바깥 온도","bt",S.bt,-20,5,1,S.bt+"℃","혹한","쌀쌀")+GAP+picks("보조 히터","bk",["없음","있음"],S.bk))+`<p>${S.bk?`집은 18℃를 지켜요. 전기 <b>${f1(hp+sh)} kW</b> 중 히터가 ${f1(sh)} kW예요.`:`히터가 없으면 집은 <b>${f0(tin(S.bt))}℃</b>까지만 따뜻해져요.`}</p>`; },
       r:`전기 설비는 직접 만지지 않고 전문가가 설치하고 점검해요. 차단기가 자주 내려가면 알려요.`,
       scene:S=>{ const sh=Math.max(0,load(S.bt)-std(S.bt)), hp=std(S.bt)/cop(S.bt), T=S.bk?18:tin(S.bt), g=bx("tg",-205,-32,0,64,64,168,"ghost"), t=bx("tt",-205,-32,0,64,64,Math.max(3,(T+10)*6),T<12?"bad":"sun",{grow:1}), e1=bx("e1",110,-32,0,64,64,Math.max(3,hp*40),"acc",{grow:1}), e2=bx("e2",110,-32,hp*40,64,64,Math.max(1,S.bk?sh*40:1),"bad",{grow:1});
         return {B:[g,t,e1,e2],L:[above(g,`집 ${f0(T)}℃`,{tone:T<12?"bad":"ok"}),under(g,"집 온도"),above(e2,`전기 ${f1(hp+(S.bk?sh:0))} kW`,{tone:"sun"}),under(e1,"히트펌프 + 히터")],V:[[-190,0,190]]}; }},
      {n:"한랭지용",k:"직접 해보기",h:"추위를 이기는 세 가지",legend:"설명을 위해 단순하게 그린 그림이에요.",
       b:`<p>추운 지방에서는 추위에 맞춘 히트펌프를 써요. 보통형과 무엇이 다른지 눌러서 봐요.</p>`,
       c:S=>ctl(picks("비결","cf",FEAT.map(f=>f[0]),S.cf))+`<p>${FEAT[S.cf][1]}</p>`,
       r:`아주 낮은 온도까지 난방한다고 알리는 제품도 있어요. 설명서의 쓸 수 있는 온도 한계를 확인해요.`,
       scene:S=>{ const a=part("hvac3Out","a",-150,0,{}), c=part("hvac3Out","c",150,0,{w:140,d:84,h:106}), hl=[bx("hl",c.x+c.w/2-10,c.y+8,c.z+c.h,20,20,34,"sun",CYL),bx("hl",c.x+c.w-2,c.y+10,10,8,c.d-20,c.h-26,"sun"),bx("hl",c.x-8,c.y-8,0,c.w+16,c.d+16,4,"sun")][S.cf];
         return {B:[a,c,hl],L:[under(a,"보통형"),under(c,"한랭지용"),above(hl,FEAT[S.cf][0],{tone:"sun"})],V:[[0,0,170]]}; }}
    ]};
})();

/* ───── VARSPEED: 켰다 껐다 말고 천천히 ───── */
const VARSPEED=(()=>{
  const bx=(id,x,y,z,w,d,h,tone="",o={})=>({id,x,y,z,w,d,h,tone,...o});
  const C=600000, UA=80, GAIN=400, QMAX=2600, QMIN=650, f1=v=>v.toFixed(1), f2=v=>v.toFixed(2), f0=v=>String(Math.round(v));
  // 압축기 전기(W): 냉매 온도 차가 작을수록(출력이 작을수록) 효율이 좋아요. 팬과 회로는 60 W.
  const pw=(q,tout)=>{ if(q<=0) return 0; const f=q/QMAX, tc=tout+15*f, te=26-15*f; return q/(.45*(te+273.15)/(tc-te))+60; };
  // mode 0 정속형, 1 인버터. day=0이면 120분(바깥 32℃), day=1이면 하루
  const run=memo((mode,tg,day,hot)=>{ const mins=day?1440:120; let T=day?tg:27, on=0, prev=0, starts=0, wh=0; const Ts=[], Qs=[], St=[];
    for(let m=0;m<mins;m++){ const h=m/60, tout=day?28+5*Math.sin(2*Math.PI*(h-9)/24)+hot:32, load=UA*(tout-T)+GAIN; let q;
      if(mode===0){ if(T>=tg+.5) on=1; else if(T<=tg-.5) on=0; q=on?QMAX:0; }
      else { const need=load+1500*(T-tg); if(need>=QMIN){ q=Math.min(QMAX,need); on=1; } else { if(T>=tg+.5) on=1; else if(T<=tg-.5) on=0; q=on?QMIN:0; } }
      const st=q>0&&!prev; if(st){ starts++; wh+=20; } prev=q>0?1:0; wh+=pw(q,tout)/60; Ts.push(T); Qs.push(q); St.push(st?1:0); T+=(load-q)*60/C; }
    return {Ts,Qs,St,starts,kwh:wh/1000}; });
  const TY=["정속형","인버터"], HOT=["보통 여름날","무더운 날"];
  const FAULT=[["찬바람이 약해요","필터나 실외기 앞이 막혔을 수 있어요. 필터를 닦고 실외기 주변을 치워요. 그래도 약하면 점검을 받아요.","in"],["실외기에서 큰 소리","팬에 이물질이 닿았거나 설치가 흔들릴 수 있어요. 전원을 끄고 점검을 요청해요.","out"],["켜졌다 꺼졌다 반복","필터가 막혔거나 방에 비해 용량이 작을 수 있어요. 필터부터 보고, 계속되면 점검을 받아요.","both"],["실내기에서 물이 떨어져요","배수 호스나 필터가 막혀 물이 넘칠 수 있어요. 끄고 점검을 요청해요.","in"],["차단기가 자꾸 내려가요","전기 문제일 수 있어요. 다시 올리지 말고 사용을 멈춘 뒤 전문가를 불러요.","both"]];
  return {id:"varspeed",title:"켰다 껐다 말고 천천히",sub:"인버터는 압축기 속도를 바꿔 필요한 만큼만 식혀요.",legend:"방의 열 용량 600 kJ/℃, 열 손실 80 W/℃를 가정한 모의실험이에요.",key:"인버터 정속형 시동 전류 부분 부하 압축기 고장 신호",
    init:()=>({step:0,tg:25,ty:0,hz:60,tg5:25,ht:0,pf:60,sy:0}), enter:S=>{},
    goals:[["켜고 끄는 정속형",0],["켤 때 몰리는 전기",1],["속도로 맞추는 출력",2],["온도가 덜 흔들리는 까닭",3],["하루 전기 비교",4],["부분 부하의 효율",5],["고장 신호 알아보기",6]],
    hud:S=>{ const s=S.step; if(s===0){ const r=run(0,S.tg,0,0); return [["켜진 횟수",r.starts+"번",1],["켜진 시간",f0(100*r.Qs.filter(q=>q>0).length/120)+"%",0]]; }
      if(s===1){ const r=run(S.ty,25,0,0); return [["켜진 횟수",r.starts+"번",0],["가장 큰 전류",S.ty?"정상 이하":"정상의 약 5배",1]]; }
      if(s===2){ const q=QMAX*S.hz/90; return [["출력",f0(q)+" W",1],["필요한 열","960 W",0]]; }
      if(s===3){ const r=run(S.ty,25,0,0), z=r.Ts.slice(60); return [["흔들림",f1(Math.max(...z)-Math.min(...z))+"℃",1]]; }
      if(s===4){ const a=run(0,S.tg5,1,S.ht*4), b=run(1,S.tg5,1,S.ht*4); return [["정속형",f1(a.kwh)+" kWh",0],["인버터",f1(b.kwh)+" kWh",1]]; }
      if(s===5){ const q=QMAX*S.pf/100, P=pw(q,32); return [["전기",f0(P)+" W",0],["COP",f1(q/P),1]]; }
      return [["증상",FAULT[S.sy][0],1]]; },
    steps:[
      {n:"정속형",k:"직접 해보기",h:"켜고 끄기를 되풀이해요",
       b:`<p>예전 에어컨(<b>정속형</b>)은 압축기가 늘 같은 힘으로만 돌아요. 더우면 켜고 시원해지면 꺼서 온도를 맞춰요.</p>`,
       c:S=>{ const r=run(0,S.tg,0,0); return ctl(range("희망 온도","tg",S.tg,24,27,1,S.tg+"℃","24℃","27℃"))+`<p>${S.tg}℃ ±0.5℃로 맞추면 2시간 동안 <b>${r.starts}번</b> 켜져요. 막대가 파란 때는 켜진 때예요.</p>`; },
       r:`켜질 때마다 압축기가 힘들어하고 소리도 나요. 이 되풀이를 줄이는 게 다음 단계예요.`,
       scene:S=>{ const r=run(0,S.tg,0,0), v=seq(30,i=>r.Ts[i*4]), u=40, B=chart(v,{sp:19,w:15,d:50,unit:u,id:"t",lag:10,tone:i=>r.Qs[i*4]>0?"acc":"sun"}).map(b=>({...b,h:Math.max(4,(v[+b.id.slice(1)]-22)*u)})), ac=part("hvac3In","ac",0,-150,{flap:r.Qs[0]>0?1:0}), g=bx("bd",B[0].x-8,-30,(S.tg-.5-22)*u,B[29].x-B[0].x+B[0].w+16,60,u,"ghost");
         return {B:[ac,...B,g],L:[above(ac,"정속형 에어컨"),under(B[0],"처음",{tone:"mute"}),under(B[29],"2시간",{tone:"mute"}),{id:"tg",x:g.x+g.w+30,y:0,z:(S.tg-22)*u,dy:0,text:`희망 ${S.tg}℃`,tone:"sun"}],V:[[0,0,230]]}; }},
      {n:"시작 전류",k:"직접 해보기",h:"켤 때 전기가 몰려요",legend:"시작 전류 5배는 설명용 예시 값이에요.",
       b:`<p>멈춰 있던 모터는 켜는 순간 정상 운전 때보다 훨씬 큰 전류를 먹어요. 정속형은 켜질 때마다 이 순간이 와요.</p>`,
       c:S=>{ const r=run(S.ty,25,0,0); return ctl(picks("방식","ty",TY,S.ty))+`<p>${S.ty?"처음 한 번만 켜고 그 뒤로는 속도를 천천히 바꿔요. 큰 전류가 몰리지 않아요.":`2시간 동안 ${r.starts}번 켜져서, 그때마다 <b>정상의 약 5배</b> 전류가 순간 흘러요.`}</p>`; },
       r:`시작 전류의 배수는 모터마다 달라요. 시동을 부드럽게 거는 장치도 있어요.`,
       scene:S=>{ const r=run(S.ty,25,0,0), v=seq(30,i=>{ let m=0; for(let k=i*4;k<i*4+4;k++){ const a=S.ty?r.Qs[k]/QMAX:r.St[k]?5:r.Qs[k]>0?1:0; m=Math.max(m,a); } return m; }), B=chart(v,{sp:19,w:15,d:50,unit:30,id:"cu",lag:10,tone:i=>v[i]>=5?"bad":"acc",min:2});
         return {B,L:[above(B[v.indexOf(Math.max(...v))],v.indexOf(Math.max(...v))>=0&&Math.max(...v)>=5?"켤 때 5배":"부드러워요",{tone:S.ty?"ok":"bad"}),under(B[0],"처음",{tone:"mute"}),under(B[29],"2시간",{tone:"mute"})]}; }},
      {n:"인버터",k:"직접 해보기",h:"속도를 바꿔 출력을 맞춰요",legend:"최대 속도 90 Hz에서 2,600 W를 낸다고 가정했어요.",
       b:`<p><b>인버터</b>는 전기의 주파수(Hz)를 바꿔 압축기 속도를 바꿔요. 속도에 거의 비례해서 냉방 출력이 달라져요.</p>`,
       c:S=>{ const q=QMAX*S.hz/90; return ctl(range("압축기 속도","hz",S.hz,20,90,5,S.hz+" Hz","느리게","빠르게"))+`<p>출력 = 2,600 W × ${S.hz} ÷ 90 = <b>${f0(q)} W</b>. 방이 필요한 열은 960 W예요. ${Math.abs(q-960)<150?"거의 딱 맞아요.":q>960?"남아서 방이 더 식어요. 곧 속도를 낮춰요.":"모자라서 방이 더워져요."}</p>`; },
       r:`그래서 방이 식으면 속도를 낮춰 필요한 만큼만 빼요. 이 방은 약 33 Hz면 딱 맞아요.`,
       scene:S=>{ const q=QMAX*S.hz/90, cm=bx("cm",-250,-35,0,70,70,90,"dark",CYL), b1=part("bar","out",-40,0,{w:64,d:64,h:Math.max(3,q/12),m:"acc",grow:1}), b2=part("bar","need",150,0,{w:64,d:64,h:960/12,m:"sun",grow:1});
         return {B:[cm,b1,b2],L:[above(cm,`압축기 ${S.hz} Hz`),under(cm,"압축기"),above(b1,`출력 ${f0(q)} W`,{tone:Math.abs(q-960)<150?"ok":"mute"}),above(b2,"필요 960 W",{tone:"sun"})],W:[{p:[[-205,0,30],[-80,0,30]],tone:"acc",flow:go2(2.4-S.hz/45,"acc",2)}],V:[[-40,0,160]]}; }},
      {n:"덜 흔들려요",k:"직접 해보기",h:"온도가 한 줄에 가까워져요",
       b:`<p>켜고 끄면 온도가 희망 온도 위아래로 흔들려요. 인버터는 들어오는 열만큼만 빼서 온도가 거의 그대로예요.</p>`,
       c:S=>{ const r=run(S.ty,25,0,0), z=r.Ts.slice(60), sw=Math.max(...z)-Math.min(...z); return ctl(picks("방식","ty",TY,S.ty))+`<p>마지막 1시간 동안 ${f1(Math.min(...z))}~${f1(Math.max(...z))}℃, 흔들림은 <b>${f1(sw)}℃</b>예요.</p>`; },
       r:`온도가 덜 흔들리면 덜 춥고 덜 더워요. 센서가 놓인 곳에 따라 느낌은 달라요.`,
       scene:S=>{ const r=run(S.ty,25,0,0), v=seq(30,i=>r.Ts[60+i*2]), u=50, B=chart(v,{sp:19,w:15,d:50,unit:u,id:"sw",lag:10,tone:i=>S.ty?"green":r.Qs[60+i*2]>0?"acc":"sun"}).map((b,i)=>({...b,h:Math.max(4,(v[i]-23)*u)})), g=bx("bd",B[0].x-8,-30,1.5*u,B[29].x-B[0].x+B[0].w+16,60,u,"ghost");
         return {B:[...B,g],L:[{id:"tg",x:g.x+g.w+30,y:0,z:2*u,dy:0,text:"희망 25℃ ±0.5",tone:"sun"},under(B[0],"1시간 뒤부터",{tone:"mute"}),under(B[29],"2시간",{tone:"mute"})]}; }},
      {n:"하루 전기",k:"직접 해보기",h:"하루를 견줘 봐요",legend:"열 손실, 효율, 켤 때 손실 20 Wh는 예시 값이에요.",
       b:`<p>같은 방, 같은 하루예요. 낮에는 덥고 밤에는 선선해서 필요한 열이 달라요. 두 방식이 쓴 전기를 견줘 봐요.</p>`,
       c:S=>{ const a=run(0,S.tg5,1,S.ht*4), b=run(1,S.tg5,1,S.ht*4); return ctl(range("희망 온도","tg5",S.tg5,24,27,1,S.tg5+"℃","24℃","27℃")+GAP+picks("날씨","ht",HOT,S.ht))+`<p>정속형 <b>${f1(a.kwh)} kWh</b>(${a.starts}번 켬), 인버터 <b>${f1(b.kwh)} kWh</b>(${b.starts}번 켬). ${f0(100*(1-b.kwh/a.kwh))}% 줄어요.</p>`; },
       r:`절약량은 집, 기기, 습관에 따라 달라요. 희망 온도를 1℃ 높이면 둘 다 전기가 줄어요.`,
       scene:S=>{ const a=run(0,S.tg5,1,S.ht*4), b=run(1,S.tg5,1,S.ht*4), u=25, o1=part("hvac3Out","o1",-150,-110,{w:90,d:60,h:76}), o2=part("hvac3Out","o2",150,-110,{w:90,d:60,h:76}), b1=part("bar","k1",-150,60,{w:70,d:70,h:Math.max(4,a.kwh*u),m:"bad",grow:1}), b2=part("bar","k2",150,60,{w:70,d:70,h:Math.max(4,b.kwh*u),m:"green",grow:1});
         return {B:[o1,o2,b1,b2],L:[above(o1,"정속형"),above(o2,"인버터"),above(b1,f1(a.kwh)+" kWh",{tone:"bad"}),above(b2,f1(b.kwh)+" kWh",{tone:"ok"})],V:[[0,60,200]]}; }},
      {n:"부분 부하",k:"직접 해보기",h:"살살 돌 때 더 효율적이에요",legend:"냉매 온도 차 모형으로 계산한 값이에요. 바깥은 32℃예요.",
       b:`<p>출력이 작을 때는 열교환기가 상대적으로 커서 냉매 온도 차가 작아도 돼요. 그러면 같은 열을 더 적은 전기로 옮겨요.</p>`,
       c:S=>{ const q=QMAX*S.pf/100, P=pw(q,32); return ctl(range("출력","pf",S.pf,25,100,5,S.pf+"%","살살","최대"))+`<p>출력 ${f0(q)} W에 전기 ${f0(P)} W가 들어요. COP는 <b>${f1(q/P)}</b>예요.</p>`; },
       r:`최대 출력에서 COP가 가장 낮아요. 그래서 방에 알맞은 용량이 중요해요. 너무 작으면 늘 최대로 돌아요.`,
       scene:S=>{ const PF=seq(16,i=>25+i*5), v=PF.map(p=>{ const q=QMAX*p/100; return q/pw(q,32); }), B=chart(v,{sp:34,w:26,d:50,unit:30,id:"cp",lag:15,tone:i=>PF[i]===S.pf?"sun":"acc"}), i=PF.indexOf(S.pf);
         return {B,L:[above(B[i],`${S.pf}% COP ${f1(v[i])}`,{tone:"sun"}),under(B[0],"살살",{tone:"mute"}),under(B[15],"최대",{tone:"mute"})]}; }},
      {n:"고장 신호",k:"직접 해보기",h:"이상한 낌새를 알아봐요",legend:"일반적인 점검 순서예요. 제품 설명서가 먼저예요.",
       b:`<p>에어컨은 고장 나기 전에 신호를 보내요. 증상을 눌러 내가 할 일과 맡길 일을 나눠 봐요.</p>`,
       c:S=>ctl(picks("증상","sy",FAULT.map(f=>f[0]),S.sy))+`<p>${FAULT[S.sy][1]}</p>`,
       r:`냉매와 전기 부품은 직접 건드리지 않아요. 전원을 끄고 서비스를 불러요.`,
       scene:S=>{ const t=FAULT[S.sy][2], ind=part("hvac3In","ind",-170,0,{st:t!=="out"?"bad":"ok",drip:S.sy===3?3:0,flap:S.sy===0?0:1}), out=part("hvac3Out","out",150,0,{st:t!=="in"?"bad":"ok"});
         return {B:[ind,out],L:[above(ind,t!=="out"?"여기를 살펴요":"실내기",{tone:t!=="out"?"bad":"mute"}),above(out,t!=="in"?"여기를 살펴요":"실외기",{tone:t!=="in"?"bad":"mute"}),{id:"sy",x:-10,y:0,z:0,dy:70,text:FAULT[S.sy][0],tone:"sun"}],W:[{p:[[-90,0,6],[90,0,6]],tone:"mute"}],V:[[-10,0,100]]}; }}
    ]};
})();

/* ───── VENTILATE: 환기와 공기 거르기 ───── */
const VENTILATE=(()=>{
  const bx=(id,x,y,z,w,d,h,tone="",o={})=>({id,x,y,z,w,d,h,tone,...o});
  const f1=v=>v.toFixed(1), f2=v=>v.toFixed(2), f0=v=>String(Math.round(v)), K="ko-KR", P=v=>Math.round(v).toLocaleString(K);
  const V0=40, OUT=420, co2=(n,h)=>OUT+450*n*h, steady=(n,Q)=>OUT+n*.018/Q*1e6, RV=[25,40,60];
  const FL=[["보통 필터",.6],["고성능 필터",.9],["HEPA 필터",.9997]], remain=(fw,e,t)=>Math.exp(-fw*e*t/60/V0), t90=(fw,e)=>Math.log(10)/(fw*e/V0)*60;
  const afl=wk=>Math.max(40,100-4.5*wk), cook=(hd,wd)=>{ const Q=hd*(wd?1:.3)+20; return OUT+.17/Q*1e6*(1-Math.exp(-Q*.5/V0)); };
  const lossW=(Q,ot)=>.34*Q*(22-ot);
  return {id:"ventilate",title:"환기와 공기 거르기",sub:"숨 쉬는 공기를 갈아 주되, 열은 덜 잃는 길을 찾아요.",legend:SIM,key:"환기 이산화탄소 열회수 환기장치 필터 미세먼지 후드 가스 안전",
    init:()=>({step:0,np:2,hr:2,ach:1,rv:40,q3:60,ot3:0,hv:0,ef:75,fl:1,fw:250,wk:4,hd:200,wd:0}),
    acts:{clean:S=>{ S.wk=0; }}, enter:S=>{},
    goals:[["사람이 내쉬는 이산화탄소",0],["환기량 정하기",1],["환기로 잃는 열",2],["열을 되돌려 받는 장치",3],["필터가 먼지를 거르는 비율",4],["필터 청소 시기",5],["주방 후드와 가스 안전",6]],
    hud:S=>{ const s=S.step; if(s===0){ const p=co2(S.np,S.hr); return [["이산화탄소",P(p)+" ppm",1],["1,000 ppm까지",p>=1000&&S.hr>0?"넘었어요":f0(580/(450*S.np)*60)+"분",0]]; }
      if(s===1){ const Q=S.rv*S.ach; return [["환기량",f0(Q)+" m³/h",0],["이산화탄소",P(steady(2,Q))+" ppm",1]]; }
      if(s===2){ const W=lossW(S.q3,S.ot3); return [["잃는 열",P(W)+" W",1],["한 시간",f2(W/1000)+" kWh",0]]; }
      if(s===3){ const W=lossW(60,0); return [["잃는 열",P(S.hv?W*(1-S.ef/100):W)+" W",1],["들어오는 공기",S.hv?f1(S.ef*.22)+"℃":"0℃",0]]; }
      if(s===4){ const e=FL[S.fl][1]; return [["90% 걸러내기",f0(t90(S.fw,e))+"분",1],["30분 뒤 남은 먼지",f0(100*remain(S.fw,e,30))+"%",0]]; }
      if(s===5) return [["안 닦은 기간",S.wk+"주",0],["바람 세기",f0(afl(S.wk))+"%",1]];
      return [["30분 요리 뒤",P(cook(S.hd,S.wd))+" ppm",1],["후드",S.hd?S.hd+" m³/h":"없음",0]]; },
    steps:[
      {n:"내쉬는 숨",k:"직접 해보기",h:"닫힌 방에서 점점 늘어요",legend:"한 사람이 시간당 18 L를 내쉰다고 보고, 40 m³ 방으로 계산했어요.",
       b:`<p>사람은 숨을 쉴 때마다 <b>이산화탄소</b>를 내쉬어요. 한 명이 한 시간에 약 18 L쯤이에요.</p><p>창을 닫은 40 m³ 방에서 얼마나 늘까요?</p>`,
       c:S=>{ const p=co2(S.np,S.hr); return ctl(range("사람 수","np",S.np,1,6,1,S.np+"명","1명","6명")+range("지난 시간","hr",S.hr,0,4,.5,S.hr+"시간","처음","4시간"))+`<p>420 + 450 × ${S.np}명 × ${S.hr}시간 = <b>${P(p)} ppm</b>. ${p>=1000?"1,000 ppm을 넘었어요. 환기가 필요해요.":`아직은 괜찮아요. 1,000 ppm까지 약 ${f0(580/(450*S.np)*60)}분이에요.`}</p>`; },
       r:`많은 실내 공기 기준이 1,000 ppm 안팎을 환기 신호로 봐요. 바깥 공기는 약 420 ppm이에요.`,
       scene:S=>{ const p=co2(S.np,S.hr), d=seq(9,i=>Math.min(1,co2(S.np,S.hr*i/8)/4000)), pe=seq(S.np,i=>part("person","pe"+i,-190+(i%3)*66,-50+Math.floor(i/3)*100,{z:6,w:34,d:34,h:60,m:["acc","sun","violet"][i%3]})), mo=part("monitor","mo",170,0,{data:d,st:p>=2000?"bad":p>=1000?"busy":"ok",w:140,h:120});
         return {B:[bx("fl",-250,-100,0,230,200,6,""),...pe,mo],L:[above(mo,`${P(p)} ppm`,{tone:p>=1000?"bad":"ok"}),under(mo,"이산화탄소 측정기")],V:[[-250,-100,0],[250,100,120]]}; }},
      {n:"환기량",k:"직접 해보기",h:"한 시간에 몇 번 갈까요?",legend:"두 사람, 바깥 420 ppm으로 계산했어요.",
       b:`<p>한 시간에 방 공기를 몇 번 바꾸는지가 <b>환기 횟수</b>예요. 환기량은 방 부피 × 횟수예요.</p>`,
       c:S=>{ const Q=S.rv*S.ach, p=steady(2,Q), need=.036/580e-6; return ctl(range("환기 횟수","ach",S.ach,.2,3,.1,f1(S.ach)+"번/시간","거의 안 함","자주")+GAP+pickN("방 부피","rv",RV,S.rv," m³"))+`<p>${S.rv} × ${f1(S.ach)} = ${f0(Q)} m³/h → 두 사람이면 <b>${P(p)} ppm</b>에서 안정돼요. ${p<=1000?"1,000 ppm 이하예요.":`${f0(need)} m³/h는 돼야 해요.`}</p>`; },
       r:`한 명에 시간당 30 m³쯤이면 1,000 ppm 근처예요.`,
       scene:S=>{ const Q=S.rv*S.ach, p=steady(2,Q), s=Math.sqrt(S.rv/40), pe=seq(2,i=>part("person","pe"+i,-200+i*70,0,{z:6,w:34,d:34,h:60,m:i?"sun":"acc"})), b=part("bar","pp",190,0,{w:64,d:64,h:Math.min(250,Math.max(4,p/9)),m:p<=1000?"green":"bad",grow:1}), g=bx("lim",158,-32,0,64,64,1000/9,"ghost");
         return {B:[bx("fl",-260,-95*s,0,200*s+40,190*s,6,""),...pe,b,g],L:[above(b,`${P(p)} ppm`,{tone:p<=1000?"ok":"bad"}),under(b,"한도 1,000 ppm",{tone:"mute"})],W:[{p:[[-300,-120*s,60],[-100,-120*s,60]],tone:"acc",flow:go2(2.6/Math.max(.4,S.ach),"acc",Math.max(1,Math.round(S.ach)))}],V:[[-260,-100,0],[260,100,0]]}; }},
      {n:"열 손실",k:"직접 해보기",h:"창을 열면 열도 나가요",legend:"0.34는 공기의 열용량(Wh/m³·℃)이에요. 실내는 22℃예요.",
       b:`<p>창을 열면 신선한 공기가 들어오지만, 따뜻한 공기가 나가고 찬 공기가 들어와요. 잃는 열은 <b>0.34 × 환기량 × 온도 차</b>(W)예요.</p>`,
       c:S=>{ const W=lossW(S.q3,S.ot3); return ctl(range("환기량","q3",S.q3,10,200,10,S.q3+" m³/h","조금","많이")+range("바깥 온도","ot3",S.ot3,-10,15,1,S.ot3+"℃","추움","포근"))+`<p>0.34 × ${S.q3} × ${22-S.ot3} = <b>${P(W)} W</b>. 한 시간이면 ${f2(W/1000)} kWh, 난방 COP 3으로 채우면 전기 ${f2(W/3000)} kWh예요.</p>`; },
       r:`벽과 가구에 열이 남도록, 짧게 활짝 여는 환기를 권하기도 해요. 환기 중에는 난방을 잠깐 줄여요.`,
       scene:S=>{ const W=lossW(S.q3,S.ot3), n=Math.max(1,Math.round(S.q3/50)), B=[bx("wa",-8,-150,0,16,110,100,""),bx("wb",-8,40,0,16,110,100,""),bx("lt",-8,-40,100,16,80,8,"dark"),bx("sl",-8,-40,0,16,80,28,""),bx("fl",-260,-150,0,252,300,4,""),part("person","pe",-150,0,{z:4,w:36,d:36,h:64}),part("bar","wl",290,0,{w:60,d:60,h:Math.min(260,Math.max(4,W/7)),m:"bad",grow:1})];
         return {B,L:[{id:"win",x:0,y:0,z:112,dy:-22,text:"열린 창",tone:"sun"},{id:"in",x:-150,y:120,z:0,dy:20,text:"실내 22℃",tone:"mute"},{id:"ou",x:150,y:120,z:0,dy:20,text:`바깥 ${S.ot3}℃`,tone:"mute"},above(B[6],`${P(W)} W`,{tone:"bad"})],W:[{p:[[220,-20,60],[-120,-20,60]],tone:"acc",flow:go2(1.6,"acc",n)},{p:[[-120,22,60],[220,22,60]],tone:"bad",flow:go2(1.6,"bad",n)}],V:[[-260,-150,0],[320,150,0]]}; }},
      {n:"열회수",k:"직접 해보기",h:"나가는 열을 되돌려 받아요",legend:"환기량 60 m³/h, 바깥 0℃, 실내 22℃로 계산했어요.",
       b:`<p><b>열회수 환기장치</b>는 나가는 공기와 들어오는 공기가 열만 주고받게 해요. 공기는 섞이지 않아요.</p>`,
       c:S=>{ const W=lossW(60,0), W2=W*(1-S.ef/100); return ctl(picks("환기 방법","hv",["창 열기","열회수 환기장치"],S.hv)+(S.hv?range("열 회수율","ef",S.ef,50,90,5,S.ef+"%","50%","90%"):""))+`<p>${S.hv?`열을 ${S.ef}% 되돌려 받아요. 들어오는 공기는 <b>${f1(S.ef*.22)}℃</b>, 잃는 열은 ${P(W2)} W예요.`:`0℃ 공기가 그대로 들어와 <b>${P(W)} W</b>를 잃어요.`}</p>`; },
       r:`필터와 열교환기를 때맞춰 청소해야 효율이 유지돼요. 제품에 따라 습기도 함께 주고받아요.`,
       scene:S=>{ const t=S.ef*.22, e=22-t;
         if(!S.hv) return {B:[],L:[{id:"lo",x:-300,y:-30,z:26,dy:-26,text:"바깥 0℃",tone:"mute"},{id:"ri",x:300,y:-30,z:26,dy:-26,text:"들어오는 공기 0℃",tone:""},{id:"ro",x:300,y:30,z:26,dy:26,text:"나가는 공기 22℃",tone:"sun"}],W:[{p:[[-300,-30,26],[300,-30,26]],tone:"acc",flow:go2(1.8,"acc",3)},{p:[[300,30,26],[-300,30,26]],tone:"bad",flow:go2(1.8,"bad",3)}],V:[[-320,0,60],[320,0,0]]};
         const u=part("hub","hr",0,0,{icon:"loop",w:110,d:100,h:56,m:"green"});
         return {B:[u],L:[{id:"lo",x:-300,y:-30,z:26,dy:-26,text:"바깥 0℃",tone:"mute"},{id:"ri",x:300,y:-30,z:26,dy:-26,text:`들어오는 공기 ${f1(t)}℃`,tone:"ok"},{id:"ro",x:300,y:30,z:26,dy:26,text:"나가는 공기 22℃",tone:"sun"},{id:"lx",x:-300,y:30,z:26,dy:26,text:`내보내는 공기 ${f1(e)}℃`,tone:"mute"},under(u,"열회수 환기장치")],W:[{p:[[-300,-30,26],[-60,-30,26]],tone:"acc",flow:go2(1.8,"acc",2)},{p:[[60,-30,26],[300,-30,26]],tone:"sun",flow:go2(1.8,"sun",2)},{p:[[300,30,26],[60,30,26]],tone:"bad",flow:go2(1.8,"bad",2)},{p:[[-60,30,26],[-300,30,26]],tone:"mute",flow:go2(1.8,"acc",2)}],V:[[-320,0,60],[320,0,0]]}; }},
      {n:"미세먼지 필터",k:"직접 해보기",h:"한 번 지날 때 걸러내는 비율",legend:"방 공기가 고루 섞이고 새 먼지는 없다고 보았어요. 효율은 예시예요.",
       b:`<p>공기청정기는 공기를 필터에 지나게 해 먼지를 걸러요. 한 번에 걸러내는 비율이 <b>효율</b>이에요.</p>`,
       c:S=>{ const e=FL[S.fl][1]; return ctl(picks("필터","fl",FL.map(f=>f[0]),S.fl)+GAP+range("바람 양","fw",S.fw,100,400,50,S.fw+" m³/h","약","강"))+`<p>${FL[S.fl][0]}(${e>.999?"99.97":f0(e*100)}%)는 약 <b>${f0(t90(S.fw,e))}분</b>이면 먼지의 90%를 없애요. 30분 뒤에는 ${f0(100*remain(S.fw,e,30))}%가 남아요.</p>`; },
       r:`효율이 높아도 바람이 약하면 오래 걸려요. 큰 방에는 바람 양이 큰 제품이 어울려요.`,
       scene:S=>{ const e=FL[S.fl][1], v=seq(7,i=>100*remain(S.fw,e,i*5)), pf=part("hub","pf",-250,0,{icon:"shield",w:90,d:80,h:70,m:"green"}), B=chart(v,{x:-50,sp:62,w:46,d:56,unit:1.8,id:"dp",lag:30,tone:i=>i===6?"sun":"acc"});
         return {B:[pf,...B],L:[above(pf,"공기청정기"),above(B[0],"100%",{tone:"mute"}),above(B[6],`30분 뒤 ${f0(v[6])}%`,{tone:"sun"}),under(B[0],"처음",{tone:"mute"}),under(B[6],"30분",{tone:"mute"})],W:[{p:[[-190,0,30],[-110,0,30]],tone:"acc",flow:go2(2.4-S.fw/200,"acc",2)}],V:[[-260,0,100],[300,0,0]]}; }},
      {n:"청소 시기",k:"직접 해보기",h:"막히면 바람이 줄어요",legend:"먼지가 쌓이는 속도는 집마다 달라요. 줄어드는 비율은 예시예요.",
       b:`<p>필터에 먼지가 쌓이면 공기가 지나가기 어려워요. 바람이 약해지면 시원함도 줄고 기계가 더 애써요.</p>`,
       c:S=>ctl(range("안 닦은 기간","wk",S.wk,0,12,1,S.wk+"주","방금 닦음","3개월")+act("clean","필터 닦기",1))+`<p>${S.wk}주 동안 안 닦으면 바람이 <b>${f0(afl(S.wk))}%</b>로 줄어요. ${S.wk>=4?"닦을 때가 지났어요.":"아직은 괜찮아요."}</p>`,
       r:`많이 쓰는 철에는 2주에 한 번쯤 확인하라고 안내하는 제품이 많아요. 전원을 끄고 닦아요.`,
       scene:S=>{ const af=afl(S.wk), n=Math.round(S.wk*3), ind=part("hvac3In","ind",-200,0,{st:af<60?"busy":"ok"}), fp=bx("fp",30,-70,0,12,140,100,"ghost"), sp=seq(n,i=>bx("du"+i,42,-62+((i*47)%124),10+((i*29)%80),3,8,8,"dark"));
         return {B:[ind,fp,...sp],L:[above(ind,`바람 ${f0(af)}%`,{tone:af<60?"bad":"ok"}),above(fp,"공기 필터",{tone:"mute"}),{id:"du",x:80,y:0,z:0,dy:50,text:n?`먼지 ${n}점`:"깨끗해요",tone:n>9?"bad":"mute"}],W:[{p:[[260,0,50],[-110,0,50]],tone:"acc",flow:go2(.8+(100-af)/40,"acc",Math.max(1,Math.round(af/25)))}],V:[[-200,0,70],[270,0,0]]}; }},
      {n:"주방 후드",k:"직접 해보기",h:"가스불 한 구는 열 명 몫",legend:"가스 2 kW 한 구, 방 40 m³이고, 창이 닫히면 후드가 30%만 힘을 낸다고 보았어요.",
       b:`<p>가스불도 <b>이산화탄소</b>를 내요. 2 kW 한 구가 시간당 약 170 L로, 열 명이 숨 쉬는 양쯤이에요.</p>`,
       c:S=>{ const p=cook(S.hd,S.wd); return ctl(range("후드 바람 양","hd",S.hd,0,500,50,S.hd?S.hd+" m³/h":"없음","없음","강")+GAP+picks("창문","wd",["닫음","조금 열음"],S.wd))+`<p>30분 요리 뒤 이산화탄소는 약 <b>${P(p)} ppm</b>이에요. ${S.hd&&!S.wd?"창이 닫히면 후드가 잘 못 빨아요.":S.hd?"새 공기가 들어와 후드가 잘 빨아요.":"후드가 없으면 그대로 쌓여요."}</p>`; },
       r:`가스 냄새가 나면 밸브를 잠그고 창을 열어요. 스위치는 만지지 말고 밖에서 가스 회사에 연락해요.`,
       scene:S=>{ const p=cook(S.hd,S.wd), Q=S.hd*(S.wd?1:.3), st=bx("st",-130,-40,0,100,80,40,"dark"), fl=[bx("f0",-112,-22,40,16,16,16,"sun"),bx("f1",-80,-22,40,16,16,16,"sun")], hood=bx("hood",-150,-50,120,140,100,30,S.hd?"":"ghost"), bar=part("bar","pp",60,-150,{w:56,d:56,h:Math.min(260,Math.max(4,p/12)),m:p<=1000?"green":"bad",grow:1}), g=bx("lim",32,-178,0,56,56,1000/12,"ghost"), wn=bx("win",230,-60,20,10,120,100,S.wd?"ghost":"");
         return {B:[bx("fl",-250,-120,0,500,240,4,""),st,...fl,hood,bar,g,wn],L:[above(hood,S.hd?`후드 ${S.hd} m³/h`:"후드 꺼짐",{tone:S.hd?"ok":"mute"}),above(bar,`${P(p)} ppm`,{tone:p<=1000?"ok":"bad"}),under(st,"가스레인지"),above(wn,S.wd?"조금 열린 창":"닫힌 창",{tone:"mute"})],W:[...(S.hd?[{p:[[-80,0,56],[-80,0,116]],tone:"bad",flow:go2(1.2,"bad",Math.max(1,Math.round(Q/100)))}]:[]),...(S.wd&&S.hd?[{p:[[220,10,50],[-30,10,50]],tone:"acc",flow:go2(1.6,"acc",2)}]:[])],V:[[-250,-180,0],[250,120,150]]}; }}
    ]};
})();
