"use strict";
/* ═════════ 4장 전용 부품 (power4...) ═════════ */
ART.power4Plant=(w,d,h,o)=>{
  const st=o.st||"ok", kind=o.kind||"gen", off=st==="off", lvl=Math.max(0,Math.min(1,o.lvl??(off?0:.7)));
  if(kind==="solar"){
    let s=cube(0,0,0,w,d,10,MAT.steel)+cube(w*.06,d*.1,10,w*.88,d*.8,h*.28,off?MAT.off:MAT.navy);
    const Z=10+h*.28;
    s+=onT(w*.1,d*.15,w*.8,d*.7,Z,off?"#8f97a3":"#24579e");
    for(let i=1;i<4;i++) s+=line([[w*(.1+i*.2),d*.15,Z],[w*(.1+i*.2),d*.85,Z]],"rgba(255,255,255,.55)",1.2);
    for(let i=1;i<3;i++) s+=line([[w*.1,d*(.15+i*.233),Z],[w*.9,d*(.15+i*.233),Z]],"rgba(255,255,255,.55)",1.2);
    s+=onF(w*.16,10+h*.08,w*.68,h*.12,d*.9,off?"#6b7280":LED[st]);
    return s;
  }
  if(kind==="hydro"){
    let s=cube(0,0,0,w,d,h*.74,off?MAT.off:MAT.steel);
    s+=onT(w*.06,d*.06,w*.88,d*.48,h*.74,off?"#959da7":"#4da6e0");
    s+=onF(w*.3,h*.1,w*.4,h*.6,d,off?"#8c949f":"#72c6f7",'class="k"');
    s+=cube(w*.12,d*.56,h*.74,w*.76,d*.36,h*.22,mat(o,"acc"));
    s+=onF(w*.2,h*.8,w*.12,h*.09,d*.92,LED[st],'class="n led"');
    if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.55,40,"#ff6b57",4.5);
    return s;
  }
  const bodyM=mat(o,kind==="nuc"?"white":kind==="black"?"green":"navy");
  let s=cube(0,0,0,w,d,h*.62,bodyM);
  if(kind==="nuc"){
    s+=cyl(w*.38,d*.46,h*.62,w*.26,h*.28,off?MAT.off:MAT.steel)+disc(w*.38,d*.46,h*.9,w*.18,"rgba(255,255,255,.5)",NOL);
    s+=cube(w*.66,d*.22,h*.62,w*.24,d*.56,h*.18,MAT.steel);
  }else{
    s+=cyl(w*.28,d*.34,h*.62,w*.09,h*.34,MAT.steel)+cyl(w*.56,d*.34,h*.62,w*.09,h*.24,MAT.steel);
    if(!off&&st!=="bad"&&lvl>0){
      const [ax,ay]=P(w*.28,d*.34,h*.98);
      s+=`<circle class="n" cx="${ax.toFixed(1)}" cy="${(ay-5).toFixed(1)}" r="6" style="fill:rgba(255,255,255,.55)"/>`;
    }
  }
  s+=onF(w*.1,h*.14,w*.8,h*.34,d,off?"#7d858f":"#16203a",'class="k"');
  s+=onF(w*.15,h*.26,w*.09,h*.1,d,LED[st],off?NOL:'class="n led"');
  const bars=5, lit=off?0:Math.round(lvl*bars);
  for(let i=0;i<bars;i++){
    const fill=i<lit?(st==="bad"?LED.bad:st==="busy"?LED.busy:LED.ok):"#3d4c68";
    s+=onF(w*(.31+i*.11),h*.21,w*.08,h*.2,d,fill);
  }
  s+=ico("bolt","R",w,d*.5,h*.32,Math.min(d,h*.55)*.62,off?"#5c6573":"#fff",2.2);
  if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.52,42,"#ff6b57",4.5);
  return s;
};
SIZE.power4Plant=[92,78,96];

ART.power4Pylon=(w,d,h,o)=>{
  const st=o.st||"ok", off=st==="off", hot=Math.max(0,Math.min(1,o.hot||0));
  let s=cube(w*.16,d*.16,0,w*.68,d*.68,10,MAT.steel);
  if(o.dc){
    s+=cube(w*.1,d*.14,10,w*.8,d*.72,h*.44,mat(o,"violet"));
    s+=cyl(w*.32,d*.5,10+h*.44,w*.12,h*.24,MAT.steel)+cyl(w*.68,d*.5,10+h*.44,w*.12,h*.24,MAT.steel);
    s+=line([[w*.32,d*.5,10+h*.68],[w*.32,d*.5,h*.94]],"#4a5b79",2.6)+line([[w*.68,d*.5,10+h*.68],[w*.68,d*.5,h*.94]],"#4a5b79",2.6);
    s+=word("DC","F",w*.5,d*.86,10+h*.22,18,"#fff");
    if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.52,42,"#ff6b57",4.5);
    return s;
  }
  const c=off?"#8c949f":st==="bad"?"#c94836":hot>.6?"#d94e34":hot>.3?"#d98b26":"#3a4a63";
  const b0=[[w*.22,d*.22,10],[w*.78,d*.22,10],[w*.78,d*.78,10],[w*.22,d*.78,10]];
  const t0=[[w*.42,d*.42,h*.9],[w*.58,d*.42,h*.9],[w*.58,d*.58,h*.9],[w*.42,d*.58,h*.9]];
  const lerp=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
  for(let i=0;i<4;i++) s+=line([b0[i],t0[i]],c,2.4);
  for(const k of [.28,.56,.82]){
    const r=[0,1,2,3].map(i=>lerp(b0[i],t0[i],k));
    s+=line([r[0],r[1],r[2],r[3],r[0]],c,1.6);
  }
  for(let j=0;j<2;j++){
    const k1=j*.35, k2=(j+1)*.35;
    s+=line([lerp(b0[3],t0[3],k1),lerp(b0[2],t0[2],k2)],c,1.3)+line([lerp(b0[2],t0[2],k1),lerp(b0[3],t0[3],k2)],c,1.3);
  }
  for(const [kz,sp] of [[.58,.46],[.80,.36]]){
    const z=10+(h*.9-10)*kz, arm=[[w*.5,d*(.5-sp),z],[w*.5,d*(.5+sp),z]];
    s+=line(arm,c,3.2);
    for(const y of [d*(.5-sp),d*(.5+sp)]) s+=line([[w*.5,y,z],[w*.5,y,z-12]],hot>.35?"#ff6b57":"#55a66d",3.4);
  }
  if(o.kv) s+=word(o.kv,"F",w*.5,d*.84,22,13,"#23211d");
  if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.54,42,"#ff6b57",4.5);
  return s;
};
SIZE.power4Pylon=[82,72,128];

ART.power4Batt=(w,d,h,o)=>{
  const st=o.st||"ok", off=st==="off", kind=o.kind||"ess", soc=Math.max(0,Math.min(1,o.soc??.6)), chg=o.chg||0;
  if(kind==="pump"){
    let s=cube(0,0,0,w,d,h*.78,off?MAT.off:MAT.steel);
    const wh=Math.max(.08,soc)*h*.52;
    s+=onF(w*.12,h*.12,w*.76,h*.54,d,"#1b2a44",'class="k"')+onF(w*.15,h*.14,w*.7,wh,d,off?"#8c949f":"#4db2eb");
    s+=onT(w*.08,d*.08,w*.84,d*.84,h*.78,off?"#9aa2ad":soc>.15?"#58b8ef":"#32445e");
    return s;
  }
  if(kind==="heat"){
    let s=cyl(w*.5,d*.5,0,Math.min(w,d)*.44,h*.86,mat(o,"bad"));
    const [a,b]=P(w*.5,d*.5,h*.44);
    s+=`<rect x="${(a-18).toFixed(1)}" y="${(b-12).toFixed(1)}" width="36" height="24" rx="5" style="fill:#1c2538"/>`;
    s+=`<rect class="n" x="${(a-14).toFixed(1)}" y="${(b-7).toFixed(1)}" width="${(28*soc).toFixed(1)}" height="14" rx="3" style="fill:#ffb84d"/>`;
    return s;
  }
  if(kind==="h2"){
    let s=cube(0,0,0,w,d,10,MAT.steel);
    s+=cyl(w*.32,d*.5,10,w*.2,h*.76,mat(o,"teal"))+cyl(w*.68,d*.5,10,w*.2,h*.76,mat(o,"teal"));
    s+=word("H2","F",w*.5,d*.86,h*.42,17,"#fff");
    return s;
  }
  let s=cube(0,0,0,w,d,h*.84,mat(o,"white"))+cube(w*.16,d*.2,h*.84,w*.68,d*.6,h*.14,MAT.steel);
  s+=onF(w*.1,h*.16,w*.8,h*.52,d,off?"#7d858f":"#16203a",'class="k"');
  const cells=5, lit=off?0:Math.round(soc*cells), fill=soc<.25?LED.bad:soc<.45?LED.busy:LED.ok;
  for(let i=0;i<cells;i++) s+=onF(w*(.15+i*.142),h*.24,w*.11,h*.36,d,i<lit?fill:"#3a4864");
  s+=ico("bolt","R",w,d*.5,h*.44,Math.min(d,h)*.52,chg>0?LED.ok:chg<0?LED.busy:off?"#6b7280":"#35445f",2.4);
  if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.5,42,"#ff6b57",4.5);
  return s;
};
SIZE.power4Batt=[96,74,84];

/* ═════════ 기존 레슨 KEEP["grid"] 확장 (6 → 8단계) ═════════ */
{
  const PLANTS=[
    {id:"sun",nm:"태양광",kind:"solar",cap:20,cost:0,m:"sun"},
    {id:"nuc",nm:"원전",kind:"nuc",cap:40,cost:1,m:"white"},
    {id:"coal",nm:"석탄",kind:"gen",cap:30,cost:7,m:"steel"},
    {id:"gas",nm:"가스",kind:"gas",cap:30,cost:13,m:"acc"}
  ];
  const dispatch=need=>{
    let rem=need, tot=0, last="태양광";
    const out=PLANTS.map(p=>{
      const use=Math.min(p.cap,Math.max(0,rem));
      rem-=use; tot+=use*p.cost;
      if(use>0) last=p.nm;
      return {...p,use};
    });
    return {out,last,avg:need?tot/need:0,marg:out.filter(p=>p.use>0).at(-1)?.cost??0};
  };
  const SIT=[["평년",90,0],["폭염 (+15)",105,0],["폭염+고장",105,15]];
  more(KEEP["grid"],{
    init:{mNeed:75,pkCap:115,pkSit:0},
    goals:[["값싼 발전소부터 켜는 순서",0],["최대 수요와 예비 전력",1]],
    steps:[
      {n:"켜는 순서",k:"직접 해보기",h:"연료비가 싼 발전소부터 켜요",legend:"연료비와 출력은 이해를 돕기 위해 만든 예시예요.",
       b:`<p>발전소마다 연료비가 달라요. 전력망은 <b>싼 곳부터 차례로</b> 켜서 수요를 채워요.</p>`,
       c:S=>{ const d=dispatch(S.mNeed); return ctl(range("필요한 전력(수요)","mNeed",S.mNeed,20,115,5,S.mNeed+" MW","20 MW","115 MW"))+`<p>마지막에 켠 곳은 <b>${d.last}</b>, 평균 연료비는 <b>${d.avg.toFixed(1)}만 원/MWh</b>예요.${S.mNeed>90?" 비싼 가스까지 켰어요.":S.mNeed<=60?" 싼 발전소만으로 충분해요.":""}</p>`; },
       r:`실제 전력 시장에서도 싼 발전소부터 들어가고, 마지막 발전소 값이 기준 가격이 되는 경우가 많아요.`,
       hud:S=>{ const d=dispatch(S.mNeed); return [["수요",S.mNeed+" MW",0],["마지막 발전소",d.last,1],["평균 연료비",d.avg.toFixed(1)+"만 원",0]]; },
       scene:S=>{
         const d=dispatch(S.mNeed), B=[], L=[];
         d.out.forEach((p,i)=>{
           const x=-240+i*160, on=p.use>0;
           const pl=part("power4Plant","mp"+i,x,-45,{w:76,d:64,h:76,kind:p.kind,m:p.m,st:on?"ok":"off",lvl:p.use/p.cap});
           const br=part("bar","mb"+i,x,70,{w:46,d:42,h:Math.max(4,p.use*3.2),m:on?(p.m==="white"?"navy":p.m):"off",grow:1});
           B.push(pl,br);
           L.push(above(pl,`${p.nm} ${p.cost}만`,{tone:on?"":"mute"}));
           L.push(under(br,on?`${p.use} MW`:"대기",{tone:on?"sun":"mute"}));
         });
         return {B,L,V:[[-260,-50,145],[260,80,145]]};
       }},
      {n:"예비 전력",k:"직접 해보기",h:"가장 많이 쓰는 날에 대비해요",legend:"가상 도시의 최대 수요와 예비율 계산이에요.",
       b:`<p>폭염·한파에 발전기가 고장 나도 버티려고 남는 여력인 <b>예비 전력</b>을 둬요.</p>`,
       c:S=>{
         const [,need,trip]=SIT[S.pkSit], avail=S.pkCap-trip, res=avail-need, rate=res/need*100;
         return ctl(picks("날씨와 설비","pkSit",SIT.map(x=>x[0]),S.pkSit)+range("준비한 공급 능력","pkCap",S.pkCap,95,135,5,S.pkCap+" MW","95 MW","135 MW"))+`<p>${res<0?`<b>${Math.abs(res)} MW가 모자라요.</b> 공급을 늘려야 해요.`:rate<10?`예비 전력이 <b>${res} MW (${rate.toFixed(1)}%)</b>뿐이라 빠듯해요.`:`예비 전력이 <b>${res} MW (${rate.toFixed(1)}%)</b>로 넉넉해요.`}</p>`;
       },
       r:`우리나라 전력망은 예비 전력이 줄어들면 준비·관심·주의·경계·심각 단계로 대응해요.`,
       hud:S=>{
         const [,need,trip]=SIT[S.pkSit], res=S.pkCap-trip-need, rate=res/need*100;
         return [["최대 수요",need+" MW",0],["예비 전력",res>=0?res+" MW":Math.abs(res)+" MW 부족",1],["상태",res<0?"부족 위험":rate<10?"여유 빠듯":"안정",res<0||rate<10?1:0]];
       },
       scene:S=>{
         const [,need,trip]=SIT[S.pkSit], avail=S.pkCap-trip, res=avail-need;
         const city=part("tower","pkc",-230,0,{st:res<0?"bad":"ok",m:"white"});
         const db=part("bar","pkdb",-85,0,{w:54,d:54,h:need*1.6,m:"sun",grow:1});
         const sb=part("bar","pksb",65,0,{w:54,d:54,h:avail*1.6,m:res<0?"bad":res/need<.1?"sun":"green",grow:1});
         const pl=part("power4Plant","pkp",230,0,{kind:"gen",st:trip?"bad":"ok",lvl:Math.min(1,need/Math.max(1,avail))});
         return {B:[city,db,sb,pl],L:[under(city,"최대 수요 도시"),above(db,`수요 ${need} MW`,{tone:"sun"}),under(sb,`공급 ${avail} MW`,{tone:res<0?"bad":"ok"}),above(pl,trip?"15 MW 고장":"정상 운전",{tone:trip?"bad":"ok"})],W:[{...link(pl,sb),flow:go2(1.4,"green")},{...link(db,city),flow:go2(1.4,res<0?"bad":"sun")}],V:[[0,0,230]]};
       }}
    ]
  });
}

/* ═════════ 새 레슨 1: 60Hz를 지키는 일 (FREQ) ═════════ */
const FREQ=(()=>{
  const SBASE=100, F0=60;
  // 스윙 방정식 모의실험 (0.5초 간격, 20초): 관성 H, 부하 감쇠 D, 조속기 on/off
  const sim=memo((dp,gov)=>{
    const H=5, D=2, R=.05, tau=3, dt=.5, arr=[];
    let f=F0, pg=0;
    for(let i=0;i<=40;i++){
      const t=i*dt, imb=t>=1?-dp:0;
      const df=f-F0;
      const target=gov?Math.min(16,Math.max(0,-df/(R*F0)*SBASE)):0;
      pg+=(target-pg)*(dt/tau);
      const pNet=imb+pg-D*(df/F0)*SBASE;
      f+=pNet/(2*H*SBASE)*F0*dt;
      f=Math.max(57.5,Math.min(61.5,f));
      arr.push(Math.round(f*100)/100);
    }
    return arr;
  });
  const RES=[
    ["배터리","1초 미만",.5,59.94,"ess","1초도 안 돼 전기를 밀어 넣어 주파수 하락을 바로 잡아요."],
    ["회전 터빈","약 5초",5,59.78,"gen","돌고 있는 발전기가 밸브를 열어 몇 초 안에 출력을 올려요."],
    ["꺼진 가스","약 15분",900,58.6,"gas","불을 붙이고 속도를 올리는 데 10~15분쯤 걸려 첫 충격엔 늦어요."],
    ["꺼진 석탄","수 시간",14400,58.1,"nuc","보일러를 데우는 데 몇 시간이 걸려 긴급 예비로는 못 써요."]
  ];
  const zoneInfo=f=>f>=59.8&&f<=60.2?["정상 운전","ok","모두 연결"]:f>=59.2&&f<=60.5?["예비 투입","sun","출력 조절 중"]:f>=58.5?["일부 부하 차단","bad","덜 급한 구역 차단"]:["발전기 보호 정지","bad","터빈 보호 차단"];
  return {id:"freq",title:"60Hz를 지키는 일",sub:"공급과 수요가 어긋나는 순간 발전기 회전수가 바로 흔들려요.",legend:SIM,key:"주파수 60Hz 관성 조속기 예비력 동기화 저주파수 차단",
    init:()=>({step:0,imb:1,iner:0,dp:8,gov:1,tick:40,res:1,fq:600}),
    enter:S=>{ S.tick=40; },
    acts:{run:S=>{ if(S.tick>=40) return false; S.tick=Math.min(40,S.tick+2); if(S.tick>=40) return false; }, reset:S=>{ S.tick=0; }},
    goals:[["공급과 수요의 실시간 균형",0],["회전 관성과 주파수 기울기",1],["조속기의 자동 출력 조절",3],["예비 발전기의 반응 속도",4],["저주파수 보호 장치와 동기화",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["목표 주파수","60.00 Hz",1],["공급 = 수요","100 MW",0]];
      if(s===1){ const d=[0,-10,10][S.imb], H=S.iner?2:5, sl=d/(2*H*SBASE)*F0; return [["전력 차이",d===0?"균형":(d>0?"+":"")+d+" MW",0],["초당 변화",sl.toFixed(2)+" Hz/초",1]]; }
      if(s===2){ const a=sim(S.dp,0), f=a[S.tick]; return [["경과 시간",(S.tick*.5).toFixed(1)+"초",0],["현재 주파수",f.toFixed(2)+" Hz",1]]; }
      if(s===3){ const a=sim(S.dp,S.gov), mn=Math.min(...a); return [["가장 낮은 값",mn.toFixed(2)+" Hz",1],["20초 뒤",a.at(-1).toFixed(2)+" Hz",0]]; }
      if(s===4) return [["반응 시간",RES[S.res][1],1],["예상 최저",RES[S.res][3].toFixed(2)+" Hz",0]];
      if(s===5){ const f=S.fq/10, z=zoneInfo(f); return [["주파수",f.toFixed(1)+" Hz",1],["보호 동작",z[0],z[1]==="bad"?1:0]]; }
      return [["전국 계통","60.00 Hz",1],["연결 조건","전압·주파수·위상",0]];
    },
    steps:[
      {n:"실시간 균형",k:"개념",h:"전기는 만드는 즉시 써야 해요",legend:EX,
       b:`<p>2인용 자전거에서 뒤 사람이 페달을 멈추면 앞사람도 느려져요. 전력망도 <b>공급과 수요가 매 순간 같아야</b> 일정하게 돌아요.</p><p>교류가 1초에 오가는 횟수가 <b>주파수</b>예요. 우리나라는 60Hz를 기준 삼아요.</p>`,
       r:`전기는 물처럼 창고에 저절로 쌓이지 않아요. 그래서 관제실이 1초 단위로 주파수를 지켜봐요.`,
       scene:()=>{
         const p=part("power4Plant","fg",-240,0,{kind:"gen",lvl:.75}), py=part("power4Pylon","fpy",-30,0,{kv:"345kV"}), c=part("tower","fc",190,0,{m:"white"}), m=part("monitor","fm",-30,-150,{w:118,h:92,data:[.5,.5,.5,.5,.5,.5,.5],text:"60Hz",fs:18});
         return {B:[m,p,py,c],L:[under(p,"발전소 100 MW"),under(py,"송전선"),under(c,"도시 100 MW"),above(m,"60.00 Hz 균형",{tone:"ok"})],W:[{...link(p,py),flow:go2(1.4,"green")},{...link(py,c),flow:go2(1.4,"sun")}]};
       }},
      {n:"회전 관성",k:"직접 해보기",h:"수요가 뛰면 발전기가 느려져요",
       b:`<p>수요가 갑자기 늘면 무거운 터빈의 <b>회전 관성</b>으로 첫 몇 초를 버티며 회전이 느려져요.</p>`,
       c:S=>{
         const d=[0,-10,10][S.imb], H=S.iner?2:5, sl=d/(2*H*SBASE)*F0;
         return ctl(picks("수요 변화","imb",["균형","+10 MW","−10 MW"],S.imb)+picks("터빈 관성","iner",["큼 (대형 터빈)","작음 (인버터)"],S.iner))+`<p>${d===0?"공급과 수요가 같아 60Hz를 지켜요.":`초당 <b>${Math.abs(sl).toFixed(2)} Hz</b>씩 ${d<0?"내려가요":"올라가요"}. ${S.iner?"관성이 작아 더 가파르게 흔들려요.":"큰 관성이 변화를 늦춰 줘요."}`}</p>`;
       },
       r:`회전 덩어리가 없는 태양광·풍력이 늘수록 관성이 줄어 빠른 배터리 제어가 중요해져요.`,
       scene:S=>{
         const d=[0,-10,10][S.imb], H=S.iner?2:5, sl=d/(2*H*SBASE)*F0;
         const tr=seq(8,i=>Math.max(.05,Math.min(.95,.5+sl*i*.18)));
         const p=part("power4Plant","fg",-220,0,{kind:S.iner?"solar":"gen",st:d<0?(S.iner?"bad":"busy"):"ok",lvl:d<0?1:.7});
         const m=part("monitor","fm",10,0,{data:tr,st:d===0?"ok":Math.abs(sl)>1?"bad":"busy"});
         const c=part("tower","fc",240,0,{m:"white"});
         return {B:[p,m,c],L:[under(p,S.iner?"관성 작음":"큰 터빈 관성"),above(m,d===0?"변화 없음":`${sl>0?"+":""}${sl.toFixed(2)} Hz/초`,{tone:d===0?"ok":Math.abs(sl)>1?"bad":"sun"}),under(c,`수요 ${100-d} MW`)],W:[{...link(p,m),flow:go2(d<0?2.4:1.3,d<0?"bad":"green")},{...link(m,c),flow:go2(1.4,"sun")}]};
       }},
      {n:"주파수 실험",k:"직접 해보기",h:"그대로 두면 계속 떨어져요",
       b:`<p>100 MW 계통에서 발전기 일부가 갑자기 멈췄어요. 연료를 더 넣지 않으면 어떻게 될까요?</p>`,
       c:S=>{
         const a=sim(S.dp,0), f=a[S.tick];
         return ctl(range("부족해진 전력","dp",S.dp,2,14,2,S.dp+" MW","2 MW","14 MW")+playBtn("run","20초 모의실험",120)+act("reset","0초부터",1))+`<p>${(S.tick*.5).toFixed(1)}초 주파수는 <b>${f.toFixed(2)} Hz</b>예요. ${f<59.2?"위험 선(59.2 Hz) 아래로 내려갔어요.":"자동 조절 없이는 60Hz로 못 돌아와요."}</p>`;
       },
       scene:S=>{
         const a=sim(S.dp,0), sub=a.slice(0,Math.max(2,S.tick+1)), norm=sub.map(v=>(v-57.8)/2.7);
         const f=a[S.tick], p=part("power4Plant","fg",-230,0,{st:f<59.2?"bad":f<59.8?"busy":"ok",lvl:1-S.dp/20});
         const m=part("monitor","fm",40,0,{w:190,h:136,data:norm,st:f<59.2?"bad":f<59.8?"busy":"ok"});
         const b=part("bar","fbar",250,0,{h:Math.max(8,(f-57.5)*70),m:f<59.2?"bad":f<59.8?"sun":"green",grow:1});
         return {B:[p,m,b],L:[under(p,`부족 ${S.dp} MW`),above(m,"주파수 변화 (20초)",{tone:"mute"}),above(b,f.toFixed(2)+" Hz",{tone:f<59.2?"bad":"sun"})],W:[{...link(p,m),flow:go2(1.8,"bad")}],V:[[250,0,190]]};
       }},
      {n:"자동 조절",k:"직접 해보기",h:"느려지면 저절로 연료를 넣어요",
       b:`<p>회전이 느려지면 증기·가스 밸브를 자동으로 여는 장치가 <b>조속기</b>예요.</p>`,
       c:S=>{
         const a=sim(S.dp,S.gov), mn=Math.min(...a), end=a.at(-1);
         return ctl(picks("조속기","gov",["끔 (관성만)","켜기 (자동)"],S.gov)+range("부족한 전력","dp",S.dp,2,14,2,S.dp+" MW","2 MW","14 MW"))+`<p>${S.gov?`최저 <b>${mn.toFixed(2)} Hz</b>에서 멈추고 <b>${end.toFixed(2)} Hz</b>로 안정됐어요.`:`조속기가 없어 <b>${end.toFixed(2)} Hz</b>까지 쭉 떨어졌어요.`}</p>`;
       },
       r:`조속기가 몇 초 안에 하락을 멈추고, 뒤이어 관제실 자동 제어(AGC)가 60.00 Hz로 되돌려요.`,
       scene:S=>{
         const a=sim(S.dp,S.gov), norm=a.map(v=>(v-57.8)/2.7), mn=Math.min(...a);
         const p=part("power4Plant","fg",-240,0,{st:mn<59.2?"bad":"ok",lvl:S.gov?.95:.6});
         const g=part("hub","fgov",-40,0,{icon:"gear",m:S.gov?"green":"off",st:S.gov?"ok":"off"});
         const m=part("monitor","fm",195,0,{w:160,h:126,data:norm,st:mn<59.2?"bad":mn<59.8?"busy":"ok"});
         return {B:[p,g,m],L:[under(p,S.gov?"연료 자동 증량":"출력 고정"),above(g,S.gov?"조속기 켜짐":"조속기 꺼짐",{tone:S.gov?"ok":"mute"}),above(m,`최저 ${mn.toFixed(2)} Hz`,{tone:mn<59.2?"bad":"ok"})],W:[{...link(p,g),flow:go2(1.2,S.gov?"green":"bad")},{...link(g,m),flow:go2(1.2,S.gov?"sun":"bad")}]};
       }},
      {n:"예비 발전기",k:"직접 해보기",h:"미리 돌며 기다리는 예비 전력",legend:"반응 시간과 최저 주파수는 10 MW 이탈 기준의 예시예요.",
       b:`<p>갑작스런 고장에 대비해 <b>운전 예비력</b>을 둬요. 설비마다 반응 속도가 크게 달라요.</p>`,
       c:S=>ctl(picks("예비 수단","res",RES.map(r=>r[0]),S.res))+`<p>반응 <b>${RES[S.res][1]}</b>: ${RES[S.res][5]}</p>`,
       r:`빠른 배터리와 회전 예비력이 첫 몇 초를 막고, 대기 발전기가 뒤를 이어받아요.`,
       scene:S=>{
         const [nm,tm,sec,mn,kd]=RES[S.res];
         const src=kd==="ess"?part("power4Batt","fr",-220,0,{kind:"ess",soc:.85,chg:-1}):part("power4Plant","fr",-220,0,{kind:kd,st:sec>60?"busy":"ok",lvl:sec>60?.2:.85});
         const ck=part("clock","fck",0,0,{t:Math.min(.95,Math.log10(sec+1)/4.3),st:sec>60?"bad":"ok"});
         const h=part("hub","fgrid",220,0,{icon:"bolt",m:mn<59.2?"bad":"green",st:mn<59.2?"bad":"ok"});
         return {B:[src,ck,h],L:[under(src,nm),above(ck,tm,{tone:sec>60?"bad":"ok"}),under(h,`최저 ${mn.toFixed(2)} Hz`,{tone:mn<59.2?"bad":"ok"})],W:[{...link(src,ck),flow:sec>60?null:go2(1,"green")},{...link(ck,h),flow:sec>60?go2(4,"bad",1):go2(1,"green")}]};
       }},
      {n:"보호 장치",k:"직접 해보기",h:"너무 벗어나면 스스로 끊어요",legend:"구간별 기준은 이해를 돕기 위해 단순화한 예시예요.",
       b:`<p>주파수가 너무 떨어지면 터빈 날개가 상할 수 있어 <b>저주파수 차단</b> 장치가 움직여요.</p>`,
       c:S=>{
         const f=S.fq/10, [st]=zoneInfo(f);
         return ctl(range("현재 주파수","fq",S.fq,575,605,1,f.toFixed(1)+" Hz","57.5 Hz","60.5 Hz"))+`<p>상태: <b>${st}</b>. ${f<58.5?"터빈을 지키려 발전기가 계통에서 떨어져요.":f<59.2?"덜 급한 구역을 잠시 끊어 전체 정전을 막아요.":f<59.8||f>60.2?"예비 전력을 넣거나 출력을 조절해요.":"안전 범위라 모두 정상이에요."}</p>`;
       },
       r:`일부 구역을 먼저 끊는 것이 전국 발전기가 한꺼번에 꺼지는 큰 정전을 막는 방패예요.`,
       scene:S=>{
         const f=S.fq/10, tripGen=f<58.5, tripSub=f<59.2;
         const p=part("power4Plant","fg",-240,0,{st:tripGen?"off":"ok",lvl:tripGen?0:.8});
         const br=part("breaker","fbr",-40,0,{open:tripGen?1:tripSub?2:0});
         const t1=part("tower","ft1",200,-95,{icon:"heart",st:tripGen?"off":"ok"});
         const t2=part("tower","ft2",200,95,{st:tripSub?"off":"ok"});
         return {B:[p,br,t1,t2],L:[under(p,tripGen?"터빈 보호 정지":"발전소"),above(br,f.toFixed(1)+" Hz",{tone:tripSub?"bad":"ok"}),above(t1,tripGen?"비상 전원 전환":"중요 시설 유지",{tone:tripGen?"bad":"ok"}),under(t2,tripSub?"자동 부하 차단":"일반 구역",{tone:tripSub?"bad":"mute"})],W:[{...link(p,br),tone:tripGen?"cut":"road",flow:tripGen?null:go2(1.4,"green")},{...link(br,t1,{at:75}),tone:tripGen?"cut":"road",flow:tripGen?null:go2(1.4,"sun")},{...link(br,t2,{at:75}),tone:tripSub?"cut":"road",flow:tripSub?null:go2(1.4,"sun")}]};
       }},
      {n:"함께 돌기",k:"개념",h:"전국 발전기가 한 박자로 돌아요",legend:EX,
       b:`<p>전국 수백 대 발전기는 전선으로 묶여 톱니바퀴처럼 <b>정확히 같은 60Hz</b>로 돌아요. 이걸 <b>동기화</b>라고 해요.</p><p>새 발전기를 연결할 때는 전압·주파수·박자(위상) 셋을 맞춘 뒤 스위치를 닫아요.</p>`,
       r:`박자가 어긋난 채 연결하면 큰 충격 전류가 흘러 발전기가 상할 수 있어, 동기 검정기로 꼭 확인해요.`,
       scene:()=>{
         const ps=[-1,0,1].map(i=>part("power4Plant","fs"+i,-210,i*135,{w:76,d:64,h:76,kind:["nuc","gen","hydro"][i+1],lvl:.75}));
         const h=part("hub","fhub",40,0,{icon:"bolt",m:"acc"});
         const m=part("monitor","fmon",240,0,{data:[.5,.85,.5,.15,.5,.85,.5],text:"60Hz",fs:18});
         return {B:[...ps,h,m],L:[...ps.map((p,i)=>above(p,["서쪽 원전","중부 가스","동쪽 수력"][i],{tone:"mute"})),under(h,"전국 전력망"),above(m,"한 박자 60Hz",{tone:"ok"})],W:[...ps.map(p=>({...link(p,h,{at:-75}),flow:go2(1.4,"green",1)})),{...link(h,m),flow:go2(1.2,"sun")}]};
       }}
    ]};
})();

/* ═════════ 새 레슨 2: 멀리 보내기 (TRANSMISSION) ═════════ */
const TRANSMISSION=(()=>{
  const VOLTS=[50,100,200,400], P_MW=100, R_LINE=10;
  const lossOf=kv=>{ const I=P_MW*1000/kv, loss=I*I*R_LINE/1e6; return {I,loss,pct:loss/P_MW*100}; };
  const TIERS=[
    ["765 kV 초고압","발전소에서 수도권으로 아주 멀리 보내는 고속도로예요.","345·765 kV 철탑"],
    ["154 kV 변전소","도시 근처 변전소에서 전압을 낮춰 구역별로 나눠요.","도시 변전소"],
    ["22.9 kV 배전","동네 전봇대와 땅속 전선으로 아파트·상가 앞까지 와요.","동네 배전선"],
    ["220 V 콘센트","건물 변압기에서 안전하게 낮춰 가전제품에 꽂아 써요.","우리 집 220V"]
  ];
  const HVDC_COST=(sea,km)=>sea?{ac:25+km*1.15,dc:85+km*.45}:{ac:20+km*.24,dc:95+km*.12};
  const ROUTES=[
    ["동해안→수도권 300km 대용량",0,"육상 중·장거리 대용량에는 초고압 교류 송전탑이 효율적이에요."],
    ["육지→제주 해저 100km",1,"긴 해저 케이블은 교류 손실이 커서 직류 송전(HVDC)이 유리해요."],
    ["도심 변전소→아파트 3km",2,"도심 짧은 구간은 안전과 미관을 위해 중압 지중 케이블을 써요."]
  ];
  const MODES=["교류 철탑","해저 직류","지중 케이블"];
  return {id:"transmission",title:"멀리 보내기",sub:"발전소에서 만든 전기를 열로 잃지 않고 도시까지 옮겨요.",legend:"계산을 쉽게 보려고 전선 한 쌍 기준으로 I = P ÷ V, 손실 = I² × R을 구했어요.",key:"송전 저항 손실 고압 765kV HVDC 직류 지중 송전탑",
    init:()=>({step:0,km:100,th:1,amp:200,res:4,vi:1,tier:0,sea:0,dkm:200,sc:0,ch:0}),
    goals:[["전선 길이·굵기와 저항",0],["전류 제곱에 비례하는 열 손실",1],["전압을 높여 손실 줄이기",2],["초고압에서 220V까지",3],["직류 송전과 지중·철탑 선택",4]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const r=S.km/100*(20/[1,2,4][S.th]); return [["거리",S.km+" km",0],["전선 저항",r.toFixed(1)+" Ω",1]]; }
      if(s===1){ const kw=S.amp*S.amp*S.res/1000; return [["전류",S.amp+" A",0],["열 손실",num(kw)+" kW",1]]; }
      if(s===2){ const v=VOLTS[S.vi], o=lossOf(v); return [["전류",num(o.I)+" A",0],["열 손실",`${o.loss.toFixed(1)} MW (${o.pct.toFixed(1)}%)`,1]]; }
      if(s===3) return [["구간",TIERS[S.tier][2],0],["전압",TIERS[S.tier][0].split(" ")[0]+" "+TIERS[S.tier][0].split(" ")[1],1]];
      if(s===4){ const c=HVDC_COST(S.sea,S.dkm); return [["교류 비용 지수",num(c.ac),0],["직류 비용 지수",num(c.dc),1],["유리한 쪽",c.dc<c.ac?"직류(HVDC)":"교류(AC)",1]]; }
      if(s===5) return [["가공(철탑)","저렴·냉각 쉬움",0],["지중(땅속)","미관·태풍 안전",0]];
      return [["상황",ROUTES[S.sc][0].split(" ")[0],0],["선택 결과",S.ch===ROUTES[S.sc][1]?"잘 맞아요":"다시 골라요",1]];
    },
    steps:[
      {n:"전선 저항",k:"직접 해보기",h:"길고 가늘수록 저항이 커요",legend:"전선 재질은 같은 알루미늄 합금이라고 보고 계산했어요.",
       b:`<p>좁고 긴 빨대로 물을 불기 힘들듯, 전선도 길고 가늘수록 <b>저항</b>(Ω)이 커져요.</p>`,
       c:S=>{ const mul=[1,2,4][S.th], r=S.km/100*(20/mul); return ctl(range("송전 거리","km",S.km,20,200,20,S.km+" km","20 km","200 km")+picks("전선 굵기","th",["가늘게","보통","굵게"],S.th))+`<p>저항은 <b>${r.toFixed(1)} Ω</b>이에요. ${r>=15?"저항이 커서 열 손실 위험이 커요.":"굵을수록 저항은 줄지만 무겁고 비싸져요."}</p>`; },
       r:`무게를 줄이려고 구리보다 가벼운 알루미늄에 강철 심을 넣은 전선을 써요.`,
       scene:S=>{
         const mul=[1,2,4][S.th], r=S.km/100*(20/mul), span=110+S.km*.6;
         const p=part("power4Plant","tp",-250,0,{kind:"gen",lvl:.75}), py=part("power4Pylon","tpy",-250+span,0,{hot:Math.min(1,r/25)});
         const b=part("bar","trb",230,0,{h:Math.max(8,r*5.5),m:r>15?"bad":r>8?"sun":"green",grow:1});
         return {B:[p,py,b],L:[under(p,"발전소"),under(py,`${S.km} km`),above(b,`저항 ${r.toFixed(1)} Ω`,{tone:r>15?"bad":"sun"})],W:[{...link(p,py),tone:S.th===2?"thick":"road",flow:go2(1.4,"sun")}],V:[[230,0,220]]};
       }},
      {n:"열 손실",k:"직접 해보기",h:"전류가 2배면 열 손실은 4배",
       b:`<p>전류가 저항을 지나면 열이 나요. <b>송전 손실 = 전류² × 저항</b>이에요.</p>`,
       c:S=>{ const kw=S.amp*S.amp*S.res/1000; return ctl(range("전류","amp",S.amp,100,500,50,S.amp+" A","100 A","500 A")+range("전선 저항","res",S.res,2,10,2,S.res+" Ω","2 Ω","10 Ω"))+`<p>${S.amp}² × ${S.res} = <b>${num(kw)} kW</b>가 열로 사라져요.</p>`; },
       r:`토스터 열선이 달아오르는 것과 같은 원리예요. 송전선에서는 이 열을 줄여야 해요.`,
       scene:S=>{
         const kw=S.amp*S.amp*S.res/1000, hot=Math.min(1,kw/1000);
         const p=part("power4Plant","tp",-230,0,{lvl:.8}), py=part("power4Pylon","tpy",-10,0,{hot,st:hot>.7?"bad":"ok"});
         const b=part("bar","tlb",220,0,{h:Math.max(8,Math.min(200,kw*.09)),m:hot>.6?"bad":hot>.25?"sun":"green",grow:1});
         return {B:[p,py,b],L:[under(p,`${S.amp} A 출발`),under(py,hot>.5?"전선이 뜨거워져요":"송전선"),above(b,`열 손실 ${num(kw)} kW`,{tone:hot>.6?"bad":"sun"})],W:[{...link(p,py),flow:go2(Math.max(.5,2.2-S.amp/300),hot>.6?"bad":"sun",Math.max(2,Math.round(S.amp/120)))}],V:[[220,0,210]]};
       }},
      {n:"고압의 이유",k:"직접 해보기",h:"전압을 올리면 전류가 줄어요",
       b:`<p><b>100 MW</b>를 보낼 때 전압을 2배 올리면 전류는 반, 손실은 <b>4분의 1</b>이 돼요.</p>`,
       c:S=>{
         const v=VOLTS[S.vi], o=lossOf(v), got=P_MW-o.loss;
         return ctl(picks("송전 전압 (저항 10 Ω)","vi",VOLTS.map(x=>x+" kV"),S.vi))+`<p>전류 <b>${num(o.I)} A</b>, 손실 <b>${o.loss.toFixed(1)} MW</b>, 도착 <b>${got.toFixed(1)} MW</b>예요.</p>`;
       },
       r:`전압을 8배(50 → 400 kV) 올리면 손실이 64분의 1로 줄어 발전소 옆에 승압 변압기를 둬요.`,
       scene:S=>{
         const v=VOLTS[S.vi], o=lossOf(v), got=P_MW-o.loss;
         const p=part("power4Plant","tp",-250,0,{lvl:.85}), py=part("power4Pylon","tpy",-60,0,{kv:v+"kV",hot:Math.min(1,o.pct/35)});
         const bg=part("bar","tgot",125,0,{w:52,d:52,h:Math.max(8,got*1.7),m:"green",grow:1});
         const bl=part("bar","tlos",255,0,{w:52,d:52,h:Math.max(4,o.loss*1.7),m:"bad",grow:1});
         return {B:[p,py,bg,bl],L:[under(p,"100 MW 출발"),above(py,v+" kV",{tone:"sun"}),above(bg,`도착 ${got.toFixed(1)} MW`,{tone:"ok"}),under(bl,`손실 ${o.loss.toFixed(1)} MW`,{tone:o.loss>10?"bad":"mute"})],W:[{...link(p,py),flow:go2(1.3,o.loss>10?"bad":"green")}],V:[[125,0,200]]};
       }},
      {n:"전압 단계",k:"직접 해보기",h:"765kV에서 220V까지",legend:"우리나라 표준 송·배전 전압 단계예요.",
       b:`<p>멀리 갈 땐 초고압이 좋지만 집 안은 위험해요. 그래서 도시에 가까울수록 <b>전압을 낮춰요.</b></p>`,
       c:S=>ctl(picks("구간 보기","tier",["765 kV","154 kV","22.9 kV","220 V"],S.tier))+`<p><b>${TIERS[S.tier][0]}</b>: ${TIERS[S.tier][1]}</p>`,
       r:`전압이 높을수록 땅과 전선 사이를 넓게 띄워야 해 765 kV 철탑은 아주 높아요.`,
       scene:S=>{
         const p=part("power4Plant","tp",-270,0,{w:76,d:64,h:76,m:S.tier===0?"sun":"navy",lvl:.8});
         const py=part("power4Pylon","tpy",-100,0,{kv:"765kV",m:S.tier===0?"sun":"steel",hot:S.tier===0?.4:0});
         const sb=part("hub","tsb",75,0,{icon:"bolt",m:S.tier===1?"sun":S.tier===2?"acc":"navy"});
         const hm=part("tower","thm",250,0,{m:S.tier===3?"sun":"white"});
         const names=["765 kV 철탑","154 kV 변전소","22.9 kV 배전","우리 집 220V"];
         return {B:[p,py,sb,hm],L:[under(p,"발전소"),above(py,names[0],{tone:S.tier===0?"sun":"mute"}),under(sb,S.tier===2?names[2]:names[1],{tone:S.tier===1||S.tier===2?"sun":"mute"}),above(hm,names[3],{tone:S.tier===3?"sun":"mute"})],W:[{...link(p,py),flow:go2(1.2,"green")},{...link(py,sb),flow:go2(1.4,"sun")},{...link(sb,hm),flow:go2(1.6,"acc")}]};
       }},
      {n:"직류 송전",k:"직접 해보기",h:"아주 멀면 직류가 유리해요",legend:"설비·손실 경향을 비교하는 단순 비용 지수 모형이에요.",
       b:`<p><b>초고압 직류(HVDC)</b>는 선로 손실이 적지만 양끝 변환소가 비싸 처음 비용이 커요.</p>`,
       c:S=>{
         const c=HVDC_COST(S.sea,S.dkm), win=c.dc<c.ac;
         return ctl(picks("선로 환경","sea",["육상","해저"],S.sea)+range("송전 거리","dkm",S.dkm,50,900,50,S.dkm+" km","50 km","900 km"))+`<p>${win?`거리가 멀어 <b>직류(HVDC)</b>가 유리해요.`:`변환소 비용 때문에 아직은 <b>교류(AC)</b>가 유리해요.`}</p>`;
       },
       r:`해저 케이블은 교류 손실이 커 육지–제주처럼 수십~100 km만 돼도 직류를 써요.`,
       scene:S=>{
         const c=HVDC_COST(S.sea,S.dkm), win=c.dc<c.ac;
         const py=part("power4Pylon","tdc",-200,0,{dc:win?1:0,kv:win?"":"AC"});
         const ba=part("bar","tac",45,0,{w:56,d:56,h:Math.max(12,Math.min(190,c.ac*.7)),m:win?"steel":"green",grow:1});
         const bd=part("bar","tdc2",205,0,{w:56,d:56,h:Math.max(12,Math.min(190,c.dc*.7)),m:win?"green":"steel",grow:1});
         return {B:[py,ba,bd],L:[under(py,win?"직류(HVDC) 유리":"교류(AC) 유리",{tone:"sun"}),above(ba,`교류 ${num(c.ac)}`,{tone:win?"mute":"ok"}),above(bd,`직류 ${num(c.dc)}`,{tone:win?"ok":"mute"})],V:[[205,0,200]]};
       }},
      {n:"철탑과 땅속",k:"개념",h:"하늘로 보낼까, 땅속으로 묻을까",legend:EX,
       b:`<table class="calc"><tr><th></th><th>가공 (송전탑)</th><th>지중 (땅속)</th></tr><tr><td><b>건설비</b></td><td>상대적으로 저렴</td><td>수 배 이상 비쌈</td></tr><tr><td><b>냉각</b></td><td>공기가 저절로 식힘</td><td>열이 쌓여 관리 필요</td></tr><tr><td><b>날씨·미관</b></td><td>태풍·경관 부담</td><td>바람에 강하고 깔끔</td></tr><tr><td><b>고장 수리</b></td><td>찾고 고치기 빠름</td><td>땅을 파야 해 오래 걸림</td></tr></table><p>그래서 장거리 간선은 철탑, 복잡한 도심은 지중을 많이 써요.</p>`,
       scene:()=>{
         const py=part("power4Pylon","tpy",-190,0,{kv:"345kV"});
         const pd=part("pad","tpd",170,40,{w:190,d:130,h:12,text:"지중 관로"});
         const tw=part("tower","ttw",170,-15,{w:84,d:76,h:110});
         return {B:[py,pd,tw],L:[above(py,"가공 선로 (철탑)",{tone:"sun"}),under(pd,"도심 지중 선로",{tone:"mute"})]};
       }},
      {n:"길 고르기",k:"직접 해보기",h:"상황에 맞는 송전 방식을 골라요",legend:EX,
       b:`<p>거리, 바다 여부, 도심 환경에 맞춰 알맞은 송전 방식을 골라 보세요.</p>`,
       c:S=>{
         const ok=S.ch===ROUTES[S.sc][1];
         return ctl(picks("송전 상황","sc",["육상 300km","해저 100km","도심 3km"],S.sc)+picks("고른 방식","ch",MODES,S.ch))+`<p><b>${ok?"딱 맞아요!":"다시 생각해 봐요."}</b> ${ROUTES[S.sc][2]}</p>`;
       },
       scene:S=>{
         const ok=S.ch===ROUTES[S.sc][1];
         const p=part("power4Plant","tp",-250,0,{lvl:.8});
         const mid=S.ch===0?part("power4Pylon","tm",0,0,{kv:"765kV",st:ok?"ok":"bad"}):S.ch===1?part("power4Pylon","tm",0,0,{dc:1,st:ok?"ok":"bad"}):part("pad","tm",0,0,{w:120,d:86,h:16,text:"지중",m:ok?"green":"bad"});
         const c=part("tower","tc",250,0,{st:ok?"ok":"busy"});
         return {B:[p,mid,c],L:[under(p,"출발"),above(mid,MODES[S.ch],{tone:ok?"ok":"bad"}),under(c,ok?"효율적 도착":"비용·손실 과다",{tone:ok?"ok":"bad"})],W:[{...link(p,mid),flow:go2(1.3,ok?"green":"bad")},{...link(mid,c),flow:go2(1.3,ok?"sun":"bad")}]};
       }}
    ]};
})();

/* ═════════ 새 레슨 3: 남는 전기 담아 두기 (STORAGE) ═════════ */
const STORAGE=(()=>{
  const TECH=[
    ["배터리",85,"ess","반응이 빠르고 효율이 높지만 오래 담기엔 비싸요."],
    ["양수",78,"pump","산 위아래 저수지를 써서 대용량에 좋아요."],
    ["압축공기",60,"heat","공기를 지하에 압축했다가 터빈을 돌려 꺼내요."],
    ["수소",35,"h2","손실은 크지만 탱크에 계절 단위로 담아요."]
  ];
  const SPAN=[
    ["5분",5/60,"배터리","짧은 시간 큰 출력이 필요해 배터리가 잘 맞아요."],
    ["5시간",5,"양수·배터리","낮에 남는 전기를 저녁으로 옮기는 규모예요."],
    ["3일(72h)",72,"수소·장기","용량이 너무 커 배터리만으로는 비용이 크게 올라요."]
  ];
  const JOBS=[
    ["주파수 급변 (1초)",0,"순간 반응이 필요한 주파수 제어에는 배터리가 가장 빨라요."],
    ["산간 8시간 대용량",1,"지형이 맞으면 양수 발전이 대용량을 오래 맡아요."],
    ["장마철 닷새 저장",2,"며칠 이상 담아 두려면 탱크를 늘리기 쉬운 수소가 유리해요."]
  ];
  const JOB_OPT=["배터리","양수 발전","수소 저장"];
  return {id:"storage",title:"남는 전기 담아 두기",sub:"전기가 남을 때 다른 에너지로 바꿔 두었다가 모자랄 때 꺼내요.",legend:SIM,key:"ESS 양수 발전 배터리 kWh 왕복 효율 열 저장 수소",
    init:()=>({step:0,pm:0,bm:0,soc:50,cap:100,pw:25,ti:0,ein:100,sp:1,jb:0,jc:0}),
    goals:[["양수 발전과 배터리 ESS",0],["출력(MW)과 용량(MWh) 계산",2],["왕복 효율과 에너지 손실",3],["짧은 저장과 오래 담는 저장",4],["열·수소 저장과 알맞은 선택",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["동작",S.pm?"물 내려 발전":"물 퍼 올리기",1],["에너지 변환",S.pm?"위치 → 전기":"전기 → 위치",0]];
      if(s===1) return [["배터리 잔량",S.soc+"%",1],["상태",["충전 (+20 MW)","대기 (0 MW)","방전 (−20 MW)"][S.bm],0]];
      if(s===2) return [["지속 시간",(S.cap/S.pw).toFixed(1)+"시간",1],["공급 가구(약)",num(S.pw*1000)+"가구",0]];
      if(s===3){ const [,ef]=TECH[S.ti], out=S.ein*ef/100; return [["왕복 효율",ef+"%",0],["돌려받는 전기",out.toFixed(1)+" MWh",1]]; }
      if(s===4){ const [,hr,rec]=SPAN[S.sp]; return [["50 MW 필요 용량",hr<1?`${(50*hr).toFixed(1)} MWh`:`${num(50*hr)} MWh`,1],["어울리는 수단",rec,0]]; }
      if(s===5) return [["열 저장","난방·산업열 유리",0],["수소 저장","장기·대용량 유리",0]];
      return [["선택 결과",S.jc===JOBS[S.jb][1]?"잘 맞아요":"다시 골라요",1]];
    },
    steps:[
      {n:"양수 발전",k:"직접 해보기",h:"남는 전기로 물을 올려요",legend:"전 세계 대용량 전력 저장에서 가장 큰 비중을 차지하는 방식이에요.",
       b:`<p>전기가 남을 때 펌프로 물을 산 위 저수지로 올리고, 모자랄 때 내려 발전하는 게 <b>양수 발전</b>이에요.</p>`,
       c:S=>ctl(picks("지금 할 일","pm",["물 올리기 (충전)","물 내리기 (방전)"],S.pm))+`<p>${S.pm?"위 저수지 물이 떨어지며 수차를 돌려 전기를 만들어요.":"전기를 물의 위치 에너지로 바꿔 담아 둬요."}</p>`,
       r:`수명이 40~50년으로 길지만, 높이 차가 큰 산과 저수지 자리가 꼭 필요해요.`,
       scene:S=>{
         const hi=part("power4Batt","shi",-220,-55,{kind:"pump",soc:S.pm?.35:.85,z:42});
         const pl=part("power4Plant","shp",0,10,{kind:"hydro",lvl:S.pm?.9:.5});
         const lo=part("power4Batt","slo",220,55,{kind:"pump",soc:S.pm?.85:.35});
         return {B:[hi,pl,lo],L:[above(hi,S.pm?"위 저수지 (내려감)":"위 저수지 (차오름)",{tone:"sun"}),under(pl,S.pm?"터빈 발전":"펌프 가동",{tone:"ok"}),under(lo,"아래 저수지")],W:[{...link(hi,pl,{at:-110}),flow:{n:3,dur:1.4,tone:"acc",rev:!S.pm}},{...link(pl,lo,{at:110}),flow:{n:3,dur:1.4,tone:"sun",rev:!S.pm}}]};
       }},
      {n:"배터리 ESS",k:"직접 해보기",h:"컨테이너에 전지를 채워요",legend:EX,
       b:`<p>전력망용 대형 배터리 설비가 <b>ESS</b>예요. 1초도 안 돼 충·방전을 바꿀 수 있어요.</p>`,
       c:S=>ctl(picks("동작","bm",["충전","대기","방전"],S.bm)+range("배터리 잔량","soc",S.soc,10,90,10,S.soc+"%","10%","90%"))+`<p>${S.bm===0?(S.soc>=90?"거의 가득 차서 충전 속도를 줄여요.":"남는 태양광 전기를 빠르게 담아 둬요."):S.bm===2?(S.soc<=10?"잔량이 적어 곧 방전을 멈춰요.":"해 진 뒤 도시에 바로 전기를 내보내요."):"전력망이 안정돼서 대기 중이에요."}</p>`,
       r:`열이 쌓이면 위험할 수 있어 온도 감시·냉각·소방 설비를 함께 넣어요.`,
       scene:S=>{
         const sol=part("power4Plant","ssol",-240,0,{kind:"solar",st:S.bm===2?"off":"ok",lvl:S.bm===0?.9:.4});
         const bat=part("power4Batt","sbat",0,0,{kind:"ess",soc:S.soc/100,chg:S.bm===0?1:S.bm===2?-1:0});
         const city=part("tower","sct",240,0,{m:"white"});
         return {B:[sol,bat,city],L:[under(sol,"태양광"),above(bat,`잔량 ${S.soc}%`,{tone:S.soc<25?"bad":"ok"}),under(city,"도시")],W:[{...link(sol,bat),flow:S.bm===0?go2(1.1,"green"):null},{...link(bat,city),flow:S.bm===2?go2(1.1,"sun"):null}]};
       }},
      {n:"출력 대 용량",k:"직접 해보기",h:"출력과 용량의 관계",legend:"가구당 평균 1 kW를 쓴다고 어림해 계산했어요.",
       b:`<p><b>출력(MW)</b>은 수도꼭지 굵기, <b>용량(MWh)</b>은 물통 크기예요. 버티는 시간은 <b>용량 ÷ 출력</b>이에요.</p>`,
       c:S=>{
         const hr=S.cap/S.pw;
         return ctl(range("저장 용량","cap",S.cap,20,200,20,S.cap+" MWh","20 MWh","200 MWh")+range("내보내는 출력","pw",S.pw,10,50,10,S.pw+" MW","10 MW","50 MW"))+`<p>${S.cap} ÷ ${S.pw} = <b>${hr.toFixed(1)}시간</b> (약 ${num(S.pw*1000)}가구)</p>`;
       },
       r:`배터리 ESS는 보통 2~4시간짜리로 짓고, 용량을 키울수록 셀이 늘어 비싸져요.`,
       scene:S=>{
         const hr=S.cap/S.pw;
         const bat=part("power4Batt","sbat",-210,0,{w:84+S.cap*.15,d:68,h:70+S.cap*.12,soc:1,chg:-1});
         const bp=part("bar","sbp",20,0,{w:54,d:54,h:S.pw*3.4,m:"sun",grow:1});
         const bh=part("bar","sbh",195,0,{w:54,d:54,h:Math.min(195,hr*14),m:"acc",grow:1});
         return {B:[bat,bp,bh],L:[under(bat,`용량 ${S.cap} MWh`),above(bp,`출력 ${S.pw} MW`,{tone:"sun"}),above(bh,`지속 ${hr.toFixed(1)}시간`,{tone:"ok"})],V:[[195,0,210]]};
       }},
      {n:"왕복 효율",k:"직접 해보기",h:"넣었다 꺼내면 일부는 사라져요",legend:"대표적인 왕복 효율의 대략값으로 계산했어요.",
       b:`<p>저장했다가 꺼낼 때 돌아오는 비율이 <b>왕복 효율</b>이에요. 방식마다 차이가 커요.</p>`,
       c:S=>{
         const [,ef,,desc]=TECH[S.ti], out=S.ein*ef/100, los=S.ein-out;
         return ctl(picks("저장 방식","ti",TECH.map(t=>t[0]),S.ti)+range("넣은 전기","ein",S.ein,40,200,20,S.ein+" MWh","40 MWh","200 MWh"))+`<p>효율 <b>${ef}%</b>: <b>${out.toFixed(1)} MWh</b> 회수, ${los.toFixed(1)} MWh 손실. ${desc}</p>`;
       },
       scene:S=>{
         const [,ef,kd]=TECH[S.ti], out=S.ein*ef/100, los=S.ein-out;
         const bi=part("bar","sbi",-240,0,{w:48,d:48,h:S.ein*.9,m:"sun",grow:1});
         const st=part("power4Batt","sbat",-45,0,{kind:kd,soc:ef/100});
         const bo=part("bar","sbo",135,0,{w:48,d:48,h:Math.max(8,out*.9),m:"green",grow:1});
         const bl=part("bar","sbl",260,0,{w:48,d:48,h:Math.max(6,los*.9),m:"bad",grow:1});
         return {B:[bi,st,bo,bl],L:[above(bi,`넣음 ${S.ein} MWh`,{tone:"sun"}),under(st,`효율 ${ef}%`),above(bo,`회수 ${out.toFixed(1)} MWh`,{tone:"ok"}),under(bl,`손실 ${los.toFixed(1)} MWh`,{tone:"bad"})],W:[{...link(bi,st),flow:go2(1.3,"sun")},{...link(st,bo),flow:go2(1.3,"green")}],V:[[-240,0,200]]};
       }},
      {n:"짧게·오래",k:"직접 해보기",h:"몇 분과 며칠은 규모가 달라요",legend:"50 MW를 계속 공급할 때 필요한 저장 용량 계산이에요.",
       b:`<p>주파수를 잡는 몇 분과 흐린 날이 이어지는 며칠은 필요한 용량이 <b>수백 배</b> 달라요.</p>`,
       c:S=>{
         const [,hr,rec,desc]=SPAN[S.sp], cap=50*hr;
         return ctl(picks("버틸 시간","sp",SPAN.map(x=>x[0]),S.sp))+`<p>필요 용량 <b>${cap<10?cap.toFixed(1):num(cap)} MWh</b> → <b>${rec}</b>. ${desc}</p>`;
       },
       r:`미래 전력망은 짧은 저장과 긴 저장을 층층이 섞어 써요.`,
       scene:S=>{
         const [,hr,rec]=SPAN[S.sp], cap=50*hr, logH=Math.max(16,(Math.log10(cap)+.5)*46);
         const ck=part("clock","sck",-220,0,{t:[.08,.45,.95][S.sp]});
         const b=part("bar","scap",0,0,{w:64,d:64,h:Math.min(190,logH),m:["green","sun","violet"][S.sp],grow:1});
         const st=part("power4Batt","srec",220,0,{kind:["ess","pump","h2"][S.sp],soc:.8});
         return {B:[ck,b,st],L:[under(ck,SPAN[S.sp][0]),above(b,`${cap<10?cap.toFixed(1):num(cap)} MWh`,{tone:"sun"}),under(st,rec)],V:[[0,0,205]]};
       }},
      {n:"열과 수소",k:"개념",h:"전기 대신 열이나 수소로 담아 둬요",legend:EX,
       b:`<p>남는 전기로 물이나 모래를 데워 두는 <b>열 저장</b>은 다시 난방이나 공장 열로 쓸 때 효율이 높아요.</p><p>물을 전기분해해 <b>수소</b>로 담아 두면 탱크에 오래 보관하거나 연료로 쓸 수 있어요.</p>`,
       r:`전기를 꼭 다시 전기로만 돌려쓸 필요는 없어요. 열이나 연료로 바로 쓰면 변환 손실을 크게 줄일 수 있어요.`,
       scene:()=>{
         const sol=part("power4Plant","ssol",-240,0,{kind:"solar",lvl:.9});
         const ht=part("power4Batt","sht",120,-105,{kind:"heat",soc:.85});
         const h2=part("power4Batt","sh2",120,105,{kind:"h2",soc:.8});
         return {B:[sol,ht,h2],L:[under(sol,"남는 재생 전기"),above(ht,"열 저장 (난방·공장)",{tone:"sun"}),under(h2,"수소 저장 (장기·연료)",{tone:"ok"})],W:[{...link(sol,ht,{at:-60}),flow:go2(1.3,"sun")},{...link(sol,h2,{at:-60}),flow:go2(1.3,"green")}]};
       }},
      {n:"알맞은 저장",k:"직접 해보기",h:"상황에 맞는 저장을 골라요",legend:EX,
       b:`<p>속도와 용량 조건을 보고 가장 알맞은 저장 장치를 골라 보세요.</p>`,
       c:S=>{
         const ok=S.jc===JOBS[S.jb][1];
         return ctl(picks("상황","jb",JOBS.map(j=>j[0]),S.jb)+picks("고른 장치","jc",JOB_OPT,S.jc))+`<p><b>${ok?"알맞아요!":"다시 골라 봐요."}</b> ${JOBS[S.jb][2]}</p>`;
       },
       scene:S=>{
         const ok=S.jc===JOBS[S.jb][1];
         const st=part("power4Batt","sbat",-130,0,{kind:["ess","pump","h2"][S.jc],soc:.8,st:ok?"ok":"bad"});
         const city=part("tower","sct",180,0,{st:ok?"ok":"busy"});
         return {B:[st,city],L:[above(st,JOB_OPT[S.jc],{tone:ok?"ok":"bad"}),under(city,ok?"조건에 맞음":"속도·용량 불일치",{tone:ok?"ok":"bad"})],W:[{...link(st,city),flow:go2(1.3,ok?"green":"bad")}]};
       }}
    ]};
})();

/* ═════════ 새 레슨 4: 낮에 남고 저녁에 모자라요 (DUCK) ═════════ */
const DUCK=(()=>{
  const DEM=[48,45,43,42,44,49,58,68,75,78,76,74,72,73,75,77,80,86,94,96,90,78,64,54];
  const SUN=[0,0,0,0,0,0,.04,.18,.38,.60,.78,.92,1.00,.95,.82,.64,.42,.20,.04,0,0,0,0,0];
  const netDay=(sol,bat=0,shf=0)=>DEM.map((d,h)=>{
    const sun=Math.round(sol*SUN[h]);
    // 낮 10~15시에 충전/수요 이동, 저녁 17~21시에 방전/수요 감소
    const chg=(h>=10&&h<=15)?bat:0, dis=(h>=17&&h<=21)?Math.round(bat*.9):0;
    const mv=(h>=10&&h<=15)?shf:(h>=17&&h<=21)?-shf:0;
    return d+mv-sun+chg-dis;
  });
  const FIX=[[0,0,"그대로"],[20,0,"배터리 저장"],[0,15,"수요 옮기기"],[20,15,"둘 다 쓰기"]];
  const EV_P=[[220,140,70],[210,140,160]]; // [저녁, 심야, 낮] 원/kWh (맑음 / 흐림 예시)
  const EV_T=["저녁 7시","새벽 2시","낮 12시"];
  return {id:"duck",title:"낮에 남고 저녁에 모자라요",sub:"태양광이 많아진 날, 24시간 순수 수요 곡선이 오리 모양으로 바뀌어요.",legend:SIM,key:"덕 커브 오리 곡선 순수 수요 태양광 급상승 출력 제어 수요 이동",
    init:()=>({step:0,h:12,sol:40,sol4:50,fix:0,evt:0,cld:0,mb:0,ms:0}),
    goals:[["태양광이 만든 순수 수요 곡선",1],["오리 모양과 저녁 급상승",2],["저장과 수요 옮기기로 완화하기",4],["시간대별 전기 값과 설비 조합",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const sun=Math.round(50*SUN[S.h]); return [["시각",S.h+"시",0],["전체 수요",DEM[S.h]+" MW",0],["태양광",sun+" MW",1]]; }
      if(s===1){ const n=netDay(S.sol); return [["낮 12시 순수 수요",n[12]+" MW",1],["저녁 7시",n[19]+" MW",0]]; }
      if(s===2){ const n=netDay(55); return [["낮 최저 (12시)",n[12]+" MW",1],["저녁 최고 (19시)",n[19]+" MW",1]]; }
      if(s===3){ const n=netDay(S.sol4), r=n[19]-n[16]; return [["16→19시 증가",`+${r} MW`,1],["시간당 증가",`${(r/3).toFixed(1)} MW/시`,0]]; }
      if(s===4){ const [b,sh]=FIX[S.fix], n=netDay(60,b,sh), r=n[19]-n[16]; return [["낮 12시",n[12]+" MW",0],["16→19시 증가",`+${r} MW`,1]]; }
      if(s===5){ const pr=EV_P[S.cld][S.evt]; return [["시간대 단가",pr+"원/kWh",0],["40 kWh 충전비",num(pr*40)+"원",1]]; }
      const n=netDay(60,S.mb,S.ms), mn=Math.min(...n), r=n[19]-n[16];
      return [["낮 최저",mn+" MW",mn<25?1:0],["저녁 3시간 급증",`+${r} MW`,r>20?1:0]];
    },
    steps:[
      {n:"맑은 봄날",k:"직접 해보기",h:"낮에 햇빛이 쏟아지면 어떻게 될까요?",legend:"맑은 봄날 가상 도시의 24시간 수요와 태양광(50 MW 설비)이에요.",
       b:`<p>도시는 낮에도 전기를 많이 쓰지만, <b>저녁 7시쯤</b> 퇴근과 조명이 겹쳐 수요가 가장 커요. 반면 태양광은 정오에 가장 강해요.</p>`,
       c:S=>{ const sun=Math.round(50*SUN[S.h]); return ctl(range("시각","h",S.h,0,23,1,S.h+"시","0시","23시"))+`<p>${S.h}시 수요는 <b>${DEM[S.h]} MW</b>, 태양광은 <b>${sun} MW</b>예요. ${sun>35?"햇빛이 한창이라 수요의 절반 넘게 태양광이 채워요.":sun===0?"해가 져서 태양광은 0 MW예요.":"해가 뜨고 지는 동안 태양광이 빠르게 변해요."}</p>`; },
       scene:S=>{
         const B=chart(DEM,{sp:24,w:18,d:52,unit:1.8,id:"dd",lag:8,tone:i=>i===S.h?"sun":SUN[i]>.5?"acc":"navy"});
         const sun=Math.round(50*SUN[S.h]);
         return {B,L:[above(B[S.h],`${S.h}시 · 수요 ${DEM[S.h]} / 태양광 ${sun}`,{tone:"sun"})],V:[[0,0,195]]};
       }},
      {n:"순수 수요",k:"직접 해보기",h:"나머지 발전소가 맡을 몫을 빼 봐요",
       b:`<p>전체 수요에서 태양광을 뺀 값이 <b>순수 수요</b>예요. 화력·원전·수력 같은 나머지 발전소가 채워야 할 몫이에요.</p>`,
       c:S=>{
         const n=netDay(S.sol);
         return ctl(range("태양광 설비","sol",S.sol,0,70,10,S.sol+" MW","0 MW","70 MW"))+`<p>낮 12시 순수 수요가 <b>${n[12]} MW</b>까지 내려가요. ${n[12]<=10?"낮에는 다른 발전소를 거의 다 꺼야 할 만큼 전기가 남아요!":"태양광을 더 늘려 보면 낮 시간대가 푹 파이는 게 보여요."}</p>`;
       },
       r:`낮에 전기가 너무 남아 다른 발전소를 더 줄일 수 없으면, 태양광 출력을 잠시 줄이는 출력 제어를 하기도 해요.`,
       scene:S=>{
         const n=netDay(S.sol), B=chart(n.map(v=>Math.max(2,v)),{sp:24,w:18,d:52,unit:1.8,id:"dn",lag:8,tone:i=>i===12?"sun":i===19?"bad":"acc"});
         return {B,L:[under(B[12],`12시 ${n[12]} MW`,{tone:"sun"}),above(B[19],`19시 ${n[19]} MW`,{tone:"bad"})],V:[[0,0,195]]};
       }},
      {n:"오리 곡선",k:"개념",h:"배는 꺼지고 목은 치솟는 오리 모양",legend:"태양광 55 MW 설비일 때의 순수 수요 곡선이에요.",
       b:`<p>태양광이 많아지면 순수 수요 그래프가 <b>오리 옆모습</b>을 닮아요. 이걸 <b>덕 커브</b>라고 불러요.</p><p>낮에는 오리의 배처럼 깊게 패이고, 해가 지면 목처럼 가파르게 치솟아요.</p>`,
       r:`미국 캘리포니아와 제주처럼 태양광 비중이 높은 지역에서 봄·가을 맑은 날마다 뚜렷하게 나타나요.`,
       scene:()=>{
         const n=netDay(55), B=chart(n,{sp:24,w:18,d:52,unit:1.8,id:"dk",lag:8,tone:i=>i>=10&&i<=14?"sun":i>=17&&i<=20?"bad":"acc"});
         return {B,L:[under(B[4],"아침 등",{tone:"mute"}),above(B[12],`낮 배 (${n[12]} MW)`,{tone:"sun"}),above(B[19],`저녁 목 (${n[19]} MW)`,{tone:"bad"})],V:[[0,0,195]]};
       }},
      {n:"저녁 급상승",k:"직접 해보기",h:"해 지는 3시간 동안 확 뛰어요",
       b:`<p>오후 4~7시엔 태양광이 사라지고 저녁 수요가 늘어 <b>짧은 시간에 출력을 확 올려야</b> 해요.</p>`,
       c:S=>{
         const n=netDay(S.sol4), r=n[19]-n[16], units=Math.ceil(r/15);
         return ctl(range("태양광 설비","sol4",S.sol4,0,70,10,S.sol4+" MW","0 MW","70 MW"))+`<p>3시간 동안 <b>+${r} MW</b> 급증해요. 15 MW 가스 발전기 <b>${units}대</b>를 연달아 켜야 해요.</p>`;
       },
       r:`느린 석탄·원전만으론 따라가기 어려워 빠른 가스·양수·배터리가 짝을 이뤄요.`,
       scene:S=>{
         const n=netDay(S.sol4), slice=n.slice(14,22), B=chart(slice,{sp:58,w:42,d:58,unit:1.85,id:"dr",lag:20,tone:i=>i>=2&&i<=5?"bad":"acc"});
         return {B,L:[under(B[2],`16시 ${slice[2]} MW`),above(B[5],`19시 ${slice[5]} MW (+${slice[5]-slice[2]})`,{tone:"bad"})],V:[[0,0,200]]};
       }},
      {n:"풀어 내기",k:"직접 해보기",h:"배를 채우고 목을 낮춰요",legend:"태양광 60 MW 기준이에요. 배터리는 90% 왕복 효율을 적용했어요.",
       b:`<p>오리 곡선을 완만하게 하려면 낮에 전기를 더 쓰고 저녁에 꺼내 써야 해요.</p>`,
       c:S=>{
         const [b,sh,nm]=FIX[S.fix], n=netDay(60,b,sh), r=n[19]-n[16];
         return ctl(picks("완화 방법","fix",FIX.map(x=>x[2]),S.fix))+`<p><b>${nm}</b>: 12시 <b>${n[12]} MW</b>, 16→19시 <b>+${r} MW</b>예요. ${S.fix===3?"곡선이 훨씬 평평해졌어요!":""}</p>`;
       },
       r:`충전이나 냉·난방을 낮으로 옮기는 것을 수요 반응(DR)이라고 해요.`,
       scene:S=>{
         const [b,sh]=FIX[S.fix], n=netDay(60,b,sh), B=chart(n,{sp:24,w:18,d:52,unit:1.8,id:"df",lag:8,tone:i=>i>=10&&i<=15?(b||sh?"green":"sun"):i>=17&&i<=20?(S.fix===3?"acc":"bad"):"navy"});
         return {B,L:[under(B[12],`12시 ${n[12]} MW`,{tone:b||sh?"ok":"sun"}),above(B[19],`19시 ${n[19]} MW`,{tone:S.fix===3?"ok":"bad"})],V:[[0,0,195]]};
       }},
      {n:"가격 변화",k:"직접 해보기",h:"남으면 싸지고 모자라면 비싸요",legend:"시간대별 단가는 이해를 돕기 위해 만든 예시예요.",
       b:`<p>남는 시간엔 값이 내리고 저녁엔 올라요. <b>전기차 40 kWh</b>를 언제 충전할까요?</p>`,
       c:S=>{
         const pr=EV_P[S.cld][S.evt];
         return ctl(picks("충전 시각","evt",EV_T,S.evt)+picks("날씨","cld",["맑음","흐림"],S.cld))+`<p>충전비 <b>${num(pr*40)}원</b>. ${!S.cld&&S.evt===2?"맑은 낮에 충전하면 싸고 남는 태양광도 받아 줘요!":S.evt===0?"저녁은 가장 비싼 시간이에요.":"흐린 날엔 낮도 심야와 비슷해요."}</p>`;
       },
       r:`계시별 요금제로 전기가 덜 몰리는 시간에 쓰게 유도해요(자세한 충전은 전기차 앱에서 다뤄요).`,
       scene:S=>{
         const ps=EV_P[S.cld], B=ps.map((v,i)=>part("bar","ep"+i,-180+i*180,0,{w:68,d:62,h:v*.72,m:i===S.evt?"sun":v<100?"green":v>180?"bad":"acc",grow:1}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${EV_T[i]} ${ps[i]}원`,{tone:i===S.evt?"sun":"mute"})),V:[[0,0,195]]};
       }},
      {n:"조합 짜기",k:"직접 해보기",h:"오리 곡선을 직접 평평하게 맞춰요",legend:"태양광 60 MW인 맑은 날 기준이에요.",
       b:`<p>목표는 두 가지예요. 낮 최저 순수 수요를 <b>25 MW 이상</b>으로 올리고, 저녁 3시간 급증을 <b>20 MW 이하</b>로 줄여 보세요.</p>`,
       c:S=>{
         const n=netDay(60,S.mb,S.ms), mn=Math.min(...n), r=n[19]-n[16], ok=mn>=25&&r<=20;
         return ctl(range("낮→저녁 배터리","mb",S.mb,0,30,5,S.mb+" MW","0 MW","30 MW")+range("낮으로 수요 옮기기","ms",S.ms,0,20,5,S.ms+" MW","0 MW","20 MW"))+`<p>${ok?`<b>성공!</b> 낮 최저 ${mn} MW, 저녁 증가 +${r} MW로 곡선이 안정됐어요.`:`낮 최저 <b>${mn} MW</b>, 저녁 증가 <b>+${r} MW</b>예요. ${mn<25?"낮 충전·이동을 더 늘려 보세요.":"저녁 방전·이동을 조금 더 키워 보세요."}`}</p>`;
       },
       scene:S=>{
         const n=netDay(60,S.mb,S.ms), mn=Math.min(...n), r=n[19]-n[16], ok=mn>=25&&r<=20;
         const B=chart(n,{sp:24,w:18,d:52,unit:1.8,id:"dm",lag:8,tone:i=>ok?"green":i===12&&mn<25?"sun":i===19&&r>20?"bad":"acc"});
         return {B,L:[under(B[12],`최저 ${mn} MW`,{tone:mn>=25?"ok":"sun"}),above(B[19],`급증 +${r} MW`,{tone:r<=20?"ok":"bad"})],V:[[0,0,195]]};
       }}
    ]};
})();

/* ═════════ 새 레슨 5: 정전과 되살리기 (BLACKOUT) ═════════ */
const BLACKOUT=(()=>{
  const CASC=[
    ["3선 정상",[40,40,40],0,"세 선로가 120 MW를 40 MW씩 나눠 여유롭게 흘려보내요."],
    ["1선 고장",[0,60,60],1,"남은 두 선로에 60 MW씩 쏠려 한계(55 MW)를 넘겼어요!"],
    ["연쇄 차단",[0,0,0],2,"과열을 막으려고 2·3번 차단기도 연달아 열리며 전체가 꺼졌어요."]
  ];
  const START=[
    ["화력",0,"보일러 펌프와 송풍기를 돌릴 외부 전기가 없으면 혼자 못 켜져요."],
    ["원자력",0,"냉각 펌프와 제어 설비에 안정된 외부 전원이 먼저 필요해요."],
    ["수력·양수",1,"수문만 열면 물의 힘으로 혼자 돌아요. 이걸 자체 기동(블랙 스타트)이라고 해요."]
  ];
  const RESTORE=[
    ["한꺼번에",40,100,0,"작은 발전소(40 MW)에 도시 전체(100 MW)를 바로 붙이면 과부하로 다시 꺼져요."],
    ["1단계",40,20,1,"40 MW 발전소로 병원·통신(20 MW)만 먼저 붙여 작은 전기 섬을 만들어요."],
    ["2단계",90,65,2,"그 전기로 큰 발전소를 깨워 90 MW를 만든 뒤 주거지를 이어 붙여요."],
    ["3단계",120,100,3,"공급을 충분히 키운 뒤 상업 구역까지 연결해 복구를 마쳐요."]
  ];
  const UPS_T=[
    ["0초","외부 송전선이 끊겼지만 배터리(UPS)가 0.01초 안에 이어받아요.",1,0],
    ["5초 뒤","UPS가 병원 장비와 서버를 잠시도 꺼지지 않게 버텨 줘요.",1,0],
    ["30초 뒤","비상 디젤 발전기가 속도를 올려 전력을 안정적으로 넘겨받아요.",1,1],
    ["2시간 뒤","연료가 있는 동안 외부 전기가 없어도 수술실과 관제탑을 지켜요.",0,1]
  ];
  const EMERG=[["없음",0,0,0],["ESS(+15)",15,1,0],["예비(+20)",20,0,1],["둘 다(+35)",35,1,1]];
  return {id:"blackout",title:"정전과 되살리기",sub:"정전이 번지지 않게 막고, 꺼진 전력망을 안전하게 되살리는 법을 배워요.",legend:EX,key:"정전 연쇄 차단기 부하 차단 자체 기동 블랙스타트 복구 UPS 비상 발전기",
    init:()=>({step:0,cs:0,shed:0,st:2,rs:1,ut:0,em:0,es:0}),
    goals:[["연쇄 정전이 번지는 이유",0],["차단기와 부하 줄이기로 막기",1],["자체 기동 발전소와 단계 복구",2],["병원 비상 전원과 집의 준비",4],["관제사가 되어 정전 막기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const mx=Math.max(...CASC[S.cs][1]); return [["선로 한계","55 MW",0],["최대 부담",mx?mx+" MW":"전체 차단",1]]; }
      if(s===1){ const per=(120-S.shed)/2; return [["남은 선로 부담",per.toFixed(1)+" MW",1],["한계 55 MW",per<=55?"안전":"과부하 위험",per>55?1:0]]; }
      if(s===2) return [["고른 발전소",START[S.st][0],0],["혼자 기동",START[S.st][1]?"가능":"불가능",1]];
      if(s===3){ const [,sup,ld,ok]=RESTORE[S.rs]; return [["공급 / 연결",`${sup} / ${ld} MW`,1],["상태",ok?"안정 복구":"과부하 재정전",ok?0:1]]; }
      if(s===4) return [["병원 전력","꺼지지 않음",1],["주 전원",UPS_T[S.ut][3]?"비상 발전기":"UPS 배터리",0]];
      if(s===5) return [["핵심 원칙","안전·냉기·과부하 예방",0]];
      const sup=100+EMERG[S.em][1], dem=150-S.es, gap=sup-dem;
      return [["공급 / 수요",`${sup} / ${dem} MW`,0],["결과",gap>=0?"정전 방어 성공!":gap>=-10?"아슬아슬 (부족)":"연쇄 정전 위험",1]];
    },
    steps:[
      {n:"연쇄 차단",k:"직접 해보기",h:"한 줄이 끊어지면 옆 줄이 무거워요",legend:"선로 한계는 55 MW, 총 전력은 120 MW인 예시예요.",
       b:`<p>세 사람이 짐을 나누다 한 명이 놓으면 나머지에 무게가 쏠려요. 송전선도 <b>연쇄 차단</b>이 생길 수 있어요.</p>`,
       c:S=>ctl(picks("진행 단계","cs",CASC.map(x=>x[0]),S.cs))+`<p>${CASC[S.cs][3]}</p>`,
       r:`차단기가 열리는 것은 전선이 녹거나 변압기가 타는 큰 사고를 막는 안전 동작이에요.`,
       scene:S=>{
         const [,ld,ph]=CASC[S.cs];
         const p=part("power4Plant","bp",-250,0,{lvl:.85}), c=part("tower","bc",250,0,{st:ph===2?"off":"ok"});
         const pys=ld.map((v,i)=>part("power4Pylon","bpy"+i,0,(i-1)*135,{w:68,d:60,h:96,st:v===0?"bad":v>55?"bad":"ok",hot:v>55?.85:0}));
         return {B:[p,...pys,c],L:[above(p,"120 MW",{tone:"mute"}),...pys.map((b,i)=>above(b,ld[i]?`${ld[i]} MW`:"차단됨",{tone:ld[i]===0||ld[i]>55?"bad":"ok"})),under(c,ph===2?"정전":"정상 공급",{tone:ph===2?"bad":"ok"})],W:[...pys.map((b,i)=>({...link(p,b,{at:-130}),tone:ld[i]?"road":"cut",flow:ld[i]?go2(1.4,ld[i]>55?"bad":"green",1):null})),...pys.map((b,i)=>({...link(b,c,{at:130}),tone:ld[i]?"road":"cut",flow:ld[i]?go2(1.4,ld[i]>55?"bad":"sun",1):null}))]};
       }},
      {n:"번짐 막기",k:"직접 해보기",h:"부하를 줄이면 전체를 지켜요",legend:"1번 선로가 끊어져 남은 2선 한계는 합계 110 MW예요.",
       b:`<p>남은 두 선로 한계는 합쳐 <b>110 MW</b>예요. 덜 급한 부하를 미리 줄이면 연쇄 정전을 막아요.</p>`,
       c:S=>{
         const per=(120-S.shed)/2, ok=per<=55;
         return ctl(range("긴급 부하 줄이기","shed",S.shed,0,30,5,S.shed+" MW","0 MW","30 MW"))+`<p>선로당 <b>${per.toFixed(1)} MW</b>. ${ok?"55 MW 안으로 들어와 <b>정전을 막았어요!</b>":"아직 55 MW를 넘어요. 더 줄여 보세요."}</p>`;
       },
       r:`실제 전력망에서는 자동 부하 차단 장치(SPS)가 1초 안에 이 동작을 해내요.`,
       scene:S=>{
         const per=(120-S.shed)/2, ok=per<=55;
         const br=part("breaker","bbr",-230,0,{open:1});
         const p1=part("power4Pylon","bp1",-20,-85,{w:72,d:64,h:106,st:ok?"ok":"bad",hot:ok?.15:.85});
         const p2=part("power4Pylon","bp2",-20,85,{w:72,d:64,h:106,st:ok?"ok":"bad",hot:ok?.15:.85});
         const t1=part("tower","bt1",220,-85,{icon:"heart",st:"ok"});
         const t2=part("tower","bt2",220,85,{st:S.shed>=10?"off":"ok"});
         return {B:[br,p1,p2,t1,t2],L:[under(br,"1번 선로 차단"),above(p1,`2선 ${per.toFixed(1)} MW`,{tone:ok?"ok":"bad"}),under(p2,`3선 ${per.toFixed(1)} MW`,{tone:ok?"ok":"bad"}),above(t1,"도시 유지",{tone:"ok"}),under(t2,S.shed>=10?`-${S.shed} MW 조절`:"전부 연결",{tone:S.shed>=10?"sun":"mute"})],W:[{...link(p1,t1),flow:go2(1.3,ok?"green":"bad")},{...link(p2,t2),tone:S.shed>=10?"cut":"road",flow:S.shed>=10?null:go2(1.3,ok?"sun":"bad")}]};
       }},
      {n:"자체 기동",k:"직접 해보기",h:"꺼졌을 때 처음 켜는 발전소",
       b:`<p>큰 발전소도 펌프를 돌릴 전기가 필요해요. 혼자 켜지는 <b>자체 기동 발전소</b>가 먼저 깨어나요.</p>`,
       c:S=>ctl(picks("처음 켤 발전소","st",START.map(x=>x[0]),S.st))+`<p>${START[S.st][2]}</p>`,
       r:`권역마다 양수·수력·소형 가스터빈을 자체 기동 발전소로 지정해 모의 훈련을 해요.`,
       scene:S=>{
         const ok=START[S.st][1], kd=["gen","nuc","hydro"][S.st];
         const a=part("power4Plant","bsa",-190,0,{kind:kd,st:ok?"ok":"off",lvl:ok?.75:0});
         const b=part("power4Plant","bsb",190,0,{kind:"gen",st:ok?"ok":"off",lvl:ok?.5:0});
         return {B:[a,b],L:[under(a,START[S.st][0]+" 발전소"),above(a,ok?"혼자 기동 성공!":"외부 전원 필요",{tone:ok?"ok":"bad"}),under(b,ok?"기동 전력 받음":"켜지 못함",{tone:ok?"ok":"mute"})],W:[{...link(a,b),tone:ok?"road":"cut",flow:ok?go2(1.3,"green"):null}]};
       }},
      {n:"한 구역씩",k:"직접 해보기",h:"한꺼번에 켜면 다시 꺼져요",
       b:`<p>복구할 때는 작은 발전소로 <b>중요 구역부터 하나씩</b> 이어 붙이며 공급을 키워요.</p>`,
       c:S=>ctl(picks("복구 단계","rs",RESTORE.map(x=>x[0]),S.rs))+`<p>${RESTORE[S.rs][4]}</p>`,
       r:`작은 구역별로 살린 ‘전기 섬’들을 마지막에 같은 60Hz로 맞춰 하나로 이어요.`,
       scene:S=>{
         const [,,,st]=RESTORE[S.rs];
         const p1=part("power4Plant","brp1",-240,-75,{kind:"hydro",w:78,d:66,h:80,st:st?"ok":"bad",lvl:st?.8:0});
         const p2=part("power4Plant","brp2",-240,75,{kind:"gen",w:78,d:66,h:80,st:st>=2?"ok":"off",lvl:st>=2?.85:0});
         const br=part("breaker","brb",-40,0,{open:st?0:1});
         const z1=part("tower","bz1",205,-115,{w:74,d:66,h:96,icon:"heart",st:st>=1?"ok":"off"});
         const z2=part("tower","bz2",205,0,{w:74,d:66,h:96,st:st>=2?"ok":"off"});
         const z3=part("tower","bz3",205,115,{w:74,d:66,h:96,st:st>=3?"ok":"off"});
         return {B:[p1,p2,br,z1,z2,z3],L:[above(p1,"자체 기동",{tone:st?"ok":"bad"}),under(p2,st>=2?"대형 발전소 가동":"대기"),above(br,st?"단계 연결":"과부하 차단",{tone:st?"ok":"bad"}),above(z1,"병원",{tone:st>=1?"ok":"mute"}),under(z3,"상업 구역",{tone:st>=3?"ok":"mute"})],W:[{...link(p1,br,{at:-135}),tone:st?"road":"cut",flow:st?go2(1.3,"green",1):null},{...link(p2,br,{at:-135}),tone:st>=2?"road":"cut",flow:st>=2?go2(1.3,"green",1):null},{...link(br,z1,{at:85}),tone:st>=1?"road":"cut",flow:st>=1?go2(1.3,"sun",1):null},{...link(br,z2,{at:85}),tone:st>=2?"road":"cut",flow:st>=2?go2(1.3,"sun",1):null},{...link(br,z3,{at:85}),tone:st>=3?"road":"cut",flow:st>=3?go2(1.3,"sun",1):null}]};
       }},
      {n:"중요 시설",k:"직접 해보기",h:"병원과 관제탑은 멈추면 안 돼요",
       b:`<p>정전 순간 <b>UPS 배터리</b>가 바로 이어받고, 수십 초 안에 <b>비상 발전기</b>가 켜져요.</p>`,
       c:S=>ctl(picks("정전 뒤 시간","ut",UPS_T.map(x=>x[0]),S.ut))+`<p>${UPS_T[S.ut][1]}</p>`,
       r:`병원·공항·데이터센터·지하철 안전 설비는 이중 비상 전원을 정기 점검해요.`,
       scene:S=>{
         const [,,ups,gen]=UPS_T[S.ut];
         const br=part("breaker","bbr",-250,-85,{open:1});
         const bt=part("power4Batt","bups",-230,85,{kind:"ess",soc:ups?.75:.5,chg:ups?-1:0,st:ups?"ok":"off"});
         const eg=part("power4Plant","beg",0,115,{kind:"black",w:80,d:68,h:80,st:gen?"ok":"off",lvl:gen?.8:0});
         const hs=part("tower","bhs",210,-10,{icon:"heart",st:"ok",m:"white"});
         return {B:[br,bt,eg,hs],L:[above(br,"외부 선로 정전",{tone:"bad"}),under(bt,ups?"UPS 즉시 공급":"UPS 대기",{tone:ups?"sun":"mute"}),under(eg,gen?"비상 발전기 가동":"예열 대기",{tone:gen?"ok":"mute"}),above(hs,"병원 정상 유지",{tone:"ok"})],W:[{...link(br,hs,{at:-40}),tone:"cut"},{...link(bt,hs,{at:-20}),tone:ups?"road":"mute",flow:ups?go2(1,"sun"):null},{...link(eg,hs,{at:105}),tone:gen?"road":"mute",flow:gen?go2(1.1,"green"):null}]};
       }},
      {n:"집의 준비",k:"개념",h:"집에서 미리 챙겨 두면 안전해요",
       b:`<table class="calc"><tr><th>챙길 것</th><th>까닭</th></tr><tr><td><b>손전등·보조 배터리</b></td><td>촛불은 화재 위험이 있어 전등이 안전해요</td></tr><tr><td><b>냉장고 문 덜 열기</b></td><td>문을 닫아 두면 몇 시간은 냉기가 유지돼요</td></tr><tr><td><b>큰 가전 플러그 뽑기</b></td><td>전기가 돌아올 때 한꺼번에 켜지는 과부하를 막아요</td></tr><tr><td><b>비상 연락 확인</b></td><td>승강기 갇힘·의료기기 대비 연락처를 알아 둬요</td></tr></table>`,
       r:`정전이 났을 땐 우리 집 차단기만 내려갔는지, 이웃도 함께 꺼졌는지 먼저 확인하면 원인을 빨리 알 수 있어요.`,
       scene:()=>{
         const hm=part("tower","bhm",-180,0,{w:86,d:78,h:112,st:"ok"});
         const ph=part("phone","bph",20,-80,{icon:"bolt"});
         const bt=part("power4Batt","bbt",20,90,{w:74,d:58,h:66,soc:.9});
         const br=part("breaker","bbr",210,0,{open:0});
         return {B:[hm,ph,bt,br],L:[under(hm,"우리 집"),above(ph,"손전등·연락",{tone:"sun"}),under(bt,"보조 배터리"),above(br,"분전반 확인",{tone:"ok"})],W:[link(hm,br)]};
       }},
      {n:"정전 막기",k:"직접 해보기",h:"관제사가 되어 정전을 막아요",legend:"150 MW 수요 중 발전기 1대(50 MW)가 갑자기 멈춘 상황이에요.",
       b:`<p>공급이 <b>100 MW</b>로 줄어 50 MW가 모자라요. 예비 전원과 부하 차단을 조합해 정전을 막아 보세요.</p>`,
       c:S=>{
         const [,add]=EMERG[S.em], sup=100+add, dem=150-S.es, gap=sup-dem;
         return ctl(picks("예비 전원 투입","em",EMERG.map(x=>x[0]),S.em)+range("긴급 부하 차단","es",S.es,0,25,5,S.es+" MW","0 MW","25 MW"))+`<p>${gap>=0?`<b>방어 성공!</b> 예비 전원(+${add} MW)과 작은 부하 차단(${S.es} MW)으로 전체 정전을 막았어요.`:`아직 <b>${Math.abs(gap)} MW 부족</b>해요. 예비 전원과 부하 차단을 함께 써 보세요.`}</p>`;
       },
       scene:S=>{
         const [,add,eb,er]=EMERG[S.em], sup=100+add, dem=150-S.es, gap=sup-dem, ok=gap>=0;
         const f=Math.max(57.8,Math.min(60.2,60+gap*.04));
         const p1=part("power4Plant","bp1",-250,-85,{w:76,d:64,h:76,st:"bad",lvl:0});
         const p2=part("power4Plant","bp2",-250,85,{w:76,d:64,h:76,st:er?"ok":"off",lvl:er?.9:0});
         const bt=part("power4Batt","bbt",-45,0,{kind:"ess",soc:eb?.7:.95,chg:eb?-1:0,st:eb?"ok":"off"});
         const m=part("monitor","bm",145,-95,{w:122,h:96,data:[.5,.25,ok?.48:.18,ok?.5:.12],st:ok?"ok":"bad",text:f.toFixed(1)+"Hz",fs:16});
         const ct=part("tower","bct",225,85,{icon:"heart",st:gap<-15?"bad":"ok"});
         return {B:[p1,p2,bt,m,ct],L:[above(p1,"50 MW 고장",{tone:"bad"}),under(p2,er?"예비 +20 MW":"예비 대기",{tone:er?"ok":"mute"}),under(bt,eb?"ESS +15 MW":"ESS 대기",{tone:eb?"ok":"mute"}),above(m,ok?"60Hz 방어 성공":`${Math.abs(gap)} MW 부족`,{tone:ok?"ok":"bad"}),under(ct,S.es?`부하 -${S.es} MW`:"150 MW 유지")],W:[{...link(p2,bt,{at:-145}),flow:er?go2(1.3,"green"):null},{...link(bt,ct,{at:95}),flow:go2(1.3,ok?"green":"bad")}]};
       }}
    ]};
})();
