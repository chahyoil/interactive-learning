"use strict";
/* ═════════ 3장: 세금과 곡식을 다루는 방법 ═════════ */

/* ───────── 3장 전용 그림 부품 ───────── */
ART.statecraft3Field=(w,d,h,o)=>{
  const off=o.st==="off", bad=o.st==="bad"||o.crop===3, cp=o.crop??(bad?3:o.st==="busy"?2:1);
  const soil=off?MAT.off:["#b89365","#947044","#755632"], top=off?"#c6cbd1":cp===0?"#c9b592":cp===1?"#78be78":cp===2?"#ecc054":"#b58962";
  const rows=o.plots||2, gw=(w-10)/rows, gd=(d-10)/rows;
  let s=cube(0,0,0,w,d,h,soil)+onT(3,3,w-6,d-6,h,"#7c5c36");
  for(let r=0;r<rows;r++) for(let c=0;c<rows;c++){
    const x=5+c*gw+1.5, y=5+r*gd+1.5, pw=gw-3, pd=gd-3;
    s+=onT(x,y,pw,pd,h,top,'class="k"');
    if(!off&&(cp===1||cp===2)){
      const col=cp===2?"#b87d14":"#377d42";
      for(let i=0;i<3;i++) for(let k=0;k<2;k++){
        const px=x+pw*(.22+i*.28), py=y+pd*(.3+k*.42);
        s+=line([[px,py,h],[px,py,h+(cp===2?8:5)]],col,1.7);
      }
    } else if(!off&&cp===3){
      s+=line([[x+pw*.2,y+pd*.25,h],[x+pw*.52,y+pd*.48,h],[x+pw*.78,y+pd*.35,h]],"#6c4a2b",1.2);
      s+=line([[x+pw*.52,y+pd*.48,h],[x+pw*.42,y+pd*.8,h]],"#6c4a2b",1.2);
    }
  }
  if(o.m==="violet"||o.m==="acc"||o.m==="sun"){
    const fm=MAT[o.m];
    s+=cube(w-14,6,h,6,6,18,fm)+onT(w-14,6,6,6,h+18,fm[0]);
  }
  if(o.label) s+=word(o.label,"T",w/2,d/2,h+1,o.fs||17,"#23211d");
  return s;
};
SIZE.statecraft3Field=[110,96,18];

ART.statecraft3Granary=(w,d,h,o)=>{
  const off=o.st==="off", wallH=Math.round(h*.54), z0=12+wallH;
  const wall=off?MAT.off:["#e8d1a9","#cfa972","#b08952"], roof=off?MAT.off:MAT[o.roof||o.m||"navy"];
  const fill=Math.max(0,Math.min(1,o.fill??.65));
  let s=cube(0,0,0,w,d,12,MAT.steel)+cube(6,6,12,w-12,d-12,wallH,wall);
  for(const px of [10,w-16]) s+=onF(px,12,6,wallH,d-6,"#6c4e2b");
  for(const py of [10,d-16]) s+=onR(py,12,6,wallH,w-6,"#593e20");
  const dx=w*.25, dw=w*.5, dh=wallH*.78;
  s+=onF(dx,14,dw,dh,d-6,"#2b2117",'class="k"');
  if(!off&&fill>0){
    const gh=Math.max(4,dh*.88*fill);
    s+=onF(dx+3,15,dw-6,gh,d-6,o.st==="bad"?"#a68e78":"#ebb24c",'class="k"');
    const stp=Math.max(1,Math.floor(gh/10));
    for(let i=1;i<stp;i++) s+=line([[dx+4,d-6,15+i*10],[dx+dw-4,d-6,15+i*10]],"#96661c",1.1);
  }
  const ox=-3, oy=-3, X=w+3, Y=d+3, my=d/2;
  s+=pg([[ox,oy,z0-2],[X,oy,z0-2],[X,my,h],[ox,my,h]],roof[0]);
  s+=pg([[ox,my,h],[X,my,h],[X,Y,z0-2],[ox,Y,z0-2]],roof[1]);
  s+=pg([[X,oy,z0-2],[X,my,h],[X,Y,z0-2]],roof[2]);
  for(let i=1;i<5;i++){ const rx=ox+(X-ox)*i/5; s+=line([[rx,my,h],[rx,Y,z0-2]],"rgba(10,18,34,.28)",1.2); }
  s+=line([[ox,my,h],[X,my,h]],roof[2],3.2);
  if(o.tag) s+=word(o.tag,"F",w/2,d-6,12+wallH*.9,o.fs||13,"#23211d");
  if(o.st==="bad") s+=ico("x","S",w/2,d/2,h*.52,42,"#ff6b57",4.2);
  return s;
};
SIZE.statecraft3Granary=[112,92,108];

ART.statecraft3Goods=(w,d,h,o)=>{
  const kind=o.kind||"rice", cnt=Math.max(1,Math.min(5,Math.round(o.cnt||3))), off=o.st==="off", bad=o.st==="bad";
  let s="";
  if(kind==="rice"){
    const m=off?MAT.off:bad?["#cbb9a6","#a89079","#87715e"]:["#f3dc9e","#dfb868","#bc9343"];
    const sh=Math.min(14,Math.floor((h-4)/cnt));
    for(let i=0;i<cnt;i++){
      const z=i*sh, ins=i%2?2:0;
      s+=cube(ins,ins,z,w-ins*2,d-ins*2,sh-1,m);
      s+=onT(w*.28,ins,w*.09,d-ins*2,z+sh-1,"#8c6628")+onT(w*.63,ins,w*.09,d-ins*2,z+sh-1,"#8c6628");
      s+=onF(w*.28,z,w*.09,sh-1,d-ins,"#7a571f")+onF(w*.63,z,w*.09,sh-1,d-ins,"#7a571f");
    }
  } else if(kind==="cloth"){
    const m=off?MAT.off:MAT[o.m||"white"], sh=Math.min(13,Math.floor((h-4)/cnt));
    for(let i=0;i<cnt;i++){
      const z=i*sh;
      s+=cube(2,2,z,w-4,d-4,sh-1,m);
      s+=onT(w*.42,2,w*.16,d-4,z+sh-1,bad?"var(--bad)":"var(--acc)")+onF(w*.42,z,w*.16,sh-1,d-2,bad?"var(--bad-d)":"var(--acc-d)");
      s+=onR(d*.32,z+2,d*.36,sh-5,w-2,"rgba(35,33,29,.22)");
    }
  } else if(kind==="coin"){
    const m=off?MAT.off:MAT.sun, r=Math.min(w,d)*.24, ch=Math.max(12,Math.round((h-10)*cnt/5));
    const pos=[[w*.32,d*.36],[w*.68,d*.36],[w*.5,d*.68]].slice(0,cnt>=3?3:cnt);
    pos.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([cx,cy],i)=>{
      const hh=Math.max(10,ch-i*4);
      s+=cyl(cx,cy,0,r,hh,m)+onT(cx-4,cy-4,8,8,hh,"#6b4b12");
    });
  } else {
    const m=off?MAT.off:MAT[o.m||"violet"];
    const hh=Math.max(24,Math.round(h*(.45+.11*cnt)));
    s+=cube(2,2,0,w-4,d-4,hh,m)+onT(2,d*.42,w-4,d*.16,hh,"var(--sun)")+onF(w*.42,0,w*.16,hh,d-2,"var(--sun-d)");
    s+=ico(bad?"x":"star","T",w/2,d/2,hh,Math.min(w,d)*.44,"#fff",2.2);
  }
  if(o.label) s+=word(o.label,"F",w/2,d,Math.min(h*.45,20),o.fs||14,"#23211d");
  return s;
};
SIZE.statecraft3Goods=[68,56,62];

/* ═════════ 1. 균전제와 조용조 ═════════ */
const JOYONGJO=(()=>{
  const TAX=[
    ["조(곡식)","수확한 곡식을 일정한 양만큼 바쳐요. 나라 창고를 채우는 가장 기본 세금이었어요."],
    ["용(노동)","성곽을 쌓거나 길을 닦는 나라 공사에 해마다 정해진 날짜만큼 나가 일했어요."],
    ["조(특산물)","고장에서 나는 베·비단 같은 옷감이나 특산물을 정해진 몫만큼 바쳤어요."]
  ];
  const ERA=[
    ["당나라","농민에게 땅을 나눠 주는 균전제와 조용조를 한 짝으로 묶어 운영했어요. 시간이 지나 땅이 부족해지자 양세법으로 바뀌었어요."],
    ["신라·고려","농민의 땅과 사람 수를 파악해 조세·공물·역의 세 갈래로 걷었어요. 다만 나라가 모든 땅을 똑같이 나눠 주는 방식은 사정이 달랐어요."]
  ];
  const LAND=12;
  const remLand=S=>Math.max(0,LAND-S.big), perFam=S=>remLand(S)/S.fam;
  const burden=S=>Math.round(3/S.harv*100);
  return {
    id:"joyongjo",title:"균전제와 조용조",sub:"나라가 땅을 나눠 주고, 곡식과 노동과 특산물로 세금을 걷던 생각이에요.",
    legend:EX,key:"균전제 조용조 양세법 토지 분배 조세 공물 역 당나라",
    init:()=>({step:0,tax:0,ad:2,sub:0,fam:6,big:0,harv:10,era:0}),
    goals:[["균전제와 세금의 약속",0],["조·용·조 세 갈래",1],["집 안 어른 수와 세금",2],["땅이 부족해지는 까닭",3],["수확에 따른 부담 차이",4],["다음 세금 제도로",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["약속","땅 분배 → 세금",0]];
      if(s===1) return [["고른 세금",TAX[S.tax][0],1]];
      if(s===2) return [["곡식(조)",S.ad*2+"섬",0],["베(특산물·대납)",S.ad*(2+S.sub)+"필",1],["노동(용)",S.sub?"0일":S.ad*20+"일",0]];
      if(s===3) return [["남은 공용 땅",remLand(S)+"칸 / 12칸",0],["가구당 몫",perFam(S).toFixed(2)+"칸",perFam(S)<1?1:0]];
      if(s===4) return [["올해 수확",S.harv+"섬",0],["세금 부담률",burden(S)+"%",burden(S)>=40?1:0]];
      if(s===5) return [["살펴보는 지역",ERA[S.era][0],1]];
      return [["세금 기준 변화","사람 수 → 땅·재산",1]];
    },
    steps:[
      {n:"땅 나누기",k:"개념",h:"농사지을 땅을 먼저 나눠 줘요",
       b:`<p>농사지을 땅이 없으면 농민은 세금을 낼 수 없어요. 그래서 옛 나라들은 농민에게 땅을 나눠 주는 <b>균전제</b>를 생각했어요.</p><p>나라가 농토를 빌려주고, 농민은 그 대가로 세금과 일을 맡는 약속이에요.</p>`,
       r:`땅을 갈고 물을 대는 옛 농사 기술은 ‘옛날 농사’ 앱에서 자세히 다뤄요.`,
       scene:()=>{
         const gov=part("tower","gov",-240,0,{w:92,d:84,h:122,m:"navy",icon:"crown"});
         const fs=[-1,0,1].map(i=>part("statecraft3Field","f"+i,110,i*145,{w:96,d:82,h:16,crop:1}));
         const ps=[-1,0,1].map(i=>part("person","p"+i,235,i*145,{m:["acc","sun","green"][i+1]}));
         return {B:[gov,...fs,...ps],L:[under(gov,"나라(관아)"),above(fs[0],"나눠 준 땅",{tone:"ok"}),under(ps[2],"농민 가구")],W:fs.map(f=>({...link(gov,f,{at:-75}),flow:go2(1.8,"sun",1)}))};
       }},
      {n:"세 가지 세금",k:"직접 해보기",h:"곡식, 노동, 특산물을 따로 걷어요",
       b:`<p>땅을 받은 집은 세 가지로 세금을 냈어요. 곡식(<b>조</b>), 노동(<b>용</b>), 특산물(<b>조</b>)을 합쳐 <b>조용조</b>라고 해요.</p>`,
       c:S=>ctl(picks("세금 종류","tax",TAX.map(t=>t[0]),S.tax))+`<p>${TAX[S.tax][1]}</p>`,
       scene:S=>{
         const f=part("statecraft3Field","f0",-250,0,{crop:2}), g=part("statecraft3Granary","gr",230,0,{fill:.75,roof:"navy"});
         const mid=S.tax===0?part("statecraft3Goods","mid",0,0,{kind:"rice",cnt:4})
           :S.tax===1?part("crowd","mid",0,0,{w:116,d:92,h:44,n:6})
           :part("statecraft3Goods","mid",0,0,{kind:"cloth",cnt:4,m:"white"});
         return {B:[f,mid,g],L:[under(f,"농민의 논밭"),above(mid,TAX[S.tax][0],{tone:"sun"}),under(g,"나라 창고")],W:[{...link(f,mid),flow:go2(1.5,"sun",1)},{...link(mid,g),flow:go2(1.5,"acc",1)}]};
       }},
      {n:"세금 계산",k:"직접 해보기",h:"어른 수에 따라 세금이 늘어나요",
       b:`<p>조용조는 일할 <b>어른 수</b> 기준으로 걷었어요(예시: 1인당 곡식 2섬, 베 2필, 노동 20일).</p>`,
       c:S=>ctl(range("집 안 어른 수","ad",S.ad,1,4,1,S.ad+"명","1명","4명")+picks("노동(용) 내는 법","sub",["직접 일하기","베로 대신 내기"],S.sub))+`<p>곡식 <b>${S.ad*2}섬</b>, 베 <b>${S.ad*(2+S.sub)}필</b>${S.sub?", 노동은 베로 대신해요.":`, 노동 <b>${S.ad*20}일</b>이에요.`}</p>`,
       r:`당나라에서는 노동을 못 나갈 때 베로 대신 내는 길도 있었어요.`,
       scene:S=>{
         const r=part("statecraft3Goods","g0",-200,0,{kind:"rice",cnt:Math.min(5,S.ad+1)});
         const cl=part("statecraft3Goods","g1",0,0,{kind:"cloth",cnt:Math.min(5,S.ad+S.sub),m:"white"});
         const lb=S.sub?part("pack","g2",200,0,{w:64,d:54,h:40,m:"off",text:"대납"}):part("crowd","g2",200,0,{w:110,d:90,h:44,n:S.ad*2});
         return {B:[r,cl,lb],L:[above(r,`곡식 ${S.ad*2}섬`,{tone:"sun"}),under(cl,`베 ${S.ad*(2+S.sub)}필`),above(lb,S.sub?"노동 0일":`노동 ${S.ad*20}일`,{tone:S.sub?"mute":"ok"})]};
       }},
      {n:"땅이 모자라요",k:"직접 해보기",h:"사람이 늘면 나눠 줄 땅이 부족해요",legend:SIM,
       b:`<p>나라가 나눌 수 있는 땅은 12칸이에요. 가구 수가 늘거나 힘 있는 집이 땅을 차지하면 한 집 몫이 줄어들어요.</p>`,
       c:S=>ctl(range("농민 가구 수","fam",S.fam,4,12,1,S.fam+"가구","4가구","12가구")+range("큰 지주가 차지한 땅","big",S.big,0,5,1,S.big+"칸","없음","5칸"))+`<p>한 집당 평균 <b>${perFam(S).toFixed(2)}칸</b>이에요. ${perFam(S)>=1?"아직 목표 1칸 이상 나눠 줄 수 있어요.":perFam(S)>=.6?"땅이 모자라 기준보다 적게 돌아가요.":"땅이 크게 부족해 균전제가 버티기 어려워요."}</p>`,
       scene:S=>{
         const B=seq(LAND,i=>{
           const col=i%4, rw=Math.floor(i/4), isBig=i<S.big;
           return part("statecraft3Field","ld"+i,-180+col*120,-105+rw*105,{w:92,d:80,h:15,crop:isBig?2:perFam(S)<.7?3:1,m:isBig?"violet":undefined});
         });
         return {B,L:[{id:"st",x:0,y:-150,z:18,dy:-28,text:perFam(S)<1?`가구당 ${perFam(S).toFixed(2)}칸 (부족)`:`가구당 ${perFam(S).toFixed(2)}칸`,tone:perFam(S)<1?"bad":"ok"},{id:"bg",x:-180,y:135,z:18,dy:30,text:`지주 땅 ${S.big}칸 · 공용 ${remLand(S)}칸`,tone:"mute"}]};
       }},
      {n:"부담의 크기",k:"직접 해보기",h:"가난한 집일수록 부담이 컸을까요?",
       b:`<p>세금이 어른 수 기준으로 해마다 3섬(예시)씩 고정돼 있다고 해봐요. 수확량에 따라 부담 비율이 어떻게 바뀌는지 보세요.</p>`,
       c:S=>ctl(range("올해 수확량(예시)","harv",S.harv,4,20,2,S.harv+"섬","흉년(4섬)","풍년(20섬)"))+`<p>수확 ${S.harv}섬 중 3섬을 내면 부담률은 <b>${burden(S)}%</b>예요. ${S.harv<=6?"거의 다 세금으로 나가 먹고살기 막막해요.":S.harv>=16?"풍년이라 남은 곡식이 넉넉해요.":"수확이 줄수록 같은 세금이 훨씬 무거워져요."}</p>`,
       r:`땅이 고르게 나뉘지 못한 뒤에도 사람 수대로 걷으니, 가난한 집일수록 부담이 무거웠다는 평가가 많아요.`,
       scene:S=>{
         const f=part("statecraft3Field","f0",-210,0,{crop:S.harv<=6?3:S.harv>=16?2:1});
         const b1=part("bar","hb",20,0,{w:72,d:64,h:Math.max(12,S.harv*9),m:"green",grow:1});
         const b2=part("bar","tb",170,0,{w:72,d:64,h:27,m:burden(S)>=40?"bad":"sun",grow:1});
         return {B:[f,b1,b2],L:[under(f,S.harv<=6?"흉년 논밭":S.harv>=16?"풍년 논밭":"보통 논밭"),above(b1,`수확 ${S.harv}섬`,{tone:"ok"}),above(b2,`세금 3섬 (${burden(S)}%)`,{tone:burden(S)>=40?"bad":"sun"})],V:[[20,0,200]]};
       }},
      {n:"나라별 모습",k:"직접 해보기",h:"당나라와 우리나라는 어떻게 달랐을까요?",
       b:`<p>조용조 틀은 동아시아 여러 나라에 널리 퍼졌어요. 하지만 나라마다 땅을 다루는 사정이 조금씩 달랐어요.</p>`,
       c:S=>ctl(picks("지역 고르기","era",ERA.map(e=>e[0]),S.era))+`<p>${ERA[S.era][1]}</p>`,
       scene:S=>{
         const t1=part("tower","e0",-190,0,{w:86,d:78,h:112,m:S.era===0?"acc":"navy"}), f1=part("statecraft3Field","ef0",-190,125,{w:94,d:78,crop:2});
         const t2=part("tower","e1",190,0,{w:86,d:78,h:112,m:S.era===1?"acc":"navy"}), f2=part("statecraft3Field","ef1",190,125,{w:94,d:78,crop:1});
         const g=part("statecraft3Goods","eg",0,0,{kind:"rice",cnt:3});
         return {B:[t1,f1,g,t2,f2],L:[above(t1,"당나라",{tone:S.era===0?"sun":"mute"}),above(t2,"신라·고려",{tone:S.era===1?"sun":"mute"}),under(g,"세 갈래 세금")]};
       }},
      {n:"제도 바꾸기",k:"개념",h:"땅이 무너지자 새 세금이 나왔어요",
       b:`<p>땅을 똑같이 나누기 어려워지자, 나라들은 사람 수 대신 <b>가진 땅과 재산</b>에 맞춰 세금을 걷기 시작했어요. 당나라에서는 여름·가을 두 번 걷는 <b>양세법</b>이 나왔어요.</p>`,
       r:`세금 제도는 늘 그 시대의 토지 소유 모습에 맞춰 바뀌어 왔어요. 다음 레슨에서 세금 방식별 부담을 직접 계산해 봐요.`,
       scene:()=>{
         const oldF=part("statecraft3Field","old",-230,0,{st:"off",crop:0}), doc=part("doc","law",0,0,{w:58,d:22,h:76,m:"sun"}), newF=part("statecraft3Field","nw",220,-65,{crop:2}), coin=part("statecraft3Goods","cn",220,85,{kind:"coin",cnt:4});
         return {B:[oldF,doc,newF,coin],L:[under(oldF,"무너진 균전"),above(doc,"땅·재산 기준"),above(newF,"가진 땅 비례",{tone:"ok"}),under(coin,"현물·화폐")],W:[{...link(oldF,doc),flow:go2(1.8,"sun",1)},link(doc,newF,{at:105}),link(doc,coin,{at:105})]};
       }}
    ]
  };
})();

/* ═════════ 2. 세금 방식별 부담 계산 ═════════ */
const TAXCALC=(()=>{
  const INC=[10,20,40,80,100], NM=["가 집","나 집","다 집","라 집","마 집"];
  // 5가구 합계 250섬, 기본 목표 세수 50섬일 때 세 방식 모두 정확히 합 50섬
  const BASE=[[10,10,10,10,10],[2,4,8,16,20],[1,2,6,17,24]];
  const MNAME=["정액세","비례세","누진세"];
  const taxes=(m,goal=50)=>BASE[m].map(v=>v*goal/50);
  const rates=(m,goal=50)=>taxes(m,goal).map((t,i)=>t/INC[i]*100);
  const ADM=[
    ["정액세","집 수만 세면 되니 걷기 아주 쉬워요. 하지만 가난한 집의 부담이 지나치게 커요."],
    ["비례세","땅이나 수확을 재야 해서 조사 일이 늘어요. 대신 모든 집이 같은 비율로 나눠 내요."],
    ["누진세","가난한 집 부담을 줄일 수 있다는 평가가 많아요. 다만 재산을 숨기려 해 조사 비용이 가장 커요."]
  ];
  const PAY=[
    ["곡식·특산물","농민이 직접 농사지어 낼 수 있어요. 하지만 무거워 옮기기 힘들고 창고에서 썩기 쉬워요."],
    ["몸으로 일하기","돈이 없어도 낼 수 있어요. 하지만 바쁜 농사철에 불려 가면 한 해 수확이 줄어들어요."],
    ["돈(화폐)","가볍고 오래 보관할 수 있어요. 대신 농민이 곡식을 팔아야 해, 쌀값이 떨어지면 손해가 커요."]
  ];
  const hidePct=(rate,chk)=>Math.max(0,Math.round((rate-10)*1.2*(1-chk/130)));
  const netTax=(rate,chk)=>{ const h=hidePct(rate,chk)/100, gross=250*(rate/100)*(1-h), cost=chk*.12; return {gross,cost,net:Math.max(0,gross-cost),lost:250*(rate/100)*h}; };
  return {
    id:"tax-calc",title:"세금 방식별 부담 계산",sub:"같은 세금을 걷어도 나누는 규칙에 따라 집마다 느끼는 무게가 달라져요.",
    legend:SIM,key:"정액세 비례세 누진세 부담률 세율 현물 노동 화폐 조세",
    init:()=>({step:0,mode:0,goal:50,adm:0,pay:0,rate:25,chk:40}),
    goals:[["정액·비례·누진의 뜻",0],["가구별 세금 비교",1],["소득 대비 부담 비율",2],["걷기 쉬움과 공평함",3],["곡식·노동·돈 비교",4],["세율과 조사 비용",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["비교 방식","정액 · 비례 · 누진",0]];
      if(s===1){ const t=taxes(S.mode,50); return [["총 걷힌 세금","50섬(같음)",0],["가 집(10섬)",num1(t[0])+"섬",1],["마 집(100섬)",num1(t[4])+"섬",1]]; }
      if(s===2){ const r=rates(S.mode,S.goal); return [["가 집 부담률",num1(r[0])+"%",r[0]>=50?1:0],["마 집 부담률",num1(r[4])+"%",0]]; }
      if(s===3) return [["조사 난이도",["쉬움","보통","어려움"][S.adm],0],["가난한 집 부담",["아주 큼","보통","작음"][S.adm],1]];
      if(s===4) return [["내는 수단",PAY[S.pay][0],1]];
      if(s===5){ const a=netTax(S.rate,S.chk); return [["숨긴 비율",hidePct(S.rate,S.chk)+"%",0],["실제 남은 세수",num1(a.net)+"섬",1]]; }
      return [["오늘날 방식","여러 세금 섞어 쓰기",1]];
    },
    steps:[
      {n:"세 가지 규칙",k:"개념",h:"세금을 나누는 세 가지 기본 방식",legend:EX,
       b:`<p>마을에서 세금을 걷을 때 규칙은 크게 셋이에요. 집마다 똑같이 걷는 <b>정액세</b>, 소득에 맞춰 걷는 <b>비례세</b>, 많이 가질수록 높은 비율을 매기는 <b>누진세</b>예요.</p>`,
       scene:()=>{
         const b1=part("statecraft3Goods","m0",-220,0,{kind:"rice",cnt:2}), b2=part("statecraft3Goods","m1",0,0,{kind:"rice",cnt:3}), b3=part("statecraft3Goods","m2",220,0,{kind:"rice",cnt:5});
         return {B:[b1,b2,b3],L:[above(b1,"정액: 모두 같게"),above(b2,"비례: 비율 같게"),under(b3,"누진: 부자가 더 높게",{tone:"sun"})]};
       }},
      {n:"가구별 부담",k:"직접 해보기",h:"다섯 집의 세금 막대를 바꿔 보세요",
       b:`<p>수확량이 10, 20, 40, 80, 100섬(예시)인 다섯 집에서 똑같이 <b>총 50섬</b>을 걷어요. 방식을 바꿔 막대 높이를 비교해 보세요.</p>`,
       c:S=>{ const t=taxes(S.mode,50); return ctl(picks("세금 방식","mode",["정액(모두 10섬)","비례(모두 20%)","누진(10~35%)"],S.mode))+`<p>가 집(10섬)은 <b>${num1(t[0])}섬</b>, 마 집(100섬)은 <b>${num1(t[4])}섬</b>을 내요. ${S.mode===0?"가 집은 거둔 곡식을 전부 내야 해요.":S.mode===1?"수확이 10배면 세금도 10배예요.":"부잣집 몫이 커지고 가난한 집 부담이 줄어요."}</p>`; },
       scene:S=>{
         const t=taxes(S.mode,50);
         const B=chart(t,{sp:148,w:66,d:66,unit:7.5,id:"tx",lag:30,tone:i=>S.mode===0&&i===0?"bad":i===4?"sun":"acc"});
         return {B,L:B.map((b,i)=>above(b,`${NM[i][0]} ${num1(t[i])}섬`,{tone:S.mode===0&&i===0?"bad":i===4?"sun":""})),V:[[0,0,195]]};
       }},
      {n:"비율 그래프",k:"직접 해보기",h:"수확 가운데 몇 %를 내는지 봐요",
       b:`<p>같은 10섬도 10섬 번 집과 100섬 번 집의 무게는 전혀 달라요. 총 세금을 바꾸며 <b>가구별 부담 비율(%)</b> 막대를 살펴보세요.</p>`,
       c:S=>{ const r=rates(S.mode,S.goal); return ctl(picks("세금 방식","mode",MNAME,S.mode)+GAP+range("마을 총 세금","goal",S.goal,20,80,10,S.goal+"섬","20섬","80섬"))+`<p>가 집은 수확의 <b>${num1(r[0])}%</b>, 마 집은 <b>${num1(r[4])}%</b>를 내요. ${r[0]>100?"가 집은 1년 수확을 다 내도 모자라요!":S.mode===1?"비례세는 다섯 집의 비율 막대가 똑같은 높이예요.":S.mode===2?"소득이 높을수록 비율 막대가 계단처럼 올라가요.":"정액세는 가난할수록 비율 막대가 치솟아요."}</p>`; },
       scene:S=>{
         const r=rates(S.mode,S.goal), cap=v=>Math.min(120,v);
         const B=chart(r.map(cap),{sp:140,w:64,d:64,unit:1.5,id:"rt",lag:25,tone:i=>r[i]>=50?"bad":r[i]>=25?"sun":"acc"});
         return {B,L:B.map((b,i)=>above(b,`${NM[i][0]} ${num1(r[i])}%`,{tone:r[i]>=50?"bad":""})),V:[[0,0,195]]};
       }},
      {n:"쉬움과 공평",k:"직접 해보기",h:"걷기 쉬운 방식과 공평한 방식은 달라요",legend:EX,
       b:`<p>나라 입장에서는 계산하고 걷는 데 드는 수고도 중요해요. 세 방식의 조사 수고와 가난한 집 부담을 견줘 보세요.</p>`,
       c:S=>ctl(picks("방식 고르기","adm",MNAME,S.adm))+`<p>${ADM[S.adm][1]}</p>`,
       scene:S=>{
         const cost=[25,65,100][S.adm], fair=[20,65,95][S.adm];
         const dr=part("drawers","dr",-210,0,{w:105,d:60,h:105,open:S.adm*3});
         const b1=part("bar","c1",20,0,{w:76,d:64,h:cost*1.5,m:cost>70?"bad":"sun",grow:1});
         const b2=part("bar","c2",185,0,{w:76,d:64,h:fair*1.5,m:fair<30?"bad":"green",grow:1});
         return {B:[dr,b1,b2],L:[under(dr,"세금 장부"),above(b1,"조사 수고",{tone:cost>70?"bad":"sun"}),above(b2,"가난한 집 보호",{tone:fair<30?"bad":"ok"})],V:[[20,0,170]]};
       }},
      {n:"내는 물건",k:"직접 해보기",h:"곡식, 노동, 돈은 장단점이 달라요",legend:EX,
       b:`<p>세금을 무엇으로 받느냐도 큰 선택이었어요. 곡식, 노동, 돈 세 가지 수단을 눌러 차이를 보세요.</p>`,
       c:S=>ctl(picks("내는 수단","pay",PAY.map(p=>p[0]),S.pay))+`<p>${PAY[S.pay][1]}</p>`,
       scene:S=>{
         const p=part("person","fm",-250,0,{m:"acc"}), g=part("statecraft3Granary","gr",230,0,{fill:.7});
         const mid=S.pay===0?part("statecraft3Goods","md",0,0,{kind:"rice",cnt:4})
           :S.pay===1?part("crowd","md",0,0,{w:116,d:92,h:44,n:6})
           :part("statecraft3Goods","md",0,0,{kind:"coin",cnt:4});
         return {B:[p,mid,g],L:[under(p,"납세자"),above(mid,PAY[S.pay][0],{tone:"sun"}),under(g,"나라 창고")],W:[{...link(p,mid),flow:go2(1.5,"sun",1)},{...link(mid,g),flow:go2(1.5,"acc",1)}]};
       }},
      {n:"숨기는 재산",k:"직접 해보기",h:"세율이 높으면 숨기려는 유혹이 커져요",
       b:`<p>세율을 무작정 올리면 땅이나 수확을 숨기는 집이 늘어나요. 조사를 꼼꼼히 하면 막을 수 있지만 조사 비용도 들어요.</p>`,
       c:S=>{ const a=netTax(S.rate,S.chk); return ctl(range("세율(예시)","rate",S.rate,10,50,5,S.rate+"%","10%","50%")+range("조사 꼼꼼함","chk",S.chk,0,100,20,S.chk+"%","느슨함","꼼꼼함"))+`<p>숨긴 비율 <b>${hidePct(S.rate,S.chk)}%</b>, 조사비 ${num1(a.cost)}섬을 빼면 나라에 남는 세수는 <b>${num1(a.net)}섬</b>이에요.</p>`; },
       scene:S=>{
         const a=netTax(S.rate,S.chk);
         const dr=part("drawers","dr",-250,0,{w:100,d:58,h:100,open:S.chk>40?5:-1});
         const b1=part("bar","nt",-40,0,{w:64,d:60,h:Math.max(8,a.net*1.8),m:"green",grow:1});
         const b2=part("bar","ls",105,0,{w:64,d:60,h:Math.max(6,a.lost*1.8),m:"bad",grow:1});
         const b3=part("bar","cs",250,0,{w:64,d:60,h:Math.max(6,a.cost*4),m:"sun",grow:1});
         return {B:[dr,b1,b2,b3],L:[under(dr,"재산 조사"),above(b1,`순세수 ${num1(a.net)}`,{tone:"ok"}),above(b2,`누락 ${num1(a.lost)}`,{tone:"bad"}),under(b3,`조사비 ${num1(a.cost)}`,{tone:"sun"})],V:[[-40,0,190]]};
       }},
      {n:"오늘날 세금",k:"개념",h:"오늘날도 여러 세금을 섞어 써요",legend:EX,
       b:`<p>한 가지 방식만 쓰면 약점이 커져요. 그래서 오늘날에도 물건 살 때 붙는 비례 성격의 세금과, 소득이 많을수록 비율이 높아지는 누진 세금을 함께 써요.</p>`,
       r:`오늘날 세금이 어떤 이름으로 걷히고 어디에 쓰이는지는 ‘돈과 생활’ 앱에서 자세히 볼 수 있어요.`,
       scene:()=>{
         const c1=part("statecraft3Goods","c1",-230,-80,{kind:"coin",cnt:3}), c2=part("doc","c2",-230,90,{w:52,d:22,h:68,m:"sun"});
         const hub=part("hub","hb",0,0,{m:"acc",icon:"split"}), tw=part("tower","tw",230,0,{w:92,d:84,h:126,m:"green"});
         return {B:[c1,c2,hub,tw],L:[above(c1,"비례 성격 세금"),under(c2,"누진 성격 세금"),above(hub,"세수 모으기",{tone:"sun"}),under(tw,"나라 살림")],W:[{...link(c1,hub,{at:-115}),flow:go2(1.5,"sun",1)},{...link(c2,hub,{at:-115}),flow:go2(1.5,"acc",1)},{...link(hub,tw),flow:go2(1.5,"green",2)}]};
       }}
    ]
  };
})();

/* ═════════ 3. 대동법 ═════════ */
const DAEDONG=(()=>{
  const STG=[
    ["1608년 경기도","광해군 때 경기도에서 처음 시작했어요. 특산물 대신 땅 1결마다 쌀을 걷어 큰 호응을 얻었어요."],
    ["충청·전라·강원","효종과 현종 때 강원·충청·전라도로 넓어졌어요. 하지만 땅이 넓은 지주들의 반대도 계속됐어요."],
    ["전국 대부분(약 100년)","숙종 때 경상·황해도까지 퍼져, 시작부터 전국 대부분에 자리 잡기까지 약 100년이 걸렸어요."]
  ];
  const WHO=[
    ["땅 적은 농민(0.5결)",.5,"옛 방납 예시 12말이 대동미 <b>6말</b>로 절반 줄었어요. 구하기 힘든 특산물 걱정도 덜었어요."],
    ["보통 농민(1결)",1,"대동미 <b>12말</b>이에요. 양은 비슷해 보여도 중간 상인의 웃돈 폭리가 크게 줄었어요."],
    ["큰 지주(8결)",8,"옛날엔 집 하나로 12말만 냈는데, 땅 8결에 맞춰 <b>96말</b>을 내게 되어 반대가 컸어요."]
  ];
  return {
    id:"daedong",title:"대동법",sub:"구하기 힘든 특산물 대신, 땅 넓이에 맞춰 쌀로 걷기로 한 조선의 개혁이에요.",
    legend:EX,key:"대동법 공납 방납 1608년 결수 대동미 공인 광해군",
    init:()=>({step:0,mul:3,stg:0,gyeol:2,who:0,ord:3}),
    goals:[["특산물 공납의 문제",0],["방납의 웃돈 부담",1],["1608년부터 100년 확대",2],["결 수에 맞춘 쌀 환산",3],["농민과 지주의 입장",4],["공인과 시장의 성장",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["문제","없는 특산물 배정",1]];
      if(s===1) return [["원래 값(예시)","쌀 2말",0],["방납으로 낼 쌀",S.mul*2+"말",S.mul>1?1:0]];
      if(s===2) return [["시행 범위",STG[S.stg][0],1]];
      if(s===3) return [["가진 땅",S.gyeol+"결",0],["대동미(1결 12말)",S.gyeol*12+"말",1]];
      if(s===4){ const w=WHO[S.who]; return [["옛 방납(예시)","12말",0],["대동미",w[1]*12+"말",1]]; }
      if(s===5) return [["나라 주문 물품",S.ord+"종류",1]];
      return [["성격","집 기준 → 땅 기준",1]];
    },
    steps:[
      {n:"특산물 문제",k:"개념",h:"고장에 없는 물건을 바치래요",
       b:`<p>조선의 <b>공납</b>은 고장마다 정해진 특산물을 집집마다 바치는 세금이었어요. 세월이 지나 나지 않는 물건이 배정돼도 꼭 바쳐야 해서 농민의 고통이 컸어요.</p>`,
       scene:()=>{
         const f=part("statecraft3Field","f0",-240,0,{crop:1}), tr=part("statecraft3Goods","tr",0,0,{kind:"tribute",cnt:3,st:"bad"}), gv=part("tower","gv",240,0,{w:90,d:82,h:118,m:"navy"});
         return {B:[f,tr,gv],L:[under(f,"산골 농민"),above(tr,"구하기 힘든 특산물",{tone:"bad"}),under(gv,"관아")],W:[link(f,tr),{...link(tr,gv),tone:"cut"}]};
       }},
      {n:"방납의 폐단",k:"직접 해보기",h:"대신 내주고 값을 몇 배로 받아요",
       b:`<p>물건을 못 구한 농민 대신 상인이나 아전이 먼저 바치고 나중에 값을 받아 내는 <b>방납</b>이 퍼졌어요. 웃돈이 붙으면 부담이 어떻게 커지는지 보세요.</p>`,
       c:S=>ctl(range("방납 웃돈 배수(예시)","mul",S.mul,1,5,1,S.mul+"배","원래 값","5배"))+`<p>원래 쌀 2말짜리 물건인데 농민은 <b>${S.mul*2}말</b>을 내야 해요. ${S.mul===1?"웃돈이 없으면 제값이에요.":"차액 <b>"+((S.mul-1)*2)+"말</b>은 중간 상인 주머니로 들어가요."}</p>`,
       scene:S=>{
         const p=part("person","fm",-260,0,{m:"acc"}), br=part("person","br",0,0,{m:S.mul>1?"bad":"sun"}), gv=part("tower","gv",250,0,{w:88,d:80,h:112,m:"navy"});
         const r1=part("statecraft3Goods","r1",-125,-90,{kind:"rice",cnt:S.mul}), r2=part("statecraft3Goods","r2",130,-90,{kind:"tribute",cnt:2,m:"violet"});
         return {B:[p,r1,br,r2,gv],L:[under(p,"농민"),above(r1,`쌀 ${S.mul*2}말`,{tone:S.mul>2?"bad":"sun"}),under(br,"방납 상인"),above(r2,"물건 2말어치"),under(gv,"관아")],W:[{...link(p,br),flow:go2(1.4,S.mul>2?"bad":"sun",S.mul>2?3:1)},{...link(br,gv),flow:go2(2,"acc",1)}]};
       }},
      {n:"쌀로 바꾸기",k:"직접 해보기",h:"1608년 경기도부터 쌀로 걷었어요",
       b:`<p>1608년 경기도에서 시작한 <b>대동법</b>은 특산물 대신 땅 넓이에 맞춰 쌀로 걷는 제도예요. 단계를 눌러 확대 과정을 보세요.</p>`,
       c:S=>ctl(picks("확대 단계","stg",STG.map(x=>x[0]),S.stg))+`<p>${STG[S.stg][1]}</p>`,
       scene:S=>{
         const nm=["경기도","충청·전라·강원","경상·황해 등"];
         const B=nm.map((t,i)=>{
           const on=i<=S.stg;
           return part(on?"statecraft3Granary":"statecraft3Goods","rg"+i,-220+i*220,0,on?{w:96,d:82,h:94,fill:.75,roof:"acc"}:{kind:"tribute",cnt:3,st:"bad"});
         });
         return {B,L:[above(B[0],nm[0]+(0<=S.stg?"(시행)":"(이전)"),{tone:"ok"}),above(B[1],nm[1]+(1<=S.stg?"(시행)":"(이전)"),{tone:1<=S.stg?"ok":"bad"}),under(B[2],nm[2]+(2<=S.stg?"(시행)":"(이전)"),{tone:2<=S.stg?"ok":"bad"})]};
       }},
      {n:"결 수와 쌀",k:"직접 해보기",h:"땅 1결마다 쌀 12말을 계산해요",legend:SIM,
       b:`<p>대동법은 대표적으로 땅 <b>1결당 쌀 12말</b>을 걷었어요(시기·지역마다 일부 달랐어요). 가진 땅에 따라 낼 쌀을 계산해 보세요.</p>`,
       c:S=>ctl(range("가진 땅(결)","gyeol",S.gyeol,0,10,1,S.gyeol+"결","땅 없음","10결"))+`<p>낼 대동미는 <b>${S.gyeol*12}말</b>(15말=1섬 기준 약 ${(S.gyeol*12/15).toFixed(1)}섬)이에요. ${S.gyeol===0?"땅이 없는 농민은 대동미를 내지 않았어요.":S.gyeol<=1?"예전 집마다 내던 방납 부담보다 가벼워졌어요.":"땅이 넓을수록 세금이 비례해서 커져요."}</p>`,
       r:`쌀 대신 베나 동전으로 낼 수도 있어서, 농민이 물건을 구하러 헤매는 수고가 크게 줄었어요.`,
       scene:S=>{
         const f=part("statecraft3Field","f0",-210,0,{w:74+S.gyeol*6,d:68+S.gyeol*4,crop:S.gyeol?2:0,st:S.gyeol?"ok":"off"});
         const oldB=part("bar","ob",45,0,{w:68,d:62,h:36,m:"steel",grow:1});
         const newB=part("bar","nb",225,0,{w:68,d:62,h:Math.max(4,S.gyeol*16),m:S.gyeol>=5?"bad":S.gyeol<=1?"green":"sun",grow:1});
         return {B:[f,oldB,newB],L:[under(f,`내 땅 ${S.gyeol}결`),above(oldB,"옛 방납 12말",{tone:"mute"}),under(newB,`대동미 ${S.gyeol*12}말`,{tone:S.gyeol>=5?"bad":"sun"})],V:[[225,0,185]]};
       }},
      {n:"농민 대 지주",k:"직접 해보기",h:"같은 개혁도 입장에 따라 달라 보여요",
       b:`<p>집 기준 공납이 땅 기준으로 바뀌었어요. 누구의 처지인지 골라 보세요.</p>`,
       c:S=>ctl(picks("입장 고르기","who",WHO.map(w=>w[0]),S.who))+`<p>${WHO[S.who][2]}</p>`,
       r:`땅 넓은 지주들이 오래 반대한 것도 이 부담 변화 때문이라는 평가가 많아요.`,
       scene:S=>{
         const B=WHO.map((w,i)=>part("bar","wh"+i,-190+i*190,0,{w:74,d:64,h:Math.max(18,w[1]*20),m:i===S.who?(i===2?"bad":"green"):"steel",grow:1}));
         const ps=WHO.map((_,i)=>part("person","wp"+i,-190+i*190,115,{m:i===S.who?"sun":"off"}));
         return {B:[...B,...ps],L:B.map((b,i)=>above(b,`${WHO[i][0].split("(")[0]} ${WHO[i][1]*12}말`,{tone:i===S.who?(i===2?"bad":"ok"):"mute"})),V:[[190,0,190]]};
       }},
      {n:"공인과 시장",k:"직접 해보기",h:"필요한 물건은 공인이 시장에서 사 와요",
       b:`<p>백성이 쌀을 내면 나라는 그 쌀을 <b>공인</b>이라는 상인에게 주고, 필요한 물건을 사 오게 했어요. 주문이 늘면 시장이 어떻게 움직일까요?</p>`,
       c:S=>ctl(range("나라 주문 물품","ord",S.ord,1,5,1,S.ord+"종류","1종류","5종류"))+`<p>공인이 쌀로 물건 <b>${S.ord}종류</b>를 대량 주문해요. ${S.ord>=4?"시장 거래와 수공업이 크게 활기를 띠어요.":"나라가 직접 사들이는 물품이 시장에 새 일거리를 만들어요."}</p>`,
       r:`공인 제도가 상업과 화폐 경제를 키우는 계기가 되었다는 평가가 있어요.`,
       scene:S=>{
         const gr=part("statecraft3Granary","gr",-240,0,{fill:.75,roof:"acc"}), ag=part("person","ag",-40,0,{m:"sun"});
         const pad=part("pad","mk",195,0,{w:190,d:150,h:8});
         const gs=seq(S.ord,i=>part("statecraft3Goods","mk"+i,145+(i%2)*95,-42+Math.floor(i/2)*50,{z:8,w:46,d:40,h:34,kind:i%2?"cloth":"tribute",cnt:2}));
         return {B:[gr,ag,pad,...gs],L:[under(gr,"대동미 창고"),above(ag,"공인(어용 상인)",{tone:"sun"}),under(pad,`장터 주문 ${S.ord}종류`)],W:[{...link(gr,ag),flow:go2(1.4,"sun",1)},{...link(ag,pad),flow:go2(1.4,"green",Math.min(3,S.ord))}]};
       }},
      {n:"성과와 한계",k:"개념",h:"100년 걸린 개혁의 빛과 그림자",
       b:`<p>대동법은 방납의 폐단을 줄이고, 땅이 많은 쪽이 더 부담하도록 바꾼 개혁이었어요. 하지만 별공·진상처럼 따로 바치는 물건이 일부 남았고, 지주가 늘어난 세금을 소작농에게 떠넘기기도 했어요.</p>`,
       r:`좋은 개혁도 현장에서 뜻대로 굴러가는지 계속 살피는 일이 중요했어요.`,
       scene:()=>{
         const g=part("statecraft3Granary","g0",-210,0,{fill:.8,roof:"green"}), m=part("statecraft3Goods","m0",0,0,{kind:"coin",cnt:4}), b=part("statecraft3Goods","b0",210,0,{kind:"tribute",cnt:3,st:"busy"});
         return {B:[g,m,b],L:[above(g,"방납 부담 완화",{tone:"ok"}),above(m,"상업·공인 성장"),under(b,"일부 공물·전가 남음",{tone:"sun"})]};
       }}
    ]
  };
})();

/* ═════════ 4. 균역법 ═════════ */
const GYUNYEOK=(()=>{
  const SRC=[
    ["결작(땅 1결당 쌀 2말)",55,"땅을 가진 지주와 농민에게 1결당 쌀 2말씩 걷어 가장 큰 몫을 채웠어요."],
    ["어염선세(물고기·소금·배)",25,"바닷가 어장·소금밭·배에 붙던 세금을 나라 재정으로 돌려 보탰어요."],
    ["선무군관포(일부 부유층)",20,"부유한 상민에게 선무군관 자리를 주고 1년에 베 1필씩 걷었어요."]
  ];
  // 베 1필 = 쌀 6말 환산 예시
  const CLS=[
    ["땅 없는 농민",12,6,"2필(12말)에서 1필(6말)로 줄어 부담이 절반으로 가벼워졌어요."],
    ["작은 땅 농민(1결)",12,8,"군포 6말에 결작 2말을 더해 8말이에요. 그래도 예전 12말보다 4말 줄었어요."],
    ["양반 지주(5결)",0,10,"군포는 안 냈지만 땅 5결에 결작 10말이 새로 생겨 부담이 늘었어요."]
  ];
  const AGE=[
    ["조선 초(직접 복무)","양인 남성이 번갈아 군대에 직접 가서 나라를 지켰어요."],
    ["16세기(방군수포)","군대 대신 베를 내고 빠지는 관행이 퍼져 1년에 2필씩 걷는 제도로 굳어졌어요."],
    ["1750년(균역법)","영조 때 군포를 2필에서 1필로 줄이고, 부족한 세금을 결작 등으로 채웠어요."],
    ["1871년(호포제)","흥선대원군 때 양반 집에도 군포를 걷어 신분 면제를 없앴어요."]
  ];
  const filled=mix=>[0,55,80,100][mix];
  return {
    id:"gyunyeok",title:"균역법",sub:"군대 대신 내는 베 부담을 반으로 줄이고, 모자란 세금을 다른 곳에서 채운 개혁이에요.",
    legend:EX,key:"균역법 군포 영조 1750년 결작 어염선세 선무군관포 호포제",
    init:()=>({step:0,men:30,law:1,src:0,mix:3,cls:0,extra:0,age:2}),
    goals:[["군포 부담이 치우친 까닭",0],["2필에서 1필로 절반 감면",1],["부족한 세금 채우기",2],["신분·땅별 부담 변화",3],["현장의 한계와 떠넘김",4],["군역 제도의 변화",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["문제","면제 증가 · 남은 농민 과부담",1]];
      if(s===1) return [["1인당 군포",S.law?"1필":"2필",1],["마을 총 군포",S.men*(S.law?1:2)+"필",0]];
      if(s===2) return [["부족분 채움(예시)",filled(S.mix)+"%",filled(S.mix)===100?1:0]];
      if(s===3){ const c=CLS[S.cls]; return [["시행 전(예시)",c[1]+"말",0],["시행 후(예시)",c[2]+"말",1]]; }
      if(s===4) return [["법정 군포","6말(1필)",0],["실제 부담(예시)",6+S.extra+"말",S.extra?1:0]];
      if(s===5) return [["시기",AGE[S.age][0],1]];
      return [["핵심","부담의 공정한 분배",0]];
    },
    steps:[
      {n:"군포의 무게",k:"개념",h:"남은 농민이 이웃 몫까지 떠안았어요",
       b:`<p>조선 후기에는 군대 대신 해마다 베 2필을 내는 <b>군포</b>가 자리 잡았어요. 양반이 면제되고 도망치는 사람이 늘자, 남은 농민이 어린아이나 죽은 사람 몫까지 떠안는 폐단이 심해졌어요.</p>`,
       scene:()=>{
         const yb=part("person","yb",-220,0,{m:"violet"}), fm=part("person","fm",60,0,{m:"bad"}), cl=part("statecraft3Goods","cl",200,0,{kind:"cloth",cnt:5,st:"bad"});
         return {B:[yb,fm,cl],L:[above(yb,"면제된 집",{tone:"mute"}),under(fm,"남은 농민"),above(cl,"떠안은 군포",{tone:"bad"})],W:[{...link(fm,cl),tone:"bad"}]};
       }},
      {n:"2필에서 1필",k:"직접 해보기",h:"1750년 영조 때 군포를 반으로 줄였어요",legend:SIM,
       b:`<p>1750년 시행된 <b>균역법</b>은 1년에 2필 내던 군포를 <b>1필</b>로 줄였어요. 농민 부담이 절반으로 줄지만, 나라 수입도 절반이 비게 돼요.</p>`,
       c:S=>ctl(range("마을 군포 대상자(예시)","men",S.men,10,50,10,S.men+"명","10명","50명")+picks("시행 전후","law",["시행 전(2필)","균역법(1필)"],S.law))+`<p>마을에서 걷히는 베는 <b>${S.men*(S.law?1:2)}필</b>이에요. ${S.law?`농민 부담이 <b>${S.men}필</b> 줄었지만, 나라 창고는 그만큼 비었어요.`:"창고는 넉넉하지만 농민 한 집의 부담이 너무 무거워요."}</p>`,
       scene:S=>{
         const cr=part("crowd","cr",-240,0,{w:124,d:96,h:44,n:Math.round(S.men/5)});
         const cl=part("statecraft3Goods","cl",0,0,{kind:"cloth",cnt:S.law?2:5});
         const gr=part("statecraft3Granary","gr",230,0,{fill:S.law?.4:.85,roof:S.law?"sun":"navy"});
         return {B:[cr,cl,gr],L:[under(cr,`대상자 ${S.men}명`),above(cl,`총 ${S.men*(S.law?1:2)}필`,{tone:S.law?"ok":"bad"}),under(gr,S.law?"나라 수입 절반 부족":"예전 수입")],W:[{...link(cr,cl),flow:go2(1.5,S.law?"green":"bad",S.law?1:2)},{...link(cl,gr),flow:go2(1.5,"acc",1)}]};
       }},
      {n:"부족분 채우기",k:"직접 해보기",h:"줄어든 세금은 어디서 채웠을까요?",
       b:`<p>모자란 재정을 채우려 세 가지 보충 세원을 마련했어요. 각 세원의 내용과 채워지는 비율(예시)을 확인해 보세요.</p>`,
       c:S=>ctl(picks("세원 설명","src",["결작","어염선세","선무군관포"],S.src)+GAP+range("합칠 세원 수(예시)","mix",S.mix,0,3,1,["없음","1가지","2가지","3가지 모두"][S.mix],"없음","모두"))+`<p>${SRC[S.src][2]} 지금은 부족분의 <b>${filled(S.mix)}%</b>를 채웠어요.</p>`,
       scene:S=>{
         const f=part("statecraft3Field","s0",-230,-115,{w:88,d:74,crop:2,st:S.mix>=1?"ok":"off"});
         const pk=part("pack","s1",-230,0,{w:62,d:52,h:40,m:S.mix>=2?"teal":"off",text:"소금"});
         const p=part("person","s2",-230,115,{m:S.mix>=3?"violet":"off"});
         const gr=part("statecraft3Granary","gr",190,0,{fill:.5+filled(S.mix)/200,roof:S.mix===3?"green":"sun"});
         return {B:[f,pk,p,gr],L:[above(f,"결작",{tone:S.mix>=1?"ok":"mute"}),under(pk,"어염선세",{tone:S.mix>=2?"":"mute"}),under(p,"선무군관포",{tone:S.mix>=3?"":"mute"}),above(gr,`재정 ${50+filled(S.mix)/2}%`,{tone:S.mix===3?"ok":"sun"})],W:[...(S.mix>=1?[{...link(f,gr,{at:-30}),flow:go2(1.6,"green",1)}]:[]),...(S.mix>=2?[{...link(pk,gr),flow:go2(1.6,"sun",1)}]:[]),...(S.mix>=3?[{...link(p,gr,{at:-30}),flow:go2(1.6,"acc",1)}]:[])]};
       }},
      {n:"신분별 변화",k:"직접 해보기",h:"신분과 땅에 따라 변화가 달랐어요",
       b:`<p>베 1필을 쌀 6말로 환산한 예시예요. 양반에게 군포를 직접 걷지는 못했지만, 땅에 결작을 매겨 지주도 일부 나누어 냈어요.</p>`,
       c:S=>ctl(picks("누구의 부담인가요?","cls",CLS.map(c=>c[0]),S.cls))+`<p>${CLS[S.cls][3]}</p>`,
       scene:S=>{
         const c=CLS[S.cls], p=part("person","cl",-220,0,{m:["acc","green","violet"][S.cls]});
         const b1=part("bar","bf",10,0,{w:76,d:64,h:Math.max(8,c[1]*12),m:"steel",grow:1});
         const b2=part("bar","af",210,0,{w:76,d:64,h:Math.max(8,c[2]*12),m:c[2]<c[1]?"green":"bad",grow:1});
         return {B:[p,b1,b2],L:[under(p,c[0]),above(b1,`시행 전 ${c[1]}말`,{tone:"mute"}),under(b2,`시행 후 ${c[2]}말`,{tone:c[2]<c[1]?"ok":"bad"})],V:[[10,0,175]]};
       }},
      {n:"정말 줄었나",k:"직접 해보기",h:"현장에서는 다른 부담이 붙기도 했어요",
       b:`<p>법으로는 1필(6말)로 줄었지만, 지주가 결작을 소작농에게 떠넘기거나 고을이 다른 명목으로 돈을 더 걷기도 했어요.</p>`,
       c:S=>ctl(range("떠넘겨진 추가 부담(예시)","extra",S.extra,0,6,1,S.extra+"말","없음","6말"))+`<p>실제 부담은 <b>${6+S.extra}말</b>이에요. ${S.extra===0?"법대로 지켜지면 부담이 딱 절반이에요.":S.extra>=5?"추가 부담이 쌓여 예전 2필(12말)과 비슷해졌어요.":"법과 현장의 차이가 농민의 숨통을 다시 죄었어요."}</p>`,
       r:`당장 부담을 낮춘 의미가 크다는 평가와, 양반 면제를 못 고쳐 한계가 남았다는 평가가 함께 있어요.`,
       scene:S=>{
         const b1=part("bar","old",-150,0,{w:78,d:64,h:144,m:"steel",grow:1});
         const b2=part("bar","law",110,0,{w:78,d:64,h:72,m:"green",grow:1});
         const B=[b1,b2], L=[above(b1,"옛 부담 12말",{tone:"mute"}),under(b2,`실제 ${6+S.extra}말`,{tone:S.extra>=4?"bad":"ok"})];
         if(S.extra>0){ const b3=part("bar","ex",110,0,{z:72,w:78,d:64,h:S.extra*12,m:"bad",grow:1}); B.push(b3); L.push(above(b3,`떠넘김 +${S.extra}말`,{tone:"bad"})); }
         return {B,L,V:[[110,0,175]]};
       }},
      {n:"군역의 흐름",k:"직접 해보기",h:"몸으로 가던 군역이 세금으로 바뀌었어요",
       b:`<p>조선의 군역은 수백 년에 걸쳐 모습이 바뀌었어요. 시대를 눌러 변화의 흐름을 따라가 보세요.</p>`,
       c:S=>ctl(picks("시대 고르기","age",AGE.map(a=>a[0]),S.age))+`<p>${AGE[S.age][1]}</p>`,
       scene:S=>{
         const B=AGE.map((_,i)=>part(i===0?"safe":i===3?"tower":"statecraft3Goods","ag"+i,-240+i*160,0,i===0?{w:68,d:58,h:68,icon:"shield",m:i===S.age?"acc":"steel"}:i===3?{w:74,d:66,h:96,m:i===S.age?"acc":"navy"}:{kind:"cloth",cnt:i===1?4:2,m:i===S.age?"sun":"white"}));
         return {B,L:B.map((b,i)=>i%2?under(b,AGE[i][0].split("(")[0],{tone:i===S.age?"sun":"mute"}):above(b,AGE[i][0].split("(")[0],{tone:i===S.age?"sun":"mute"})),W:seq(3,i=>link(B[i],B[i+1]))};
       }},
      {n:"오늘날 병역",k:"개념",h:"국방의 의무와 세금은 지금도 이어져요",
       b:`<p>나라를 지키는 부담을 누가 어떻게 나눌지는 시대마다 중요한 숙제였어요. 균역법은 그 불균형을 줄이려 한 대표적인 시도였어요.</p>`,
       r:`오늘날에도 국방 비용은 세금으로 마련하고 병역 의무는 법으로 정해, 공정한 기준을 계속 다듬고 있어요.`,
       scene:()=>{
         const sh=part("safe","sh",0,0,{w:84,d:74,h:84,icon:"shield",m:"acc"}), cr=part("crowd","cr",-230,0,{w:120,d:94,h:44,n:6}), cn=part("statecraft3Goods","cn",230,0,{kind:"coin",cnt:4});
         return {B:[cr,sh,cn],L:[under(cr,"시민의 의무"),above(sh,"국방과 안전",{tone:"ok"}),under(cn,"세금 예산")],W:[{...link(cr,sh),flow:go2(1.6,"acc",1)},{...link(cn,sh),flow:go2(1.6,"sun",1)}]};
       }}
    ]
  };
})();

/* ═════════ 5. 상평창과 물가 안정 모의실험 ═════════ */
const SANGPYEONG=(()=>{
  // 10년 풍흉 예시 수확량(기준 100)
  const Y10=[130,120,70,65,115,135,60,115,75,125];
  const priceOf=sup=>Math.round(100*Math.pow(100/Math.max(45,sup),1.45));
  const sim10=memo(cap=>{
    let st=Math.round(cap*.4); const out=[];
    for(const h of Y10){
      let sup=h, act=0;
      if(h>100&&st<cap){ const buy=Math.min(h-100,cap-st); st+=buy; sup-=buy; act=buy; }
      else if(h<100&&st>0){ const sell=Math.min(100-h,st); st-=sell; sup+=sell; act=-sell; }
      out.push({h,sup,st,act,p:priceOf(sup)});
    }
    const ps=out.map(o=>o.p);
    return {out,hi:Math.max(...ps),lo:Math.min(...ps),span:Math.max(...ps)-Math.min(...ps)};
  });
  const drought=(badY,initS)=>{
    let st=initS; const out=[];
    for(let y=0;y<4;y++){
      const bad=y<badY, h=bad?70:105;
      let sup=h;
      if(bad&&st>0){ const sell=Math.min(30,st); st-=sell; sup+=sell; }
      out.push({bad,sup,st,p:priceOf(sup)});
    }
    return out;
  };
  const keepLeft=(yrs,care)=>Math.round(100*Math.pow(1-(care?.15:.05),yrs));
  return {
    id:"sangpyeongchang",title:"상평창과 물가 안정 모의실험",sub:"풍년에 곡식을 사 두고 흉년에 풀어, 쌀값이 널뛰지 않게 막는 창고예요.",
    legend:SIM,key:"상평창 물가 안정 비축 풍년 흉년 사재기 양곡 관리",
    init:()=>({step:0,crop:100,wth:0,cap:40,badY:2,initS:40,yrs:3,care:0,hoard:0}),
    goals:[["풍흉에 따른 쌀값 변화",0],["상평창의 사고팔기",1],["비축 한도와 가격 안정",2],["연속 흉년과 바닥 위험",3],["보관 손실과 관리 비용",4],["사재기와 대응",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["올해 작황",S.crop+"%",0],["예상 쌀값(예시)",priceOf(S.crop)+"냥",S.crop<=70||S.crop>=130?1:0]];
      if(s===1) return [["상평창 행동",["쌀 사들이기","지켜보기","쌀 풀어내기"][S.wth],1]];
      if(s===2){ const a=sim10(S.cap); return [["10년 최고가",a.hi+"냥",a.hi>160?1:0],["가격 흔들림 폭",a.span+"냥",1]]; }
      if(s===3){ const o=drought(S.badY,S.initS); const empty=o.findIndex(x=>x.bad&&x.sup<95); return [["남은 재고",o[S.badY-1].st+"섬",0],["바닥난 해",empty<0?"버텼어요":`${empty+1}년째`,empty>=0?1:0]]; }
      if(s===4){ const lf=keepLeft(S.yrs,S.care); return [["남은 곡식",lf+"섬 / 100섬",1],["손실",100-lf+"섬",0]]; }
      if(s===5) return [["시장 쌀값(예시)",S.hoard?"120냥(안정)":"230냥(급등)",1]];
      return [["오늘날 비유","양곡·원유 비축 기지",0]];
    },
    steps:[
      {n:"널뛰는 쌀값",k:"직접 해보기",h:"풍년엔 너무 싸고 흉년엔 너무 비싸요",
       b:`<p>쌀은 배고프면 꼭 먹어야 해서, 조금만 모자라도 값이 크게 뛰어요. 작황 슬라이더를 움직여 <b>쌀값 그래프</b>가 어떻게 바뀌는지 보세요.</p>`,
       c:S=>ctl(range("올해 작황(평년 100%)","crop",S.crop,50,150,10,S.crop+"%","큰 흉년","대풍년"))+`<p>평년 100냥 기준, 올해 쌀값은 <b>${priceOf(S.crop)}냥</b>이에요. ${S.crop<=70?"값이 치솟아 가난한 백성이 굶주려요.":S.crop>=130?"값이 뚝 떨어져 농민이 본전도 못 건져요.":"평년 수준이라 농민과 소비자 모두 안정적이에요."}</p>`,
       scene:S=>{
         const pts=[50,75,100,125,150], idx=pts.reduce((b,v,i)=>Math.abs(v-S.crop)<Math.abs(pts[b]-S.crop)?i:b,0);
         const f=part("statecraft3Field","f0",-255,0,{w:98,d:86,crop:S.crop<=70?3:S.crop>=130?2:1});
         const B=chart(pts.map(priceOf),{x:-75,sp:82,w:54,d:58,unit:.62,id:"pr",lag:20,tone:i=>i===idx?(pts[i]<=75?"bad":"sun"):"acc"});
         return {B:[f,...B],L:[under(f,`작황 ${S.crop}%`),above(B[idx],`${pts[idx]}% → ${priceOf(pts[idx])}냥`,{tone:pts[idx]<=75?"bad":"sun"})],V:[[0,0,195]]};
       }},
      {n:"상평창 원리",k:"직접 해보기",h:"쌀 때 사 두고 비쌀 때 풀어요",legend:EX,
       b:`<p>고려와 조선의 <b>상평창</b>은 풍년에 쌀을 사서 쌓아 두고, 흉년에 싼값으로 풀어 물가를 안정시키는 창고였어요.</p>`,
       c:S=>ctl(picks("올해 날씨","wth",["대풍년(값 하락)","평년(안정)","큰 흉년(값 급등)"],S.wth))+`<p>${["풍년이라 쌀이 넘쳐요. 상평창이 쌀을 사들여 값 폭락을 막고 창고를 채워요.","평년이라 시장이 안정적이에요. 창고는 재고를 지키며 다음 해를 대비해요.","흉년이라 쌀값이 치솟아요. 상평창이 비축한 쌀을 풀어 값을 낮춰요."][S.wth]}</p>`,
       scene:S=>{
         const f=part("statecraft3Field","f0",-250,0,{crop:[2,1,3][S.wth]});
         const gr=part("statecraft3Granary","gr",0,0,{fill:[.9,.6,.25][S.wth],roof:["green","navy","sun"][S.wth]});
         const mk=part("crowd","mk",240,0,{w:116,d:94,h:44,n:7});
         const w1=link(f,gr), w2=link(gr,mk,{back:S.wth===0});
         return {B:[f,gr,mk],L:[under(f,["풍년 논밭","평년 논밭","흉년 논밭"][S.wth]),above(gr,["사들여 채움","재고 유지","풀어서 안정"][S.wth],{tone:["ok","mute","sun"][S.wth]}),under(mk,"백성·장터")],W:[{...w1,flow:S.wth===0?go2(1.4,"green",2):null},{...w2,flow:S.wth===1?null:go2(1.4,S.wth===0?"sun":"acc",2)}]};
       }},
      {n:"비축 한도",k:"직접 해보기",h:"얼마나 쌓아 둘지 슬라이더로 시험해요",
       b:`<p>10년 동안 풍년과 흉년이 번갈아 오는 모의실험이에요. 막대는 해마다의 <b>쌀값</b>이에요. 창고 크기를 키워 보세요.</p>`,
       c:S=>{ const a=sim10(S.cap); return ctl(range("창고 비축 한도","cap",S.cap,0,100,10,S.cap+"섬","창고 없음","100섬"))+`<p>최고가 <b>${a.hi}냥</b>, 최저가 <b>${a.lo}냥</b>으로 흔들림 폭이 <b>${a.span}냥</b>이에요. ${S.cap===0?"창고가 없어 흉년마다 값이 크게 뛰어요.":a.span<50?"비축이 넉넉해 10년 내내 쌀값이 아주 잔잔해요.":"창고를 더 키우면 흉년 고점이 더 낮아져요."}</p>`; },
       scene:S=>{
         const a=sim10(S.cap), ps=a.out.map(o=>o.p), mxI=ps.indexOf(a.hi);
         const B=chart(ps,{sp:54,w:40,d:58,unit:.82,id:"sp",lag:12,tone:i=>ps[i]>150?"bad":ps[i]<80?"teal":"acc"});
         return {B,L:[above(B[mxI],`${mxI+1}년째 최고 ${a.hi}냥`,{tone:a.hi>150?"bad":"ok"}),{id:"rg",x:0,y:75,z:0,dy:26,text:`10년 쌀값 폭 ${a.span}냥 (비축 ${S.cap}섬)`,tone:"sun"}],V:[[0,0,195]]};
       }},
      {n:"창고가 비면",k:"직접 해보기",h:"흉년이 연달아 오면 바닥이 나요",
       b:`<p>한 해 흉년은 버텨도 흉년이 연달아 오면 창고가 텅 비어요. 연속 흉년 횟수와 처음 비축량을 바꿔 보세요.</p>`,
       c:S=>{ const o=drought(S.badY,S.initS), hit=o.findIndex(x=>x.bad&&x.sup<95); return ctl(range("연속 흉년","badY",S.badY,1,4,1,S.badY+"년 연속","1년","4년")+range("처음 비축량","initS",S.initS,20,80,20,S.initS+"섬","20섬","80섬"))+`<p>${hit<0?"비축이 충분해 연속 흉년을 모두 버텼어요!":`<b>${hit+1}년째</b>에 창고가 바닥나 쌀값이 <b>${o[hit].p}냥</b>으로 뛰었어요.`}</p>`; },
       scene:S=>{
         const o=drought(S.badY,S.initS), endSt=o[S.badY-1].st;
         const gr=part("statecraft3Granary","gr",-230,0,{fill:endSt/80,st:endSt===0?"bad":"ok",roof:"navy"});
         const B=chart(o.map(x=>x.p),{x:-20,sp:105,w:66,d:62,unit:.85,id:"dr",lag:25,tone:i=>o[i].p>140?"bad":"acc"});
         return {B:[gr,...B],L:[under(gr,endSt?`남은 재고 ${endSt}섬`:"창고 바닥!",{tone:endSt?"mute":"bad"}),...B.map((b,i)=>i%2?under(b,`${i+1}년 ${o[i].p}냥`,{tone:o[i].p>140?"bad":"mute"}):above(b,`${i+1}년 ${o[i].p}냥`,{tone:o[i].p>140?"bad":""}))],V:[[85,0,190]]};
       }},
      {n:"관리와 손실",k:"직접 해보기",h:"오래 쌓아 두면 썩고 비용이 들어요",
       b:`<p>창고가 크면 좋지만 곡식은 오래 두면 썩거나 쥐가 먹어 줄어들어요. 보관 기간과 관리 상태를 바꿔 보세요.</p>`,
       c:S=>{ const lf=keepLeft(S.yrs,S.care); return ctl(range("보관 기간","yrs",S.yrs,1,5,1,S.yrs+"년","1년","5년")+picks("관리 상태","care",["잘 관리(연 5% 손실)","관리 부실(연 15% 손실)"],S.care))+`<p>100섬을 넣어 두면 ${S.yrs}년 뒤 <b>${lf}섬</b>만 남고 <b>${100-lf}섬</b>이 사라져요. ${S.care?"관리가 느슨하면 창고를 채워도 절반 가까이 잃을 수 있어요.":"잘 관리해도 손실이 생겨 묵은 곡식을 자주 갈아 줘야 해요."}</p>`; },
       scene:S=>{
         const lf=keepLeft(S.yrs,S.care), gr=part("statecraft3Granary","gr",-210,0,{fill:lf/100,st:lf<60?"bad":"ok"});
         const b1=part("bar","lf",30,0,{w:74,d:64,h:Math.max(10,lf*1.6),m:"green",grow:1});
         const b2=part("bar","ls",185,0,{w:74,d:64,h:Math.max(6,(100-lf)*1.6),m:"bad",grow:1});
         return {B:[gr,b1,b2],L:[under(gr,`보관 ${S.yrs}년`),above(b1,`남은 쌀 ${lf}섬`,{tone:"ok"}),above(b2,`손실 ${100-lf}섬`,{tone:"bad"})],V:[[30,0,175]]};
       }},
      {n:"사재기와 대응",k:"직접 해보기",h:"값이 오를 것 같으면 사재기가 생겨요",legend:EX,
       b:`<p>흉년 소문이 돌면 값을 올려 팔려는 <b>사재기</b>가 생겨요. 사재기는 흉년의 결과이자, 쌀값을 더 밀어 올리는 원인이 돼요.</p>`,
       c:S=>ctl(picks("상평창 대응","hoard",["창고 없음(사재기 확산)","넉넉히 풀기(기대 진정)"],S.hoard))+`<p>${S.hoard?"창고가 충분히 풀면 “값이 더 안 오르겠구나” 하고 사재기가 줄어 물가가 진정돼요.":"창고가 비어 있으면 사재기가 시장 물량을 더 줄여 쌀값이 두 배 넘게 뛰어요."}</p>`,
       scene:S=>{
         const gr=part("statecraft3Granary","gr",-220,0,{fill:S.hoard?.75:0,st:S.hoard?"ok":"bad"});
         const hd=part("safe","hd",0,0,{w:74,d:64,h:74,m:S.hoard?"off":"bad",icon:"lock"});
         const pr=part("bar","pr",220,0,{w:76,d:64,h:S.hoard?96:184,m:S.hoard?"green":"bad",grow:1});
         return {B:[gr,hd,pr],L:[under(gr,S.hoard?"상평창 방출":"창고 빔",{tone:S.hoard?"ok":"bad"}),above(hd,S.hoard?"사재기 진정":"사재기 창고",{tone:S.hoard?"mute":"bad"}),above(pr,S.hoard?"120냥":"230냥",{tone:S.hoard?"ok":"bad"})],W:[{...link(gr,pr,{turn:"y"}),flow:S.hoard?go2(1.5,"green",2):null}],V:[[220,0,195]]};
       }},
      {n:"오늘날 비축",k:"개념",h:"지금도 나라는 필수 물자를 비축해요",legend:EX,
       b:`<p>오늘날에도 정부는 쌀을 비축하는 양곡 관리 제도나 원유·원자재 비축 기지를 운영해요. 급격한 공급 충격에서 물가를 지키려는 생각은 상평창과 같아요.</p>`,
       r:`언제 얼마나 사고팔지 결정하기 어렵고 보관 비용이 드는 고민은 옛날이나 지금이나 비슷해요.`,
       scene:()=>{
         const oldG=part("statecraft3Granary","og",-190,0,{fill:.75,roof:"navy"}), tw=part("tower","nw",190,-50,{w:84,d:74,h:110,m:"acc"}), db=part("db","tk",190,85,{w:84,d:84,h:74,m:"teal"});
         return {B:[oldG,tw,db],L:[under(oldG,"옛 상평창"),above(tw,"오늘날 양곡 창고",{tone:"sun"}),under(db,"원유·물자 비축")],W:[link(oldG,tw,{at:0}),link(oldG,db,{at:0})]};
       }}
    ]
  };
})();

/* ═════════ 6. 환곡: 빌려주고 거두는 곡식 ═════════ */
const HWANGOK=(()=>{
  const BAD=[
    ["강제 배정","곡식이 필요 없는 집에도 억지로 빌려주고 가을에 모곡(이자)을 걷었어요."],
    ["반백(겨 섞기)","빌려줄 때 쌀에 겨나 모래를 섞어 주고, 가을에 갚을 때는 좋은 쌀로 받았어요."],
    ["허류(장부만 있음)","창고는 이미 비었는데 장부에만 곡식이 있는 척 적어 두고 이자만 걷었어요."],
    ["분석(값 조작)","쌀값이 쌀 때 돈으로 주고 비쌀 때 곡식으로 거두는 식으로 차액을 챙겼어요."]
  ];
  const FIX=[
    ["관청 직접 운영","관리가 맡는 기존 방식이에요. 감독이 느슨하면 부패가 쉽게 되살아났어요."],
    ["사창제(마을 자치)","흥선대원군 때 확대 시행했어요. 마을 사람이 창고를 직접 맡아 관아의 횡포를 줄였어요. 다만 지역 유력자의 남용을 막을 장치도 필요했어요."],
    ["세금과 구제 분리","굶주린 백성을 돕는 구제와 나라 재정 걷기를 따로 떼어, 목적이 섞이지 않게 하는 방향이에요."]
  ];
  const debt=(p0,ny)=>p0*Math.pow(1.1,ny);
  return {
    id:"hwangok",title:"환곡: 빌려주고 거두는 곡식",sub:"봄에 굶는 백성을 돕던 곡식 대출이, 어떻게 무거운 세금으로 바뀌었을까요?",
    legend:EX,key:"환곡 춘궁기 모곡 삼정의 문란 반백 허류 사창제 흥선대원군",
    init:()=>({step:0,loan:5,ir:10,tot:200,badK:0,p0:4,ny:5,fix:1}),
    goals:[["춘궁기 구제라는 출발",0],["모곡 10% 이자 계산",1],["구제가 재정 수단으로",2],["현장에서 벌어진 폐단",3],["연체 시 눈덩이 빚",4],["사창제 등 개혁 시도",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원래 목적","봄 구제 → 가을 상환",0]];
      if(s===1){ const interest=S.loan*S.ir/100; return [["모곡(이자)",num1(interest)+"섬",0],["가을에 갚을 쌀",num1(S.loan+interest)+"섬",1]]; }
      if(s===2) return [["관청 모곡 수입",num1(S.tot*.1)+"섬",1],["농민 이자 부담",num1(S.tot*.1)+"섬",1]];
      if(s===3) return [["폐단 유형",BAD[S.badK][0],1]];
      if(s===4){ const d=debt(S.p0,S.ny); return [[`${S.ny}년 뒤 빚`,num1(d)+"섬",d>=S.p0*1.5?1:0],["원금 대비",(d/S.p0).toFixed(2)+"배",0]]; }
      if(s===5) return [["개혁 방식",FIX[S.fix][0],1]];
      return [["교훈","원래 목적과 현장 감독",0]];
    },
    steps:[
      {n:"춘궁기 구제",k:"개념",h:"봄에 빌려주고 가을에 갚는 곡식이에요",
       b:`<p>가을 곡식이 떨어지고 보리는 아직 안 익은 봄을 <b>춘궁기</b>라고 해요. 이때 관아 창고에서 곡식을 빌려주고 추수 뒤에 갚게 한 제도가 <b>환곡</b>이에요.</p>`,
       scene:()=>{
         const sp=part("statecraft3Field","sp",-240,0,{w:94,d:82,crop:0}), gr=part("statecraft3Granary","gr",0,0,{fill:.7,roof:"green"}), au=part("statecraft3Field","au",240,0,{w:94,d:82,crop:2});
         return {B:[sp,gr,au],L:[under(sp,"봄(춘궁기)"),above(gr,"환곡 창고",{tone:"ok"}),under(au,"가을(추수)")],W:[{...link(gr,sp),flow:go2(1.6,"green",1)},{...link(au,gr),flow:go2(1.6,"sun",1)}]};
       }},
      {n:"모곡 계산",k:"직접 해보기",h:"빌린 곡식에 10% 이자가 붙었어요",legend:SIM,
       b:`<p>보관 중에 쥐가 먹거나 썩어 줄어드는 몫을 채우려고 10분의 1을 더 받았어요. 이걸 <b>모곡</b>이라고 해요. 빌린 양과 비율을 바꿔 셈해 보세요.</p>`,
       c:S=>{ const it=S.loan*S.ir/100; return ctl(range("봄에 빌린 쌀","loan",S.loan,2,10,1,S.loan+"섬","2섬","10섬")+range("모곡(이자) 비율","ir",S.ir,0,20,5,S.ir+"%","0%","20%"))+`<p>원금 ${S.loan}섬 + 모곡 <b>${num1(it)}섬</b> = 가을에 <b>${num1(S.loan+it)}섬</b>을 갚아요. ${S.ir===0?"이자 없이 빌린 만큼만 갚아요.":S.ir===10?"대표적인 10% 모곡 기준이에요.":"비율이 높아질수록 농민 부담이 크게 불어나요."}</p>`; },
       scene:S=>{
         const it=S.loan*S.ir/100, rc=part("statecraft3Goods","rc",-200,0,{kind:"rice",cnt:Math.min(5,Math.ceil(S.loan/2))});
         const b1=part("bar","p1",50,0,{w:74,d:64,h:S.loan*14,m:"acc",grow:1});
         const B=[rc,b1], L=[under(rc,`봄 대출 ${S.loan}섬`),under(b1,`합계 ${num1(S.loan+it)}섬`,{tone:"sun"})];
         if(it>0){ const b2=part("bar","p2",50,0,{z:S.loan*14,w:74,d:64,h:Math.max(8,it*14),m:S.ir>10?"bad":"sun",grow:1}); B.push(b2); L.push(above(b2,`모곡 +${num1(it)}섬`,{tone:S.ir>10?"bad":"sun"})); }
         return {B,L,V:[[50,0,185]]};
       }},
      {n:"나라의 수입",k:"직접 해보기",h:"모곡이 관청 살림을 채우는 돈줄이 됐어요",legend:SIM,
       b:`<p>조선 후기 나라 재정이 빠듯해지자, 관청들은 모곡을 운영비로 쓰기 시작했어요. 더 많이 걷으려고 곡식을 억지로 많이 배정하기도 했어요.</p>`,
       c:S=>ctl(range("관청이 배정한 총 곡식(예시)","tot",S.tot,100,500,50,S.tot+"섬","100섬","500섬"))+`<p>모곡 10%만 잡아도 관청 수입은 <b>${num1(S.tot*.1)}섬</b>으로 늘어요. 그만큼 백성이 갚아야 할 이자 짐도 <b>${num1(S.tot*.1)}섬</b>으로 커져요.</p>`,
       r:`구제 제도였던 환곡이 세금처럼 변해, 조선 후기 삼정의 문란 가운데 하나로 꼽혀요.`,
       scene:S=>{
         const gr=part("statecraft3Granary","gr",-220,0,{fill:.8,roof:S.tot>=350?"bad":"sun"});
         const cr=part("crowd","cr",0,0,{w:116,d:92,h:44,n:8});
         const b=part("bar","rv",220,0,{w:76,d:64,h:S.tot*.34,m:S.tot>=350?"bad":"sun",grow:1});
         return {B:[gr,cr,b],L:[under(gr,`배정 ${S.tot}섬`),under(cr,"마을 농민"),above(b,`모곡 ${num1(S.tot*.1)}섬`,{tone:S.tot>=350?"bad":"sun"})],W:[{...link(gr,cr),flow:go2(1.4,S.tot>=350?"bad":"sun",S.tot>=350?3:1)},{...link(cr,b),flow:go2(1.4,"acc",1)}],V:[[220,0,185]]};
       }},
      {n:"현장의 폐단",k:"직접 해보기",h:"장부 속 곡식과 쭉정이가 백성을 울렸어요",
       b:`<p>감독이 무너지자 환곡은 여러 폐단을 낳았어요. 네 가지 사례를 눌러 현장에서 어떤 일이 벌어졌는지 보세요.</p>`,
       c:S=>ctl(picks("폐단 고르기","badK",BAD.map(b=>b[0]),S.badK))+`<p>${BAD[S.badK][1]}</p>`,
       scene:S=>{
         const gr=part("statecraft3Granary","gr",-190,0,{fill:S.badK===2?0:.5,st:S.badK===2?"bad":"busy"});
         const mid=S.badK===0?part("statecraft3Goods","bd",30,0,{kind:"rice",cnt:5,st:"bad"})
           :S.badK===1?part("statecraft3Goods","bd",30,0,{kind:"rice",cnt:3,st:"bad"})
           :S.badK===2?part("drawers","bd",30,0,{w:102,d:58,h:98,open:3})
           :part("statecraft3Goods","bd",30,0,{kind:"coin",cnt:4});
         const p=part("person","fm",230,0,{m:"bad"});
         return {B:[gr,mid,p],L:[under(gr,S.badK===2?"텅 빈 창고":"관아 창고",{tone:S.badK===2?"bad":"mute"}),above(mid,BAD[S.badK][0],{tone:"bad"}),under(p,"피해 본 농민")],W:[{...link(gr,mid),flow:go2(1.5,"bad",1)},link(mid,p)]};
       }},
      {n:"쌓이는 빚",k:"직접 해보기",h:"한 해 못 갚으면 빚이 눈덩이처럼 커져요",legend:SIM,
       b:`<p>흉년으로 제때 못 갚으면 원금과 이자가 합쳐져 다음 해 빚이 되고, 거기에 또 연 10% 이자가 붙는다고 해봐요.</p>`,
       c:S=>{ const d=debt(S.p0,S.ny); return ctl(range("처음 빌린 쌀","p0",S.p0,2,6,1,S.p0+"섬","2섬","6섬")+range("못 갚은 해","ny",S.ny,1,8,1,S.ny+"년","1년","8년"))+`<p>${S.ny}년 뒤 빚은 <b>${num1(d)}섬</b>으로 처음의 <b>${(d/S.p0).toFixed(2)}배</b>가 돼요. ${S.ny>=7?"원금의 두 배 가까이로 불어나 갚기 막막해요.":"해가 갈수록 이자에 이자가 붙어 가파르게 커져요."}</p>`; },
       scene:S=>{
         const v=seq(8,i=>debt(S.p0,i+1)), mx=Math.max(...v);
         const B=chart(v,{sp:66,w:46,d:58,unit:165/mx,id:"db",lag:18,tone:i=>i+1===S.ny?"bad":i+1<S.ny?"sun":"acc"});
         return {B,L:[above(B[S.ny-1],`${S.ny}년째 ${num1(v[S.ny-1])}섬`,{tone:"bad"}),under(B[0],`1년 ${num1(v[0])}섬`,{tone:"mute"})],V:[[0,0,185]]};
       }},
      {n:"고치려는 시도",k:"직접 해보기",h:"마을이 직접 맡는 사창제를 시도했어요",
       b:`<p>환곡의 폐단이 커지자 여러 개혁안이 나왔어요. 관청 대신 마을이 직접 창고를 관리하는 <b>사창제</b> 등 세 가지 길을 비교해 보세요.</p>`,
       c:S=>ctl(picks("개혁 방식","fix",FIX.map(f=>f[0]),S.fix))+`<p>${FIX[S.fix][1]}</p>`,
       scene:S=>{
         const a=part("tower","a0",-210,0,{w:84,d:74,h:108,m:S.fix===0?"bad":"steel"});
         const b=part("statecraft3Granary","b0",0,0,{fill:.75,roof:S.fix===1?"green":"navy"});
         const c=part("safe","c0",210,0,{w:76,d:66,h:76,icon:"check",m:S.fix===2?"acc":"steel"});
         return {B:[a,b,c],L:[above(a,"관청 운영",{tone:S.fix===0?"bad":"mute"}),under(b,"사창제(마을 자치)",{tone:S.fix===1?"ok":"mute"}),above(c,"구제·세금 분리",{tone:S.fix===2?"sun":"mute"})]};
       }},
      {n:"뜻의 변질",k:"개념",h:"목적이 바뀌면 좋은 제도도 짐이 돼요",
       b:`<p>환곡은 굶주리는 백성을 돕는 좋은 뜻으로 출발했어요. 하지만 재정을 채우는 수단으로 목적이 바뀌고 감독이 사라지자, 가장 무거운 짐이 되고 말았어요.</p>`,
       r:`제도를 볼 때는 ‘원래 의도’뿐 아니라 ‘현장에서 누가 이익을 얻고 누가 감독하는지’ 함께 살펴야 해요.`,
       scene:()=>{
         const g1=part("statecraft3Granary","g1",-220,0,{fill:.75,roof:"green"}), hb=part("hub","hb",0,0,{m:"sun",icon:"split"}), g2=part("statecraft3Granary","g2",220,0,{fill:.2,st:"bad",roof:"bad"});
         return {B:[g1,hb,g2],L:[above(g1,"원래 뜻: 봄 구제",{tone:"ok"}),above(hb,"목적 변질·감독 부재",{tone:"sun"}),under(g2,"결과: 무거운 세금",{tone:"bad"})],W:[{...link(g1,hb),flow:go2(1.6,"green",1)},{...link(hb,g2),flow:go2(1.6,"bad",1)}]};
       }}
    ]
  };
})();
