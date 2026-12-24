"use strict";
/* ═════════ 4장 광합성 화학과 발효 ═════════ */

/* 새 부품 1: 구슬로 그린 분자. nc 구슬 수, col 색, tag 구슬 글자, ph 인산(P) 수 */
ART.biochem4Mol=(w,d,h,o)=>{
  const n=o.nc||1, ph=o.ph||0, total=n+ph, r=Math.min(h/2,w/total*.62), step=w/total;
  const ball=(i,c,t)=>{ const [a,b]=P(step*(i+.5),d/2,h/2), m=MAT[c]||MAT.navy, q=v=>v.toFixed(1); return `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[1]}"/><circle class="n" cx="${q(a-r*.32)}" cy="${q(b-r*.36)}" r="${q(r*.26)}" style="fill:${m[0]}"/>`+(t?`<text x="${q(a)}" y="${q(b+.5)}" font-size="${q(Math.min(r*1.15,r*2.2/t.length))}" style="fill:${c==="sun"||c==="card"||c==="white"?"#23211d":"#fff"}">${t}</text>`:""); };
  let s=""; for(let i=0;i<total;i++){ const isP=ph&&(i===0||(ph>1&&i===total-1)); s+=ball(i,isP?"sun":o.col||"navy",isP?"P":o.tag||""); }
  return s;
};
SIZE.biochem4Mol=[44,24,28];

/* 새 부품 2: 잎. gape(0~1)는 숨구멍이 열린 정도, dry면 누렇게 */
ART.biochem4Leaf=(w,d,h,o)=>{
  const edge=[[0,.5],[.12,.2],[.36,.02],[.66,.08],[.88,.28],[1,.5],[.88,.72],[.66,.92],[.36,.98],[.12,.8]], at=z=>edge.map(([u,v])=>[u*w,v*d,z]);
  let s=pg(at(0),o.dry?"#a8913f":"#3b8152")+pg(at(h),o.dry?"#d9c067":"#6fbd7e")+line([[w*.02,d*.5,h],[w*.95,d*.5,h]],"#2f6b43",2.4);
  for(const u of [.22,.42,.62]) s+=line([[w*u,d*.5,h],[w*(u+.14),d*.2,h]],"#2f6b43",1.4)+line([[w*u,d*.5,h],[w*(u+.14),d*.8,h]],"#2f6b43",1.4);
  const g=o.gape??1;
  for(const [u,v] of [[.3,.32],[.56,.68],[.74,.36]]) s+=disc(w*u,d*v,h,Math.min(w,d)*.08,"#d8f0c8")+disc(w*u,d*v,h,Math.min(w,d)*(.012+.045*g),"#1f3b2a",NOL);
  return s;
};
SIZE.biochem4Leaf=[240,160,12];

/* 새 부품 3: 효모·세균 알(cell:"yeast"|"rod") 또는 반죽 그릇(rise 0~1, nb 거품 수) */
ART.biochem4Dough=(w,d,h,o)=>{
  const q=v=>v.toFixed(1), m=MAT[o.col||"card"]||MAT.card;
  if(o.cell){ const [a,b]=P(w/2,d/2,h/2), r=Math.min(w,h)*.46;
    if(o.cell==="rod") return `<g transform="rotate(-20 ${q(a)} ${q(b)})"><rect x="${q(a-r*1.15)}" y="${q(b-r*.55)}" width="${q(r*2.3)}" height="${q(r*1.1)}" rx="${q(r*.55)}" style="fill:${m[1]}"/><circle class="n" cx="${q(a-r*.5)}" cy="${q(b-r*.15)}" r="${q(r*.17)}" style="fill:${m[0]}"/><circle class="n" cx="${q(a+r*.3)}" cy="${q(b+r*.1)}" r="${q(r*.13)}" style="fill:${m[0]}"/></g>`;
    return `<circle cx="${q(a+r*.82)}" cy="${q(b-r*.55)}" r="${q(r*.42)}" style="fill:${m[0]}"/><ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(r)}" ry="${q(r*.9)}" style="fill:${m[0]}"/><circle cx="${q(a-r*.28)}" cy="${q(b-r*.1)}" r="${q(r*.3)}" style="fill:${m[1]}"/><circle cx="${q(a+r*.38)}" cy="${q(b+r*.3)}" r="${q(r*.16)}" style="fill:#fff"/>`; }
  const R=Math.min(w,d)/2-4, rim=h*.3, [a,b]=P(w/2,d/2,rim), rx=R*RX*.92, up=12+(h-rim)*(o.rise||0);
  let s=cyl(w/2,d/2,0,R,rim,MAT.steel)+`<path d="M${q(a-rx)} ${q(b)}C${q(a-rx)} ${q(b-up*1.35)} ${q(a+rx)} ${q(b-up*1.35)} ${q(a+rx)} ${q(b)}A${q(rx)} ${q(R*RY*.92)} 0 0 1 ${q(a-rx)} ${q(b)}Z" style="fill:#f0d9a8"/>`;
  for(let i=0;i<(o.nb||0);i++){ const u=((i*37)%19)/19-.5, v=((i*23)%11)/11; s+=`<circle cx="${q(a+u*rx*1.4)}" cy="${q(b-up*(.15+.62*v)*(1-Math.abs(u)*.8)+4)}" r="${q(2.5+(i%3))}" style="fill:#fff7e2;stroke-width:1"/>`; }
  return s;
};
SIZE.biochem4Dough=[150,130,110];

const LIGHTRXN=(()=>{
  const mol=(id,cx,cy,o={})=>{ const nc=o.nc||1, r=o.r||15; return part("biochem4Mol",id,cx,cy,{w:r*2*(nc+(o.ph||0)),d:r*2,h:r*2,...o}); };
  const HUE=[["빨간빛",662,"sun"],["초록빛",550,"green"],["파란빛",430,"acc"]];
  const g=(x,c,s)=>Math.exp(-(((x-c)/s)**2)), rate=nm=>Math.min(1,.14+.86*Math.max(g(nm,440,38),.95*g(nm,668,28)))*(nm>690?.35:1);
  const hueName=n=>n<490?"파란 쪽":n<600?"초록·노랑 쪽":"빨간 쪽";
  const ST=[["물",20,"전자는 아직 물속에 있어요."],["광계 Ⅱ",157,"첫 번째 빛! 전자가 높이 뛰어올라요."],["시토크롬",62,"내려가며 힘을 내놓아요. 그 힘으로 H⁺를 안으로 퍼요."],["광계 Ⅰ 앞",50,"낮아진 전자가 두 번째 엽록소에 닿았어요."],["광계 Ⅰ",210,"두 번째 빛! 다시 높이 올라가요."],["NADPH",122,"NADP⁺가 전자 2개와 H⁺를 받아 NADPH가 돼요."]];
  const per=[4,14/3], JUDGE=["물","이산화탄소"];
  return {id:"light-reaction",title:"빛으로 전자를 들어 올려요",sub:"잎은 빛의 힘으로 전자를 밀어 올려 ATP와 NADPH를 만들어요.",legend:EX,key:"명반응 엽록소 광계 틸라코이드 NADPH 물 분해",
    init:()=>({step:0,hue:0,nm:440,w:2,o2:-1,hp:-1,el:-1,i:0,n:1,per:0,cy:0,lab:0}),
    enter:S=>{ S.i=0; S.o2=S.hp=S.el=-1; },
    acts:{hop:S=>{ S.i=(S.i+1)%ST.length; }},
    goals:[["빛의 색 고르기",0],["색에 따른 속도",1],["물을 쪼개는 식",2],["전자가 가는 길",3],["ATP와 NADPH 세기",4],["모자란 ATP 채우기",5],["산소의 출처",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["빛",HUE[S.hue][0],0],["전자",S.hue===1?"잘 안 올라가요":"올라가요",1]];
      if(s===1) return [["파장",S.nm+"nm",0],["상대 속도",Math.round(rate(S.nm)*100)+"%",1]];
      if(s===2) return [["물",S.w+"개",0],["산소 분자",S.w/2+"개",1]];
      if(s===3) return [["전자의 자리",ST[S.i][0],1],["안쪽에 쌓인 H⁺",(S.i<1?0:S.i<2?2:6)+"개",0]];
      if(s===4) return [["NADPH",2*S.n+"개",0],["ATP",num1(12*S.n/per[S.per])+"개",1]];
      if(s===5) return [["NADPH","2개",0],["ATP",num1((12+2*S.cy)/per[1])+"개",1]];
      return [["표시한 것",JUDGE[S.lab]+"의 산소",0],["나온 O₂",S.lab?"표시 없음":"표시 있음",1]]; },
    steps:[
      {n:"빛 받기",k:"직접 해보기",h:"엽록소가 빛을 받아요",
       b:`<p>잎 속 초록 색소 <b>엽록소</b>는 빛을 받으면 전자 하나를 높은 곳으로 튕겨 올려요. 빛의 색을 골라 보세요.</p>`,
       c:S=>ctl(picks("비추는 빛","hue",HUE.map(h=>h[0]),S.hue))+`<p>${["빨간빛은 잘 흡수돼서 전자가 올라가요.","초록빛은 많이 튕겨 나가요. 그래서 잎이 초록으로 보여요.","파란빛은 더 높이 올리지만, 남는 힘은 곧 열이 돼요."][S.hue]}</p>`,
       r:`햇빛으로 밥 짓는 큰 그림은 식물 앱에서 봐요. 여기서는 개수를 세요.`,
       scene:S=>{ const lamp=mol("lamp",-260,0,{r:34,col:HUE[S.hue][2]}), chl=part("chip","chl",-60,0,{w:110,d:110,m:"green",icon:"star",c:"#fff"}), lv=[96,14,96][S.hue], step=part("pad","lv",170,0,{w:100,d:100,h:lv,m:"steel"}), e=mol("e",170,0,{col:"acc",tag:"e⁻",z:lv}); return {B:[lamp,chl,step,e],L:[above(lamp,HUE[S.hue][0],{tone:"sun"}),under(chl,"엽록소"),above(e,S.hue===1?"조금만":"올라갔어요",{tone:S.hue===1?"mute":"ok"}),under(step,"전자의 높이")],W:[{...link(lamp,chl),flow:go2(1.2,HUE[S.hue][2],S.hue===1?1:4)},{...link(chl,step),arrow:1}],V:[[170,0,150]]}; }},
      {n:"색과 속도",k:"직접 해보기",h:"색마다 광합성 속도가 달라요",legend:"엽록소가 빛을 흡수하는 모양을 흉내 낸 예시예요.",
       b:`<p>빛의 색은 <b>파장</b>(nm)으로 나타내요. 슬라이더를 옮기며 어느 색에서 속도가 높은지 찾아보세요.</p>`,
       c:S=>ctl(range("빛의 파장","nm",S.nm,400,700,10,S.nm+"nm","보라","빨강"))+`<p>${hueName(S.nm)}이에요. ${rate(S.nm)>.7?"엽록소가 잘 흡수해서 빨라요.":rate(S.nm)>.35?"어느 정도 흡수해요.":"덜 흡수해서 느려요. 그래도 0은 아니에요."}</p>`,
       r:`진짜 잎은 다른 색소와 두꺼운 조직 덕분에 초록빛도 꽤 많이 써요.`,
       scene:S=>{ const v=seq(16,i=>400+i*20), k=Math.round((S.nm-400)/20), B=chart(v.map(rate),{sp:36,w:29,d:60,unit:190,id:"sp",lag:12,tone:i=>i===k?"sun":v[i]<490?"acc":v[i]<600?"green":"bad"}); return {B,L:[above(B[k],`${S.nm}nm · ${Math.round(rate(S.nm)*100)}%`,{tone:"sun"}),under(B[0],"400nm"),under(B[15],"700nm")],V:[[0,0,240]]}; }},
      {n:"물 쪼개기",k:"직접 해보기",h:"빠진 전자는 물에서 채워요",
       b:`<p>전자를 잃은 엽록소는 <b>물을 쪼개</b> 채워요. 물 <b>2개</b>를 쪼개면 무엇이 몇 개 나올까요?</p>`,
       c:S=>{ const ok=S.o2===0&&S.hp===2&&S.el===2; return ctl(picks("O₂ 분자","o2",["1","2","4"],S.o2)+picks("H⁺","hp",["1","2","4"],S.hp)+picks("전자 e⁻","el",["1","2","4"],S.el))+`<p>${ok?"맞아요! <b>2H₂O → O₂ + 4H⁺ + 4e⁻</b>":S.o2<0||S.hp<0||S.el<0?"2H₂O → ? O₂ + ? H⁺ + ? e⁻":"원자 수를 다시 세요. 물 2개에는 H 4개, O 2개가 있어요."}</p>`; },
       r:`우리가 숨 쉬는 산소는 거의 이렇게 광합성이 내놓은 거예요.`,
       scene:S=>{ const ok=S.o2===0&&S.hp===2&&S.el===2, ps=part("chip","ps",0,0,{w:104,d:104,m:"green",icon:"bolt",c:"#fff"}), water=seq(2,i=>mol("wt"+i,-220,i*120-60,{nc:1,col:"acc",tag:"H₂O",r:27})), o=mol("ox",200,-130,{nc:2,col:"bad",tag:"O",r:19}), h=seq(4,i=>mol("h"+i,150+i*46,10,{col:"violet",tag:"H⁺"})), e=seq(4,i=>mol("e"+i,150+i*46,140,{col:"acc",tag:"e⁻"})); return {B:[ps,...water,...(ok?[o,...h,...e]:[])],L:[under(ps,"광계 Ⅱ"),above(water[0],"물 2개"),...(ok?[above(o,"O₂ 1개",{tone:"ok"}),above(h[1],"H⁺ 4개"),under(e[1],"전자 4개",{tone:"sun"})]:[])],W:water.map(x=>({...link(x,ps,{at:-110}),flow:go2(1.4,"sun",1)})),V:[[330,-150,0],[330,150,0]]}; }},
      {n:"내려가기",k:"직접 해보기",h:"전자가 두 번 뛰어올라요",legend:"기둥 높이는 전자의 에너지를 대략 나타내요. H⁺는 전자 2개 기준이에요.",
       b:`<p>올라간 전자는 줄을 타고 내려가며 <b>H⁺를 막 안쪽</b>으로 퍼요. 눌러서 따라가 보세요.</p>`,
       c:S=>ctl(act("hop",S.i===ST.length-1?"처음부터":"전자 옮기기"))+`<p>${ST[S.i][2]}</p>`,
       r:`3장의 미토콘드리아처럼, 쌓인 H⁺가 ATP 합성효소를 지나며 ATP를 만들어요.`,
       scene:S=>{ const B=ST.map(([t,hh],i)=>part("bar","st"+i,-275+i*110,0,{w:66,d:62,h:hh,m:i===S.i?"sun":i===5?"violet":i===1||i===4?"green":"steel",grow:1})), e=mol("e",-275+S.i*110,0,{col:"acc",tag:"e⁻",z:ST[S.i][1]}); return {B:[...B,e],L:[...B.map((b,i)=>({...under({...b,id:"n"+i},ST[i][0],{tone:i===S.i?"sun":"mute"}),dy:50+i*12})),...(S.i===1||S.i===4?[above(e,"빛!",{tone:"sun"})]:[])],V:[[0,0,260]]}; }},
      {n:"개수 세기",k:"직접 해보기",h:"산소 하나에 몇 개가 생길까",legend:"H⁺와 ATP의 비율은 교과서마다 달라요.",
       b:`<p>O₂ 하나마다 전자 4개가 흘러 <b>NADPH 2개</b>가 생기고, H⁺ 약 <b>12개</b>가 막 안쪽에 쌓여요.</p>`,
       c:S=>ctl(range("내놓는 O₂","n",S.n,1,6,1,S.n+"개","1개","6개")+picks("ATP 하나에 드는 H⁺","per",["4개","약 4.7개"],S.per))+table(["O₂","NADPH","H⁺","ATP"],[[S.n,2*S.n,12*S.n,num1(12*S.n/per[S.per])]]),
       r:`ATP는 힘, NADPH는 전자를 실어 나르는 수레예요. 둘 다 다음 단계인 캘빈 회로로 가요.`,
       scene:S=>{ const at=Math.round(12*S.n/per[S.per]*10)/10, c=[["O₂",S.n,"bad",9],["NADPH",2*S.n,"violet",9],["ATP",at,"sun",9]], B=c.map(([t,v,m],i)=>part("bar","c"+i,-190+i*190,0,{w:90,d:80,h:v*11,m,grow:1})); return {B,L:B.map((b,i)=>above(b,`${c[i][0]} ${num1(c[i][1])}개`,{tone:["bad","","sun"][i]})),V:[[0,0,220]]}; }},
      {n:"돌아오는 길",k:"직접 해보기",h:"ATP가 모자라면 전자를 돌려요",legend:"전자 하나가 한 바퀴 돌 때 H⁺ 2개, ATP 하나에 H⁺ 약 4.7개로 본 계산이에요.",
       b:`<p>캘빈 회로는 NADPH 2개마다 <b>ATP 3개</b>를 써요. 광계 Ⅰ의 전자를 시토크롬으로 되돌리면 ATP만 더 생겨요.</p>`,
       c:S=>{ const a=(12+2*S.cy)/per[1]; return ctl(range("되돌리는 전자","cy",S.cy,0,4,1,S.cy+"개","0개","4개"))+`<p>ATP ${num1(a)}개, NADPH 2개예요. ${a<2.99?"ATP가 3개에 <b>모자라요.</b>":S.cy===1?"딱 <b>3개</b>가 됐어요!":"3개보다 많이 생겨요. 필요에 따라 조절해요."}</p>`; },
       r:`이걸 <b>순환적 전자 흐름</b>이라고 해요. 물을 쪼개지 않으니 산소도 NADPH도 안 나와요.`,
       scene:S=>{ const cy=part("hub","cy",-170,0,{w:110,d:96,h:44,m:"sun",icon:"loop"}), ps=part("chip","p1",60,0,{w:104,d:104,m:"green",icon:"bolt",c:"#fff"}), nad=part("bar","nad",260,-90,{h:44,m:"violet"}), atp=part("bar","atp",260,100,{h:(12+2*S.cy)/per[1]*22,m:(12+2*S.cy)/per[1]<2.99?"bad":"green",grow:1}); return {B:[cy,ps,nad,atp],L:[under(cy,"시토크롬"),above(ps,"광계 Ⅰ"),above(nad,"NADPH 2"),above(atp,`ATP ${num1((12+2*S.cy)/per[1])}`,{tone:"sun"})],W:[{...link(cy,ps),flow:go2(1.4,"sun",2)},{p:[[60,-62,2],[60,-150,2],[-170,-150,2],[-170,-58,2]],tone:"road",flow:S.cy?go2(2.6-S.cy*.4,"green",S.cy):null},{...link(ps,nad,{at:160})},{...link(ps,atp,{at:160})}],V:[[-170,-160,0]]}; }},
      {n:"산소 출처",k:"직접 해보기",h:"산소는 어디서 왔을까요?",legend:"무거운 산소(¹⁸O)를 표시로 쓴 실험을 간단히 그렸어요.",
       b:`<p>나온 O₂는 물에서 왔을까요, 이산화탄소에서 왔을까요? 한쪽의 산소만 <b>무겁게 표시</b>해서 따라가요.</p>`,
       c:S=>ctl(picks("어느 쪽에 표시할까요?","lab",JUDGE.map(t=>t+"의 산소"),S.lab))+`<p>${S.lab?"이산화탄소에 표시했더니 나온 산소에는 표시가 <b>없어요.</b>":"물에 표시했더니 나온 산소에 표시가 <b>있어요.</b> 산소는 물에서 왔어요!"}</p>`,
       r:`1941년 무렵 루벤과 케이먼의 실험이 이렇게 밝혔어요.`,
       scene:S=>{ const wt=mol("wt",-220,-80,{col:S.lab?"acc":"sun",tag:"H₂O",r:28}), co=mol("co",-220,90,{nc:3,col:S.lab?"sun":"steel",tag:"",r:17}), leaf=part("biochem4Leaf","lf",0,0,{w:200,d:140}), o2=mol("ox",220,-80,{nc:2,col:S.lab?"bad":"sun",tag:"O",r:22}), su=mol("su",220,90,{nc:6,col:"card",r:12}); return {B:[wt,co,leaf,o2,su],L:[above(wt,S.lab?"물":"표시한 물",{tone:S.lab?"mute":"sun"}),under(co,S.lab?"표시한 CO₂":"CO₂",{tone:S.lab?"sun":"mute"}),above(o2,S.lab?"보통 산소":"표시된 산소",{tone:S.lab?"mute":"sun"}),under(su,"당")],W:[{...link(wt,leaf,{at:-140}),flow:go2(1.6,S.lab?"acc":"sun",2)},{...link(co,leaf,{at:-140}),flow:go2(1.6,S.lab?"sun":"acc",2)},{...link(leaf,o2,{at:140}),arrow:1},{...link(leaf,su,{at:140}),arrow:1}]}; }}
    ]};
})();

const CALVIN=(()=>{
  const mol=(id,cx,cy,nc,o={})=>{ const r=o.r||11; return part("biochem4Mol",id,cx,cy,{nc,w:r*2*(nc+(o.ph||0)),d:r*2,h:r*2,...o}); };
  const OUT=[0,2,4];
  return {id:"calvin-cycle",title:"이산화탄소를 붙잡아 설탕으로",sub:"캘빈 회로는 ATP와 NADPH를 써서 공기 속 탄소로 당을 지어요.",legend:"구슬은 탄소, P는 인산이에요.",key:"캘빈 회로 루비스코 RuBP G3P 탄소 고정 암반응",
    init:()=>({step:0,on:0,n:1,g:1,back:-1,cnt:1,light:1,t:0,enz:0}),
    enter:S=>{ S.on=0; S.t=0; S.back=-1; },
    acts:{fix:S=>{ S.on=1-S.on; }, tick:S=>{ S.t=Math.min(4,S.t+1); }, again:S=>{ S.t=0; }},
    changed:(S,k)=>{ if(k==="light") S.t=0; },
    goals:[["5탄소에 붙이기",0],["3탄소 개수 세기",1],["ATP와 NADPH 쓰기",2],["5탄소 다시 만들기",3],["포도당 하나의 값",4],["빛이 꺼지면",5],["루비스코의 빠르기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["탄소",S.on?"3개짜리 2개":"5개 + 1개",1]];
      if(s===1) return [["CO₂",S.n+"개",0],["3탄소",2*S.n+"개",1]];
      if(s===2) return [["ATP",2*S.n+"개",1],["NADPH",2*S.n+"개",1]];
      if(s===3) return [["3탄소","12개",0],["남는 5탄소",S.back<0?"?":num1((12-OUT[S.back])*3/5)+"개",1]];
      if(s===4) return [["포도당",S.g+"개",0],["CO₂",6*S.g+"개",1]];
      if(s===5) return [["빛",S.light?"켜짐":"꺼짐",0],["남은 ATP·NADPH",(S.light?4:4-S.t)+"칸",1]];
      return [["600개 붙이는 시간",S.enz?"약 0.0006초":"약 200초",1]]; },
    steps:[
      {n:"붙잡기",k:"직접 해보기",h:"CO₂를 5탄소에 붙여요",
       b:`<p>잎 속 <b>엽록체</b>에는 탄소 5개짜리 당(<b>RuBP</b>)이 기다려요. 눌러서 CO₂를 붙여 보세요.</p>`,
       c:S=>ctl(act("fix",S.on?"다시 떼기":"CO₂ 붙이기"))+`<p>${S.on?"잠깐 6탄소가 됐다가 곧장 <b>3탄소 2개</b>(3-PGA)로 갈라져요.":"탄소 1개가 5개짜리를 만나면 몇 개가 될까요?"}</p>`,
       r:`공기 속 탄소를 몸의 재료로 붙잡는 일이라 <b>탄소 고정</b>이라고 해요.`,
       scene:S=>{ const e=part("chip","rb",0,0,{w:110,d:110,m:"green",icon:"link",c:"#fff"}), B=S.on?[mol("a",200,-100,3,{ph:1,r:14,col:"navy"}),mol("b",200,100,3,{ph:1,r:14,col:"navy"})]:[mol("a",-210,-60,5,{ph:2,r:14,col:"navy"}),mol("b",-210,110,1,{r:17,col:"bad"})]; return {B:[e,...B],L:[under(e,"루비스코"),above(B[0],S.on?"3-PGA":"RuBP (5탄소)"),under(B[1],S.on?"3-PGA":"CO₂ (1탄소)",{tone:"sun"})],W:B.map(b=>({...link(S.on?e:b,S.on?b:e,{at:S.on?90:-90}),flow:go2(1.4,"sun",1)})),V:[[-290,-100,0],[280,120,0]]}; }},
      {n:"여섯 번",k:"직접 해보기",h:"6번 붙이면 3탄소가 12개",
       b:`<p>같은 일을 여러 번 해요. CO₂ 수를 늘리며 3탄소 분자를 세어 보세요.</p>`,
       c:S=>ctl(range("붙이는 CO₂","n",S.n,1,6,1,S.n+"개","1개","6개"))+`<p>탄소 장부: 5×${S.n} + ${S.n} = <b>${6*S.n}</b> = 3×${2*S.n}. 하나도 안 없어져요.</p>`,
       r:`포도당은 탄소가 6개라서 CO₂가 6개 필요해요.`,
       scene:S=>{ const y=i=>(i-(S.n-1)/2)*56, A=seq(S.n,i=>mol("ru"+i,-200,y(i),5,{r:10,col:"navy"})), C=seq(S.n,i=>mol("co"+i,-60,y(i),1,{r:13,col:"bad"})), T=seq(2*S.n,i=>mol("pg"+i,120+(i%2)*110,y(Math.floor(i/2)),3,{r:10,col:"green"})); return {B:[...A,...C,...T],L:[above(A[0],`5탄소 ${S.n}개`,{dy:-34}),above(C[0],`CO₂ ${S.n}개`,{tone:"bad",dy:-60}),above(T[1],`3탄소 ${2*S.n}개`,{tone:"ok",dy:-34})],V:[[-200,-180,0],[240,180,0]]}; }},
      {n:"당 재료",k:"직접 해보기",h:"ATP와 NADPH로 힘을 실어요",
       b:`<p>3-PGA 하나를 당 재료 <b>G3P</b>로 바꾸는 데 <b>ATP 1개, NADPH 1개</b>를 써요.</p>`,
       c:S=>ctl(range("붙인 CO₂","n",S.n,1,6,1,S.n+"개","1개","6개"))+table(["3-PGA","ATP","NADPH","G3P"],[[2*S.n,2*S.n,2*S.n,2*S.n]]),
       r:`ATP와 NADPH는 앞 레슨의 명반응이 만든 것이에요. 쓰고 남은 ADP와 NADP⁺는 돌아가요.`,
       scene:S=>{ const a=mol("pa",-230,0,3,{ph:1,r:14,col:"green"}), h=part("hub","hb",0,0,{w:120,d:100,h:44,m:"acc",icon:"bolt"}), b=mol("g3",230,0,3,{ph:1,r:14,col:"card"}), at=part("bar","atp",-70,-150,{h:S.n*14,m:"sun",grow:1}), nd=part("bar","nad",90,-150,{h:S.n*14,m:"violet",grow:1}); return {B:[a,h,b,at,nd],L:[above(a,`3-PGA ${2*S.n}개`),above(at,`ATP ${2*S.n}`,{tone:"sun"}),above(nd,`NADPH ${2*S.n}`),above(b,`G3P ${2*S.n}개`,{tone:"ok"}),under(h,"바꾸는 곳")],W:[{...link(a,h),flow:go2(1.3)},{...link(h,b),flow:go2(1.3,"green")},{p:[[-70,-118,2],[-30,-56,2]],tone:"road",flow:go2(1,"sun",1)},{p:[[90,-118,2],[30,-56,2]],tone:"road",flow:go2(1,"acc",1)}]}; }},
      {n:"다시 만들기",k:"직접 해보기",h:"5탄소를 다시 만들어 돌려요",
       b:`<p>CO₂ 6개로 G3P(3탄소)가 <b>12개</b> 생겼어요. 몇 개를 밖으로 빼야 회로가 계속 돌까요?</p>`,
       c:S=>ctl(picks("밖으로 빼는 G3P","back",OUT.map(v=>v+"개"),S.back))+`<p>${["남은 것으로 5탄소를 몇 개 만드는지 보세요.","탄소는 남지만 당은 하나도 못 얻어요. 5탄소가 늘기만 해요.","남은 30탄소로 <b>5탄소 6개</b>! 처음과 같아요. ATP 6개를 더 써요.","5탄소가 4.8개분뿐이에요. 회로가 점점 말라요."][S.back+1]}</p>`,
       r:`빼낸 G3P 2개(탄소 6개)가 모여 포도당 하나만큼이 돼요.`,
       scene:S=>{ const out=S.back<0?0:OUT[S.back], T=seq(12,i=>{ const go=i>=12-out, j=i-(12-out); return mol("g"+i,go?230:-230+(i%3)*84,go?(j-(out-1)/2)*56:(Math.floor(i/3)-1.5)*56,3,{r:10,col:go?"card":"green"}); }), k=S.back<0?0:Math.floor((12-out)*3/5), R=seq(k,i=>mol("r"+i,60,(i-(k-1)/2)*50,5,{r:9,col:S.back===1?"navy":"violet"})); return {B:[...T,...R],L:[above(T[1],`G3P ${12-out}개`,{dy:-34}),...(k?[under(R.at(-1),`5탄소 ${k}개`,{tone:S.back===1?"ok":"bad"})]:[]),...(out?[above(T[12-out],`밖으로 ${out}개`,{tone:"sun",dy:-34})]:[])],V:[[-260,-190,0],[260,190,0]]}; }},
      {n:"장부",k:"직접 해보기",h:"포도당 하나의 값은?",
       b:`<p>한 바퀴를 통째로 합쳐요. 포도당 수를 늘리며 <b>CO₂, ATP, NADPH</b>를 읽어 보세요.</p>`,
       c:S=>ctl(range("만드는 포도당","g",S.g,1,10,1,S.g+"개","1개","10개"))+table(["하는 일","ATP","NADPH"],[["3-PGA를 G3P로",12*S.g,12*S.g],["5탄소 다시 만들기",6*S.g,0],["<b>합계</b>",`<b>${18*S.g}</b>`,`<b>${12*S.g}</b>`]])+`<p>CO₂는 <b>${6*S.g}개</b>예요.</p>`,
       r:`포도당 1개에 CO₂ 6, ATP 18, NADPH 12라고 외워 두면 편해요.`,
       scene:S=>{ const v=[["CO₂",6,"bad"],["ATP",18,"sun"],["NADPH",12,"violet"]], B=v.map(([t,k,m],i)=>part("bar","v"+i,-210+i*150,0,{w:80,d:74,h:k*S.g*1.1+6,m,grow:1})), su=mol("su",260,0,6,{r:10,col:"card"}); return {B:[...B,su],L:[...B.map((b,i)=>above(b,`${v[i][0]} ${v[i][1]*S.g}`,{tone:["bad","sun",""][i]})),above(su,`포도당 ${S.g}개`,{tone:"ok"})],V:[[0,0,230]]}; }},
      {n:"빛 끄기",k:"직접 해보기",h:"빛이 없으면 어떻게 될까요?",legend:EX,
       b:`<p>캘빈 회로는 빛을 직접 쓰지 않아요. 그럼 밤에도 계속 돌까요? 빛을 끄고 시간을 보내 보세요.</p>`,
       c:S=>ctl(picks("빛","light",["끄기","켜기"],S.light)+GAP+act("tick","시간 보내기")+act("again","처음부터",1))+`<p>${S.light?"명반응이 ATP와 NADPH를 계속 채워요.":S.t<4?"모아 둔 것을 쓰는 중이에요. 곧 바닥나요.":"ATP와 NADPH가 떨어져 <b>회로가 멈췄어요.</b>"}</p>`,
       r:`그래서 ‘암반응’이라는 옛 이름은 헷갈려요. 몇몇 효소는 빛이 있어야 켜지기도 해요.`,
       scene:S=>{ const k=S.light?4:4-S.t, lamp=mol("lamp",-290,0,1,{r:26,col:S.light?"sun":"off"}), ps=part("chip","ps",-150,0,{m:S.light?"green":"off",icon:"bolt",c:"#fff"}), st=part("bucket","bk",40,0,{n:k,max:4}), cy=part("hub","cy",220,0,{w:110,d:100,h:44,icon:"loop",m:k?"green":"off",st:k?"ok":"off"}); return {B:[lamp,ps,st,cy],L:[above(lamp,S.light?"빛":"깜깜",{tone:S.light?"sun":"mute"}),under(ps,"명반응"),above(st,`ATP·NADPH ${k}칸`,{tone:k?"sun":"bad"}),under(cy,k?"캘빈 회로 도는 중":"캘빈 회로 멈춤",{tone:k?"ok":"bad"})],W:[{...link(lamp,ps),flow:S.light?go2(1,"sun",3):null},{...link(ps,st),flow:S.light?go2(1.2):null},{...link(st,cy),flow:k?go2(1.2,"green"):null}]}; }},
      {n:"루비스코",k:"직접 해보기",h:"가장 바쁜데 느린 효소",legend:"보통 알려진 대략의 값이에요. 조건에 따라 달라요.",
       b:`<p>CO₂를 붙이는 효소 <b>루비스코</b>는 한 자리에서 1초에 <b>약 3개</b>만 붙여요. 아주 빠른 효소와 견줘 보세요.</p>`,
       c:S=>ctl(picks("효소","enz",["루비스코","탄산 탈수 효소"],S.enz))+`<p>${S.enz?"탄산 탈수 효소는 1초에 약 <b>100만 번</b> 일해요.":"한 자리에서 600개를 붙이면 <b>약 200초</b>예요. 그래서 잎은 루비스코를 아주 많이 만들어요."}</p>`,
       r:`루비스코는 잎 단백질에서 큰 몫을 차지해요. 지구에서 가장 많은 단백질 중 하나예요.`,
       scene:S=>{ const n=S.enz?1:12, B=seq(n,i=>part("chip","rb"+i,S.enz?0:(i%4)*105-157,S.enz?0:(Math.floor(i/4)-1)*105,{w:76,d:76,m:S.enz?"acc":"green",icon:S.enz?"bolt":"link",c:"#fff",delay:i*25})), c=mol("co",-280,0,1,{r:18,col:"bad"}); return {B:[c,...B],L:[above(c,"CO₂"),{id:"t",x:S.enz?0:-52,y:S.enz?0:-105,z:30,dy:-52,text:S.enz?"하나로도 순식간":"느리니까 잔뜩",tone:"sun"}],W:[{...link(c,B[S.enz?0:4]),flow:go2(S.enz?.35:2.4,"sun",S.enz?5:1)}],V:[[-180,-160,0],[200,160,0]]}; }}
    ]};
})();

const PHOTOEFF=(()=>{
  const mol=(id,cx,cy,o={})=>{ const nc=o.nc||1, r=o.r||14; return part("biochem4Mol",id,cx,cy,{w:r*2*nc,d:r*2,h:r*2,...o}); };
  const GLU=2870, LIGHT=[["빨간빛 (680nm)",680],["파란빛 (450nm)",450]], kj=nm=>119627/nm, inE=S=>6*S.ph*kj(LIGHT[S.col][1]), eff=S=>GLU/inE(S);
  // 받은 햇빛을 100으로 볼 때 단계마다 남는 몫 (C3 식물의 이론상 가장 좋은 경우, Zhu 등 2008)
  const FUN=[["햇빛",100],["쓰는 파장",48.7],["잎이 흡수",43.8],["전자 힘으로",37.2],["당 만들기",12.6],["광호흡",6.5],["식물의 호흡",4.6]];
  const WHY=["받은 햇빛 전부예요.","자외선과 적외선은 광합성에 못 써요.","일부는 잎에서 튕기거나 뚫고 지나가요.","높은 에너지 빛의 남는 힘은 열이 돼요.","ATP와 NADPH를 당으로 바꾸며 많이 흩어져요.","루비스코가 산소를 붙여 일부를 잃어요.","식물도 살아가며 당을 써요."];
  const phi=S=>(S.o2?25:250)/(90*S.co), MATCH=[["벼",0],["옥수수",1],["선인장",2]], WAY=["보통 방식(C3)","자리 나누기(C4)","시간 나누기(CAM)"];
  const PPM=[200,300,400,500,600,800,1000,1200], c3=a=>{ const c=.7*a; return Math.max(0,Math.min(100*(c-42)/(c+710),180*(c-42)/(4*c+336))); }, c4=a=>30*a/(a+90);
  const AREA=[["교실 (60m²)",60],["논 (1,000m²)",1000],["축구장 (7,000m²)",7000]], sugar=S=>1300*3.6*(S.ef/1000)/15.9*AREA[S.ar][1];
  const kg=v=>v>=1000?(v/1000).toFixed(1)+"톤":num(v)+"kg";
  return {id:"photo-efficiency",title:"광합성은 얼마나 효율적일까",sub:"받은 빛 가운데 당에 남는 몫은 생각보다 작아요.",legend:SIM,key:"광합성 효율 광호흡 C4 CAM 기공 이산화탄소 농도",
    init:()=>({step:0,ph:8,col:0,f:0,co:8,o2:0,shut:0,pl:1,way:-1,ca:2,ef:10,ar:1}),
    enter:S=>{ S.way=-1; },
    changed:(S,k)=>{ if(k==="pl") S.way=-1; },
    goals:[["빛과 당의 에너지 견주기",0],["에너지가 새는 곳",1],["광호흡 계산",2],["더운 날의 숨구멍",3],["C4와 CAM의 요령",4],["CO₂를 늘리면",5],["한 해 광합성 어림",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["넣은 빛",num(inE(S))+"kJ",0],["효율",Math.round(eff(S)*100)+"%",1]];
      if(s===1) return [["남은 몫",FUN[S.f][1]+"%",1]];
      if(s===2) return [["산소를 붙이는 비",`CO₂ 100번에 ${Math.round(phi(S)*100)}번`,0],["잃는 탄소",Math.round(phi(S)*50)+"%",1]];
      if(s===3) return [["숨구멍",S.shut?"닫힘":"열림",0],["잎 속 CO₂",S.shut?"줄어요":"넉넉해요",1]];
      if(s===4) return [["식물",MATCH[S.pl][0],0],["판정",S.way<0?"골라 보세요":S.way===MATCH[S.pl][1]?"맞아요":"아니에요",1]];
      if(s===5) return [["공기 속 CO₂",PPM[S.ca]+"ppm",0],["C3 속도",c3(PPM[S.ca]).toFixed(1),1],["C4 속도",c4(PPM[S.ca]).toFixed(1),0]];
      return [["넓이",AREA[S.ar][0],0],["한 해 당",kg(sugar(S)),1]]; },
    steps:[
      {n:"에너지 셈",k:"직접 해보기",h:"빛을 넣고 당을 꺼내요",
       b:`<p>CO₂ 하나를 붙이려면 빛 알갱이(<b>광자</b>)가 적어도 8개 들어요. 포도당 1몰에는 CO₂ 6몰이 필요해요.</p>`,
       c:S=>ctl(range("CO₂ 하나에 쓰는 광자","ph",S.ph,8,12,1,S.ph+"개","8개","12개")+picks("빛","col",LIGHT.map(l=>l[0]),S.col))+`<p>${GLU.toLocaleString("ko-KR")} ÷ ${num(inE(S))}kJ = <b>${Math.round(eff(S)*100)}%</b></p>`,
       r:`파란빛은 광자 하나가 더 세지만 남는 힘은 열이 돼요. 그래서 효율이 낮아요.`,
       scene:S=>{ const a=part("bar","in",-170,0,{w:100,d:90,h:inE(S)/60,m:S.col?"acc":"bad",grow:1}), b=part("bar","out",60,0,{w:100,d:90,h:GLU/60,m:"card",grow:1}), su=mol("su",250,0,{nc:6,r:11,col:"card"}); return {B:[a,b,su],L:[above(a,`빛 ${num(inE(S))}kJ`,{tone:"sun"}),above(b,"당 2,870kJ",{tone:"ok"}),under(su,"포도당 1몰")],W:[{...link(a,b),flow:go2(1.3)}],V:[[-170,0,230]]}; }},
      {n:"새는 곳",k:"직접 해보기",h:"햇빛 100은 어디로 갈까요?",legend:"C3 식물의 이론상 가장 좋은 값을 어림한 것이에요. 연구마다 달라요.",
       b:`<p>햇빛 전체에서 시작하면 새는 곳이 더 많아요. 한 칸씩 내려가 보세요.</p>`,
       c:S=>ctl(range("어디까지 왔나","f",S.f,0,6,1,FUN[S.f][0],"햇빛","마지막"))+`<p>${WHY[S.f]} 남은 몫은 <b>${FUN[S.f][1]}%</b>예요.</p>`,
       r:`밭의 작물은 한 해로 치면 보통 1%에도 못 미치거나 그 언저리예요.`,
       scene:S=>{ const B=FUN.map(([t,v],i)=>part("bar","f"+i,-270+i*90,0,{w:62,d:62,h:v*1.8+3,m:i>S.f?"off":i===S.f?"sun":"acc",grow:1})); return {B,L:[above(B[S.f],`${FUN[S.f][0]} ${FUN[S.f][1]}%`,{tone:"sun"}),under(B[0],"햇빛 100"),under(B[6],"당 4.6")],V:[[0,0,230]]}; }},
      {n:"광호흡",k:"직접 해보기",h:"루비스코가 산소를 잘못 붙여요",legend:"루비스코가 CO₂를 O₂보다 90배 잘 고른다고 본 어림 계산이에요.",
       b:`<p>루비스코는 가끔 CO₂ 대신 <b>O₂</b>를 붙여요. 되돌리느라 애써 모은 탄소를 잃어요. 이게 <b>광호흡</b>이에요.</p>`,
       c:S=>ctl(range("엽록체 속 CO₂","co",S.co,4,40,2,S.co+"μM","적게","많이")+picks("산소","o2",["보통 공기","산소 10분의 1"],S.o2))+`<p>붙인 탄소의 약 <b>${Math.round(phi(S)*50)}%</b>를 도로 잃어요.</p>`,
       r:`산소를 두 번 붙일 때 CO₂ 하나가 도로 나가요. 온실에서 CO₂를 더 넣는 까닭이에요.`,
       scene:S=>{ const n=Math.min(8,Math.round(phi(S)*10)), rb=part("chip","rb",0,0,{w:120,d:120,m:"green",icon:"link",c:"#fff"}), C=seq(Math.round(S.co/4),i=>mol("c"+i,-270+(i%3)*44,-140+Math.floor(i/3)*44,{col:"bad",r:13})), O=seq(S.o2?1:9,i=>mol("o"+i,-270+(i%3)*44,60+Math.floor(i/3)*44,{col:"acc",tag:"O₂",r:14})), loss=part("bar","ls",230,0,{h:phi(S)*50*3+4,m:"bad",grow:1}); return {B:[rb,...C,...O,loss],L:[above(C[0],"CO₂",{tone:"bad",dy:-30}),above(O[0],"O₂",{dy:-30}),under(rb,`산소 붙이기 100번 중 ${Math.round(phi(S)/(1+phi(S))*100)}번`,{tone:n>3?"bad":"sun"}),above(loss,`잃는 ${Math.round(phi(S)*50)}%`,{tone:"bad"})],W:[{...link(rb,loss),flow:go2(2.4-n*.2,"bad",Math.max(1,n))}],V:[[-270,-150,0],[-270,160,0],[230,0,110]]}; }},
      {n:"더운 날",k:"직접 해보기",h:"숨구멍을 닫으면 어떻게 될까",legend:EX,
       b:`<p>잎의 작은 구멍(<b>기공</b>)으로 CO₂가 들어오고 물이 빠져나가요. 덥고 마른 날, 어떻게 할까요?</p>`,
       c:S=>ctl(picks("숨구멍","shut",["열어 두기","닫기"],S.shut))+`<p>${S.shut?"물은 아끼지만 <b>CO₂가 모자라고</b> O₂가 쌓여요. 광호흡이 늘어요.":"CO₂는 잘 들어오지만 <b>물이 많이 빠져</b> 시들 수 있어요."}</p>`,
       r:`기온이 오르면 루비스코가 산소를 고르는 일도 늘어요. 두 가지가 겹쳐요.`,
       scene:S=>{ const lf=part("biochem4Leaf","lf",0,0,{w:270,d:190,gape:S.shut?0:1,dry:!S.shut}), c=mol("co",-260,0,{r:20,col:"bad"}), w=mol("wt",260,0,{r:22,col:"acc",tag:"H₂O"}); return {B:[c,lf,w],L:[above(c,S.shut?"CO₂ 못 들어와요":"CO₂ 들어와요",{tone:S.shut?"bad":"ok"}),above(w,S.shut?"물을 아껴요":"물이 빠져요",{tone:S.shut?"ok":"bad"}),under(lf,S.shut?"숨구멍 닫힘":"숨구멍 열림",{tone:"sun"})],W:[{...link(c,lf),tone:S.shut?"cut":"road",flow:S.shut?null:go2(1.4)},{...link(lf,w),tone:S.shut?"cut":"road",flow:S.shut?null:go2(1,"acc",4)}]}; }},
      {n:"C4·CAM",k:"직접 해보기",h:"더위를 이기는 요령을 맞혀요",legend:"대표 식물을 간단히 견준 그림이에요.",
       b:`<p>CO₂를 먼저 <b>4탄소</b>로 붙잡아 루비스코 곁에 모으는 식물이 있어요. 다른 방에서 하면 <b>C4</b>, 밤에 모아 두면 <b>CAM</b>이에요.</p>`,
       c:S=>ctl(picks("식물","pl",MATCH.map(m=>m[0]),S.pl)+picks("이 식물의 방법","way",WAY,S.way))+`<p>${S.way<0?"어떤 방법일까요?":S.way!==MATCH[S.pl][1]?"다시 골라 보세요. 사는 곳을 떠올려 봐요.":["맞아요. 벼는 보통 방식이라 더우면 광호흡이 늘어요.","맞아요. 겉 방에서 모아 속 방의 루비스코에 몰아줘요.","맞아요. 서늘한 밤에만 숨구멍을 열어 물을 아껴요."][S.pl]}</p>`,
       r:`요령에도 ATP가 더 들어요. 그래서 서늘한 곳에서는 C3가 유리할 때가 많아요.`,
       scene:S=>{ const w=MATCH[S.pl][1], lf=part("biochem4Leaf","lf",-190,0,{w:190,d:130,gape:S.pl===2?0:1}), a=part("chip","a",50,w===1?-100:0,{w:86,d:86,m:w?"violet":"off",icon:"save",c:"#fff",st:w?"ok":"off"}), b=part("chip","b",240,w===1?100:0,{w:96,d:96,m:"green",icon:"link",c:"#fff"}); return {B:[lf,...(w?[a]:[]),b],L:[under(lf,MATCH[S.pl][0]),...(w?[above(a,w===1?"겉 방에서 모으기":"밤에 모으기",{tone:"sun"})]:[]),under(b,w===2?"낮에 루비스코":w?"속 방 루비스코":"루비스코")],W:w?[{...link(lf,a),flow:go2(1.3,"sun",2)},{...link(a,b),flow:go2(w===2?3:1,"green",w===2?1:3)}]:[{...link(lf,b),flow:go2(1.5)}],V:[[-280,-120,0],[290,120,0]]}; }},
      {n:"CO₂ 늘리기",k:"직접 해보기",h:"CO₂가 많으면 더 빨라질까",legend:"모양을 보여 주는 간단한 모형이에요. 속도 단위는 상대값이에요.",
       b:`<p>공기 속 CO₂ 농도를 올려 봐요. 지금 지구는 <b>420ppm 안팎</b>이에요. 두 식물의 곡선이 어떻게 다를까요?</p>`,
       c:S=>ctl(range("CO₂ 농도","ca",S.ca,0,7,1,PPM[S.ca]+"ppm","200","1,200"))+`<p>${PPM[S.ca]<=400?"이 구간에서는 C4가 C3보다 앞서요.":PPM[S.ca]<800?"C3는 아직 늘고, C4는 거의 그대로예요.":"C3도 점점 평평해져요. 다른 것이 모자라기 시작해요."}</p>`,
       r:`밭에서는 물과 질소, 더위 때문에 이만큼 늘지 않을 때가 많아요.`,
       scene:S=>{ const A=chart(PPM.map(c3),{x:-280,sp:40,w:30,d:50,unit:6,y:-60,id:"c",lag:10,tone:i=>i===S.ca?"sun":"acc"}), B=chart(PPM.map(c4),{x:-280,sp:40,w:30,d:50,unit:6,y:90,id:"d",lag:10,tone:i=>i===S.ca?"sun":"green"}); return {B:[...A,...B],L:[above(A[S.ca],`C3 ${c3(PPM[S.ca]).toFixed(1)}`,{tone:"sun"}),under(B[S.ca],`C4 ${c4(PPM[S.ca]).toFixed(1)}`,{tone:"ok"})],V:[[0,0,200],[0,160,0]]}; }},
      {n:"한 해 셈",k:"직접 해보기",h:"한 해에 당을 얼마나 만들까",legend:"1m²에 한 해 1,300kWh의 햇빛이 든다고 본 어림이에요.",
       b:`<p>햇빛의 양, 효율, 넓이를 곱하면 돼요. 당 1kg에는 약 <b>15.9MJ</b>이 담겨요.</p>`,
       c:S=>ctl(range("햇빛을 당으로 바꾸는 효율","ef",S.ef,5,20,5,(S.ef/10).toFixed(1)+"%","0.5%","2%")+picks("넓이","ar",AREA.map(a=>a[0]),S.ar))+`<p>한 해에 당으로 치면 약 <b>${kg(sugar(S))}</b>이에요.</p>`,
       r:`실제 거두는 곡식은 이보다 적어요. 줄기와 뿌리에도 나뉘니까요.`,
       scene:S=>{ const n=[2,6,12][S.ar], lf=seq(n,i=>part("biochem4Leaf","l"+i,(i%4)*105-240,(Math.floor(i/4)-(Math.ceil(n/4)-1)/2)*95,{w:90,d:66,h:8,delay:i*20})), st=part("bar","sg",240,0,{w:84,d:84,h:Math.min(190,Math.log10(sugar(S))*45),m:"card",grow:1}); return {B:[...lf,st],L:[above(st,kg(sugar(S)),{tone:"sun"}),{id:"ar",x:-135,y:(Math.ceil(n/4)-1)/2*95+40,z:0,dy:34,text:AREA[S.ar][0],tone:"mute"}],V:[[-280,-140,0],[-280,140,0],[240,0,200]]}; }}
    ]};
})();

const FERMENT=(()=>{
  const mol=(id,cx,cy,nc,o={})=>{ const r=o.r||12; return part("biochem4Mol",id,cx,cy,{nc,w:r*2*(nc+(o.ph||0)),d:r*2,h:r*2,...o}); };
  const ORDER=["포도당을 쪼개며 NAD⁺가 NADH가 돼요","NADH가 전자를 피루브산에 넘겨요","NAD⁺가 돌아와 또 쪼개요"];
  const FOOD=[["빵","효모","이산화탄소가 반죽을 부풀려요. 알코올은 구우며 거의 날아가요.","card","yeast"],["요구르트","젖산균","젖산이 우유를 시게 하고 굳혀요.","white","rod"],["김치","젖산균","젖산이 새콤하게, CO₂가 톡 쏘게 해요.","bad","rod"],["술","효모","에탄올이 남는 음료예요. 어른만 마셔요.","violet","yeast"]];
  const co2L=g=>g/180*2*24.9;
  const RUN=[["걷기","산소로 거의 다 처리해요. 젖산은 조금 생기고 바로 쓰여요.",1],["가볍게 달리기","젖산이 조금 늘어요. 만드는 만큼 치워서 쌓이지 않아요.",3],["전력 질주","ATP가 급해서 발효가 확 늘고 핏속 젖산이 쌓여요.",10]];
  const nad=S=>Math.max(0,4-2*S.fed);
  return {id:"fermentation",title:"산소가 없을 때의 길",sub:"발효는 NAD⁺를 되돌려 포도당 쪼개기가 멈추지 않게 해요.",legend:EX,key:"발효 젖산 에탄올 효모 NAD 빵 반죽",
    init:()=>({step:0,way:0,ord:0,miss:0,fer:0,fed:0,sg:5,run:0,q:-1,food:0,g:1}),
    enter:S=>{ S.ord=0; S.miss=0; S.fed=0; S.q=-1; },
    changed:(S,k)=>{ if(k==="fer") S.fed=0; },
    acts:{o0:S=>{ S.miss=S.ord===0?0:1; if(S.ord===0) S.ord=1; },o1:S=>{ S.miss=S.ord===1?0:1; if(S.ord===1) S.ord=2; },o2:S=>{ S.miss=S.ord===2?0:1; if(S.ord===2) S.ord=3; },again:S=>{ S.ord=0; S.miss=0; S.fed=0; },feed:S=>{ if(S.fer||nad(S)) S.fed=Math.min(8,S.fed+1); }},
    goals:[["두 갈래 고르기",0],["발효의 목적",1],["NAD⁺가 바닥나면",2],["빵이 부푸는 양",3],["근육의 젖산",4],["발효 음식 짝짓기",5],["탄소 장부",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["남는 것",S.way?"에탄올 + CO₂":"젖산",1]];
      if(s===1) return [["맞춘 순서",S.ord+" / 3",1]];
      if(s===2) return [["남은 NAD⁺",(S.fer?4:nad(S))+"개",1],["쪼갠 포도당",S.fed+"개",0]];
      if(s===3) return [["당",S.sg+"g",0],["CO₂ 부피",co2L(S.sg).toFixed(1)+"L",1]];
      if(s===4) return [["운동",RUN[S.run][0],0],["젖산 생기는 정도",["적음","보통","많음"][S.run],1]];
      if(s===5) return [["음식",FOOD[S.food][0],0],["일꾼",FOOD[S.food][1],1]];
      return [["포도당",S.g+"개",0],["ATP(순이익)",2*S.g+"개",1]]; },
    steps:[
      {n:"두 갈래",k:"직접 해보기",h:"피루브산은 어디로 갈까요?",legend:"구슬은 탄소예요.",
       b:`<p>산소가 없으면 포도당을 쪼갠 <b>피루브산</b>(3탄소)이 다른 길로 가요. 길을 골라 보세요.</p>`,
       c:S=>ctl(picks("누구의 길","way",["우리 근육","효모"],S.way))+`<p>${S.way?"CO₂ 하나를 떼고 2탄소 <b>에탄올</b>이 돼요.":"탄소를 버리지 않고 3탄소 <b>젖산</b>이 돼요."}</p>`,
       r:`산소 없이 당을 쪼개 ATP를 얻는 이 방식을 <b>발효</b>라고 해요.`,
       scene:S=>{ const py=mol("py",-200,0,3,{r:17,col:"green"}), a=S.way?mol("pd",160,-80,2,{r:17,col:"violet"}):mol("pd",160,0,3,{r:17,col:"bad"}), c=mol("co",160,100,1,{r:17,col:"off"}), who=S.way?part("biochem4Dough","who",-10,-140,{w:90,d:80,h:80,cell:"yeast",col:"sun"}):part("person","who",-10,-130,{w:44,d:44,h:84,m:"acc"}); return {B:[py,a,who,...(S.way?[c]:[])],L:[under(py,"피루브산"),above(a,S.way?"에탄올":"젖산",{tone:"sun"}),above(who,S.way?"효모":"근육"),...(S.way?[under(c,"CO₂")]:[])],W:[{...link(py,a,{at:-30}),flow:go2(1.4)},...(S.way?[{...link(py,c,{at:-30}),flow:go2(1.4,"green",1)}]:[])],V:[[-260,-160,0],[240,130,0]]}; }},
      {n:"순서 맞추기",k:"직접 해보기",h:"발효는 왜 할까요?",
       b:`<p>발효에서는 ATP가 더 안 생겨요. 그런데 왜 할까요? 일어나는 순서대로 눌러 보세요.</p>`,
       c:S=>ctl([1,2,0].map(i=>act("o"+i,(S.ord>i?`${i+1}. `:"")+ORDER[i],S.ord>i)).join("")+act("again","처음부터",1))+`<p>${S.ord===3?"맞아요! 목적은 <b>NAD⁺를 다시 만드는 것</b>이에요.":S.miss?"아직 그 차례가 아니에요.":"첫 번째는 무엇일까요?"}</p>`,
       scene:S=>{ const P3=[[-190,60],[0,-110],[190,60]], B=P3.map(([x,y],i)=>part(i===1?"chip":"hub","s"+i,x,y,{w:100,d:90,h:i===1?36:44,m:S.ord>i?["acc","green","violet"][i]:"off",icon:["split","bolt","loop"][i],c:"#fff"})); return {B,L:B.map((b,i)=>under(b,S.ord>i?["쪼개기","전자 넘기기","NAD⁺ 되찾기"][i]:"?",{tone:S.ord>i?"sun":"mute"})),W:[[0,1],[1,2],[2,0]].map(([a,b],i)=>({...link(B[a],B[b],{turn:i===0?"y":i===1?"x":undefined}),flow:S.ord===3?go2(1.6,"sun",2):null}))}; }},
      {n:"바닥나면",k:"직접 해보기",h:"NAD⁺가 떨어지면 멈춰요",legend:"NAD⁺가 4개뿐인 작은 모형이에요.",
       b:`<p><b>NAD⁺</b>는 전자를 싣는 빈 수레예요. 포도당 하나를 쪼갤 때 <b>2개</b>가 차요(NADH). 비우지 않으면요?</p>`,
       c:S=>ctl(picks("발효","fer",["꺼짐","켜짐"],S.fer)+GAP+act("feed","포도당 넣기")+act("again","처음부터",1))+`<p>${S.fer?"발효가 수레를 바로 비워서 <b>계속</b> 쪼갤 수 있어요.":nad(S)?"수레가 차고 있어요.":"빈 수레가 없어요. <b>쪼개기가 멈췄어요.</b>"}</p>`,
       r:`세포의 NAD⁺는 양이 적어서, 되돌리지 못하면 금세 ATP가 끊겨요.`,
       scene:S=>{ const free=S.fer?4:nad(S), gl=mol("gl",-250,0,6,{r:11,col:"card"}), h=part("hub","hb",-60,0,{w:110,d:96,h:44,m:free?"acc":"off",st:free?"ok":"bad"}), C=seq(4,i=>part("pack","n"+i,120+(i%2)*90,(Math.floor(i/2)-.5)*90,{w:62,d:44,h:38,m:i<free?"green":"bad",text:i<free?"NAD⁺":"NADH",fs:13})); return {B:[gl,h,...C],L:[under(gl,"포도당"),under(h,free?"쪼개는 곳":"멈춤",{tone:free?"mute":"bad"}),above(C[0],`빈 수레 ${free}개`,{tone:free?"ok":"bad"})],W:[{...link(gl,h),tone:free?"road":"cut",flow:free&&S.fed?go2(1.3):null}],V:[[260,100,0],[-60,-90,0]]}; }},
      {n:"빵 부풀기",k:"직접 해보기",h:"효모의 CO₂가 빵을 부풀려요",legend:"30℃, 1기압에서 당이 모두 발효된다고 본 계산이에요.",
       b:`<p>반죽 속 효모가 당(포도당)을 먹으면 <b>CO₂</b>가 나와요. 먹은 양을 바꿔 부피를 봐요.</p>`,
       c:S=>ctl(range("효모가 먹은 당","sg",S.sg,1,10,1,S.sg+"g","1g","10g"))+`<p>${S.sg}g ÷ 180 × 2 = CO₂ ${(S.sg/90).toFixed(3)}몰, 약 <b>${co2L(S.sg).toFixed(1)}L</b>예요.</p>`,
       r:`일부는 새거나 녹아서 빵이 꼭 이만큼 커지지는 않아요. 구우면 기체가 더 부풀어요.`,
       scene:S=>{ const d=part("biochem4Dough","dg",-40,0,{w:180,d:160,h:150,rise:S.sg/10,nb:S.sg*2}), y=part("biochem4Dough","ys",-260,0,{w:90,d:80,h:80,cell:"yeast",col:"sun"}), b=part("bar","co",210,0,{h:co2L(S.sg)*55,m:"steel",grow:1}); return {B:[y,d,b],L:[under(y,"효모"),under(d,"반죽"),above(b,`CO₂ ${co2L(S.sg).toFixed(1)}L`,{tone:"sun"})],W:[{...link(y,d),flow:go2(1.4)}],V:[[-40,0,200],[210,0,160]]}; }},
      {n:"근육 젖산",k:"직접 해보기",h:"근육은 언제 젖산을 만들까",legend:"막대는 젖산이 생기는 정도를 견준 예시예요.",
       b:`<p>근육은 산소가 있어도 젖산을 조금 만들어요. 운동이 세지면 달라져요.</p>`,
       c:S=>ctl(picks("운동","run",RUN.map(r=>r[0]),S.run)+picks("다음 날 뻐근한 건 젖산 때문?","q",["맞아요","아니에요"],S.q))+`<p>${S.q<0?RUN[S.run][1]:S.q?"정답! 젖산은 보통 한두 시간 안에 치워져요. 뻐근함은 근육의 작은 손상과 염증 탓이 커요.":"아니에요. 젖산은 보통 한두 시간이면 치워져요."}</p>`,
       r:`젖산은 버리는 찌꺼기가 아니에요. 심장이 태우거나 간이 다시 포도당으로 만들어요.`,
       scene:S=>{ const v=RUN[S.run][2], m=part("person","me",-250,0,{w:50,d:50,h:110,m:["green","sun","bad"][S.run]}), b=part("bar","la",-40,0,{h:v*17,m:"bad",grow:1}), lv=part("tower","lv",200,0,{w:96,d:86,h:96,m:"sun"}); return {B:[m,b,lv],L:[under(m,RUN[S.run][0]),above(b,"젖산",{tone:"bad"}),under(lv,"간·심장이 써요")],W:[{...link(m,b),flow:go2(2.2-S.run*.6,"sun",S.run+1)},{...link(b,lv),flow:go2(2,"green",2)}],V:[[-40,0,200]]}; }},
      {n:"발효 음식",k:"직접 해보기",h:"어떤 일꾼이 만들까요?",legend:"대표적인 일꾼만 그렸어요.",
       b:`<p>발효 음식마다 일하는 미생물과 남기는 것이 달라요. 하나씩 눌러 견줘 보세요.</p>`,
       c:S=>ctl(picks("음식","food",FOOD.map(f=>f[0]),S.food))+`<p><b>${FOOD[S.food][1]}</b>이 일해요. ${FOOD[S.food][2]}</p>`,
       r:`요리 앱의 발효 음식 이야기와 이어져요. 여기서는 어떤 반응인지만 봐요.`,
       scene:S=>{ const [nm,who,,col,kind]=FOOD[S.food], f=S.food===0?part("biochem4Dough","f0",150,0,{w:160,d:140,h:120,rise:.8,nb:10}):part(S.food===3?"bucket":"db","f"+S.food,150,0,S.food===3?{w:100,d:100,h:130,n:6,max:10}:{m:col,h:96,n:1}), c=seq(3,i=>part("biochem4Dough","m"+i,-200+(i%2)*40,(i-1)*110,{w:80,d:70,h:70,cell:kind,col:kind==="rod"?"teal":"sun"})); return {B:[...c,f],L:[above(c[0],who,{tone:"sun"}),under(f,nm)],W:[{...link(c[1],f),flow:go2(1.4,S.food===1?"sun":"green",3)}]}; }},
      {n:"탄소 장부",k:"직접 해보기",h:"탄소는 하나도 안 사라져요",legend:"구슬은 탄소예요. ATP는 순이익이에요.",
       b:`<p>효모의 발효는 <b>포도당 → 에탄올 2 + CO₂ 2</b>예요. 근육은 <b>포도당 → 젖산 2</b>예요.</p>`,
       c:S=>ctl(range("포도당","g",S.g,1,4,1,S.g+"개","1개","4개")+picks("길","way",["젖산","에탄올"],S.way))+`<p>${6*S.g} = ${S.way?`에탄올 ${4*S.g} + CO₂ ${2*S.g}`:`젖산 ${6*S.g}`}. ATP는 어느 길이든 <b>${2*S.g}개</b>예요.</p>`,
       scene:S=>{ const y=i=>(i-(S.g-1)/2)*80, G=seq(S.g,i=>mol("g"+i,-200,y(i),6,{r:10,col:"card"})), A=seq(2*S.g,i=>mol("a"+i,30+(i%2)*(S.way?80:100),y(Math.floor(i/2)),S.way?2:3,{r:10,col:S.way?"violet":"bad"})), C=S.way?seq(2*S.g,i=>mol("c"+i,230+(i%2)*40,y(Math.floor(i/2)),1,{r:13,col:"off"})):[]; return {B:[...G,...A,...C],L:[above(G[0],`포도당 ${S.g}`,{dy:-34}),above(A[0],`${S.way?"에탄올":"젖산"} ${2*S.g}`,{tone:"sun",dy:-34}),...(C.length?[above(C[1],`CO₂ ${2*S.g}`,{dy:-34})]:[])],V:[[-260,-150,0],[290,150,0]]}; }}
    ]};
})();

const ANAEROBE=(()=>{
  const mol=(id,cx,cy,nc,o={})=>{ const r=o.r||12; return part("biochem4Mol",id,cx,cy,{nc,w:r*2*nc,d:r*2,h:r*2,...o}); };
  const YES=[30,32], FUEL=[["젖산 발효",4.5,"bad"],["당 호흡",2.8,"acc"],["지방 호흡",1.4,"sun"]];
  const LEFT=[["에탄올",1367],["젖산",1344]], left=i=>2*LEFT[i][1]/2870;
  const BUG=[["효모","에탄올 + CO₂","발효","yeast","sun"],["젖산균","젖산","발효","rod","teal"],["프로피온산균","프로피온산 + CO₂","발효 (치즈 구멍)","rod","card"],["메테인 생성균","메테인","산소 없는 다른 호흡","rod","green"],["황산염 환원균","황화수소","황산염으로 하는 호흡","rod","violet"]];
  const CASE=[["100m 전력 질주",0],["효모 반죽이 부풂",1],["햇빛 받는 잎이 O₂를 냄",2],["천천히 오래 걷기",3],["익힌 달걀이 굳음",4]];
  const ANS=["젖산 발효","에탄올 발효","명반응","산소 호흡","단백질 변성"];
  return {id:"aerobic-vs-fermentation",title:"숨 쉬는 길 vs 발효",sub:"같은 포도당이라도 길에 따라 ATP 수가 크게 달라요.",legend:SIM,key:"산소 호흡 발효 ATP 비교 효모 파스퇴르 효과",
    init:()=>({step:0,c:0,g:10,need:300,dm:2,air:1,pr:0,bug:0,cs:0,an:-1}),
    enter:S=>{ S.an=-1; },
    changed:(S,k)=>{ if(k==="cs") S.an=-1; },
    goals:[["ATP 나란히 비교",0],["포도당 양에 따라",1],["같은 ATP에 드는 포도당",2],["빠르기와 효율",3],["효모의 스위치",4],["남은 에너지 찾기",5],["미생물의 여러 길",6],["앱 전체 되짚기",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["호흡",YES[S.c]+"개",0],["발효","2개",1],["차이",num1(YES[S.c]/2)+"배",0]];
      if(s===1) return [["호흡 ATP",num(S.g*YES[S.c])+"개",0],["발효 ATP",num(S.g*2)+"개",1]];
      if(s===2) return [["호흡에 드는 포도당",num1(S.need/30)+"개",0],["발효에 드는 포도당",num(S.need/2)+"개",1]];
      if(s===3) return [["필요한 속도",S.dm.toFixed(1),0],["따라가는 길",FUEL.filter(f=>f[1]>=S.dm).length+"가지",1]];
      if(s===4) return [["산소",S.air?"있음":"없음",0],["ATP 300개에 포도당",S.air?"10개":"150개",1]];
      if(s===5) return [["산물에 남은 에너지",Math.round(left(S.pr)*100)+"%",1]];
      if(s===6) return [["남기는 것",BUG[S.bug][1],1]];
      return [["상황",CASE[S.cs][0],0],["판정",S.an<0?"골라 보세요":S.an===CASE[S.cs][1]?"맞아요":"아니에요",1]]; },
    steps:[
      {n:"나란히",k:"직접 해보기",h:"포도당 하나에 ATP 몇 개?",legend:"3장에서 센 어림값이에요. 교과서마다 달라요.",
       b:`<p>산소로 끝까지 태우면 약 <b>30~32개</b>, 발효는 <b>2개</b>예요. 기둥으로 견줘 보세요.</p>`,
       c:S=>ctl(picks("호흡의 ATP 값","c",YES.map(v=>v+"개"),S.c))+`<p>${YES[S.c]} ÷ 2 = <b>${YES[S.c]/2}배</b> 차이예요.</p>`,
       r:`전자를 산소까지 내려보내야 H⁺를 많이 퍼낼 수 있어요. 발효는 그 길을 안 써요.`,
       scene:S=>{ const a=part("bar","r",-100,0,{w:110,d:100,h:YES[S.c]*6,m:"acc",grow:1}), b=part("bar","f",110,0,{w:110,d:100,h:12,m:"bad",grow:1}), gl=mol("gl",-300,0,6,{r:11,col:"card"}); return {B:[gl,a,b],L:[under(gl,"포도당 1개"),above(a,`호흡 ${YES[S.c]}`),above(b,"발효 2",{tone:"bad"})],V:[[0,0,230]]}; }},
      {n:"양 바꾸기",k:"직접 해보기",h:"포도당이 많아지면요?",
       b:`<p>슬라이더로 포도당 양을 바꿔 봐요. 두 길의 ATP가 어떻게 벌어지는지 보세요.</p>`,
       c:S=>ctl(range("포도당","g",S.g,1,100,1,S.g+"개","1개","100개"))+table(["길","계산","ATP"],[["호흡",`${S.g} × ${YES[S.c]}`,num(S.g*YES[S.c])],["발효",`${S.g} × 2`,num(S.g*2)]]),
       r:`포도당이 몇 개든 비율은 같아요. 벌어지는 건 개수의 차이예요.`,
       scene:S=>{ const k=190/(100*YES[S.c]), a=part("bar","r",-30,0,{w:110,d:100,h:S.g*YES[S.c]*k+3,m:"acc",grow:1}), b=part("bar","f",170,0,{w:110,d:100,h:S.g*2*k+3,m:"bad",grow:1}), n=Math.ceil(S.g/10), P3=seq(n,i=>part("pack","gp"+i,-280+(i%2)*60,(Math.floor(i/2)-(Math.ceil(n/2)-1)/2)*56,{w:40,d:40,h:30})); return {B:[...P3,a,b],L:[{id:"pk",x:-250,y:(Math.ceil(n/2)-1)/2*56+36,z:0,dy:30,text:`포도당 ${S.g}개`,tone:"mute"},above(a,`호흡 ${num(S.g*YES[S.c])}`),above(b,`발효 ${num(S.g*2)}`,{tone:"bad"})],V:[[-280,-140,0],[-280,140,0],[0,0,220]]}; }},
      {n:"같은 ATP",k:"직접 해보기",h:"같은 ATP를 얻으려면?",
       b:`<p>거꾸로 물어봐요. 원하는 ATP를 정하면 두 길에 <b>포도당</b>이 얼마나 들까요? (호흡 30개 기준)</p>`,
       c:S=>ctl(range("필요한 ATP","need",S.need,60,600,60,S.need+"개","60개","600개"))+`<p>호흡은 ${S.need} ÷ 30 = <b>${S.need/30}개</b>, 발효는 ${S.need} ÷ 2 = <b>${S.need/2}개</b>예요. 발효가 15배 더 들어요.</p>`,
       r:`산소 없이 사는 미생물은 당을 빠르게 많이 먹어 치워요.`,
       scene:S=>{ const a=S.need/30, b=S.need/2, A=seq(Math.ceil(a/2),i=>part("pack","a"+i,-270+(i%2)*46,(Math.floor(i/2)-2)*46,{w:36,d:36,h:26,m:"acc"})), B=seq(Math.ceil(b/10),i=>part("pack","b"+i,20+(i%6)*52,(Math.floor(i/6)-2)*52,{w:40,d:40,h:30,m:"bad"})); return {B:[...A,...B],L:[above(A[0],`호흡 ${a}개`,{dy:-40}),above(B[0],`발효 ${b}개`,{tone:"bad",dy:-40}),{id:"u",x:150,y:135,z:0,dy:36,text:"상자 하나에 10개",tone:"mute"},{id:"u2",x:-250,y:40,z:0,dy:52,text:"상자 하나에 2개",tone:"mute"}],V:[[-270,-120,0],[280,150,0]]}; }},
      {n:"빠르기",k:"직접 해보기",h:"아끼는 길과 빠른 길",legend:"근육의 최대 ATP 공급 속도 어림값(mmol/kg 마른 근육/초)이에요.",
       b:`<p>발효는 포도당을 헤프게 쓰지만 ATP를 <b>빨리</b> 내요. 필요한 속도를 올려 보세요.</p>`,
       c:S=>ctl(range("필요한 ATP 속도","dm",S.dm,1,5,.5,S.dm.toFixed(1),"걷기","전력 질주"))+`<p>${S.dm<=1.4?"세 길 모두 따라가요. 지방을 아낌없이 써요.":S.dm<=2.8?"지방만으로는 모자라요. 당을 태워요.":S.dm<=4.5?"산소 호흡만으로는 늦어요. <b>발효</b>가 거들어요.":"발효로도 모자라요. 아주 잠깐은 크레아틴 인산이 메워요."}</p>`,
       r:`실제 몸은 세 길을 한꺼번에 써요. 세기에 따라 몫이 달라져요.`,
       scene:S=>{ const B=FUEL.map(([t,v,m],i)=>part("bar","u"+i,-160+i*160,0,{w:90,d:84,h:v*40,m:v>=S.dm?m:"off",grow:1})), ln=part("bar","dm",300,0,{w:44,d:44,h:S.dm*40,m:"violet",grow:1}); return {B:[...B,ln],L:[...B.map((b,i)=>above(b,`${FUEL[i][0]} ${FUEL[i][1]}`,{tone:FUEL[i][1]>=S.dm?"sun":"mute"})),under(ln,`필요 ${S.dm.toFixed(1)}`,{tone:"sun"})],V:[[0,0,240]]}; }},
      {n:"효모 스위치",k:"직접 해보기",h:"효모는 길을 바꿔 타요",legend:"ATP 300개를 만드는 모형이에요. 당이 적을 때로 봐요.",
       b:`<p>효모는 산소가 있으면 숨을 쉬고, 없으면 발효해요. 스위치를 눌러 포도당 쓰는 양을 보세요.</p>`,
       c:S=>ctl(picks("산소","air",["없음","있음"],S.air))+`<p>${S.air?"숨을 쉬어 포도당 <b>10개</b>면 돼요. CO₂와 물이 남아요.":"발효해서 포도당 <b>150개</b>를 써요. 에탄올과 CO₂가 남아요."}</p>`,
       r:`산소가 생기면 당을 덜 쓰는 걸 파스퇴르 효과라고 해요. 당이 아주 많으면 산소가 있어도 발효하기도 해요.`,
       scene:S=>{ const y=part("biochem4Dough","y",0,0,{w:140,d:120,h:130,cell:"yeast",col:S.air?"sun":"violet"}), gl=part("bar","gl",-220,0,{h:S.air?14:180,m:"card",grow:1}), a=mol("o1",220,-90,S.air?3:2,{r:16,col:S.air?"off":"violet"}), b=mol("o2",220,90,S.air?1:1,{r:20,col:S.air?"acc":"off",tag:S.air?"H₂O":""}), o=mol("air",0,-160,2,{r:17,col:S.air?"bad":"off",tag:"O"}); return {B:[gl,y,a,b,o],L:[above(gl,`포도당 ${S.air?10:150}개`,{tone:"sun"}),under(y,"효모"),above(o,S.air?"산소 있음":"산소 없음",{tone:S.air?"ok":"mute"}),above(a,S.air?"CO₂":"에탄올"),under(b,S.air?"물":"CO₂")],W:[{...link(gl,y),flow:go2(1.3,"sun",S.air?1:5)},{...link(y,a,{at:110}),arrow:1},{...link(y,b,{at:110}),arrow:1},{...link(o,y),tone:S.air?"road":"cut",flow:S.air?go2(1,"acc",2):null}],V:[[-220,0,200]]}; }},
      {n:"남은 에너지",k:"직접 해보기",h:"버린 게 아니라 남긴 거예요",legend:"태울 때 나오는 열로 견준 어림이에요.",
       b:`<p>발효가 ATP를 적게 얻는 까닭은 산물에 에너지가 <b>아직 남아</b> 있어서예요. 산물을 골라 보세요.</p>`,
       c:S=>ctl(picks("남은 산물","pr",LEFT.map(l=>l[0]),S.pr))+`<p>2 × ${LEFT[S.pr][1].toLocaleString("ko-KR")} = ${num(2*LEFT[S.pr][1])}kJ. 포도당 2,870kJ의 <b>${Math.round(left(S.pr)*100)}%</b>예요.</p>`,
       r:`그래서 에탄올은 연료로 탈 수 있고, 젖산은 간이 다시 써요.`,
       scene:S=>{ const a=part("bar","gl",-150,0,{w:100,d:90,h:200,m:"card",grow:1}), b=part("bar","pr",80,0,{w:100,d:90,h:200*left(S.pr),m:S.pr?"bad":"violet",grow:1}), m=mol("m",260,0,S.pr?3:2,{r:14,col:S.pr?"bad":"violet"}); return {B:[a,b,m],L:[above(a,"포도당 2,870kJ",{tone:"sun"}),above(b,`${LEFT[S.pr][0]} 2개 ${num(2*LEFT[S.pr][1])}kJ`),under(m,LEFT[S.pr][0])],V:[[0,0,240]]}; }},
      {n:"여러 길",k:"직접 해보기",h:"미생물은 길이 더 많아요",legend:"대표 예만 골랐어요.",
       b:`<p>산소 대신 다른 것에 전자를 주는 미생물도 있어요. 이건 발효가 아니라 <b>무산소 호흡</b>이에요.</p>`,
       c:S=>ctl(picks("미생물","bug",BUG.map(b=>b[0]),S.bug))+`<p><b>${BUG[S.bug][1]}</b>을 남겨요. 갈래는 ${BUG[S.bug][2]}이에요.</p>`,
       r:`소의 위 속 메테인 생성균은 산소 대신 CO₂에 전자를 줘요.`,
       scene:S=>{ const B=BUG.map((b,i)=>part("biochem4Dough","bg"+i,(i-2)*135,0,{w:80,d:70,h:i===S.bug?100:66,cell:b[3],col:i===S.bug?b[4]:"off"})); return {B,L:[...B.map((b,i)=>(i%2?under:above)(b,BUG[i][0],{tone:i===S.bug?"sun":"mute"}))],V:[[-270,0,160],[270,0,0]]}; }},
      {n:"되짚기",k:"직접 해보기",h:"어떤 일이 벌어진 걸까요?",legend:"앱 전체를 한 번에 되짚어요.",
       b:`<p>상황을 고르고, 그때 몸이나 잎에서 주로 일어나는 일을 짝지어 보세요.</p>`,
       c:S=>ctl(picks("상황","cs",CASE.map((c,i)=>`${i+1}`),S.cs)+`<p><b>${CASE[S.cs][0]}</b></p>`+picks("주로 일어나는 일","an",ANS,S.an))+`<p>${S.an<0?"하나를 골라요.":S.an===CASE[S.cs][1]?"맞아요! 다음 상황도 해 보세요.":"다시 생각해 봐요. 산소와 빛이 있는지 따져 봐요."}</p>`,
       scene:S=>{ const k=CASE[S.cs][1], ok=S.an===k, a=[()=>part("person","a0",-150,0,{w:54,d:54,h:120,m:"bad"}),()=>part("biochem4Dough","a1",-150,0,{w:160,d:140,h:120,rise:.8,nb:12}),()=>part("biochem4Leaf","a2",-150,0,{w:220,d:150}),()=>part("person","a3",-150,0,{w:54,d:54,h:120,m:"green"}),()=>part("db","a4",-150,0,{w:110,d:110,h:60,n:1,m:"white"})][S.cs](), b=part("chip","ans",170,0,{w:110,d:110,m:ok?"green":"off",icon:ok?"check":"search",c:"#fff"}); return {B:[a,b],L:[under(a,CASE[S.cs][0]),above(b,ok?ANS[k]:"?",{tone:ok?"ok":"mute"})],W:[{...link(a,b),flow:ok?go2(1.3,"green",3):null}]}; }}
    ]};
})();
