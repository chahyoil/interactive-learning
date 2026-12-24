"use strict";
/* ═════════ 3장 바깥 세계와 오르내림: 새 부품 ═════════ */
ART.macro3Coin=(w,d,h,o)=>{
  const m=mat(o,"sun"), n=Math.max(1,Math.min(8,Math.round(o.cnt??4))), r=Math.min(w,d)*.42;
  const step=Math.min(11,(h-10)/Math.max(n,5)), x=w/2, y=d/2;
  let s=disc(x,y,0,r*1.05,"rgba(20,30,50,.15)",NOL);
  for(let i=0;i<n;i++) s+=cyl(x,y,i*step+1,r,step-1.5,m);
  const top=n*step;
  s+=disc(x,y,top,r*.72,"rgba(255,255,255,.22)",NOL);
  const dark=m===MAT.acc||m===MAT.navy||m===MAT.bad||m===MAT.violet;
  if(o.sym) s+=word(o.sym,"T",x,y,top,o.fs||22,dark?"#fff":"#23211d");
  return s;
};
SIZE.macro3Coin=[78,78,96];

ART.macro3Ship=(w,d,h,o)=>{
  const m=mat(o,"navy"), cnt=Math.max(0,Math.min(6,Math.round(o.cnt??4)));
  const cols=["sun","acc","green","bad","teal","violet"], bx=w-24, y0=8, y1=d-8, ym=d/2;
  let s=onT(0,0,w,d,0,"rgba(120,180,225,.26)",NOL);
  s+=cube(10,y0,2,bx-10,y1-y0,24,m)+onF(10,2,bx-10,7,y1,"#b4412f");
  s+=pg([[bx,y0,26],[w,ym,26],[bx,y1,26]],m[0])+pg([[bx,y1,26],[w,ym,26],[w,ym,2],[bx,y1,2]],m[1])+pg([[w,ym,26],[bx,y0,26],[bx,y0,2],[w,ym,2]],m[2]);
  s+=cube(14,y0+5,26,22,y1-y0-10,40,MAT.white)+onF(17,50,16,8,y1-5,"#16203a")+cyl(21,ym,66,4.5,12,MAT.bad);
  for(let i=0;i<cnt;i++){
    const col=i%2, row=Math.floor(i/2), cx=42+col*31, cz=26+row*16;
    s+=cube(cx,y0+6,cz,28,y1-y0-12,14,MAT[o.cargo||cols[i%cols.length]]);
  }
  return s;
};
SIZE.macro3Ship=[132,68,86];

ART.macro3Scale=(w,d,h,o)=>{
  const tilt=Math.max(-1,Math.min(1,o.tilt||0)), xm=w/2, ym=d/2;
  const z0=h*.84, zL=z0+tilt*15, zR=z0-tilt*15, lx=w*.15, rx=w*.85;
  let s=cube(w*.28,d*.22,0,w*.44,d*.56,12,mat(o,"navy"))+cyl(xm,ym,12,5.5,z0-12,MAT.steel);
  s+=line([[lx,ym,zL],[rx,ym,zR]],"#23211d",5.5)+line([[lx,ym,zL],[rx,ym,zR]],"#dfe6ee",2.2);
  s+=disc(xm,ym,z0+2,7,"var(--sun)");
  const pan=(px,pz,cm,sym)=>{
    const py=pz-36;
    let t=line([[px,ym,pz],[px-11,ym,py+4]],"#5b6c8a",1.5)+line([[px,ym,pz],[px+11,ym,py+4]],"#5b6c8a",1.5);
    t+=cyl(px,ym,py,16,4,MAT.steel)+cyl(px,ym,py+4,11,13,MAT[cm]);
    if(sym) t+=word(sym,"T",px,ym,py+17,13,cm==="acc"||cm==="navy"||cm==="bad"?"#fff":"#23211d");
    return t;
  };
  return s+pan(lx,zL,o.lm||"acc",o.ltxt)+pan(rx,zR,o.rm||"sun",o.rtxt);
};
SIZE.macro3Scale=[126,76,112];

/* ═════════ 1. 환율은 두 나라 돈의 값 ═════════ */
const FX=(()=>{
  const DIR=[
    ["1,100원 (하락)",1100,-0.65,"1달러를 사는 데 200원 덜 들어요. <b>원화 가치가 올라갔어요</b>(평가절상)."],
    ["1,300원 (기준)",1300,0,"1달러와 1,300원이 맞바뀌는 기준 상태예요."],
    ["1,500원 (상승)",1500,0.65,"1달러를 사는 데 200원 더 들어요. <b>원화 가치가 내려갔어요</b>(평가절하)."]
  ];
  const WHY=[
    ["해외 여행",1,"달러 수요 ↑","보리나라 여행객이 원화를 내고 <b>달러를 사요</b>. 달러 수요가 늘어 환율이 오르는 힘이 생겨요."],
    ["원유 수입",1,"달러 수요 ↑","정유사가 기름값을 내려고 <b>달러를 사요</b>. 수입이 늘면 달러를 찾는 사람이 많아져요."],
    ["외국인 관광",0,"달러 공급 ↑","외국인 손님이 달러를 내고 <b>원화로 바꿔요</b>. 시장에 달러가 풀려 환율이 내리는 힘이 생겨요."],
    ["자동차 수출",0,"달러 공급 ↑","수출 기업이 벌어 온 달러를 <b>원화로 바꿔요</b>. 달러 공급이 늘어 환율이 내리기 쉬워요."]
  ];
  const SYS=[
    ["변동환율제",[0.45,0.72,0.34,0.82,0.52,0.28,0.66],"시장의 수요와 공급에 맡겨요. 경제 충격을 환율이 흡수하지만, 오르내림이 커질 수 있어요."],
    ["고정환율제",[0.5,0.5,0.5,0.5,0.5,0.5,0.5],"정부가 특정 환율로 묶어 둬요. 무역 가격을 예측하기 좋지만, 외환을 많이 쌓아 둬야 해요."],
    ["관리변동제",[0.48,0.56,0.44,0.6,0.52,0.46,0.55],"평소엔 시장에 맡기되, 환율이 갑자기 너무 흔들릴 때만 중앙은행이 나서서 속도를 줄여요."]
  ];
  const eq=S=>1300+(S.dem-S.sup)*60;
  return {
    id:"exchange",title:"환율은 두 나라 돈의 값",sub:"다른 나라 돈을 바꿀 때 매기는 가격표를 읽어 봐요.",
    legend:EX,key:"환율 달러 원화 평가절상 평가절하 수요 공급 변동환율제 고정환율제",
    init:()=>({step:0,rate:1300,usd:100,dir:1,why:0,dem:3,sup:3,sys:0}),
    goals:[["환율 읽는 법",0],["달러를 원화로 계산하기",1],["올랐다·내렸다의 뜻",2],["외국 돈이 필요한 때",3],["수요와 공급이 만드는 환율",4],["환율 제도와 원리",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["환율","1달러 = 1,300원",1]];
      if(s===1) return [["환율",`1달러 = ${num(S.rate)}원`,0],["원화 금액",num(S.usd*S.rate)+"원",1]];
      if(s===2) return [["환율",num(DIR[S.dir][1])+"원",0],["원화 가치",["올라감","기준","내려감"][S.dir],1]];
      if(s===3) return [["시장 변화",WHY[S.why][2],1],["환율 압력",WHY[S.why][1]?"상승 쪽":"하락 쪽",0]];
      if(s===4) return [["균형 환율",num(eq(S))+"원",1],["힘겨루기",S.dem>S.sup?"수요 우세":S.dem<S.sup?"공급 우세":"균형",0]];
      if(s===5) return [["제도",SYS[S.sys][0],1],["환율 변동",["큼","거의 없음","보통"][S.sys],0]];
      return [["이 레슨의 목적","원리 이해",1]];
    },
    steps:[
      {n:"환율 읽기",k:"개념",h:"돈에도 가격표가 붙어요",
       b:`<p>시장에서 사과 한 알에 1,500원 하듯, 외국 돈에도 가격표가 있어요. 두 나라 돈의 교환 비율을 <b>환율</b>이라고 해요.</p><p>‘1달러 = 1,300원’은 미국 1달러를 사려면 보리나라 돈 1,300원을 내야 한다는 뜻이에요.</p>`,
       r:`보통 외국 돈 1단위를 기준으로 우리 돈이 얼마인지 적어요. 나라마다 표시하는 기준이 다를 때도 있어요.`,
       scene:()=>{
         const u=part("macro3Coin","usd",-210,0,{cnt:2,sym:"$",m:"green"}), h=part("hub","mkt",0,0,{icon:"loop",m:"acc"}), k=part("macro3Coin","krw",210,0,{cnt:6,sym:"₩",m:"sun"});
         return {B:[u,h,k],L:[above(u,"1달러",{tone:"ok"}),under(h,"외환시장"),above(k,"1,300원",{tone:"sun"})],W:[{...link(u,h),flow:go2(1.8,"green",1)},{...link(h,k),flow:go2(1.8,"sun",2)}]};
       }},
      {n:"환율 계산",k:"직접 해보기",h:"달러를 원화로 바꿔 봐요",legend:SIM,
       b:`<p>환율과 달러 금액을 곱하면 원화가 나와요. 직접 계산해 봐요.</p>`,
       c:S=>ctl(range("1달러 환율","rate",S.rate,1000,1600,50,num(S.rate)+"원","1,000원","1,600원")+pickN("바꿀 금액","usd",[10,50,100,200],S.usd,"달러"))+`<p>${S.usd}달러 × ${num(S.rate)}원 = <b>${num(S.usd*S.rate)}원</b>이에요. ${S.rate>1300?"기준보다 더 들어요.":S.rate<1300?"기준보다 덜 들어요.":"기준 환율이에요."}</p>`,
       r:`원화를 달러로 바꿀 때는 환율로 나눠요. 13만 원 ÷ 1,300원 = 100달러예요.`,
       scene:S=>{
         const uc=S.usd<=10?1:S.usd<=50?3:S.usd<=100?5:7, kc=Math.min(8,Math.max(1,Math.round(S.usd*S.rate/40000)));
         const u=part("macro3Coin","usd",-210,0,{cnt:uc,sym:"$",m:"green"}), k=part("macro3Coin","krw",0,0,{cnt:kc,sym:"₩",m:"sun"}), b=part("bar","amt",210,0,{h:16+S.usd*S.rate/2000,m:"acc",grow:1});
         return {B:[u,k,b],L:[under(u,`${S.usd}달러`),above(k,`× ${num(S.rate)}원`,{tone:"sun"}),above(b,`${num(S.usd*S.rate)}원`)],W:[{...link(u,k),flow:go2(1.6,"green",1)},{...link(k,b),arrow:1}],V:[[210,0,185]]};
       }},
      {n:"오르내림",k:"직접 해보기",h:"환율이 오르면 원화 값은 내려가요",
       b:`<p>환율 숫자가 커졌다고 우리 돈 가치가 오른 게 아니에요. 달러를 사려면 원화를 <b>더 많이</b> 내야 하니까요.</p>`,
       c:S=>ctl(picks("1달러 환율","dir",DIR.map(d=>d[0]),S.dir))+`<p>${DIR[S.dir][3]}</p>`,
       r:`‘환율 상승 = 원화 약세’, ‘환율 하락 = 원화 강세’로 짝지어 기억하면 뉴스가 잘 읽혀요.`,
       scene:S=>{
         const d=DIR[S.dir], sc=part("macro3Scale","sc",0,0,{tilt:d[2],lm:"green",rm:"sun",ltxt:"$",rtxt:"₩"}), u=part("macro3Coin","usd",-220,0,{cnt:3,sym:"$",m:"green"}), k=part("macro3Coin","krw",220,0,{cnt:[3,5,7][S.dir],sym:"₩",m:S.dir===2?"bad":S.dir===0?"acc":"sun"});
         return {B:[u,sc,k],L:[under(u,"달러 값 "+["하락","기준","상승"][S.dir],{tone:S.dir===2?"bad":"mute"}),above(sc,num(d[1])+"원",{tone:"sun"}),under(k,"원화 가치 "+["상승","기준","하락"][S.dir],{tone:S.dir===0?"ok":S.dir===2?"bad":"mute"})],W:[link(u,sc),link(sc,k)]};
       }},
      {n:"외국 돈 수요",k:"직접 해보기",h:"외국 돈은 언제 필요할까요?",
       b:`<p>외환시장에는 달러를 <b>사려는 사람</b>과 <b>팔려는 사람</b>이 모여서 돈을 바꿔요. 상황마다 흐름이 반대예요.</p>`,
       c:S=>ctl(picks("상황 고르기","why",WHY.map(w=>w[0]),S.why))+`<p>${WHY[S.why][3]}</p>`,
       r:`해외 주식·채권 투자나 유학 송금도 달러 수요를 늘리고, 외국인의 국내 투자는 달러 공급을 늘려요.`,
       scene:S=>{
         const isDem=WHY[S.why][1], a=S.why===0||S.why===2?part("crowd","src",-220,0,{n:6}):part("macro3Ship","src",-220,0,{cnt:4,m:isDem?"navy":"acc"});
         const h=part("hub","mkt",0,0,{icon:"loop",m:"acc"}), g=part("globe","gl",220,0);
         return {B:[a,h,g],L:[under(a,WHY[S.why][0]),above(h,WHY[S.why][2],{tone:isDem?"bad":"ok"}),under(g,"외국 (달러)")],W:[{...link(a,h,{back:!isDem}),flow:go2(1.6,isDem?"sun":"green",2)},{...link(h,g,{back:!isDem}),flow:go2(1.6,isDem?"sun":"green",2)}]};
       }},
      {n:"수요와 공급",k:"직접 해보기",h:"사는 힘과 파는 힘이 환율을 정해요",legend:SIM,
       b:`<p>달러를 사려는 힘(수요)과 팔려는 힘(공급)이 만나는 곳에서 환율이 정해져요. 두 힘을 조절해 봐요.</p>`,
       c:S=>ctl(range("달러 사려는 힘(수요)","dem",S.dem,1,5,1,S.dem+"단계","약함","강함")+range("달러 팔려는 힘(공급)","sup",S.sup,1,5,1,S.sup+"단계","약함","강함"))+`<p>균형 환율은 <b>${num(eq(S))}원</b>이에요. ${S.dem>S.sup?"달러를 찾는 사람이 많아 값이 올라갔어요.":S.dem<S.sup?"시장에 달러가 넉넉해 값이 내려갔어요.":"두 힘이 맞서 기준 환율을 지켜요."}</p>`,
       scene:S=>{
         const bd=part("bar","dem",-210,0,{h:24+S.dem*28,m:"bad",grow:1}), sc=part("macro3Scale","sc",0,0,{tilt:(S.sup-S.dem)/4,lm:"bad",rm:"green",ltxt:"수",rtxt:"공"}), bs=part("bar","sup",210,0,{h:24+S.sup*28,m:"green",grow:1});
         return {B:[bd,sc,bs],L:[above(bd,`수요 ${S.dem}`,{tone:"bad"}),under(sc,`1달러 = ${num(eq(S))}원`,{tone:"sun"}),above(bs,`공급 ${S.sup}`,{tone:"ok"})],W:[link(bd,sc),link(sc,bs)],V:[[210,0,180],[-210,0,180]]};
       }},
      {n:"환율 제도",k:"직접 해보기",h:"시장에 맡길까, 묶어 둘까?",
       b:`<p>나라마다 환율을 다루는 규칙이 달라요. 제도에 따라 환율 그래프 모양과 중앙은행의 역할이 바뀌어요.</p>`,
       c:S=>ctl(picks("환율 제도","sys",SYS.map(x=>x[0]),S.sys))+`<p>${SYS[S.sys][2]}</p>`,
       r:`한국과 미국, 일본 등 많은 나라는 변동환율제를 쓰며, 홍콩처럼 자국 돈을 달러에 묶어 두는 곳도 있어요.`,
       scene:S=>{
         const mon=part("monitor","mon",-160,0,{data:SYS[S.sys][1],st:S.sys===0?"busy":"ok"}), sf=part("safe","sf",70,0,{m:S.sys===1?"sun":S.sys===2?"acc":"off",icon:"shield"}), g=part("globe","gl",250,0);
         return {B:[mon,sf,g],L:[above(mon,SYS[S.sys][0],{tone:"sun"}),under(sf,S.sys===0?"개입 안 함":S.sys===1?"고정 유지용 금고":"급변할 때만 개입",{tone:S.sys?"":"mute"}),above(g,"세계 시장",{tone:"mute"})],W:[link(mon,sf),link(sf,g)]};
       }},
      {n:"원리만 보기",k:"개념",h:"단기 환율은 맞히기 어려워요",
       b:`<p>환율은 무역, 금리, 물가, 세계 경기, 사람들의 불안 심리까지 수십 가지가 한꺼번에 흔들어요. 그래서 다음 달 환율을 정확히 맞히기는 전문가도 어려워요.</p><p>이 장은 환율 투자나 매매를 권하려는 게 아니라, <b>경제 뉴스를 읽는 원리</b>를 익히는 시간이에요.</p>`,
       r:`환율이 움직이는 방향과 이유를 이해해 두면, 해외 직구나 여행, 물가 뉴스를 훨씬 차분하게 읽을 수 있어요.`,
       scene:()=>{
         const h=part("hub","mkt",0,0,{icon:"globe",m:"sun"});
         const a=part("macro3Ship","tr",-210,-120,{cnt:3}), b=part("tower","rt",210,-120,{h:100,m:"acc"}), c=part("crowd","ps",-210,120,{w:110,d:90,n:5}), d=part("globe","gl",210,120,{w:78,d:78,h:100});
         return {B:[a,b,h,c,d],L:[above(a,"무역",{tone:"mute"}),above(b,"금리",{tone:"mute"}),above(h,"환율",{tone:"sun"}),under(c,"심리"),under(d,"세계 경기")],W:[link(a,h),link(b,h),link(c,h),link(d,h)]};
       }}
    ]
  };
})();

/* ═════════ 2. 환율이 물가에 닿는 길 ═════════ */
const IMPORT=(()=>{
  const MATS=[["원유(기름)",0.4,"운송비·전기요금","기름값이 오르면 트럭 운송비와 공장 전기료가 함께 올라 생활 물가 전반을 밀어요."],["밀가루(곡물)",0.25,"빵·라면 값","수입 밀가루가 비싸지면 빵과 면을 만드는 원가가 올라 밥상 물가에 닿아요."]];
  const FIRMS=[
    ["자동차 수출 기업",u=>u?"같은 1만 달러를 팔아도 원화 매출이 15% 늘어나 유리해요.":"같은 1만 달러를 팔아도 손에 쥐는 원화가 15% 줄어 부담이에요.",u=>u?1:-1],
    ["밀가루 수입 기업",u=>u?"같은 양을 들여와도 원화 결제액이 15% 늘어 원가 부담이 커져요.":"같은 양을 더 싼 원화로 들여올 수 있어 원가 부담이 줄어요.",u=>u?-1:1],
    ["부품 수입·수출 기업",u=>u?"수출 매출은 늘지만 수입 부품값도 함께 올라 이득이 일부 상쇄돼요.":"수출 매출은 줄지만 수입 부품값도 싸져 충격이 일부 덜어져요.",()=>0]
  ];
  return {
    id:"fx-prices",title:"환율이 물가에 닿는 길",sub:"환율이 움직이면 수입품 가격, 여행 경비, 기업 손익이 함께 바뀌어요.",
    legend:SIM,key:"수입 물가 원유 밀가루 수출 기업 수입 기업 여행 경비 금리차 외환 보유액",
    init:()=>({step:0,fx:1300,usd:100,mat:0,chg:10,up:0,firm:0,tfx:1300,bud:1000,kr:3,ur:3,shock:10}),
    goals:[["환율과 수입품 가격",0],["기름·밀가루가 물가로",1],["수출·수입 기업의 손익",2],["여행 경비와 금리 연결",3],["외환 보유액의 쓰임",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원화 가격",num(S.usd*S.fx)+"원",1],["기준 대비",(S.fx>=1300?"+":"")+num(S.usd*(S.fx-1300))+"원",0]];
      if(s===1){ const f=Math.round(S.chg*MATS[S.mat][1]*10)/10; return [["수입 원가",(S.chg>=0?"+":"")+S.chg+"%",0],["최종 가격 영향",(f>=0?"+":"")+f+"%",1]]; }
      if(s===2){ const v=FIRMS[S.firm][2](!S.up); return [["환율",S.up?"하락 (-15%)":"상승 (+15%)",0],["기업 영향",v>0?"유리해요":v<0?"부담 커짐":"서로 상쇄",1]]; }
      if(s===3) return [["필요한 원화",num(S.bud*S.tfx)+"원",1],["1,300원 대비",(S.tfx>=1300?"+":"")+num(S.bud*(S.tfx-1300))+"원",0]];
      if(s===4){ const g=S.kr-S.ur; return [["금리 차이",(g>=0?"+":"")+g.toFixed(1)+"%p",0],["환율 압력",g<0?"상승 쪽":g>0?"하락 쪽":"중립",1]]; }
      if(s===5) return [["외환 보유액","비상용 달러 금고",1]];
      return [["수입 물가",(S.shock>=0?"+":"")+(S.shock*0.35).toFixed(1)+"%",1],["수출 매출",(S.shock>=0?"+":"")+S.shock+"%",0]];
    },
    steps:[
      {n:"수입품 값",k:"직접 해보기",h:"달러 값은 같은데 비싸져요",
       b:`<p>외국 운동화의 현지 달러 가격은 같은데, 환율이 오르면 원화 가격표가 올라가요.</p>`,
       c:S=>{ const d=S.usd*(S.fx-1300); return ctl(range("1달러 환율","fx",S.fx,1000,1600,50,num(S.fx)+"원","1,000원","1,600원")+pickN("수입 원가","usd",[50,100,200],S.usd,"달러"))+`<p>원화 값은 <b>${num(S.usd*S.fx)}원</b>이에요. 기준보다 ${d>0?`<b>${num(d)}원 비싸졌어요.</b>`:d<0?`<b>${num(-d)}원 싸졌어요.</b>`:"변화가 없어요."}</p>`; },
       r:`환율 때문에 수입품 원화 값이 오르는 걸 수입 물가 상승이라 해요.`,
       scene:S=>{
         const sh=part("macro3Ship","sh",-220,0,{cnt:4}), pk=part("pack","pk",0,0,{w:58,d:50,h:42,m:"sun",text:`$${S.usd}`,fs:17}), br=part("bar","pr",210,0,{h:14+S.usd*S.fx/2000,m:S.fx>1300?"bad":S.fx<1300?"green":"acc",grow:1});
         return {B:[sh,pk,br],L:[under(sh,"수입"),above(pk,`현지 $${S.usd}`,{tone:"sun"}),above(br,`${num(S.usd*S.fx)}원`,{tone:S.fx>1300?"bad":"ok"})],W:[{...link(sh,pk),flow:go2(1.8)},{...link(pk,br),arrow:1}],V:[[210,0,185]]};
       }},
      {n:"원재료 파급",k:"직접 해보기",h:"기름과 밀가루가 밥상 물가를 밀어요",legend:"원재료 비중을 단순화한 예시 모형이에요.",
       b:`<p>원유나 밀가루처럼 거의 전량을 수입하는 재료는 환율이 오르면 곧장 비싸져요. 이 부담이 가공과 운송을 거쳐 소비자 물가로 번져요.</p>`,
       c:S=>{ const m=MATS[S.mat], eff=Math.round(S.chg*m[1]*10)/10; return ctl(picks("수입 원재료","mat",MATS.map(x=>x[0]),S.mat)+range("환율 변동률","chg",S.chg,-20,30,5,(S.chg>=0?"+":"")+S.chg+"%","-20%","+30%"))+`<p>${m[2]}이 약 <b>${eff>=0?"+":""}${eff}%</b> 움직여요. ${m[3]}</p>`; },
       scene:S=>{
         const hot=S.chg>0, sh=part("macro3Ship","sh",-230,0,{cnt:5,m:hot?"bad":"navy"}), bl=part("belt","bl",0,0,{w:150,d:56,h:34}), pk=part("pack","out",220,0,{w:58,d:52,h:46,m:hot?"bad":S.chg<0?"green":"sun"});
         const eff=Math.round(S.chg*MATS[S.mat][1]*10)/10;
         return {B:[sh,bl,pk],L:[under(sh,MATS[S.mat][0]),above(bl,"가공 · 운송",{tone:"mute"}),above(pk,`${MATS[S.mat][2]} ${eff>=0?"+":""}${eff}%`,{tone:hot?"bad":S.chg<0?"ok":"sun"})],W:[{...link(sh,bl),flow:go2(1.6,hot?"bad":"sun",2)},{...link(bl,pk),flow:go2(1.6,hot?"bad":"green",2)}]};
       }},
      {n:"수출 vs 수입",k:"직접 해보기",h:"환율이 오르면 누가 웃을까요?",legend:EX,
       b:`<p>환율이 변하면 수출 회사와 수입 회사의 손익이 서로 반대로 움직여요.</p>`,
       c:S=>ctl(picks("환율 변화","up",["환율 상승 (+15%)","환율 하락 (-15%)"],S.up)+picks("기업 종류","firm",FIRMS.map(f=>f[0]),S.firm))+`<p>${FIRMS[S.firm][1](!S.up)}</p>`,
       r:`부품을 수입해 수출하는 기업은 득실이 서로 상쇄되기도 해요.`,
       scene:S=>{
         const v=FIRMS[S.firm][2](!S.up), isExp=S.firm===0, tw=part("tower","fm",-210,0,{m:v>0?"green":v<0?"bad":"sun"}), sh=part("macro3Ship","sh",10,0,{cnt:4,m:"acc"}), g=part("globe","gl",220,0);
         return {B:[tw,sh,g],L:[under(tw,FIRMS[S.firm][0]),above(sh,v>0?"이익 증가":v<0?"비용 부담":"효과 상쇄",{tone:v>0?"ok":v<0?"bad":"sun"}),under(g,"해외 시장")],W:[{...link(tw,sh,{back:S.firm===1}),flow:go2(1.6,v<0?"bad":"green",2)},{...link(sh,g,{back:S.firm===1}),flow:go2(1.6,isExp?"sun":"acc",2)}]};
       }},
      {n:"여행 경비",k:"직접 해보기",h:"해외 여행비도 환율이 바꿔요",
       b:`<p>해외에서 쓸 달러 예산은 똑같은데 환율에 따라 준비할 원화가 크게 달라져요. 반대로 외국인 관광객의 마음도 달라져요.</p>`,
       c:S=>{ const d=S.bud*(S.tfx-1300); return ctl(range("1달러 환율","tfx",S.tfx,1000,1600,50,num(S.tfx)+"원","1,000원","1,600원")+pickN("현지 예산","bud",[500,1000,2000],S.bud,"달러"))+`<p>필요한 원화는 <b>${num(S.bud*S.tfx)}원</b>이에요. ${d>0?`해외여행은 ${num(d)}원 더 들지만, 외국인에겐 보리나라 여행이 싸져요.`:d<0?`해외여행이 ${num(-d)}원 싸져 출국 수요가 늘기 쉬워요.`:"기준 환율이라 예산 변화가 없어요."}</p>`; },
       scene:S=>{
         const cr=part("crowd","tr",-210,0,{n:6}), co=part("macro3Coin","ex",0,0,{cnt:Math.min(8,Math.max(1,Math.round(S.bud*S.tfx/400000))),sym:"₩",m:S.tfx>1300?"bad":"sun"}), g=part("globe","gl",210,0);
         return {B:[cr,co,g],L:[under(cr,"여행객"),above(co,`${num(S.bud*S.tfx)}원`,{tone:S.tfx>1300?"bad":"sun"}),under(g,`예산 $${num(S.bud)}`)],W:[{...link(cr,co),flow:go2(1.6)},{...link(co,g),flow:go2(1.6,"green",1)}]};
       }},
      {n:"금리와 환율",k:"직접 해보기",h:"이자가 높은 나라로 돈이 흘러요",
       b:`<p>이자가 높은 나라로 자금이 옮겨 가는 경향이 있어요. 두 금리를 바꿔 봐요.</p>`,
       c:S=>{ const g=S.kr-S.ur, fx=Math.round(1300-g*45); return ctl(range("보리나라 금리","kr",S.kr,1,6,0.5,S.kr.toFixed(1)+"%","1%","6%")+range("외국 금리","ur",S.ur,1,6,0.5,S.ur.toFixed(1)+"%","1%","6%"))+`<p>${g<0?`외국이 ${(-g).toFixed(1)}%p 높아 환율 상승 압력(약 <b>${num(fx)}원</b>)이 생겨요.`:g>0?`보리나라가 ${g.toFixed(1)}%p 높아 하락 압력(약 <b>${num(fx)}원</b>)이 생겨요.`:"금리가 같아 이동 압력이 없어요."}</p>`; },
       r:`실제로는 성장 전망, 물가, 국제 정세도 함께 작용해요.`,
       scene:S=>{
         const g=S.kr-S.ur, a=part("tower","kr",-210,0,{h:76+S.kr*14,m:"acc"}), h=part("hub","fl",0,0,{icon:"loop",m:"sun"}), b=part("tower","ur",210,0,{h:76+S.ur*14,m:"navy"});
         return {B:[a,h,b],L:[above(a,`보리 ${S.kr.toFixed(1)}%`),under(h,g<0?"자금 유출 → 환율↑":g>0?"자금 유입 → 환율↓":"균형",{tone:g<0?"bad":g>0?"ok":"mute"}),above(b,`외국 ${S.ur.toFixed(1)}%`,{tone:"mute"})],W:[{...link(a,h,{back:g>0}),flow:g?go2(1.5,g<0?"bad":"green",2):null},{...link(h,b,{back:g>0}),flow:g?go2(1.5,g<0?"bad":"green",2):null}],V:[[-210,0,175],[210,0,175]]};
       }},
      {n:"외환 보유액",k:"개념",h:"비상시를 대비한 달러 금고예요",legend:EX,
       b:`<p>중앙은행은 비상시에 쓸 달러와 해외 채권을 모아 두는데, 이를 <b>외환 보유액</b>이라고 해요.</p><p>환율이 갑자기 치솟거나 수입 대금을 낼 달러가 모자랄 때, 금고에서 달러를 풀어 시장의 충격을 줄여요.</p>`,
       r:`보유액이 너무 적으면 위기에 흔들리기 쉽고, 너무 많이 쌓아 두면 관리 비용이 커져 균형이 중요해요.`,
       scene:()=>{
         const sf=part("safe","sf",-190,0,{w:84,d:74,h:84,m:"sun",icon:"lock"}), co=part("macro3Coin","co",-190,-130,{cnt:6,sym:"$",m:"green"}), h=part("hub","mkt",20,0,{icon:"shield",m:"acc"}), sh=part("macro3Ship","sh",220,0,{cnt:4});
         return {B:[co,sf,h,sh],L:[above(co,"비상용 달러",{tone:"ok"}),under(sf,"외환 보유액 금고"),above(h,"시장 안정",{tone:"sun"}),under(sh,"수입 결제")],W:[link(co,sf),{...link(sf,h),flow:go2(1.8,"green",2)},{...link(h,sh),flow:go2(1.8,"sun",1)}]};
       }},
      {n:"세 갈래 영향",k:"직접 해보기",h:"환율 변화는 득과 실이 함께 와요",
       b:`<p>환율이 움직일 때 수입 물가, 수출 매출, 여행비가 어떻게 함께 변하는지 비교해 봐요.</p>`,
       c:S=>ctl(range("환율 변동률","shock",S.shock,-15,20,5,(S.shock>=0?"+":"")+S.shock+"%","-15%","+20%"))+`<p>${S.shock>0?`수출 매출(+${S.shock}%)은 늘지만 수입 물가(+${(S.shock*0.35).toFixed(1)}%)와 여행비 부담이 커져요.`:S.shock<0?`수입 물가(${(S.shock*0.35).toFixed(1)}%)와 여행비는 줄지만 수출 매출(${S.shock}%)이 줄어요.`:"변동이 없을 때의 기준선이에요."}</p>`,
       r:`환율 방향 하나만 보고 무조건 좋다·나쁘다 단정하기 어려워요.`,
       scene:S=>{
         const v=[S.shock*0.35,S.shock,S.shock], nm=["수입 물가","수출 매출","여행 경비"];
         const B=v.map((k,i)=>part("bar","b"+i,-180+i*180,0,{h:Math.max(12,70+k*3.2),m:i===1?(k>=0?"green":"bad"):(k>0?"bad":"green"),grow:1}));
         return {B,L:B.map((b,i)=>above(b,`${nm[i]} ${v[i]>=0?"+":""}${i?v[i]:v[i].toFixed(1)}%`,{tone:i===1?(v[i]>=0?"ok":"bad"):(v[i]>0?"bad":"ok")})),V:[[0,0,165]]};
       }}
    ]
  };
})();

/* ═════════ 3. 나라 밖과 오가는 돈 ═════════ */
const BOP=(()=>{
  const SV=[-20,0,20], SVN=["적자 (-20억)","균형 (0억)","흑자 (+20억)"];
  const VIEW=[
    ["경상수지 흑자","외화가 쌓여 위기에 버티는 힘이 커지고 수출 일자리가 늘었다고 보는 시각이 있어요.","한편 국내 소비와 투자가 위축됐거나, 상대 나라와 무역 갈등을 부를 수 있다고 걱정하는 시각도 있어요."],
    ["경상수지 적자","외국에서 빌린 돈이 쌓여 환율이 흔들릴 때 위기에 약해질 수 있다고 걱정하는 시각이 있어요.","한편 공장 설비를 들여와 미래 생산력을 키우는 성장기라면 자연스러운 적자일 수 있다는 시각도 있어요."]
  ];
  return {
    id:"bop",title:"나라 밖과 오가는 돈",sub:"한 나라가 외국과 주고받은 돈을 가계부처럼 정리해 봐요.",
    legend:SIM,key:"국제수지 경상수지 금융계정 상품수지 서비스수지 흑자 적자 순채권국 순채무국",
    init:()=>({step:0,exp:80,imp:60,g:20,sv:1,ca4:30,view:0,yr:10,yrs:3}),
    goals:[["국제수지 두 장부",0],["팔고 산 차이 계산하기",1],["경상수지 합쳐 보기",2],["남은 돈이 금융계정으로",3],["흑자·적자의 여러 시각",4],["채권국·채무국과 환율",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["장부 구성","경상수지 + 금융계정",1]];
      if(s===1){ const d=S.exp-S.imp; return [["상품수지",(d>=0?"+":"")+d+"억 달러",1],["상태",d>0?"흑자":d<0?"적자":"균형",0]]; }
      if(s===2){ const ca=S.g+SV[S.sv]; return [["경상수지",(ca>=0?"+":"")+ca+"억 달러",1],["상태",ca>0?"흑자":ca<0?"적자":"균형",0]]; }
      if(s===3) return [["경상수지",(S.ca4>=0?"+":"")+S.ca4+"억",0],["금융계정(순자산)",(S.ca4>=0?"+":"")+S.ca4+"억",1]];
      if(s===4) return [["보기",VIEW[S.view][0],1]];
      if(s===5){ const n=S.yr*S.yrs; return [["누적 순자산",(n>=0?"+":"")+n+"억 달러",1],["위치",n>0?"순채권국":n<0?"순채무국":"균형",0]]; }
      return [["연결 고리","국제수지 → 환율",1]];
    },
    steps:[
      {n:"두 장부",k:"개념",h:"나라의 해외 거래 가계부예요",legend:EX,
       b:`<p>집에서 가계부를 쓰듯, 나라도 한 해 동안 외국과 오간 돈을 <b>국제수지</b>라는 장부에 적어요.</p><p>물건·서비스를 사고판 <b>경상수지</b>와, 해외 투자와 대출을 적는 <b>금융계정</b> 두 장부가 핵심이에요.</p>`,
       r:`국제수지는 보통 미국 달러로 통일해 집계해요. 나라끼리 비교하기 쉽기 때문이에요.`,
       scene:()=>{
         const g=part("globe","gl",0,-130), a=part("doc","ca",-190,50,{w:54,d:22,h:70,m:"acc"}), b=part("doc","fa",190,50,{w:54,d:22,h:70,m:"sun"});
         return {B:[g,a,b],L:[above(g,"세계 시장"),under(a,"경상수지 (물건·서비스)"),under(b,"금융계정 (투자·대출)")],W:[{...link(g,a,{turn:"y"}),flow:go2(1.8,"acc",1)},{...link(g,b,{turn:"y"}),flow:go2(1.8,"sun",1)}]};
       }},
      {n:"상품수지",k:"직접 해보기",h:"수출에서 수입을 빼 봐요",
       b:`<p>외국에 물건을 판 금액(수출)에서 사 온 금액(수입)을 뺀 값이 <b>상품수지</b>예요. 두 금액을 바꿔 보세요.</p>`,
       c:S=>{ const d=S.exp-S.imp; return ctl(range("수출액","exp",S.exp,40,120,10,S.exp+"억 달러","40억","120억")+range("수입액","imp",S.imp,40,120,10,S.imp+"억 달러","40억","120억"))+`<p>${S.exp}억 − ${S.imp}억 = <b>${d>=0?"+":""}${d}억 달러</b>예요. ${d>0?"판 돈이 더 많아 흑자예요.":d<0?"산 돈이 더 많아 적자예요.":"판 돈과 산 돈이 딱 같아요."}</p>`; },
       scene:S=>{
         const d=S.exp-S.imp, s1=part("macro3Ship","ex",-220,0,{cnt:Math.round(S.exp/20),m:"acc"}), b=part("bar","net",0,0,{h:18+Math.abs(d)*1.8,m:d>0?"green":d<0?"bad":"steel",grow:1}), s2=part("macro3Ship","im",220,0,{cnt:Math.round(S.imp/20),m:"navy"});
         return {B:[s1,b,s2],L:[under(s1,`수출 ${S.exp}억`),above(b,`${d>=0?"+":""}${d}억 ${d>0?"흑자":d<0?"적자":"균형"}`,{tone:d>0?"ok":d<0?"bad":"mute"}),under(s2,`수입 ${S.imp}억`)],W:[{...link(s1,b),flow:go2(1.7,"acc",1)},{...link(s2,b,{back:1}),flow:go2(1.7,"sun",1)}],V:[[0,0,175]]};
       }},
      {n:"경상수지 합",k:"직접 해보기",h:"여행과 배당도 함께 더해요",
       b:`<p>경상수지는 상품에 <b>서비스</b>(여행·운송)와 해외 <b>소득</b>(배당·이자)을 합친 값이에요.</p>`,
       c:S=>{ const sv=SV[S.sv], ca=S.g+sv; return ctl(range("상품수지","g",S.g,-30,50,10,(S.g>=0?"+":"")+S.g+"억","-30억","+50억")+picks("서비스·소득수지","sv",SVN,S.sv))+`<p>상품(${S.g>=0?"+":""}${S.g}억) + 서비스·소득(${sv>=0?"+":""}${sv}억) = <b>${ca>=0?"+":""}${ca}억 달러</b>예요.</p>`; },
       r:`해외여행·운송비 지출이 크면 상품 흑자가 일부 줄어요.`,
       scene:S=>{
         const sv=SV[S.sv], ca=S.g+sv, vals=[S.g,sv,ca], nm=["상품","서비스·소득","경상수지"];
         const B=vals.map((v,i)=>part("bar","b"+i,-210+i*210,0,{h:Math.max(12,70+v*1.4),m:v>0?"green":v<0?"bad":"steel",grow:1}));
         return {B,L:B.map((b,i)=>i===2?under(b,`${nm[i]} ${vals[i]>=0?"+":""}${vals[i]}억`,{tone:vals[i]>0?"ok":vals[i]<0?"bad":"mute"}):above(b,`${nm[i]} ${vals[i]>=0?"+":""}${vals[i]}억`,{tone:vals[i]>0?"ok":vals[i]<0?"bad":"mute"})),V:[[0,0,170]]};
       }},
      {n:"돈의 행방",k:"직접 해보기",h:"남은 달러는 어디로 갈까요?",
       b:`<p>물건을 많이 팔아 달러가 남으면(경상수지 흑자), 그 돈은 해외 투자나 외환 보유액으로 쌓여요. 반대로 적자면 외국에서 빌리거나 투자를 받아 메워요.</p>`,
       c:S=>ctl(range("경상수지","ca4",S.ca4,-40,40,10,(S.ca4>=0?"+":"")+S.ca4+"억 달러","-40억","+40억"))+`<p>${S.ca4>0?`남은 ${S.ca4}억 달러만큼 <b>해외 자산이 늘어요</b>(금융계정 +${S.ca4}억).`:S.ca4<0?`모자란 ${-S.ca4}억 달러만큼 <b>외국에서 조달해요</b>(금융계정 ${S.ca4}억).`:"들어오고 나간 돈이 딱 맞아 순자산 변화가 없어요."}</p>`,
       r:`통계 오차를 빼면 경상수지와 금융계정은 거울처럼 크기가 맞물려 돌아가요.`,
       scene:S=>{
         const sh=part("macro3Ship","ca",-210,0,{cnt:S.ca4>=0?5:2,m:S.ca4>=0?"acc":"bad"}), sc=part("macro3Scale","sc",0,0,{tilt:0,lm:"acc",rm:"sun",ltxt:"경",rtxt:"금"}), sf=part("safe","fa",210,0,{m:S.ca4>=0?"green":"bad",icon:"globe"});
         return {B:[sh,sc,sf],L:[under(sh,`경상 ${S.ca4>=0?"+":""}${S.ca4}억`),above(sc,"두 장부는 맞물려요",{tone:"sun"}),under(sf,S.ca4>=0?`해외 자산 +${S.ca4}억`:`외국 조달 ${-S.ca4}억`,{tone:S.ca4>=0?"ok":"bad"})],W:[{...link(sh,sc,{back:S.ca4<0}),flow:S.ca4?go2(1.6,S.ca4>0?"green":"bad",2):null},{...link(sc,sf,{back:S.ca4<0}),flow:S.ca4?go2(1.6,S.ca4>0?"green":"bad",2):null}]};
       }},
      {n:"흑자·적자 시각",k:"직접 해보기",h:"흑자가 늘 좋고 적자가 나쁠까요?",legend:EX,
       b:`<p>경상수지 흑자와 적자는 한쪽으로만 평가할 수 없어요. 어떤 사정으로 생겼는지에 따라 시각이 갈려요.</p>`,
       c:S=>ctl(picks("상황 고르기","view",VIEW.map(v=>v[0]),S.view))+`<p><b>긍정 시각:</b> ${VIEW[S.view][1]}</p><p><b>걱정 시각:</b> ${VIEW[S.view][2]}</p>`,
       scene:S=>{
         const p1=part("pad","p1",-180,0,{w:190,d:150}), p2=part("pad","p2",180,0,{w:190,d:150});
         const a={...part(S.view?"tower":"macro3Coin","a",-180,0,{m:"green",...(S.view?{h:95}:{cnt:6,sym:"$"})}),z:10}, b={...part("breaker","b",180,0,{open:1}),z:10};
         return {B:[p1,p2,a,b],L:[above(a,S.view?"설비 투자·성장":"외화 축적·안정",{tone:"ok"}),under(p1,"긍정 시각"),above(b,S.view?"외채·위기 부담":"내수 위축·갈등",{tone:"bad"}),under(p2,"걱정 시각")]};
       }},
      {n:"채권·채무국",k:"직접 해보기",h:"해마다 쌓이면 위치가 달라져요",
       b:`<p>경상수지가 여러 해 이어지면 외국에 가진 자산과 빚의 차이가 쌓여요. 해마다의 수지와 기간을 바꿔 봐요.</p>`,
       c:S=>{ const n=S.yr*S.yrs; return ctl(range("해마다 경상수지","yr",S.yr,-20,20,5,(S.yr>=0?"+":"")+S.yr+"억 달러","-20억","+20억")+range("기간","yrs",S.yrs,1,5,1,S.yrs+"년","1년","5년"))+`<p>누적 순자산은 <b>${n>=0?"+":""}${n}억 달러</b>예요. ${n>0?"외국에 빌려준 돈과 자산이 더 많은 <b>순채권국</b>이에요.":n<0?"외국에서 빌린 돈이 더 많은 <b>순채무국</b>이에요.":"자산과 빚이 딱 같아요."}</p>`; },
       scene:S=>{
         const n=S.yr*S.yrs, lv=Math.min(10,Math.round(Math.abs(n)/10)), bk=part("bucket","bk",-130,0,{n:lv,max:10}), co=part("macro3Coin","co",150,0,{cnt:Math.max(1,Math.min(8,Math.ceil(Math.abs(n)/12))),sym:"$",m:n>0?"green":n<0?"bad":"steel"});
         return {B:[bk,co],L:[above(bk,n>0?"순채권국":n<0?"순채무국":"균형",{tone:n>0?"ok":n<0?"bad":"mute"}),under(bk,`${S.yrs}년 누적`),above(co,`${n>=0?"+":""}${n}억 달러`,{tone:n>=0?"sun":"bad"})],W:[{...link(bk,co,{back:n<0}),flow:n?go2(1.6,n>0?"green":"bad",2):null}]};
       }},
      {n:"환율과 연결",k:"개념",h:"국제수지가 환율을 밀고 당겨요",legend:EX,
       b:`<p>1장에서 배운 환율과 국제수지는 바로 이어져요. 경상수지 흑자로 달러가 많이 들어오면 시장에 달러가 넉넉해져 환율이 <b>내리는 힘</b>이 생겨요.</p><p>반대로 적자가 커지거나 해외 투자가 급증해 달러가 빠져나가면 환율이 <b>오르는 힘</b>이 커져요.</p>`,
       r:`장기적으로는 무역과 투자 흐름이 환율의 큰 방향을 만들고, 단기적으로는 금리와 심리가 흔들어요.`,
       scene:()=>{
         const sh=part("macro3Ship","sh",-230,0,{cnt:5,m:"acc"}), h=part("hub","mkt",0,0,{icon:"loop",m:"sun"}), mon=part("monitor","mon",230,0,{data:[0.7,0.62,0.55,0.48,0.42,0.36],st:"ok"});
         return {B:[sh,h,mon],L:[under(sh,"경상수지 흑자"),above(h,"달러 공급 ↑",{tone:"ok"}),under(mon,"환율 하락 압력")],W:[{...link(sh,h),flow:go2(1.6,"green",2)},{...link(h,mon),flow:go2(1.6,"sun",2)}]};
       }}
    ]
  };
})();

/* ═════════ 4. 무역과 비교우위 ═════════ */
const TRADE=(()=>{
  // 보리나라: 빵 24 또는 옷 12 (OC: 빵1=옷0.5, 옷1=빵2). 쌀나라: 빵 10 또는 옷 10 (OC: 빵1=옷1, 옷1=빵1)
  const OC=[
    [["옷 0.5벌",0.5,"빵 24개 대신 옷 12벌을 만들 수 있으니, 빵 1개에 옷 <b>0.5벌</b>(12÷24)을 포기해요."],
     ["빵 2개",2,"보리나라가 옷 1벌을 만들려면 빵 <b>2개</b>(24÷12)를 포기해야 해요."]],
    [["옷 1벌",1,"빵 10개 대신 옷 10벌을 만들 수 있으니, 빵 1개에 옷 <b>1벌</b>(10÷10)을 포기해요."],
     ["빵 1개",1,"쌀나라가 옷 1벌을 만들려면 빵 <b>1개</b>(10÷10)를 포기해야 해요."]]
  ];
  const TV=[
    ["찬성 시각 (보호)","값싼 수입품 때문에 국내 옷 공장과 일자리가 무너지는 걸 막고, 새 산업이 클 시간을 벌어 준다고 봐요."],
    ["반대 시각 (자유)","소비자가 더 비싼 값을 내게 되고, 상대 나라도 맞관세를 매겨 우리 수출이 함께 줄 수 있다고 봐요."]
  ];
  const WHO=[
    ["빵 공장 노동자",1,"보리나라가 강점인 빵 수출이 늘어 일감과 소득이 커질 가능성이 높아요."],
    ["옷 공장 노동자",-1,"쌀나라의 값싼 옷이 들어와 경쟁이 치열해지고, 일감이 줄어 어려움을 겪을 수 있어요."],
    ["일반 소비자",1,"전보다 싸고 다양한 옷을 살 수 있어 생활비 부담이 줄어들어요."]
  ];
  return {
    id:"trade",title:"무역과 비교우위",sub:"둘 다 더 잘 만드는 나라라도, 나눠서 바꾸면 모두가 넉넉해져요.",
    legend:SIM,key:"무역 비교우위 절대우위 기회비용 특화 교역조건 관세 보호무역 자유무역",
    init:()=>({step:0,ctry:0,good:0,item:0,spec:0,deal:7,tar:20,tv:0,who:0}),
    goals:[["보리나라·쌀나라 생산력",0],["기회비용 직접 계산하기",1],["비교우위 찾아내기",2],["특화로 총생산 늘리기",3],["교환 비율과 무역수지",4],["관세의 효과와 찬반 시각",5],["무역에서 얻고 잃는 쪽",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["보리나라 최대","빵 24 / 옷 12",1],["쌀나라 최대","빵 10 / 옷 10",0]];
      if(s===1) return [["선택",["보리나라","쌀나라"][S.ctry]+" · "+["빵 1개","옷 1벌"][S.good],0],["기회비용",OC[S.ctry][S.good][0],1]];
      if(s===2) return [["비교우위",S.item?"쌀나라 (옷)":"보리나라 (빵)",1]];
      if(s===3){ const t=S.spec/100; return [["총 빵",num1(22+2*t)+"개",1],["총 옷",num1(8+2*t)+"벌",1]]; }
      if(s===4){ const ok=S.deal>=6&&S.deal<=9; return [["교환 조건",`옷 5벌 ↔ 빵 ${S.deal}개`,0],["거래 결과",ok?"둘 다 이득!":"한쪽이 거절",1]]; }
      if(s===5) return [["수입 옷 가격",num(10000*(1+S.tar/100))+"원",1],["수입량 변화",`-${Math.round(S.tar*1.5)}%`,0]];
      return [["선택",WHO[S.who][0],0],["무역 영향",WHO[S.who][1]>0?"이득 쪽":"부담 쪽",1]];
    },
    steps:[
      {n:"두 나라",k:"개념",h:"보리나라가 둘 다 더 잘 만들어요",legend:EX,
       b:`<p>두 나라의 하루 최대 생산량이에요. 보리나라는 빵도 옷도 쌀나라보다 더 많이 만들어요(<b>절대우위</b>).</p>`+table(["나라","하루 최대 빵","하루 최대 옷"],[["<b>보리나라</b>","24개","12벌"],["<b>쌀나라</b>","10개","10벌"]])+`<p>혼자 다 잘하는 보리나라가 쌀나라와 무역할 이유가 있을까요? 다음 단계에서 계산해 봐요.</p>`,
       scene:()=>{
         const p1=part("pad","p1",-185,0,{w:200,d:160}), p2=part("pad","p2",185,0,{w:200,d:160});
         const b1={...part("bar","b1",-225,0,{w:52,d:52,h:120,m:"sun"}),z:10}, c1={...part("bar","c1",-145,0,{w:52,d:52,h:60,m:"acc"}),z:10};
         const b2={...part("bar","b2",145,0,{w:52,d:52,h:50,m:"sun"}),z:10}, c2={...part("bar","c2",225,0,{w:52,d:52,h:50,m:"acc"}),z:10};
         return {B:[p1,p2,b1,c1,b2,c2],L:[above(b1,"빵 24",{tone:"sun"}),under(p1,"보리나라 (옷 12)"),above(b2,"빵 10",{tone:"mute"}),under(p2,"쌀나라 (옷 10)")]};
       }},
      {n:"기회비용",k:"직접 해보기",h:"하나를 만들 때 포기하는 양이에요",
       b:`<p>하나를 더 만들려고 포기하는 다른 물건의 양을 <b>기회비용</b>이라고 해요.</p>`,
       c:S=>ctl(picks("어느 나라?","ctry",["보리나라","쌀나라"],S.ctry)+picks("1개 더 만들 물건","good",["빵 1개","옷 1벌"],S.good))+`<p>${OC[S.ctry][S.good][2]}</p>`,
       r:`공식은 ‘포기하는 최대치 ÷ 만드는 최대치’예요.`,
       scene:S=>{
         const v=OC[S.ctry][S.good][1], sc=part("macro3Scale","sc",-80,0,{tilt:v>1?0.5:v<1?-0.5:0,lm:"sun",rm:"acc",ltxt:S.good?"옷":"빵",rtxt:S.good?"빵":"옷"});
         const br=part("bar","oc",170,0,{h:20+v*65,m:v<1?"green":v>1?"bad":"sun",grow:1});
         return {B:[sc,br],L:[under(sc,["보리나라","쌀나라"][S.ctry]),above(br,`기회비용 ${OC[S.ctry][S.good][0]}`,{tone:v<1?"ok":v>1?"bad":"sun"})],W:[link(sc,br)],V:[[170,0,170]]};
       }},
      {n:"비교우위",k:"직접 해보기",h:"덜 포기하는 쪽에 강점이 있어요",
       b:`<p>기회비용이 작은 나라가 그 물건에 <b>비교우위</b>를 가져요. 빵과 옷을 비교해 봐요.</p>`,
       c:S=>ctl(picks("비교할 물건","item",["빵 1개 기회비용","옷 1벌 기회비용"],S.item))+`<p>${S.item?"옷 1벌에 보리나라는 빵 2개, 쌀나라는 <b>빵 1개</b>를 포기해요. <b>쌀나라</b>에 비교우위가 있어요.":"빵 1개에 보리나라는 <b>옷 0.5벌</b>, 쌀나라는 옷 1벌을 포기해요. <b>보리나라</b>에 비교우위가 있어요."}</p>`,
       r:`둘 다 잘 만드는 나라라도 두 물건 모두에서 비교우위를 가질 수는 없어요.`,
       scene:S=>{
         const v=S.item?[2,1]:[0.5,1], win=S.item?1:0;
         const a=part("bar","bo",-140,0,{h:24+v[0]*65,m:win===0?"green":"steel",grow:1}), b=part("bar","ss",140,0,{h:24+v[1]*65,m:win===1?"green":"steel",grow:1});
         return {B:[a,b],L:[above(a,`보리: ${S.item?"빵 2개":"옷 0.5벌"}`,{tone:win===0?"ok":"mute"}),under(a,"보리나라"),above(b,`쌀: ${S.item?"빵 1개":"옷 1벌"}`,{tone:win===1?"ok":"mute"}),under(b,"쌀나라")],V:[[0,0,175]]};
       }},
      {n:"특화와 증가",k:"직접 해보기",h:"잘하는 것에 집중하면 총량이 늘어요",
       b:`<p>무역 전엔 보리나라가 (빵 16·옷 4), 쌀나라가 (빵 6·옷 4)를 만들어 합계 <b>빵 22·옷 8</b>이에요. 비교우위에 집중(특화)해 볼까요?</p>`,
       c:S=>{ const t=S.spec/100, bb=16+8*t, bc=4-4*t, sb=6-6*t, sc=4+6*t; return ctl(range("특화 정도","spec",S.spec,0,100,25,S.spec+"%","자급자족","완전 특화"))+`<p>보리(${num1(bb)}·${num1(bc)}) + 쌀(${num1(sb)}·${num1(sc)}) = 총 <b>빵 ${num1(bb+sb)}개, 옷 ${num1(bc+sc)}벌</b>! ${S.spec===100?"일하는 시간은 그대로인데 빵 2개, 옷 2벌이 더 생겼어요!":"슬라이더를 오른쪽으로 밀수록 총생산이 커져요."}</p>`; },
       scene:S=>{
         const t=S.spec/100, tb=22+2*t, tc=8+2*t;
         const b1=part("bar","tb",-150,0,{h:tb*5.5,m:"sun",grow:1}), b2=part("bar","tc",150,0,{h:tc*13,m:"acc",grow:1});
         return {B:[b1,b2],L:[above(b1,`총 빵 ${num1(tb)}개`,{tone:"sun"}),under(b1,S.spec?`+${num1(2*t)}개 증가`:"무역 전 22개"),above(b2,`총 옷 ${num1(tc)}벌`,{tone:"ok"}),under(b2,S.spec?`+${num1(2*t)}벌 증가`:"무역 전 8벌")],V:[[0,0,165]]};
       }},
      {n:"교환 비율",k:"직접 해보기",h:"바꾸는 비율이 맞아야 둘 다 웃어요",
       b:`<p>특화한 두 나라가 <b>옷 5벌</b>을 주고받아요. 빵 몇 개와 바꿔야 둘 다 무역 전보다 넉넉할까요?</p>`,
       c:S=>{ const boB=24-S.deal, ssB=S.deal, boOk=boB>16, ssOk=ssB>6; return ctl(range("옷 5벌과 바꿀 빵","deal",S.deal,4,11,1,S.deal+"개","4개","11개"))+`<p>보리 빵 ${boB}·옷 5, 쌀 빵 ${ssB}·옷 5. ${boOk&&ssOk?"<b>6~9개 사이에서 둘 다 이득이에요!</b>":!boOk?"보리나라가 손해라 거절해요.":"쌀나라가 손해라 거절해요."}</p>`; },
       r:`상품 수출입 차이는 무역수지, 여기에 서비스·소득을 더하면 경상수지예요.`,
       scene:S=>{
         const boOk=24-S.deal>16, ssOk=S.deal>6, ok=boOk&&ssOk;
         const a=part("tower","bo",-210,0,{m:boOk?"green":"bad"}), sh=part("macro3Ship","sh",0,0,{cnt:5,m:ok?"sun":"off"}), b=part("tower","ss",210,0,{m:ssOk?"green":"bad"});
         return {B:[a,sh,b],L:[above(a,`보리: 빵 ${24-S.deal}·옷 5`,{tone:boOk?"ok":"bad"}),under(sh,`빵 ${S.deal} ↔ 옷 5`,{tone:ok?"sun":"bad"}),above(b,`쌀: 빵 ${S.deal}·옷 5`,{tone:ssOk?"ok":"bad"})],W:[{...link(a,sh),tone:ok?"road":"cut",flow:ok?go2(1.6,"sun",1):null},{...link(sh,b),tone:ok?"road":"cut",flow:ok?go2(1.6,"acc",1):null}]};
       }},
      {n:"관세와 찬반",k:"직접 해보기",h:"관세는 수입품에 매기는 세금이에요",
       b:`<p>10,000원짜리 수입 옷에 <b>관세</b>를 매기면 국내 값이 오르고 수입량이 줄어요. 관세를 두고는 찬반 시각이 맞서요.</p>`,
       c:S=>ctl(range("관세율","tar",S.tar,0,40,10,S.tar+"%","0%","40%")+picks("시각 보기","tv",TV.map(x=>x[0]),S.tv))+`<p>소비자 값 <b>${num(10000*(1+S.tar/100))}원</b>. ${TV[S.tv][1]}</p>`,
       scene:S=>{
         const sh=part("macro3Ship","sh",-220,0,{cnt:Math.max(1,5-S.tar/10)}), br=part("breaker","tr",0,0,{open:S.tar>=30?1:S.tar>=10?2:0}), cr=part("crowd","cs",220,0,{n:6});
         return {B:[sh,br,cr],L:[under(sh,"수입 옷 10,000원"),above(br,`관세 ${S.tar}%`,{tone:S.tar>=30?"bad":S.tar?"sun":"ok"}),above(cr,`${num(10000*(1+S.tar/100))}원`,{tone:S.tar?"bad":"ok"})],W:[{...link(sh,br),flow:go2(1.4+S.tar/15,"sun",1)},{...link(br,cr),tone:S.tar>=40?"cut":"road",flow:S.tar<40?go2(1.4+S.tar/15,"acc",1):null}]};
       }},
      {n:"얻고 잃는 쪽",k:"직접 해보기",h:"전체가 커져도 손해 보는 쪽이 있어요",legend:EX,
       b:`<p>무역으로 보리나라 전체 생산은 늘었어요. 하지만 나라 안 모든 사람이 똑같이 웃지는 않아요.</p>`,
       c:S=>ctl(picks("보리나라 안의 누구인가요?","who",WHO.map(w=>w[0]),S.who))+`<p>${WHO[S.who][2]}</p>`,
       r:`경쟁에 밀리는 산업이 생겨 전직 교육이나 지원책을 함께 고민해요.`,
       scene:S=>{
         const a=part("tower","f1",-210,0,{m:S.who===0?"green":"steel",h:110}), b=part("tower","f2",0,0,{m:S.who===1?"bad":"steel",h:85}), c=part("crowd","f3",210,0,{m:S.who===2?"sun":"steel"});
         return {B:[a,b,c],L:[above(a,"빵 공장 ↑",{tone:S.who===0?"ok":"mute"}),under(b,"옷 공장 ↓",{tone:S.who===1?"bad":"mute"}),above(c,"소비자 ↑",{tone:S.who===2?"sun":"mute"})]};
       }}
    ]
  };
})();

/* ═════════ 5. 경기가 오르내려요 ═════════ */
const CYCLE=(()=>{
  const PH=[
    ["호황",[2,3],"생산과 소비가 활발하고 일자리가 넉넉해요. 너무 달아오르면 물가가 뛸 수 있어요."],
    ["후퇴",[4,5],"잘 팔리던 기세가 꺾이고 재고가 쌓이기 시작해요. 기업들이 새 투자를 미뤄요."],
    ["불황",[5,6],"소비와 생산이 크게 줄고 실업자가 늘어요. 경기가 바닥을 지나며 힘든 시기를 보내요."],
    ["회복",[7,0,1],"줄었던 주문과 소비가 조금씩 살아나고, 기업들이 다시 채용을 준비해요."]
  ];
  const IND=[
    ["선행 (미리)",[0.35,0.65,0.88,0.72,0.4,0.28,0.58],"기계 주문, 건설 수주, 소비자 심리처럼 경기가 바뀌기 <b>앞질러</b> 움직이는 지표예요."],
    ["동행 (지금)",[0.25,0.42,0.7,0.88,0.72,0.4,0.28],"공장 생산, 소매 판매처럼 <b>지금</b> 경기 상태를 그대로 보여 주는 지표예요."],
    ["후행 (뒤따라)",[0.45,0.3,0.42,0.68,0.88,0.74,0.45],"실업률이나 재고처럼 경기가 꺾이거나 살아난 뒤 <b>한 박자 늦게</b> 따라오는 지표예요."]
  ];
  const WHY=[
    ["수요 부족","앞날이 불안해 가계와 기업이 지갑을 닫으면, 물건이 안 팔려 생산과 일자리가 함께 줄어요."],
    ["과열과 조정","호황 때 빚을 내 공장과 재고를 너무 늘렸다가 금리가 오르면, 한꺼번에 줄이며 꺾여요."],
    ["외부 충격","유가 급등, 전쟁, 전염병처럼 바깥에서 온 큰 충격이 생산과 소비를 갑자기 멈춰 세워요."]
  ];
  const ST6=[
    ["호황 (과열)",85,11,0,"물건이 잘 팔려 <b>고용이 늘고</b>, 수요가 몰려 <b>물가도 오르기 쉬워요</b>."],
    ["불황 (침체)",25,5,1,"소비가 얼어붙어 <b>실업이 늘고</b>, 물가 오름세는 크게 둔해져요."],
    ["스태그플레이션",88,5,2,"유가 급등 같은 비용 충격으로 <b>경기는 침체인데 물가만 오르는</b> 까다로운 상태예요."]
  ];
  const CASE7=[
    ["생산↑ · 소비↑ · 물가↑","호황",[110,105,100],"busy","생산과 소비가 모두 뜨겁고 물가도 오르는 <b>호황</b>이에요. 과열되지 않게 살펴볼 때예요."],
    ["생산↓ · 실업↑ · 소비↓","불황",[35,38,42],"bad","생산과 소비가 위축되고 일자리가 줄어든 <b>불황</b>이에요. 소비를 살릴 방법이 논의돼요."],
    ["주문↑ · 재고↓ · 채용 시작","회복",[72,78,68],"ok","선행 지표인 주문이 늘고 재고가 줄어드는 <b>회복</b> 초입이에요. 일자리가 서서히 따라와요."]
  ];
  const mult=c=>1/(1-c/100);
  return {
    id:"cycle",title:"경기가 오르내려요",sub:"나라 경제가 파도처럼 오르내리는 모습과 이유를 살펴봐요.",
    legend:EX,key:"경기 순환 호황 후퇴 불황 회복 경기 지표 승수 효과 경기침체 스태그플레이션",
    init:()=>({step:0,ph:0,ind:0,why:0,mpc:60,st6:0,case7:0}),
    goals:[["경기의 네 국면",0],["경기 지표 읽기",1],["경기가 꺾이는 까닭",2],["소비가 소비를 부르는 승수",3],["경기침체와 국면 짝짓기",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["지금 국면",PH[S.ph][0],1]];
      if(s===1) return [["지표 종류",IND[S.ind][0],1]];
      if(s===2) return [["꺾이는 설명",WHY[S.why][0],1]];
      if(s===3){ const m=mult(S.mpc); return [["승수",num1(m)+"배",1],["총소득 효과",num(100*m)+"만 원",1]]; }
      if(s===4) return [["흔한 기준","실질 GDP 2분기 연속 ↓",1]];
      if(s===5) return [["상태",ST6[S.st6][0],1],["물가 · 고용",["물가↑ 고용↑","물가↓ 고용↓","물가↑ 고용↓"][S.st6],0]];
      return [["진단 결과",CASE7[S.case7][1],1]];
    },
    steps:[
      {n:"네 국면",k:"직접 해보기",h:"경제도 계절처럼 오르내려요",
       b:`<p>나라 경제는 늘 똑같이 자라지 않고 파도처럼 오르내려요. 이를 <b>경기 순환</b>이라 하며 네 국면으로 나눠요.</p>`,
       c:S=>ctl(picks("국면 고르기","ph",PH.map(p=>p[0]),S.ph))+`<p><b>${PH[S.ph][0]}:</b> ${PH[S.ph][2]}</p>`,
       r:`실제 경기는 교과서처럼 매끈한 파도가 아니라, 오르는 기간이 길고 꺾이는 기간은 짧을 때가 많아요.`,
       scene:S=>{
         const v=[46,84,126,154,116,68,36,80], hi=PH[S.ph][1];
         const B=chart(v,{sp:62,w:44,d:62,unit:1,id:"cy",tone:i=>hi.includes(i)?(S.ph===2?"bad":S.ph===0?"sun":"acc"):"steel"});
         const at=hi[0];
         return {B,L:[above(B[at],PH[S.ph][0],{tone:S.ph===2?"bad":S.ph===0?"sun":"ok"})],V:[[0,0,170]]};
       }},
      {n:"경기 지표",k:"직접 해보기",h:"경제의 체온계를 읽어 봐요",
       b:`<p>지금 경기가 어디쯤인지 알기 위해 여러 숫자를 봐요. 움직이는 시점에 따라 <b>선행·동행·후행 지표</b>로 나눠요.</p>`,
       c:S=>ctl(picks("지표 고르기","ind",IND.map(x=>x[0]),S.ind))+`<p>${IND[S.ind][2]}</p>`,
       scene:S=>{
         const M=IND.map((x,i)=>part("monitor","m"+i,-210+i*210,0,{data:x[1],st:i===S.ind?"ok":"off",m:i===S.ind?"acc":"steel"}));
         return {B:M,L:M.map((m,i)=>i%2?under(m,IND[i][0],{tone:i===S.ind?"sun":"mute"}):above(m,IND[i][0],{tone:i===S.ind?"sun":"mute"}))};
       }},
      {n:"꺾이는 까닭",k:"직접 해보기",h:"호황은 왜 영원하지 않을까요?",
       b:`<p>잘나가던 경기가 왜 꺾이는지에 대해서는 학자와 시기마다 여러 설명이 있어요. 대표 설명 셋을 살펴봐요.</p>`,
       c:S=>ctl(picks("어느 설명인가요?","why",WHY.map(w=>w[0]),S.why))+`<p>${WHY[S.why][1]}</p>`,
       r:`실제 경기 침체는 한 가지 이유보다 여러 요인이 겹쳐 일어나는 경우가 많아요.`,
       scene:S=>{
         const cr=part("crowd","cr",-210,0,{n:6,gray:S.why===0?3:6}), tw=part("tower","tw",0,0,{m:S.why===1?"bad":"acc",st:S.why===1?"bad":"ok"}), gl=part("globe","gl",210,0);
         return {B:[cr,tw,gl],L:[under(cr,S.why===0?"소비 위축!":"가계",{tone:S.why===0?"bad":"mute"}),above(tw,S.why===1?"과잉 투자·빚":"기업",{tone:S.why===1?"bad":"mute"}),under(gl,S.why===2?"외부 충격!":"바깥 세계",{tone:S.why===2?"bad":"mute"})],W:[{...link(cr,tw),tone:S.why===0?"cut":"road",flow:S.why?go2(1.8):null},{...link(gl,tw,{back:1}),tone:S.why===2?"bad":"road",flow:S.why===2?go2(1.1,"bad",2):null}]};
       }},
      {n:"승수 효과",k:"직접 해보기",h:"내가 쓴 돈이 남의 월급이 돼요",legend:SIM,
       b:`<p>100만 원을 쓰면 받은 사람이 일부를 또 써서 소득이 연쇄로 커져요. 이를 <b>승수 효과</b>라고 해요.</p>`,
       c:S=>{ const c=S.mpc/100, m=mult(S.mpc); return ctl(range("소비성향 (번 돈 중 쓰는 비율)","mpc",S.mpc,20,80,10,S.mpc+"%","20%","80%"))+`<p>100 → ${num(100*c)} → ${num(100*c*c)}… 총 <b>${num(100*m)}만 원</b>(<b>${num1(m)}배</b>)이에요. 소비를 줄여도 연쇄로 줄어요.</p>`; },
       r:`승수 = 1 ÷ (1 − 소비성향)이에요. 불안해서 저축만 늘리면 경기가 더 식어요.`,
       scene:S=>{
         const c=S.mpc/100, vals=seq(6,i=>100*Math.pow(c,i)), co=part("macro3Coin","c0",-250,0,{cnt:5,sym:"₩",m:"sun"});
         const B=chart(vals,{x:-110,sp:66,w:46,d:58,unit:1.5,id:"mp",tone:i=>i===0?"sun":"acc"});
         return {B:[co,...B],L:[under(co,"첫 지출 100만"),above(B[0],`합계 ${num(100*mult(S.mpc))}만 원 (×${num1(mult(S.mpc))})`,{tone:"sun"})],V:[[250,0,165]]};
       }},
      {n:"경기침체",k:"개념",h:"2분기 연속 뒷걸음질이란 뜻",
       b:`<p>뉴스에서 흔히 쓰는 <b>경기침체</b>는 실질 GDP가 <b>2분기(6개월) 연속</b> 전보다 줄어들 때를 가리키는 경우가 많아요.</p><p>1년 반 넘게 깊고 길게 떨어지는 극심한 침체는 대공황처럼 ‘공황’이라고 따로 불러요.</p>`,
       r:`공식 판단 기관은 GDP 하나만 보지 않고 고용, 실질 소득, 산업 생산, 소매 판매를 함께 따져 결정해요.`,
       scene:()=>{
         const h=[118,128,96,68], lbl=["1분기 +1.2%","2분기 +0.5%","3분기 -0.6%","4분기 -0.9%"];
         const B=chart(h,{sp:135,w:72,d:64,unit:1,id:"rc",tone:i=>i>=2?"bad":"acc"});
         return {B,L:B.map((b,i)=>i%2?under(b,lbl[i],{tone:i>=2?"bad":"mute"}):above(b,lbl[i],{tone:i>=2?"bad":"ok"}))};
       }},
      {n:"물가와 고용",k:"직접 해보기",h:"국면마다 물가와 일자리가 달라요",
       b:`<p>경기가 뜨거울 때와 차가울 때는 물가와 일자리가 서로 짝을 이뤄 움직여요. 예외적인 상황도 있어요.</p>`,
       c:S=>ctl(picks("경제 상태","st6",ST6.map(x=>x[0]),S.st6))+`<p>${ST6[S.st6][4]}</p>`,
       scene:S=>{
         const st=ST6[S.st6], p=part("bar","inf",-190,0,{h:st[1]*1.5,m:st[1]>60?"bad":"acc",grow:1}), cr=part("crowd","emp",10,0,{n:12,gray:st[2]}), mn=part("monitor","mn",220,0,{data:S.st6===0?[0.4,0.6,0.75,0.88]:S.st6===1?[0.7,0.55,0.35,0.22]:[0.65,0.45,0.3,0.25],st:S.st6===0?"busy":"bad"});
         return {B:[p,cr,mn],L:[above(p,st[1]>60?"물가 높음":"물가 낮음",{tone:st[1]>60?"bad":"ok"}),under(cr,st[2]>8?"고용 활발":"실업 증가",{tone:st[2]>8?"ok":"bad"}),above(mn,st[0],{tone:"sun"})],V:[[-190,0,155]]};
       }},
      {n:"경기 진단",k:"직접 해보기",h:"세 숫자로 지금 국면을 짚어 봐요",
       b:`<p>보리나라 경제 뉴스를 보고 지금이 호황·불황·회복 중 어느 국면인지 짚어 봐요.</p>`,
       c:S=>ctl(picks("보리나라 최근 신호","case7",CASE7.map(c=>c[0]),S.case7))+`<p>${CASE7[S.case7][4]}</p>`,
       r:`지표 하나만 보고 성급히 판단하지 않고, 생산·소비·고용·물가를 묶어 보면 흐름이 훨씬 또렷해요.`,
       scene:S=>{
         const c=CASE7[S.case7], nm=["생산","소비","고용"], B=c[2].map((v,i)=>part("bar","k"+i,-200+i*130,0,{h:v*1.2,m:c[3]==="bad"?"bad":c[3]==="busy"?"sun":"green",grow:1})), tw=part("tower","bo",210,0,{st:c[3],m:"acc"});
         return {B:[...B,tw],L:[...B.map((b,i)=>i===1?under(b,nm[i]):above(b,nm[i],{tone:"mute"})),above(tw,`진단: ${c[1]}`,{tone:c[3]==="bad"?"bad":c[3]==="busy"?"sun":"ok"})],V:[[0,0,155]]};
       }}
    ]
  };
})();

/* ═════════ 6. 경기를 다루는 도구 ═════════ */
const POLICY=(()=>{
  const LIM=[
    ["정책 시차","경기가 꺾인 걸 확인하고 법을 통과시켜 효과가 퍼지기까지 몇 달~1년 넘게 걸려요. 때를 놓치면 회복기에 과열을 부를 수 있어요."],
    ["국가 빚 증가","지출을 계속 늘리면 국가 빚과 이자가 불어나요. 정부가 돈을 많이 빌려 시중 금리가 오르면 민간 투자가 줄어드는 걱정도 있어요."],
    ["물가 상승","금리를 너무 오래 낮추거나 돈을 과하게 풀면 경기 회복을 넘어 물가와 집값까지 치솟을 수 있어요."]
  ];
  const IDE=[
    ["적극 개입 시각","불황에 시장이 저절로 살아나길 기다리면 실업 고통이 너무 커요. 정부가 재정과 금리로 빠르게 수요를 채워 줘야 한다고 봐요."],
    ["최소 개입 시각","정부도 경기를 정확히 예측하기 어렵고 시차와 빚 부작용이 커요. 개입은 최소한으로 하고 규칙에 따라 안정적으로 운영하는 편이 낫다고 봐요."]
  ];
  // 가상 보리나라 5년 모의실험 (연도별 외부 충격: 1년 수출 부진, 2년 평온, 3년 유가 충격, 4년 투자 붐, 5년 평온)
  const SHOCKS=[
    {name:"수출 부진",g:-1.6,i:-0.3,tip:"해외 경기가 식어 수출이 줄었어요."},
    {name:"평온한 해",g:0,i:0,tip:"큰 외부 충격 없이 흐름이 이어져요."},
    {name:"원유값 급등",g:-0.6,i:1.6,tip:"기름값이 뛰어 물가 압력이 커졌어요."},
    {name:"기술 투자 붐",g:1.6,i:0.6,tip:"새 산업 투자가 쏟아져 경기가 달아올라요."},
    {name:"평온한 해",g:0,i:0,tip:"마지막 해예요. 안정적으로 마무리해 봐요."}
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), r1=v=>Math.round(v*10)/10;
  const evalRun=h=>{
    const avgG=mean(h.slice(1).map(x=>x.gdp)), avgI=mean(h.slice(1).map(x=>x.inf)), avgU=mean(h.slice(1).map(x=>x.unemp)), endD=h.at(-1).debt;
    if(avgI>4.2) return "물가가 너무 올랐어요. 과열 때 금리를 올리거나 지출을 줄여 보세요.";
    if(avgU>5.5||avgG<0.8) return "성장이 약하고 실업이 늘었어요. 침체 때 확장 정책을 써 보세요.";
    if(endD>68) return "경기는 살렸지만 국가 빚이 크게 늘었어요. 호황 때 지출을 아껴 보세요.";
    return "성장과 물가, 일자리, 빚을 균형 있게 지켰어요! 훌륭한 운영이에요.";
  };
  const stepSim=S=>{
    if(S.hist.length>5) return;
    const sh=SHOCKS[S.hist.length-1], dr=[-1,0,1][S.irPick], df=[1,0,-1][S.fgPick], p=S.hist.at(-1);
    const gdp=clamp(r1(2.0+sh.g-dr*1.1+df*1.2+(p.gdp-2.0)*0.2),-4,7);
    const inf=clamp(r1(p.inf*0.45+1.1+sh.i+(gdp-2.0)*0.45-dr*0.3),-1,9);
    const unemp=clamp(r1(p.unemp-(gdp-2.0)*0.45),1.5,11);
    const debt=clamp(r1(p.debt+df*4.5-(gdp-2.0)*0.8),20,120);
    S.hist.push({gdp,inf,unemp,debt});
  };
  const resetSim=S=>{ S.hist=[{gdp:2.0,inf:2.0,unemp:4.0,debt:50}]; S.irPick=1; S.fgPick=1; };
  return {
    id:"stabilize",title:"경기를 다루는 도구",sub:"경기가 식거나 과열될 때 중앙은행과 정부가 쓰는 방법을 배워요.",
    legend:SIM,key:"통화정책 재정정책 기준금리 정부지출 세금 재정승수 정책시차 구축효과 모의실험",
    init:()=>({step:0,sit:0,act2:0,dg:2,c3:60,lim:0,ide:0,cb6:2,gv6:0,irPick:1,fgPick:1,hist:[{gdp:2.0,inf:2.0,unemp:4.0,debt:50}]}),
    enter:S=>{ if(S.step===6&&!S.hist?.length) resetSim(S); },
    acts:{simStep:stepSim,simReset:resetSim},
    goals:[["통화정책과 재정정책",0],["불황·과열 처방 고르기",1],["재정 승수 계산하기",2],["시차와 부작용 알기",3],["정부 개입의 두 시각",4],["보리나라 5년 운영하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["두 축","중앙은행(금리) · 정부(재정)",1]];
      if(s===1) return [["처방 결과",S.sit===S.act2?"알맞은 방향":"반대 방향!",1]];
      if(s===2){ const m=1/(1-S.c3/100); return [["승수",num1(m)+"배",0],["총소득 증가",num1(S.dg*m)+"조 원",1]]; }
      if(s===3) return [["한계",LIM[S.lim][0],1]];
      if(s===4) return [["시각",IDE[S.ide][0],1]];
      if(s===5){ const net=(1-S.cb6)+(1-S.gv6); return [["수요 방향",net>0?"확장 쪽":net<0?"긴축 쪽":"서로 상쇄",1]]; }
      const p=S.hist.at(-1), yr=S.hist.length-1;
      return [["연차",`${yr} / 5년`,0],["성장률",p.gdp.toFixed(1)+"%",1],["물가",p.inf.toFixed(1)+"%",1],["실업·빚",`${p.unemp.toFixed(1)}% · ${Math.round(p.debt)}%`,0]];
    },
    steps:[
      {n:"두 도구",k:"개념",h:"중앙은행은 금리, 정부는 세금과 지출",legend:EX,
       b:`<p>방 온도를 맞출 때 보일러와 창문을 쓰듯, 경제를 다룰 때도 두 도구가 있어요. 중앙은행이 금리를 조절하는 <b>통화정책</b>, 정부가 세금과 나랏돈 지출을 조절하는 <b>재정정책</b>이에요.</p>`,
       r:`통화정책은 결정이 빠르고, 재정정책은 국회의 예산 심의를 거쳐야 하지만 꼭 필요한 곳에 직접 돈을 보낼 수 있어요.`,
       scene:()=>{
         const cb=part("tower","cb",-220,0,{m:"acc",icon:"key"}), ec=part("crowd","ec",0,0,{n:9}), gv=part("tower","gv",220,0,{m:"sun",icon:"doc"});
         return {B:[cb,ec,gv],L:[above(cb,"중앙은행 (금리)"),under(ec,"보리나라 경제",{tone:"sun"}),above(gv,"정부 (세금·지출)",{tone:"sun"})],W:[{...link(cb,ec),flow:go2(1.6,"acc",2)},{...link(gv,ec),flow:go2(1.6,"sun",2)}]};
       }},
      {n:"상황별 처방",k:"직접 해보기",h:"불황엔 데우고, 과열엔 식혀요",legend:EX,
       b:`<p>경기가 얼어붙었을 때와 너무 달아올랐을 때는 반대로 대응해야 해요. 상황에 맞는 처방을 골라 봐요.</p>`,
       c:S=>{ const ok=S.sit===S.act2; return ctl(picks("보리나라 상태","sit",["불황 (소비 위축)","과열 (물가 급등)"],S.sit)+picks("정책 방향","act2",["금리↓ · 지출↑ (확장)","금리↑ · 지출↓ (긴축)"],S.act2))+`<p>${ok?(S.sit?"수요를 식혀 <b>물가 급등을 진정</b>시켜요. 알맞은 처방이에요.":"돈이 돌도록 도와 <b>침체된 소비를 살려요</b>. 알맞은 처방이에요."):(S.sit?"이미 뜨거운 경기에 불을 더 지펴 <b>물가가 더 치솟아요</b>.":"얼어붙은 경기를 더 식혀 <b>실업이 더 늘어요</b>.")}</p>`; },
       scene:S=>{
         const ok=S.sit===S.act2, tw=part("tower","pol",-210,0,{m:S.act2?"acc":"sun"}), sc=part("macro3Scale","sc",0,0,{tilt:ok?0:S.sit?0.7:-0.7,lm:"acc",rm:"sun",ltxt:"정",rtxt:"경"}), mn=part("monitor","mn",210,0,{data:ok?[0.5,0.52,0.5,0.51]:S.sit?[0.5,0.68,0.85,0.96]:[0.5,0.34,0.18,0.08],st:ok?"ok":"bad"});
         return {B:[tw,sc,mn],L:[under(tw,S.act2?"긴축 정책":"확장 정책"),above(sc,ok?"안정 균형!":"불균형 심화",{tone:ok?"ok":"bad"}),under(mn,S.sit?"과열 상황":"불황 상황")],W:[link(tw,sc),link(sc,mn)]};
       }},
      {n:"재정 승수",k:"직접 해보기",h:"정부 지출이 소득을 몇 배 늘릴까?",
       b:`<p>정부가 다리를 놓으며 쓴 돈이 임금과 소비로 돌며 더 큰 소득을 만들어요(<b>재정 승수</b>).</p>`,
       c:S=>{ const m=1/(1-S.c3/100), dy=S.dg*m; return ctl(range("정부 지출 늘리기","dg",S.dg,1,5,1,S.dg+"조 원","1조","5조")+range("국민 소비성향","c3",S.c3,40,80,10,S.c3+"%","40%","80%"))+`<p>${S.dg}조 × ${num1(m)}배 = 총소득 약 <b>${num1(dy)}조 원</b> 증가예요.</p>`; },
       r:`세금과 수입으로 빠져나가는 몫이 있어 실제 승수는 더 작을 수 있어요.`,
       scene:S=>{
         const m=1/(1-S.c3/100), dy=S.dg*m, bk=part("bucket","gov",-210,0,{n:S.dg*2,max:10}), co=part("macro3Coin","mul",0,0,{cnt:Math.min(8,Math.round(m*1.6)),sym:"₩",m:"sun"}), br=part("bar","tot",210,0,{h:14+dy*7.5,m:"green",grow:1});
         return {B:[bk,co,br],L:[under(bk,`정부 지출 ${S.dg}조`),above(co,`× ${num1(m)}배`,{tone:"sun"}),above(br,`총소득 +${num1(dy)}조`,{tone:"ok"})],W:[{...link(bk,co),flow:go2(1.5,"sun",2)},{...link(co,br),flow:go2(1.5,"green",2)}],V:[[210,0,210]]};
       }},
      {n:"시차와 부작용",k:"직접 해보기",h:"약효가 늦고 부작용도 따라와요",legend:EX,
       b:`<p>정책 도구가 있다고 경기를 완벽히 조종할 수는 없어요. 현장에서 자주 부딪히는 세 가지 한계를 살펴봐요.</p>`,
       c:S=>ctl(picks("한계 고르기","lim",LIM.map(x=>x[0]),S.lim))+`<p>${LIM[S.lim][1]}</p>`,
       scene:S=>{
         const ck=part("clock","ck",-200,0,{t:S.lim===0?0.75:0.25,st:S.lim===0?"bad":"ok"}), sf=part("safe","db",0,0,{m:S.lim===1?"bad":"steel",icon:"lock"}), mn=part("monitor","inf",200,0,{data:[0.3,0.45,0.7,0.92],st:S.lim===2?"bad":"ok"});
         return {B:[ck,sf,mn],L:[above(ck,"정책 시차",{tone:S.lim===0?"bad":"mute"}),under(sf,"국가 빚 부담",{tone:S.lim===1?"bad":"mute"}),above(mn,"물가 상승",{tone:S.lim===2?"bad":"mute"})]};
       }},
      {n:"개입의 두 시각",k:"직접 해보기",h:"정부가 어디까지 나서야 할까요?",legend:EX,
       b:`<p>경기가 흔들릴 때 정부의 역할 범위를 두고 두 시각이 맞서요.</p>`,
       c:S=>ctl(picks("시각 고르기","ide",IDE.map(x=>x[0]),S.ide))+`<p>${IDE[S.ide][1]}</p>`,
       r:`평소엔 시장에 맡기고 큰 위기엔 정부가 나서는 절충 방식을 많이 써요.`,
       scene:S=>{
         const gv=part("tower","gv",-200,0,{h:S.ide?84:140,m:S.ide?"steel":"acc"}), sc=part("macro3Scale","sc",0,0,{tilt:S.ide?0.45:-0.45,lm:"acc",rm:"sun",ltxt:"정",rtxt:"시"}), cr=part("crowd","mk",200,0,{n:S.ide?12:7,m:S.ide?"sun":"steel"});
         return {B:[gv,sc,cr],L:[above(gv,"정부 역할",{tone:S.ide?"mute":"sun"}),under(sc,IDE[S.ide][0]),above(cr,"민간 시장",{tone:S.ide?"sun":"mute"})],W:[link(gv,sc),link(sc,cr)]};
       }},
      {n:"정책 조합",k:"직접 해보기",h:"중앙은행과 정부가 엇갈리면요?",
       b:`<p>중앙은행과 정부는 서로 독립적으로 움직여요. 두 도구를 같은 방향으로 쓸 때와 반대로 쓸 때를 비교해 봐요.</p>`,
       c:S=>{ const c=1-S.cb6, g=1-S.gv6, clash=c*g<0; return ctl(picks("중앙은행 (금리)","cb6",["금리 인하","금리 유지","금리 인상"],S.cb6)+picks("정부 (지출)","gv6",["지출 확대","지출 유지","지출 축소"],S.gv6))+`<p>${clash?"<b>액셀과 브레이크를 동시에 밟는 셈이에요.</b> 수요는 엇갈리고 금리나 빚 부담만 커질 수 있어요.":c+g>0?"둘 다 경기를 <b>밀어 올리는 방향</b>이에요. 침체 탈출에 힘은 크지만 물가와 빚을 살펴야 해요.":c+g<0?"둘 다 경기를 <b>식히는 방향</b>이에요. 물가는 빠르게 잡히지만 침체 위험이 커요.":"둘 다 중립을 지켜 현재 흐름을 유지해요."}</p>`; },
       scene:S=>{
         const c=1-S.cb6, g=1-S.gv6, clash=c*g<0;
         const a=part("tower","cb",-210,0,{m:c>0?"sun":c<0?"acc":"steel"}), sc=part("macro3Scale","sc",0,0,{tilt:(c-g)*0.4,lm:"acc",rm:"sun",ltxt:"금",rtxt:"재"}), b=part("tower","gv",210,0,{m:g>0?"sun":g<0?"acc":"steel"});
         return {B:[a,sc,b],L:[above(a,["금리↓","금리 유지","금리↑"][S.cb6]),under(sc,clash?"정책 엇갈림!":c+g>0?"함께 확장":c+g<0?"함께 긴축":"중립",{tone:clash?"bad":"sun"}),above(b,["지출↑","지출 유지","지출↓"][S.gv6])],W:[{...link(a,sc),tone:clash?"bad":"road",flow:c?go2(1.5,c>0?"sun":"acc",1):null},{...link(b,sc),tone:clash?"bad":"road",flow:g?go2(1.5,g>0?"sun":"acc",1):null}]};
       }},
      {n:"경제 운영",k:"직접 해보기",h:"보리나라 5년을 운영해 봐요",legend:"입력에 따라 해마다 변하는 가상 모형이에요.",
       b:`<p>금리와 지출을 골라 5년을 운영해요. 목표는 <b>성장 2%, 물가 2%, 실업 4%</b>예요.</p>`,
       c:S=>{
         const yr=S.hist.length-1, done5=yr>=5, sh=done5?null:SHOCKS[yr];
         const btns=done5?act("simReset","새로 5년 도전하기"):act("simStep",`${yr+1}년 차 진행 (${sh.name})`)+act("simReset","처음부터",1);
         const msg=done5?`<b>성적표:</b> ${evalRun(S.hist)}`:`<b>${yr+1}년 차(${sh.name}):</b> ${sh.tip}`;
         return ctl(picks("기준금리","irPick",["인하","동결","인상"],S.irPick)+picks("정부 지출","fgPick",["늘리기","유지","줄이기"],S.fgPick)+GAP+btns)+`<p>${msg}</p>`;
       },
       scene:S=>{
         const p=S.hist.at(-1), histG=S.hist.map(x=>clamp((x.gdp+4)/11,0.05,0.95));
         const mn=part("monitor","tr",-220,0,{data:histG.length>1?histG:[0.55,0.55],st:p.gdp<0.5||p.inf>4.5?"bad":"ok"});
         const vals=[[p.gdp,"성장률",p.gdp<0.5?"bad":p.gdp>4?"sun":"green",Math.max(12,(p.gdp+4)*16)],[p.inf,"물가",p.inf>4?"bad":p.inf<0.5?"steel":"acc",Math.max(12,(p.inf+1)*16)],[p.unemp,"실업률",p.unemp>5.5?"bad":"sun",Math.max(12,p.unemp*14)],[p.debt,"국가 빚",p.debt>70?"bad":"violet",Math.max(12,p.debt*1.4)]];
         const B=vals.map((v,i)=>part("bar","m"+i,-55+i*105,0,{w:54,d:54,h:v[3],m:v[2],grow:1}));
         return {B:[mn,...B],L:[under(mn,`성장 추이 (${S.hist.length-1}년)`),...B.map((b,i)=>i%2?under(b,`${vals[i][1]} ${i===3?Math.round(vals[i][0]):vals[i][0].toFixed(1)}%`,{tone:vals[i][2]==="bad"?"bad":"mute"}):above(b,`${vals[i][1]} ${vals[i][0].toFixed(1)}%`,{tone:vals[i][2]==="bad"?"bad":"sun"}))],V:[[260,0,185]]};
       }}
    ]
  };
})();
