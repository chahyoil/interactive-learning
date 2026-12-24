"use strict";
/* ═════════ 2장 탄소와 되먹임 ═════════ */
{
  const q=v=>v.toFixed(1);
  // 숲·땅 블록: trees 나무 수, soil("rich"|"coal"|"frozen"|"thaw"), leaf("green"|"dry"|"snow")
  ART.climate2Forest=(w,d,h,o)=>{
    const soil=o.soil||"rich", leaf=o.leaf||"green", n=o.trees??4;
    const sm=soil==="coal"?["#4a4c56","#31343c","#202228"]:soil==="frozen"?["#d7e9f5","#b0cde0","#8eb1c8"]:soil==="thaw"?["#a68a6b","#7f664b","#5e4933"]:["#b38b67","#8d6746","#6c4c31"];
    const gm=leaf==="snow"?["#f7fbff","#dde9f3","#c4d6e6"]:leaf==="dry"?["#d9bf82","#b89a5a","#94793f"]:["#9ad4a0","#67b272","#4b9257"];
    const lm=leaf==="snow"?["#eef6fc","#c2d7e8","#9db9d0"]:leaf==="dry"?["#d9a55b","#b8813a","#8e5e24"]:["#76c483","#4b9d5b","#337742"];
    const sh=Math.max(14,h*.38), gh=Math.max(8,h*.14);
    let s=cube(0,0,0,w,d,sh,sm)+cube(0,0,sh,w,d,gh,gm);
    if(soil==="coal"){
      s+=onF(w*.1,sh*.24,w*.8,sh*.42,d,"#181b24",'class="k"')+onR(d*.14,sh*.24,d*.72,sh*.42,w,"#101219",'class="k"');
      for(let i=0;i<3;i++) s+=onF(w*(.18+i*.25),sh*.36,w*.12,sh*.16,d,"#525969");
    } else if(soil==="frozen"){
      for(let i=0;i<3;i++) s+=onF(w*(.14+i*.28),sh*.3,w*.18,sh*.35,d,"rgba(255,255,255,.45)");
    } else if(soil==="thaw"){
      for(let i=0;i<4;i++) s+=onF(w*(.1+i*.22),sh*.25,w*.14,sh*.4,d,i%2?"#9ec5de":"#5e4933");
    }
    const pos=[[w*.24,d*.26],[w*.72,d*.25],[w*.48,d*.48],[w*.25,d*.72],[w*.74,d*.7],[w*.48,d*.22]];
    const tz=sh+gh, th=Math.max(16,h-tz);
    for(let i=0;i<Math.min(n,pos.length);i++){
      const [tx,ty]=pos[i], tr=Math.min(w,d)*.14;
      s+=cyl(tx,ty,tz,Math.max(3,tr*.32),th*.36,["#9a7450","#7a5838","#5d4026"]);
      s+=cyl(tx,ty,tz+th*.32,tr,th*.36,lm)+cyl(tx,ty,tz+th*.62,tr*.68,th*.28,lm);
    }
    if(o.co2){
      const [a,b]=P(w*.5,d*.5,tz+th*.75);
      s+=`<circle class="n" cx="${q(a-10)}" cy="${q(b-6)}" r="4.2" style="fill:var(--bad)"/><circle class="n" cx="${q(a+8)}" cy="${q(b-12)}" r="3.4" style="fill:var(--sun)"/>`;
    }
    return s;
  };
  SIZE.climate2Forest=[112,96,88];

  // 바다 블록: ice(0~1 얼음 덮개), warm(0~1 수온), acid(0~1 산성화), shell(0|1 껍데기), deep(0|1 표층+심층)
  ART.climate2Ocean=(w,d,h,o)=>{
    const ice=Math.max(0,Math.min(1,o.ice||0)), warm=Math.max(0,Math.min(1,o.warm||0)), acid=Math.max(0,Math.min(1,o.acid||0));
    const mix=(a,b,t)=>Math.round(a+(b-a)*t);
    const col=(r1,g1,b1,r2,g2,b2,t)=>`rgb(${mix(r1,r2,t)},${mix(g1,g2,t)},${mix(b1,b2,t)})`;
    let top=col(106,184,228,236,158,118,warm*.65), fl=col(54,132,186,204,114,84,warm*.65), fr=col(34,96,148,166,84,60,warm*.65);
    if(acid>0){ top=col(106,184,228,158,194,152,acid*.85); fl=col(54,132,186,118,152,118,acid*.85); fr=col(34,96,148,88,118,92,acid*.85); }
    const hh=Math.max(12,h*(o.lvl??1));
    let s="";
    if(o.deep){
      const dh=hh*.56, sh=hh-dh;
      s+=cube(0,0,0,w,d,dh,["#28557d","#1d4163","#152f49"])+cube(0,0,dh,w,d,sh,[top,fl,fr]);
      s+=line([[w*.06,d,dh],[w*.94,d,dh]],"rgba(255,255,255,.5)",1.4);
    } else {
      s+=cube(0,0,0,w,d,hh,[top,fl,fr]);
    }
    for(let i=0;i<3;i++) s+=line([[w*.12,d*(.24+i*.25),hh],[w*.36,d*(.18+i*.25),hh],[w*.62,d*(.26+i*.25),hh],[w*.88,d*(.2+i*.25),hh]],"rgba(255,255,255,.45)",1.6);
    if(ice>0.03){
      const iw=w*(.24+.72*ice), id2=d*(.24+.72*ice), ix=(w-iw)/2, iy=(d-id2)/2, ih=5+ice*10;
      s+=cube(ix,iy,hh-1,iw,id2,ih,["#ffffff","#e1eff9","#bfd8eb"]);
      s+=onT(ix+4,iy+4,Math.max(4,iw-8),Math.max(4,id2-8),hh-1+ih,"rgba(255,255,255,.65)");
    }
    if(o.shell){
      const sc=Math.max(.32,1-acid*.68), [ax,ay]=P(w*.5,d*.52,hh*.58), r=15*sc;
      s+=`<circle cx="${q(ax)}" cy="${q(ay)}" r="${q(r)}" style="fill:#f9f1e1;stroke:#7a5e3b;stroke-width:${(1.2+sc*1.4).toFixed(1)}"/><path class="i" d="M${q(ax-r*.6)} ${q(ay+r*.2)}A${q(r*.6)} ${q(r*.6)} 0 1 1 ${q(ax+r*.5)} ${q(ay-r*.3)}" style="fill:none;stroke:#9c7a4c;stroke-width:1.6"/>`;
      if(acid>.45) s+=`<path class="i" d="M${q(ax-r*.3)} ${q(ay-r*.4)}L${q(ax+r*.2)} ${q(ay+r*.4)}" style="stroke:var(--bad);stroke-width:1.8"/>`;
    }
    return s;
  };
  SIZE.climate2Ocean=[120,100,74];

  // 대기·구름 블록: kind("air"|"vapor"|"low"|"high"), dots(CO2 알갱이), drops(물방울), glow(0|1)
  ART.climate2Cloud=(w,d,h,o)=>{
    const kind=o.kind||"air";
    let s="";
    if(kind==="low"){
      const m=["#ffffff","#e3ecf5","#c5d4e4"], bh=h*.46;
      s+=cube(w*.08,d*.14,h*.12,w*.84,d*.72,bh,m)+cube(w*.18,d*.22,h*.12+bh,w*.54,d*.48,h*.28,m)+cube(w*.54,d*.28,h*.12+bh*.8,w*.32,d*.42,h*.22,m);
      return s;
    }
    if(kind==="high"){
      const m=["rgba(255,255,255,.92)","rgba(220,235,248,.82)","rgba(195,216,236,.75)"];
      s+=cube(w*.04,d*.18,h*.56,w*.92,d*.26,8,m)+cube(w*.16,d*.52,h*.64,w*.76,d*.24,7,m);
      s+=line([[w*.08,d*.3,h*.68],[w*.92,d*.26,h*.7]],"rgba(255,255,255,.85)",2);
      return s;
    }
    const fill=o.glow?["rgba(248,212,147,.42)","rgba(238,176,74,.28)","rgba(207,138,36,.24)"]:kind==="vapor"?["rgba(190,228,252,.45)","rgba(130,192,238,.3)","rgba(92,160,216,.26)"]:["rgba(210,234,250,.44)","rgba(164,205,235,.28)","rgba(128,176,214,.25)"];
    s+=cube(0,0,0,w,d,h,fill);
    const cnt=kind==="vapor"?(o.drops??6):(o.dots??6);
    for(let i=0;i<Math.min(cnt,16);i++){
      const fx=.18+((i*37)%68)/100, fy=.18+((i*53+19)%64)/100, fz=.18+((i*29+11)%64)/100;
      const [ax,ay]=P(w*fx,d*fy,h*fz);
      const col=kind==="vapor"?"#3b8ed0":(i>=8?"var(--bad)":"var(--sun-d)");
      s+=`<circle class="n" cx="${q(ax)}" cy="${q(ay)}" r="${kind==="vapor"?4.2:3.8}" style="fill:${col}"/>`;
    }
    return s;
  };
  SIZE.climate2Cloud=[116,86,72];
}

const CARBONCYCLE=(()=>{
  const EV=[
    {t:"나무가 자랄 때",from:"air",to:"plant",ans:1,why:"식물이 햇빛으로 공기의 이산화탄소를 빨아들여 줄기와 잎을 만들어요."},
    {t:"낙엽이 썩을 때",from:"soil",to:"air",ans:0,why:"흙 속 미생물이 낙엽을 분해하며 탄소를 다시 공기로 내보내요."},
    {t:"바다에 녹을 때",from:"air",to:"ocean",ans:2,why:"공기와 맞닿은 바닷물 표면이 이산화탄소를 녹여 받아들여요."},
    {t:"석탄을 태울 때",from:"fuel",to:"air",ans:0,why:"땅속 화석 연료에 갇혀 있던 탄소가 타면서 공기로 쏟아져 나와요."}
  ];
  const TGT=["대기","식물","바다"];
  const PPM_GT=7.8; // 약 7.8 Gt CO2 ≈ 1 ppm (어림)
  const sim30=(hf,sink)=>{
    const sRate=sink/100, tot=hf*30, airGt=tot*(1-sRate), natGt=tot*sRate;
    return {tot,airGt,natGt,dPpm:airGt/PPM_GT,endPpm:420+airGt/PPM_GT};
  };
  return {
    id:"carbon-cycle",title:"탄소가 도는 길",sub:"탄소는 사라지지 않고 공기, 숲, 바다, 땅속 창고를 옮겨 다녀요.",
    legend:EX,key:"탄소 순환 저장고 대기 식물 흙 바다 화석연료 ppm Gt 광합성",
    init:()=>({step:0,ev:0,pick:-1,spd:0,em:40,bal:0,hf:40,sink:50}),
    enter:S=>{ if(S.step===1) S.pick=-1; },
    changed:(S,k)=>{ if(k==="ev") S.pick=-1; },
    goals:[["탄소가 머무는 다섯 창고",0],["창고 사이 탄소 화살표 잇기",1],["빠른 순환과 수억 년 순환",2],["1 ppm과 이산화탄소 무게 계산",3],["창고 흐름 30년 모의실험",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["큰 창고","5곳",0],["탄소 총량","거의 일정",1]];
      if(s===1) return [["고른 현상",EV[S.ev].t,0],["결과",S.pick<0?"고르는 중":S.pick===EV[S.ev].ans?"맞아요":"다시 골라요",1]];
      if(s===2) return [["고른 순환",S.spd?"느린 순환":"빠른 순환",0],["한 바퀴",S.spd?"수백만~수억 년":"수년~수백 년",1]];
      if(s===3){ const a=S.em/PPM_GT, k=S.em*.45/PPM_GT; return [["모두 남으면",`+${a.toFixed(1)} ppm`,0],["실제 증가(어림)",`+${k.toFixed(1)} ppm`,1]]; }
      if(s===4) return [["자연 주고받기","약 770 Gt 균형",0],["공기 순증가",S.bal?"연 +18~20 Gt":"거의 0 Gt",1]];
      if(s===5){ const r=sim30(S.hf,S.sink); return [["30년 뒤 농도",`약 ${Math.round(r.endPpm)} ppm`,1],["공기 증가",`+${r.dPpm.toFixed(1)} ppm`,0]]; }
      return [["꺼내 쓴 시간","수십 년",0],["자연 회복","수백~수만 년",1]];
    },
    steps:[
      {n:"다섯 창고",k:"개념",h:"탄소는 다섯 큰 창고를 돌아요",
       b:`<p>물이 구름과 강과 바다를 돌듯, 탄소도 <b>다섯 큰 창고</b>(대기, 식물, 흙, 바다, 땅속 화석 연료) 사이를 옮겨 다녀요.</p><p>탄소는 새로 생기거나 사라지지 않고 자리만 바뀌어요.</p>`,
       r:`식물 앱에서 배운 광합성이 공기의 탄소를 식물 창고로 옮기는 대표 길이에요. 땅속 연료와 깊은 바다가 가장 큰 창고예요.`,
       scene:()=>{
         const air=part("climate2Cloud","air",-230,-110,{kind:"air",dots:6});
         const pl=part("climate2Forest","plant",-10,-140,{trees:5,soil:"rich"});
         const sl=part("climate2Forest","soil",-200,115,{trees:0,soil:"rich",h:46});
         const oc=part("climate2Ocean","ocean",230,-40,{deep:1});
         const fu=part("db","fuel",120,140,{m:"navy",text:"C",fs:22});
         return {B:[air,pl,sl,oc,fu],
           L:[above(air,"대기",{tone:"sun"}),above(pl,"식물"),under(sl,"흙"),above(oc,"바다"),under(fu,"땅속 화석 연료")],
           W:[{...link(air,pl),flow:go2(2,"green",1)},{...link(pl,sl,{turn:"y"}),flow:go2(2.4,"sun",1)},{...link(air,oc,{at:100}),flow:go2(2.2,"acc",1)}]};
       }},
      {n:"화살표 잇기",k:"직접 해보기",h:"탄소는 어느 창고로 갈까요?",
       b:`<p>현상을 고른 뒤, 탄소가 <b>도착하는 창고</b>를 맞춰 화살표를 이어 보세요.</p>`,
       c:S=>{ const e=EV[S.ev], ok=S.pick===e.ans;
         return ctl(picks("현상 고르기","ev",EV.map(x=>x.t),S.ev)+GAP+picks("도착하는 창고는?","pick",TGT,S.pick))
           +`<p>${S.pick<0?"어느 창고로 갈지 골라 보세요. 그림 속 창고를 눌러도 돼요.":ok?`<b>맞아요!</b> ${e.why}`:`아쉬워요. ${e.t} 탄소가 어디에 쌓이는지 다시 생각해 봐요.`}</p>`;
       },
       scene:S=>{
         const e=EV[S.ev], ok=S.pick===e.ans;
         const air=part("climate2Cloud","air",-210,-90,{kind:"air",dots:ok&&e.to==="air"?12:6,glow:ok&&e.to==="air"?1:0,hit:["pick",0]});
         const pl=part("climate2Forest","plant",10,-120,{trees:ok&&e.to==="plant"?6:4,soil:"rich",hit:["pick",1]});
         const sl=part("climate2Forest","soil",-180,120,{trees:1,soil:"rich",h:52});
         const oc=part("climate2Ocean","ocean",230,0,{deep:1,hit:["pick",2]});
         const fu=part("db","fuel",100,140,{m:"navy",text:"C",fs:22});
         const map={air,plant:pl,soil:sl,ocean:oc,fuel:fu}, f=map[e.from], t=map[e.to];
         return {B:[air,pl,sl,oc,fu],
           L:[above(air,"대기",{tone:S.pick===0?(ok?"ok":"bad"):"sun"}),above(pl,"식물",{tone:S.pick===1?(ok?"ok":"bad"):"mute"}),under(sl,"흙"),above(oc,"바다",{tone:S.pick===2?(ok?"ok":"bad"):"mute"}),under(fu,"땅속 연료")],
           W:ok?[{...link(f,t),tone:"sun",arrow:1,flow:go2(1.2,e.to==="air"?"bad":"green",3)}]:[{...link(f,map[TGT[S.pick]==="대기"?"air":TGT[S.pick]==="식물"?"plant":"ocean"]||t),tone:S.pick<0?"mute":"bad",arrow:S.pick>=0?1:0}]};
       }},
      {n:"빠름과 느림",k:"직접 해보기",h:"며칠짜리 길과 수억 년짜리 길",
       b:`<p>지갑 속 잔돈은 날마다 돌지만, 땅속 금고는 수억 년 닫혀 있어요. 탄소 순환에도 <b>빠른 길</b>과 <b>느린 길</b>이 있어요.</p>`,
       c:S=>ctl(picks("어떤 순환을 볼까요?","spd",["빠른 순환","느린 순환"],S.spd))
         +`<p>${S.spd?"화산, 암석 풍화, 화석 연료 생성처럼 <b>수백만~수억 년</b>이 걸려요. 한 해 오가는 양은 1 Gt 미만으로 아주 작아요(예시).":"대기, 숲, 표층 바다 사이를 <b>수년~수백 년</b> 만에 돌아요. 해마다 수백 Gt이 오가지만 자연 상태에선 거의 균형을 이뤄요(예시)."}</p>`,
       r:`석탄·석유·천연가스는 수억 년 전 생물의 탄소가 느린 순환에 갇혀 만들어진 거대한 지하 금고예요.`,
       scene:S=>{
         const ck=part("clock","ck",-250,0,{t:S.spd?.92:.22,w:78,d:78,h:90});
         if(!S.spd){
           const air=part("climate2Cloud","air",-30,-110,{kind:"air",dots:7});
           const pl=part("climate2Forest","plant",-30,110,{trees:5});
           const oc=part("climate2Ocean","ocean",220,0,{deep:0});
           return {B:[ck,air,pl,oc],L:[under(ck,"수년~수백 년"),above(air,"대기",{tone:"sun"}),under(pl,"식물·흙"),above(oc,"표층 바다")],
             W:[{...link(air,pl),flow:go2(1.1,"green",3)},{...link(air,oc,{at:100}),flow:go2(1.1,"acc",3)}]};
         }
         const air=part("climate2Cloud","air",-30,-110,{kind:"air",dots:5});
         const fu=part("db","fuel",180,90,{m:"navy",text:"화석",fs:18});
         const rk=part("safe","rock",-30,115,{icon:"lock",m:"steel"});
         return {B:[ck,air,rk,fu],L:[under(ck,"수백만~수억 년"),above(air,"대기"),under(rk,"암석·지각"),above(fu,"화석 연료 금고",{tone:"sun"})],
           W:[{...link(air,rk),flow:go2(4.8,"sun",1)},{...link(rk,fu,{at:70}),flow:go2(5.2,"acc",1)}]};
       }},
      {n:"땅속 꺼내기",k:"직접 해보기",h:"금고를 열면 대기가 몇 ppm 오를까요?",legend:"1 ppm ≈ 약 7.8 Gt 이산화탄소로 계산한 예시예요.",
       b:`<p>사람이 땅속 연료를 태우면 느린 금고의 탄소가 빠른 대기로 옮겨가요. 이산화탄소 <b>약 7.8 Gt</b>이 공기에 더 쌓이면 농도가 <b>1 ppm</b> 올라요.</p>`,
       c:S=>{ const all=S.em/PPM_GT, air=S.em*.45/PPM_GT;
         return ctl(range("한 해 배출량 (예시)","em",S.em,0,100,10,S.em+" Gt","0 Gt","100 Gt"))
           +`<p>모두 공기에 남으면 <b>+${all.toFixed(1)} ppm</b>이지만, 숲과 바다가 절반 가까이 흡수해 실제로는 약 <b>+${air.toFixed(1)} ppm</b> 안팎 올라요.</p>`;
       },
       r:`요즘 전 세계 연간 배출량 약 40 Gt을 넣으면 해마다 약 2~3 ppm씩 오르는 관측 기록과 비슷해요.`,
       scene:S=>{
         const fu=part("db","fuel",-250,0,{m:"navy",text:"연료",fs:18,st:S.em>60?"busy":"ok"});
         const air=part("climate2Cloud","air",-10,0,{kind:"air",dots:Math.max(2,Math.round(2+S.em/7)),glow:S.em>=40?1:0});
         const b1=part("bar","bAll",175,-60,{w:52,d:48,h:Math.max(6,S.em/PPM_GT*12),m:"steel",grow:1});
         const b2=part("bar","bAir",265,50,{w:52,d:48,h:Math.max(6,S.em*.45/PPM_GT*12),m:"bad",grow:1});
         return {B:[fu,air,b1,b2],
           L:[under(fu,`배출 ${S.em} Gt`),above(air,"대기",{tone:"sun"}),above(b1,`전부 남으면 +${(S.em/PPM_GT).toFixed(1)}`),under(b2,`실제 +${(S.em*.45/PPM_GT).toFixed(1)} ppm`,{tone:"bad"})],
           W:[{...link(fu,air),flow:S.em?go2(Math.max(.8,2.6-S.em/50),"bad",Math.min(4,1+Math.floor(S.em/25))):null}],
           V:[[175,-60,170]]};
       }},
      {n:"자연 균형",k:"직접 해보기",h:"자연 배출이 훨씬 큰데 왜 문제가 될까요?",legend:"숫자는 해마다 오가는 양을 어림한 예시예요.",
       b:`<p>통장에 매달 770만 원 들어오고 770만 원 나가면 잔액은 그대로예요. 거기에 <b>40만 원만 매달 더 넣고 반만 빼면</b> 잔액은 계속 불어나요.</p>`,
       c:S=>ctl(picks("상황 고르기","bal",["자연만 있을 때","사람 배출을 더했을 때"],S.bal))
         +`<p>${S.bal?"사람이 연 약 <b>40 Gt</b>을 더하면 숲·바다가 절반쯤 흡수하지만, 남은 약 <b>18~20 Gt</b>이 해마다 공기에 쌓여요.":"숲과 바다가 해마다 약 <b>770 Gt</b> 안팎을 내뿜고 거의 똑같은 양을 다시 흡수해, 공기의 탄소는 거의 제자리예요."}</p>`,
       r:`핵심은 오가는 전체 크기가 아니라 들어오는 양과 나가는 양의 차이(순변화)예요.`,
       scene:S=>{
         const bOut=part("bar","out",-245,0,{w:74,d:66,h:154,m:"sun",grow:1});
         const bIn=part("bar","in",-85,0,{w:74,d:66,h:154,m:"green",grow:1});
         const bHu=part("bar","hu",95,0,{w:62,d:58,h:S.bal?52:4,m:S.bal?"bad":"off",grow:1});
         const bk=part("bucket","air",255,0,{n:S.bal?8:4,max:10});
         return {B:[bOut,bIn,bHu,bk],
           L:[above(bOut,"자연 방출 770",{tone:"sun"}),under(bIn,"자연 흡수 770",{tone:"ok"}),above(bHu,S.bal?"사람 +40 Gt":"사람 0 Gt",{tone:S.bal?"bad":"mute",dy:-44}),under(bk,S.bal?"공기 농도 상승":"공기 농도 균형",{tone:S.bal?"bad":"ok"})],
           W:[{...link(bHu,bk),flow:S.bal?go2(1.4,"bad",2):null}],V:[[-245,0,175]]};
       }},
      {n:"창고 모의실험",k:"직접 해보기",h:"흐름을 바꿔 30년을 돌려 봐요",legend:SIM+" (현재 420 ppm 출발 예시)",
       b:`<p>연간 배출량과 자연(숲·바다)의 흡수 비율을 바꿔 보세요. <b>30년 동안</b> 각 창고에 쌓이는 탄소를 바로 계산해요.</p>`,
       c:S=>{ const r=sim30(S.hf,S.sink);
         return ctl(range("연간 사람 배출","hf",S.hf,0,60,5,S.hf+" Gt/년","0 Gt","60 Gt")+range("숲·바다 흡수 비율","sink",S.sink,30,60,10,S.sink+"%","약함 30%","강함 60%"))
           +`<p>30년 누적 <b>${num(r.tot)} Gt</b> 가운데 공기에 ${num(r.airGt)} Gt이 남아, 농도가 약 <b>${Math.round(r.endPpm)} ppm</b>(+${r.dPpm.toFixed(1)})이 돼요.</p>`;
       },
       scene:S=>{
         const r=sim30(S.hf,S.sink);
         const fu=part("db","fuel",-260,0,{m:"navy",text:"연료",fs:17});
         const air=part("climate2Cloud","air",10,-125,{kind:"air",dots:Math.max(2,Math.min(16,Math.round(3+r.dPpm/10))),glow:r.dPpm>50?1:0});
         const pl=part("climate2Forest","plant",10,125,{trees:S.sink>=50?5:3,leaf:S.sink<40?"dry":"green"});
         const oc=part("climate2Ocean","ocean",240,0,{deep:1,acid:Math.min(1,r.natGt/1200)});
         return {B:[fu,air,pl,oc],
           L:[under(fu,`30년 ${num(r.tot)} Gt`),above(air,`대기 +${num(r.airGt)} Gt`,{tone:r.airGt>450?"bad":"sun"}),under(pl,`숲·흙 +${num(r.natGt*.52)} Gt`,{tone:"ok"}),above(oc,`바다 +${num(r.natGt*.48)} Gt`)],
           W:[{...link(fu,air,{turn:"y"}),flow:S.hf?go2(Math.max(.8,2.5-S.hf/30),"bad",Math.max(1,Math.round(S.hf/20))):null},
              {...link(air,pl),flow:S.hf?go2(1.8,"green",2):null},
              {...link(air,oc,{at:130}),flow:S.hf?go2(1.8,"acc",2):null}]};
       }},
      {n:"되돌아가는 시간",k:"개념",h:"꺼내 쓴 탄소는 쉽게 안 돌아가요",legend:"시간 규모를 비교한 예시 그림이에요.",
       b:`<p>배출을 오늘 멈춰도 공기의 이산화탄소가 바로 사라지지는 않아요. <b>빠른 창고</b>가 먼저 일부를 줄이고, 나머지는 아주 천천히 내려가요.</p><p>깊은 바다로 섞이는 데 수백 년, 암석으로 굳어지는 데는 수만 년 이상 걸려요.</p>`,
       r:`그래서 지금 탄소를 덜 꺼내 쓰는 것이 나중에 치우는 것보다 훨씬 중요해요. 다음 레슨에서 남은 ‘탄소 예산’을 계산해 봐요.`,
       scene:()=>{
         const b1=part("climate2Forest","s1",-230,0,{trees:5});
         const b2=part("climate2Ocean","s2",0,0,{deep:1});
         const b3=part("safe","s3",230,0,{icon:"lock",m:"steel",w:84,d:74,h:84});
         return {B:[b1,b2,b3],
           L:[above(b1,"수십 년",{tone:"ok"}),under(b1,"숲·표층 바다"),above(b2,"수백~수천 년",{tone:"sun"}),under(b2,"깊은 바다"),above(b3,"수만 년 이상",{tone:"bad"}),under(b3,"암석 풍화")],
           W:[{...link(b1,b2),flow:go2(1.6,"green",2)},{...link(b2,b3),flow:go2(4.2,"acc",1)}]};
       }}
    ]
  };
})();

const BUDGET_=(()=>{
  const GOALS=[{t:"1.5℃ 목표",lo:250,hi:500,mid:350},{t:"2.0℃ 목표",lo:900,hi:1350,mid:1150}];
  const PROBS=[
    {t:"50% 확률",lo:350,mid:500,hi:650,note:"절반 확률로 목표를 지켜요. 예산이 가장 넓지만 넘길 위험도 커요."},
    {t:"67% 확률",lo:250,mid:400,hi:550,note:"셋 중 둘 확률로 지켜요. 더 안전하게 잡을수록 남은 예산이 줄어요."},
    {t:"83% 확률",lo:150,mid:300,hi:420,note:"매우 안전하게 잡은 기준이에요. 같은 1.5℃ 목표라도 여유가 훨씬 작아요."}
  ];
  const BUD=400; // 예시 예산 400 Gt
  const cutSim=memo(cut=>{
    const ys=[]; let cum=0, hit=null;
    for(let t=0;t<24;t++){
      const e=40*Math.pow(1-cut/100,t);
      cum+=e;
      if(hit===null&&cum>=BUD) hit=t+1;
      ys.push({e,over:cum>BUD});
    }
    let tot80=0;
    for(let t=0;t<80;t++) tot80+=40*Math.pow(1-cut/100,t);
    return {ys,hit,tot80};
  });
  const DELAYS=[0,5,8];
  const delayPath=d=>{
    const rem=BUD-40*d, T=Math.max(1,Math.round(rem/20));
    const ys=seq(22,t=>t<d?40:t<d+T?Math.max(0,40*(1-(t-d)/T)):0);
    return {ys,rem,T,slope:40/T};
  };
  return {
    id:"carbon-budget",title:"탄소 예산",sub:"기온 상승을 정해진 선 안에 두려면, 더 낼 수 있는 탄소 총량에 한계가 있어요.",
    legend:EX,key:"탄소 예산 누적 배출 감축률 불확실성 범위 자연 흡수 순배출 0 넷제로",
    init:()=>({step:0,g:0,rate:40,pr:1,cut:4,share:50,dl:0,em:15,rem:5}),
    goals:[["누적 배출과 기온의 관계",0],["현재 속도로 남은 해 계산",1],["예산이 범위인 까닭",2],["감축률·시작 시점의 차이",3],["순 배출 0의 뜻",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["기온을 정하는 값","누적 배출량",1],["1,000 Gt당 상승","약 0.3~0.6℃",0]];
      if(s===1){ const g=GOALS[S.g]; return [["남은 예산(예시)",`${g.lo}~${g.hi} Gt`,0],["남은 해",`약 ${Math.round(g.lo/S.rate)}~${Math.round(g.hi/S.rate)}년`,1]]; }
      if(s===2){ const p=PROBS[S.pr]; return [["기준",p.t,0],["예시 예산 범위",`${p.lo}~${p.hi} Gt`,1]]; }
      if(s===3){ const r=cutSim(S.cut); return [["예산 소진",r.hit?`${r.hit}년째`:"80년 안 넘김",1],["연 감축률",S.cut+"%",0]]; }
      if(s===4) return [["자연 흡수",S.share+"%",0],["공기에 남는 몫",(100-S.share)+"%",1]];
      if(s===5){ const p=delayPath(DELAYS[S.dl]); return [["0까지 남은 기간",p.T+"년",1],["해마다 감축",`연 ${p.slope.toFixed(1)} Gt`,0]]; }
      const net=S.em-S.rem; return [["순 배출",`${net>0?"+":""}${net} Gt`,1],["목표",net<=0?"순 배출 0 달성":"아직 플러스",0]];
    },
    steps:[
      {n:"욕조 비유",k:"개념",h:"기온은 올해가 아니라 쌓인 양이에요",legend:"1,000 Gt당 약 0.45℃(범위 0.27~0.63℃) 어림 예시예요.",
       b:`<p>욕조 물 높이는 지금 수도꼭지를 튼 세기보다 <b>지금까지 들어간 물의 총량</b>이 정해요. 이산화탄소는 오래 남아 <b>누적 배출량</b>과 기온이 거의 비례해요.</p><p>그래서 목표 기온을 정하면 앞으로 낼 수 있는 <b>탄소 예산</b>이 정해져요.</p>`,
       r:`배출량을 절반으로 줄여도 0이 아니면 욕조 물은 계속 차올라요. 수위를 멈추려면 들어오는 양이 0에 가까워야 해요.`,
       scene:()=>{
         const tw=part("tower","emit",-240,0,{m:"navy"});
         const bk=part("bucket","tub",0,0,{n:7,max:10,w:104,d:104,h:120});
         const tb=part("bar","temp",230,0,{w:64,d:58,h:126,m:"bad",grow:1});
         return {B:[tw,bk,tb],
           L:[under(tw,"해마다 배출"),above(bk,"쌓인 탄소 (누적)",{tone:"sun"}),under(bk,"대기 욕조"),above(tb,"기온 상승",{tone:"bad"})],
           W:[{...link(tw,bk),flow:go2(1.4,"sun",3)},{...link(bk,tb),arrow:1,tone:"bad"}]};
       }},
      {n:"남은 예산",k:"직접 해보기",h:"지금 속도로 몇 해나 남았을까요?",legend:"기후 보고서 값을 단순화한 예시 범위예요.",
       b:`<p>세계는 해마다 이산화탄소를 대략 <b>40 Gt</b> 안팎 내뿜어요. 목표와 배출 속도를 바꿔 남은 해를 계산해 봐요.</p>`,
       c:S=>{ const g=GOALS[S.g], y1=Math.round(g.lo/S.rate), y2=Math.round(g.hi/S.rate);
         return ctl(picks("기온 상승 목표","g",GOALS.map(x=>x.t),S.g)+GAP+range("연간 배출량","rate",S.rate,20,60,5,S.rate+" Gt/년","20 Gt","60 Gt"))
           +`<p>남은 예산 약 <b>${g.lo}~${g.hi} Gt</b>(예시)를 연 ${S.rate} Gt씩 쓰면 <b>약 ${y1}~${y2}년</b> 만에 바닥나요.</p>`;
       },
       scene:S=>{
         const g=GOALS[S.g], midY=Math.round(g.mid/S.rate);
         const bk=part("bucket","bud",-220,0,{n:S.g?9:4,max:10,w:100,d:100,h:116});
         const ck=part("clock","ck",0,0,{t:Math.min(.98,midY/60),w:86,d:86,h:96,st:midY<15?"bad":"ok"});
         const b1=part("bar","yLo",170,-45,{w:50,d:46,h:Math.max(10,Math.min(180,g.lo/S.rate*3.2)),m:"sun",grow:1});
         const b2=part("bar","yHi",265,45,{w:50,d:46,h:Math.max(10,Math.min(180,g.hi/S.rate*3.2)),m:"acc",grow:1});
         return {B:[bk,ck,b1,b2],
           L:[under(bk,`${g.lo}~${g.hi} Gt`),above(ck,`연 ${S.rate} Gt 소비`),above(b1,`짧게 ${Math.round(g.lo/S.rate)}년`,{tone:"sun"}),under(b2,`길게 ${Math.round(g.hi/S.rate)}년`)],
           W:[{...link(bk,ck),flow:go2(Math.max(.8,3-S.rate/25),"sun",2)}],V:[[265,45,190]]};
       }},
      {n:"예산의 범위",k:"직접 해보기",h:"왜 하나의 숫자가 아니라 범위일까요?",legend:"1.5℃ 목표를 기준으로 만든 예시 범위예요.",
       b:`<p>탄소 예산은 <b>지킬 확률</b>, 메테인 감축 정도, 구름 같은 <b>되먹임 불확실성</b> 때문에 언제나 범위로 적어요.</p>`,
       c:S=>{ const p=PROBS[S.pr];
         return ctl(picks("얼마나 안전하게 지킬까요?","pr",PROBS.map(x=>x.t),S.pr))
           +`<p>예시 범위는 약 <b>${p.lo}~${p.hi} Gt</b>(중간 ${p.mid} Gt)예요. ${p.note}</p>`;
       },
       r:`예산 숫자 하나만 외우기보다, 어떤 확률 기준과 어느 해를 출발점으로 삼았는지 함께 읽어야 해요.`,
       scene:S=>{
         const p=PROBS[S.pr];
         const B=[["낮은 쪽",p.lo,"bad"],["중간값",p.mid,"sun"],["높은 쪽",p.hi,"acc"]].map(([t,v,m],i)=>({...part("bar","r"+i,-175+i*175,0,{w:78,d:70,h:v*.24,m,grow:1,delay:i*50}),t,v}));
         return {B,L:B.map((b,i)=>above(b,`${b.t} ${b.v} Gt`,{tone:["bad","sun",""][i]})),V:[[175,0,175]]};
       }},
      {n:"감축 속도",k:"직접 해보기",h:"해마다 줄이면 예산이 더 오래 가요",legend:SIM+" (예시 예산 400 Gt, 출발 연 40 Gt)",
       b:`<p>올해 연 40 Gt에서 시작해 해마다 일정 비율씩 줄여 볼게요. 빨간 막대는 <b>예산 400 Gt</b>을 넘긴 해예요.</p>`,
       c:S=>{ const r=cutSim(S.cut);
         return ctl(range("연간 감축률","cut",S.cut,0,12,1,S.cut+"%/년","그대로 0%","빠르게 12%"))
           +`<p>${!r.hit?`80년 누적 배출이 약 <b>${num(r.tot80)} Gt</b>으로 예산 400 Gt 안에 머물러요.`:`<b>${r.hit}년째</b>에 예산 400 Gt을 다 써요. ${S.cut<5?"조금씩 줄여서는 예산이 금세 바닥나요.":"더 빠르게 줄이면 예산 안에 들어와요."}`}</p>`;
       },
       scene:S=>{
         const r=cutSim(S.cut);
         const B=chart(r.ys.map(x=>x.e),{sp:24,w:18,d:54,unit:3.6,id:"cy",lag:8,tone:i=>r.ys[i].over?"bad":"acc"});
         const mark=r.hit?Math.min(23,r.hit-1):23;
         return {B,L:[above(B[0],"1년째 40 Gt",{tone:"mute"}),above(B[mark],r.hit?`${r.hit}년째 예산 초과`:"예산 안에 머무름",{tone:r.hit?"bad":"ok"})],V:[[0,0,165]]};
       }},
      {n:"절반만 남아요",k:"직접 해보기",h:"배출한 것의 약 절반만 공기에 남아요",legend:"최근 수십 년 평균을 바탕으로 만든 예시예요.",
       b:`<p>지금까지 사람이 낸 이산화탄소의 <b>약 절반</b>은 바다와 육지 숲이 공짜로 흡수해 줬어요. 만약 자연의 흡수가 약해지면 어떨까요?</p>`,
       c:S=>{ const air=100-S.share, gtAir=(40*air/100).toFixed(1), gtNat=(40*S.share/100).toFixed(1);
         return ctl(range("숲·바다 자연 흡수 비율","share",S.share,25,55,5,S.share+"%","약해짐 25%","현재 55%"))
           +`<p>연 40 Gt을 낼 때 공기에 <b>${gtAir} Gt(${air}%)</b>이 남고, 자연이 ${gtNat} Gt을 삼켜요. ${S.share<45?"자연 흡수가 줄면 같은 배출에도 예산이 훨씬 빨리 닳아요.":"자연의 도움 덕분에 절반 가까이 덜 쌓이고 있어요."}</p>`;
       },
       scene:S=>{
         const air=100-S.share, tw=part("tower","emit",-270,0,{m:"navy"});
         const cl=part("climate2Cloud","air",140,-130,{kind:"air",dots:Math.round(air/5),glow:air>55?1:0});
         const fr=part("climate2Forest","forest",140,0,{trees:S.share>=45?5:3,leaf:S.share<35?"dry":"green"});
         const oc=part("climate2Ocean","ocean",140,135,{warm:S.share<40?.7:.1});
         return {B:[tw,cl,fr,oc],
           L:[under(tw,"배출 40 Gt"),above(cl,`대기 ${air}%`,{tone:air>55?"bad":"sun"}),under(fr,`숲 약 ${Math.round(S.share*.52)}%`,{tone:"ok"}),under(oc,`바다 약 ${Math.round(S.share*.48)}%`)],
           W:[{...link(tw,cl,{at:-90}),flow:go2(1.2,"bad",Math.max(1,Math.round(air/20)))},
              {...link(tw,fr,{at:-90}),flow:go2(1.7,"green",S.share>35?2:1)},
              {...link(tw,oc,{at:-90}),flow:go2(1.7,"acc",S.share>35?2:1)}]};
       }},
      {n:"늦게 시작하면",k:"직접 해보기",h:"미룰수록 나중에 절벽처럼 줄여야 해요",legend:SIM+" (같은 예시 예산 400 Gt)",
       b:`<p>쓸 수 있는 총량(<b>그래프 아래 넓이</b>)은 400 Gt으로 같아요. 감축을 미루는 해만큼 나중에 훨씬 가파르게 줄여야 해요.</p>`,
       c:S=>{ const d=DELAYS[S.dl], p=delayPath(d);
         return ctl(picks("언제부터 줄일까요?","dl",["지금 바로","5년 뒤부터","8년 뒤부터"],S.dl))
           +`<p>${d?`${d}년 동안 ${d*40} Gt을 쓰고 남아, <b>${p.T}년</b> 만에 0으로 떨어뜨려야 해요(연 ${p.slope.toFixed(1)} Gt 감축).`:`지금 시작하면 <b>${p.T}년</b>에 걸쳐 해마다 ${p.slope.toFixed(1)} Gt씩 완만하게 줄일 수 있어요.`}</p>`;
       },
       r:`발전소와 공장을 하루아침에 바꿀 수는 없어서, 일찍 천천히 시작하는 편이 비용과 충격이 훨씬 작아요.`,
       scene:S=>{
         const d=DELAYS[S.dl], p=delayPath(d);
         const B=chart(p.ys,{sp:25,w:19,d:54,unit:3.6,id:"dl",lag:8,tone:i=>i<d?"bad":p.ys[i]>0?"acc":"steel"});
         return {B,L:[above(B[d],d?`${d}년 뒤 급감`:`완만한 감축`,{tone:d?"bad":"ok"}),under(B[Math.min(21,d+p.T)],`0 도달 (${d+p.T}년째)`,{tone:"sun"})],V:[[0,0,165]]};
       }},
      {n:"순 배출 0",k:"직접 해보기",h:"배출과 흡수가 같아지는 지점",legend:EX,
       b:`<p><b>순 배출 0(넷제로)</b>은 나오는 양과 사람이 줄여 없애는 흡수·포집 양이 같아, 대기에 더 쌓이지 않는 상태예요.</p>`,
       c:S=>{ const net=S.em-S.rem;
         return ctl(range("남은 배출량","em",S.em,0,40,5,S.em+" Gt","0 Gt","40 Gt")+range("흡수·포집량 (한계 있음)","rem",S.rem,0,15,5,S.rem+" Gt","0 Gt","15 Gt"))
           +`<p>${net<=0?`순 배출 <b>${net} Gt</b>! 대기에 탄소를 더 쌓지 않는 순 배출 0에 닿았어요.`:`아직 해마다 <b>+${net} Gt</b>이 쌓여요. 흡수·포집 규모에는 한계가 있어 먼저 배출 자체를 크게 줄여야 해요.`}</p>`;
       },
       scene:S=>{
         const net=S.em-S.rem;
         const tw=part("tower","emit",-240,0,{m:"navy",st:S.em>20?"busy":"ok"});
         const bk=part("bucket","air",0,0,{n:Math.max(1,Math.min(10,3+Math.round(net/4))),max:10});
         const rm=part("climate2Forest","rem",240,0,{trees:S.rem?Math.min(6,2+S.rem/3):1,leaf:S.rem?"green":"dry"});
         return {B:[tw,bk,rm],
           L:[under(tw,`배출 +${S.em} Gt`),above(bk,net<=0?"순 배출 0 달성!":`순증가 +${net} Gt`,{tone:net<=0?"ok":"bad"}),under(rm,`흡수·포집 -${S.rem} Gt`,{tone:"ok"})],
           W:[{...link(tw,bk),flow:S.em?go2(1.4,"bad",Math.max(1,Math.round(S.em/12))):null},
              {...link(bk,rm),flow:S.rem?go2(1.4,"green",Math.max(1,Math.round(S.rem/5))):null}]};
       }}
    ]
  };
})();

const ALBEDO=(()=>{
  const SURF=[
    {t:"새 눈",a:.80,kind:"ice",note:"햇빛의 약 80%를 거울처럼 튕겨 내요(예시)."},
    {t:"바다 얼음",a:.55,kind:"seaice",note:"절반 안팎의 햇빛을 되돌려 보내요(예시)."},
    {t:"사막 모래",a:.35,kind:"sand",note:"밝은 모래라 숲이나 바다보다 반사율이 높아요(예시)."},
    {t:"울창한 숲",a:.15,kind:"forest",note:"초록 잎이 햇빛 대부분을 흡수해요(예시)."},
    {t:"열린 바다",a:.06,kind:"ocean",note:"어두운 바닷물은 햇빛의 90% 이상을 삼켜요(예시)."}
  ];
  const LOOP=["① 기온이 조금 올라요","② 하얀 눈과 얼음이 녹아요","③ 어두운 바다·땅이 드러나요","④ 햇빛을 더 삼켜 다시 데워요"];
  // 1장 BALANCE_와 같은 복사 평형식: (340*(1-a)/5.67e-8)^0.25 - 273.15
  const eqT=a=>Math.pow(340*(1-a)/5.67e-8,.25)-273.15, eq0=eqT(.30);
  const REG=[
    {t:"적도 바다",mul:"0.7~0.9배",bar:8,note:"원래 얼음이 없어 반사율 되먹임이 거의 일어나지 않아요."},
    {t:"중위도 육지",mul:"1.0~1.3배",bar:12,note:"겨울철 눈 덮인 기간이 줄며 지구 평균보다 조금 더 올라요."},
    {t:"북극 지역",mul:"약 2~4배",bar:26,note:"얇은 바다 얼음이 녹아 어두운 바다가 넓게 드러나고, 차가운 공기층이 얕아 지표에 열이 갇혀요."}
  ];
  const FB=[
    {t:"얼음이 녹아 어두운 바다가 드러남",ans:0,why:"반사율이 낮아져 햇빛을 더 삼키니 처음 온난화를 키워요(양의 되먹임)."},
    {t:"뜨거워진 지표가 열을 더 많이 내보냄",ans:1,why:"온도가 오를수록 적외선 방출이 커져 온도 상승에 브레이크를 걸어요(음의 되먹임)."},
    {t:"공기가 따뜻해져 수증기가 늘어남",ans:0,why:"수증기도 온실가스라 열을 더 가두어 온난화를 키워요(양의 되먹임)."},
    {t:"영구동토가 녹아 메테인이 나옴",ans:0,why:"추가 온실가스가 대기로 나와 기온 상승을 더 키워요(양의 되먹임)."}
  ];
  return {
    id:"albedo",title:"얼음이 거울인 까닭",sub:"하얀 눈과 얼음이 녹아 어두운 바다가 드러나면, 지구는 햇빛을 더 많이 삼켜요.",
    legend:EX,key:"반사율 알베도 얼음 되먹임 고리 균형 온도 북극 증폭 양의 되먹임 음의 되먹임 빙상",
    init:()=>({step:0,sf:0,lp:0,alb:30,reg:2,fb:0,pick:-1}),
    enter:S=>{ if(S.step===5) S.pick=-1; },
    changed:(S,k)=>{ if(k==="fb") S.pick=-1; },
    acts:{nextLoop:S=>{ S.lp=(S.lp+1)%4; }},
    goals:[["반사율(알베도)의 뜻",0],["표면별 반사율 비교",1],["얼음-반사율 되먹임 고리",2],["반사율과 균형 온도 계산",3],["키우는 되먹임과 줄이는 되먹임",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["새 눈 반사율","약 0.80",0],["열린 바다","약 0.06",1]];
      if(s===1){ const f=SURF[S.sf]; return [["반사율(예시)",f.a.toFixed(2),0],["흡수하는 빛",`${Math.round(340*(1-f.a))} W/㎡`,1]]; }
      if(s===2) return [["고리 단계",`${S.lp+1} / 4`,1],["되먹임 방향","변화를 키움",0]];
      if(s===3){ const a=S.alb/100, dt=eqT(a)-eq0; return [["지구 반사율",a.toFixed(2),0],["균형 온도 변화",`${dt>=0?"+":""}${dt.toFixed(1)}℃`,1]]; }
      if(s===4) return [["고른 지역",REG[S.reg].t,0],["평균 대비 속도",REG[S.reg].mul,1]];
      if(s===5) return [["분류 결과",S.pick<0?"고르는 중":S.pick===FB[S.fb].ans?"맞아요":"다시 골라요",1]];
      return [["바다 얼음","반사율 변화 큼",0],["땅 위 빙상","해수면도 상승",1]];
    },
    steps:[
      {n:"빛의 거울",k:"개념",h:"밝은 면은 튕기고 어두운 면은 삼켜요",
       b:`<p>여름날 흰 옷보다 검은 옷이 더 뜨거운 까닭과 같아요. 표면이 햇빛을 되돌려 보내는 비율을 <b>반사율(알베도)</b>이라고 해요.</p><p>0이면 빛을 다 삼키고, 1이면 거울처럼 다 튕겨요.</p>`,
       r:`하얀 눈은 햇빛 대부분을 튕겨 지구를 식혀 주지만, 어두운 바닷물은 대부분을 삼켜 열로 바꿔요.`,
       scene:()=>{
         const ice=part("climate2Ocean","ice",-220,0,{ice:1});
         const fr=part("climate2Forest","fr",0,0,{trees:5});
         const oc=part("climate2Ocean","oc",220,0,{ice:0});
         return {B:[ice,fr,oc],
           L:[above(ice,"새 눈 약 0.80",{tone:"ok"}),under(ice,"빛을 많이 튕겨요"),above(fr,"숲 약 0.15"),above(oc,"바다 약 0.06",{tone:"bad"}),under(oc,"빛을 거의 삼켜요")],
           W:[{p:[[-220,0,150],[-220,0,85]],tone:"sun",arrow:1},{p:[[-200,0,85],[-150,-60,155]],tone:"sun",arrow:1},
              {p:[[220,0,150],[220,0,74]],tone:"bad",arrow:1}],V:[[0,0,160]]};
       }},
      {n:"반사율 비교",k:"직접 해보기",h:"표면마다 삼키는 빛이 달라요",legend:"지구 위 평균 햇빛 약 340 W/㎡를 기준으로 계산한 예시예요.",
       b:`<p>같은 햇빛 <b>340 W/㎡</b>가 비춰도, 표면이 무엇이냐에 따라 튕겨 나가는 양과 열로 삼키는 양이 크게 달라요.</p>`,
       c:S=>{ const f=SURF[S.sf], ref=Math.round(340*f.a), abs=340-ref;
         return ctl(picks("표면 고르기","sf",SURF.map(x=>x.t),S.sf))
           +`<p>반사율 약 <b>${f.a.toFixed(2)}</b>: 반사 ${ref} W/㎡, 흡수 <b>${abs} W/㎡</b>. ${f.note}</p>`;
       },
       scene:S=>{
         const f=SURF[S.sf], ref=340*f.a, abs=340-ref;
         const sf=f.kind==="forest"?part("climate2Forest","sf",-170,0,{trees:5}):f.kind==="sand"?part("climate2Forest","sf",-170,0,{trees:0,leaf:"dry",soil:"thaw",h:54}):part("climate2Ocean","sf",-170,0,{ice:f.kind==="ice"?1:f.kind==="seaice"?.65:0});
         const b1=part("bar","ref",75,-45,{w:64,d:58,h:Math.max(8,ref*.5),m:"sun",grow:1});
         const b2=part("bar","abs",205,45,{w:64,d:58,h:Math.max(8,abs*.5),m:"bad",grow:1});
         return {B:[sf,b1,b2],
           L:[under(sf,`${f.t} (${f.a.toFixed(2)})`),above(b1,`반사 ${Math.round(ref)} W/㎡`,{tone:"sun"}),under(b2,`흡수 ${Math.round(abs)} W/㎡`,{tone:"bad"})],
           V:[[205,45,180]]};
       }},
      {n:"되먹임 고리",k:"직접 해보기",h:"녹을수록 더 뜨거워지는 고리",
       b:`<p>기온이 올라 얼음이 녹으면 어두운 바다가 드러나요. 바다가 햇빛을 더 삼켜 기온이 또 올라요. 한 칸씩 따라가 보세요.</p>`,
       c:S=>ctl(act("nextLoop","다음 단계 따라가기"))
         +`<p><b>${LOOP[S.lp]}</b><br>${["작은 온난화가 출발점이에요.","밝은 얼음 거울이 줄어들기 시작해요.","반사율이 뚝 떨어져 어두운 물이 햇빛을 받아요.","늘어난 열이 다시 얼음을 더 녹이는 고리가 이어져요."][S.lp]}</p>`,
       r:`결과가 다시 원인으로 돌아와 변화를 키우는 이런 고리를 얼음-반사율 되먹임이라고 해요.`,
       scene:S=>{
         const iceVal=[.9,.55,.25,.1][S.lp];
         const mid=part("climate2Ocean","mid",0,0,{ice:iceVal,warm:S.lp*.25,w:104,d:86,h:62});
         const nd=[
           {id:"n0",x:-240,y:-125,t:"① 기온 상승"},
           {id:"n1",x:200,y:-125,t:"② 얼음 감소"},
           {id:"n2",x:200,y:125,t:"③ 반사율 하락"},
           {id:"n3",x:-240,y:125,t:"④ 햇빛 더 흡수"}
         ].map((q,i)=>part("pack",q.id,q.x,q.y,{w:62,d:52,h:44,m:i===S.lp?"sun":i<S.lp?"bad":"steel",text:String(i+1),fs:18}));
         const ls=["① 기온 상승","② 얼음 감소","③ 반사율 하락","④ 햇빛 더 흡수"];
         const W=[0,1,2,3].map(i=>({...link(nd[i],nd[(i+1)%4]),tone:i===S.lp?"sun":"road",arrow:1,flow:i===S.lp?go2(1.1,"bad",2):null}));
         return {B:[mid,...nd],
           L:[above(mid,`얼음 ${Math.round(iceVal*100)}%`,{tone:iceVal<.4?"bad":"ok"}),
              ...nd.map((b,i)=>(i<2?above:under)(b,ls[i],{tone:i===S.lp?"sun":"mute"}))],W};
       }},
      {n:"균형 온도",k:"직접 해보기",h:"반사율이 줄면 온도가 얼마나 오를까요?",legend:SIM+" (1장 복사 평형식 + 자연 온실효과 약 33℃ 예시)",
       b:`<p>1장 ‘들어오는 빛, 나가는 열’의 복사 평형식에 지구 평균 반사율을 넣어 볼게요. 지금 지구의 평균 반사율은 대략 <b>0.30</b>이에요.</p>`,
       c:S=>{ const a=S.alb/100, bare=eqT(a), sfc=bare+33, dt=bare-eq0;
         return ctl(range("지구 평균 반사율","alb",S.alb,24,36,1,a.toFixed(2),"어두워짐 0.24","밝아짐 0.36"))
           +`<p>반사율이 <b>${a.toFixed(2)}</b>이면 지표 어림 온도는 약 <b>${sfc.toFixed(1)}℃</b>예요(0.30 대비 <b>${dt>=0?"+":""}${dt.toFixed(1)}℃</b>). 반사율이 0.02만 줄어도 거의 1.8℃ 오르는 큰 효과예요.</p>`;
       },
       scene:S=>{
         const a=S.alb/100, dt=eqT(a)-eq0;
         const gl=part("globe","gl",-220,0,{w:96,d:96,h:126});
         const oc=part("climate2Ocean","oc",0,0,{ice:Math.max(0,Math.min(1,(a-.22)/.16)),warm:Math.max(0,Math.min(1,(.32-a)/.1))});
         const tb=part("bar","tb",220,0,{w:72,d:64,h:Math.max(10,95+dt*16),m:dt>.5?"bad":dt<-.5?"acc":"sun",grow:1});
         return {B:[gl,oc,tb],
           L:[under(gl,`반사율 ${a.toFixed(2)}`),above(oc,"얼음·눈 면적",{tone:"sun"}),above(tb,`0.30 대비 ${dt>=0?"+":""}${dt.toFixed(1)}℃`,{tone:dt>.5?"bad":dt<-.5?"ok":"sun"})],
           W:[{...link(gl,oc),flow:go2(1.6,"sun",2)},{...link(oc,tb),arrow:1}],V:[[220,0,190]]};
       }},
      {n:"북극이 더 빨리",k:"직접 해보기",h:"북극은 왜 더 빨리 더워질까요?",legend:"지역별 최근 수십 년 온난화 속도를 단순화한 예시 범위예요.",
       b:`<p>지구 전체가 평균 1℃ 오를 때 모든 곳이 똑같이 오르지 않아요. 지역을 골라 <b>온난화 속도</b>를 비교해 봐요.</p>`,
       c:S=>{ const r=REG[S.reg];
         return ctl(picks("지역 고르기","reg",REG.map(x=>x.t),S.reg))
           +`<p>${r.t}는 지구 평균의 <b>${r.mul}</b> 속도로 더워져요(예시). ${r.note}</p>`;
       },
       r:`이 현상을 북극 증폭이라고 해요. 바다 얼음이 얇고 육지가 북극해를 둘러싸고 있어 변화가 유난히 크게 나타나요.`,
       scene:S=>{
         const B=REG.map((r,i)=>part("bar","rb"+i,-190+i*190,-55,{w:68,d:58,h:r.bar*5.5,m:i===S.reg?(i===2?"bad":"sun"):"steel",grow:1,delay:i*50}));
         const G=[
           part("climate2Ocean","g0",-190,95,{ice:0,warm:.5,w:96,d:78,h:54}),
           part("climate2Forest","g1",0,95,{trees:4,leaf:"snow",w:96,d:78,h:66}),
           part("climate2Ocean","g2",190,95,{ice:.55,warm:.2,w:96,d:78,h:54})
         ];
         return {B:[...B,...G],
           L:[...B.map((b,i)=>above(b,`${REG[i].mul}`,{tone:i===S.reg?(i===2?"bad":"sun"):"mute"})),...G.map((g,i)=>under(g,REG[i].t))],
           V:[[190,-55,175]]};
       }},
      {n:"두 되먹임",k:"직접 해보기",h:"되먹임에는 두 종류가 있어요",
       b:`<p>변화를 더 키우는 <b>양의 되먹임</b>과, 변화를 줄여 안정시키는 <b>음의 되먹임</b>이 있어요. ‘양의’는 ‘좋다’가 아니라 ‘키운다’는 뜻이에요.</p>`,
       c:S=>{ const f=FB[S.fb], ok=S.pick===f.ans;
         return ctl(picks("사례 고르기","fb",["① 얼음 녹음","② 열 방출 증가","③ 수증기 증가","④ 영구동토 해빙"],S.fb)+GAP+picks("어느 되먹임일까요?","pick",["키우는 되먹임 (양)","줄이는 되먹임 (음)"],S.pick))
           +`<p><b>${f.t}</b><br>${S.pick<0?"변화를 키우는지 줄이는지 골라 보세요.":ok?`<b>맞아요!</b> ${f.why}`:`다시 생각해 봐요. 이 변화가 기온을 더 밀어 올릴까요, 브레이크를 걸까요?`}</p>`;
       },
       scene:S=>{
         const f=FB[S.fb], ok=S.pick===f.ans;
         const p1=part("pad","pos",-190,0,{w:190,d:160,h:12,m:"sun"});
         const p2=part("pad","neg",190,0,{w:190,d:160,h:12,m:"teal"});
         const cx=S.pick<0?0:S.pick===0?-190:190;
         const card=part("doc","card",cx,0,{z:12,w:66,d:28,h:76,m:S.pick<0?"white":ok?"green":"bad"});
         return {B:[p1,p2,card],
           L:[under(p1,"키우는 되먹임 (증폭)",{tone:"sun"}),under(p2,"줄이는 되먹임 (안정)",{tone:"ok"}),above(card,S.pick<0?"어느 쪽일까?":ok?"맞아요!":"다시 생각해요",{tone:S.pick<0?"sun":ok?"ok":"bad"})]};
       }},
      {n:"얼음과 빙상",k:"개념",h:"떠 있는 얼음과 땅 위 얼음은 달라요",
       b:`<p>북극해의 <b>바다 얼음</b>은 물에 떠 있어 녹아도 해수면은 거의 그대로지만, 반사율을 크게 낮춰 지구를 데워요.</p><p>반면 그린란드·남극의 <b>빙상</b>은 땅 위에 얹혀 있어 녹으면 바닷물 양까지 직접 늘려요.</p>`,
       r:`빙상이 녹고 바닷물이 데워져 해수면이 오르는 계산은 지구과학 앱(earth)의 ‘바닷물이 오르는 까닭’에서 이어서 볼 수 있어요.`,
       scene:()=>{
         const sea=part("climate2Ocean","sea",-210,0,{ice:.75,w:126,d:102,h:74});
         const land=part("climate2Forest","land",90,-50,{trees:0,soil:"frozen",leaf:"snow",w:116,d:92,h:90});
         const oc2=part("climate2Ocean","oc2",250,65,{ice:0,w:110,d:90,h:72});
         return {B:[sea,land,oc2],
           L:[above(sea,"바다 위 얼음",{tone:"sun"}),under(sea,"반사율 감소 큼"),above(land,"땅 위 빙상",{tone:"bad"}),under(oc2,"녹은 물 → 해수면 상승")],
           W:[{...link(land,oc2,{turn:"x"}),flow:go2(1.5,"acc",3),arrow:1}]};
       }}
    ]
  };
})();

const CLOUDWV=(()=>{
  const CL=[
    {t:"낮고 두꺼운 층운",ans:0,kind:"low",z:34,why:"하얗고 두꺼워 햇빛을 크게 튕겨요. 꼭대기가 지표와 온도 차가 작아 열 가둠은 약해요."},
    {t:"높은 새털구름(권운)",ans:1,kind:"high",z:115,why:"얇아서 햇빛은 잘 통과시키고, 아주 차가운 꼭대기가 나가는 적외선 열을 막아요."},
    {t:"바다 위 낮은 구름",ans:0,kind:"low",z:30,why:"어두운 바다를 밝은 구름으로 덮어 반사율을 크게 높여요."},
    {t:"비행기 뒤 높은 얼음 구름",ans:1,kind:"high",z:120,why:"높고 얇은 얼음 결정 구름이라 대체로 열을 가두는 쪽이 더 크다고 봐요(예시)."}
  ];
  // 2xCO2 복사강제력 약 3.7 W/m2, 플랑크 -3.2 W/m2/C (예시)
  const F2=3.7, PLANCK=-3.2;
  const SUM=[
    {t:"되먹임 없음",lam:0,note:"이산화탄소 두 배(약 3.7 W/㎡)에 자연 방출(플랑크)만 작동하면 약 1.2℃ 올라요(예시)."},
    {t:"+ 수증기·기온감률",lam:1.3,note:"따뜻해진 공기의 수증기가 열을 더 가둬 약 1.9℃로 커져요(예시)."},
    {t:"+ 얼음 반사율",lam:1.65,note:"눈과 얼음이 녹는 효과까지 더하면 약 2.4℃가 돼요(예시)."},
    {t:"+ 구름 (모두)",lam:2.05,note:"구름 되먹임(+0.4 예시)까지 더하면 약 3.2℃(범위 약 2.5~4.0℃)가 돼요."}
  ];
  const sensT=cf=>F2/Math.max(.5,-(PLANCK+1.65+cf));
  return {
    id:"feedback-wv",title:"수증기와 구름은 어떻게 돕나",sub:"공기가 따뜻해지면 수증기가 늘고 구름도 달라져, 처음 온난화를 키우거나 줄여요.",
    legend:EX,key:"수증기 되먹임 7% 낮은 구름 높은 구름 불확실성 기후 민감도 플랑크 폭주",
    init:()=>({step:0,dt:2,co2:10,wv:1,cl:0,pick:-1,cf:2,sum:3}),
    enter:S=>{ if(S.step===3) S.pick=-1; },
    changed:(S,k)=>{ if(k==="cl") S.pick=-1; },
    goals:[["기온과 수증기량(약 7%/℃)",0],["수증기 되먹임의 증폭",1],["낮은 구름과 높은 구름의 차이",2],["구름 불확실성과 되먹임 합산",4],["증폭돼도 폭주하지 않는 까닭",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const p=Math.round((Math.pow(1.07,S.dt)-1)*100); return [["기온 상승",`+${S.dt.toFixed(1)}℃`,0],["최대 수증기량",`+${p}%`,1]]; }
      if(s===1){ const b=S.co2/10, tot=S.wv?b*1.8:b; return [["이산화탄소만",`+${b.toFixed(1)}℃`,0],["수증기 포함",`+${tot.toFixed(1)}℃`,1]]; }
      if(s===2) return [["낮은 구름","주로 양산(식힘)",0],["높은 구름","주로 이불(데움)",1]];
      if(s===3) return [["구름 분류",S.pick<0?"고르는 중":S.pick===CL[S.cl].ans?"맞아요":"다시 골라요",1]];
      if(s===4){ const cf=(-0.2+S.cf*0.2); return [["구름 되먹임",`${cf>=0?"+":""}${cf.toFixed(1)} W/㎡/℃`,0],["2배 CO₂ 온도",`약 ${sensT(cf).toFixed(1)}℃`,1]]; }
      if(s===5){ const t=F2/-(PLANCK+SUM[S.sum].lam); return [["포함 단계",SUM[S.sum].t,0],["어림 상승",`약 ${t.toFixed(1)}℃`,1]]; }
      return [["증폭 배율","약 2~3배(예시)",0],["폭주 여부","브레이크가 더 큼",1]];
    },
    steps:[
      {n:"물 품는 공기",k:"직접 해보기",h:"따뜻한 공기는 수증기를 더 품어요",legend:SIM+" (1℃당 약 7% 증가 어림)",
       b:`<p>여름날 찬 컵 겉면에 물방울이 맺히는 까닭은 찬 공기가 수증기를 덜 품기 때문이에요. 기온이 <b>1℃</b> 오르면 공기가 품을 수 있는 수증기가 대략 <b>7%</b> 늘어요.</p>`,
       c:S=>{ const pctUp=Math.round((Math.pow(1.07,S.dt)-1)*100);
         return ctl(range("기온 상승","dt",S.dt,0,5,.5,`+${S.dt.toFixed(1)}℃`,"0℃","+5℃"))
           +`<p>+${S.dt.toFixed(1)}℃에서 공기는 수증기를 약 <b>+${pctUp}%</b> 더 품을 수 있어요. 그래서 더워질수록 집중호우 위험도 커져요.</p>`;
       },
       r:`물리학에서 클라우지우스-클라페롱 관계라고 불러요. 기온이 오를수록 곡선이 조금씩 더 가팔라져요.`,
       scene:S=>{
         const cl=part("climate2Cloud","vp",-220,0,{kind:"vapor",drops:Math.round(3+S.dt*2.4),w:116,d:86,h:84});
         const vals=seq(6,i=>Math.pow(1.07,i)*100-95);
         const B=chart(vals,{x:-30,sp:54,w:40,d:54,unit:3.2,id:"wv",tone:i=>Math.abs(i-S.dt)<.3?"sun":"acc"});
         const idx=Math.min(5,Math.round(S.dt));
         return {B:[cl,...B],L:[under(cl,`수증기 +${Math.round((Math.pow(1.07,S.dt)-1)*100)}%`),above(B[idx],`+${idx}℃`,{tone:"sun"})],V:[[240,0,175]]};
       }},
      {n:"수증기 되먹임",k:"직접 해보기",h:"수증기가 온난화를 크게 키워요",legend:"수증기 증폭을 약 1.8배(범위 1.5~2배)로 둔 예시예요.",
       b:`<p>수증기도 강한 온실가스예요. 하지만 수증기는 1~2주면 비로 떨어져 스스로 오래 못 남고, <b>기온을 따라 변하는 되먹임</b>으로 작동해요.</p>`,
       c:S=>{ const b=S.co2/10, tot=S.wv?b*1.8:b;
         return ctl(range("이산화탄소만으로 오른 온도","co2",S.co2,5,25,5,`+${b.toFixed(1)}℃`,"0.5℃","2.5℃")+picks("수증기 되먹임","wv",["끄기","켜기 (약 1.8배 예시)"],S.wv))
           +`<p>최종 온도 변화는 약 <b>+${tot.toFixed(1)}℃</b>예요. ${S.wv?"이산화탄소가 손잡이를 돌리면 수증기가 따라 늘어 효과를 거의 두 배 가까이 키워요.":"수증기 되먹임을 켜서 얼마나 커지는지 비교해 보세요."}</p>`;
       },
       scene:S=>{
         const b=S.co2/10, tot=S.wv?b*1.8:b;
         const c1=part("climate2Cloud","c2",-220,0,{kind:"air",dots:Math.round(4+b*4),glow:1});
         const vp=part("climate2Cloud","vp",0,0,{kind:"vapor",drops:S.wv?Math.round(4+b*4):2,st:S.wv?"ok":"off"});
         const bar=part("bar","t",220,0,{w:74,d:64,h:12+tot*38,m:S.wv?"bad":"sun",grow:1});
         return {B:[c1,vp,bar],
           L:[under(c1,`CO₂ +${b.toFixed(1)}℃`),above(vp,S.wv?"수증기 증가!":"되먹임 꺼짐",{tone:S.wv?"sun":"mute"}),above(bar,`합계 +${tot.toFixed(1)}℃`,{tone:S.wv?"bad":"sun"})],
           W:[{...link(c1,vp),flow:S.wv?go2(1.2,"sun",3):null},{...link(vp,bar),flow:go2(1.4,S.wv?"bad":"sun",2)}],V:[[220,0,200]]};
       }},
      {n:"두 얼굴의 구름",k:"개념",h:"구름은 양산이면서 이불이에요",
       b:`<p>구름은 <b>햇빛을 막아 식히는 양산</b>과, <b>땅의 열을 가둬 데우는 이불</b> 역할을 동시에 해요.</p><p>낮고 두꺼운 구름은 양산 효과가 크고, 높고 얇은 구름은 이불 효과가 커요.</p>`,
       r:`높은 구름은 아주 차가워서 우주로 적외선을 적게 내보내요. 그래서 땅에서 올라온 열을 가두는 효과가 커져요.`,
       scene:()=>{
         const g1=part("climate2Ocean","g1",-190,0,{ice:0,w:116,d:92,h:46});
         const c1=part("climate2Cloud","c1",-190,0,{z:66,kind:"low",w:116,d:86,h:56});
         const g2=part("climate2Ocean","g2",190,0,{ice:0,warm:.6,w:116,d:92,h:46});
         const c2=part("climate2Cloud","c2",190,0,{z:128,kind:"high",w:116,d:86,h:44});
         return {B:[g1,c1,g2,c2],
           L:[above(c1,"낮은 구름: 햇빛 반사",{tone:"ok"}),under(g1,"주로 식혀요"),above(c2,"높은 구름: 열 가둠",{tone:"bad"}),under(g2,"주로 데워요")],
           W:[{p:[[-220,0,190],[-195,0,124],[-140,-40,185]],tone:"sun",arrow:1},
              {p:[[190,0,48],[190,0,130],[220,15,52]],tone:"bad",arrow:1}],V:[[0,0,205]]};
       }},
      {n:"구름 짝짓기",k:"직접 해보기",h:"어떤 구름이 식히고 데울까요?",
       b:`<p>구름의 높이와 두께를 보고, 지구를 <b>주로 식히는지 데우는지</b> 짝지어 보세요.</p>`,
       c:S=>{ const c=CL[S.cl], ok=S.pick===c.ans;
         return ctl(picks("구름 고르기","cl",["낮은 층운","높은 새털구름","바다 낮은 구름","높은 얼음 구름"],S.cl)+GAP+picks("주로 어떤 효과일까요?","pick",["주로 식혀요 (양산)","주로 데워요 (이불)"],S.pick))
           +`<p><b>${c.t}</b>: ${S.pick<0?"높이와 두께를 보고 골라 보세요.":ok?`<b>맞아요!</b> ${c.why}`:"다시 생각해 봐요. 낮고 두꺼우면 양산, 높고 얇으면 이불이에요."}</p>`;
       },
       scene:S=>{
         const c=CL[S.cl], ok=S.pick===c.ans;
         const oc=part("climate2Ocean","oc",0,0,{ice:0,warm:c.ans?.55:.05,w:150,d:116,h:46});
         const cl=part("climate2Cloud","cl",0,0,{z:c.z+22,kind:c.kind,w:130,d:92,h:52});
         return {B:[oc,cl],
           L:[above(cl,c.t,{tone:"sun"}),under(oc,S.pick<0?"식힐까, 데울까?":ok?(c.ans?"열을 가둬요!":"햇빛을 튕겨요!"):"다시 골라 봐요",{tone:S.pick<0?"mute":ok?"ok":"bad"})],
           W:c.ans?[{p:[[0,0,48],[0,0,c.z+24],[34,16,52]],tone:"bad",arrow:1}]:[{p:[[-40,0,190],[0,0,c.z+72],[52,-36,185]],tone:"sun",arrow:1}],
           V:[[0,0,210]]};
       }},
      {n:"어려운 숙제",k:"직접 해보기",h:"구름은 아직 불확실성이 커요",legend:SIM+" (2배 CO₂ 기준, 구름 되먹임 범위 예시)",
       b:`<p>기온이 오를 때 구름이 어떻게 변할지는 <b>기후 예측에서 가장 불확실성이 큰 부분</b>이에요. 구름 되먹임 값을 바꿔 보세요.</p>`,
       c:S=>{ const cf=-0.2+S.cf*0.2, dt=sensT(cf);
         return ctl(range("구름 되먹임 가정 (예시)","cf",S.cf,0,5,1,`${cf>=0?"+":""}${cf.toFixed(1)} W/㎡/℃`,"약간 식힘 -0.2","꽤 키움 +0.8"))
           +`<p>이산화탄소가 두 배가 될 때 예상 상승폭이 약 <b>${dt.toFixed(1)}℃</b>로 달라져요. ${cf>=0.2?"최근 연구들은 대체로 온난화를 조금 키우는 쪽(+0.2~+0.6 안팎)에 무게를 둬요.":"구름이 식히는 쪽이라면 상승폭이 줄지만, 여전히 2℃는 넘어요."}</p>`;
       },
       scene:S=>{
         const cf=-0.2+S.cf*0.2;
         const mn=part("monitor","mon",-235,0,{data:[.25,.35,.5,.62,.75],st:cf>.4?"bad":cf>0?"busy":"ok"});
         const vals=[-0.2,cf,0.8].map(sensT), nm=["낮은 가정","지금 가정","높은 가정"];
         const B=vals.map((v,i)=>part("bar","cf"+i,-20+i*145,0,{w:64,d:58,h:v*34,m:i===1?"sun":i===2?"bad":"acc",grow:1}));
         return {B:[mn,...B],
           L:[under(mn,"기후 모형"),...B.map((b,i)=>(i%2?under:above)(b,`${nm[i]} ${vals[i].toFixed(1)}℃`,{tone:i===1?"sun":"mute"}))],V:[[270,0,190]]};
       }},
      {n:"되먹임 합산",k:"직접 해보기",h:"모든 되먹임을 차례로 더해 봐요",legend:SIM+" (이산화탄소 2배, 예시 계수 합산)",
       b:`<p>이산화탄소가 두 배가 되면 처음 힘은 같지만, 되먹임을 하나씩 켤 때마다 최종 기온 상승이 커져요.</p>`,
       c:S=>{ const t=F2/-(PLANCK+SUM[S.sum].lam);
         return ctl(picks("어디까지 더할까요?","sum",SUM.map(x=>x.t),S.sum))
           +`<p>예상 상승폭: 약 <b>${t.toFixed(1)}℃</b>. ${SUM[S.sum].note}</p>`;
       },
       r:`이산화탄소가 두 배일 때 오르는 최종 온도를 평형 기후 민감도라고 하며, 최근 보고서는 대략 2.5~4.0℃ 범위를 유력하게 봐요.`,
       scene:S=>{
         const vals=SUM.map(x=>F2/-(PLANCK+x.lam));
         const B=vals.map((v,i)=>part("bar","sm"+i,-210+i*140,0,{w:72,d:62,h:v*46,m:i===S.sum?"sun":i<S.sum?"acc":"off",grow:1,delay:i*45}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${SUM[i].t} ${vals[i].toFixed(1)}℃`,{tone:i===S.sum?"sun":"mute"})),V:[[210,0,190]]};
       }},
      {n:"폭주 없는 이유",k:"개념",h:"증폭돼도 끝없이 오르진 않아요",legend:"증폭 계수 약 0.62를 예로 든 수렴 그림이에요.",
       b:`<p>메아리가 울릴 때마다 소리가 절반씩 줄면, 다 합쳐도 처음의 두 배에서 멈춰요. 기후 되먹임도 <b>한 바퀴 돌 때마다 작아져요</b>.</p><p>지표가 뜨거워질수록 우주로 내보내는 적외선 열(<b>플랑크 브레이크</b>)이 훨씬 크게 늘어나기 때문이에요.</p>`,
       r:`그래서 되먹임은 온난화를 약 2~3배 키우지만, 지구가 금성처럼 끝없이 폭주하지는 않아요. 그래도 2~3배 증폭만으로 영향은 매우 커요.`,
       scene:()=>{
         const st=[1.16,0.72,0.45,0.28,0.17,0.11];
         const B=chart(st,{sp:76,w:52,d:58,unit:115,id:"cv",lag:45,tone:i=>i===0?"sun":i===5?"green":"acc"});
         return {B,L:[above(B[0],"처음 1.2℃",{tone:"sun"}),above(B[2],"점점 작아져요"),under(B[5],"약 3℃에서 멈춤",{tone:"ok"})],V:[[0,0,175]]};
       }}
    ]
  };
})();

const OCEANCO2=(()=>{
  const phOf=ppm=>8.20-0.65*Math.log10(ppm/280);
  const hRatio=ph=>Math.pow(10,8.20-ph);
  const PHS=[{t:"산업화 전",ph:8.2},{t:"지금",ph:8.1},{t:"중간 경로",ph:8.0},{t:"고배출 경로",ph:7.9}];
  const solOf=sst=>Math.round(100*Math.exp(-0.032*(sst-5)));
  const FR=[
    {t:"건강한 숲",trees:5,leaf:"green",soil:"rich",dir:"in",note:"나무가 자라며 이산화탄소를 흡수해요. 최근 육지 숲은 사람 배출의 약 25~30%를 맡아요(예시)."},
    {t:"가뭄과 폭염",trees:3,leaf:"dry",soil:"thaw",dir:"weak",note:"물이 부족하고 너무 더우면 식물이 숨구멍을 닫아 탄소 흡수가 크게 줄어요."},
    {t:"큰 산불·벌채",trees:1,leaf:"dry",soil:"coal",dir:"out",note:"나무에 저장해 둔 탄소가 한꺼번에 공기로 돌아가, 흡수원이 배출원으로 바뀔 수 있어요."}
  ];
  return {
    id:"ocean-uptake",title:"바다가 삼키는 탄소",sub:"바다가 사람이 낸 이산화탄소의 약 4분의 1을 삼켜 주지만, 그 대가로 바닷물이 변해요.",
    legend:EX,key:"바다 흡수 해양 산성화 탄산 pH 껍데기 조개 산호 수온 용해도 숲 한계",
    init:()=>({step:0,ppm:420,pi:1,sph:81,day:0,sst:15,fr:0}),
    enter:S=>{ if(S.step===3) S.day=0; },
    acts:{
      soak:S=>{ if(S.day>=30) return false; S.day++; if(S.day>=30) return false; },
      resetSh:S=>{ S.day=0; }
    },
    goals:[["바다가 흡수하는 4분의 1",0],["이산화탄소와 바닷물 산성화",1],["pH 로그 눈금 이해하기",2],["조개 껍데기 용해 모의실험",3],["따뜻한 바다와 숲의 한계",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["바다 흡수 몫","약 4분의 1",1],["육지 숲","약 25~30%",0]];
      if(s===1){ const ph=phOf(S.ppm); return [["대기 농도",S.ppm+" ppm",0],["표층 바다 pH",`약 ${ph.toFixed(2)}`,1]]; }
      if(s===2){ const p=PHS[S.pi]; return [["pH",p.ph.toFixed(1),0],["수소 이온 양",`${hRatio(p.ph).toFixed(2)}배`,1]]; }
      if(s===3){ const ph=S.sph/10, loss=Math.min(75,Math.max(0,(8.2-ph)*S.day*4.2)); return [["pH / 경과",`${ph.toFixed(1)} · ${S.day}일`,0],["껍데기 남은 두께",`${Math.round(100-loss)}%`,1]]; }
      if(s===4) return [["바닷물 온도",S.sst+"℃",0],["탄소 녹는 힘(예시)",`${solOf(S.sst)}%`,1]];
      if(s===5) return [["숲의 상태",FR[S.fr].t,0],["탄소 흐름",FR[S.fr].dir==="out"?"공기로 방출":"숲으로 흡수",1]];
      return [["낮은 배출 때","자연이 더 큰 비율 흡수",0],["높은 배출 때","자연 흡수 비율 하락",1]];
    },
    steps:[
      {n:"거대한 스펀지",k:"개념",h:"사람이 낸 탄소의 4분의 1을 삼켜요",legend:"최근 수십 년 평균 비중을 단순화한 예시예요.",
       b:`<p>바다는 지구에서 가장 큰 탄소 스펀지예요. 사람이 내뿜는 이산화탄소의 <b>대략 4분의 1</b>을 바다가, 또 4분의 1 남짓을 육지 숲이 흡수해 줘요.</p><p>바다가 도와준 덕분에 기온 상승이 그만큼 늦춰졌지만, 바닷물도 대가를 치러요.</p>`,
       r:`공기와 맞닿은 표층 바다가 이산화탄소를 녹여 들이고, 해류가 천천히 깊은 바다로 옮겨요.`,
       scene:()=>{
         const tw=part("tower","emit",-260,0,{m:"navy"});
         const air=part("climate2Cloud","air",120,-130,{kind:"air",dots:9,glow:1});
         const fr=part("climate2Forest","fr",120,0,{trees:5});
         const oc=part("climate2Ocean","oc",120,135,{deep:1});
         return {B:[tw,air,fr,oc],
           L:[under(tw,"사람 배출 100%"),above(air,"대기 약 45%",{tone:"sun"}),under(fr,"육지 숲 약 28%",{tone:"ok"}),under(oc,"바다 약 27%")],
           W:[{...link(tw,air,{at:-80}),flow:go2(1.3,"bad",3)},{...link(tw,fr,{at:-80}),flow:go2(1.7,"green",2)},{...link(tw,oc,{at:-80}),flow:go2(1.7,"acc",2)}]};
       }},
      {n:"탄산수 반응",k:"직접 해보기",h:"이산화탄소가 녹으면 산성 쪽으로 기울어요",legend:SIM+" (표층 해수 평균 pH 어림)",
       b:`<p>탄산수가 톡 쏘는 까닭은 물에 녹은 이산화탄소가 <b>탄산</b>을 만들기 때문이에요. 바닷물도 이산화탄소를 많이 녹일수록 <b>pH가 낮아져요</b>.</p>`,
       c:S=>{ const ph=phOf(S.ppm), r=hRatio(ph);
         return ctl(range("대기 CO₂ 농도","ppm",S.ppm,280,800,40,S.ppm+" ppm","산업화 전 280","고배출 800"))
           +`<p>표층 바다 pH가 약 <b>${ph.toFixed(2)}</b>로 내려가고, 수소 이온이 산업화 전의 약 <b>${r.toFixed(2)}배</b>가 돼요.</p>`;
       },
       r:`바닷물은 원래 약알칼리성(pH 8.2 안팎)이라 강산이 되는 건 아니지만, 산성 쪽으로 기우는 이 변화를 해양 산성화라고 해요.`,
       scene:S=>{
         const ph=phOf(S.ppm), ac=Math.max(0,Math.min(1,(8.2-ph)/.35));
         const cl=part("climate2Cloud","air",-220,0,{kind:"air",dots:Math.round(3+(S.ppm-280)/45),glow:S.ppm>480?1:0});
         const oc=part("climate2Ocean","oc",0,0,{acid:ac,deep:1});
         const gb=part("bar","ph",220,0,{w:68,d:60,h:Math.max(20,160-ac*120),m:ac>.6?"bad":ac>.25?"sun":"teal",grow:1});
         return {B:[cl,oc,gb],
           L:[under(cl,`대기 ${S.ppm} ppm`),above(oc,`pH 약 ${ph.toFixed(2)}`,{tone:ac>.5?"bad":"sun"}),under(gb,`수소 이온 ${hRatio(ph).toFixed(2)}배`)],
           W:[{...link(cl,oc),flow:go2(Math.max(.8,2.2-ac),"acc",3)},{...link(oc,gb),arrow:1}],V:[[220,0,185]]};
       }},
      {n:"pH 눈금 읽기",k:"직접 해보기",h:"0.1 차이는 생각보다 아주 커요",legend:"pH는 1 줄어들 때마다 수소 이온이 10배 되는 로그 눈금이에요.",
       b:`<p>pH가 8.2에서 8.1로 겨우 0.1 줄었을 뿐인데 왜 걱정할까요? pH는 한 칸마다 <b>10배</b> 커지는 눈금이라 0.1만 내려가도 변화가 커요.</p>`,
       c:S=>{ const p=PHS[S.pi], r=hRatio(p.ph), pctMore=Math.round((r-1)*100);
         return ctl(picks("시기·경로 고르기","pi",PHS.map(x=>`${x.t} (${x.ph.toFixed(1)})`),S.pi))
           +`<p>pH <b>${p.ph.toFixed(1)}</b>이면 산업화 전(8.2)보다 수소 이온이 <b>${r.toFixed(2)}배</b>(${pctMore?`+${pctMore}%`:"기준"})예요. 0.3 내려가면 무려 두 배가 돼요.</p>`;
       },
       scene:S=>{
         const B=PHS.map((p,i)=>part("bar","ph"+i,-210+i*140,0,{w:74,d:62,h:hRatio(p.ph)*76,m:i===S.pi?(i>=2?"bad":"sun"):"acc",grow:1,delay:i*45}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${PHS[i].ph.toFixed(1)} · ${hRatio(PHS[i].ph).toFixed(2)}배`,{tone:i===S.pi?"sun":"mute"})),V:[[210,0,185]]};
       }},
      {n:"껍데기 위기",k:"직접 해보기",h:"조개와 산호가 집을 짓기 힘들어져요",legend:"껍데기 약화를 단순화한 예시 모의실험이에요.",
       b:`<p>수소 이온이 늘어나면 조개·산호·플랑크톤이 껍데기를 만들 때 쓰는 <b>탄산 이온</b>을 빼앗아요. pH를 정하고 30일을 지켜보세요.</p>`,
       c:S=>{ const ph=S.sph/10, loss=Math.min(75,Math.max(0,(8.2-ph)*S.day*4.2)), rem=Math.round(100-loss);
         return ctl(range("바닷물 pH","sph",S.sph,77,82,1,"pH "+ph.toFixed(1),"산성화 7.7","산업화 전 8.2")+GAP+playBtn("soak","30일 지켜보기",160)+act("resetSh","새 껍데기",1))
           +`<p>${S.day}일째 껍데기 두께 <b>${rem}%</b>(예시). ${rem>90?"탄산 이온이 넉넉해 껍데기가 튼튼해요.":rem>65?"껍데기를 만드는 데 에너지가 더 들고 점점 얇아져요.":"껍데기가 녹고 약해져 어린 생물이 자라기 아주 힘들어요."}</p>`;
       },
       scene:S=>{
         const ph=S.sph/10, loss=Math.min(75,Math.max(0,(8.2-ph)*S.day*4.2)), ac=Math.min(1,loss/65);
         const ck=part("clock","ck",-230,0,{t:S.day/30,w:78,d:78,h:88});
         const oc=part("climate2Ocean","oc",0,0,{acid:ac,shell:1,w:136,d:110,h:82});
         const bar=part("bar","sh",230,0,{w:68,d:58,h:Math.max(10,(100-loss)*1.5),m:loss>35?"bad":loss>12?"sun":"green",grow:1});
         return {B:[ck,oc,bar],
           L:[under(ck,`${S.day} / 30일`),above(oc,`pH ${ph.toFixed(1)}`,{tone:ac>.45?"bad":"sun"}),above(bar,`껍데기 ${Math.round(100-loss)}%`,{tone:loss>35?"bad":"ok"})],
           V:[[230,0,180]]};
       }},
      {n:"따뜻한 바다",k:"직접 해보기",h:"바다가 데워지면 탄소를 덜 녹여요",legend:"기체 용해도 변화를 단순화한 예시 계산이에요.",
       b:`<p>미지근한 사이다는 차가운 사이다보다 김이 훨씬 빨리 빠져요. 바닷물도 <b>온도가 오를수록 이산화탄소를 덜 녹여요</b>.</p>`,
       c:S=>{ const sol=solOf(S.sst);
         return ctl(range("바닷물 온도","sst",S.sst,5,30,5,S.sst+"℃","차가움 5℃","따뜻함 30℃"))
           +`<p>5℃를 100%로 두면 ${S.sst}℃에서는 녹는 힘이 약 <b>${sol}%</b>로 줄어요(예시). ${S.sst>=20?"바다가 데워져 탄소를 덜 삼키면 공기에 더 남아 온난화가 커져요.":"차가운 극지방 바다가 따뜻한 열대 바다보다 탄소를 훨씬 잘 녹여요."}</p>`;
       },
       r:`따뜻해진 바다는 표층과 심층이 덜 섞여서, 표층의 탄소를 깊은 바다로 보내는 힘도 함께 약해져요.`,
       scene:S=>{
         const sol=solOf(S.sst), wm=(S.sst-5)/25;
         const cl=part("climate2Cloud","air",-210,0,{kind:"air",dots:Math.round(4+wm*8),glow:wm>.6?1:0});
         const oc=part("climate2Ocean","oc",0,0,{warm:wm,deep:1});
         const bar=part("bar","sol",220,0,{w:68,d:58,h:sol*1.5,m:wm>.6?"bad":wm>.3?"sun":"acc",grow:1});
         return {B:[cl,oc,bar],
           L:[under(cl,"대기 CO₂"),above(oc,`수온 ${S.sst}℃`,{tone:wm>.6?"bad":"sun"}),above(bar,`용해도 ${sol}%`)],
           W:[{...link(cl,oc,{back:wm>.75}),flow:go2(1.2+wm*1.5,wm>.6?"bad":"acc",wm>.6?1:3)}],V:[[220,0,180]]};
       }},
      {n:"숲의 한계",k:"직접 해보기",h:"육지 숲도 돕지만 한계가 있어요",
       b:`<p>이산화탄소가 늘면 식물이 더 잘 자라기도 하지만, <b>가뭄·폭염·산불</b>이 잦아지면 숲의 흡수력이 뚝 떨어져요.</p>`,
       c:S=>{ const f=FR[S.fr];
         return ctl(picks("숲의 상태","fr",FR.map(x=>x.t),S.fr))
           +`<p>${f.note}</p>`;
       },
       r:`그래서 나무를 심는 일은 소중하지만, 화석 연료 배출을 줄이는 일을 대신할 수는 없어요.`,
       scene:S=>{
         const f=FR[S.fr];
         const cl=part("climate2Cloud","air",-190,0,{kind:"air",dots:f.dir==="out"?12:6,glow:f.dir==="out"?1:0});
         const fr=part("climate2Forest","fr",170,0,{trees:f.trees,leaf:f.leaf,soil:f.soil,co2:f.dir==="out"?1:0,w:130,d:106,h:96});
         return {B:[cl,fr],
           L:[above(cl,"대기",{tone:"sun"}),above(fr,f.t,{tone:f.dir==="out"?"bad":f.dir==="weak"?"sun":"ok"}),under(fr,f.dir==="out"?"탄소가 빠져나가요":f.dir==="weak"?"흡수가 줄어요":"탄소를 삼켜요")],
           W:[{...link(cl,fr,{back:f.dir==="out"}),arrow:1,flow:go2(f.dir==="weak"?3:1.2,f.dir==="out"?"bad":"green",f.dir==="weak"?1:3)}]};
       }},
      {n:"약해지는 도움",k:"개념",h:"바다와 숲이 영원히 절반을 맡진 않아요",legend:"배출 경로에 따른 자연 흡수 비율 변화 예시예요.",
       b:`<p>배출이 적을 때는 바다와 숲이 배출량의 <b>60% 이상</b>도 흡수해 줄 수 있어요. 하지만 고배출로 갈수록 자연의 흡수 <b>비율</b>이 떨어져요.</p><p>결국 많이 낼수록 공기에 남는 몫이 더 커져요.</p>`,
       r:`바다의 산성화, 수온 상승, 숲의 건조화가 겹치면 자연의 무료 도움은 점점 줄어들어요.`,
       scene:()=>{
         const nm=["낮은 배출","중간 배출","높은 배출"], nat=[65,52,38], air=[35,48,62];
         const B=[], L=[];
         [0,1,2].forEach(i=>{
           const x=-210+i*210;
           const b1=part("bar","n"+i,x-32,-20,{w:46,d:46,h:nat[i]*2.2,m:"teal",grow:1,delay:i*40});
           const b2=part("bar","a"+i,x+32,20,{w:46,d:46,h:air[i]*2.2,m:i===2?"bad":"sun",grow:1,delay:i*40+20});
           B.push(b1,b2);
           L.push(above(b1,`자연 ${nat[i]}%`,{tone:"ok"}),under(b2,`${nm[i]} · 공기 ${air[i]}%`,{tone:i===2?"bad":"mute"}));
         });
         return {B,L,V:[[210,0,175]]};
       }}
    ]
  };
})();

const DELAY=(()=>{
  // 1단계: 50년 시간 지연 모형 (바다 열관성 단순화 예시)
  const delayCurve=(cut,yr)=>{
    const pts=seq(11,i=>{
      const t=i*5;
      const keep=1.2+0.032*t;
      const drop=1.2+0.32*(1-Math.exp(-t/18))-0.004*Math.max(0,t-15);
      return cut?drop:keep;
    });
    return {pts,now:pts[Math.round(yr/5)]};
  };
  // 2단계: CO2 vs CH4 잔존 비율 (단순화 예시)
  const co2Left=t=>0.22+0.28*Math.exp(-t/350)+0.28*Math.exp(-t/35)+0.22*Math.exp(-t/4);
  const ch4Left=t=>Math.exp(-t/12);
  // 3~4단계: 21세기 말 예시 경로 (산업화 전 대비, 예시 범위)
  const SCEN=[
    {t:"많이 줄임 (저배출)",lo:1.3,mid:1.6,hi:2.0,note:"빠르게 순 배출 0에 가까워지는 경로예요. 기온이 2℃ 아래에서 안정될 가능성이 커요."},
    {t:"중간 경로",lo:2.1,mid:2.7,hi:3.5,note:"지금 수준의 노력이 이어질 때를 가정한 경로예요. 극한 날씨가 훨씬 잦아져요."},
    {t:"많이 배출 (고배출)",lo:3.3,mid:4.4,hi:5.7,note:"화석 연료를 계속 늘려 쓰는 경로예요. 21세기 말 4℃ 안팎까지 오를 수 있어요."}
  ];
  const TIPS=[
    {t:"열대 산호초",lv:t=>t>=2.0?2:t>=1.5?1:0,desc:t=>t>=2.0?"대부분 큰 피해 위험":"1.5℃ 안팎도 위험 큼"},
    {t:"그린란드·서남극 빙상",lv:t=>t>=3.0?2:t>=2.0?1:0,desc:t=>t>=3.0?"장기 붕괴 위험 매우 큼":t>=2.0?"문턱 근접 (수백~수천 년 진행)":"아직 불확실하지만 주의"},
    {t:"북극 영구동토",lv:t=>t>=3.0?2:t>=2.0?1:0,desc:t=>t>=3.0?"넓게 녹아 추가 가스 방출":t>=2.0?"부분 해빙 가속":"서서히 녹는 중"}
  ];
  const CERT=[
    {t:"배출을 줄일수록 21세기 말 기온 상승이 작아져요",ans:0,why:"물리 법칙과 모든 기후 모형이 같은 방향을 가리키는 확실한 사실이에요."},
    {t:"그린란드 빙상이 정확히 몇 ℃, 몇 년에 무너질까요?",ans:1,why:"위험이 커지는 것은 확실하지만 정확한 문턱과 시기는 범위가 넓어요."},
    {t:"이산화탄소는 배출을 멈춰도 수백 년 이상 남아요",ans:0,why:"탄소 순환의 느린 회복 속도 때문에 이미 과학적으로 잘 확인된 사실이에요."},
    {t:"영구동토에서 2100년까지 메테인이 정확히 몇 Gt 나올까요?",ans:1,why:"땅속 얼음과 미생물 반응은 복잡해 정확한 방출량은 불확실성이 커요."}
  ];
  const CHAIN=[
    {id:0,t:"화석 연료 연소",s:"땅속 탄소 → 대기",art:"db",o:{m:"navy",text:"C",fs:20}},
    {id:1,t:"온실가스 증가",s:"적외선 열을 더 가둠",art:"climate2Cloud",o:{kind:"air",dots:10,glow:1}},
    {id:2,t:"얼음·수증기 되먹임",s:"반사율 하락·증폭",art:"climate2Ocean",o:{ice:.3,warm:.5}},
    {id:3,t:"바다 열흡수·지연",s:"수십 년 뒤 기온·해수면",art:"globe",o:{}}
  ];
  const SHUF=[2,0,3,1];
  return {
    id:"delay",title:"시간차와 시나리오",sub:"바다의 열기와 오래 남는 가스 때문에, 오늘의 선택은 수십 년 뒤에 나타나요.",
    legend:EX,key:"시간 지연 열관성 이산화탄소 메테인 수명 시나리오 경로 임계점 빙상 산호 영구동토",
    init:()=>({step:0,yr:15,cut:1,age:20,sc:0,sens:1,tw:20,ct:0,pick:-1,ord:[],bad:-1}),
    enter:S=>{ if(S.step===6) S.pick=-1; if(S.step===7){ S.ord=[]; S.bad=-1; } },
    changed:(S,k)=>{ if(k==="ct") S.pick=-1; },
    acts:{
      pick0:S=>{ const id=SHUF[0]; if(S.ord.includes(id)) return; if(id===S.ord.length){ S.ord.push(id); S.bad=-1; } else S.bad=id; },
      pick1:S=>{ const id=SHUF[1]; if(S.ord.includes(id)) return; if(id===S.ord.length){ S.ord.push(id); S.bad=-1; } else S.bad=id; },
      pick2:S=>{ const id=SHUF[2]; if(S.ord.includes(id)) return; if(id===S.ord.length){ S.ord.push(id); S.bad=-1; } else S.bad=id; },
      pick3:S=>{ const id=SHUF[3]; if(S.ord.includes(id)) return; if(id===S.ord.length){ S.ord.push(id); S.bad=-1; } else S.bad=id; },
      resetOrd:S=>{ S.ord=[]; S.bad=-1; }
    },
    goals:[["바다 열관성과 시간 지연",0],["이산화탄소와 메테인 수명",1],["배출 경로별 21세기 말 범위",2],["임계점과 불확실성 구분",4],["1~2장 전체 흐름 되짚기",7]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const r=delayCurve(S.cut,S.yr); return [["경과",S.yr+"년 뒤",0],["어림 기온 상승",`+${r.now.toFixed(2)}℃`,1]]; }
      if(s===1) return [["CO₂ 남음",`${Math.round(co2Left(S.age)*100)}%`,1],["메테인 남음",`${Math.round(ch4Left(S.age)*100)}%`,0]];
      if(s===2){ const p=SCEN[S.sc]; return [["고른 경로",p.t.split(" ")[0],0],["21세기 말 범위",`${p.lo}~${p.hi}℃`,1]]; }
      if(s===3){ const k=["lo","mid","hi"][S.sens]; return [["민감도 가정",["낮은 편","중간","높은 편"][S.sens],0],["저배출 vs 고배출",`${SCEN[0][k]} vs ${SCEN[2][k]}℃`,1]]; }
      if(s===4) return [["대표 임계 요소","빙상 · 산호 · 동토",1],["특징","되돌리기 어려움",0]];
      if(s===5){ const t=S.tw/10; return [["기온 상승",`+${t.toFixed(1)}℃`,0],["매우 위험 요소",`${TIPS.filter(x=>x.lv(t)===2).length} / 3곳`,1]]; }
      if(s===6) return [["구분 결과",S.pick<0?"고르는 중":S.pick===CERT[S.ct].ans?"맞아요":"다시 골라요",1]];
      return [["맞힌 순서",`${S.ord.length} / 4`,1]];
    },
    steps:[
      {n:"끓는 주전자",k:"직접 해보기",h:"불을 줄여도 물은 바로 안 식어요",legend:SIM+" (바다의 열흡수 지연을 단순화한 예시)",
       b:`<p>큰 솥의 물은 불을 줄여도 한참 따뜻해요. 바다가 열을 천천히 담기 때문에 <b>오늘 배출을 줄여도 기온 차이는 15~30년 뒤에 또렷해져요</b>.</p>`,
       c:S=>{ const r=delayCurve(S.cut,S.yr);
         return ctl(picks("배출 선택","cut",["지금처럼 계속 유지","지금 바로 크게 줄임"],S.cut)+GAP+range("선택 뒤 지난 해","yr",S.yr,0,50,5,S.yr+"년 뒤","오늘","50년 뒤"))
           +`<p>${S.yr}년 뒤 어림 상승폭은 <b>+${r.now.toFixed(2)}℃</b>예요. ${S.yr<=10?"처음 10년은 두 경로가 비슷해 보여도, 바다 속에서는 이미 차이가 쌓이고 있어요.":S.cut?"시간이 지날수록 기온 상승이 완만해지며 안정돼요.":"계속 배출하면 기온이 멈추지 않고 계속 올라요."}</p>`;
       },
       scene:S=>{
         const r=delayCurve(S.cut,S.yr), idx=Math.round(S.yr/5);
         const oc=part("climate2Ocean","oc",-235,0,{deep:1,warm:Math.min(1,(r.now-1)/1.8)});
         const B=chart(r.pts.map(v=>v-0.8),{x:10,sp:44,w:32,d:54,unit:78,id:"dy",lag:15,tone:i=>i===idx?"sun":S.cut?"acc":"bad"});
         return {B:[oc,...B],
           L:[above(oc,"바다가 열을 서서히 담아요",{tone:"mute"}),above(B[idx],`${S.yr}년 · +${r.now.toFixed(2)}℃`,{tone:"sun"})],
           V:[[230,0,185]]};
       }},
      {n:"가스 수명 비교",k:"직접 해보기",h:"이산화탄소는 수백 년, 메테인은 짧아요",legend:SIM+" (한 번 낸 양의 잔존 비율 어림)",
       b:`<p>오늘 똑같이 내뿜어도 <b>메테인</b>은 대략 십여 년이면 크게 줄지만, <b>이산화탄소</b>는 일부가 수백 년 넘게 공기에 남아요.</p>`,
       c:S=>{ const c=Math.round(co2Left(S.age)*100), m=Math.round(ch4Left(S.age)*100);
         return ctl(range("배출한 뒤 지난 해","age",S.age,0,100,5,S.age+"년 뒤","오늘","100년 뒤"))
           +`<p>${S.age}년 뒤 이산화탄소는 약 <b>${c}%</b>가 남지만, 메테인은 약 <b>${m}%</b>예요. 메테인을 줄이면 단기 속도를 늦추고, 이산화탄소를 멈춰야 장기 기온이 멈춰요.</p>`;
       },
       r:`메테인은 수명이 짧은 대신 한 분자의 온실 효과가 강해요. 그래서 두 가스를 함께 다루는 전략이 중요해요.`,
       scene:S=>{
         const c=co2Left(S.age), m=ch4Left(S.age);
         const ck=part("clock","ck",-220,0,{t:S.age/100,w:84,d:84,h:96});
         const b1=part("bar","co2",0,0,{w:76,d:66,h:Math.max(8,c*165),m:"bad",grow:1});
         const b2=part("bar","ch4",185,0,{w:76,d:66,h:Math.max(8,m*165),m:"sun",grow:1});
         return {B:[ck,b1,b2],
           L:[under(ck,`${S.age}년 뒤`),above(b1,`CO₂ ${Math.round(c*100)}%`,{tone:"bad"}),under(b2,`메테인 ${Math.round(m*100)}%`,{tone:"sun"})],
           V:[[185,0,185]]};
       }},
      {n:"세 가지 미래",k:"직접 해보기",h:"배출 경로에 따라 21세기 말이 달라져요",legend:"국제 평가 보고서 시나리오를 단순화한 예시 범위예요.",
       b:`<p>앞으로 인류가 어떤 배출 경로를 고르느냐에 따라 21세기 말 기온이 크게 갈려요. 각 경로에도 자연 불확실성 <b>범위</b>가 붙어요.</p>`,
       c:S=>{ const p=SCEN[S.sc];
         return ctl(picks("배출 경로 고르기","sc",["많이 줄임","중간 경로","많이 배출"],S.sc))
           +`<p>예시 기온 범위는 약 <b>${p.lo}~${p.hi}℃</b>(중간 ${p.mid}℃)예요. ${p.note}</p>`;
       },
       scene:S=>{
         const B=[], L=[];
         SCEN.forEach((p,i)=>{
           const x=-210+i*210, on=i===S.sc;
           const b1=part("bar","lo"+i,x-30,-15,{w:44,d:44,h:p.lo*28,m:on?"acc":"steel",grow:1});
           const b2=part("bar","hi"+i,x+30,15,{w:44,d:44,h:p.hi*28,m:on?(i===2?"bad":"sun"):"off",grow:1});
           B.push(b1,b2);
           L.push(above(b2,`${p.lo}~${p.hi}℃`,{tone:on?"sun":"mute"}),under(b1,["저배출","중간","고배출"][i]));
         });
         return {B,L,V:[[210,0,185]]};
       }},
      {n:"선택의 힘",k:"직접 해보기",h:"불확실성보다 우리의 선택이 더 커요",legend:"기후 민감도 가정에 따른 21세기 말 어림값 예시예요.",
       b:`<p>구름과 되먹임 때문에 같은 경로 안에서도 범위가 생겨요. 민감도 가정을 바꿔도 <b>경로 사이의 차이</b>가 얼마나 큰지 보세요.</p>`,
       c:S=>{ const k=["lo","mid","hi"][S.sens];
         return ctl(picks("기후 민감도(되먹임) 가정","sens",["낮은 편","중간","높은 편"],S.sens))
           +`<p>저배출 약 <b>${SCEN[0][k]}℃</b> vs 고배출 약 <b>${SCEN[2][k]}℃</b>. 높은 민감도를 가정해도 저배출(2.0℃)이 낮은 민감도의 고배출(3.3℃)보다 훨씬 낮아요.</p>`;
       },
       r:`불확실성이 있다고 해서 미래가 운에 맡겨진 건 아니에요. 어떤 배출 경로를 고르느냐가 가장 큰 변수예요.`,
       scene:S=>{
         const k=["lo","mid","hi"][S.sens], nm=["저배출","중간","고배출"];
         const B=SCEN.map((p,i)=>part("bar","sn"+i,-180+i*180,0,{w:76,d:66,h:p[k]*30,m:i===0?"green":i===1?"sun":"bad",grow:1}));
         return {B,L:B.map((b,i)=>above(b,`${nm[i]} ${SCEN[i][k]}℃`,{tone:i===0?"ok":i===2?"bad":"sun"})),V:[[180,0,190]]};
       }},
      {n:"임계점 개념",k:"개념",h:"한 번 넘기면 되돌리기 어려운 문턱",
       b:`<p>의자를 조금 기울이면 다시 서지만, 어느 각도를 넘기면 스스로 못 일어나요. 기후에서 이런 문턱을 <b>임계점(티핑 포인트)</b>이라고 해요.</p><p>빙상, 열대 산호초, 북극 영구동토가 대표 후보로 꼽혀요.</p>`,
       r:`임계점을 넘겼다고 하루아침에 바뀌진 않아요. 특히 빙상은 수백~수천 년에 걸쳐 진행되지만, 일단 시작되면 되돌리기 어려워요.`,
       scene:()=>{
         const b1=part("climate2Ocean","t0",-220,0,{acid:.65,shell:1,warm:.65});
         const b2=part("climate2Ocean","t1",0,0,{ice:.65});
         const b3=part("climate2Forest","t2",220,0,{trees:2,soil:"thaw",leaf:"dry"});
         return {B:[b1,b2,b3],
           L:[above(b1,"열대 산호초",{tone:"bad"}),under(b1,"수온·산성화 민감"),above(b2,"그린란드·서남극 빙상",{tone:"sun"}),under(b2,"장기 해수면 상승"),above(b3,"북극 영구동토"),under(b3,"추가 탄소 방출 우려")]};
       }},
      {n:"임계점 위험",k:"직접 해보기",h:"기온이 오를수록 문턱에 가까워져요",legend:"위험 단계는 연구 범위를 단순화한 예시예요.",
       b:`<p>지구 평균 기온 상승폭에 따라 세 요소의 위험이 어떻게 커지는지 살펴봐요. 정확한 문턱 온도에는 여전히 범위가 있어요.</p>`,
       c:S=>{ const t=S.tw/10;
         return ctl(range("지구 기온 상승 (예시)","tw",S.tw,15,40,5,`+${t.toFixed(1)}℃`,"1.5℃","4.0℃"))
           +`<p>${TIPS.map(x=>`<b>${x.t}</b>: ${x.desc(t)}`).join("<br>")}</p>`;
       },
       scene:S=>{
         const t=S.tw/10, k=(t-1.5)/2.5;
         const b1=part("climate2Ocean","t0",-220,0,{acid:Math.min(1,.45+k*.55),shell:1,warm:Math.min(1,.4+k*.6)});
         const b2=part("climate2Ocean","t1",0,0,{ice:Math.max(.08,.75-k*.65),warm:k*.4});
         const b3=part("climate2Forest","t2",220,0,{trees:t>=3?1:3,soil:t>=2?"thaw":"frozen",leaf:t>=2.5?"dry":"snow",co2:t>=2.5?1:0});
         const tn=lv=>["ok","sun","bad"][lv], tx=lv=>["주의","위험 커짐","매우 높음"][lv];
         return {B:[b1,b2,b3],
           L:[above(b1,`산호 · ${tx(TIPS[0].lv(t))}`,{tone:tn(TIPS[0].lv(t))}),under(b1,"열대 산호초"),
              above(b2,`빙상 · ${tx(TIPS[1].lv(t))}`,{tone:tn(TIPS[1].lv(t))}),under(b2,"거대 빙상"),
              above(b3,`동토 · ${tx(TIPS[2].lv(t))}`,{tone:tn(TIPS[2].lv(t))}),under(b3,"영구동토")]};
       }},
      {n:"확실·불확실",k:"직접 해보기",h:"확실한 사실과 범위가 넓은 부분",
       b:`<p>기후 과학에는 이미 <b>확실히 합의된 사실</b>과, 아직 <b>범위가 넓어 계속 연구하는 부분</b>이 함께 있어요. 직접 나눠 보세요.</p>`,
       c:S=>{ const c=CERT[S.ct], ok=S.pick===c.ans;
         return ctl(picks("문장 고르기","ct",["① 감축 효과","② 빙상 시점","③ CO₂ 잔존","④ 동토 방출량"],S.ct)+GAP+picks("어느 쪽일까요?","pick",["확실한 사실","불확실성이 큰 부분"],S.pick))
           +`<p><b>“${c.t}”</b><br>${S.pick<0?"어느 쪽인지 골라 보세요.":ok?`<b>맞아요!</b> ${c.why}`:"다시 생각해 봐요. 큰 방향은 확실하고, 정확한 숫자와 시기는 범위가 넓어요."}</p>`;
       },
       scene:S=>{
         const c=CERT[S.ct], ok=S.pick===c.ans;
         const p1=part("pad","p0",-190,0,{w:190,d:160,h:12,m:"teal"});
         const p2=part("pad","p1",190,0,{w:190,d:160,h:12,m:"sun"});
         const cx=S.pick<0?0:S.pick===0?-190:190;
         const card=part("doc","cd",cx,0,{z:12,w:66,d:28,h:76,m:S.pick<0?"white":ok?"green":"bad"});
         return {B:[p1,p2,card],
           L:[under(p1,"확실한 사실",{tone:"ok"}),under(p2,"범위가 넓은 부분",{tone:"sun"}),above(card,S.pick<0?"어느 쪽일까?":ok?"맞아요!":"다시 생각해요",{tone:S.pick<0?"sun":ok?"ok":"bad"})]};
       }},
      {n:"1~2장 되짚기",k:"직접 해보기",h:"탄소에서 기온까지 순서를 이어 봐요",
       b:`<p>1~2장에서 배운 기후 변화의 연결 고리를 <b>원인부터 결과 순서(1 → 4)</b>대로 눌러 이어 보세요.</p>`,
       c:S=>{ const done4=S.ord.length===4;
         return ctl(`<div class="lb">다음에 올 단계를 누르세요 (${S.ord.length} / 4)</div><div class="picks">`
           +SHUF.map((id,k)=>`<button type="button" data-act="pick${k}" aria-pressed="${S.ord.includes(id)}">${S.ord.includes(id)?`${id+1}. `:""}${CHAIN[id].t}</button>`).join("")
           +`</div>`+(S.ord.length?GAP+act("resetOrd","처음부터 다시",1):""))
           +`<p>${done4?"<b>모두 이었어요!</b> 이제 3장에서 이 배출을 줄일 전기와 에너지를 살펴봐요.":S.bad>=0?`‘${CHAIN[S.bad].t}’은 아직 이른 단계예요. 지금 차례는 <b>${S.ord.length+1}번째</b> 원인이에요.`:`첫 번째 출발점부터 차례로 눌러 보세요.`}</p>`;
       },
       scene:S=>{
         const B=CHAIN.map((c,i)=>{
           const on=S.ord.includes(i), x=-255+i*170;
           return part(c.art,"ch"+i,x,0,{w:84,d:74,h:84,...c.o,st:on?"ok":"off"});
         });
         const L=B.map((b,i)=>{
           const on=S.ord.includes(i);
           return (i%2?under:above)(b,on?`${i+1}. ${CHAIN[i].t}`:`${i+1}번 자리 (?)`,{tone:on?"ok":"mute"});
         });
         const W=[0,1,2].map(i=>({...link(B[i],B[i+1]),tone:S.ord.length>i+1?"sun":"mute",arrow:1,flow:S.ord.length>i+1?go2(1.2,"sun",2):null}));
         return {B,L,W};
       }}
    ]
  };
})();
