"use strict";
/* ═════════ 1장 잎과 햇빛: 전용 부품 3종 + KEEP["photo"] 확장 + 새 레슨 4개 ═════════ */
{
  const LC={
    green:["#69be78","#4c9f5e","#357a45","#275d34"],
    dark:["#418a54","#2f6f41","#215430","#173c22"],
    pale:["#a8d47f","#84b65c","#639040","#486c2e"],
    yellow:["#f3d260","#dcb133","#b48b1e","#876612"],
    red:["#e76d55","#c84733","#9c3021","#732016"],
    brown:["#c79966","#9f7245","#7b532d","#5a3b1e"],
    dry:["#d8bc7a","#b49654","#8c723a","#6a5427"]
  };
  const col=o=>LC[o.col]||LC.green;

  // 1) 잎 부품: kind = broad(넓은 잎) | corn(긴 잎) | needle(바늘잎) | spine(선인장) | float(수련)
  ART.plant1Leaf=(w,d,h,o)=>{
    const k=o.kind||"broad", c=col(o), s=[];
    if(k==="spine"){
      const cx=w/2, cy=d/2, r=Math.min(w,d)*.28;
      s.push(disc(cx,cy,0,r*1.3,"#d7c59c",NOL));
      s.push(cyl(cx,cy,2,r,h*.82,[c[0],c[1],c[2]]));
      s.push(cyl(cx-r*.95,cy+r*.2,h*.28,r*.55,h*.42,[c[0],c[1],c[2]]));
      s.push(cyl(cx+r*.9,cy-r*.15,h*.38,r*.5,h*.36,[c[0],c[1],c[2]]));
      for(let i=0;i<5;i++){
        const z=h*(.18+i*.15);
        s.push(line([[cx-r*.95,cy+r*.3,z],[cx-r*1.45,cy+r*.55,z+4]],"#f7e6a8",1.7));
        s.push(line([[cx+r*.95,cy-r*.2,z],[cx+r*1.45,cy-.45,z+4]],"#f7e6a8",1.7));
        s.push(line([[cx,cy+r*.95,z],[cx,cy+r*1.42,z+4]],"#f7e6a8",1.7));
      }
      return s.join("");
    }
    if(k==="needle"){
      const cx=w*.34, cy=d*.62;
      s.push(line([[w*.06,d*.78,h*.22],[w*.72,d*.46,h*.55]],"#6e4c2e",7));
      s.push(line([[w*.06,d*.78,h*.22],[w*.72,d*.46,h*.55]],"#996d44",3.5));
      for(let i=0;i<9;i++){
        const u=i/8, bx=w*(.16+u*.52), by=d*(.72-u*.24), bz=h*(.28+u*.26);
        const dx=(i%2?1:-1)*w*.14+(u-.3)*w*.18, dy=(i%2?-1:1)*d*.26;
        s.push(line([[bx,by,bz],[bx+dx,by+dy,bz+h*.34]],c[2],4.2));
        s.push(line([[bx,by,bz],[bx+dx,by+dy,bz+h*.34]],c[0],2));
      }
      return s.join("");
    }
    if(k==="float"){
      const cx=w/2, cy=d/2, r=Math.min(w,d)*.44;
      s.push(disc(cx,cy,1,r*1.12,"rgba(90,165,215,.32)",NOL));
      const ptsTop=[], ptsBot=[];
      for(let i=0;i<=24;i++){
        const a=.28+i/24*(Math.PI*2-.56), x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r;
        ptsTop.push([x,y,h*.42]); ptsBot.push([x,y,h*.2]);
      }
      ptsTop.push([cx,cy,h*.42]); ptsBot.push([cx,cy,h*.2]);
      s.push(pg(ptsBot,c[2])+pg(ptsTop,c[0]));
      for(let i=0;i<6;i++){
        const a=.75+i*.88;
        s.push(line([[cx,cy,h*.43],[cx+Math.cos(a)*r*.78,cy+Math.sin(a)*r*.78,h*.43]],c[3],1.3));
      }
      s.push(disc(cx-r*.25,cy-r*.12,h*.46,r*.14,"#f5b5c4"));
      return s.join("");
    }
    // broad 또는 corn
    const tilt=(o.rot2||0)*h*.42, zAt=x=>h*.28+(x/w-.5)*tilt;
    const shape=k==="corn"
      ?[[.08,.5],[.24,.3],[.5,.24],[.78,.32],[.96,.48],[.78,.68],[.5,.74],[.24,.68]]
      :[[.14,.5],[.26,.22],[.48,.12],[.72,.18],[.95,.5],[.72,.82],[.48,.88],[.26,.78]];
    const top=shape.map(([u,v])=>[w*u,d*v,zAt(w*u)+5]);
    const bot=shape.map(([u,v])=>[w*u,d*v,zAt(w*u)]);
    // 잎자루
    s.push(line([[w*.02,d*.5,zAt(0)+2],[w*.17,d*.5,zAt(w*.17)+3]],c[3],4.5));
    s.push(line([[w*.02,d*.5,zAt(0)+2],[w*.17,d*.5,zAt(w*.17)+3]],c[1],2.2));
    // 두께와 윗면
    s.push(pg(bot,c[2])+pg(top,c[0]));
    // 윗면 반쪽 음영으로 입체감
    const half=[top[0],top[1],top[2],top[3],top[4]];
    s.push(pg(half,c[1],NOL));
    // 잎맥
    s.push(line([[w*.15,d*.5,zAt(w*.15)+5.5],[w*.91,d*.5,zAt(w*.91)+5.5]],c[3],1.9));
    if(k==="corn"){
      for(const dy of [-.14,.14])
        s.push(line([[w*.2,d*(.5+dy*.5),zAt(w*.2)+5.5],[w*.52,d*(.5+dy),zAt(w*.52)+5.5],[w*.86,d*(.5+dy*.4),zAt(w*.86)+5.5]],c[3],1.1));
    }else{
      for(const u of [.32,.52,.7]){
        s.push(line([[w*u,d*.5,zAt(w*u)+5.5],[w*(u+.14),d*.24,zAt(w*(u+.14))+5.5]],c[3],1.2));
        s.push(line([[w*u,d*.5,zAt(w*u)+5.5],[w*(u+.14),d*.76,zAt(w*(u+.14))+5.5]],c[3],1.2));
      }
    }
    if(o.dim) s.push(pg(top,"rgba(24,30,44,.42)",NOL));
    if(o.drop){
      for(const [u,v] of [[.4,.35],[.62,.62],[.54,.44]]) s.push(disc(w*u,d*v,zAt(w*u)+6.5,4.2,"#78c2f2"));
    }
    return s.join("");
  };
  SIZE.plant1Leaf=[140,100,26];

  // 2) 기공과 공변세포 부품: gap(0~1), dry(0|1), dark(0|1)
  ART.plant1Stoma=(w,d,h,o)=>{
    const g=Math.max(0,Math.min(1,o.gap??.6)), z0=h*.45;
    const ep=o.dark?["#7b9d8e","#5c7d70","#445f55"]:o.dry?["#d8cb9a","#b8a875","#948557"]:["#cbe3b9","#a8c796","#87a876"];
    const gc=o.dry?["#bfa860","#9e8944","#7c6a30"]:["#6cc478","#4da35c","#357c43"];
    let s=cube(0,0,0,w,d,z0,ep);
    // 주변 표피 세포 무늬
    for(let i=1;i<4;i++) s+=line([[w*i/4,0,z0],[w*i/4,d,z0]],"rgba(35,55,40,.2)",1.1);
    for(let j=1;j<3;j++) s+=line([[0,d*j/3,z0],[w,d*j/3,z0]],"rgba(35,55,40,.2)",1.1);
    const cx=w/2, cy=d/2, rx=w*.29, poreR=d*(.025+g*.17), lipT=d*(.12+g*.04), gh=h*(.26+g*.24);
    // 열린 기공 속 어두운 틈
    const pore=[];
    for(let i=0;i<16;i++){ const a=i/16*Math.PI*2; pore.push([cx+Math.cos(a)*rx*.78,cy+Math.sin(a)*poreR,z0+.5]); }
    s+=pg(pore,"#1a2d24");
    // 두 공변세포(위/아래 입술 모양)
    for(const dir of [-1,1]){
      const ptsB=[], ptsT=[];
      for(let i=0;i<=10;i++){
        const a=Math.PI*(i/10), u=Math.cos(a), sn=Math.sin(a);
        const yIn=cy+dir*(poreR*sn+(1-sn)*2);
        ptsT.push([cx+u*rx,yIn,z0+gh]); ptsB.push([cx+u*rx,yIn,z0]);
      }
      for(let i=10;i>=0;i--){
        const a=Math.PI*(i/10), u=Math.cos(a), sn=Math.sin(a);
        const yOut=cy+dir*(poreR*sn+lipT*(.35+.65*sn));
        ptsT.push([cx+u*rx*1.06,yOut,z0+gh]); ptsB.push([cx+u*rx*1.06,yOut,z0]);
      }
      s+=pg(ptsB,gc[2])+pg(ptsT,gc[0]);
      // 공변세포 속 엽록체 알갱이
      for(const t of [-.45,0,.45]){
        const sn=Math.sqrt(1-t*t);
        s+=disc(cx+t*rx*.85,cy+dir*(poreR*sn+lipT*.48*sn+2),z0+gh+.5,3.2,"#225732",NOL);
      }
    }
    return s;
  };
  SIZE.plant1Stoma=[134,112,36];

  // 3) 잎 단면 부품: kranz(0|1 C4 유관속초), gap(0~1), col, thin(0|1|2), beam(red|blue|green|all)
  ART.plant1Slice=(w,d,h,o)=>{
    const c=col(o), gap=Math.max(0,Math.min(1,o.gap??.55));
    const eh=h*.12, sh=h*.38, ph=h*.36, uh=h*.14;
    let s="";
    // 아래 표피 (가운데 기공 틈)
    const gw=w*(.05+gap*.16), lw=(w-gw)/2;
    s+=cube(0,0,0,lw,d,eh,["#c8e0b5","#a3c291","#81a371"]);
    s+=cube(lw+gw,0,0,lw,d,eh,["#c8e0b5","#a3c291","#81a371"]);
    // 공변세포 표시
    s+=cube(lw-8,d*.18,0,10,d*.64,eh+3,MAT.sun)+cube(lw+gw-2,d*.18,0,10,d*.64,eh+3,MAT.sun);
    // 해면 조직(공기 공간)
    s+=cube(0,0,eh,w,d,sh,["#dcebd2","#bfd8b1","#9cbe8c"]);
    for(let i=0;i<5;i++){
      const cx=w*(.12+i*.19);
      if(o.kranz&&i===2) continue;
      s+=onF(cx-10,eh+6+(i%2)*8,20,16,d,c[1]);
    }
    // 잎맥(관다발) + C4 유관속초 고리
    if(o.kranz){
      s+=onF(w*.34,eh+2,w*.32,sh+ph*.35,d,"#3e8e52",'class="k"');
      s+=onF(w*.4,eh+8,w*.2,sh+ph*.2,d,"#f5d98a");
      s+=onF(w*.44,eh+12,w*.12,sh*.45,d,"#b96548");
    }else{
      s+=onF(w*.44,eh+10,w*.12,sh*.5,d,"#c98a5b",'class="k"');
    }
    // 울타리 조직(책상 조직)
    s+=cube(0,0,eh+sh,w,d,ph,[c[0],c[1],c[2]]);
    const nc=6;
    for(let i=0;i<nc;i++){
      const x=w*(.05+i*.152), cw=w*.12;
      s+=onF(x,eh+sh+3,cw,ph-6,d,c[0],'class="k"');
      s+=onF(x+cw*.28,eh+sh+ph*.25,cw*.44,ph*.18,d,c[3])+onF(x+cw*.28,eh+sh+ph*.56,cw*.44,ph*.18,d,c[3]);
    }
    // 윗 표피와 큐티클
    s+=cube(0,0,eh+sh+ph,w,d,uh,["#d8ebc8","#b5d2a2","#92b480"]);
    s+=onT(4,4,w-8,d-8,h,"rgba(255,255,255,.22)");
    // 빛줄기 표시
    if(o.beam){
      const bm={red:"#e55342",blue:"#3b82d6",green:"#47b563",all:"#f2b938"}[o.beam]||"#f2b938";
      for(let i=0;i<3;i++){
        const x=w*(.24+i*.26);
        s+=line([[x,d*.5,h+34],[x,d*.5,h+2]],bm,3.2);
        if(o.beam==="green") s+=line([[x,d*.5,h+2],[x+18,d*.2,h+28]],bm,2.6);
      }
    }
    return s;
  };
  SIZE.plant1Slice=[180,96,120];
}

/* ═════════ 기존 레슨 KEEP["photo"] 확장 (5 → 8단계) ═════════ */
{
  const satCap=(co2,temp)=>{
    const cFac=co2/(co2+180)/(800/980), tFac=Math.max(.12,1-((temp-25)/22)**2);
    return Math.round(100*cFac*tFac);
  };
  const satRate=(L,co2,temp)=>Math.round(satCap(co2,temp)*(L/(L+20))*(120/100));
  const dayPhoto=(hr,sky)=>{
    const sun=hr>=6&&hr<=18?Math.sin((hr-6)/12*Math.PI)*(sky?42:100):0;
    return Math.round(92*sun/(sun+22));
  };
  const RESP=18;
  const dailyGain=S=>S.leafA*S.sunH*.05;
  const dailyLoss=S=>S.leafA*(24-S.sunH)*.008;
  const dailyNet=S=>dailyGain(S)-dailyLoss(S);

  more(KEEP["photo"],{
    init:{pLight:50,pCo2:400,pTemp:25,hr:12,sky:0,leafA:50,sunH:8},
    goals:[["빛과 CO₂ 포화 곡선",0],["낮과 밤의 숨쉬기 비교",1],["잎 한 장의 하루 수확량",2]],
    steps:[
      {n:"포화 곡선",k:"직접 해보기",h:"빛을 계속 올려도 천장이 있어요",
       legend:"설명용 모형으로 그린 광합성 속도 곡선이에요.",
       b:`<p>빛이 어느 세기를 넘으면 속도가 평평해져요. 이 한계가 <b>광포화점</b>이에요.</p>`,
       c:S=>{
         const cap=satCap(S.pCo2,S.pTemp), curR=Math.min(cap,satRate(S.pLight,S.pCo2,S.pTemp));
         return ctl(
           range("빛의 세기","pLight",S.pLight,0,100,10,S.pLight+"%","어둠","강한 빛")+
           range("이산화탄소","pCo2",S.pCo2,200,800,100,S.pCo2+" ppm","200","800")+
           range("온도","pTemp",S.pTemp,10,40,5,S.pTemp+"℃","10℃","40℃")
         )+`<p>속도 <b>${curR}%</b>. ${S.pLight>=70?"빛은 넉넉해요. CO₂나 온도를 바꿔 천장을 움직여 보세요.":S.pLight===0?"빛이 없어 멈췄어요.":"빛을 올릴수록 빠르게 올라가요."}</p>`;
       },
       hud:S=>{ const cap=satCap(S.pCo2,S.pTemp), r=Math.min(cap,satRate(S.pLight,S.pCo2,S.pTemp)); return [["광합성 속도",r+"%",1],["현재 최대치",cap+"%",0]]; },
       scene:S=>{
         const cap=satCap(S.pCo2,S.pTemp);
         const vals=seq(11,i=>Math.min(cap,satRate(i*10,S.pCo2,S.pTemp)));
         const idx=Math.round(S.pLight/10);
         const B=chart(vals,{sp:46,w:34,d:58,unit:1.8,id:"sat",min:4,tone:i=>i===idx?"sun":vals[i]>=cap-2?"green":"acc"});
         const zTop=Math.max(8,cap*1.8);
         return {B,W:[{p:[[-250,0,zTop],[255,0,zTop]],tone:"bad",over:1}],
           L:[above(B[idx],`빛 ${S.pLight}% · ${vals[idx]}%`,{tone:"sun"}),{id:"capL",x:265,y:-155,z:zTop,dy:-16,text:`한계 ${cap}%`,tone:"bad"}],
           V:[[-250,0,195],[315,-155,195]]};
       }},
      {n:"낮과 밤",k:"직접 해보기",h:"식물도 밤낮없이 숨 쉬어요",
       legend:"설명용 모형이에요. 호흡은 하루 종일 같다고 봤어요.",
       b:`<p>광합성은 낮에만 하지만, 양분을 쓰는 <b>호흡</b>은 밤낮없이 계속해요.</p>`,
       c:S=>{
         const ph=dayPhoto(S.hr,S.sky), net=ph-RESP;
         return ctl(range("시각","hr",S.hr,0,23,1,S.hr+"시","0시","23시")+picks("날씨","sky",["맑은 날","흐린 날"],S.sky))+
           `<p>${net>4?`순 양분 <b>+${net}</b>이 쌓이고 CO₂를 흡수해요.`:net<-4?`순 양분 <b>${net}</b>이에요. 밤엔 CO₂를 내보내요.`:"광합성과 호흡이 같아지는 <b>광보상점</b>이에요."}</p>`;
       },
       r:`그늘이 짙어 광보상점을 못 넘으면 식물이 자라지 못해요.`,
       hud:S=>{ const ph=dayPhoto(S.hr,S.sky), net=ph-RESP; return [["광합성",ph,0],["호흡",RESP,0],["순 양분",(net>0?"+":"")+net,1]]; },
       scene:S=>{
         const ph=dayPhoto(S.hr,S.sky), net=ph-RESP, night=S.hr<6||S.hr>18;
         const ck=part("clock","ck",-230,-30,{t:S.hr/24,st:night?"bad":"ok"});
         const lf=part("plant1Leaf","lf",-30,10,{col:night?"dark":"green",dim:night?1:0});
         const bP=part("bar","bp",145,-65,{w:64,d:54,h:Math.max(4,ph*2.1),m:"green",grow:1});
         const bR=part("bar","br",245,55,{w:64,d:54,h:RESP*2.1,m:"bad",grow:1});
         return {B:[ck,lf,bP,bR],
           W:[{...link(lf,bP,{at:55}),flow:ph>4?go2(1.4,"green",2):null},{...link(lf,bR,{at:95,back:true}),flow:go2(2,"bad",1)}],
           L:[under(ck,S.hr+"시"+(night?" (밤)":" (낮)")),under(lf,net>=0?"CO₂ 흡수":"CO₂ 방출",{tone:net>=0?"ok":"bad"}),above(bP,"광합성 "+ph,{tone:"ok"}),above(bR,"호흡 "+RESP,{tone:"bad"})],
           V:[[145,-65,190]]};
       }},
      {n:"하루 수확",k:"직접 해보기",h:"잎 한 장이 하루에 만드는 양",
       legend:"넓은 잎 기준 어림값(낮 +0.05, 밤 −0.008 mg/cm²·시간)으로 계산했어요.",
       b:`<p>낮에 만든 양분에서 밤 호흡을 뺀 값이 하루 수확량이에요.</p>`,
       c:S=>{
         const g=dailyGain(S), l=dailyLoss(S), net=dailyNet(S);
         return ctl(
           range("잎 넓이","leafA",S.leafA,10,100,10,S.leafA+" cm²","작은 잎","큰 잎")+
           range("해 비치는 시간","sunH",S.sunH,2,12,1,S.sunH+"시간","2시간","12시간")
         )+`<p>하루 <b>${net>=0?"+":""}${net.toFixed(1)}mg</b>. ${net<=0?"해가 너무 짧아 적자예요.":`1,000장이면 <b>${net.toFixed(1)}g</b>이에요.`}</p>`;
       },
       r:`엽록체 속 반응은 ‘세포와 DNA’ 앱에서 이어서 봐요.`,
       hud:S=>{ const net=dailyNet(S); return [["잎 1장 하루",(net>=0?"+":"")+net.toFixed(1)+" mg",1],["잎 1,000장",net>0?net.toFixed(1)+" g":"적자",0]]; },
       scene:S=>{
         const g=dailyGain(S), l=dailyLoss(S), net=dailyNet(S), k=.7+S.leafA/150;
         const lf=part("plant1Leaf","lf",-200,0,{w:Math.round(110*k),d:Math.round(78*k),col:net>0?"green":"dry"});
         const pd=part("pad","pd",60,0,{w:150,d:120,h:10});
         const nPk=Math.max(0,Math.min(9,Math.round(net/6)));
         const pks=seq(nPk,i=>part("pack","pk"+i,12+(i%3)*46,-36+Math.floor(i/3)*38,{z:10,w:34,d:30,h:22,m:"sun",delay:i*25}));
         const bG=part("bar","bg",250,-60,{w:54,d:48,h:Math.max(4,g*2.5),m:"green",grow:1});
         const bL=part("bar","bl",250,70,{w:54,d:48,h:Math.max(4,l*2.5),m:"bad",grow:1});
         return {B:[lf,pd,...pks,bG,bL],
           W:[{...link(lf,pd),flow:net>0?go2(1.4,"sun",2):null}],
           L:[under(lf,`잎 ${S.leafA} cm²`),above(pd,net>0?`순 포도당 ${net.toFixed(1)} mg`:"남는 양 없음",{tone:net>0?"sun":"bad",dy:-56}),above(bG,`낮 +${g.toFixed(1)}`,{tone:"ok"}),under(bL,`밤 −${l.toFixed(1)}`,{tone:"bad"})],
           V:[[250,-60,165]]};
       }}
    ]
  });
}

/* ═════════ 레슨 2: STOMATA (숨구멍 열고 닫기) ═════════ */
const STOMATA=(()=>{
  const ENVS=[
    {name:"촉촉한 아침",gap:80,ph:82,loss:42,dry:0,drop:0,msg:"흙에 물이 넉넉하고 공기도 서늘해 기공을 활짝 열어요."},
    {name:"맑은 한낮",gap:90,ph:95,loss:85,dry:0,drop:0,msg:"광합성이 가장 빠르지만 수증기도 빠르게 빠져나가요."},
    {name:"마른 가뭄",gap:10,ph:15,loss:14,dry:1,drop:0,msg:"시들지 않으려고 기공을 급히 닫아요. 광합성도 뚝 떨어져요."},
    {name:"비 온 뒤 습함",gap:85,ph:75,loss:20,dry:0,drop:1,msg:"공기가 축축해 기공을 열어도 물 손실이 아주 적어요."}
  ];
  const hrGap=hr=>hr>=6&&hr<=18?Math.round(12+80*Math.sin((hr-6)/12*Math.PI)):8;
  const totalStomata=S=>S.dens*S.area*100;
  const dailyMl=S=>(S.dens/200)*(S.area/50)*(S.op?1:.5)*1.2;

  return {
    id:"stomata",title:"숨구멍 열고 닫기",sub:"잎 뒷면의 작은 문이 공기와 물을 어떻게 조절할까요?",legend:EX,
    key:"기공 공변세포 증산 수증기 이산화탄소 앱시스산",
    init:()=>({step:0,tur:70,gap:60,env:0,hr:12,dens:200,area:50,op:1}),
    enter:S=>{ if(S.step===1) S.tur=70; },
    acts:{toggle:S=>{ S.tur=S.tur>50?0:100; }},
    goals:[["기공이 잎 뒷면에 있는 이유",0],["공변세포가 문을 여는 원리",1],["CO₂ 유입과 물 손실의 맞교환",2],["가뭄과 밤낮의 반응",3],["기공 수와 증발량 계산",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["기공 자리","주로 잎 뒷면",1],["크기","눈에 안 보임",0]];
      if(s===1) return [["공변세포 물",S.tur+"%",0],["기공 상태",S.tur<20?"닫힘":S.tur<65?"반쯤 열림":"활짝 열림",1]];
      if(s===2) return [["CO₂ 들어옴",Math.round(S.gap*.9)+"%",0],["수증기 나감",Math.round(S.gap*1.4)+"%",1]];
      if(s===3){ const e=ENVS[S.env]; return [["기공 열림",e.gap+"%",0],["광합성",e.ph+"%",1],["물 손실",e.loss+"%",0]]; }
      if(s===4){ const g=hrGap(S.hr); return [["시각",S.hr+"시",0],["기공 열림",g+"%",1]]; }
      if(s===5) return [["잎 전체 기공",big(totalStomata(S))+"개",0],["하루 증발량",dailyMl(S).toFixed(1)+" mL",1]];
      return [["기공 열림","약 28℃",0],["기공 닫힘","약 37℃",1]];
    },
    steps:[
      {n:"잎 아래 구멍",k:"개념",h:"잎 뒷면에 숨은 작은 문",
       b:`<p>잎 윗면은 햇볕을 막는 얇은 막으로 덮여 있고, 뒷면에는 작은 숨구멍인 <b>기공</b>이 촘촘히 모여 있어요.</p><p>윗면에 많으면 햇빛을 바로 받아 물이 너무 빨리 말라 버려요.</p>`,
       r:`넓은 잎 뒷면 1mm² 안에는 기공이 수십 개에서 수백 개나 들어 있어요.`,
       scene:()=>{
         const sl=part("plant1Slice","sl",-170,0,{gap:.7});
         const st=part("plant1Stoma","st",175,0,{w:160,d:132,h:42,gap:.75});
         return {B:[sl,st],W:[{...link(sl,st),tone:"mute",arrow:1}],
           L:[above(sl,"잎 단면"),under(sl,"아래쪽 작은 틈"),above(st,"확대한 기공",{tone:"sun"}),under(st,"잎 뒷면 표피")]};
       }},
      {n:"공변세포",k:"직접 해보기",h:"두 입술 세포가 부풀면 열려요",
       b:`<p>기공을 감싼 두 <b>공변세포</b>에 물이 차면 활처럼 휘며 열려요.</p>`,
       c:S=>ctl(act("toggle",S.tur>50?"물 빼서 닫기":"물 채워 열기")+range("공변세포 물기","tur",S.tur,0,100,10,S.tur+"%","쭈글쭈글","빵빵함"))+
         `<p>${S.tur<20?"물이 빠져 기공이 <b>꼭 닫혔어요.</b>":S.tur<65?"물이 절반쯤 차서 작은 틈이 열렸어요.":"물이 가득 차 구멍이 <b>활짝 열렸어요.</b>"}</p>`,
       r:`안쪽 벽이 더 두꺼워서 부풀면 바깥쪽으로 휘어져요.`,
       scene:S=>{
         const bk=part("bucket","wt",-210,0,{n:Math.round(S.tur/10),max:10});
         const st=part("plant1Stoma","st",110,0,{w:180,d:150,h:46,gap:S.tur/100,dry:S.tur<20?1:0,hit:["tur",S.tur>50?0:100]});
         return {B:[bk,st],W:[{...link(bk,st,{back:S.tur<20}),flow:S.tur>10?go2(1.4,"acc",2):null}],
           L:[under(bk,"주변 세포의 물"),above(st,S.tur<20?"기공 닫힘":`기공 ${S.tur}% 열림`,{tone:S.tur<20?"mute":"sun"}),under(st,"눌러서 열고 닫기")]};
       }},
      {n:"들고 나기",k:"직접 해보기",h:"열면 재료가 들어오고 물은 나가요",
       b:`<p>기공을 열면 <b>이산화탄소</b>가 들어오지만, 같은 틈으로 수증기도 빠져나가요.</p>`,
       c:S=>ctl(range("기공 열린 정도","gap",S.gap,0,100,10,S.gap+"%","닫힘","활짝 열림"))+
         `<p>${S.gap===0?"물은 아끼지만 이산화탄소도 못 들어와요.":S.gap<50?"조금 열면 물은 아끼지만 재료도 적게 들어와요.":"활짝 열면 CO₂는 잘 들어오지만 물도 빨리 빠져요."}</p>`,
       r:`잎 속이 훨씬 습해서 CO₂ 하나를 얻을 때 물 수백 분자가 나가요.`,
       scene:S=>{
         const cIn=Math.round(S.gap*.9), wOut=Math.round(S.gap*1.4);
         const bC=part("bar","bc",-230,0,{w:66,d:58,h:Math.max(4,cIn*1.8),m:"green",grow:1});
         const st=part("plant1Stoma","st",0,0,{w:150,d:124,h:40,gap:S.gap/100});
         const bW=part("bar","bw",230,0,{w:66,d:58,h:Math.max(4,wOut*1.3),m:"sun",grow:1});
         return {B:[bC,st,bW],
           W:[{...link(bC,st),flow:S.gap?go2(2.2-S.gap/75,"green",2):null},{...link(st,bW),flow:S.gap?go2(2-S.gap/80,"sun",3):null}],
           L:[above(bC,`CO₂ 유입 ${cIn}%`,{tone:"ok"}),under(st,`열림 ${S.gap}%`),above(bW,`수증기 손실 ${wOut}%`,{tone:"sun"})],
           V:[[230,0,190]]};
       }},
      {n:"물 부족",k:"직접 해보기",h:"가물면 식물은 어떻게 할까요?",
       b:`<p>식물은 굶어 죽는 것과 말라 죽는 것 사이에서 늘 균형을 잡아요. 환경을 바꿔 보며 기공의 선택을 살펴봐요.</p>`,
       c:S=>ctl(picks("지금 환경","env",ENVS.map(e=>e.name),S.env))+`<p>${ENVS[S.env].msg}</p>`,
       r:`뿌리가 가뭄을 느끼면 앱시스산이라는 신호를 잎으로 보내 기공을 빠르게 닫게 해요.`,
       scene:S=>{
         const e=ENVS[S.env];
         const st=part("plant1Stoma","st",-200,0,{gap:e.gap/100,dry:e.dry});
         const lf=part("plant1Leaf","lf",0,10,{col:e.dry?"dry":"green",drop:e.drop});
         const bP=part("bar","bp",175,-65,{w:58,d:52,h:Math.max(4,e.ph*1.7),m:"green",grow:1});
         const bL=part("bar","bl",245,65,{w:58,d:52,h:Math.max(4,e.loss*1.7),m:"bad",grow:1});
         return {B:[st,lf,bP,bL],W:[link(st,lf)],
           L:[above(st,`기공 ${e.gap}%`,{tone:e.dry?"bad":"sun"}),under(lf,e.name),above(bP,`광합성 ${e.ph}`,{tone:"ok"}),under(bL,`물 손실 ${e.loss}`,{tone:e.loss>70?"bad":"mute"})],
           V:[[175,-65,175]]};
       }},
      {n:"낮과 밤",k:"직접 해보기",h:"해가 지면 문을 닫아요",
       b:`<p>보통 식물은 아침 햇빛을 받으면 기공을 열고, 해가 지면 닫아요. 밤엔 광합성을 못 하니 <b>물만 잃지 않으려고</b> 문을 잠가요.</p>`,
       c:S=>{
         const g=hrGap(S.hr), night=S.hr<6||S.hr>18;
         return ctl(range("시각","hr",S.hr,0,23,1,S.hr+"시","0시","23시"))+
           `<p>${night?"해가 없어 기공을 거의 닫았어요. 밤새 물을 아껴요.":S.hr>=10&&S.hr<=14?"한낮 햇빛에 기공을 활짝 열어 CO₂를 듬뿍 받아들여요.":"해가 뜨고 지는 때라 기공이 천천히 열리거나 닫혀요."}</p>`;
       },
       r:`사막의 선인장처럼 낮에 닫고 밤에 여는 예외도 있어요. 이 장의 마지막 레슨에서 살펴봐요.`,
       scene:S=>{
         const g=hrGap(S.hr), night=S.hr<6||S.hr>18;
         const ck=part("clock","ck",-210,0,{t:S.hr/24,st:night?"bad":"ok"});
         const st=part("plant1Stoma","st",10,0,{w:155,d:130,h:40,gap:g/100,dark:night?1:0});
         const br=part("bar","br",225,0,{w:66,d:58,h:Math.max(4,g*1.8),m:night?"steel":"green",grow:1});
         return {B:[ck,st,br],W:[{...link(st,br),flow:night?null:go2(1.4,"green",2)}],
           L:[under(ck,S.hr+"시"+(night?" · 밤":" · 낮")),under(st,night?"물 아끼는 중":"CO₂ 받는 중",{tone:night?"mute":"ok"}),above(br,`열림 ${g}%`,{tone:night?"mute":"sun"})],
           V:[[225,0,180]]};
       }},
      {n:"증발량 계산",k:"직접 해보기",h:"작은 구멍 수만 개가 물을 뿜어요",
       legend:"기공 수와 잎 넓이에 비례하는 단순 모형으로 계산했어요.",
       b:`<p>잎 한 장에 모인 기공 수와 넓이로 하루 증발량을 재 봐요.</p>`,
       c:S=>{
         const tot=totalStomata(S), ml=dailyMl(S);
         return ctl(
           range("1mm²당 기공 수","dens",S.dens,50,400,50,S.dens+"개","50개","400개")+
           range("잎 넓이","area",S.area,10,100,10,S.area+" cm²","10 cm²","100 cm²")+
           picks("열린 정도","op",["반만 열림","활짝 열림"],S.op)
         )+`<p>기공 <b>${big(tot)}개</b>에서 하루 <b>${ml.toFixed(1)}mL</b>(1,000장이면 <b>${ml.toFixed(1)}L</b>)가 빠져요.</p>`;
       },
       scene:S=>{
         const ml=dailyMl(S), k=.75+S.area/160;
         const lf=part("plant1Leaf","lf",-205,0,{w:Math.round(115*k),d:Math.round(82*k)});
         const st=part("plant1Stoma","st",10,0,{gap:S.op?.85:.42});
         const bk=part("bucket","ev",220,0,{n:Math.min(10,Math.max(1,Math.round(ml*2))),max:10});
         return {B:[lf,st,bk],W:[link(lf,st),{...link(st,bk),flow:go2(Math.max(.7,2.4-ml*.35),"sun",S.op?3:1)}],
           L:[under(lf,`기공 ${big(totalStomata(S))}개`),above(st,S.op?"활짝 열림":"반만 열림",{tone:"sun"}),under(bk,`하루 ${ml.toFixed(1)} mL`,{tone:"sun"})]};
       }},
      {n:"더운 날",k:"개념",h:"물을 아끼려 닫으면 잎이 달궈져요",
       b:`<p>기공으로 물이 증발할 때 잎의 열을 함께 가져가 식혀 줘요. 사람이 땀을 흘려 열을 식히는 것과 같아요.</p><p>뜨거운 날 가뭄으로 기공을 닫으면 물은 지키지만, <b>잎 온도</b>가 크게 올라가요.</p>`,
       r:`공기가 습하고 바람이 약한 날씨에는 증발이 느려져 식히는 힘도 줄어요. 날씨와 습도는 ‘지구와 우주’ 앱에서 볼 수 있어요.`,
       scene:()=>{
         const l1=part("plant1Leaf","l1",-185,-50,{col:"green",drop:1});
         const b1=part("bar","b1",-185,95,{w:64,d:54,h:76,m:"teal",grow:1});
         const l2=part("plant1Leaf","l2",175,-50,{col:"dry"});
         const b2=part("bar","b2",175,95,{w:64,d:54,h:148,m:"bad",grow:1});
         return {B:[l1,b1,l2,b2],W:[{...link(l1,b1,{turn:"y"}),flow:go2(1.5,"acc",2)}],
           L:[above(l1,"기공 열림 · 증발 활발",{tone:"ok"}),under(b1,"잎 온도 약 28℃"),above(l2,"기공 닫힘 · 열 쌓임",{tone:"bad"}),under(b2,"잎 온도 약 37℃",{tone:"bad"})],
           V:[[175,95,155]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 3: LEAF (잎 모양은 왜 다를까) ═════════ */
const LEAF=(()=>{
  const ARR=[
    {name:"같은 방향 (0°)",deg:0,lit:32,msg:"위 잎이 아래 잎을 그대로 가려요. 5장이지만 1.6장쯤만 빛을 제대로 받아요."},
    {name:"마주보기 (90°)",deg:90,lit:68,msg:"십자 모양으로 엇갈려 겹침이 크게 줄어요. 3.4장 분량의 빛을 받아요."},
    {name:"돌려나기 (137.5°)",deg:137.5,lit:92,msg:"조금씩 돌아가며 나와 거의 겹치지 않아요. 4.6장 분량의 빛을 받아요."}
  ];
  const DRYP=[
    {name:"활엽수 (넓은 잎)",kind:"broad",col:"green",sun:92,save:35,msg:"넓어서 여름에 빛을 듬뿍 받아요. 겨울에는 잎을 떨궈 물 손실을 막아요."},
    {name:"소나무 (바늘잎)",kind:"needle",col:"dark",sun:62,save:78,msg:"가늘고 겉막이 두꺼워 물이 덜 빠져요. 겨울에도 초록 잎을 유지해요."},
    {name:"선인장 (가시)",kind:"spine",col:"green",sun:38,save:96,msg:"잎이 가시로 바뀌어 물 손실을 막아요. 대신 통통한 줄기가 광합성을 해요."}
  ];
  const cosPct=deg=>Math.round(Math.cos(deg*Math.PI/180)*100);
  const watts=S=>S.la*S.cnt/10000*800;

  return {
    id:"leaf",title:"잎 모양은 왜 다를까",sub:"얇고 넓은 잎부터 바늘잎과 가시까지, 모양마다 살아남는 이유가 있어요.",legend:EX,
    key:"잎맥 그물맥 나란히맥 잎차례 바늘잎 선인장 수련 그늘잎",
    init:()=>({step:0,vein:0,arr:0,ang:0,la:50,cnt:10,dryP:0}),
    goals:[["얇고 넓게 펴진 이유",0],["잎맥의 두 가지 역할",1],["겹치지 않는 잎 배치",2],["빛의 각도와 잎 넓이 계산",3],["환경에 맞춘 잎 모양",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["두께","0.1~0.3 mm",0],["빛 받는 넓이","최대화",1]];
      if(s===1) return [["잎맥 모양",S.vein?"나란히맥":"그물맥",1],["역할","물길 + 뼈대",0]];
      if(s===2) return [["배치 각도",ARR[S.arr].deg+"°",0],["빛 받는 비율",ARR[S.arr].lit+"%",1]];
      if(s===3) return [["기울기",S.ang+"°",0],["받는 빛",cosPct(S.ang)+"%",1]];
      if(s===4){ const w=watts(S); return [["전체 넓이",num(S.la*S.cnt)+" cm²",0],["받는 햇빛",w.toFixed(1)+" W",1]]; }
      if(s===5){ const d=DRYP[S.dryP]; return [["빛 흡수",d.sun,0],["물 지킴",d.save,1]]; }
      return [["수련 잎","윗면에 기공",0],["그늘 잎","크고 얇음",1]];
    },
    steps:[
      {n:"얇고 넓게",k:"개념",h:"태양광 판처럼 얇고 넓어요",
       b:`<p>잎이 공처럼 두꺼우면 겉만 빛을 받고 속은 어두워요. 같은 재료라도 <b>얇고 넓게</b> 펴야 햇빛을 많이 받아요.</p><p>얇아서 이산화탄소도 안쪽 세포까지 금방 스며들어요.</p>`,
       r:`보통 나뭇잎의 두께는 종이 한두 장과 비슷한 0.1~0.3mm 정도예요.`,
       scene:()=>{
         const blk={id:"blk",x:-245,y:25,z:0,w:90,d:90,h:90,tone:"acc"};
         const lf=part("plant1Leaf","lf",85,-55,{w:170,d:120});
         const sl=part("plant1Slice","sl",165,115,{w:140,d:74,h:66,gap:.6});
         return {B:[blk,lf,sl],
           W:[{p:[[-200,70,175],[-200,70,100]],tone:"sun",arrow:1,over:1},
              {p:[[45,-55,135],[45,-55,34]],tone:"sun",arrow:1,over:1},
              {p:[[125,-55,135],[125,-55,34]],tone:"sun",arrow:1,over:1}],
           L:[above(blk,"두꺼운 덩어리"),above(lf,"얇고 넓은 잎",{tone:"sun"}),under(sl,"얇은 단면")]};
       }},
      {n:"잎맥의 길",k:"직접 해보기",h:"물길이자 잎을 받치는 뼈대예요",
       b:`<p>잎의 줄무늬인 <b>잎맥</b>은 물을 나르는 관이자 잎을 받치는 우산살이에요.</p>`,
       c:S=>ctl(picks("잎맥 모양","vein",["그물맥 (단풍·콩)","나란히맥 (벼·옥수수)"],S.vein))+
         `<p>${S.vein?"끝까지 나란히 뻗어 길고 가는 잎을 튼튼히 세워요. 벼·옥수수에 흔해요.":"그물처럼 얽혀 한쪽이 찢어져도 물이 돌아가요. 단풍·콩에 많아요."}</p>`,
       r:`잎맥 속에 물관과 당을 옮기는 체관이 나란히 들어 있어요.`,
       scene:S=>{
         const bk=part("bucket","wt",-220,0,{n:8,max:10});
         const lf=part("plant1Leaf","lf",85,0,{w:195,d:130,kind:S.vein?"corn":"broad",drop:1});
         return {B:[bk,lf],W:[{...link(bk,lf),flow:go2(1.2,"acc",3)}],
           L:[under(bk,"줄기에서 온 물"),above(lf,S.vein?"나란히맥":"그물맥",{tone:"sun"}),under(lf,S.vein?"길고 튼튼한 구조":"한쪽이 막혀도 우회")]};
       }},
      {n:"겹치지 않게",k:"직접 해보기",h:"윗잎이 아랫잎을 가리지 않아요",
       b:`<p>줄기에 잎이 한쪽으로만 겹쳐 나면 아랫잎은 그림자에 갇혀요. 잎을 돌려 배치해 볼까요?</p>`,
       c:S=>ctl(picks("잎 배치 (잎차례)","arr",ARR.map(a=>a.name),S.arr))+`<p>${ARR[S.arr].msg}</p>`,
       r:`약 137.5°씩 돌아가며 나는 배치는 해바라기 씨와 소나무 솔방울에서도 볼 수 있어요.`,
       scene:S=>{
         const deg=ARR[S.arr].deg, B=[{id:"stem",...CYL,x:-14,y:-14,z:0,w:28,d:28,h:175,tone:"dark"}];
         for(let i=0;i<5;i++){
           const rad=i*deg*Math.PI/180, r=95, cx=Math.cos(rad)*r, cy=Math.sin(rad)*r;
           const shaded=(S.arr===0&&i<4)||(S.arr===1&&i<2);
           B.push(part("plant1Leaf","lf"+i,cx,cy,{z:20+i*34,w:105,d:74,col:shaded?"dark":"green",dim:shaded?1:0}));
         }
         const bar=part("bar","lit",245,0,{w:62,d:54,h:Math.max(8,ARR[S.arr].lit*1.8),m:"sun",grow:1});
         B.push(bar);
         return {B,L:[{id:"stL",x:0,y:0,z:175,dy:-28,text:ARR[S.arr].name,tone:"mute"},above(bar,`빛 받기 ${ARR[S.arr].lit}%`,{tone:"sun"})],
           V:[[-160,-150,0],[260,150,195]]};
       }},
      {n:"빛을 향해",k:"직접 해보기",h:"해와 마주 볼수록 빛이 진해요",
       legend:"빛의 양은 cos(각도)로 실제 계산했어요.",
       b:`<p>잎도 햇빛을 <b>직각</b>으로 마주 볼 때 가장 많은 빛을 받아요.</p>`,
       c:S=>{
         const p=cosPct(S.ang);
         return ctl(range("잎이 기울어진 각도","ang",S.ang,0,75,15,S.ang+"°","정면 (0°)","비스듬 (75°)"))+
           `<p>정면의 <b>${p}%</b>만큼 받아요. ${S.ang===0?"정면이라 효율이 최대예요.":S.ang>=60?"빗겨 지나가 절반도 못 받아요.":"기울어질수록 빛이 줄어요."}</p>`;
       },
       r:`한낮 뙤약볕엔 일부러 잎을 세워 열을 피하는 식물도 있어요.`,
       scene:S=>{
         const p=cosPct(S.ang);
         const lf=part("plant1Leaf","lf",-95,0,{w:165,d:112,h:54,rot2:S.ang/45,col:p<55?"pale":"green"});
         const br=part("bar","br",205,0,{w:68,d:58,h:Math.max(6,p*1.85),m:"sun",grow:1});
         return {B:[lf,br],
           W:[-135,-95,-55].map(x=>({p:[[x,0,175],[x,0,66]],tone:"sun",arrow:1,over:1})),
           L:[under(lf,`기울기 ${S.ang}°`),above(br,`받는 빛 ${p}%`,{tone:"sun"})],V:[[205,0,200]]};
       }},
      {n:"받는 빛 계산",k:"직접 해보기",h:"잎 넓이로 모으는 빛을 세어 봐요",
       legend:"맑은 날 직각 햇빛 800W/m², 당 저장 효율 2%로 어림 계산했어요.",
       b:`<p>맑은 날 햇빛은 1m²당 약 <b>800W</b>예요. 잎 넓이와 개수를 바꿔 봐요.</p>`,
       c:S=>{
         const w=watts(S), st=w*.02;
         return ctl(
           range("잎 한 장 넓이","la",S.la,10,120,10,S.la+" cm²","10 cm²","120 cm²")+
           range("잎 개수","cnt",S.cnt,1,20,1,S.cnt+"장","1장","20장")
         )+`<p>받는 빛은 <b>${w.toFixed(1)}W</b>, 실제 양분 저장은 약 <b>${st.toFixed(2)}W</b>(2%)예요. 나머지는 열과 증발에 쓰여요.</p>`;
       },
       scene:S=>{
         const w=watts(S), showN=Math.min(6,S.cnt), k=.65+S.la/200;
         const lfs=seq(showN,i=>part("plant1Leaf","lf"+i,-210+(i%3)*95,-60+Math.floor(i/3)*95,{w:Math.round(86*k),d:Math.round(62*k)}));
         const b1=part("bar","b1",165,-50,{w:62,d:54,h:Math.max(6,Math.min(180,w*.95)),m:"sun",grow:1});
         const b2=part("bar","b2",255,65,{w:62,d:54,h:Math.max(6,w*.18),m:"green",grow:1});
         return {B:[...lfs,b1,b2],
           L:[{id:"cntL",x:-115,y:105,z:0,dy:36,text:`잎 ${S.cnt}장 · ${num(S.la*S.cnt)} cm²`,tone:"mute"},
              above(b1,`받는 빛 ${w.toFixed(1)} W`,{tone:"sun"}),under(b2,`양분 ${(w*.02).toFixed(2)} W`,{tone:"ok"})],
           V:[[165,-50,190]]};
       }},
      {n:"바늘과 가시",k:"직접 해보기",h:"춥고 마른 곳에선 잎을 줄여요",
       b:`<p>춥거나 건조한 땅의 식물은 물을 지키려 잎 모양을 바꿨어요.</p>`,
       c:S=>ctl(picks("식물 고르기","dryP",DRYP.map(d=>d.name),S.dryP))+`<p>${DRYP[S.dryP].msg}</p>`,
       r:`선인장 가시는 잎이 변한 것이라 광합성을 하지 않아요.`,
       scene:S=>{
         const d=DRYP[S.dryP];
         const lf=part("plant1Leaf","lf",-135,0,{w:155,d:115,h:d.kind==="spine"?110:42,kind:d.kind,col:d.col});
         const b1=part("bar","b1",115,-55,{w:60,d:52,h:d.sun*1.75,m:"sun",grow:1});
         const b2=part("bar","b2",215,60,{w:60,d:52,h:d.save*1.75,m:"teal",grow:1});
         return {B:[lf,b1,b2],
           L:[under(lf,d.name),above(b1,`빛 흡수 ${d.sun}`,{tone:"sun"}),under(b2,`물 지킴 ${d.save}`,{tone:"ok"})],
           V:[[215,60,185]]};
       }},
      {n:"물 위와 그늘",k:"개념",h:"사는 자리가 잎 생김새를 정해요",
       b:`<p>연못 위에 뜨는 <b>수련 잎</b>은 물에 잠기지 않게 <b>윗면</b>에 기공이 있어요. 둥글고 넓어 물 위에 잘 떠요.</p><p>숲 바닥 <b>그늘 잎</b>은 약한 빛이라도 놓치지 않으려고 아주 크고 얇게 자라요.</p>`,
       r:`한 그루 나무에서도 햇볕을 쬐는 꼭대기 잎은 작고 두껍고, 아래쪽 그늘 잎은 얇고 넓어요.`,
       scene:()=>{
         const fl=part("plant1Leaf","fl",-165,0,{w:155,d:125,h:34,kind:"float",col:"green"});
         const sh=part("plant1Leaf","sh",165,0,{w:180,d:132,h:24,kind:"broad",col:"dark"});
         return {B:[fl,sh],
           L:[above(fl,"수련 잎 · 윗면에 기공",{tone:"sun"}),under(fl,"물 위에 둥글게 떠요"),
              above(sh,"그늘 잎 · 넓고 얇아요",{tone:"ok"}),under(sh,"약한 빛을 최대한 모아요")]};
       }}
    ]
  };
})();

/* ═════════ 레슨 4: PIGMENT (잎의 색깔) ═════════ */
const PIGMENT=(()=>{
  const LIGHTS=[
    {name:"파랑 (450nm)",abs:88,ref:12,beam:"blue",hex:"#3b82d6",msg:"엽록소가 아주 잘 흡수해요. 광합성이 활발하게 일어나요."},
    {name:"초록 (540nm)",abs:18,ref:82,beam:"green",hex:"#47b563",msg:"대부분 튕겨 내요. 그래서 광합성이 가장 약하고 잎이 초록으로 보여요."},
    {name:"노랑 (580nm)",abs:32,ref:68,beam:"all",hex:"#eab836",msg:"초록보다는 조금 더 먹지만, 파랑·빨강보다는 흡수율이 낮아요."},
    {name:"빨강 (660nm)",abs:85,ref:15,beam:"red",hex:"#e55342",msg:"파랑과 함께 엽록소가 가장 좋아하는 빛이에요. 광합성이 아주 활발해요."}
  ];
  const TREES=[
    {name:"은행나무",col:"yellow",pig:"카로티노이드",msg:"엽록소가 빠지면 원래 숨어 있던 노란 카로티노이드가 드러나요."},
    {name:"단풍나무",col:"red",pig:"안토시아닌",msg:"가을에 잎 속 당으로 붉은 안토시아닌을 새로 만들어 선명해져요."},
    {name:"참나무",col:"brown",pig:"타닌",msg:"엽록소가 사라진 뒤 갈색 타닌 물질이 남아 갈색으로 물들어요."}
  ];
  const BANDS=[
    {name:"카로틴",rf:.92,col:"sun",hex:"#f29b38"},
    {name:"잔토필",rf:.68,col:"sun",hex:"#f2d64b"},
    {name:"엽록소 a",rf:.48,col:"teal",hex:"#2f8a75"},
    {name:"엽록소 b",rf:.32,col:"green",hex:"#7dbb48"}
  ];

  return {
    id:"pigment",title:"잎의 색깔",sub:"초록 잎이 어느 색 빛을 먹고, 가을에 왜 물드는지 알아봐요.",legend:EX,
    key:"엽록소 카로티노이드 안토시아닌 단풍 낙엽 떨켜 크로마토그래피",
    init:()=>({step:0,clr:1,chl:90,tree:0,aut:75,drop:1,chr:70}),
    goals:[["초록이 반사된 빛인 이유",0],["엽록소가 먹는 빛의 색",1],["잎에 숨은 다른 색소와 단풍",2],["낙엽이 지는 까닭",4],["크로마토그래피로 색소 나누기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["먹는 빛","파랑·빨강",0],["튕겨 내는 빛","초록",1]];
      if(s===1){ const l=LIGHTS[S.clr]; return [["빛 흡수율",l.abs+"%",1],["반사율",l.ref+"%",0]]; }
      if(s===2) return [["엽록소",S.chl+"%",1],["카로티노이드","35%",0]];
      if(s===3) return [["나무",TREES[S.tree].name,0],["드러난 색소",S.aut<40?"엽록소":TREES[S.tree].pig,1]];
      if(s===4) return [["잎 상태",S.drop?"떨켜로 떼어 냄":"달고 버팀",1],["겨울 물 손실",S.drop?"최소화":"위험",0]];
      if(s===5) return [["분리 진행",S.chr+"%",0],["가장 빠른 색소","카로틴 (주황)",1]];
      return [["사람 눈 최고","초록·노랑",0],["식물 최고","파랑·빨강",1]];
    },
    steps:[
      {n:"초록의 비밀",k:"개념",h:"초록을 안 먹어서 초록으로 보여요",
       b:`<p>햇빛에는 여러 색 빛이 섞여 있어요. 잎은 그중 파랑과 빨강은 먹고, 덜 쓰는 <b>초록빛을 튕겨 내요.</b></p><p>우리 눈에는 그 튕겨 나온 초록빛이 들어와요.</p>`,
       r:`초록빛을 아예 못 쓰는 건 아니에요. 잎 안쪽 깊이까지 들어가 일부가 광합성에 쓰이기도 해요.`,
       scene:()=>{
         const lf=part("plant1Leaf","lf",0,15,{w:165,d:115});
         const eye=part("monitor","eye",225,-30,{w:92,d:48,h:84,icon:"eye",c:"#5fe08a"});
         return {B:[lf,eye],
           W:[{p:[[-210,-15,175],[-35,15,24]],tone:"bad",arrow:1,over:1},
              {p:[[-165,45,175],[15,40,24]],tone:"acc",arrow:1,over:1},
              {p:[[-120,-65,175],[0,-5,24],[170,-30,72]],tone:"sun",arrow:1,over:1}],
           L:[{id:"inL",x:-175,y:10,z:175,dy:-24,text:"빨강·파랑은 흡수",tone:"mute"},
              under(lf,"초록빛만 반사"),above(eye,"초록으로 보여요",{tone:"ok"})],
           V:[[-210,-65,190]]};
       }},
      {n:"빛 고르기",k:"직접 해보기",h:"엽록소는 어떤 색을 좋아할까요?",
       b:`<p>잎 속 초록 색소인 <b>엽록소</b>에 한 가지 색 빛만 비춰 봐요. 어느 색을 줄 때 가장 많이 흡수할까요?</p>`,
       c:S=>ctl(picks("비출 빛의 색","clr",LIGHTS.map(l=>l.name),S.clr))+`<p>${LIGHTS[S.clr].msg}</p>`,
       r:`실내 식물 재배등이 파란빛과 빨간빛을 섞어 보랏빛으로 보이는 까닭이 바로 이거예요.`,
       scene:S=>{
         const l=LIGHTS[S.clr];
         const sl=part("plant1Slice","sl",-135,0,{beam:l.beam,gap:.65});
         const bA=part("bar","ba",120,-55,{w:64,d:54,h:l.abs*1.8,m:"green",grow:1});
         const bR=part("bar","br",225,60,{w:64,d:54,h:l.ref*1.8,m:"sun",grow:1});
         return {B:[sl,bA,bR],
           L:[under(sl,l.name),above(bA,`흡수 ${l.abs}%`,{tone:"ok"}),under(bR,`반사 ${l.ref}%`,{tone:"sun"})],
           V:[[120,-55,195]]};
       }},
      {n:"숨은 색소",k:"직접 해보기",h:"초록 뒤에 노랑이 숨어 있어요",
       b:`<p>잎에는 초록 엽록소 말고도 노란빛을 띠는 <b>카로티노이드</b>가 함께 있어요. 엽록소가 줄면 숨은 색이 드러나요.</p>`,
       c:S=>ctl(range("엽록소 양","chl",S.chl,0,100,10,S.chl+"%","거의 없음","가득함"))+
         `<p>${S.chl>=50?"초록 엽록소가 많아서 노란 색소가 가려져 있어요.":S.chl>=20?"엽록소가 줄어들며 연두·노란빛이 비치기 시작해요.":"엽록소가 거의 사라져 <b>노란 카로티노이드</b>가 선명하게 보여요."}</p>`,
       r:`카로티노이드는 엽록소가 덜 먹는 빛을 대신 받아 넘기고, 너무 센 빛에서 잎을 보호해요.`,
       scene:S=>{
         const col=S.chl>=50?"green":S.chl>=20?"pale":"yellow";
         const lf=part("plant1Leaf","lf",-135,0,{w:160,d:115,col});
         const bC=part("bar","bc",115,-55,{w:62,d:54,h:Math.max(4,S.chl*1.75),m:"green",grow:1});
         const bK=part("bar","bk",220,60,{w:62,d:54,h:35*1.75,m:"sun",grow:1});
         return {B:[lf,bC,bK],
           L:[under(lf,S.chl>=50?"초록 잎":S.chl>=20?"물드는 중":"노란 잎",{tone:S.chl<20?"sun":"mute"}),
              above(bC,`엽록소 ${S.chl}%`,{tone:"ok"}),under(bK,"카로티노이드 35%",{tone:"sun"})],
           V:[[115,-55,190]]};
       }},
      {n:"가을 단풍",k:"직접 해보기",h:"가을엔 왜 노랗고 빨개질까요?",
       b:`<p>낮이 짧아지고 기온이 내려가면 나무는 잎의 엽록소를 분해해 양분을 거둬들여요. 나무마다 드러나는 색이 달라요.</p>`,
       c:S=>{
         const t=TREES[S.tree];
         return ctl(picks("나무 고르기","tree",TREES.map(x=>x.name),S.tree)+GAP+range("가을 진행","aut",S.aut,0,100,25,S.aut+"%","여름","늦가을"))+
           `<p>${S.aut<25?"아직 여름이라 엽록소가 가득해 초록색이에요.":S.aut<60?"엽록소가 줄어들며 가을 색이 올라오기 시작해요.":t.msg}</p>`;
       },
       scene:S=>{
         const t=TREES[S.tree], col=S.aut<25?"green":S.aut<60?"pale":t.col;
         const lf=part("plant1Leaf","lf",-150,0,{w:160,d:115,col});
         const sl=part("plant1Slice","sl",155,0,{col,gap:Math.max(.1,.7-S.aut/160)});
         return {B:[lf,sl],W:[link(lf,sl)],
           L:[under(lf,t.name),above(sl,S.aut<25?"엽록소 가득":`${t.pig} 드러남`,{tone:S.aut>=60?"sun":"mute"})]};
       }},
      {n:"낙엽의 이유",k:"직접 해보기",h:"겨울을 나려고 잎을 스스로 떼요",
       b:`<p>겨울엔 땅이 얼어 뿌리가 물을 못 올려요. 잎을 달고 있으면 물만 잃고 눈 무게에 가지도 부러질 수 있어요.</p>`,
       c:S=>ctl(picks("겨울을 나는 선택","drop",["잎을 달고 버티기","떨켜 만들어 떼기"],S.drop))+
         `<p>${S.drop?"잎자루 밑에 코르크 같은 막(<b>떨켜</b>)을 만들어 물길을 닫고, 양분을 거둔 뒤 잎을 안전하게 떨궈요.":"얼어붙은 땅에서 물은 못 오는데 잎으로 수증기가 빠져나가 나무가 말라 버릴 수 있어요."}</p>`,
       scene:S=>{
         const br={id:"br",x:-220,y:-30,z:30,w:120,d:50,h:34,tone:S.drop?"acc":"bad"};
         const cork=S.drop?[part("bar","ck",-75,-5,{w:22,d:46,h:48,m:"card"})]:[];
         const lf=part("plant1Leaf","lf",S.drop?165:25,S.drop?65:0,{z:S.drop?0:32,w:145,d:100,col:S.drop?"brown":"dry"});
         return {B:[br,...cork,lf],
           W:S.drop?[]:[{...link(br,lf),flow:go2(1,"bad",3)}],
           L:[above(br,S.drop?"물길 안전하게 닫힘":"수분 손실 위험",{tone:S.drop?"ok":"bad"}),
              ...(S.drop?[under(cork[0],"떨켜 막",{tone:"sun"})]:[]),
              above(lf,S.drop?"낙엽으로 떨어짐":"겨울에도 달린 잎",{tone:"mute"})]};
       }},
      {n:"색소 나누기",k:"직접 해보기",h:"종이 위에서 색소를 갈라 봐요",
       legend:"시금치 잎 색소의 이동 비율(Rf)을 바탕으로 나타냈어요.",
       b:`<p>잎 즙을 종이에 찍어 용매에 담그면 <b>오르는 속도</b>에 따라 색소가 갈라져요.</p>`,
       c:S=>ctl(range("용매가 오른 정도","chr",S.chr,0,100,10,S.chr+"%","시작","분리 완료"))+
         `<p>${S.chr<20?"아직 색소들이 출발선에 모여 있어요.":S.chr<70?"주황·노랑 색소가 먼저 앞서 올라가요.":"카로틴이 맨 위, 엽록소 b가 맨 아래로 네 줄이 나뉘었어요."}</p>`,
       r:`크로마토그래피 원리는 ‘물질을 알아내는 법’ 앱에서 자세히 다뤄요.`,
       scene:S=>{
         const k=S.chr/100;
         const tray=part("pad","tr",0,0,{w:200,d:140,h:12,m:"teal"});
         const paper={id:"pp",x:-55,y:-12,z:12,w:110,d:16,h:195,tone:""};
         const B=[tray,paper], L=[under(tray,"용매")];
         const dys=[-18,-10,10,18];
         BANDS.forEach((b,i)=>{
           const z=18+k*b.rf*162;
           B.push({id:"bd"+i,x:-42,y:-14,z,w:84,d:20,h:10,tone:b.col==="teal"?"acc":b.col==="green"?"acc":"sun"});
           if(S.chr>=50) L.push({id:"bl"+i,x:i%2?-155:155,y:0,z:z+5,dy:dys[i],text:b.name,tone:i<2?"sun":"ok"});
         });
         if(S.chr<50) L.push({id:"bWait",x:150,y:0,z:65,dy:0,text:S.chr<20?"출발선에 모임":"색소 갈라지는 중",tone:"mute"});
         return {B,L,V:[[-195,0,210],[195,0,210]]};
       }},
      {n:"눈과 잎의 차이",k:"개념",h:"사람이 밝게 보는 색과 잎이 쓰는 색",
       b:`<p>사람 눈은 <b>초록·노랑</b> 빛을 가장 밝게 느껴요. 반대로 식물은 그 초록빛을 덜 쓰고 <b>파랑과 빨강</b>을 주로 써요.</p><p>그래서 사람 눈에 환해 보여도 식물에게는 어두운 조명이 있을 수 있어요.</p>`,
       r:`식물 재배등은 사람 눈엔 덜 밝아 보여도 식물이 잘 먹는 파랑·빨강 파장에 힘을 모아요.`,
       scene:()=>{
         const names=["파랑","초록","노랑","빨강"], eye=[22,95,88,28], pl=[88,18,32,85];
         const B=[], L=[];
         for(let i=0;i<4;i++){
           const x=-195+i*130;
           const b1=part("bar","e"+i,x,-70,{w:44,d:42,h:eye[i]*1.5,m:i===1?"sun":"steel",grow:1});
           const b2=part("bar","p"+i,x,55,{w:44,d:42,h:pl[i]*1.5,m:i===0||i===3?"green":"off",grow:1});
           B.push(b1,b2);
           L.push(under(b2,names[i],{tone:i===0||i===3?"ok":"mute"}));
         }
         L.push({id:"r1",x:-290,y:-70,z:70,dy:0,text:"사람 눈",tone:"sun"},{id:"r2",x:-290,y:55,z:70,dy:0,text:"식물 잎",tone:"ok"});
         return {B,L,V:[[-310,-70,155],[240,55,155]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 5: C4_ (더운 곳에서 사는 방법) ═════════ */
const C4_=(()=>{
  const waste=t=>Math.round(Math.max(8,8+(t-15)*1.7));
  const c3Net=t=>Math.max(18,Math.round(88-(t-20)**2*.12-Math.max(0,t-24)*1.6));
  // 설명용 모형: 온도(10~42℃)와 물기(0 넉넉 / 1 매우 건조)별 상대 광합성 효율
  const eff=(t,wet)=>{
    let c3=Math.max(8,Math.round(84-((t-21)/13)**2*46-Math.max(0,t-26)*1.5));
    let c4=Math.max(10,Math.round(96-((t-34)/17)**2*72));
    let cam=Math.max(14,Math.round(36-((t-30)/20)**2*18));
    if(wet){ c3=Math.round(c3*.24); c4=Math.round(c4*.48); cam=Math.round(cam*1.65); }
    return [c3,c4,cam];
  };
  const SP=[
    {name:"C3 (벼·밀·콩)",kind:"broad",kranz:0,thin:0,msg:"지구 식물의 약 85% 이상을 차지해요. 선선하고 물이 넉넉한 곳의 주인공이에요."},
    {name:"C4 (옥수수·사탕수수)",kind:"corn",kranz:1,thin:0,msg:"덥고 햇볕이 강한 곳에서 아주 빠르게 자라요. 잎맥 둘레에 CO₂ 농축 방이 있어요."},
    {name:"CAM (선인장·다육식물)",kind:"spine",kranz:0,thin:2,msg:"두꺼운 줄기와 잎에 물을 저장하고, 밤에 CO₂를 모아 사막에서도 버텨요."}
  ];
  const harvest=w=>[Math.round(w*.55),Math.round(w*.95),Math.round(Math.min(44,w*.85))];

  return {
    id:"c4",title:"더운 곳에서 사는 방법",sub:"너무 덥고 건조한 곳에서 식물이 CO₂를 모으는 세 가지 전략이에요.",legend:EX,
    key:"C3 C4 CAM 루비스코 광호흡 옥수수 사탕수수 선인장 기후",
    init:()=>({step:0,t1:25,tod:0,tmp:32,wet:0,sp:1,wat:60}),
    goals:[["더울 때 C3 방식의 약점",0],["C4의 안쪽 방 농축 전략",1],["CAM의 밤낮 시간 나누기",2],["온도와 물기별 유리한 방식",3],["작물 수확과 기후 변화",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["온도",S.t1+"℃",0],["헛수고 비율",waste(S.t1)+"%",1]];
      if(s===1) return [["C3","한 방에서 처리",0],["C4","안쪽 방에 농축",1]];
      if(s===2) return [["시간",S.tod?"뜨거운 낮":"시원한 밤",0],["기공",S.tod?"닫힘 (물 지킴)":"열림 (CO₂ 저장)",1]];
      if(s===3){ const e=eff(S.tmp,S.wet), w=argmax(e); return [["가장 유리",["C3","C4","CAM"][w],1],["점수",e.join(" · "),0]]; }
      if(s===4) return [["방식",["C3","C4","CAM"][S.sp],1],["대표 식물",["벼·밀","옥수수","선인장"][S.sp],0]];
      if(s===5){ const h=harvest(S.wat); return [["물 공급",S.wat+"%",0],["C3 vs C4",`${h[0]} vs ${h[1]}`,1]]; }
      return [["기온 상승","C4 범위 확대",1],["건조 지역","CAM 유리",0]];
    },
    steps:[
      {n:"C3의 약점",k:"직접 해보기",h:"너무 더우면 효소가 헛수고를 해요",
       legend:"설명용 모형이에요. 온도가 오를수록 광호흡 손실이 커져요.",
       b:`<p>벼·밀 같은 보통 식물(<b>C3</b>)은 기공이 닫히고 더워지면 잎 속에 산소가 쌓여, 효소(루비스코)가 CO₂ 대신 산소를 잘못 붙잡아요.</p>`,
       c:S=>{
         const w=waste(S.t1), g=c3Net(S.t1);
         return ctl(range("온도","t1",S.t1,15,40,5,S.t1+"℃","선선 (15℃)","무더위 (40℃)"))+
           `<p>${S.t1<=20?"선선해서 헛수고가 적고 양분이 잘 쌓여요.":S.t1<=30?"더워지면서 헛수고 비율이 서서히 올라가요.":"아주 더워 헛수고가 <b>"+w+"%</b>까지 커져요. 만든 에너지를 절반 가까이 날려요."}</p>`;
       },
       r:`효소가 산소를 잘못 붙잡아 에너지를 버리는 일을 광호흡이라고 해요.`,
       scene:S=>{
         const w=waste(S.t1), g=c3Net(S.t1);
         const sl=part("plant1Slice","sl",-145,0,{gap:S.t1>30?.15:.75,col:S.t1>35?"dry":"green"});
         const bG=part("bar","bg",110,-55,{w:62,d:54,h:g*1.8,m:"green",grow:1});
         const bW=part("bar","bw",215,60,{w:62,d:54,h:w*2.6,m:"bad",grow:1});
         return {B:[sl,bG,bW],
           L:[under(sl,`C3 잎 · ${S.t1}℃`),above(bG,`순 양분 ${g}`,{tone:"ok"}),under(bW,`헛수고 ${w}%`,{tone:"bad"})],
           V:[[110,-55,190]]};
       }},
      {n:"C4 방식",k:"개념",h:"옥수수는 안쪽 방에 CO₂를 모아요",
       b:`<p>옥수수·사탕수수 같은 <b>C4 식물</b>은 잎맥 둘레에 특별한 안쪽 방(유관속초 세포)이 있어요.</p><p>바깥 세포가 CO₂를 먼저 4탄소 물질로 잡아 안쪽 방에 <b>진하게 농축</b>해 넘겨주니, 더워도 헛수고가 거의 없어요.</p>`,
       r:`CO₂를 옮겨 모으는 데 에너지를 조금 더 쓰지만, 덥고 햇볕이 강한 곳에선 훨씬 이득이에요.`,
       scene:()=>{
         const c3=part("plant1Slice","c3",-165,0,{kranz:0,gap:.3});
         const c4=part("plant1Slice","c4",165,0,{kranz:1,gap:.3});
         return {B:[c3,c4],W:[{...link(c3,c4),tone:"mute"}],
           L:[above(c3,"C3 · 바깥에서 바로 처리",{tone:"mute"}),under(c3,"더우면 산소와 섞여요"),
              above(c4,"C4 · 안쪽 방에 CO₂ 농축",{tone:"ok"}),under(c4,"더워도 헛수고 거의 없음")]};
       }},
      {n:"CAM 방식",k:"직접 해보기",h:"낮엔 닫고 밤에 CO₂를 모아요",
       b:`<p>선인장 같은 <b>CAM 식물</b>은 시원한 <b>밤</b>에 문을 열어 CO₂를 모아 둬요.</p>`,
       c:S=>ctl(picks("시간대","tod",["시원한 밤 (문 열기)","뜨거운 낮 (문 닫기)"],S.tod))+
         `<p>${S.tod?"낮엔 기공을 <b>꽉 닫고</b> 모아 둔 CO₂로 광합성을 해요.":"밤엔 물 손실이 적어 문을 열고 CO₂를 창고에 쌓아요."}</p>`,
       r:`사막에서도 버티지만 저장량 한계로 자라는 속도는 느려요.`,
       scene:S=>{
         const ck=part("clock","ck",-235,-50,{t:S.tod?.5:0,st:S.tod?"ok":"bad"});
         const st=part("plant1Stoma","st",-55,35,{gap:S.tod?.04:.85,dark:S.tod?0:1});
         const bk=part("bucket","st2",120,-50,{n:S.tod?4:9,max:10});
         const lf=part("plant1Leaf","lf",245,45,{kind:"spine",h:96});
         return {B:[ck,st,bk,lf],
           W:[{...link(st,bk,{at:35}),flow:S.tod?null:go2(1.3,"green",2)},
              {...link(bk,lf,{at:185}),flow:S.tod?go2(1.3,"sun",2):null}],
           L:[above(ck,S.tod?"뜨거운 낮":"시원한 밤",{tone:S.tod?"sun":"mute"}),
              under(st,S.tod?"기공 닫힘":"기공 열림",{tone:S.tod?"bad":"ok"}),
              above(bk,"CO₂ 창고",{tone:"sun"}),under(lf,"선인장 (CAM)")]};
       }},
      {n:"누가 유리할까",k:"직접 해보기",h:"온도와 물기에 따라 우승자가 달라요",
       legend:"설명용 모형으로 계산한 상대 광합성 효율이에요.",
       b:`<p>세 방식 모두 장단점이 있어요. 낮 온도와 흙의 물기를 바꿔 보며 어느 쪽이 가장 잘 자라는지 견줘 봐요.</p>`,
       c:S=>{
         const e=eff(S.tmp,S.wet), w=argmax(e), nm=["C3","C4","CAM"][w];
         return ctl(range("낮 온도","tmp",S.tmp,10,42,2,S.tmp+"℃","10℃","42℃")+picks("흙의 물기","wet",["물 넉넉함","매우 건조함"],S.wet))+
           `<p>지금 조건에선 <b>${nm} 방식</b>이 가장 유리해요. ${w===0?"선선하고 물이 넉넉해 추가 에너지 부담이 없는 C3가 앞서요.":w===1?"고온과 강한 빛에서 헛수고를 막는 C4가 크게 앞서요.":"바짝 마른 땅에선 낮에 문을 닫아 물을 지키는 CAM이 버텨 내요."}</p>`;
       },
       scene:S=>{
         const e=eff(S.tmp,S.wet), w=argmax(e), nm=["C3","C4","CAM"];
         const B=chart(e,{sp:155,w:82,d:74,unit:1.9,id:"ef",tone:i=>i===w?"sun":i===1?"green":i===2?"teal":"acc"});
         return {B,L:B.map((b,i)=>above(b,`${nm[i]} ${e[i]}`,{tone:i===w?"sun":"mute"})),V:[[0,0,195]]};
       }},
      {n:"식물의 모습",k:"직접 해보기",h:"주변에서 만나는 C3·C4·CAM",
       b:`<p>세 방식은 잎의 겉모습과 속 구조에서도 차이가 드러나요. 하나씩 골라 겉과 속을 함께 봐요.</p>`,
       c:S=>ctl(picks("방식 고르기","sp",SP.map(x=>x.name),S.sp))+`<p>${SP[S.sp].msg}</p>`,
       scene:S=>{
         const p=SP[S.sp];
         const lf=part("plant1Leaf","lf",-155,0,{w:155,d:112,h:p.kind==="spine"?104:36,kind:p.kind});
         const sl=part("plant1Slice","sl",155,0,{kranz:p.kranz,gap:S.sp===2?.08:.65});
         return {B:[lf,sl],W:[link(lf,sl)],
           L:[under(lf,p.name),above(sl,["보통 단면","안쪽 유관속초 고리","낮에 닫힌 기공"][S.sp],{tone:"sun"})]};
       }},
      {n:"작물의 힘",k:"직접 해보기",h:"물 한 방울로 곡식을 얼마나 얻나",
       legend:"덥고 맑은 농경지 기준 상대 수확량 모형이에요.",
       b:`<p>C4 작물은 <b>같은 물로 더 많은 곡식</b>을 만들어요. 물 양을 바꿔 비교해요.</p>`,
       c:S=>{
         const h=harvest(S.wat);
         return ctl(range("줄 수 있는 물","wat",S.wat,20,100,10,S.wat+"%","적음","충분"))+
           `<p>C3는 <b>${h[0]}</b>, C4는 <b>${h[1]}</b>. ${S.wat<=30?"물이 아주 적으면 CAM도 잘 버텨요.":"C4는 물 효율이 높아 큰 작물이 많아요."}</p>`;
       },
       r:`옥수수·사탕수수·수수는 모두 물 효율이 높은 C4 작물이에요.`,
       scene:S=>{
         const h=harvest(S.wat), nm=["C3 벼·밀","C4 옥수수","CAM 선인장"];
         const bk=part("bucket","wt",-240,0,{n:Math.round(S.wat/10),max:10});
         const bs=h.map((v,i)=>part("bar","h"+i,-40+i*140,0,{w:72,d:62,h:Math.max(8,v*1.85),m:i===1?"sun":i===0?"acc":"teal",grow:1}));
         return {B:[bk,...bs],W:[link(bk,bs[0])],
           L:[above(bk,`물 ${S.wat}%`),under(bs[0],`${nm[0]} ${h[0]}`),above(bs[1],`${nm[1]} ${h[1]}`,{tone:"sun"}),under(bs[2],`${nm[2]} ${h[2]}`)],
           V:[[240,0,195]]};
       }},
      {n:"더워지는 지구",k:"개념",h:"기후가 바뀌면 유리한 식물도 달라져요",
       b:`<p>지구가 더워지고 가뭄이 늘면 고온에 강한 <b>C4 식물</b>이 잘 자라는 지역이 북쪽으로 넓어져요.</p><p>다만 대기 중 CO₂가 많아지면 C3의 헛수고도 일부 줄어들어, 실제 변화는 온도·비·CO₂가 함께 정해요.</p>`,
       r:`기온과 강수량이 달라지는 지구 기후의 큰 흐름은 ‘지구와 우주’ 앱에서 이어서 볼 수 있어요.`,
       scene:()=>{
         const gl=part("globe","gl",0,0,{w:104,d:104,h:132});
         const l3=part("plant1Leaf","l3",-220,-65,{w:125,d:90,kind:"broad",col:"green"});
         const l4=part("plant1Leaf","l4",210,-55,{w:135,d:90,kind:"corn",col:"pale"});
         const lc=part("plant1Leaf","lc",205,95,{w:110,d:90,h:84,kind:"spine",col:"green"});
         return {B:[l3,gl,l4,lc],
           W:[{...link(l4,gl,{at:110}),flow:go2(1.8,"sun",2)},link(l3,gl,{at:-110}),link(lc,gl,{at:110})],
           L:[above(l3,"온대 · C3",{tone:"ok"}),under(gl,"기온과 비의 변화"),above(l4,"더워지면 확대 · C4",{tone:"sun"}),under(lc,"건조 지역 · CAM")]};
       }}
    ]
  };
})();
