"use strict";
/* ═════════ 4장 패시브 하우스와 피난 ═════════ */

/* 새 부품 1: 박공지붕 집. 앞면에 문, 창, 콘센트, 오른쪽 면에 배관 구멍
   leak 새는 정도(0~1), mark 짚은 곳, seal 막은 곳 [창틀,문틀,콘센트,배관,벽], fan 시험 팬, smoke 시험 연기,
   thick 두꺼운 단열, triple 삼중창, vent 열회수 장치, sunny 햇빛 */
ART.archenv4House=(w,d,h,o)=>{
  const H=h*.64, wall=["#f6ead2","#ead7b2","#d3bd92"], glass=o.triple?"#9fd0f5":"#c9e6fa";
  let s=cube(0,0,0,w,d,H,o.thick?["#f8dfa0","#efc766","#cfa344"]:wall);
  s+=pg([[0,0,H],[w,0,H],[w,d/2,h],[0,d/2,h]],"#8b4f43")+pg([[0,d,H],[w,d,H],[w,d/2,h],[0,d/2,h]],"#b8695a")+pg([[w,0,H],[w,d,H],[w,d/2,h]],o.thick?"#cfa344":"#d3bd92");
  if(o.thick) s+=line([[5,d,5],[w-5,d,5],[w-5,d,H-5],[5,d,H-5],[5,d,5]],"#a97c1e",2,'stroke-dasharray="6 5"');
  s+=onF(w*.09,0,w*.2,H*.72,d,"#8a6240",'class="k"')+onF(w*.255,H*.34,w*.016,H*.07,d,"#f1d27a");
  s+=onF(w*.5,H*.3,w*.36,H*.46,d,glass,'class="k"')+line([[w*.68,d,H*.3],[w*.68,d,H*.76]],"#fff",3);
  if(o.triple) s+=line([[w*.52,d,H*.34],[w*.84,d,H*.34],[w*.84,d,H*.72],[w*.52,d,H*.72],[w*.52,d,H*.34]],"#fff",2);
  s+=onF(w*.36,H*.14,w*.065,H*.13,d,"#fff",'class="k"')+onF(w*.374,H*.19,w*.01,H*.04,d,"#35445f")+onF(w*.401,H*.19,w*.01,H*.04,d,"#35445f");
  s+=onR(d*.2,H*.66,d*.12,H*.14,w,"#5b6c8a",'class="k"');
  const F=(a,b,c,e)=>[[a,d,c],[a+b,d,c],[a+b,d,c+e],[a,d,c+e],[a,d,c]];
  const R=(a,b,c,e)=>[[w,a,c],[w,a+b,c],[w,a+b,c+e],[w,a,c+e],[w,a,c]];
  const spot=[F(w*.485,w*.39,H*.27,H*.52),F(w*.075,w*.23,1,H*.75),F(w*.345,w*.095,H*.11,H*.19),R(d*.17,d*.18,H*.62,H*.22),R(d*.5,d*.3,H*.25,H*.3)];
  const at=[[w*.6,d,H*.79],[w*.12,d,H*.74],[w*.39,d,H*.29],[w,d*.26,H*.82],[w,d*.65,H*.55]];
  spot.forEach((q,i)=>{
    if(o.seal?.[i]) s+=line(q,"#3b8152",5);
    else if(o.mark?.[i]) s+=line(q,i===4?"#8a99ad":"var(--bad)",4,'stroke-dasharray="7 5"');
    if(o.leak>0&&i<4&&!o.seal?.[i]){ const [x,y,z]=at[i], n=Math.ceil(o.leak*3); for(let k=0;k<n;k++){ const zz=z-k*9; s+=i===3?line([[x+34,y,zz+4],[x+22,y,zz-1],[x+12,y,zz+3],[x+2,y,zz]],"#3f8fe0",2.6):line([[x,y+34,zz+4],[x,y+22,zz-1],[x,y+12,zz+3],[x,y+2,zz]],"#3f8fe0",2.6); } }
    if(o.smoke&&i<4&&!o.seal?.[i]){ const [x,y,z]=at[i]; for(let k=1;k<4;k++){ const [a,b]=P(i===3?x+k*13:x,i===3?y:y+k*13,z+k*7); s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${3+k*2.4}" style="fill:rgba(130,140,155,.55)"/>`; } }
  });
  if(o.fan){ s+=onF(w*.09,0,w*.2,H*.72,d,"#d6503f",'class="k"'); const [a,b]=P(w*.19,d,H*.3); s+=`<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="17" ry="19" style="fill:#dfe6ee;stroke:#24304a;stroke-width:2.5"/>`+line([[w*.19-13,d,H*.24],[w*.19+13,d,H*.36]],"#35445f",5)+line([[w*.19,d,H*.46],[w*.19,d,H*.14]],"#35445f",5); }
  if(o.vent) s+=cube(w*.34,d*.62,H+8,w*.26,d*.2,26,MAT.teal)+ico("loop","F",w*.47,d*.82,H+21,19,"#fff",2.6);
  if(o.sunny){ const [a,b]=P(-4,d+30,h*.95); s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="17" style="fill:var(--sun)"/>`; for(let k=0;k<3;k++) s+=line([[w*.08+k*16,d+26,h*.82-k*7],[w*.5+k*24,d+2,H*.72]],"var(--sun-d)",2.2,'stroke-dasharray="5 6"'); }
  return s;
};
SIZE.archenv4House=[200,140,180];

/* 새 부품 2: 앞이 트인 방. 연기층(low 아랫면 높이 0~1), 눈높이 선(eye 0~1), 감지기(bell), 사람(folk), 불(fire),
   문 모드(gate: 1 밖으로, 2 안으로 여는 문. jam이면 막혀요) */
ART.archenv4Room=(w,d,h,o)=>{
  let s=cube(0,0,-8,w,d,8,MAT.steel);
  if(o.gate){
    const X=w*.56, y0=d*.36, y1=d*.64, dw=y1-y0, a=o.jam?.0:1.15, sx=o.gate===1?1:-1, ex=X+sx*Math.sin(a)*dw, ey=y0+Math.cos(a)*dw;
    s+=cube(X-6,0,0,12,y0,44,MAT.white);
    const leaf=pg([[X,y0,0],[ex,ey,0],[ex,ey,h*.82],[X,y0,h*.82]],o.jam?"var(--bad)":"#a5764e"), near=cube(X-6,y1,0,12,d-y1,44,MAT.white);
    const folk=[]; for(let i=0;i<(o.folk||0);i++) folk.push([X-24-(i%5)*22,d*.5+((Math.floor(i/5)%5)-2)*20*(i%2?1:-1)*.8+(i%3)*3]);
    const men=folk.sort((p,q)=>p[0]+p[1]-q[0]-q[1]).map(([x,y])=>man(x,y,0,38,o.jam?"bad":"acc")).join("");
    s+=line([[X,y0,h*.86],[X,y1,h*.86]],"#3b8152",9)+(sx<0?leaf+men:men+leaf)+near;
    if(o.jam) s+=ico("x","R",X+8,d*.5,h*.45,40,"#ff6b57",5);
    return s;
  }
  const E=h*(o.eye??0);
  s+=pg([[0,0,0],[0,d,0],[0,d,h],[0,0,h]],"#dbe5ef")+pg([[0,0,0],[w,0,0],[w,0,h],[0,0,h]],"#eef3f8");
  if(o.fire) s+=pg([[w*.8,d*.12,0],[w*.92,d*.12,0],[w*.86,d*.12,42]],"#ff7a3d")+pg([[w*.83,d*.13,0],[w*.89,d*.13,0],[w*.86,d*.13,24]],"#ffd34d");
  for(let i=0;i<(o.folk||0);i++) s+=man(w*(.2+.17*(i%4))+i*3,d*(.32+.2*Math.floor(i/4)+.04*(i%3)),0,h*.0+46,"acc");
  if(E) s+=line([[0,d,E],[0,0,E],[w,0,E]],"var(--bad)",2.4,'stroke-dasharray="8 6"');
  if(o.low!==undefined&&o.low<.995){ const z=h*Math.max(0,o.low), f="rgba(90,98,112,.42)"; s+=pg([[0,d,z],[w,d,z],[w,d,h],[0,d,h]],f)+pg([[w,0,z],[w,d,z],[w,d,h],[w,0,h]],f)+pg([[0,0,z],[w,0,z],[w,d,z],[0,d,z]],"rgba(70,78,92,.34)"); }
  s+=line([[0,d,0],[0,d,h],[0,0,h],[w,0,h],[w,0,0]],"var(--outline)",1.6);
  if(o.bell) s+=cyl(w*.24,d*.14,h-4,11,7,MAT.white)+disc(w*.24,d*.14,h+3,4,o.bell===2?LED.bad:LED.ok);
  return s;
};
SIZE.archenv4Room=[210,160,130];

/* 새 부품 3: 열교환기. 윗면에 두 공기 길이 엇갈려요 */
ART.archenv4Hx=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,MAT.steel)+onT(8,8,w-16,d-16,h,"#f4f7fb",'class="k"');
  for(let i=1;i<6;i++) s+=line([[8+i*(w-16)/6,10,h],[8+i*(w-16)/6,d-10,h]],"rgba(60,80,110,.25)",1.4);
  s+=line([[14,d-16,h],[w-14,16,h]],o.cold?"#3f8fe0":"#aab6c4",6)+line([[14,16,h],[w-14,d-16,h]],o.warm?"#e56a4a":"#aab6c4",6);
  return s+onF(w*.14,h*.2,w*.72,h*.6,d,"rgba(20,35,60,.12)",'class="k"')+ico("loop","F",w/2,d,h/2,h*.62,"#24304a",2.4);
};
SIZE.archenv4Hx=[130,110,54];

/* ───────── 1. 집의 틈새 ───────── */
const AIRTIGHT=(()=>{
  const V=250, GT=2700*24/1000, AREA=100;
  const loss=(a50,gt=GT)=>.33*V*(a50/20)*gt;           // 한 해 kWh, 평소 새는 양 = ACH50 ÷ 20 (어림)
  const SPOT=["창틀","문틀","콘센트","배관 구멍","벽 한가운데"], CUT=[2,1.5,1,1.5];
  const sealed=S=>8-S.seal.reduce((a,v,i)=>a+v*CUT[i],0);
  const house=(o,cx=0,cy=0,id="hs")=>part("archenv4House",id,cx,cy,o);
  const tg=(names,arr,pre)=>`<div class="picks">${names.map((t,i)=>`<button type="button" data-act="${pre}${i}" aria-pressed="${!!arr[i]}">${t}</button>`).join("")}</div>`;
  const acts={}; for(let i=0;i<5;i++) acts["m"+i]=S=>{ S.mark[i]=S.mark[i]?0:1; S.last=i; }; for(let i=0;i<4;i++) acts["s"+i]=S=>{ S.seal[i]=S.seal[i]?0:1; };
  const co2=S=>{ const q=V*S.a7/20+(S.fan?125:0); return 420+S.ppl*.018/q*1e6; };
  const HDD=[1800,2700,3600];
  return {id:"airtightness",title:"집의 틈새",sub:"눈에 잘 안 보이는 틈으로 데운 공기가 빠져나가요.",legend:EX,key:"기밀 틈새 바람 ACH50 블로어 도어 침기",acts,
    init:()=>({step:0,n:.5,type:0,mark:[0,0,0,0,0],last:-1,seal:[0,0,0,0],a6:3,reg:1,a7:.6,ppl:4,fan:0,test:0}),
    goals:[["틈새 바람이 가져가는 열",1],["ACH50 읽기",2],["새는 곳 찾고 막기",4],["줄어드는 난방 에너지",5],["꽉 막으면 환기하기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["겨울 틈새","찬 공기 들어옴",1]];
      if(s===1) return [["새는 공기",num(V*S.n)+"m³/시",0],["빠져나가는 열",num(.33*V*S.n*20)+"W",1]];
      if(s===2) return [["ACH50",[10,3,.6][S.type]+"회/시",1],["팬이 빼는 공기",num(V*[10,3,.6][S.type])+"m³/시",0]];
      if(s===3) return [["찾은 틈",S.mark.slice(0,4).filter(Boolean).length+" / 4곳",1]];
      if(s===4) return [["ACH50",num1(sealed(S))+"회/시",1],["틈새 난방 에너지",num(loss(sealed(S)))+"kWh",0]];
      if(s===5) return [["아끼는 에너지",num(loss(10,HDD[S.reg]*.024)-loss(S.a6,HDD[S.reg]*.024))+"kWh",1],["1m²마다",num((loss(10,HDD[S.reg]*.024)-loss(S.a6,HDD[S.reg]*.024))/AREA)+"kWh",0]];
      if(s===6) return [["이산화탄소",num(co2(S))+"ppm",1],["판정",co2(S)>1000?"환기 부족":"괜찮아요",co2(S)>1000?1:0]];
      return [["시험",S.test?"연기가 흔들려요":"준비",1]]; },
    steps:[
      {n:"틈새 바람",k:"개념",h:"지퍼가 벌어진 점퍼 같아요",
       b:`<p>두꺼운 점퍼도 지퍼가 벌어지면 추워요. 집도 창틀이나 배관 둘레 틈으로 <b>데운 공기</b>가 나가고 찬 공기가 들어와요.</p><p>틈새를 막아 두는 성질을 <b>기밀</b>이라고 해요.</p>`,
       r:`벽을 두껍게 단열해도 틈으로 공기가 지나가면 열이 함께 빠져나가요.`,
       scene:()=>{ const a=house({leak:1},0,0); return {B:[a],L:[above(a,"데운 공기가 새요",{tone:"bad"}),{id:"cold",x:-70,y:130,z:0,dy:20,text:"찬 바깥 공기",tone:"acc"}],V:[[0,130,0]]}; }},
      {n:"열 계산",k:"직접 해보기",h:"새는 공기가 가져가는 열",
       b:`<p>집 안 공기 250m³가 한 시간에 몇 번 새는지 바꿔 보세요. 안팎 온도 차는 20도예요.</p>`,
       c:S=>ctl(range("한 시간에 새는 횟수","n",S.n,.05,1,.05,S.n.toFixed(2)+"회","꽉 막음","숭숭 샘"))+`<p>0.33 × ${num(V*S.n)}m³ × 20도 = <b>${num(.33*V*S.n*20)}W</b>예요. 1,000W 전기난로 ${(.33*V*S.n*20/1000).toFixed(1)}대만큼 열이 나가요.</p>`,
       r:`0.33은 공기 1m³를 1도 데우는 데 드는 열(Wh)이에요.`,legend:SIM,
       scene:S=>{ const a=house({leak:S.n},-90,0), k=.33*V*S.n*20, b=part("bar","hb",180,0,{w:70,d:60,h:8+k/9,m:"sun"}); return {B:[a,b],L:[under(a,"우리 집"),above(b,num(k)+"W",{tone:"sun"}),under(b,"빠지는 열")],V:[[180,0,200]]}; }},
      {n:"ACH50",k:"직접 해보기",h:"압력을 걸어 틈을 재요",
       b:`<p>문에 팬을 달아 안팎 압력 차를 <b>50Pa</b>로 만들고 새는 공기량을 재요. 집 부피로 나눈 값이 <b>ACH50</b>이에요.</p>`,
       c:S=>{ const v=[10,3,.6][S.type]; return ctl(picks("어떤 집을 잴까요?","type",["오래된 집","요즘 집","패시브 하우스"],S.type))+`<p>${num(V*v)}m³ ÷ 250m³ = <b>${v}회</b>예요. ${["틈이 아주 많아요.","훨씬 낫지만 더 막을 수 있어요.","패시브 하우스 기준인 0.6회에 맞아요."][S.type]}</p>`; },
       r:`평소에는 압력 차가 작아 훨씬 덜 새요. ACH50을 20으로 나눠 어림하기도 해요.`,
       scene:S=>{ const v=[10,3,.6][S.type], a=house({fan:1,leak:[1,.34,.05][S.type]},0,0); return {B:[a],L:[above(a,`ACH50 ${v}회`,{tone:S.type===2?"ok":"sun"}),{id:"fan",x:-60,y:140,z:0,dy:26,text:"시험용 팬",tone:"bad"}],V:[[-60,150,0]]}; }},
      {n:"틈 찾기",k:"직접 해보기",h:"틈이 많은 곳을 짚어요",
       b:`<p>어디가 잘 샐까요? 의심 가는 곳을 눌러 보세요. 잘 새는 곳은 <b>네 곳</b>이에요.</p>`,
       c:S=>ctl(`<div class="lb">의심 가는 곳</div>`+tg(SPOT,S.mark,"m"))+`<p>${S.last<0?"재료와 재료가 만나는 곳을 떠올려 보세요.":["창틀과 벽이 만나는 곳은 잘 새요.","문틀과 문짝 둘레는 잘 새요.","콘센트는 벽 속 빈 곳과 통해 있을 수 있어요.","배관이 벽을 뚫은 자리는 놓치기 쉬워요.","금 없이 잘 바른 벽 한가운데는 거의 안 새요."][S.last]}</p>`,
       r:`전선, 환기구, 지붕과 벽이 만나는 모서리도 함께 살펴요.`,
       scene:S=>{ const a=house({mark:S.mark,leak:.5,seal:[0,0,0,0,0]}); const n=S.mark.slice(0,4).filter(Boolean).length; return {B:[a],L:[above(a,n===4?"네 곳 모두 찾았어요":`${n}곳 찾았어요`,{tone:n===4?"ok":"sun"})]}; }},
      {n:"틈 막기",k:"직접 해보기",h:"하나씩 막아 볼까요",
       b:`<p>처음은 ACH50 8회인 집이에요. 테이프와 고무 패킹으로 막으면 값이 내려가요.</p>`,
       c:S=>ctl(`<div class="lb">막을 곳 (다시 누르면 풀려요)</div>`+tg(SPOT.slice(0,4),S.seal,"s"))+`<p>ACH50 <b>${num1(sealed(S))}회</b>, 틈새 난방 에너지는 한 해 <b>${num(loss(sealed(S)))}kWh</b>예요. 처음보다 ${num(loss(8)-loss(sealed(S)))}kWh 줄었어요.</p>`,
       r:`곳마다 줄어드는 양은 집마다 달라서 여기 값은 예시예요.`,
       scene:S=>{ const v=sealed(S), a=house({seal:S.seal,leak:v/8},-90,0), b=part("bar","hb",180,0,{w:70,d:60,h:8+loss(v)/14,m:v<3?"green":"bad"}); return {B:[a,b],L:[under(a,"막은 곳은 초록 테두리"),above(b,num(loss(v))+"kWh"),under(b,"한 해 손실")],V:[[180,0,180]]}; }},
      {n:"절약 계산",k:"직접 해보기",h:"막으면 얼마나 아낄까",
       b:`<p>ACH50 10회인 집을 얼마나 막을지, 겨울이 얼마나 추운지 골라 보세요.</p>`,
       c:S=>{ const g=HDD[S.reg]*.024; return ctl(range("막은 뒤 ACH50","a6",S.a6,.6,10,.2,S.a6.toFixed(1)+"회","0.6","10")+picks("겨울 추위","reg",["포근","보통","추움"],S.reg))+`<p>난방도일 ${num(HDD[S.reg])}일 때, ${num(loss(10,g))} − ${num(loss(S.a6,g))} = <b>${num(loss(10,g)-loss(S.a6,g))}kWh</b>를 아껴요.</p>`; },legend:SIM,
       scene:S=>{ const g=HDD[S.reg]*.024, v=[loss(10,g),loss(S.a6,g)], B=v.map((k,i)=>part("bar","cmp"+i,-70+i*170,0,{w:80,d:70,h:6+k/25,m:i?"green":"bad",grow:1})); return {B,L:[above(B[0],num(v[0])+"kWh",{tone:"bad"}),under(B[0],"막기 전"),above(B[1],num(v[1])+"kWh",{tone:"ok"}),under(B[1],"막은 뒤")],V:[[0,0,240]]}; }},
      {n:"환기 판정",k:"직접 해보기",h:"꽉 막으면 숨은 어떻게?",
       b:`<p>틈이 없으면 사람이 내쉰 <b>이산화탄소</b>도 못 나가요. 막은 정도와 환기장치를 바꿔 1,000ppm 아래로 맞춰 보세요.</p>`,
       c:S=>ctl(range("ACH50","a7",S.a7,.6,10,.2,S.a7.toFixed(1)+"회","꽉 막음","틈 많음")+picks("환기장치 (시간당 125m³)","fan",["끔","켬"],S.fan))+`<p>4명이 오래 있으면 <b>${num(co2(S))}ppm</b>쯤 돼요. ${co2(S)>1000?"환기가 더 필요해요.":S.fan?"필요한 만큼 바꿔 줘요.":"틈 덕분이지만, 양을 마음대로 못 정해요."}</p>`,
       legend:SIM,
       scene:S=>{ const v=co2(S), bad=v>1000, a=part("archenv4Room","rm",-70,0,{folk:4,bell:0}), b=part("bar","co",190,0,{w:64,d:56,h:Math.min(200,8+v/50),m:bad?"bad":"green"}), B=[a,b]; if(S.fan) B.push(part("archenv4Hx","hx",-260,40,{w:80,d:70,h:40,warm:1,cold:1})); return {B,L:[above(b,num(v)+"ppm",{tone:bad?"bad":"ok"}),under(a,"네 사람이 있는 방")],V:[[190,0,220],[-290,40,0]]}; }},
      {n:"연기 시험",k:"직접 해보기",h:"연기로 새는 곳을 확인해요",
       b:`<p>팬으로 공기를 빼는 동안 전문가가 틈 가까이에 <b>연기</b>를 대요. 새는 곳에서는 연기가 흔들려요. 이 시험을 <b>블로어 도어 시험</b>이라고 해요.</p>`,
       c:S=>ctl(picks("팬","test",["끄기","켜기"],S.test))+`<p>${S.test?"창틀, 문틀, 콘센트, 배관에서 연기가 밀려 나와요. 표시해 두고 막아요.":"팬을 끄면 압력 차가 작아 새는 곳을 알기 어려워요."}</p>`,
       r:`마감하기 전에 시험하면 벽 속 틈까지 고치기 쉬워요.`,
       scene:S=>{ const a=house({fan:1,smoke:S.test}); return {B:[a],L:[above(a,S.test?"연기가 흔들리는 곳이 틈":"팬이 꺼져 있어요",{tone:S.test?"bad":"mute"})],V:[[0,130,0],[150,0,0]]}; }}
    ]};
})();

/* ───────── 2. 열회수 환기 ───────── */
const HEATRECOV=(()=>{
  const Q=120, GT=2700*24/1000, IN=20;
  const year=e=>.33*Q*GT*(1-e/100), supply=(o,e,i=IN)=>o+e/100*(i-o);
  const hx=(o={},cx=0)=>part("archenv4Hx","hx",cx,0,o), room=(o={})=>part("archenv4Room","rm",230,0,{w:150,d:130,h:100,folk:2,...o});
  const outside=()=>part("pad","out",-240,0,{w:80,d:120,h:8,text:"바깥"});
  const air=S=>[80,120,180][S.lv]*(S.dirty?.7:1), ppm=S=>420+4*.018/air(S)*1e6;
  const temp=(id,cx,cy,t,m)=>part("bar",id,cx,cy,{w:34,d:34,h:Math.max(6,(t+20)*3.6),m});
  return {id:"heat-recovery",title:"나가는 공기의 열 되찾기",sub:"환기는 하되 열은 두고 내보내요.",legend:SIM,key:"열회수 환기 열교환기 전열교환기 바이패스 필터",
    init:()=>({step:0,to:0,pin:0,pout:0,o:-5,e:80,e5:80,lv:1,dirty:0,day:0,by:0}),
    goals:[["환기로 잃는 열",0],["열교환기의 길",2],["들어오는 공기 온도",3],["아끼는 에너지",4],["필터, 소음, 여름",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["바깥",S.to+"도",0],["환기로 잃는 열",num(.33*Q*(IN-S.to))+"W",1]];
      if(s===1) return [["공기","섞이지 않아요",0],["열","판을 건너가요",1]];
      if(s===2){ const ok=S.pin&&S.pout; return [["되찾는 열",ok?"약 80%":"0%",1]]; }
      if(s===3) return [["바깥",S.o+"도",0],["들어오는 공기",supply(S.o,S.e).toFixed(1)+"도",1]];
      if(s===4) return [["환기 손실",num(year(S.e5))+"kWh",0],["아낀 양",num(year(0)-year(S.e5))+"kWh",1]];
      if(s===5) return [["바람 양",num(air(S))+"m³/시",0],["이산화탄소",num(ppm(S))+"ppm",ppm(S)>1000?1:0],["소리(예시)",[25,32,42][S.lv]+"dB",0]];
      const o=S.day?22:33; return [["바깥",o+"도",0],["들어오는 공기",supply(o,S.by?0:80,26).toFixed(1)+"도",1]]; },
    steps:[
      {n:"버리는 열",k:"직접 해보기",h:"환기하면 데운 공기가 나가요",
       b:`<p>국을 데워 놓고 버리는 것처럼 아까워요. 실내는 20도, 환기는 한 시간에 120m³예요. 바깥 온도를 바꿔 보세요.</p>`,
       c:S=>ctl(range("바깥 온도","to",S.to,-15,10,1,S.to+"도","한겨울","초봄"))+`<p>0.33 × 120 × ${IN-S.to}도 = <b>${num(.33*Q*(IN-S.to))}W</b>가 쉬지 않고 나가요.</p>`,
       r:`그렇다고 환기를 끄면 이산화탄소와 습기가 쌓여요.`,
       scene:S=>{ const r=part("archenv4Room","rm",-40,0,{folk:3}), b=part("bar","lo",210,0,{w:64,d:56,h:10+.33*Q*(IN-S.to)/9,m:"sun"}); return {B:[r,b],L:[under(r,"20도 실내"),above(b,num(.33*Q*(IN-S.to))+"W",{tone:"sun"}),under(b,"나가는 열")],W:[{p:[[70,0,60],[170,0,30]],tone:"sun",flow:go2(1.8,"sun",3)}],V:[[210,0,200]]}; }},
      {n:"열교환기",k:"개념",h:"섞지 않고 열만 건네요",
       b:`<p>차가운 손으로 따뜻한 컵을 감싸면 손이 데워져요. <b>열교환기</b>에서는 얇은 판을 사이에 두고 두 공기가 지나가며 열만 옮겨 가요.</p>`,
       r:`이런 장치를 단 환기를 열회수 환기라고 해요. 영어 약자로 HRV, ERV라고도 불러요.`,legend:"주황은 나가는 공기, 파랑은 들어오는 공기예요.",
       scene:()=>{ const x=hx({w:220,d:180,h:70,warm:1,cold:1}); return {B:[x],L:[{id:"a",x:-160,y:90,z:30,dy:0,text:"찬 새 공기",tone:"acc"},{id:"b",x:160,y:-90,z:30,dy:0,text:"데워진 새 공기",tone:"acc"},{id:"c",x:-160,y:-90,z:30,dy:0,text:"식어서 나감",tone:"sun"},{id:"d",x:160,y:90,z:30,dy:0,text:"따뜻한 실내 공기",tone:"sun"}],W:[{p:[[-200,120,30],[-115,75,30]],arrow:1,tone:"acc",flow:go2(1.4,"acc")},{p:[[115,-75,30],[200,-120,30]],arrow:1,tone:"acc",flow:go2(1.4,"acc")},{p:[[200,120,30],[115,75,30]],arrow:1,tone:"sun",flow:go2(1.4,"sun")},{p:[[-115,-75,30],[-200,-120,30]],arrow:1,tone:"sun",flow:go2(1.4,"sun")}]}; }},
      {n:"길 잇기",k:"직접 해보기",h:"두 공기의 길을 이어요",
       b:`<p>들어오는 길과 나가는 길을 골라 보세요. <b>두 길 모두</b> 교환기를 지나야 열을 건네받아요.</p>`,
       c:S=>ctl(picks("새 공기(파랑)","pin",["곧장 방으로","교환기를 거쳐"],S.pin)+GAP+picks("실내 공기(주황)","pout",["곧장 밖으로","교환기를 거쳐"],S.pout))+`<p>${S.pin&&S.pout?"길이 이어졌어요. 나가는 열로 새 공기를 데워요.":S.pin||S.pout?"한쪽만 지나면 열을 주고받을 상대가 없어요.":"지금은 창을 연 것과 비슷해요."}</p>`,
       legend:"주황은 나가는 공기, 파랑은 들어오는 공기예요.",
       scene:S=>{ const a=outside(), x=hx({warm:S.pout,cold:S.pin}), r=room(), ci=S.pin?0:-110, co=S.pout?0:110;
         const W=[{p:S.pin?[[-195,-30,30],[-90,-30,30],[0,0,58],[90,30,30],[150,30,30]]:[[-195,-30,30],[-90,ci,30],[90,ci,30],[150,-30,30]],tone:"acc",flow:go2(2.6,"acc",3)},{p:S.pout?[[150,-30,30],[90,-30,30],[0,0,58],[-90,30,30],[-195,30,30]]:[[150,30,30],[90,co,30],[-90,co,30],[-195,30,30]],tone:"sun",flow:go2(2.6,"sun",3)}];
         return {B:[a,x,r],L:[under(r,"방"),above(x,S.pin&&S.pout?"열이 건너가요":"아직 못 건네요",{tone:S.pin&&S.pout?"ok":"mute"})],W:W.map(w=>({...w,over:1})),V:[[0,-120,30],[0,120,30]]}; }},
      {n:"들어오는 온도",k:"직접 해보기",h:"새 공기는 몇 도일까",
       b:`<p>교환기가 온도 차의 얼마를 되찾는지가 <b>효율</b>이에요. 들어오는 온도 = 바깥 + 효율 × (실내 − 바깥)</p>`,
       c:S=>ctl(range("바깥 온도","o",S.o,-15,10,1,S.o+"도","-15","10")+range("효율","e",S.e,0,90,5,S.e+"%","0","90"))+`<p>${S.o} + ${(S.e/100).toFixed(2)} × ${IN-S.o} = <b>${supply(S.o,S.e).toFixed(1)}도</b>예요. ${supply(S.o,S.e)<10?"아직 차가운 바람이에요.":"찬 바람이 덜 느껴져요."}</p>`,
       scene:S=>{ const t=supply(S.o,S.e), x=hx({warm:1,cold:1}), a=temp("t0",-200,0,S.o,"acc"), b=temp("t1",150,-60,t,"teal"), c=temp("t2",170,110,IN,"sun"); return {B:[a,x,b,c],L:[above(a,`바깥 ${S.o}도`),above(b,`새 공기 ${t.toFixed(1)}도`,{tone:"ok"}),above(c,"실내 20도",{tone:"sun"}),under(x,"열교환기")],W:[{...link(a,x),flow:go2(1.6,"acc")},{...link(x,b),flow:go2(1.6,"acc")},{...link(c,x,{turn:"x"}),flow:go2(1.6,"sun")}],V:[[-200,0,180],[150,-60,180]]}; }},
      {n:"아끼는 양",k:"직접 해보기",h:"한 해에 얼마나 아낄까",
       b:`<p>난방도일 2,700인 겨울이에요. 효율을 바꾸며 환기로 잃는 한 해 에너지를 견줘 보세요.</p>`,
       c:S=>ctl(range("효율","e5",S.e5,0,90,5,S.e5+"%","장치 없음","90"))+`<p>${num(year(0))}kWh 중 <b>${num(year(0)-year(S.e5))}kWh</b>를 아끼고 ${num(year(S.e5))}kWh를 잃어요.</p>`,
       r:`팬도 전기를 써요. 30W로 1년 내내 돌리면 약 260kWh라서 함께 따져요.`,
       scene:S=>{ const v=[year(0),year(S.e5)], B=v.map((k,i)=>part("bar","cmp"+i,-90+i*180,0,{w:80,d:70,h:6+k/13,m:i?"green":"bad"})); return {B,L:[above(B[0],num(v[0])+"kWh",{tone:"bad"}),under(B[0],"그냥 환기"),above(B[1],num(v[1])+"kWh",{tone:"ok"}),under(B[1],`회수 ${S.e5}%`)],V:[[0,0,240]]}; }},
      {n:"필터와 소음",k:"직접 해보기",h:"필터와 팬을 돌봐요",
       b:`<p>hvac 앱에서 본 필터는 막히면 바람이 줄어요. 팬을 세게 돌리면 시끄러워요. 네 명이 있는 집이에요.</p>`,
       c:S=>ctl(picks("팬 세기","lv",["약","중","강"],S.lv)+GAP+picks("필터","dirty",["깨끗","먼지 가득"],S.dirty))+`<p>${ppm(S)>1000?"바람이 모자라 1,000ppm을 넘어요.":"1,000ppm 아래예요."} ${S.lv===2?"대신 밤에는 소리가 거슬릴 수 있어요.":S.dirty?"필터를 갈면 바람이 돌아와요.":""}</p>`,
       legend:EX,
       scene:S=>{ const x=hx({warm:1,cold:1},-190), f=part("drawers","fl",0,0,{w:40,d:100,h:100,r:6,c:1,m:S.dirty?"off":"white"}), r=room({folk:4}); return {B:[x,f,r],L:[under(x,"팬과 교환기"),above(f,S.dirty?"막힌 필터":"깨끗한 필터",{tone:S.dirty?"bad":"ok"}),under(r,`${num(air(S))}m³/시`)],W:[{...link(x,f),flow:go2(S.dirty?3.4:2.4-S.lv*.7,"acc",S.dirty?1:S.lv+1)},{...link(f,r),flow:go2(S.dirty?3.4:2.4-S.lv*.7,"acc",S.dirty?1:S.lv+1)}]}; }},
      {n:"여름",k:"직접 해보기",h:"여름에는 거꾸로예요",
       b:`<p>에어컨을 켠 26도 집이에요. 더운 낮과 선선한 밤에 교환기를 쓸지, 건너뛸지(<b>바이패스</b>) 골라 보세요.</p>`,
       c:S=>{ const o=S.day?22:33, t=supply(o,S.by?0:80,26); return ctl(picks("때","day",["낮 33도","밤 22도"],S.day)+GAP+picks("공기 길","by",["교환기 통과","바이패스"],S.by))+`<p>새 공기 <b>${t.toFixed(1)}도</b>. ${!S.day?(S.by?"더운 공기가 그대로 들어와 손해예요.":"나가는 시원한 공기가 새 공기를 식혀요."):(S.by?"선선한 밤공기를 그대로 써서 좋아요.":"실내 열을 다시 돌려줘서 손해예요.")}</p>`; },
       scene:S=>{ const o=S.day?22:33, t=supply(o,S.by?0:80,26), x=hx({warm:!S.by,cold:1}), a=temp("t0",-210,0,o,S.day?"acc":"bad"), b=temp("t1",190,0,t,"teal"); const W=S.by?[{p:[[-185,0,20],[-100,100,20],[100,100,20],[170,0,20]],tone:"acc",flow:go2(2,"acc",3)}]:[{...link(a,x),flow:go2(1.6,"acc")},{...link(x,b),flow:go2(1.6,"acc")}]; return {B:[a,x,b],L:[above(a,`바깥 ${o}도`),above(b,`새 공기 ${t.toFixed(1)}도`,{tone:"ok"}),under(x,S.by?"교환기를 건너뛰어요":"교환기를 지나요",{tone:"mute"})],W,V:[[0,110,0],[-210,0,220],[190,0,220]]}; }}
    ]};
})();

/* ───────── 3. 패시브 하우스 ───────── */
const PASSIVE=(()=>{
  const GT=2700*24/1000, NAME=["단열","창","기밀","열회수","햇빛"];
  const U=[.5,.24,.15], UW=[2.8,1.5,.8], A50=[8,3,.6], EFF=[0,70,85], SUN=[1000,1900];
  const COST=[[0,800,1400],[0,600,1200],[0,150,350],[0,400,550],[0,200]];
  const part5=v=>[240*U[v[0]]*GT, 20*UW[v[1]]*GT, .33*250*A50[v[2]]/20*GT, .33*100*(1-EFF[v[3]]/100)*GT, SUN[v[4]]+1300];
  const need=v=>{ const [a,b,c,d,g]=part5(v); return Math.max(0,a+b+c+d-g)/100; };
  const cost=v=>v.reduce((s,l,i)=>s+COST[i][l],0);
  const TOP=[2,2,2,2,1], full=on=>TOP.map((t,i)=>on[i]?t:0);
  const ALL=[]; for(let a=0;a<3;a++) for(let b=0;b<3;b++) for(let c=0;c<3;c++) for(let d=0;d<3;d++) for(let e=0;e<2;e++) ALL.push([a,b,c,d,e]);
  const best=m=>ALL.filter(v=>cost(v)<=m).reduce((x,y)=>need(y)<need(x)?y:x);
  const cheap=ALL.filter(v=>need(v)<=15).reduce((x,y)=>cost(y)<cost(x)?y:x);
  const house=(v,cx=-110,id="hs")=>part("archenv4House",id,cx,0,{thick:v[0]>0,triple:v[1]>0,seal:[0,1,2,3].map(()=>v[2]>1),leak:v[2]?(v[2]>1?0:.34):1,vent:v[3]>0,sunny:v[4]>0});
  const meter=(v,cx=190)=>part("bar","nd",cx,0,{w:70,d:60,h:8+need(v)*1.4,m:need(v)<=15?"green":need(v)<60?"sun":"bad"});
  const view=(v,title)=>{ const a=house(v), b=meter(v); return {B:[a,b],L:[under(a,title),above(b,`${num(need(v))}kWh/m²`,{tone:need(v)<=15?"ok":"sun"}),under(b,"한 해 난방")],V:[[190,0,200]]}; };
  const acts={}; NAME.forEach((_,i)=>acts["t"+i]=S=>{ S.on[i]=S.on[i]?0:1; });
  const step6=n=>TOP.map((t,i)=>i<n?t:0);
  return {id:"passive-house",title:"패시브 하우스 설계 해 보기",sub:"난방 기기보다 집 자체로 따뜻하게 만들어요.",legend:SIM,key:"패시브 하우스 난방 에너지 15kWh 단열 삼중창 기밀 열회수 일사",acts,
    init:()=>({step:0,on:[0,0,0,0,0],upto:0,pickb:-1,lv:[0,0,0,0,0],it:0,set:0,money:1500,f:0}),
    changed:(S,k)=>{ if(k==="it") S.set=S.lv[S.it]; else if(k==="set"){ S.set=Math.min(S.set,COST[S.it].length-1); S.lv[S.it]=S.set; } },
    goals:[["목표 15kWh 알기",0],["다섯 가지 함께 쓰기",1],["효과 큰 것 찾기",3],["목표에 맞게 설계",4],["비용과 계산 모으기",6]],
    hud:S=>{ const s=S.step, e=v=>[["난방 에너지",num(need(v))+"kWh/m²",1],["목표",need(v)<=15?"달성":"15 이하",need(v)<=15?1:0]];
      if(s===0) return [["목표(예시)","15kWh/m²·년",1]];
      if(s===1) return e(full(S.on)); if(s===2) return e(step6(S.upto));
      if(s===3) return [["처음 집",num(need([0,0,0,0,0]))+"kWh/m²",0]];
      if(s===4) return e(S.lv);
      if(s===5) return [["쓴 돈(예시)",num(cost(best(S.money)))+"만 원",0],...e(best(S.money))];
      return e([2,2,2,2,1]); },
    steps:[
      {n:"목표",k:"개념",h:"1m²에 한 해 15kWh",
       b:`<p>보온병은 불 없이도 오래 따뜻해요. <b>패시브 하우스</b>는 그런 집이에요. 난방 에너지를 한 해 바닥 1m²당 <b>15kWh</b> 안팎으로 줄여요.</p>`,
       r:`15kWh는 등유 약 1.5L의 열이에요. 기준 값과 계산법은 나라와 인증마다 달라요.`,
       scene:()=>{ const a=house([0,0,0,0,0],-150,"old"), b=house([2,2,2,2,1],160,"new"); return {B:[a,b],L:[above(a,`보통 집 ${num(need([0,0,0,0,0]))}kWh`,{tone:"bad"}),above(b,`패시브 ${num(need([2,2,2,2,1]))}kWh`,{tone:"ok"}),under(a,"새고 얇은 집"),under(b,"두껍고 꼼꼼한 집")]}; }},
      {n:"다섯 가지",k:"직접 해보기",h:"다섯 가지를 켜 보세요",
       b:`<p>100m² 집이에요. 누를 때마다 그 항목이 좋은 수준으로 바뀌어요.</p>`,
       c:S=>ctl(`<div class="lb">켜고 끄기</div><div class="picks">${NAME.map((t,i)=>`<button type="button" data-act="t${i}" aria-pressed="${!!S.on[i]}">${t}</button>`).join("")}</div>`)+`<p>지금 <b>${num(need(full(S.on)))}kWh/m²</b>예요. ${need(full(S.on))<=15?"목표에 들었어요!":"아직 목표보다 많아요."}</p>`,
       r:`햇빛은 남향 창으로 겨울 볕을 받는 것이에요. 여름에는 처마로 가려요.`,
       scene:S=>view(full(S.on),"내 설계")},
      {n:"쌓아 보기",k:"직접 해보기",h:"하나씩 더하면 내려가요",
       b:`<p>단열부터 차례로 더해요. 막대가 얼마나 낮아지는지 보세요.</p>`,
       c:S=>ctl(range("몇 가지를 더할까요?","upto",S.upto,0,5,1,S.upto+"가지","처음 집","다섯 가지"))+`<p>${S.upto?`${josa(NAME[S.upto-1],"을","를")} 더해 ${num(need(step6(S.upto-1)))}에서 <b>${num(need(step6(S.upto)))}</b>kWh/m²로 내려갔어요.`:`처음 집은 <b>${num(need(step6(0)))}</b>kWh/m²예요.`}</p>`,
       r:`더하는 순서가 달라지면 햇빛처럼 일부 항목의 몫은 달라 보일 수 있어요.`,
       scene:S=>{ const B=seq(6,i=>part("bar","g"+i,-250+i*100,0,{w:56,d:52,h:i<=S.upto?6+need(step6(i))*1.6:4,m:i>S.upto?"off":need(step6(i))<=15?"green":i===S.upto?"sun":"acc"})); return {B,L:B.flatMap((b,i)=>[under(b,["처음",...NAME][i]),...(i<=S.upto?[above(b,num(need(step6(i))),{tone:i===S.upto?"sun":"mute"})]:[])]),V:[[-250,0,260]]}; }},
      {n:"큰 효과",k:"직접 해보기",h:"하나만 고친다면 무엇?",
       b:`<p>처음 집에서 <b>하나만</b> 좋게 바꿀 때 가장 많이 줄어드는 것은 무엇일까요? 먼저 맞혀 보세요.</p>`,
       c:S=>{ const save=NAME.map((_,i)=>need([0,0,0,0,0])-need(full(NAME.map((_,j)=>j===i?1:0)))), top=argmax(save); return ctl(picks("내 생각","pickb",NAME,S.pickb))+`<p>${S.pickb<0?"하나를 고르면 막대가 나타나요.":S.pickb===top?`맞아요. ${josa(NAME[top],"이","가")} <b>${num(save[top])}kWh/m²</b>를 줄여요.`:`${josa(NAME[S.pickb],"은","는")} ${num(save[S.pickb])}, 1등은‘${NAME[top]}’의 <b>${num(save[top])}</b>kWh/m²예요.`}</p>`; },
       r:`1등은 집마다 달라요. 넓고 약한 부분부터 고치면 효과가 커요.`,
       scene:S=>{ const save=NAME.map((_,i)=>need([0,0,0,0,0])-need(full(NAME.map((_,j)=>j===i?1:0)))), B=NAME.map((_,i)=>part("bar","g"+i,-240+i*120,0,{w:60,d:54,h:S.pickb<0?14:6+save[i]*2.4,m:S.pickb<0?"off":i===argmax(save)?"sun":"acc"})); return {B,L:B.flatMap((b,i)=>[under(b,NAME[i]),above(b,S.pickb<0?"?":`−${num(save[i])}`,{tone:"mute"})]),V:[[-240,0,220]]}; }},
      {n:"목표 맞추기",k:"직접 해보기",h:"15 이하로 조합해 보세요",
       b:`<p>고칠 항목을 고르고 수준을 올려요. 햇빛은 두 단계뿐이에요.</p>`,
       c:S=>ctl(picks("항목","it",NAME,S.it)+GAP+(S.it===4?picks("햇빛 수준","set",["보통","남향 창","더는 없음"],S.lv[4]).replace('data-val="2"','data-val="2" disabled'):picks(`${NAME[S.it]} 수준`,"set",["기본","좋게","아주 좋게"],S.lv[S.it])))+`<p>${[`벽 U값 ${U[S.lv[0]]}`,`창 U값 ${UW[S.lv[1]]}`,`ACH50 ${A50[S.lv[2]]}회`,`회수 효율 ${EFF[S.lv[3]]}%`,`받는 햇빛 ${num(SUN[S.lv[4]])}kWh`][S.it]} · 결과 <b>${num(need(S.lv))}kWh/m²</b>${need(S.lv)<=15?" 성공!":""}</p>`,
       scene:S=>view(S.lv,need(S.lv)<=15?"목표 달성":"내 설계")},
      {n:"비용 균형",k:"직접 해보기",h:"예산 안에서 고르기",
       b:`<p>예산을 정하면 그 안에서 난방이 가장 적은 조합을 162가지 중에 찾아 줘요.</p>`,
       c:S=>{ const v=best(S.money); return ctl(range("예산(예시)","money",S.money,0,3700,100,num(S.money)+"만 원","0","3,700만"))+`<p>${NAME.map((t,i)=>v[i]?`${t} ${i===4?"남향":["","좋게","아주 좋게"][v[i]]}`:"").filter(Boolean).join(", ")||"바꿀 수 있는 것이 없어요"} → <b>${num(need(v))}kWh/m²</b></p>`; },
       r:`목표를 맞추는 가장 싼 조합은 여기서 ${num(cost(cheap))}만 원이에요. 실제 공사비는 크게 달라요.`,
       scene:S=>view(best(S.money),"예산 안 최선")},
      {n:"계산 모으기",k:"직접 해보기",h:"앞에서 배운 계산의 합",
       b:`<p>아주 좋게 고친 집이에요. 새는 열을 더하고 얻는 열을 빼요. 항목을 눌러 보세요.</p>`,
       c:S=>{ const v=part5([2,2,2,2,1]), f=["U 0.15 × 240m² × 64.8","U 0.8 × 20m² × 64.8","0.33 × 250m³ × 0.03회 × 64.8","0.33 × 100m³ × 0.15 × 64.8","햇빛 1,900 + 사람·가전 1,300"][S.f]; return ctl(picks("항목","f",["벽·지붕·바닥","창","틈새","환기","얻는 열"],S.f))+`<p>${f} = <b>${S.f===4?"−":"+"}${num(v[S.f])}kWh</b><br>합계 (${v.slice(0,4).map(num).join(" + ")} − ${num(v[4])}) ÷ 100m² = <b>${num(need([2,2,2,2,1]))}</b></p>`; },
       r:`64.8은 난방도일 2,700 × 24시간 ÷ 1,000이에요. 정밀 설계는 달마다 따져요.`,
       scene:S=>{ const v=part5([2,2,2,2,1]), B=v.map((k,i)=>part("bar","g"+i,-240+i*120,0,{w:60,d:54,h:6+k/16,m:i===S.f?"sun":i===4?"green":"acc"})); return {B,L:B.flatMap((b,i)=>[under(b,["벽","창","틈","환기","얻음"][i]),above(b,(i===4?"−":"+")+num(v[i]),{tone:i===S.f?"sun":"mute"})]),V:[[-240,0,260]]}; }}
    ]};
})();

/* ───────── 4. 피난 길 ───────── */
const EGRESS=(()=>{
  const man1=(id,cx,cy,o={})=>part("person",id,cx,cy,{z:6,...o});
  const floor=(w=460,d=240)=>part("pad","fl",0,0,{w,d,h:6});
  const door=(id,cx,cy,o={})=>part("bar",id,cx,cy,{z:6,w:14,d:64,h:46,m:"green",...o});
  const SPEED=[1.2,.8,.5];
  const out=S=>8+S.n/(1.3*S.wd);                      // 문까지 8초 + 문을 지나는 시간
  const left=S=>Math.max(0,Math.round(S.n-Math.max(0,S.t-8)*1.3*S.wd));
  const stair=S=>S.fl*40/(1.0*S.sw);
  const corr=S=>1.8-.45*S.junk, pass=S=>100/(1.3*corr(S));
  const ok2=S=>S.ex===2||S.ex===1&&S.fire===0;
  return {id:"egress-path",title:"피난 길 설계",sub:"모두가 막힘 없이 빠져나가는 길을 만들어요.",legend:SIM,key:"피난 시간 보행 속도 출구 폭 두 방향 피난 막다른 복도 계단 문 열림",
    init:()=>({step:0,dist:25,who:0,wd:.9,n:100,t:0,ex:0,fire:1,dead:12,fl:5,sw:1.2,dir:1,big:1,junk:0}), enter:S=>{ S.t=0; },
    changed:(S,k)=>{ if(k==="wd"||k==="n") S.t=0; },
    acts:{run:(S,dt)=>{ if(S.t>=out(S)) S.t=0; S.t=Math.min(out(S),S.t+dt*8); return S.t<out(S); }},
    goals:[["거리와 속도로 시간 재기",0],["출구 폭과 줄",1],["두 방향 피난 길",2],["막다른 길과 계단",4],["문 방향과 빈 길",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["걷는 시간",num(S.dist/SPEED[S.who])+"초",1]];
      if(s===1) return [["지난 시간",num(S.t)+"초",0],["남은 사람",left(S)+"명",1],["모두 나가기",num(out(S))+"초",0]];
      if(s===2) return [["나갈 수 있는 출구",(S.fire?(S.ex===2?1:0):(S.ex?2:1))+"곳",1]];
      if(s===3) return [["막다른 길",S.dead+"m",0],["판정(예시 6m)",S.dead<=6?"괜찮아요":"너무 길어요",S.dead>6?1:0]];
      if(s===4) return [["내려올 사람",num(S.fl*40)+"명",0],["계단 지나기",num(stair(S))+"초",1]];
      if(s===5) return [["문",S.dir===1&&S.big?"안 열려요":"열려요",1]];
      return [["남은 폭",corr(S).toFixed(2)+"m",0],["100명 지나기",num(pass(S))+"초",1]]; },
    steps:[
      {n:"걷는 시간",k:"직접 해보기",h:"시간은 거리 ÷ 속도",
       b:`<p>build 앱에서 본 불 피하기를 이제 설계해요. <b>피난 시간</b>은 먼저 거리를 걷는 속도로 나눠 재요.</p>`,
       c:S=>ctl(range("출구까지 거리","dist",S.dist,5,50,1,S.dist+"m","5m","50m")+picks("걷는 사람","who",["어른","천천히","어둡고 붐빔"],S.who))+`<p>${S.dist}m ÷ 초속 ${SPEED[S.who]}m = <b>${num(S.dist/SPEED[S.who])}초</b>예요.</p>`,
       scene:S=>{ const L=100+S.dist*7, a=part("pad","fl",0,0,{w:L,d:90,h:6}), m=man1("m0",-L/2+30,0,{m:"acc"}), e=door("e0",L/2-10,0); return {B:[a,m,e],L:[above(m,`초속 ${SPEED[S.who]}m`),above(e,"출구",{tone:"ok"}),under(a,`${S.dist}m`)],W:[{...link(m,e,{z:8}),arrow:1,flow:go2(S.dist/SPEED[S.who]/12,"acc")}],V:[[-230,0,0],[230,0,0]]}; }},
      {n:"출구 폭",k:"직접 해보기",h:"좁은 문 앞에는 줄이 서요",
       b:`<p>문 폭 1m로 1초에 1.3명쯤 지나간다고 봐요. 문까지는 8초예요. 눌러서 흘려 보세요.</p>`,
       c:S=>ctl(range("출구 폭","wd",S.wd,.9,2.4,.3,S.wd.toFixed(1)+"m","0.9","2.4")+range("사람 수","n",S.n,20,300,20,S.n+"명","20","300")+playBtn("run","피난 시작",100))+`<p>8 + ${S.n} ÷ (1.3 × ${S.wd.toFixed(1)}) = <b>${num(out(S))}초</b></p>`,
       scene:S=>{ const k=left(S), w=30+S.wd*55, a=floor(), c=part("crowd","cr",-90,0,{z:6,w:220,d:170,n:Math.ceil(k/5)}), g1=part("bar","w1",100,-(w/2+(240-w)/4),{z:6,w:16,d:(240-w)/2,h:40,m:"steel"}), g2=part("bar","w2",100,w/2+(240-w)/4,{z:6,w:16,d:(240-w)/2,h:40,m:"steel"}), o=part("crowd","cz",190,0,{z:6,w:70,d:110,n:Math.min(12,Math.ceil((S.n-k)/15))}); return {B:[a,...(k?[c]:[]),g1,g2,...(S.n>k?[o]:[])],L:[above(c,`남은 ${k}명`,{tone:k?"sun":"ok"}),under(a,`출구 ${S.wd.toFixed(1)}m (그림 한 명 = 5명)`)],W:k&&k<S.n?[{p:[[30,0,8],[170,0,8]],tone:"acc",flow:go2(1.8-S.wd*.6,"acc",3),over:1}]:[]}; }},
      {n:"두 방향",k:"직접 해보기",h:"길 하나가 막히면?",
       b:`<p>두 번째 출구의 자리를 정하고, 불이 난 곳도 바꿔 보세요. 서로 <b>다른 방향</b>이어야 해요.</p>`,
       c:S=>ctl(picks("두 번째 출구","ex",["없음","첫 출구 옆","반대쪽"],S.ex)+GAP+picks("불난 곳","fire",["방 가운데","왼쪽 출구 앞"],S.fire))+`<p>${ok2(S)?(S.fire?"왼쪽이 막혀도 오른쪽으로 나가요.":S.ex===1?"둘 다 열렸지만 붙어 있어 함께 막히기 쉬워요.":"두 쪽으로 갈 수 있어요."):S.fire?(S.ex===1?"두 출구가 붙어 있어 <b>함께 막혔어요.</b>":"하나뿐인 길이 <b>막혔어요.</b>"):"지금은 나가도, 문 앞에 불이 나면 갇혀요."}</p>`,
       legend:EX,
       scene:S=>{ const B=[floor()], e0=door("e0",-220,-50,{m:S.fire?"bad":"green"}), L=[above(e0,S.fire?"막힘":"출구 1",{tone:S.fire?"bad":"ok"})]; B.push(e0);
         if(S.ex){ const e1=door("e1",S.ex===1?-220:220,S.ex===1?60:0,{m:S.ex===1&&S.fire?"bad":"green"}); B.push(e1); L.push(under(e1,S.ex===1&&S.fire?"막힘":"출구 2",{tone:S.ex===1&&S.fire?"bad":"ok"})); }
         const f=part("bar","fire",S.fire?-165:0,S.fire?S.ex===1?5:-50:-40,{z:6,w:40,d:40,h:34,m:"bad"}), m=man1("m0",30,40); B.push(f,m); L.push(above(f,"불",{tone:"bad"}));
         const to=ok2(S)&&S.ex===2?[[55,40,8],[208,0,8]]:!S.fire?[[5,40,8],[-208,-50,8]]:null; L.push(under(m,to?"나갈 수 있어요":"갈 곳이 없어요",{tone:to?"ok":"bad"}));
         return {B,L,W:to?[{p:to,tone:"acc",arrow:1,over:1,flow:go2(1.8,"acc")}]:[],V:[[-230,0,0],[230,0,0]]}; }},
      {n:"막다른 길",k:"직접 해보기",h:"막다른 복도는 짧게",
       b:`<p>끝이 막힌 복도에서는 한 방향으로만 나올 수 있어요. 길이를 바꿔 되돌아 나오는 시간을 보세요.</p>`,
       c:S=>ctl(range("막다른 길이","dead",S.dead,2,30,1,S.dead+"m","2m","30m"))+`<p>끝까지 갔다 되돌아오면 ${S.dead*2}m, 초속 1m로 <b>${S.dead*2}초</b>를 더 써요. ${S.dead<=6?"예시 기준 안이에요.":"예시 기준 6m를 넘어요."}</p>`,
       r:`허용 길이는 건물 쓰임과 스프링클러 유무에 따라 달라요. 6m는 예시예요.`,legend:EX,
       scene:S=>{ const L=60+S.dead*13, h=part("pad","fl",0,-40,{w:420,d:80,h:6}), c=part("pad","dc",-60,L/2,{w:90,d:L,h:6}), end=part("bar","end",-60,L+8,{z:0,w:90,d:16,h:44,m:S.dead>6?"bad":"steel"}), e=door("e0",200,-40), m=man1("m0",-60,L-22); return {B:[h,c,end,e,m],L:[above(e,"출구",{tone:"ok"}),under(end,`막다른 ${S.dead}m`,{tone:S.dead>6?"bad":"ok"})],W:[{p:[[-60,L-40,8],[-60,-40,8],[185,-40,8]],tone:"acc",arrow:1,over:1,flow:go2(2.4,"acc",3)}],V:[[-60,400,0]]}; }},
      {n:"계단 폭",k:"직접 해보기",h:"위층 사람이 모두 지나요",
       b:`<p>층마다 40명이에요. 계단 폭 1m로 1초에 약 1명이 내려간다고 어림해요.</p>`,
       c:S=>ctl(range("위층 수","fl",S.fl,1,15,1,S.fl+"층","1","15")+range("계단 폭","sw",S.sw,.9,1.8,.3,S.sw.toFixed(1)+"m","0.9","1.8"))+`<p>${S.fl*40}명 ÷ (1.0 × ${S.sw.toFixed(1)}) = <b>${num(stair(S))}초</b>, 약 ${num1(stair(S)/60)}분이에요.</p>`,
       scene:S=>{ const W=S.sw*80, st=seq(6,i=>part("bar","st"+i,-150+i*56,0,{w:56,d:W,h:(6-i)*22,m:"steel"})), men=seq(Math.min(6,Math.ceil(S.fl/2.5)),i=>man1("m"+i,-150+i*56,(i%2?.2:-.2)*W,{z:(6-i)*22})), e=door("e0",220,0,{z:0}); return {B:[...st,...men,e],L:[above(st[0],`${S.fl*40}명`,{tone:"sun",dy:-66}),above(e,"1층 출구",{tone:"ok"}),under(st[3],`폭 ${S.sw.toFixed(1)}m`)],V:[[-150,0,200]]}; }},
      {n:"문 방향",k:"직접 해보기",h:"문은 나가는 쪽으로",
       b:`<p>사람들이 한꺼번에 문으로 몰려요. 문이 <b>안으로</b> 열리면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("문이 열리는 쪽","dir",["밖으로","안으로"],S.dir)+GAP+picks("몰린 사람","big",["한두 명","많이"],S.big))+`<p>${S.dir&&S.big?"뒤에서 밀려 문을 당길 자리가 없어요. <b>갇혀요.</b>":S.dir?"지금은 열려요. 사람이 몰리면 위험해요.":"미는 대로 열려요. 피난에 맞는 문이에요."}</p>`,
       legend:EX,
       scene:S=>{ const jam=S.dir===1&&S.big===1, a=part("archenv4Room","gate",0,0,{w:300,d:220,h:130,gate:S.dir?2:1,jam,folk:S.big?22:2}); return {B:[a],L:[{id:"in",x:-110,y:80,z:0,dy:40,text:"실내",tone:"mute"},{id:"ot",x:130,y:-50,z:0,dy:40,text:"밖",tone:"ok"},{id:"st",x:18,y:0,z:150,dy:-16,text:jam?"문이 안 열려요":"문이 열려요",tone:jam?"bad":"ok"}]}; }},
      {n:"빈 길",k:"직접 해보기",h:"길에는 짐을 두지 않아요",
       b:`<p>설계한 1.8m 복도도 짐을 쌓으면 좁아져요. 상자를 놓고 100명이 지나는 시간을 보세요.</p>`,
       c:S=>ctl(range("복도의 상자 줄","junk",S.junk,0,2,1,S.junk+"줄","비움","두 줄"))+`<p>남은 폭 ${corr(S).toFixed(2)}m, 100 ÷ (1.3 × ${corr(S).toFixed(2)}) = <b>${num(pass(S))}초</b>예요. ${S.junk?"비우는 것만으로 돌려받는 시간이 있어요.":"설계한 폭을 다 써요."}</p>`,
       r:`비상구와 계단 앞에 물건을 두거나 문을 잠그는 것은 피해야 해요.`,
       scene:S=>{ const a=floor(460,160), B=[a], L=[]; const c=part("crowd","cr",-150,S.junk*14,{z:6,w:120,d:150-S.junk*30,n:12}); B.push(c); for(let j=0;j<S.junk;j++) for(let i=0;i<3;i++) B.push(part("pack",`bx${j}_${i}`,20+i*52,-60+j*38,{z:6,w:46,d:36,h:34})); const e=door("e0",222,0); B.push(e); L.push(above(e,"비상구",{tone:"ok"}),under(a,`남은 폭 ${corr(S).toFixed(2)}m`,{tone:S.junk?"bad":"ok"})); return {B,L,W:[{p:[[-80,S.junk*18,8],[205,S.junk*18,8]],tone:"acc",arrow:1,over:1,flow:go2(1+S.junk*.8,"acc",3-S.junk)}]}; }}
    ]};
})();

/* ───────── 5. 연기와 피난 시간 ───────── */
const SMOKETIME=(()=>{
  const EYE=1.8, down=(H,A,v)=>(H-EYE)*A/v;           // 연기층이 눈높이까지 오는 시간
  const layer=(H,A,v,t)=>Math.max(0,H-v*t/A);
  const room=(H,low,o={},cx=0)=>{ const h=Math.round(H*42); return part("archenv4Room","rm",cx,0,{h,low:low/H,eye:EYE/H,folk:3,fire:1,...o}); };
  const FIND=[180,90,30], rset=(S,det)=>det+S.pre+S.dist/1.0;
  const pair=(a,b,ta="쓸 수 있는 시간",tb="피난에 걸림")=>{ const k=Math.min(.6,180/Math.max(a,b)), B=[part("bar","as",-90,0,{w:80,d:70,h:6+a*k,m:"green"}),part("bar","rs",90,0,{w:80,d:70,h:6+b*k,m:b<a?"acc":"bad"})]; return {B,L:[above(B[0],num(a)+"초",{tone:"ok"}),under(B[0],ta),above(B[1],num(b)+"초",{tone:b<a?"sun":"bad"}),under(B[1],tb)],V:[[0,0,230]]}; };
  return {id:"smoke-evac",title:"연기와 피난 시간 경쟁",sub:"연기가 눈높이에 오기 전에 빠져나가야 해요.",legend:SIM,key:"연기층 ASET RSET 화재 감지기 방화문 방화구획",
    init:()=>({step:0,H:3,t:0,A:100,dist:30,pre:60,det:0,open:1,zone:1,room:0}), enter:S=>{ S.t=0; },
    changed:(S,k)=>{ if(k==="A") S.t=0; },
    acts:{fill:(S,dt)=>{ const end=down(3,S.A,1); if(S.t>=end) S.t=0; S.t=Math.min(end,S.t+dt*20); return S.t<end; }},
    goals:[["연기는 위에서부터",0],["눈높이까지의 시간",1],["두 시간 견주기",2],["시간 버는 방법",4],["방 하나 되짚기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["90초 뒤 연기 아래",layer(S.H,100,1,90).toFixed(1)+"m",1]];
      if(s===1) return [["지난 시간",num(S.t)+"초",0],["연기 아래 높이",layer(3,S.A,1,S.t).toFixed(1)+"m",1]];
      if(s===2){ const r=rset(S,60); return [["여유",num(120-r)+"초",1]]; }
      if(s===3){ return[["여유",num(240-FIND[S.det]-90)+"초",1]]; }
      if(s===4) return [["복도가 쓸 만한 시간",num(down(2.7,40,S.open?1:.1))+"초",1]];
      if(s===5) return [["연기를 만나는 사람",num(200/[1,2,4][S.zone])+"명",1]];
      return [["점검 중",["빛","열","공기","소리","피난"][S.room],1]]; },
    steps:[
      {n:"연기층",k:"직접 해보기",h:"연기는 천장부터 차요",
       b:`<p>뜨거운 연기는 위로 떠서, 욕조를 <b>거꾸로</b> 채우듯 천장부터 쌓여요. 90초 뒤 모습이에요. 천장 높이를 바꿔 보세요.</p>`,
       c:S=>ctl(range("천장 높이","H",S.H,2.4,5,.2,S.H.toFixed(1)+"m","낮은 방","높은 방"))+`<p>연기 아랫면이 <b>${layer(S.H,100,1,90).toFixed(1)}m</b>예요. ${layer(S.H,100,1,90)<EYE?"눈높이(빨간 선) 아래로 내려왔어요.":"아직 눈높이(빨간 선) 위예요."}</p>`,
       r:`바닥 100m²에 연기가 1초에 1m³씩 나온다고 본 아주 거친 계산이에요.`,
       scene:S=>{ const a=room(S.H,layer(S.H,100,1,90)); return {B:[a],L:[above(a,`천장 ${S.H.toFixed(1)}m`),under(a,"빨간 선은 눈높이 1.8m")],V:[[0,0,230]]}; }},
      {n:"내려오는 시간",k:"직접 해보기",h:"눈높이까지 몇 초일까",
       b:`<p>시간 = (천장 3m − 눈높이 1.8m) × 바닥 넓이 ÷ 1초에 나오는 연기(1m³)</p>`,
       c:S=>ctl(range("바닥 넓이","A",S.A,30,200,10,S.A+"m²","좁음","넓음")+playBtn("fill","연기 채우기",100))+`<p>1.2 × ${S.A} ÷ 1 = <b>${num(down(3,S.A,1))}초</b>예요. 넓을수록 천천히 내려와요.</p>`,
       r:`실제 연기 양은 불이 커지며 빠르게 늘어요. 그래서 여유를 넉넉히 둬요.`,
       scene:S=>{ const w=110+S.A, a=room(3,layer(3,S.A,1,S.t),{w}); return {B:[a],L:[above(a,`${num(S.t)}초`,{tone:S.t>=down(3,S.A,1)?"bad":"sun"}),under(a,`${S.A}m²`)],V:[[-160,0,0],[160,0,0],[0,0,180]]}; }},
      {n:"두 시간",k:"직접 해보기",h:"연기보다 빨라야 해요",
       b:`<p>연기 때문에 쓸 수 있는 시간은 120초예요. 피난 시간은 <b>알아채기(60초) + 준비 + 걷기</b>예요.</p>`,
       c:S=>ctl(range("준비하는 시간","pre",S.pre,0,120,10,S.pre+"초","바로","꾸물")+range("걷는 거리","dist",S.dist,5,60,5,S.dist+"m","가까움","멂"))+`<p>60 + ${S.pre} + ${S.dist} = <b>${num(rset(S,60))}초</b>. ${rset(S,60)<120?"연기보다 빨라요.":"늦어요. 준비를 줄이거나 길을 짧게 해요."}</p>`,
       scene:S=>pair(120,rset(S,60))},
      {n:"감지기",k:"직접 해보기",h:"빨리 알수록 여유가 커요",
       b:`<p>연기 여유 240초인 곳에서, 알아챈 뒤 준비와 걷기에 90초가 걸려요. 무엇이 알려 줄까요?</p>`,
       c:S=>ctl(picks("알려 주는 것","det",["사람이 발견","열 감지기","연기 감지기"],S.det))+`<p>알아채기 ${FIND[S.det]}초 + 90초 = ${FIND[S.det]+90}초. 여유는 <b>${240-FIND[S.det]-90}초</b>${240-FIND[S.det]-90<0?"라서 늦어요.":"예요."}</p>`,
       r:`알아채는 시간은 예시예요. 집의 화재경보기는 때때로 시험 버튼을 눌러 확인해요.`,legend:EX,
       scene:S=>{ const a=room(3,S.det===2?2.7:S.det===1?2.2:1.5,{bell:2},-110), P2=pair(240,FIND[S.det]+90,"여유","걸림"); const B=P2.B.map((b,i)=>({...b,x:b.x+170,w:56,d:50})); return {B:[S.det?a:{...a,bell:0},...B],L:[above(a,["누가 볼 때까지","열이 올라야 울림","연기에 바로 울림"][S.det]),above(B[0],"240초",{tone:"ok"}),above(B[1],FIND[S.det]+90+"초",{tone:FIND[S.det]+90<240?"sun":"bad"}),under(B[0],"연기"),under(B[1],"피난")],V:[[170,0,230]]}; }},
      {n:"방화문",k:"직접 해보기",h:"닫힌 문이 시간을 벌어요",
       b:`<p>옆방에 불이 났어요. 복도는 40m², 천장 2.7m예요. <b>방화문</b>을 열어 둘 때와 닫을 때를 비교해요.</p>`,
       c:S=>ctl(picks("방화문","open",["닫힘","괴어서 열어 둠"],S.open))+`<p>복도로 새는 연기를 1초에 ${S.open?"1":"0.1"}m³로 보면 0.9 × 40 ÷ ${S.open?"1":"0.1"} = <b>${num(down(2.7,40,S.open?1:.1))}초</b>예요.</p>`,
       r:`방화문은 평소 닫혀 있거나 불이 나면 저절로 닫혀야 해요. 괴어 두지 않아요.`,
       scene:S=>{ const a=part("archenv4Room","rm",-140,0,{w:150,d:150,h:113,low:.15,eye:EYE/2.7,fire:1,folk:0}), b=part("archenv4Room","co",130,0,{w:180,d:150,h:113,low:layer(2.7,40,S.open?1:.1,30)/2.7,eye:EYE/2.7,folk:3}), dr=part("bar","dr",-30,S.open?48:0,{w:S.open?54:14,d:S.open?12:60,h:90,m:"card"}); return {B:[a,dr,b],L:[under(a,"불난 방"),under(b,"30초 뒤 복도"),above(dr,S.open?"열린 방화문":"닫힌 방화문",{tone:S.open?"bad":"ok"})]}; }},
      {n:"방화구획",k:"직접 해보기",h:"칸을 나눠 번짐을 막아요",
       b:`<p>배가 칸막이로 물을 가두듯, 불과 연기를 한 칸에 가두는 것이 <b>방화구획</b>이에요. 한 층에 200명이 있어요.</p>`,
       c:S=>ctl(picks("구획 수","zone",["1칸","2칸","4칸"],S.zone))+`<p>${S.zone?`연기를 바로 만나는 사람은 <b>${200/[1,2,4][S.zone]}명</b>. 나머지는 벽과 문이 버티는 동안 시간을 벌어요.`:"벽이 없으니 <b>200명 모두</b> 같은 연기를 만나요."}</p>`,
       r:`불난 칸은 작을수록 연기가 빨리 차요. 그래서 구획마다 나갈 길이 있어야 해요.`,legend:EX,
       scene:S=>{ const n=[1,2,4][S.zone], W=440/n, B=[], L=[]; for(let i=0;i<4;i++){ const k=Math.floor(i*n/4), x=-165+i*110; B.push(part("pad","z"+i,x,0,{w:110,d:170,h:6,m:k===0?"bad":"pad"}),part("crowd","c"+i,x,20,{z:6,w:90,d:100,n:5})); } for(let j=1;j<n;j++) B.push(part("bar","wl"+j,-220+j*W,0,{z:6,w:12,d:170,h:60,m:"steel"})); const f=part("bar","fire",-185,-60,{z:6,w:30,d:30,h:44,m:"bad"}); B.push(f); L.push(above(f,"불",{tone:"bad"}),under(B[0],"연기 드는 칸",{tone:"bad"})); if(n>1) L.push(under(B[6],"지켜지는 칸",{tone:"ok"})); return {B,L,V:[[0,0,120]]}; }},
      {n:"되짚기",k:"직접 해보기",h:"방 하나를 다섯 눈으로",
       b:`<p>마지막이에요. 6m × 5m × 3m 방을 앱에서 배운 다섯 가지로 점검해 봐요.</p>`,
       c:S=>{ const T=[
           ["겨울 정오 해 높이","90 − 37.5 − 23.4","<b>29.1도</b>, 볕이 깊이 들어요"],
           ["벽을 지나는 열","U 0.2 × 15m² × 20도","<b>60W</b>"],
           ["3명일 때 필요한 환기","0.018 × 3 ÷ 0.00058","약 <b>93m³/시</b>"],
           ["울림 시간","0.16 × 90 ÷ 24","<b>0.6초</b>, 말하기에 좋아요"],
           ["문까지 걷기","8m ÷ 초속 1m","<b>8초</b>"]][S.room];
         return ctl(picks("점검","room",["빛","열","공기","소리","피난"],S.room))+`<p>${T[0]}<br>${T[1]} = ${T[2]}</p>`; },
       r:`하나를 바꾸면 다른 것도 달라져요. 큰 창은 밝지만 열과 소리에 약할 수 있어요.`,
       scene:S=>{ const a=room(3,3,{low:1,eye:S.room===4?.6:0,fire:0,folk:3,bell:S.room===4?1:0,w:250,d:200}), B=[a]; if(S.room===0) B.push(part("bar","mk",-190,-30,{w:30,d:30,z:120,h:30,m:"sun"})); if(S.room===2) B.push(part("archenv4Hx","hx",-220,40,{w:80,d:70,h:40,warm:1,cold:1})); if(S.room===3) B.push(part("monitor","sp",200,20)); if(S.room===4) B.push(part("bar","ex",175,0,{w:14,d:60,h:80,m:"green"})); if(S.room===1) B.push(part("bar","wl",180,0,{w:36,d:150,h:110,m:"card"})); return {B,L:[above(a,["햇빛","벽의 열","숨 쉬는 공기","소리 울림","나가는 길"][S.room],{tone:"sun"})],V:[[-240,0,0],[220,0,0]]}; }}
    ]};
})();
