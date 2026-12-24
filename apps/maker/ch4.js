"use strict";
/* ═════════ 4장 전용 그림 부품 (최대 3종, maker4 접두사) ═════════ */
{
  // 1. 버니어 캘리퍼스: mm(0~30), showObj(부품 끼우기), objM(부품 색), hi(맞는 눈금 강조)
  ART.maker4Caliper=(w,d,h,o)=>{
    const mm=Math.max(0,Math.min(30,o.mm??14.3)), x0=24, px=(w-68)/30, sx=x0+mm*px;
    let s="";
    // 고정 턱(왼쪽)
    s+=cube(0,d*.14,h*.12,24,d*.84,h*.72,MAT.steel);
    s+=pg([[18,d*.98,h*.84],[24,d*.98,h*.84],[24,d*.98,h*.12],[18,d*.98,h*.12]],"#93a3b6");
    // 어미자 몸통
    s+=cube(22,d*.16,h*.36,w-24,d*.36,h*.42,MAT.steel);
    s+=onT(23,d*.18,w-26,d*.32,h*.78,"#f7fafd");
    // 어미자 눈금 (0~30 mm)
    for(let i=0;i<=30;i++){
      const gx=x0+i*px, maj=i%5===0, len=maj?d*.18:d*.11;
      s+=line([[gx,d*.50,h*.78],[gx,d*.50-len,h*.78]],"#23211d",maj?1.5:0.9);
      if(i%10===0) s+=word(String(i),"T",gx,d*.25,h*.78,9,"#23211d",1);
    }
    // 끼워진 측정 부품
    if(o.showObj&&sx>x0+4){
      s+=cube(x0,d*.56,h*.14,sx-x0,d*.38,h*.62,MAT[o.objM||"acc"]);
      s+=onT(x0+3,d*.60,Math.max(2,sx-x0-6),d*.30,h*.76,"rgba(255,255,255,.22)");
    }
    // 움직이는 턱 + 아들자 몸체
    s+=cube(sx,d*.48,h*.12,20,d*.50,h*.72,MAT[o.m||"sun"]);
    s+=cube(sx,d*.10,h*.28,46,d*.48,h*.58,MAT[o.m||"sun"]);
    s+=onT(sx+2,d*.34,42,d*.22,h*.86,"#fffdf8");
    // 아들자 눈금 (10칸, 0.1 mm 간격 표시)
    const frac=Math.round((mm-Math.floor(mm))*10)%10;
    for(let i=0;i<=10;i++){
      const vx=sx+4+i*3.8, hit=o.hi&&i===frac;
      s+=line([[vx,d*.34,h*.86],[vx,d*.48,h*.86]],hit?"var(--bad)":"#23211d",hit?2.2:1.0);
    }
    // 고정 나사
    s+=cyl(sx+22,d*.20,h*.86,4.5,7,MAT.navy);
    return s;
  };
  SIZE.maker4Caliper=[264,76,42];

  // 2. 작업장 기계·측정기: kind = print | cut | mold | cmm | height | micro, lv(높이/회전 0~1)
  ART.maker4Machine=(w,d,h,o)=>{
    const k=o.kind||"cut", m=mat(o,"acc"), st=o.st||"ok", led=LED[st];
    let s="";
    if(k==="print"){
      s+=cube(0,0,0,w,d,h*.20,MAT.navy)+onT(w*.14,d*.16,w*.72,d*.68,h*.20,"#46536c");
      s+=cube(w*.32,d*.34,h*.20,w*.36,d*.32,h*.18,mat(o,"sun"));
      s+=cube(w*.08,d*.42,h*.20,w*.10,d*.16,h*.74,MAT.steel)+cube(w*.82,d*.42,h*.20,w*.10,d*.16,h*.74,MAT.steel);
      s+=cube(w*.08,d*.42,h*.84,w*.84,d*.16,h*.10,MAT.steel);
      const nz=h*(.42+(o.lv??.22)*.24);
      s+=cube(w*.38,d*.36,nz+h*.09,w*.24,d*.26,h*.18,m);
      s+=cyl(w*.50,d*.50,nz,w*.055,h*.09,MAT.sun);
      s+=cyl(w*.88,d*.16,h*.72,w*.11,h*.14,m);
      s+=onF(w*.12,h*.06,w*.09,h*.07,d,led,'class="n led"');
    } else if(k==="cut"){
      s+=cube(0,0,0,w,d,h*.26,MAT.navy)+cube(w*.14,d*.24,h*.26,w*.72,d*.58,h*.09,MAT.steel);
      s+=cube(w*.26,d*.36,h*.35,w*.48,d*.34,h*.14,MAT.white)+onT(w*.36,d*.40,w*.28,d*.26,h*.49,m[1]);
      s+=cube(w*.06,d*.04,h*.26,w*.88,d*.22,h*.70,MAT.white);
      s+=cube(w*.30,d*.20,h*.68,w*.40,d*.44,h*.24,m);
      s+=cyl(w*.50,d*.52,h*.50,w*.05,h*.18,MAT.sun);
      s+=onF(w*.12,h*.08,w*.09,h*.08,d,led,'class="n led"');
    } else if(k==="mold"){
      s+=cube(0,0,0,w,d,h*.24,MAT.navy);
      s+=cube(w*.04,d*.28,h*.24,w*.34,d*.44,h*.36,MAT.steel);
      s+=cyl(w*.21,d*.50,h*.60,w*.13,h*.24,MAT.sun);
      s+=cube(w*.44,d*.18,h*.24,w*.24,d*.64,h*.54,m);
      s+=cube(w*.70,d*.18,h*.24,w*.24,d*.64,h*.54,MAT.steel);
      s+=line([[w*.38,d*.24,h*.66],[w*.94,d*.24,h*.66]],"#93a3b6",2.2);
      s+=line([[w*.38,d*.76,h*.66],[w*.94,d*.76,h*.66]],"#93a3b6",2.2);
      s+=onF(w*.12,h*.08,w*.09,h*.08,d,led,'class="n led"');
    } else if(k==="cmm"){
      s+=cube(0,0,0,w,d,h*.24,MAT.navy)+onT(4,4,w-8,d-8,h*.24,"#4a5b79");
      s+=cube(w*.36,d*.38,h*.24,w*.28,d*.24,h*.16,MAT.sun);
      s+=cube(w*.08,d*.38,h*.24,w*.10,d*.18,h*.70,MAT.white)+cube(w*.82,d*.38,h*.24,w*.10,d*.18,h*.70,MAT.white);
      s+=cube(w*.08,d*.38,h*.82,w*.84,d*.18,h*.12,MAT.white);
      s+=cube(w*.42,d*.34,h*.66,w*.16,d*.26,h*.22,m);
      s+=cyl(w*.50,d*.50,h*.44,w*.03,h*.22,MAT.steel);
      const [rx,ry]=P(w*.50,d*.50,h*.42);
      s+=`<circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="4.5" style="fill:#ff5a5f"/>`;
    } else if(k==="height"){
      s+=cube(0,0,0,w,d,h*.16,MAT.navy)+onT(4,4,w-8,d-8,h*.16,"#4a5b79");
      s+=cube(w*.14,d*.28,h*.16,w*.34,d*.44,h*.14,MAT.steel);
      s+=cube(w*.24,d*.42,h*.30,w*.06,d*.14,h*.66,MAT.white)+cube(w*.34,d*.42,h*.30,w*.06,d*.14,h*.66,MAT.white);
      const cz=h*(.22+(o.lv??.4)*.58);
      s+=cube(w*.16,d*.32,cz,w*.32,d*.34,h*.16,MAT.sun);
      s+=cube(w*.48,d*.44,cz+h*.05,w*.40,d*.10,h*.05,m);
    } else { // micro (마이크로미터)
      const gap=.18+(o.lv??.45)*.22;
      s+=cube(w*.08,d*.36,h*.12,w*.14,d*.28,h*.56,MAT.navy);
      s+=cube(w*.08,d*.36,h*.12,w*.56,d*.28,h*.16,MAT.navy);
      s+=cube(w*.50,d*.36,h*.12,w*.14,d*.28,h*.56,MAT.navy);
      s+=cube(w*.22,d*.44,h*.52,w*.12,d*.12,h*.12,MAT.steel);
      s+=cube(w*(.34+gap),d*.44,h*.52,w*(.16-gap+.08),d*.12,h*.12,MAT.sun);
      s+=cube(w*.64,d*.34,h*.44,w*.26,d*.32,h*.28,m);
      s+=cube(w*.90,d*.40,h*.50,w*.10,d*.20,h*.16,MAT.steel);
      for(let i=0;i<4;i++) s+=line([[w*(.69+i*.05),d*.66,h*.46],[w*(.69+i*.05),d*.66,h*.70]],"rgba(255,255,255,.55)",1.2);
    }
    if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.62,40,"#ff6b57",4.2);
    return s;
  };
  SIZE.maker4Machine=[108,94,114];

  // 3. 가공 부품: kind = block | step | complex | housing | shaft, datum(기준면 강조), tag(글자)
  ART.maker4Part=(w,d,h,o)=>{
    const k=o.kind||"block", m=mat(o,"steel");
    let s="";
    if(k==="step"){
      s+=cube(0,0,0,w,d,h*.52,m)+cube(w*.46,0,h*.52,w*.54,d,h*.48,m);
      s+=onT(w*.52,d*.14,w*.42,d*.72,h,"rgba(255,255,255,.2)");
    } else if(k==="complex"){
      s+=cube(0,0,0,w,d,h,m);
      for(let i=0;i<2;i++) s+=onF(w*(.14+i*.42),h*.24,w*.28,h*.50,d,"#1b263b",'class="k"');
      s+=disc(w*.5,d*.5,h,Math.min(w,d)*.24,"#1b263b");
      s+=disc(w*.5,d*.5,h,Math.min(w,d)*.14,m[0],NOL);
    } else if(k==="housing"){
      const t=Math.max(6,w*.12);
      s+=cube(0,0,0,w,d,h*.22,m);
      s+=cube(0,0,h*.22,w,t,h*.78,m)+cube(0,d-t,h*.22,w,t,h*.78,m);
      s+=cube(0,t,h*.22,t,d-2*t,h*.78,m)+cube(w-t,t,h*.22,t,d-2*t,h*.78,m);
    } else if(k==="shaft"){
      s+=cyl(w*.5,d*.5,0,Math.min(w,d)*.42,h*.28,MAT.steel);
      s+=cyl(w*.5,d*.5,h*.28,Math.min(w,d)*.26,h*.72,m);
    } else {
      s+=cube(0,0,0,w,d,h,m);
      s+=onT(w*.12,d*.14,w*.76,d*.72,h,"rgba(255,255,255,.16)");
      if(!o.tag) s+=disc(w*.5,d*.5,h,Math.min(w,d)*.20,"#24304a");
    }
    if(o.datum){
      s+=onF(0,0,w*.09,h,d,"var(--sun)");
      s+=onT(0,0,w*.09,d,h,"var(--sun-l)");
    }
    if(o.tag) s+=word(o.tag,"F",w*.5,d,h*.48,o.fs||16,m===MAT.steel||m===MAT.white||m===MAT.sun||m===MAT.off?"#1c2940":"#fff");
    return s;
  };
  SIZE.maker4Part=[88,66,56];
}

/* ═════════ 기존 레슨 KEEP["fit"] 확장 (5 → 8단계) ═════════ */
{
  const blk=(id,x,y,z,w,d,h,tone="")=>({id,x,y,z,w,d,h,tone});
  const cylB=(id,x,y,z,r,h,tone)=>({...blk(id,x-r,y-r,z,2*r,2*r,h,tone),...CYL});
  // 정규분포 오차함수 근사 (Abramowitz & Stegun 7.1.26, 오차 1.5e-7 이내)
  const erf=x=>{ const s=x<0?-1:1, a=Math.abs(x), t=1/(1+.3275911*a); return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-a*a)); };
  const defect=sig=>1-erf(20/(sig*Math.SQRT2));
  // ISO 286 Ø10 mm (6~10 mm 구간, μm): 구멍 H7(0~+15) 기준
  const FITS=[
    {name:"H7/g6",kind:"헐거운 끼워 맞춤",sLo:-14,sHi:-5,use:"돌아가거나 미끄러지는 축에 써요."},
    {name:"H7/k6",kind:"중간 끼워 맞춤",sLo:1,sHi:10,use:"위치 맞춤 핀이나 기어에 써요."},
    {name:"H7/s6",kind:"억지 끼워 맞춤",sLo:23,sHi:32,use:"풀리지 않게 꽉 눌러 끼울 때 써요."}
  ];
  const DWG=[
    {txt:"10 ± 0.02",lo:998,hi:1002,desc:"기준 10.00 mm에서 위아래 똑같이 0.02 mm까지 허용해요."},
    {txt:"10 +0.03 / 0",lo:1000,hi:1003,desc:"10.00 mm보다 작아지면 안 되고, 위로만 0.03 mm 허용해요."},
    {txt:"9.98 ~ 10.01",lo:998,hi:1001,desc:"최솟값과 최댓값을 숫자로 바로 적어 둔 한계 치수예요."}
  ];
  const um=v=>(v>0?"+":"")+(v/1000).toFixed(3)+" mm";

  more(KEEP["fit"],{
    init:{fitCode:0,sig:10,dwg:0,chk:1002},
    goals:[["끼워 맞춤 기호",0],["정규분포와 불량률",1],["도면 공차 읽기",2]],
    steps:[
      {n:"끼움 기호",k:"직접 해보기",h:"구멍과 축의 기호를 읽어요",
       legend:"지름 10 mm 기준 ISO 규격이에요. 공차 띠를 크게 확대해 그렸어요.",
       b:`<p>도면에는 치수 뒤에 <b>H7/g6</b>처럼 기호를 붙여요. 대문자는 구멍, 소문자는 축의 공차 띠를 뜻해요.</p>`,
       c:S=>{
         const f=FITS[S.fitCode], minC=0-f.sHi, maxC=15-f.sLo;
         return ctl(picks("Ø10 mm 끼워 맞춤 기호","fitCode",FITS.map(x=>x.name),S.fitCode))+
           `<p><b>${f.kind}</b>이에요. 구멍(H7: 0~+15 μm)에서 축을 빼면 최소 <b>${um(minC)}</b>, 최대 <b>${um(maxC)}</b>예요. ${f.use}</p>`;
       },
       r:`보통 구멍 가공 도구가 규격화돼 있어 구멍을 H7로 고정하고 축 기호만 바꾸는 구멍 기준식을 많이 써요.`,
       hud:S=>{
         const f=FITS[S.fitCode], minC=-f.sHi, maxC=15-f.sLo;
         return [["구멍 H7","10.000~10.015"],["축 "+f.name.split("/")[1],`${(10+f.sLo/1000).toFixed(3)}~${(10+f.sHi/1000).toFixed(3)}`],["최소~최대 틈",`${um(minC)} ~ ${um(maxC)}`,1]];
       },
       scene:S=>{
         const f=FITS[S.fitCode], z0=90, sc=3.2;
         const hole=blk("hband",-170,-28,z0,92,56,15*sc,"acc");
         const shaft=blk("sband",75,-28,z0+f.sLo*sc,92,56,(f.sHi-f.sLo)*sc,S.fitCode===2?"bad":"sun");
         const base=blk("zero",-220,-46,z0-5,440,92,5,"dark");
         const minC=-f.sHi, maxC=15-f.sLo;
         return {
           B:[base,hole,shaft],
           L:[
             above(hole,"구멍 H7 (0~+15 μm)",{tone:"sun",dy:-30}),
             above(shaft,`축 ${f.name.split("/")[1]} (${f.sLo>0?"+":""}${f.sLo}~${f.sHi>0?"+":""}${f.sHi} μm)`,{tone:S.fitCode===2?"bad":"",dy:-34}),
             {id:"zline",x:-175,y:66,z:z0,dy:28,text:"기준선 10.000 mm",tone:"mute"},
             {id:"gaplbl",x:115,y:66,z:0,dy:24,text:minC>=0?`항상 틈 ${um(minC)}~${um(maxC)}`:maxC<=0?`항상 죔새 ${um(-maxC)}~${um(-minC)}`:"틈·죔새 섞임",tone:minC>=0?"ok":maxC<=0?"bad":"sun"}
           ],
           V:[[-220,-50,220],[220,75,0]]
         };
       }},
      {n:"정규분포",k:"직접 해보기",h:"흩어짐이 불량률을 정해요",
       legend:SIM,
       b:`<p>부품을 많이 만들면 치수가 종 모양의 <b>정규분포</b>를 그려요. 허용 범위는 ±0.020 mm인데, 기계의 흩어짐(<b>표준편차 σ</b>)을 바꿔 봐요.</p>`,
       c:S=>{
         const d=defect(S.sig), perK=Math.round(d*1000);
         return ctl(range("기계 흩어짐 (표준편차 σ)","sig",S.sig,4,20,2,(S.sig/1000).toFixed(3)+" mm","고름(정밀)","널뛰기"))+
           `<p>불량률은 약 <b>${d<.001?"0.1% 미만":(d*100).toFixed(1)+"%"}</b>(1,000개 중 약 ${perK}개)예요. ${S.sig<=6?"종이 뾰족해서 거의 다 합격해요.":S.sig<=12?"꼬리가 허용선 밖으로 조금씩 넘어가요.":"종이 넓적해져 불량이 크게 늘어요."}</p>`;
       },
       r:`허용 폭이 표준편차의 3배(3σ)면 불량이 약 0.27%예요. 정밀 공장은 이 비율을 더 높여 불량을 줄여요.`,
       hud:S=>{
         const d=defect(S.sig);
         return [["표준편차 σ",(S.sig/1000).toFixed(3)+" mm"],["허용 범위","±0.020 mm"],["예상 불량률",d<.001?"0.1% 미만":(d*100).toFixed(1)+"%",1]];
       },
       scene:S=>{
         const B=[], sig=S.sig;
         for(let i=-7;i<=7;i++){
           const v=i*5, pdf=Math.exp(-.5*(v/sig)**2)/(sig*Math.sqrt(2*Math.PI));
           const h=Math.max(4,pdf*2200), out=Math.abs(v)>20;
           B.push(blk("g"+(i+7),i*34-14,-24,0,28,48,h,out?"bad":i===0?"sun":"acc"));
         }
         const wL=blk("limL",-4.5*34-3,-34,0,6,68,185,"dark"), wR=blk("limR",4.5*34-3,-34,0,6,68,185,"dark");
         const d=defect(sig);
         return {
           B:[wL,wR,...B],
           L:[
             {id:"lmin",x:-153,y:52,z:0,dy:22,text:"-0.020",tone:"mute"},
             {id:"lmax",x:153,y:52,z:0,dy:22,text:"+0.020",tone:"mute"},
             {id:"lbad",x:0,y:-24,z:205,dy:-18,text:`불량률 ${d<.001?"0.1% 미만":(d*100).toFixed(1)+"%"}`,tone:d>.05?"bad":d>.01?"sun":"ok"}
           ],
           V:[[-250,-34,210],[250,50,0]]
         };
       }},
      {n:"도면 읽기",k:"직접 해보기",h:"도면의 공차 표기를 읽어요",
       legend:"치수 차이를 크게 확대해 그렸어요.",
       b:`<p>도면의 공차 표기법을 고르고, 잰 축이 <b>합격</b>인지 확인해 봐요.</p>`,
       c:S=>{
         const d=DWG[S.dwg], ok=S.chk>=d.lo&&S.chk<=d.hi;
         return ctl(picks("도면 표기","dwg",DWG.map(x=>x.txt),S.dwg)+range("실제 잰 지름","chk",S.chk,996,1005,1,(S.chk/100).toFixed(2)+" mm","9.96","10.05"))+
           `<p>${d.desc} 지금은 <b>${ok?"합격":"불합격"}</b>이에요.</p>`;
       },
       r:`공차 폭이 같아도 기준 위치가 다르면 끼워 맞춤이 바뀌니 하한과 상한을 둘 다 읽어요.`,
       hud:S=>{
         const d=DWG[S.dwg], ok=S.chk>=d.lo&&S.chk<=d.hi;
         return [["허용 범위",`${(d.lo/100).toFixed(2)}~${(d.hi/100).toFixed(2)} mm`],["공차 폭",((d.hi-d.lo)/100).toFixed(2)+" mm"],["판정",ok?"합격":"불합격",1]];
       },
       scene:S=>{
         const d=DWG[S.dwg], ok=S.chk>=d.lo&&S.chk<=d.hi;
         const pin=cylB("chkPin",-155,0,0,46+(S.chk-1000)*4.5,112,ok?"acc":"bad");
         const track=blk("trk",10,-24,0,225,48,18,"dark");
         const xOf=v=>10+(v-996)/9*225;
         const zone=blk("zon",xOf(d.lo),-22,18,Math.max(8,xOf(d.hi)-xOf(d.lo)),44,24,"sun");
         const ptr=blk("ptr",xOf(S.chk)-5,-30,42,10,60,68,ok?"acc":"bad");
         return {
           B:[pin,track,zone,ptr],
           L:[
             above(pin,`실제 ${(S.chk/100).toFixed(2)} mm`,{tone:ok?"ok":"bad",dy:-26}),
             {id:"ztxt",x:(xOf(d.lo)+xOf(d.hi))/2,y:44,z:0,dy:26,text:`허용 ${(d.lo/100).toFixed(2)}~${(d.hi/100).toFixed(2)}`,tone:"sun"},
             above(ptr,ok?"합격":"범위 밖",{tone:ok?"ok":"bad",dy:-22})
           ],
           V:[[-215,-60,145],[240,60,0]]
         };
       }}
    ]
  });
}

/* ═════════ 레슨 2: TOLSTACK (작은 오차가 쌓여요) ═════════ */
const TOLSTACK=(()=>{
  const SIM_N=2000;
  // 시드 있는 몬테카를로: 각 부품이 정규분포(3σ=0.10 mm)를 따른다고 보고 n개 합산
  const mc=memo(n=>{
    const r=rng(42+n), vals=[];
    for(let i=0;i<SIM_N;i++){
      let sum=0;
      for(let k=0;k<n;k++){
        // Box-Muller로 정규분포 표본 생성 (표준편차 = 0.10/3)
        const u1=Math.max(1e-7,r()), u2=r();
        sum+=Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2)*(0.10/3);
      }
      vals.push(sum);
    }
    const rss=Math.sqrt(n)*0.10, out=vals.filter(v=>Math.abs(v)>rss).length/SIM_N;
    const bins=seq(9,()=>0), lim=n*0.10;
    vals.forEach(v=>{ const idx=Math.max(0,Math.min(8,Math.floor((v+lim)/(2*lim)*9))); bins[idx]++; });
    return {rss,out,bins,maxB:Math.max(...bins)};
  });
  const TOPT=[0.15,0.10,0.05];
  const PCOST=[[500,700,1000],[1000,1500,2600],[3000,4800,9000]];
  const alloc=S=>({
    sum:TOPT[S.ta]+TOPT[S.tb]+TOPT[S.tc],
    cost:PCOST[0][S.ta]+PCOST[1][S.tb]+PCOST[2][S.tc]
  });

  return {
    id:"tolstack",title:"작은 오차가 쌓여요",sub:"부품을 여러 개 이으면 작은 오차가 끝에 모여 큰 차이가 돼요.",legend:SIM,
    key:"공차 누적 최악 조건 RSS 제곱합 기준면 데이텀 조립 틈 공차 배분",
    init:()=>({step:0,n:4,t:10,rn:4,ref:0,gapT:15,mode:0,nom:50,ta:0,tb:0,tc:0}),
    goals:[["오차가 쌓이는 원리",0],["최악 합과 제곱합(RSS)",2],["기준 면으로 누적 줄이기",3],["조립 틈과 공차 배분",5]],
    hud:S=>{
      switch(S.step){
        case 0:return [["부품 수","4개"],["개당 공차","±0.10 mm"],["끝단 흔들림","최대 ±0.40 mm",1]];
        case 1:{ const wc=S.n*S.t/100; return [["부품 수",S.n+"개"],["개당 공차","±"+(S.t/100).toFixed(2)+" mm"],["최악 누적","±"+wc.toFixed(2)+" mm",1]]; }
        case 2:{ const wc=S.rn*0.10, m=mc(S.rn); return [["최악 합","±"+wc.toFixed(2)+" mm"],["제곱합(RSS)","±"+m.rss.toFixed(2)+" mm",1],["RSS 초과율",(m.out*100).toFixed(1)+"%"]]; }
        case 3:return [["치수 기준",S.ref?"기준 면(병렬)":"이어 적기(직렬)"],["3번 구멍 오차",S.ref?"±0.10 mm":"±0.30 mm",1]];
        case 4:{
          const t=S.gapT/100, mrg=S.mode?Math.hypot(0.15,t,t,t):0.15+3*t, mg=0.50-mrg;
          return [["설계 틈","0.50 mm"],["최소 틈",(mg>=0?"+":"")+mg.toFixed(2)+" mm",1],["조립 결과",mg>=0?"들어가요":"걸려요"]];
        }
        case 5:{
          const nom=S.nom/100, lo=nom-0.30, hi=nom+0.30, ok=lo>=0&&hi<=1.00;
          return [["최소 틈",(lo>=0?"+":"")+lo.toFixed(2)+" mm"],["최대 틈","+"+hi.toFixed(2)+" mm"],["판정",lo<0?"조립 불가":hi>1?"덜컹거림":"딱 맞아요",1]];
        }
        default:{
          const a=alloc(S), ok=a.sum<=0.251;
          return [["누적 공차","±"+a.sum.toFixed(2)+" mm",ok?0:1],["목표","±0.25 mm 이하"],["개당 합계",num(a.cost)+"원",1]];
        }
      }
    },
    steps:[
      {n:"부품 잇기",k:"개념",h:"부품을 이으면 오차도 이어져요",legend:EX,
       b:`<p>나무 블록 네 개를 일렬로 세우면 각 블록의 작은 들쭉날쭉함이 끝에서 크게 벌어져요. 기계 부품도 똑같아요.</p><p>하나씩 잴 때는 ±0.10 mm로 합격이어도, 네 개를 맞대어 끼우면 전체 길이가 최대 <b>±0.40 mm</b>까지 흔들려요. 이걸 <b>공차 누적</b>이라고 해요.</p>`,
       r:`부품이 많아질수록 조립 끝부분의 오차가 커져요. 그래서 설계할 때 부품을 줄이거나 누적 값을 미리 계산해요.`,
       scene:()=>{
         const base=part("pad","frm",0,0,{w:460,d:130,h:10});
         const ps=seq(4,i=>part("maker4Part","p"+i,-150+i*92,0,{z:10,w:84,d:62,h:52,m:i%2?"acc":"steel",tag:`±0.1`}));
         const err=part("bar","eb",215,0,{z:10,w:34,d:62,h:90,m:"bad"});
         return {
           B:[base,...ps,err],
           L:[under(ps[0],"부품 4개 이어 붙임"),above(err,"끝에서 ±0.40 mm",{tone:"bad",dy:-26})],
           W:[{p:[[-192,50,66],[172,50,66]],tone:"sun",arrow:1,over:1}]
         };
       }},
      {n:"최악의 합",k:"직접 해보기",h:"모두 한쪽으로 쏠리면 어떻게 될까요?",legend:SIM,
       b:`<p>가장 보수적인 셈은 모든 부품이 동시에 제일 길거나 짧을 때를 더하는 <b>최악 조건</b> 계산이에요.</p>`,
       c:S=>{
         const wc=S.n*S.t/100;
         return ctl(range("부품 개수","n",S.n,2,6,1,S.n+"개","2개","6개")+range("부품당 공차","t",S.t,5,25,5,"±"+(S.t/100).toFixed(2)+" mm","±0.05","±0.25"))+
           `<p>${S.n}개 × ±${(S.t/100).toFixed(2)} mm = <b>±${wc.toFixed(2)} mm</b>. 전체 길이는 최대 ${(wc*2).toFixed(2)} mm 폭으로 달라질 수 있어요.</p>`;
       },
       r:`안전이 걸린 항공·의료 부품처럼 단 한 개도 걸리면 안 되는 곳은 최악 조건으로 넉넉히 설계해요.`,
       scene:S=>{
         const wc=S.n*S.t/100, sp=Math.min(80,340/S.n), x0=-(S.n-1)*sp/2-75;
         const ps=seq(S.n,i=>part("maker4Part","w"+i,x0+i*sp,0,{w:sp-6,d:62,h:50,m:i%2?"acc":"steel",delay:i*30}));
         const bar=part("bar","wcb",255,0,{w:64,d:64,h:Math.max(12,wc*120),m:wc>.6?"bad":"sun",grow:1});
         return {
           B:[...ps,bar],
           L:[under(ps[0],`부품 ${S.n}개 (각 ±${(S.t/100).toFixed(2)} mm)`),above(bar,`최악 ±${wc.toFixed(2)} mm`,{tone:wc>.6?"bad":"sun",dy:-34})],
           V:[[255,0,195]]
         };
       }},
      {n:"제곱합 계산",k:"직접 해보기",h:"실제로는 서로 상쇄되기도 해요",legend:SIM,
       b:`<p>모든 부품이 한꺼번에 최댓값일 확률은 아주 낮아요. 통계로 계산하는 <b>제곱합 제곱근(RSS)</b>은 √(부품 수) × 공차예요.</p>`,
       c:S=>{
         const wc=S.rn*0.10, m=mc(S.rn);
         return ctl(range("부품 수 (각 ±0.10 mm)","rn",S.rn,2,9,1,S.rn+"개","2개","9개"))+
           `<p>최악은 ±${wc.toFixed(2)} mm지만 RSS는 <b>±${m.rss.toFixed(2)} mm</b>예요. 2,000번 모의 조립에서 RSS를 넘은 건 <b>${(m.out*100).toFixed(1)}%</b>뿐이에요.</p>`;
       },
       r:`대량 생산에서는 최악 조건 대신 RSS를 써서 공차를 너무 좁히지 않고 원가를 아껴요.`,
       scene:S=>{
         const wc=S.rn*0.10, m=mc(S.rn);
         const bWc=part("bar","bwc",-200,0,{w:72,d:64,h:Math.max(16,wc*180),m:"bad",grow:1});
         const bRs=part("bar","brs",-80,0,{w:72,d:64,h:Math.max(16,m.rss*180),m:"green",grow:1});
         const hist=m.bins.map((v,i)=>part("bar","hb"+i,75+i*28,0,{w:22,d:54,h:Math.max(6,v/m.maxB*130),m:i===0||i===8?"bad":"acc",grow:1,delay:i*18}));
         return {
           B:[bWc,bRs,...hist],
           L:[above(bWc,`최악 ±${wc.toFixed(2)}`,{tone:"bad"}),under(bRs,`RSS ±${m.rss.toFixed(2)}`,{tone:"ok"}),above(hist[4],"모의 조립 분포",{tone:"mute"})],
           V:[[-200,0,180],[300,0,140]]
         };
       }},
      {n:"기준 면",k:"직접 해보기",h:"어디서부터 잴지가 중요해요",legend:EX,
       b:`<p>구멍 셋을 뚫을 때 앞 구멍에서 다음 구멍을 재면 오차가 세 번 쌓여요. 왼쪽 끝 한 곳을 <b>기준 면(데이텀)</b>으로 삼아 볼까요?</p>`,
       c:S=>ctl(picks("치수 적는 법","ref",["앞 구멍에서 잇기 (직렬)","왼쪽 끝 기준 면 (병렬)"],S.ref))+
         `<p>${S.ref?"세 구멍 모두 기준 면에서 바로 재니 3번 구멍 오차도 <b>±0.10 mm</b>로 끝나요.":"오차가 1번→2번→3번으로 이어져 3번 구멍이 최대 <b>±0.30 mm</b>까지 어긋나요."}</p>`,
       r:`도면에서 삼각형 기호(A, B, C)로 표시한 면이 기준 면이에요. 가공할 때도 측정할 때도 같은 기준 면을 써요.`,
       scene:S=>{
         const plate=part("pad","pl",0,0,{w:440,d:120,h:14});
         const refW=part("maker4Part","rf",-175,0,{z:14,w:44,d:86,h:54,m:"sun",datum:1,tag:"A"});
         const hs=[0,1,2].map(i=>part("maker4Part","h"+i,-55+i*115,0,{z:14,w:76,d:70,h:38,m:i===2?(S.ref?"green":"bad"):"acc"}));
         const W=S.ref
           ?hs.map((b,i)=>({p:[[-153,-52+i*14,58],[b.x+b.w/2,-52+i*14,58]],tone:"acc",arrow:1,over:1}))
           :[{p:[[-153,-42,58],[-55,-42,58]],tone:"sun",arrow:1,over:1},{p:[[-55,-42,58],[60,-42,58]],tone:"sun",arrow:1,over:1},{p:[[60,-42,58],[175,-42,58]],tone:"bad",arrow:1,over:1}];
         return {
           B:[plate,refW,...hs],W,
           L:[under(refW,"기준 면 A",{tone:"sun"}),above(hs[2],S.ref?"3번 ±0.10 mm":"3번 ±0.30 mm",{tone:S.ref?"ok":"bad",dy:-32})],
           V:[[-220,-60,90],[220,60,0]]
         };
       }},
      {n:"틈이 남을까",k:"직접 해보기",h:"상자 안에 부품이 다 들어갈까요?",legend:SIM,
       b:`<p>60.50 ± 0.15 mm 상자에 20.00 mm 부품 셋을 넣어요. 설계 틈 0.50 mm가 남을까요?</p>`,
       c:S=>{
         const t=S.gapT/100, mrg=S.mode?Math.hypot(0.15,t,t,t):0.15+3*t, mg=0.50-mrg;
         return ctl(range("부품당 공차","gapT",S.gapT,5,25,5,"±"+t.toFixed(2)+" mm","±0.05","±0.25")+picks("계산 기준","mode",["최악 조건","RSS (통계)"],S.mode))+
           `<p>최소 틈 <b>${mg>=0?"+":""}${mg.toFixed(2)} mm</b>. ${mg>=0?"걸리지 않고 들어가요.":"음수라 벽에 걸려 안 들어가요!"}</p>`;
       },
       r:`부품이 부딪혀 안 들어가는 현상을 간섭이라고 해요. 최소 틈이 0 이상인지 꼭 봐요.`,
       scene:S=>{
         const t=S.gapT/100, mrg=S.mode?Math.hypot(0.15,t,t,t):0.15+3*t, mg=0.50-mrg, bad=mg<0;
         const box=part("pad","bx",0,0,{w:400,d:124,h:12});
         const wL=part("bar","wl",-190,0,{z:12,w:18,d:96,h:72,m:"navy"});
         const wR=part("bar","wr",190,0,{z:12,w:18,d:96,h:72,m:bad?"bad":"navy"});
         const stretch=Math.min(18,Math.max(-8,(mrg-0.50)*45));
         const ps=[0,1,2].map(i=>part("maker4Part","bp"+i,-115+i*(108+stretch/3),0,{z:12,w:102+stretch/3,d:68,h:52,m:bad&&i===2?"bad":"acc"}));
         return {
           B:[box,wL,...ps,wR],
           L:[under(wL,"상자 60.50 ±0.15"),above(wR,bad?`걸림 (${mg.toFixed(2)} mm)`:`최소 틈 +${mg.toFixed(2)} mm`,{tone:bad?"bad":"ok",dy:-28})],
           V:[[-210,-60,115],[220,60,0]]
         };
       }},
      {n:"틈 설계",k:"직접 해보기",h:"너무 좁아도, 너무 넓어도 문제예요",legend:SIM,
       b:`<p>부품들의 누적 오차가 <b>±0.30 mm</b>이고, 틈이 1.00 mm를 넘으면 덜컹거려요. 설계 틈을 얼마로 잡으면 좋을까요?</p>`,
       c:S=>{
         const nom=S.nom/100, lo=nom-0.30, hi=nom+0.30;
         return ctl(range("설계 틈 크기","nom",S.nom,10,100,10,nom.toFixed(2)+" mm","0.10 mm","1.00 mm"))+
           `<p>최소 <b>${lo>=0?"+":""}${lo.toFixed(2)} mm</b> ~ 최대 <b>+${hi.toFixed(2)} mm</b>. ${lo<0?"최소 틈이 음수라 조립할 때 걸려요.":hi>1?"최대 틈이 1.00 mm를 넘어 흔들려요.":"걸리지도 않고 덜컹거리지도 않는 구간이에요!"}</p>`;
       },
       r:`걸림(하한)과 흔들림(상한)을 동시에 피하는 가운데 값을 먼저 정하고, 그 안에서 공차를 조절해요.`,
       scene:S=>{
         const nom=S.nom/100, lo=nom-0.30, hi=nom+0.30, ok=lo>=0&&hi<=1.00;
         const bA=part("maker4Part","ga",-190,0,{w:92,d:72,h:56,m:"steel"});
         const bB=part("maker4Part","gb",-55+nom*45,0,{w:92,d:72,h:56,m:ok?"green":lo<0?"bad":"sun"});
         const bLo=part("bar","blo",135,0,{w:58,d:56,h:Math.max(8,Math.abs(lo)*110),m:lo<0?"bad":"green",grow:1});
         const bHi=part("bar","bhi",235,0,{w:58,d:56,h:Math.max(8,hi*110),m:hi>1?"bad":"acc",grow:1});
         return {
           B:[bA,bB,bLo,bHi],
           L:[under(bA,"조립 틈"),above(bLo,`최소 ${lo>=0?"+":""}${lo.toFixed(2)}`,{tone:lo<0?"bad":"ok"}),under(bHi,`최대 +${hi.toFixed(2)}`,{tone:hi>1?"bad":"mute"})],
           V:[[-240,-50,150],[275,60,0]]
         };
       }},
      {n:"공차 배분",k:"직접 해보기",h:"어느 부품의 공차를 줄일까요?",legend:EX,
       b:`<p>세 부품 누적 공차를 <b>±0.25 mm 이하</b>로 맞추며 최저가를 찾아봐요. 가공이 쉬운 부품에 공차를 몰아주는 게 핵심이에요.</p>`,
       c:S=>{
         const a=alloc(S), ok=a.sum<=0.251, best=ok&&a.cost<=6600;
         return ctl(
           picks("부품 A (가공 쉬움)","ta",["±0.15","±0.10","±0.05"],S.ta)+
           picks("부품 B (보통)","tb",["±0.15","±0.10","±0.05"],S.tb)+
           picks("부품 C (가공 비쌈)","tc",["±0.15","±0.10","±0.05"],S.tc)
         )+`<p>누적 ±${a.sum.toFixed(2)} mm · <b>${num(a.cost)}원</b>. ${!ok?"아직 ±0.25 mm를 넘어요.":best?"<b>최저가 달성!</b> 비싼 C를 넉넉히 두면 싸져요.":"통과! 비싼 C를 늘리고 A·B를 줄여 보세요."}</p>`;
       },
       scene:S=>{
         const a=alloc(S), ok=a.sum<=0.251, ts=[S.ta,S.tb,S.tc], nm=["A (쉬움)","B (보통)","C (비쌈)"];
         const B=[], L=[];
         [0,1,2].forEach(i=>{
           const x=-185+i*185, c=PCOST[i][ts[i]];
           const p=part("maker4Part","ap"+i,x,55,{w:76,d:58,h:42,m:ts[i]===2?"sun":"steel",tag:`±${TOPT[ts[i]].toFixed(2)}`,fs:13});
           const b=part("bar","ab"+i,x,-55,{w:64,d:56,h:Math.max(10,c/55),m:c>=4800?"bad":"acc",grow:1});
           B.push(b,p);
           L.push(above(b,num(c)+"원",{tone:c>=4800?"bad":"mute"}),under(p,nm[i]));
         });
         return {B,L:[...L,{id:"tot",x:0,y:-150,z:110,dy:-16,text:`누적 ±${a.sum.toFixed(2)} mm · ${num(a.cost)}원`,tone:ok?"ok":"bad"}],V:[[-230,-150,180],[230,100,0]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 3: MEASURE (재는 도구) ═════════ */
const MEASURE=(()=>{
  // 캘리퍼스 읽기 문제: 정밀 값(0.05 mm 단위), 보기 3개, 정답 인덱스
  const CALQ=[
    {name:"부품 A",val:14.30,opts:["14.03 mm","14.30 mm","15.30 mm"],ok:1,hint:"어미자 14 mm를 막 지났고, 아들자 3번째 큰 눈금(0.30)이 딱 맞아요."},
    {name:"부품 B",val:21.65,opts:["21.65 mm","22.65 mm","21.15 mm"],ok:0,hint:"어미자 21 mm 다음이고, 아들자 6.5칸(0.65)이 어미자 눈금과 일직선이에요."},
    {name:"부품 C",val:8.45,opts:["9.45 mm","8.05 mm","8.45 mm"],ok:2,hint:"어미자 8 mm와 9 mm 사이에 0이 있고, 아들자 4.5칸(0.45)이 맞물려요."}
  ];
  const MATS=[
    {name:"강철",a:11.5,m:"steel"},
    {name:"알루미늄",a:23.1,m:"acc"},
    {name:"플라스틱(ABS)",a:75.0,m:"sun"}
  ];
  // 정밀도/정확도 시드 표본 (8개)
  const sampleErr=memo((bias,spread)=>{
    const r=rng(77+bias*13+spread*29), mu=10+(bias?0.05:0), sd=spread?0.022:0.004;
    const xs=seq(8,()=>{ const u1=Math.max(1e-7,r()), u2=r(); return mu+Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2)*sd; });
    return {xs,avg:mean(xs),span:Math.max(...xs)-Math.min(...xs)};
  });
  const WHO=[{name:"민수 (살짝 누름)",mu:10.002,sd:0.004},{name:"지연 (세게 누름)",mu:9.988,sd:0.005}];

  return {
    id:"measure",title:"재는 도구",sub:"눈금 읽기부터 온도 오차와 반복 측정까지 정확히 재는 법을 익혀요.",legend:SIM,
    key:"버니어 캘리퍼스 마이크로미터 높이 게이지 정반 3차원 측정기 CMM 열팽창 정확도 정밀도 반복성",
    init:()=>({step:0,cq:0,ca:-1,mic:27,hp:1,mat:1,temp:30,bias:1,spread:0,who:0,ms:[10.003,9.999,10.005],mseed:1}),
    enter:S=>{ S.ca=-1; },
    changed:(S,k)=>{ if(k==="cq") S.ca=-1; if(k==="who"){ const w=WHO[S.who], r=rng(50+S.who*17); S.ms=seq(3,()=>+(w.mu+(r()-.5)*2.4*w.sd).toFixed(3)); S.mseed=1; } },
    acts:{
      meas:S=>{ if(S.ms.length>=10) return; const w=WHO[S.who], r=rng(100+S.who*31+S.mseed++*19); S.ms=[...S.ms,+(w.mu+(r()-.5)*2.6*w.sd).toFixed(3)]; },
      clrM:S=>{ S.ms=[]; S.mseed=1; }
    },
    goals:[["버니어 캘리퍼스 읽기",0],["마이크로미터와 높이 게이지",1],["3차원 측정기(CMM)",3],["열팽창과 측정 오차",4],["반복 측정과 사람 차이",6]],
    hud:S=>{
      switch(S.step){
        case 0:{ const q=CALQ[S.cq]; return [["어미자 정수",Math.floor(q.val)+" mm"],["아들자 일치",S.ca<0?"눈금을 읽어 봐요":((q.val%1).toFixed(2))+" mm",1]]; }
        case 1:return [["회전 수",(S.mic/50).toFixed(2)+"바퀴"],["원통 눈금",(S.mic%50)+"칸"],["읽은 지름",(10+S.mic*0.01).toFixed(2)+" mm",1]];
        case 2:return [["기준 면","정반 0.00 mm"],["바늘 높이",["0.00 mm","25.00 mm","48.20 mm"][S.hp],1]];
        case 3:return [["측정 방식","루비 프로브 접촉"],["정밀도","약 0.002 mm",1],["측정 항목","위치·진원도"]];
        case 4:{ const mt=MATS[S.mat], dT=S.temp-20, dL=100*mt.a*1e-6*dT; return [["기준(20 °C) 차",(dT>=0?"+":"")+dT+" °C"],["길이 변화",(dL>=0?"+":"")+dL.toFixed(3)+" mm",1],["실제 길이",(100+dL).toFixed(3)+" mm"]]; }
        case 5:{ const e=sampleErr(S.bias,S.spread); return [["진짜 길이","10.000 mm"],["평균",e.avg.toFixed(3)+" mm",1],["최대−최소",e.span.toFixed(3)+" mm",1]]; }
        default:{
          const n=S.ms.length, avg=n?mean(S.ms):0, sp=n?Math.max(...S.ms)-Math.min(...S.ms):0;
          return [["잰 횟수",n+"회"],["평균",n?avg.toFixed(3)+" mm":"–",1],["최대−최소",n?sp.toFixed(3)+" mm":"–"]];
        }
      }
    },
    steps:[
      {n:"캘리퍼스",k:"직접 해보기",h:"버니어 눈금을 직접 읽어 봐요",legend:"0.05 mm 눈금 캘리퍼스를 단순화해 그렸어요.",
       b:`<p><b>버니어 캘리퍼스</b>는 어미자 정수 mm에, 일직선으로 맞는 아들자 눈금을 더해 0.05 mm까지 읽어요.</p>`,
       c:S=>{
         const q=CALQ[S.cq], done=S.ca>=0, ok=S.ca===q.ok;
         return ctl(picks("잴 부품","cq",CALQ.map(x=>x.name),S.cq)+picks("읽은 값 고르기","ca",q.opts,S.ca))+
           `<p>${!done?`어미자 <b>${Math.floor(q.val)} mm</b> + 아들자 <b>+${(q.val%1).toFixed(2)} mm</b> 눈금이 맞아요.`:ok?`<b>정답!</b> ${q.hint}`:`아쉬워요. ${q.hint}`}</p>`;
       },
       r:`디지털 캘리퍼스라도 재기 전에 턱을 닫고 0.00이 맞는지 꼭 확인해요.`,
       scene:S=>{
         const q=CALQ[S.cq], ok=S.ca===q.ok;
         const cal=part("maker4Caliper","cal",0,20,{mm:q.val,showObj:1,objM:S.ca<0?"acc":ok?"green":"bad",hi:1});
         const mainB=part("bar","mb",-110,-120,{w:76,d:48,h:Math.floor(q.val)*3.5,m:"steel"});
         const subB=part("bar","sb",95,-120,{w:76,d:48,h:Math.max(12,(q.val%1)*95),m:"sun"});
         return {
           B:[mainB,subB,cal],
           L:[
             above(mainB,`어미자 ${Math.floor(q.val)} mm`,{tone:"mute"}),
             above(subB,`아들자 +${(q.val%1).toFixed(2)} mm`,{tone:"sun"}),
             under(cal,S.ca<0?"어미자 + 아들자를 더해 보세요":ok?`정답 ${q.val.toFixed(2)} mm!`:`다시 확인: ${q.val.toFixed(2)} mm`,{tone:S.ca<0?"mute":ok?"ok":"bad"})
           ],
           V:[[-170,-130,115],[170,95,0]]
         };
       }},
      {n:"마이크로미터",k:"직접 해보기",h:"나사 한 바퀴가 0.5 mm예요",legend:SIM,
       b:`<p><b>마이크로미터</b>는 정밀 나사를 돌려 두께를 재요. 손잡이를 한 바퀴(50칸) 돌리면 0.50 mm, 한 칸이면 <b>0.01 mm</b> 움직여요.</p>`,
       c:S=>{
         const half=Math.floor(S.mic/50), rem=S.mic%50, val=10+S.mic*0.01;
         return ctl(range("손잡이 회전 (0.01 mm/칸)","mic",S.mic,0,100,1,val.toFixed(2)+" mm","10.00","11.00"))+
           `<p>기본 10 mm + 반 바퀴(${(half*0.5).toFixed(1)} mm) + 원통 ${rem}칸(${(rem*0.01).toFixed(2)} mm) = <b>${val.toFixed(2)} mm</b>예요.</p>`;
       },
       r:`손 힘에 따라 값이 달라지지 않게, 끝부분의 딸깍거리는 래칫 손잡이를 돌려 일정한 힘으로 물려요.`,
       scene:S=>{
         const lv=S.mic/100, mcM=part("maker4Machine","mc",-105,0,{kind:"micro",w:155,d:92,h:118,lv,m:"acc"});
         const bar=part("bar","mb",185,0,{w:64,d:58,h:24+S.mic*1.1,m:"sun",grow:1});
         return {
           B:[mcM,bar],
           L:[under(mcM,"마이크로미터 (0.01 mm)"),above(bar,`${(10+S.mic*0.01).toFixed(2)} mm`,{tone:"sun",dy:-36})],
           V:[[-190,-60,155],[235,65,0]]
         };
       }},
      {n:"높이 게이지",k:"직접 해보기",h:"평평한 판 위에서 높이를 재요",legend:EX,
       b:`<p>울퉁불퉁한 책상 위에서는 높이를 정확히 잴 수 없어요. 아주 평평한 돌판인 <b>정반</b> 위에 부품과 <b>높이 게이지</b>를 나란히 올려요.</p>`,
       c:S=>ctl(picks("바늘을 댈 위치","hp",["정반 0점 맞춤","1단 턱 (25.00 mm)","2단 윗면 (48.20 mm)"],S.hp))+
         `<p>${["먼저 바늘을 정반에 대고 0.00 mm를 맞춰요. 기준이 흔들리면 뒤의 값이 다 틀려요.","1단 턱에 살짝 닿는 순간 눈금을 읽어요. 바닥 기준이라 오차가 덜 쌓여요.","가장 높은 윗면도 같은 정반에서 바로 잴 수 있어요."][S.hp]}</p>`,
       r:`정반은 온도 변화가 적고 녹슬지 않는 화강암으로 많이 만들어요. 쓰기 전에는 먼지를 깨끗이 닦아요.`,
       scene:S=>{
         const lvs=[0.04,0.46,0.88], hg=part("maker4Machine","hg",-100,0,{kind:"height",w:136,d:106,h:136,lv:lvs[S.hp],m:"acc"});
         const stp=part("maker4Part","sp",105,0,{kind:"step",z:16,w:94,d:74,h:84,m:"steel"});
         const tbl=part("pad","gt",105,0,{w:145,d:106,h:16});
         return {
           B:[tbl,hg,stp],
           L:[under(hg,"높이 게이지"),above(stp,["0점 확인 중","1단: 25.00 mm","2단: 48.20 mm"][S.hp],{tone:"sun",dy:-28})],
           W:[{p:[[-36,0,34+lvs[S.hp]*78],[58,0,34+lvs[S.hp]*78]],tone:"sun",arrow:1,over:1}]
         };
       }},
      {n:"3차원 측정기",k:"개념",h:"복잡한 입체는 프로브가 콕콕 짚어요",legend:EX,
       b:`<p>구멍 중심 사이의 거리나 둥근 정도는 자로 재기 어려워요. <b>3차원 측정기(CMM)</b>는 끝에 루비 구슬이 달린 프로브로 여러 점을 살짝 짚어 좌표를 계산해요.</p><p>로봇 팔처럼 좌표를 읽지만, 부품을 밀지 않고 닿는 순간만 0.002 mm 안팎까지 기록해요.</p>`,
       r:`자동차 엔진 블록이나 금형처럼 복잡한 정밀 부품은 온도·습도를 일정하게 맞춘 측정실에서 CMM으로 검사해요.`,
       scene:()=>{
         const cmm=part("maker4Machine","cm",-105,0,{kind:"cmm",w:152,d:120,h:136,m:"acc"});
         const mon=part("monitor","mn",165,0,{w:136,d:64,h:116,text:"X Y Z",fs:18,st:"ok"});
         return {
           B:[cmm,mon],
           L:[under(cmm,"3차원 측정기 (CMM)"),above(mon,"점 6개로 원 중심 계산",{tone:"ok"})],
           W:[{...link(cmm,mon),flow:go2(1.4,"sun",2)}]
         };
       }},
      {n:"온도와 길이",k:"직접 해보기",h:"금속은 따뜻해지면 늘어나요",legend:"100 mm 부품이 20 °C일 때를 기준으로 열팽창을 계산했어요.",
       b:`<p>온도가 오르면 부품이 길어져요. 전 세계 측정 표준 온도는 <b>20 °C</b>예요.</p>`,
       c:S=>{
         const mt=MATS[S.mat], dT=S.temp-20, dL=100*mt.a*1e-6*dT, bad=Math.abs(dL)>.02;
         return ctl(picks("재료","mat",MATS.map(x=>x.name),S.mat)+range("작업장 온도","temp",S.temp,10,40,1,S.temp+" °C","10 °C","40 °C"))+
           `<p>100 mm가 <b>${dL>=0?"+":""}${dL.toFixed(3)} mm</b> 변했어요. ${bad?"온도만으로 ±0.02 mm를 넘었어요!":"±0.02 mm 공차 안이에요."}</p>`;
       },
       r:`가공 직후 뜨거운 부품은 20 °C 방에서 식힌 뒤 재야 줄어든 불량을 막아요.`,
       scene:S=>{
         const mt=MATS[S.mat], dT=S.temp-20, dL=100*mt.a*1e-6*dT, bad=Math.abs(dL)>.02;
         const grow=Math.max(-36,Math.min(55,dL*360));
         const ref=part("bar","tref",-20,-85,{w:220,d:44,h:28,m:"navy"});
         const pt=part("maker4Part","tpt",-20+grow/2,35,{w:220+grow,d:58,h:46,m:bad?"bad":mt.m});
         return {
           B:[ref,pt],
           L:[above(ref,"20 °C 기준 (100.000 mm)",{tone:"mute"}),under(pt,`${mt.name} ${S.temp} °C (${(100+dL).toFixed(3)} mm)`,{tone:bad?"bad":dT===0?"ok":"sun"})],
           V:[[-170,-110,80],[185,110,0]]
         };
       }},
      {n:"재는 오차",k:"직접 해보기",h:"정확도와 정밀도는 달라요",legend:SIM,
       b:`<p>평균이 진짜(10.000 mm)에 가까운 게 <b>정확도</b>, 값들이 옹기종기 모인 게 <b>정밀도</b>예요.</p>`,
       c:S=>{
         const e=sampleErr(S.bias,S.spread);
         return ctl(picks("영점 상태 (정확도)","bias",["맞음 (0)","틀어짐 (+0.05)"],S.bias)+picks("눈금 흔들림 (정밀도)","spread",["고름 (작음)","들쭉날쭉 (큼)"],S.spread))+
           `<p>평균 <b>${e.avg.toFixed(3)} mm</b>. ${!S.bias&&!S.spread?"정확하고 정밀해요!":S.bias&&!S.spread?"모였지만 치우쳤어요. 영점을 교정해요.":!S.bias&&S.spread?"평균은 맞지만 흔들려요. 도구를 바꿔요.":"치우치고 흔들려요. 점검이 필요해요."}</p>`;
       },
       r:`표준 블록으로 영점을 맞추는 작업을 교정(캘리브레이션)이라고 해요.`,
       scene:S=>{
         const e=sampleErr(S.bias,S.spread);
         const pad=part("pad","tg",0,0,{w:410,d:120,h:10});
         const ctr=part("bar","tc",0,-40,{z:10,w:6,d:34,h:76,m:"green"});
         const pins=e.xs.map((v,i)=>{
           const x=Math.max(-185,Math.min(185,(v-10)*2200));
           return part("maker4Part","sp"+i,x,-24+(i%3)*28,{kind:"shaft",z:10,w:26,d:26,h:44,m:Math.abs(v-10)>.025?"bad":"sun"});
         });
         return {
           B:[pad,ctr,...pins],
           L:[above(ctr,"진짜 10.000 mm",{tone:"ok",dy:-22}),{id:"avg",x:Math.max(-150,Math.min(150,(e.avg-10)*2200)),y:72,z:0,dy:26,text:`평균 ${e.avg.toFixed(3)} mm (폭 ${e.span.toFixed(3)})`,tone:S.bias||S.spread?"bad":"ok"}],
           V:[[-210,-60,110],[210,80,0]]
         };
       }},
      {n:"반복 측정",k:"직접 해보기",h:"같은 부품을 여러 번 재 봐요",legend:SIM,
       b:`<p>누르는 힘과 각도에 따라 값이 달라져요. 재는 사람을 바꾸며 여러 번 눌러 봐요.</p>`,
       c:S=>{
         const n=S.ms.length, avg=n?mean(S.ms):0;
         return ctl(picks("재는 사람","who",WHO.map(w=>w.name),S.who)+GAP+act("meas","한 번 더 재기")+act("clrM","비우기",1))+
           `<p>${!n?"눌러서 측정을 시작해 보세요.":`${n}회 평균 <b>${avg.toFixed(3)} mm</b>. ${S.who?"세게 누르면 값이 조금 작게 나와요.":"살짝 일정하게 누르면 진짜 값에 가까워요."}`}</p>`;
       },
       r:`같은 사람의 차이는 반복성, 사람끼리 차이는 재현성이라 하며 둘 다 점검해요.`,
       scene:S=>{
         const cal=part("maker4Caliper","rc",-160,15,{w:220,d:68,h:38,mm:S.who?9.9:10.0,showObj:1,objM:S.who?"sun":"acc"});
         const bars=S.ms.map((v,i)=>part("bar","rm"+i,10+i*28,0,{w:22,d:44,h:Math.max(12,60+(v-9.98)*2400),m:Math.abs(v-10)>.01?"bad":"acc",grow:1}));
         const avg=S.ms.length?mean(S.ms):0;
         return {
           B:[cal,...bars],
           L:[under(cal,WHO[S.who].name),{id:"ml",x:120,y:-20,z:120,dy:-18,text:S.ms.length?`평균 ${avg.toFixed(3)} mm (${S.ms.length}회)`:"기록 없음",tone:S.who?"sun":"ok"}],
           V:[[-270,-50,140],[290,70,0]]
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 4: PICKWAY (어떤 방법으로 만들까) ═════════ */
const PICKWAY=(()=>{
  const QS=[1,5,20,100,500,2000,10000];
  const unitCost=q=>[Math.round(20000/q+12000),Math.round(300000/q+6000),Math.round(6000000/q+800)];
  const MNAMES=["쌓기 (3D 프린터)","깎기 (CNC)","찍기 (사출 금형)"];
  const SHP=[
    {name:"단순한 축·판",best:1,kind:"shaft",why:"둥근 축이나 평평한 판은 선반·밀링으로 깎는 게 빠르고 가장 정확해요."},
    {name:"속 빈 격자·곡관",best:0,kind:"complex",why:"안쪽 곡선 통로는 날이 못 닿고 금형도 못 빼요. 층층이 쌓아야 만들 수 있어요."},
    {name:"얇은 껍질 케이스",best:2,kind:"housing",why:"벽 두께가 고르고 빼기 구배가 있는 껍질은 사출 금형으로 빠르게 찍어 내요."}
  ];
  const WASTE=[
    {name:"쌓기 (3D 프린터)",used:36,part:30,note:"필요한 곳만 쌓고 받침(6 cm³)만 떼어 내 재료 낭비가 적어요."},
    {name:"깎기 (CNC)",used:120,part:30,note:"네모 덩어리(120 cm³)에서 75%를 칩으로 깎아 내요. 금속 칩은 녹여 재활용해요."},
    {name:"찍기 (사출)",used:35,part:30,note:"부품과 입구 통로(5 cm³)만큼만 써요. 통로 자투리는 갈아 다시 쓰기도 해요."}
  ];
  const LQS=[1,10,100,1000,5000];
  const leadDays=q=>[+(0.1+q*0.08).toFixed(1),+(1+q*0.015).toFixed(1),+(25+q*0.0005).toFixed(1)];
  const ORDERS=[
    {title:"내일 회의용 시제품 3개",desc:"플라스틱 외형 확인용 3개를 내일 오후까지 받아야 해요.",ok:0,why:"금형이나 세팅 없이 바로 출력할 수 있는 쌓기(3D 프린터)가 가장 빠르고 싸요."},
    {title:"알루미늄 브래킷 40개",desc:"공차 ±0.02 mm로 튼튼한 알루미늄 부품을 40개 만들어요.",ok:1,why:"40개는 금형을 파기엔 적고, 정밀한 금속 가공은 깎기(CNC)가 가장 알맞아요."},
    {title:"스마트폰 케이스 2만 개",desc:"같은 모양 플라스틱 케이스를 개당 1,500원 아래로 2만 개 찍어요.",ok:2,why:"수량이 아주 많아 금형 값을 나누면 찍기(사출 금형)가 압도적으로 싸고 빨라요."},
    {title:"속 빈 냉각 부품 5개",desc:"안쪽에 구불구불한 물길이 들어간 금속 부품을 5개 만들어요.",ok:0,why:"깎는 날이 들어갈 수 없는 내부 통로는 금속 쌓기(3D 프린터)로만 만들 수 있어요."}
  ];

  return {
    id:"pickway",title:"어떤 방법으로 만들까",sub:"수량, 모양, 재료 낭비, 날짜를 따져 가장 알맞은 제조법을 골라요.",legend:EX,
    key:"3D 프린터 CNC 사출 금형 비교 비용 선 리드타임 하이브리드 방식 고르기",
    init:()=>({step:0,qi:2,shp:0,mw:1,lq:1,ord:0,pickM:-1}),
    enter:S=>{ S.pickM=-1; },
    changed:(S,k)=>{ if(k==="ord") S.pickM=-1; },
    goals:[["세 가지 방식 비교",0],["수량별 비용 선 읽기",1],["모양과 재료 낭비",2],["날짜와 섞어 쓰기",4],["상황에 맞는 방식 고르기",6]],
    hud:S=>{
      switch(S.step){
        case 0:return [["쌓기","시제품·복잡"],["깎기","정밀·금속"],["찍기","대량 생산",1]];
        case 1:{ const c=unitCost(QS[S.qi]), bi=c.indexOf(Math.min(...c)); return [["쌓기",num(c[0])+"원",bi===0?1:0],["깎기",num(c[1])+"원",bi===1?1:0],["찍기",num(c[2])+"원",bi===2?1:0]]; }
        case 2:return [["부품 모양",SHP[S.shp].name],["추천 방식",MNAMES[SHP[S.shp].best],1]];
        case 3:{ const w=WASTE[S.mw], wp=Math.round((w.used-w.part)/w.used*100); return [["원재료",w.used+" cm³"],["완성 부품","30 cm³"],["버려지는 비율",wp+"%",1]]; }
        case 4:{ const d=leadDays(LQS[S.lq]), bi=d.indexOf(Math.min(...d)); return [["쌓기",d[0]+"일",bi===0?1:0],["깎기",d[1]+"일",bi===1?1:0],["찍기",d[2]+"일",bi===2?1:0]]; }
        case 5:return [["1단계","모양 빠르게"],["2단계","중요 면만 깎기"],["3단계","정밀 검사",1]];
        default:{
          const o=ORDERS[S.ord], done=S.pickM>=0, ok=S.pickM===o.ok;
          return [["주문",o.title],["내 선택",done?MNAMES[S.pickM].split(" ")[0]:"고르는 중"],["판정",!done?"–":ok?"딱 맞아요!":"다시 생각해 봐요",1]];
        }
      }
    },
    steps:[
      {n:"세 가지 길",k:"개념",h:"쌓기, 깎기, 찍기는 성격이 달라요",
       b:`${table(["방식","장점","아쉬운 점"],[
         ["쌓기 (3D)","틀 없이 바로, 복잡한 속 모양","느리고 층 결이 남음"],
         ["깎기 (CNC)","높은 정밀도, 튼튼한 금속","재료가 깎여 나감"],
         ["찍기 (사출)","대량 생산 시 초저가·초고속","비싼 금형, 긴 준비"]
       ])}<p>무조건 최고인 방법은 없어요. <b>몇 개를, 어떤 모양으로, 언제까지</b> 만들지에 따라 답이 바뀌어요.</p>`,
       scene:()=>{
         const ms=["print","cut","mold"].map((k,i)=>part("maker4Machine","m"+i,-200+i*200,0,{kind:k,m:["sun","acc","green"][i]}));
         return {
           B:ms,
           L:[under(ms[0],"쌓기 (3D 프린터)"),above(ms[1],"깎기 (CNC)"),under(ms[2],"찍기 (사출 금형)")]
         };
       }},
      {n:"비용 선",k:"직접 해보기",h:"몇 개 만드느냐가 방법을 갈라요",legend:"초기비와 개당 비용을 단순화해 계산한 비용 선이에요.",
       b:`<p>초기비는 쌓기 2만 원, 깎기 30만 원, 찍기 600만 원이에요. 만들 개수를 늘려 <b>가장 싼 방법</b>이 바뀌는 지점을 찾아봐요.</p>`,
       c:S=>{
         const q=QS[S.qi], c=unitCost(q), bi=c.indexOf(Math.min(...c));
         return ctl(range("만들 개수","qi",S.qi,0,6,1,num(q)+"개","1개","1만 개"))+
           `<p>${num(q)}개일 때는 <b>${MNAMES[bi]}</b>이 개당 <b>${num(c[bi])}원</b>으로 가장 싸요. ${q<50?"초기비가 거의 없는 쌓기가 유리해요.":q<1100?"약 47개부터 깎기가 쌓기를 앞질러요.":"약 1,100개부터 금형 값이 흩어져 찍기가 가장 싸요."}</p>`;
       },
       r:`실제 공장에서도 시제품(소량)→소규모 양산(CNC)→대량 양산(금형) 순으로 수량에 맞춰 방식을 갈아타요.`,
       scene:S=>{
         const q=QS[S.qi], c=unitCost(q), bi=c.indexOf(Math.min(...c));
         const zOf=v=>Math.max(6,Math.min(180,(Math.log10(v)-2.6)*54));
         const xOf=i=>-210+i*70;
         const curves=[0,1,2].map(m=>({p:QS.map((qv,i)=>[xOf(i),-80,zOf(unitCost(qv)[m])]),tone:["sun","acc","solid"][m],over:1}));
         const marker={p:[[xOf(S.qi),-80,0],[xOf(S.qi),-80,185]],tone:"bad",over:1};
         const bars=[0,1,2].map(i=>part("bar","cb"+i,-165+i*165,65,{w:64,d:54,h:zOf(c[i])*.82,m:i===bi?"green":i===0?"sun":i===1?"acc":"steel",grow:1}));
         return {
           B:bars,
           W:[...curves,marker],
           L:[
             above(bars[0],`쌓기 ${num(c[0])}원`,{tone:bi===0?"ok":"mute",dy:-30}),
             under(bars[1],`깎기 ${num(c[1])}원`,{tone:bi===1?"ok":"mute",dy:76}),
             above(bars[2],`찍기 ${num(c[2])}원`,{tone:bi===2?"ok":"mute",dy:-48}),
             {id:"ql",x:xOf(S.qi),y:-80,z:192,dy:-12,text:`${num(q)}개 지점`,tone:"sun"}
           ],
           V:[[-230,-90,205],[235,105,0]]
         };
       }},
      {n:"모양 복잡함",k:"직접 해보기",h:"속이 빈 복잡한 모양은 누가 잘할까요?",
       b:`<p>수량만큼 중요한 게 <b>모양</b>이에요. 깎는 날이 못 들어가는 구석이나, 금형이 열리지 않는 모양이 있거든요.</p>`,
       c:S=>{
         const sh=SHP[S.shp];
         return ctl(picks("부품 모양","shp",SHP.map(x=>x.name),S.shp))+
           `<p><b>${MNAMES[sh.best]}</b>이 잘 맞아요. ${sh.why}</p>`;
       },
       r:`금형이나 절삭으로 만들려면 일부러 부품을 2~3개로 쪼개서 따로 만든 뒤 나사로 조립하기도 해요.`,
       scene:S=>{
         const sh=SHP[S.shp], pt=part("maker4Part","sp",-210,0,{kind:sh.kind,w:96,d:74,h:64,m:"sun"});
         const ms=["print","cut","mold"].map((k,i)=>part("maker4Machine","sm"+i,130,(i-1)*150,{kind:k,w:94,d:80,h:96,m:i===sh.best?"green":"acc",st:i===sh.best?"ok":"off"}));
         return {
           B:[pt,...ms],
           L:[under(pt,sh.name,{tone:"sun"}),...ms.map((b,i)=>above(b,MNAMES[i].split(" ")[0]+(i===sh.best?" ✓":""),{tone:i===sh.best?"ok":"mute"}))],
           W:ms.map((b,i)=>i===sh.best?{...link(pt,b,{at:-30}),flow:go2(1.2,"green",2)}:{...link(pt,b,{at:-30}),tone:"cut"})
         };
       }},
      {n:"재료 낭비",k:"직접 해보기",h:"깎아 버리는 양이 생각보다 커요",
       b:`<p>30 cm³ 브래킷을 만들 때 방식별 <b>원재료와 자투리 비율</b>을 비교해 봐요.</p>`,
       c:S=>{
         const w=WASTE[S.mw], scrap=w.used-w.part, wp=Math.round(scrap/w.used*100);
         return ctl(picks("만드는 법","mw",WASTE.map(x=>x.name),S.mw))+
           `<p>${w.used} cm³ 중 <b>${scrap} cm³(${wp}%)</b>가 남아요. ${w.note}</p>`;
       },
       r:`티타늄 같은 비싼 금속은 가까운 모양으로 먼저 만든 뒤 살짝만 깎아요.`,
       scene:S=>{
         const w=WASTE[S.mw], scrap=w.used-w.part;
         const raw=part("bar","rw",-215,0,{w:74,d:68,h:w.used*1.3,m:"steel",grow:1});
         const mc=part("maker4Machine","wm",0,0,{kind:["print","cut","mold"][S.mw],m:"acc"});
         const good=part("bar","gd",175,-60,{w:58,d:54,h:w.part*1.3,m:"green",grow:1});
         const bad=part("bar","bd",175,70,{w:58,d:54,h:Math.max(8,scrap*1.3),m:"bad",grow:1});
         return {
           B:[raw,mc,good,bad],
           L:[above(raw,`원재료 ${w.used} cm³`),under(mc,w.name.split(" ")[0]),above(good,"부품 30 cm³",{tone:"ok"}),under(bad,`자투리 ${scrap} cm³`,{tone:"bad"})],
           W:[{...link(raw,mc),flow:go2(1.4,"sun",1)},link(mc,good,{at:85}),link(mc,bad,{at:85})],
           V:[[-230,-80,175],[230,110,0]]
         };
       }},
      {n:"걸리는 날짜",k:"직접 해보기",h:"첫 번째 부품이 손에 들어오기까지",legend:"프린터·공작기계 1대, 금형 제작 25일 기준 예시예요.",
       b:`<p>주문부터 완성까지 걸리는 시간을 <b>리드 타임</b>이라고 해요. 준비 시간과 개당 만드는 시간을 합쳐 수량별로 비교해 봐요.</p>`,
       c:S=>{
         const q=LQS[S.lq], d=leadDays(q), bi=d.indexOf(Math.min(...d));
         return ctl(range("주문 수량","lq",S.lq,0,4,1,num(q)+"개","1개","5,000개"))+
           `<p>${num(q)}개는 <b>${MNAMES[bi]}</b>이 <b>${d[bi]}일</b>로 가장 빨라요. ${q<100?"찍기는 금형 파는 25일 때문에 소량에선 너무 느려요.":q<1000?"깎기는 준비가 짧아 수백 개까지 빠르게 뽑아요.":"수천 개가 넘으면 금형 25일을 기다려도 찍기가 가장 빨라요."}</p>`;
       },
       r:`프린터를 여러 대 동시에 돌리면 쌓기 시간도 줄지만, 대량 수량에서는 여전히 사출 속도를 따라가기 어려워요.`,
       scene:S=>{
         const q=LQS[S.lq], d=leadDays(q), bi=d.indexOf(Math.min(...d));
         const hOf=v=>Math.max(12,Math.min(180,Math.log10(v+1)*68));
         const prep=[0.1,1,25], bs=[];
         const L=[];
         [0,1,2].forEach(i=>{
           const x=-170+i*170, totH=hOf(d[i]), pH=Math.max(4,totH*(prep[i]/d[i]));
           const b1=part("bar","lp"+i,x,0,{w:74,d:62,h:pH,m:"sun"});
           const b2=part("bar","lr"+i,x,0,{z:pH,w:74,d:62,h:Math.max(4,totH-pH),m:i===bi?"green":"acc"});
           bs.push(b1,b2);
           L.push(above(b2,`${MNAMES[i].split(" ")[0]} ${d[i]}일`,{tone:i===bi?"ok":"mute"}));
         });
         return {B:bs,L:[...L,{id:"lg",x:0,y:75,z:0,dy:26,text:"노랑: 준비 · 색: 생산",tone:"mute"}],V:[[-210,-40,195],[210,90,0]]};
       }},
      {n:"섞어 쓰기",k:"개념",h:"한 가지만 고집하지 않고 섞어 써요",
       b:`<p>실제 현장에서는 여러 방식을 이어 써요. 복잡한 겉모양은 <b>쌓기나 주조</b>로 빠르게 만들고, 축이 끼워질 정밀한 구멍과 면만 <b>깎기</b>로 다듬어요.</p><p>제품 개발 단계에서도 처음 5개는 쌓기로 시험하고, 설계가 확정되면 금형을 파서 찍어 내요.</p>`,
       r:`이렇게 두 가지 이상을 조합하는 방법을 하이브리드 제조라고 해요. 속도, 모양 자유도, 정밀도를 함께 챙길 수 있어요.`,
       scene:()=>{
         const p1=part("maker4Machine","h1",-230,0,{kind:"print",w:98,d:86,h:104,m:"sun"});
         const p2=part("maker4Machine","h2",0,0,{kind:"cut",w:98,d:86,h:104,m:"acc"});
         const p3=part("maker4Machine","h3",230,0,{kind:"cmm",w:98,d:86,h:104,m:"green"});
         return {
           B:[p1,p2,p3],
           L:[under(p1,"1. 빠르게 모양 만들기"),above(p2,"2. 중요 면만 정밀 절삭"),under(p3,"3. 최종 치수 검사")],
           W:[{...link(p1,p2),flow:go2(1.4,"sun",2)},{...link(p2,p3),flow:go2(1.4,"green",2)}]
         };
       }},
      {n:"상황별 고르기",k:"직접 해보기",h:"이 주문에는 어떤 방법이 좋을까요?",
       b:`<p>수량·재료·모양·날짜를 보고 각 주문에 <b>알맞은 제조법</b>을 골라 봐요.</p>`,
       c:S=>{
         const o=ORDERS[S.ord], done=S.pickM>=0, ok=S.pickM===o.ok;
         return ctl(picks("주문서","ord",["1번","2번","3번","4번"],S.ord)+picks("고를 방법","pickM",["쌓기(3D)","깎기(CNC)","찍기(사출)"],S.pickM))+
           `<p><b>${o.title}</b>: ${!done?o.desc:ok?`<b>정답!</b> ${o.why}`:`아쉬워요. ${o.why}`}</p>`;
       },
       r:`①수량 ②재료·공차 ③모양 ④납기 네 가지를 적으면 방식이 금방 좁혀져요.`,
       scene:S=>{
         const o=ORDERS[S.ord], done=S.pickM>=0, ok=S.pickM===o.ok;
         const doc=part("doc","od",-220,0,{w:68,d:24,h:84,m:done?(ok?"green":"bad"):"sun"});
         const ms=["print","cut","mold"].map((k,i)=>part("maker4Machine","om"+i,130,(i-1)*145,{kind:k,w:92,d:78,h:92,m:done&&i===S.pickM?(ok?"green":"bad"):"acc",st:done&&i!==S.pickM?"off":"ok"}));
         return {
           B:[doc,...ms],
           L:[above(doc,`${S.ord+1}번 주문서`,{tone:"sun"}),...ms.map((b,i)=>above(b,MNAMES[i].split(" ")[0],{tone:done&&i===S.pickM?(ok?"ok":"bad"):"mute"}))],
           W:ms.map((b,i)=>done&&i===S.pickM?{...link(doc,b,{at:-35}),flow:go2(1.1,ok?"green":"bad",2)}:link(doc,b,{at:-35}))
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 5: COSTCOMP (비용과 품질 따져 보기) ═════════ */
const COSTCOMP=(()=>{
  const TOLS=[
    {name:"±0.20 mm",proc:"일반 밀링",mult:1,price:4000,kind:"cut"},
    {name:"±0.05 mm",proc:"정밀 CNC",mult:2.2,price:8800,kind:"cut"},
    {name:"±0.01 mm",proc:"고정밀+검사",mult:5.5,price:22000,kind:"cmm"},
    {name:"±0.003 mm",proc:"연삭+항온실",mult:12,price:48000,kind:"cmm"}
  ];
  const MOLD_F=[3000000,6000000,9000000];
  // 설계 챌린지 (300개, 예산 <=15,000원, 납기 <=15일, 공차 <=±0.05)
  const designEval=S=>{
    const base=[11000,7000,21000][S.dWay], tAdd=[0,3500,14000][S.dTol], iAdd=[300,1800][S.dIns];
    const cost=base+tAdd+iAdd, days=[24,6,26][S.dWay];
    const fitOk=S.dTol>=1&&S.dWay!==0; // 3D 프린터는 후가공 없이 ±0.05 유지 어려움
    const costOk=cost<=15000, dayOk=days<=15;
    return {cost,days,costOk,dayOk,fitOk,allOk:costOk&&dayOk&&fitOk};
  };

  return {
    id:"costcomp",title:"비용과 품질 따져 보기",sub:"원가, 불량률, 공차, 검사 비용을 계산해 균형 잡힌 설계를 찾아요.",legend:SIM,
    key:"제조 원가 불량률 유효 원가 공차 비용 손익 분기 전수 검사 샘플링 설계 균형",
    init:()=>({step:0,mt:15,lot:10,def:15,tol:1,mCost:1,bq:800,crit:0,insp:1,dWay:0,dTol:0,dIns:0}),
    goals:[["원가 구성과 불량률",0],["공차와 비용의 관계",2],["손익 분기와 검사 전략",3],["조건에 맞게 직접 설계",5]],
    hud:S=>{
      switch(S.step){
        case 0:{ const m=S.mt*500, p=Math.round(40000/S.lot); return [["재료비","3,000원"],["기계+준비",num(m+p)+"원"],["개당 합계",num(3000+m+p)+"원",1]]; }
        case 1:{ const need=Math.ceil(100/(1-S.def/100)), eff=Math.round(10000/(1-S.def/100)); return [["양품 100개용 생산",need+"개"],["버리는 수",(need-100)+"개"],["양품 1개 실제값",num(eff)+"원",1]]; }
        case 2:{ const t=TOLS[S.tol]; return [["필요 공정",t.proc],["상대 비용",t.mult+"배"],["개당 예상가",num(t.price)+"원",1]]; }
        case 3:{ const F=MOLD_F[S.mCost], qs=Math.ceil((F-200000)/5000), a=200000+6000*S.bq, b=F+1000*S.bq; return [["손익 분기",num(qs)+"개",1],["CNC 총액",big(a)+"원"],["사출 총액",big(b)+"원"]]; }
        case 4:{
          const ic=[0,30000,300000][S.insp], out=[10,9,0][S.insp], unit=S.crit?150000:15000, ec=out*unit;
          return [["검사비",num(ic)+"원"],["유출 손실",num(ec)+"원"],["총 품질 비용",num(ic+ec)+"원",1]];
        }
        case 5:{ const e=designEval(S); return [["개당 비용",num(e.cost)+"원",e.costOk?0:1],["예상 납기",e.days+"일",e.dayOk?0:1],["판정",e.allOk?"통과!":"조정 필요",1]]; }
        default:return [["핵심 1","공차는 필요한 곳만"],["핵심 2","수량·납기·불량까지",1]];
      }
    },
    steps:[
      {n:"원가 쪼개기",k:"직접 해보기",h:"부품 하나 값에는 세 가지가 들어요",legend:EX,
       b:`<p><b>재료비</b>(3,000원), <b>기계비</b>(분당 500원), <b>준비비</b>(40,000원÷수량)를 합해 봐요.</p>`,
       c:S=>{
         const m=S.mt*500, p=Math.round(40000/S.lot), tot=3000+m+p;
         return ctl(range("기계 가공 시간","mt",S.mt,5,40,5,S.mt+"분","5분","40분")+range("한 번에 만들 수량","lot",S.lot,1,50,1,S.lot+"개","1개","50개"))+
           `<p>개당 합계 <b>${num(tot)}원</b>. ${S.lot<=3?"수량이 적어 준비비 비중이 아주 커요.":"수량이 늘자 가공 시간이 원가를 좌우해요."}</p>`;
       },
       r:`1개만 깎을 때는 기계 세팅 시간이 더 길어 단가가 크게 올라가요.`,
       scene:S=>{
         const m=S.mt*500, p=Math.round(40000/S.lot), tot=3000+m+p;
         const mc=part("maker4Machine","cm",-185,0,{kind:"cut",m:"acc"});
         const h1=3000/260, h2=m/260, h3=Math.min(120,p/260);
         const b1=part("bar","c1",55,0,{w:74,d:64,h:h1,m:"steel"});
         const b2=part("bar","c2",55,0,{z:h1,w:74,d:64,h:h2,m:"acc"});
         const b3=part("bar","c3",55,0,{z:h1+h2,w:74,d:64,h:Math.max(4,h3),m:"sun"});
         return {
           B:[mc,b1,b2,b3],
           L:[under(mc,"CNC 가공"),above(b3,`개당 ${num(tot)}원`,{tone:"sun"}),{id:"br",x:205,y:0,z:40,dy:0,text:`준비 ${num(p)} + 기계 ${num(m)}`,tone:"mute"}],
           W:[link(mc,b1)],
           V:[[-220,-50,200],[285,60,0]]
         };
       }},
      {n:"불량의 대가",k:"직접 해보기",h:"불량이 늘면 멀쩡한 부품 값이 뛰어요",legend:SIM,
       b:`<p>부품 하나 만드는 데 10,000원이에요. 불량은 버려야 하니, <b>양품 1개당 실제 비용</b>은 불량률이 오를수록 가파르게 뛰어요.</p>`,
       c:S=>{
         const d=S.def/100, need=Math.ceil(100/(1-d)), eff=Math.round(10000/(1-d));
         return ctl(range("불량률","def",S.def,0,40,5,S.def+"%","0%","40%"))+
           `<p>양품 100개를 얻으려면 <b>${need}개</b>를 만들어야 해요. 양품 1개 값은 <b>${num(eff)}원</b>(+${Math.round((eff/10000-1)*100)}%)이 돼요.</p>`;
       },
       r:`불량을 조립 뒤에 발견하면 같이 망가진 옆 부품과 수리 시간까지 더해져 손실이 몇 배로 커져요.`,
       scene:S=>{
         const badN=Math.round(20*S.def/100), eff=Math.round(10000/(1-S.def/100));
         const ps=seq(20,i=>part("pack","dp"+i,-210+(i%5)*46,-66+Math.floor(i/5)*44,{w:36,d:32,h:24,m:i<badN?"bad":"green"}));
         const bar=part("bar","db",165,0,{w:78,d:64,h:(eff/10000)*95,m:S.def>=20?"bad":"sun",grow:1});
         return {
           B:[...ps,bar],
           L:[{id:"pl",x:-120,y:105,z:0,dy:26,text:`불량 ${S.def}% (버림 ${badN}/20)`,tone:badN?"bad":"ok"},above(bar,`양품 1개 ${num(eff)}원`,{tone:S.def>=20?"bad":"sun"})],
           V:[[-240,-90,180],[220,120,0]]
         };
       }},
      {n:"공차와 가격",k:"직접 해보기",h:"공차를 반으로 줄이면 값은 훌쩍 올라요",legend:EX,
       b:`<p>공차를 좁히면 천천히 여러 번 깎고, 연삭기나 항온 측정실까지 써야 해요. 요구 공차에 따라 가격이 어떻게 뛰는지 봐요.</p>`,
       c:S=>{
         const t=TOLS[S.tol];
         return ctl(picks("요구 공차","tol",TOLS.map(x=>x.name),S.tol))+
           `<p><b>${t.proc}</b>이 필요해 기본가의 <b>${t.mult}배(${num(t.price)}원)</b>예요. ${S.tol===0?"꼭 맞물리지 않는 면은 이 정도로 넉넉히 둬요.":S.tol<2?"일반 조립 부품에 가장 많이 쓰는 구간이에요.":"베어링 자리처럼 꼭 필요한 면에만 좁혀요."}</p>`;
       },
       r:`초보 설계에서 가장 흔한 실수가 도면 전체에 ±0.01 mm를 거는 거예요. 중요한 면만 좁히고 나머지는 일반 공차를 써요.`,
       scene:S=>{
         const B=TOLS.map((t,i)=>part("bar","tb"+i,-195+i*110,0,{w:72,d:62,h:12+t.mult*13,m:i===S.tol?(i>=2?"bad":"sun"):"acc",grow:1,delay:i*40}));
         const mc=part("maker4Machine","tm",220,0,{kind:TOLS[S.tol].kind,w:96,d:84,h:102,m:S.tol>=2?"bad":"acc"});
         return {
           B:[...B,mc],
           L:[above(B[S.tol],`${TOLS[S.tol].name} · ${TOLS[S.tol].mult}배`,{tone:S.tol>=2?"bad":"sun"}),under(mc,TOLS[S.tol].proc)],
           V:[[-230,-50,185],[270,70,0]]
         };
       }},
      {n:"손익 분기",k:"직접 해보기",h:"두 방식의 비용이 만나는 수량을 찾아요",legend:SIM,
       b:`<p>CNC(20만 + 6,000원)와 사출(금형 + 1,000원)의 총액이 만나는 <b>손익 분기</b>를 봐요.</p>`,
       c:S=>{
         const F=MOLD_F[S.mCost], qs=Math.ceil((F-200000)/5000), a=200000+6000*S.bq, b=F+1000*S.bq;
         return ctl(picks("사출 금형 값","mCost",["300만 원","600만 원","900만 원"],S.mCost)+range("생산 수량","bq",S.bq,100,2000,100,num(S.bq)+"개","100개","2,000개"))+
           `<p>분기는 <b>${num(qs)}개</b>. ${S.bq<qs?`CNC가 <b>${big(b-a)}원</b> 더 싸요.`:S.bq>qs?`사출이 <b>${big(a-b)}원</b> 더 싸요.`:"두 총액이 거의 같아요."}</p>`;
       },
       r:`금형이 비쌀수록 손익 분기 수량은 더 많은 쪽으로 밀려나요.`,
       scene:S=>{
         const F=MOLD_F[S.mCost], qs=Math.ceil((F-200000)/5000), a=200000+6000*S.bq, b=F+1000*S.bq;
         const zOf=v=>Math.min(180,v/75000), xOf=q=>-210+(q/2000)*280;
         const lineA={p:[[xOf(0),-85,zOf(200000)],[xOf(2000),-85,zOf(200000+6000*2000)]],tone:"acc",over:1};
         const lineB={p:[[xOf(0),-85,zOf(F)],[xOf(2000),-85,zOf(F+1000*2000)]],tone:"sun",over:1};
         const curW={p:[[xOf(S.bq),-85,0],[xOf(S.bq),-85,180]],tone:"bad",over:1};
         const bA=part("bar","ba",145,45,{w:64,d:54,h:Math.max(10,zOf(a)*.85),m:a<=b?"green":"acc",grow:1});
         const bB=part("bar","bb",235,45,{w:64,d:54,h:Math.max(10,zOf(b)*.85),m:b<a?"green":"sun",grow:1});
         return {
           B:[bA,bB],W:[lineA,lineB,curW],
           L:[
             {id:"qx",x:xOf(Math.min(2000,qs)),y:-85,z:188,dy:-14,text:`분기 ${num(qs)}개`,tone:"sun"},
             above(bA,`CNC ${big(a)}원`,{tone:a<=b?"ok":"mute"}),
             under(bB,`사출 ${big(b)}원`,{tone:b<a?"ok":"mute"})
           ],
           V:[[-220,-95,205],[280,85,0]]
         };
       }},
      {n:"검사 전략",k:"직접 해보기",h:"다 잴까요, 뽑아서 잴까요?",legend:"1,000개 묶음(불량 10개), 검사비 개당 300원 예시예요.",
       b:`<p><b>전수 검사</b>는 안전하지만 비싸요. 불량 유출 피해 크기에 맞춰 검사법을 골라 봐요.</p>`,
       c:S=>{
         const ic=[0,30000,300000][S.insp], out=[10,9,0][S.insp], unit=S.crit?150000:15000, ec=out*unit;
         return ctl(picks("부품 중요도","crit",["일반 (사고 1.5만)","안전 (사고 15만)"],S.crit)+picks("검사 방식","insp",["안 함","뽑기 (10%)","전수 (100%)"],S.insp))+
           `<p>합계 <b>${num(ic+ec)}원</b>. ${S.crit?(S.insp===2?"전수 검사가 가장 싸고 안전해요!":"사고 피해가 커서 전수 검사가 이득이에요."):(S.insp===2?"검사비가 사고비보다 커졌어요.":"일반 부품은 뽑기 검사로 이상만 감시해요.")}</p>`;
       },
       r:`뽑기 검사는 기계 날이 닳아 불량이 갑자기 늘었을 때 빨리 멈추는 데 힘이 돼요.`,
       scene:S=>{
         const ic=[0,30000,300000][S.insp], out=[10,9,0][S.insp], unit=S.crit?150000:15000, ec=out*unit;
         const belt=part("belt","bl",-150,20,{w:220,d:58,h:34});
         const cmm=part("maker4Machine","ic",-150,-85,{kind:"cmm",w:96,d:82,h:96,st:S.insp?"ok":"off"});
         const b1=part("bar","ib1",95,0,{w:66,d:56,h:Math.max(8,ic/2200),m:"acc",grow:1});
         const b2=part("bar","ib2",205,0,{w:66,d:56,h:Math.max(8,Math.min(180,ec/9000)),m:ec?"bad":"green",grow:1});
         return {
           B:[belt,cmm,b1,b2],
           L:[under(belt,["검사 안 함","100개 뽑아 검사","1,000개 전수 검사"][S.insp]),above(b1,`검사비 ${big(ic)}원`),above(b2,`유출 손실 ${big(ec)}원`,{tone:ec?"bad":"ok"})],
           V:[[-260,-110,190],[245,80,0]]
         };
       }},
      {n:"직접 설계",k:"직접 해보기",h:"조건에 맞게 부품 생산을 설계해요",legend:EX,
       b:`<p><b>고정판 300개</b> 조건: 개당 <b>15,000원 이하</b>, 납기 <b>15일 이내</b>, 공차 <b>±0.05 mm 이내</b>.</p>`,
       c:S=>{
         const e=designEval(S), ck=v=>v?"✓":"✗";
         return ctl(
           picks("가공 방법","dWay",["3D 프린터","CNC 절삭","사출 금형"],S.dWay)+
           picks("목표 공차","dTol",["±0.20 mm","±0.05 mm","±0.01 mm"],S.dTol)+
           picks("검사 방식","dIns",["뽑기 검사","전수 검사"],S.dIns)
         )+`<p>비용 ${num(e.cost)}원(${ck(e.costOk)}) · 납기 ${e.days}일(${ck(e.dayOk)}) · 공차(${ck(e.fitOk)}). ${e.allOk?"<b>통과!</b> 방법·공차·검사를 예산 안에 맞췄어요.":"✗ 조건이 맞도록 조합을 바꿔 보세요."}</p>`;
       },
       scene:S=>{
         const e=designEval(S);
         const mc=part("maker4Machine","dm",-210,0,{kind:["print","cut","mold"][S.dWay],m:e.allOk?"green":"acc"});
         const pt=part("maker4Part","dp",-30,0,{kind:"block",m:e.fitOk?"green":"bad",tag:["±0.2","±0.05","±0.01"][S.dTol],fs:14});
         const bs=[
           ["예산",e.costOk,Math.min(140,e.cost/180)],
           ["납기",e.dayOk,e.days*4.5],
           ["조립",e.fitOk,e.fitOk?85:32]
         ].map(([t,ok,h],i)=>({...part("bar","db"+i,115+i*76,0,{w:54,d:50,h:Math.max(12,h),m:ok?"green":"bad",grow:1}),t,ok}));
         return {
           B:[mc,pt,...bs],
           L:[under(mc,["3D 프린터","CNC 절삭","사출 금형"][S.dWay]),above(pt,e.allOk?"설계 통과!":"조정 필요",{tone:e.allOk?"ok":"bad"}),...bs.map((b,i)=>(i%2?above:under)(b,`${b.t} ${b.ok?"✓":"✗"}`,{tone:b.ok?"ok":"bad"}))],
           W:[{...link(mc,pt),flow:go2(1.4,e.allOk?"green":"sun",2)}]
         };
       }},
      {n:"정리",k:"개념",h:"정확함과 비용 사이의 균형을 잡아요",
       b:`${table(["따져 볼 것","기억할 원칙"],[
         ["공차","꼭 맞물리는 면만 좁히고 나머지는 넉넉하게"],
         ["누적","기준 면을 하나로 모아 오차가 덜 쌓이게"],
         ["측정","공차의 1/10 눈금 도구로, 20 °C 온도 살피기"],
         ["방식·비용","수량, 납기, 불량률까지 합쳐 알맞게 고르기"]
       ])}<p>쌓고, 깎고, 찍고, 맞추는 네 과정을 함께 볼 줄 알면 튼튼하고 합리적인 부품을 설계할 수 있어요.</p>`,
       scene:()=>{
         const m1=part("maker4Machine","f1",-240,-45,{kind:"print",w:88,d:76,h:92,m:"sun"});
         const m2=part("maker4Machine","f2",-90,55,{kind:"cut",w:88,d:76,h:92,m:"acc"});
         const m3=part("maker4Machine","f3",65,-45,{kind:"mold",w:88,d:76,h:92,m:"green"});
         const cal=part("maker4Caliper","f4",215,50,{w:175,d:58,h:34,mm:16,showObj:1,objM:"green"});
         return {
           B:[m1,m2,m3,cal],
           L:[above(m1,"쌓기"),under(m2,"깎기"),above(m3,"찍기"),under(cal,"맞추고 재기",{tone:"ok"})],
           W:[{...link(m1,m2),flow:go2(1.6,"sun",1)},{...link(m2,m3),flow:go2(1.6,"acc",1)},{...link(m3,cal),flow:go2(1.6,"green",1)}]
         };
       }}
    ]
  };
})();
