"use strict";
/* ═════════ 2장 하나로 맞추기 ═════════ */
// 새 부품 셋: 눈금 자, 곡식 되(말), 추
{
  const BRASS=["#f4dc8e","#d9b551","#a98728"], GRAIN=["#f7efc8","#e6d392","#c9b36c"], GLASS=["rgba(200,225,255,.30)","rgba(190,215,250,.22)","rgba(160,195,240,.20)"];
  // 눈금 자: n칸, big칸마다 긴 눈금
  ART.measure2Ruler=(w,d,h,o)=>{ const m=o.m&&MAT[o.m]?MAT[o.m]:BRASS, n=o.n??10, big=o.big??5; let s=cube(0,0,0,w,d,h,m);
    for(let i=0;i<=n;i++){ const x=w*i/n, L=i%big===0?d*.64:d*.34; s+=line([[x,0,h],[x,L,h]],"#5a4510",i%big===0?1.8:1.2); }
    return s+(o.text?word(o.text,"T",w*.5,d*.84,h,o.fs||11,"#4a3a0c"):""); };
  SIZE.measure2Ruler=[240,28,9];
  // 되와 말: 속이 빈 나무 그릇. fill 0~1은 깎아 담기, 1보다 크면 수북이
  ART.measure2Cup=(w,d,h,o)=>{ const m=MAT[o.m||"card"], t=Math.max(5,w*.1), f=o.fill??0; let s=cube(0,0,0,w,t,h,m)+cube(0,0,0,t,d,h,m)+onT(t,t,w-2*t,d-2*t,3,"#7a5a2b");
    if(f>0) s+=cube(t,t,3,w-2*t,d-2*t,Math.max(1,(h-3)*Math.min(f,1)),GRAIN);
    if(f>1) s+=cube(t+3,t+3,h,w-2*t-6,d-2*t-6,(f-1)*h*.5,GRAIN)+cube(t+w*.14,t+d*.14,h+(f-1)*h*.5,w-2*t-w*.28,d-2*t-d*.28,(f-1)*h*.4,GRAIN);
    return s+cube(0,d-t,0,w,t,h,m)+cube(w-t,0,0,t,d,h,m); };
  SIZE.measure2Cup=[60,60,44];
  // 추: 아래가 넓은 쇠 추. jar면 유리 덮개를 씌워요
  ART.measure2Weight=(w,d,h,o)=>{ const m=MAT[o.m||"steel"], r=(Math.min(w,d)/2-1)/(o.jar?1.6:1), x=w/2, y=d/2;
    let s=cyl(x,y,0,r,h*.5/(o.jar?1.15:1),m)+cyl(x,y,h*.5/(o.jar?1.15:1),r*.68,h*.24/(o.jar?1.15:1),m)+cyl(x,y,h*.74/(o.jar?1.15:1),r*.34,h*.26/(o.jar?1.15:1),m);
    if(o.jar) s+=cyl(x,y,0,r*1.55,h,GLASS); return s; };
  SIZE.measure2Weight=[48,48,62];
}

const SEJONG=(()=>{
  const TOWN=["가 고을","나 고을","다 고을"], CM=[20,20.8,22];
  const rul=(id,cx,cy,w,o={})=>part("measure2Ruler",id,cx,cy,{w,...o});
  const CUPS=4, FACT=[1.2,.8];
  const ans=S=>Math.floor(rng(S.seed*7+3)()*CUPS), fac=S=>FACT[Math.floor(rng(S.seed*11+5)()*2)];
  const tax=L=>1e7/(L*L)/1000;
  const mm2f=mm=>34300/(2*mm/10);
  return {id:"sejong",title:"세종과 유척",sub:"고을마다 달랐던 자를, 나라가 하나로 맞췄어요.",legend:EX,key:"세종 도량형 유척 놋쇠 자 황종 율관 되 말",
    init:()=>({step:0,t:0,sent:0,L:22,mm:347,n:0,g:-1,seed:1}), enter:S=>{ S.sent=0; S.n=0; S.g=-1; },
    acts:{send:S=>{ S.sent=S.sent>=3?0:S.sent+1; }, pour:S=>{ S.n=Math.min(10,S.n+1); }, clr:S=>{ S.n=0; }, again:S=>{ S.seed++; S.g=-1; }},
    goals:[["고을마다 다른 자",0],["유척으로 맞추기",1],["자와 세금",2],["소리로 길이 정하기",3],["되와 말 맞추기",4],["어긋남 찾기",5],["나라의 기준",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["열 자",CM[S.t]*10+"cm",1]]; if(s===1) return [["유척을 받은 고을",S.sent+" / 3곳",1]]; if(s===2){ const t=tax(S.L); return [["밭 넓이",num(1e7/(S.L*S.L))+"제곱자",0],["세금",t.toFixed(1)+"되",1]]; }
      if(s===3) return [["대롱 길이",S.mm/10+"cm",0],["소리",num(mm2f(S.mm))+"Hz",1]]; if(s===4) return [["말에 찬 양",S.n+" / 10되",1]]; if(s===5) return [["고른 것",S.g<0?"–":S.g+1+"번",0],["어긋난 것",S.g<0?"?":S.g===ans(S)?"찾았어요":"아니에요",1]]; return [["맞춘 것","길이·부피·무게",0]]; },
    steps:[
      {n:"들쭉날쭉",k:"직접 해보기",h:"고을마다 한 자가 달랐어요",
       b:`<p>옛날에는 이름은 같은 <b>한 자</b>인데 고을마다 자 길이가 조금씩 달랐어요. 고을을 눌러 열 자가 몇 cm인지 보세요.</p>`,
       c:S=>ctl(picks("고을","t",TOWN,S.t))+`<p>${TOWN[S.t]}의 열 자는 <b>${CM[S.t]*10}cm</b>예요. ${S.t?`가 고을보다 ${num1(CM[S.t]*10-200)}cm 더 길어요.`:"다른 고을과 견줘 보세요."} 같은 베 열 자를 사도 받는 길이가 달라요.</p>`,
       scene:S=>{ const B=CM.map((c,i)=>rul("r"+i,0,(i-1)*130,Math.round(c*9.5),{n:10,m:i===S.t?undefined:"card"})); return {B,L:B.map((b,i)=>above(b,`${TOWN[i]} · 열 자 ${CM[i]*10}cm`,{tone:i===S.t?"sun":"mute"}))}; }},
      {n:"유척",k:"직접 해보기",h:"놋쇠 자를 고을마다 보내요",
       b:`<p>15세기 세종 때는 나라가 기준 자를 정해 보냈어요. 놋쇠로 만든 자를 <b>유척</b>이라고 해요. 나무보다 덜 변해서 기준으로 좋았어요.</p>`,
       c:S=>ctl(act("send",S.sent<3?"유척 보내기":"처음부터"))+`<p>${S.sent?`${S.sent}곳에 유척을 보냈어요. ${S.sent===3?"세 고을의 자가 같아졌어요.":"받은 고을은 유척에 자를 맞춰요."}`:"한양의 유척을 고을에 보내 볼까요?"}</p>`,
       r:`유척은 한양에서 만들어 각 고을에 나눠 주고, 고을은 이 자에 맞춰 자를 다시 만들었다고 전해요.`,
       scene:S=>{ const cap=part("tower","cap",-260,0,{}), std=rul("std",-260,115,100,{n:10}), T=[0,1,2].map(i=>part("tower","t"+i,20,(i-1)*140,{w:62,d:58,h:84,st:i<S.sent?"ok":"off"})), R=[0,1,2].map(i=>rul("v"+i,170,(i-1)*140,i<S.sent?100:[88,108,118][i],{n:10,m:i<S.sent?undefined:"card"}));
         return {B:[cap,std,...T,...R],L:[above(cap,"한양",{tone:"mute"}),under(std,"유척",{tone:"sun"}),...T.map((t,i)=>above(t,TOWN[i],{tone:"mute"})),...R.map((r,i)=>under(r,i<S.sent?"유척과 같아요":"제각각",{tone:i<S.sent?"ok":"bad"}))],W:T.map((t,i)=>({...link(cap,t,{at:-120}),flow:i<S.sent?go2(1.6):null})),V:[[250,0,0]]}; }},
      {n:"세금",k:"직접 해보기",h:"같은 밭, 다른 자, 다른 세금",
       b:`<p>밭 넓이는 가로 자 수 × 세로 자 수로 정해요. 밭은 40m × 25m, 세금은 1,000제곱자마다 쌀 1되라고 해 볼게요.</p>`,
       c:S=>{ const a=1e7/(S.L*S.L), t=tax(S.L), w=Math.round(4000/S.L), h=Math.round(2500/S.L); return ctl(range("우리 고을의 한 자","L",S.L,18,24,1,S.L+"cm","짧음","긺"))+`<p>가로 약 ${w}자 × 세로 약 ${h}자 = 약 <b>${num(a)}제곱자</b>, 세금은 <b>${t.toFixed(1)}되</b>예요. 표준 20cm 자였다면 25되예요.</p><p>${t>25?"자가 짧아서 같은 밭인데 세금을 더 내요.":t<25?"자가 길어서 같은 밭인데 세금을 덜 내요.":"표준 자와 같아서 25되예요."}</p>`; },
       r:`자가 달라서 억울하게 더 내거나 나라가 덜 걷는 일이 생겨요. 그래서 땅을 재는 자부터 맞췄어요.`,
       scene:S=>{ const f=part("pad","field",-180,0,{w:200,d:130,h:10,m:"green"}), r=rul("lr",-180,125,S.L*8,{n:1,big:1}), a=part("bar","std",70,0,{h:25*5,m:"green",grow:1}), b=part("bar","mine",200,0,{h:tax(S.L)*5,m:tax(S.L)>25?"bad":"sun",grow:1});
         return {B:[f,r,a,b],L:[above(f,"40m × 25m",{tone:"mute"}),under(r,`한 자 ${S.L}cm`),under(a,"표준 25되",{tone:"ok"}),above(b,`고을${tax(S.L).toFixed(1)}되`,{tone:tax(S.L)>25?"bad":"sun"})],V:[[200,0,170]]}; }},
      {n:"소리와 길이",k:"직접 해보기",h:"대롱 소리로 길이를 정했어요",legend:"소리 속도 343m/s, 양쪽이 열린 대롱으로 어림한 계산이에요.",
       b:`<p>세종 때는 <b>황종</b>이라는 기준 소리를 내는 대롱(율관)의 길이로 자를 정했다고 알려져요. 소리를 맞추면 길이도 다시 만들 수 있어요.</p>`,
       c:S=>ctl(range("대롱 길이","mm",S.mm,300,400,1,S.mm/10+"cm","짧음","긺"))+`<p>343 ÷ (2 × ${(S.mm/1000).toFixed(3)}) = <b>${num(mm2f(S.mm))}Hz</b>. 길이가 1% 달라지면 소리도 1%쯤 달라서, 귀가 밝은 사람은 알아챌 수 있어요.</p>`,
       r:`실제 대롱 소리는 굵기와 모양에도 달라져요. 여기서는 길이와 소리의 짝을 보여 주려고 쉬운 식을 썼어요.`,
       scene:S=>{ const w=S.mm*.7, pipe={id:"pipe",x:-210,y:-40,z:20,w,d:36,h:36,axis:"x",p:circleP(),tone:"sun"}, r=part("measure2Ruler","rl",-210+w/2,50,{w,n:10,big:5}), b=part("bar","hz",250,10,{h:mm2f(S.mm)/5,m:"violet",grow:1});
         return {B:[pipe,r,b],L:[above(pipe,`대롱 ${S.mm/10}cm`,{tone:"sun"}),under(r,"자"),above(b,`${num(mm2f(S.mm))}Hz`,{tone:"mute"})],V:[[250,0,150]]}; }},
      {n:"되와 말",k:"직접 해보기",h:"되 열 개가 말 하나",
       b:`<p>곡식은 <b>되</b>와 <b>말</b>로 재요. 되로 열 번 부으면 말 하나가 가득 차요. 말이 되 열 개가 되려면 크기도 맞아야 해요.</p>`,
       c:S=>ctl(act("pour",S.n<10?"되로 한 번 붓기":"가득 찼어요")+act("clr","비우기",1))+`<p>말에 <b>${S.n}되</b>가 찼어요. ${S.n<10?`가득 차려면 ${10-S.n}번 더 부어야 해요.`:"말 하나 = 되 열 개예요."}</p>`,
       r:`한 말은 열 되, 한 되는 열 홉이에요. 십진법이라 곱하고 나누기가 쉬워요.`,
       scene:S=>{ const d=part("measure2Cup","doe",-210,0,{fill:1}), m=part("measure2Cup","mal",50,0,{w:129,d:129,h:95,fill:S.n/10});
         return {B:[d,m],L:[above(d,"되",{tone:"mute"}),above(m,`말 ${S.n} / 10`,{tone:S.n>=10?"ok":"sun"})],W:[{...link(d,m),flow:S.n&&S.n<10?go2(1.2,"sun",2):null}],V:[[210,0,0]]}; }},
      {n:"어긋남 찾기",k:"직접 해보기",h:"표준 되와 다른 것을 찾아요",
       b:`<p>관리가 장터 되 네 개를 표준 되와 맞대 봐요. 담기는 양이 다른 하나를 눌러 보세요.</p>`,
       c:S=>{ const a=ans(S), f=fac(S); return ctl(picks("어느 것일까요?","g",["1번","2번","3번","4번"],S.g)+act("again","다른 문제",1))+`<p>${S.g<0?"그림의 되도 눌러 볼 수 있어요.":S.g===a?`맞아요! ${S.g+1}번은 표준보다 ${Math.round(Math.abs(f-1)*100)}% ${f>1?"더 담겨요":"덜 담겨요"}.`:`${S.g+1}번은 표준과 같아요. 다시 찾아봐요.`}</p>`; },
       r:`되의 높이가 달라 보여도 바닥 크기가 다르면 담기는 양은 같을 수 있어요. 그래서 곡식을 직접 부어 맞대 봐요.`,
       scene:S=>{ const a=ans(S), f=fac(S), std=part("measure2Cup","std",-270,0,{fill:1,m:"sun"}), C=seq(CUPS,i=>part("measure2Cup","c"+i,-120+i*130,0,{h:Math.round(44*(i===a?f:1)),fill:1,hit:["g",i]}));
         return {B:[std,...C],L:[above(std,"표준 되",{tone:"sun"}),...C.map((c,i)=>S.g<0?under(c,`${i+1}번`,{tone:"mute"}):above(c,i===a?`${Math.round(f*100)}%`:"100%",{tone:i===a?"bad":"ok"}))]}; }},
      {n:"나라의 기준",k:"개념",h:"길이·부피·무게·시간을 맞춰요",
       b:`<p>세종 때는 자와 되와 저울추를 맞췄어요. 해시계와 자격루로 시간도 함께 맞춘 이야기는 ancient 앱에서 봐요.</p><p>모두가 같은 기준을 쓰면 거래도 세금도 믿을 수 있어요.</p>`,
       scene:()=>{ const r=part("measure2Ruler","r",-240,0,{w:100,n:10}), c=part("measure2Cup","c",-80,0,{fill:1}), w=part("measure2Weight","w",80,0,{}), k=part("clock","k",240,0,{t:.25}); return {B:[r,c,w,k],L:[under(r,"길이"),under(c,"부피"),under(w,"무게"),under(k,"시간")]}; }}
    ]};
})();
const UNIFY=(()=>{
  const SZ=[1,.9,1.15,.8], cr=v=>Math.cbrt(v);
  // 되 종류가 k가지일 때 거래 200번 가운데 다툼(5% 넘게 다른 되끼리 만남)
  const fights=memo(k=>{ const r=rng(7); let c=0; for(let i=0;i<200;i++){ const a=SZ[Math.floor(r()*k)], b=SZ[Math.floor(r()*k)]; if(Math.abs(a-b)>.05) c++; } return c; });
  const cup=(id,cx,cy,v,o={})=>part("measure2Cup",id,cx,cy,{w:Math.round(60*cr(v)),d:Math.round(60*cr(v)),h:Math.round(44*cr(v)),fill:1,...o});
  const OTH=[20,25,30,32], STAGE=["한양에 기준 자·되·추를 만들어요.","복사본을 만들어 고을에 보내요.","관리가 장터를 돌며 맞대 봐요.","어긋나면 고치게 하고, 속이면 벌을 줘요."];
  const ROLE=[["임금","기준을 정하고 법으로 알려요. 온 나라가 같은 기준을 쓰게 해요."],["관리","고을과 장터를 돌며 도구를 맞대 보고, 어긋나면 고치게 해요."],["상인","정해진 되와 저울로 팔고 사요. 속이면 벌을 받아요."],["백성","표준 도구로 사고팔고 세금을 내요. 이상하면 알릴 수 있어요."]];
  return {id:"unify",title:"왜 하나로 맞출까",sub:"단위가 제각각이면 다툼이 생겨요. 하나로 맞추면 믿고 거래해요.",legend:EX,key:"도량형 통일 표준 환산 장터 검사",
    init:()=>({step:0,k:3,s:100,o:1,p:0,who:0,cut:3,t:0}), enter:S=>{ S.p=0; },
    acts:{adv:S=>{ S.p=S.p>=3?0:S.p+1; }},
    goals:[["되가 다르면 생기는 일",0],["값과 단위",1],["나라 밖과 바꾸기",2],["하나로 정하는 순서",3],["맡은 일",4],["속이는 저울 막기",5],["통일 전과 후",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["되 종류",S.k+"가지",0],["다툼",fights(S.k)+" / 200번",1]]; if(s===1) return [["우리 되",S.s+"%",0],["표준 한 되 값",(1000/S.s).toFixed(1)+"닢",1]]; if(s===2) return [["이웃 한 자",OTH[S.o]+"cm",0],["같은 길이",num1(800/OTH[S.o])+"자",1]];
      if(s===3) return [["지금 단계",S.p+1+" / 4",1]]; if(s===4) return [["맡은 사람",ROLE[S.who][0],1]]; if(s===5) return [["깎은 정도",S.cut+"%",0],["검사",S.cut>1?"걸려요":"통과",1]]; return [["다툼",(S.t?0:fights(4))+" / 200번",1]]; },
    steps:[
      {n:"장터 다툼",k:"직접 해보기",h:"되가 제각각이면 다퉈요",legend:SIM,
       b:`<p>장터마다 되 크기가 달라요. 파는 사람의 되와 사는 사람의 되가 다르면 “속았다”며 다퉈요. 거래 200번을 모의로 돌려 봤어요.</p>`,
       c:S=>ctl(range("되 종류 수","k",S.k,1,4,1,S.k+"가지","1가지","4가지"))+`<p>크기가 5% 넘게 다른 되끼리 만나면 다툰다고 봤어요. 200번 중 <b>${fights(S.k)}번</b>(${pct(fights(S.k)/200)})이 다툼이에요. ${S.k===1?"되가 하나뿐이면 다툴 일이 없어요.":""}</p>`,
       scene:S=>{ const C=seq(S.k,i=>cup("c"+i,(i-(S.k-1)/2)*110-50,0,SZ[i])), b=part("bar","fb",290,0,{h:4+fights(S.k)*1.1,m:fights(S.k)?"bad":"green",grow:1}); return {B:[...C,b],L:[...C.map((c,i)=>under(c,Math.round(SZ[i]*100)+"%")),above(b,`다툼 ${fights(S.k)}번`,{tone:fights(S.k)?"bad":"ok"})],V:[[290,0,150]]}; }},
      {n:"값과 단위",k:"직접 해보기",h:"되가 크면 값도 달라져요",
       b:`<p>쌀 한 되가 엽전 10닢이라고 해요. 우리 고을 되가 표준보다 크면 <b>같은 값에 더 많이</b> 주는 셈이에요.</p>`,
       c:S=>{ const k=S.s/100; return ctl(range("우리 고을의 되","s",S.s,80,120,5,S.s+"%","작음","큼"))+`<p>우리 한 되는 표준의 ${k.toFixed(2)}되예요. 표준 한 되로 치면 10 ÷ ${k.toFixed(2)} = <b>${(10/k).toFixed(1)}닢</b>이에요. ${S.s>100?"우리 고을이 싸게 파는 셈이에요.":S.s<100?"우리 고을이 비싸게 파는 셈이에요.":"표준과 같아요."}</p>`; },
       scene:S=>{ const k=S.s/100, a=cup("mine",-230,0,k), b=cup("std",-100,0,1,{m:"sun"}), x=part("bar","p1",90,0,{h:100,m:"sun",grow:1}), y=part("bar","p2",230,0,{h:(10/k)*10,m:"acc",grow:1}); return {B:[a,b,x,y],L:[under(a,"우리 되 10닢"),under(b,"표준 되"),above(x,"10닢",{tone:"sun"}),above(y,`표준으로 ${(10/k).toFixed(1)}닢`,{tone:"mute"})],V:[[230,0,160]]}; }},
      {n:"나라 밖과",k:"직접 해보기",h:"자가 다르면 바꿔 계산해요",
       b:`<p>이웃 나라와 비단을 바꿀 때도 자가 달라요. 같은 “마흔 자”라도 길이가 달라서 <b>환산</b>부터 해야 해요.</p>`,
       c:S=>{ const o=OTH[S.o], d=Math.abs(40*o-800)/100; return ctl(picks("이웃 나라의 한 자","o",OTH.map(v=>v+"cm"),S.o))+`<p>우리 마흔 자는 800cm(8m)예요. 이웃 자로는 800 ÷ ${o} = <b>${num1(800/o)}자</b>예요.</p><p>${d?`숫자만 맞바꾸면 한쪽이 ${num1(d)}m 손해예요.`:"자 길이가 같아서 그대로 바꿔도 돼요."}</p>`; },
       r:`나라마다 단위가 다르면 환산표가 필요해요. 단위가 하나면 이런 표가 필요 없어져요.`,
       scene:S=>{ const o=OTH[S.o], a=part("measure2Ruler","ra",-200+96,-70,{w:192,n:4,big:1}), b=part("measure2Ruler","rb",-200+o*4.8,70,{w:Math.round(o*9.6),n:4,big:1,m:"card"}); return {B:[a,b],L:[above(a,"우리 마흔 자 8m",{tone:"sun"}),above(b,`이웃 마흔 자 ${num1(o*.4)}m`,{tone:"mute"})]}; }},
      {n:"하나로 정하기",k:"직접 해보기",h:"기준에서 장터까지 이어요",
       b:`<p>하나로 맞추는 데는 순서가 있어요. 단계를 눌러 기준이 장터까지 닿는 길을 따라가 보세요.</p>`,
       c:S=>ctl(act("adv",S.p<3?"다음 단계":"처음부터"))+`<p><b>${S.p+1} / 4</b> ${STAGE[S.p]}</p>`,
       scene:S=>{ const p=S.p, cap=part("tower","cap",-270,0,{w:80,d:72,h:110,st:"ok"}), town=part("tower","town",-90,0,{w:70,d:64,h:90,st:p>=1?"ok":"off"}), mk=part("crowd","mk",100,0,{w:130,d:100,n:6,gray:p>=2?0:1}), ins=part("person","ins",280,0,{h:70,m:p>=3?"sun":"off"});
         return {B:[cap,town,mk,ins],L:[above(cap,"기준",{tone:"sun"}),above(town,"고을",{tone:p>=1?"sun":"mute"}),under(mk,"장터",{tone:p>=2?"sun":"mute"}),above(ins,p>=3?"관리가 검사":"관리",{tone:p>=3?"sun":"mute"})],W:[{...link(cap,town),flow:p>=1?go2(1.5):null},{...link(town,mk),flow:p>=2?go2(1.5):null},{...link(ins,mk,{}),flow:p>=3?go2(1.4,"green",1):null}]}; }},
      {n:"맡은 일",k:"직접 해보기",h:"누가 무슨 일을 맡았을까요?",
       b:`<p>단위를 하나로 맞추려면 여럿이 제 몫을 해야 해요. 사람을 골라 맡은 일을 알아봐요.</p>`,
       c:S=>ctl(picks("누구일까요?","who",ROLE.map(r=>r[0]),S.who))+`<p><b>${ROLE[S.who][0]}</b>: ${ROLE[S.who][1]}</p>`,
       scene:S=>{ const M=["sun","acc","green","violet"], P=seq(4,i=>part("person","p"+i,(i-1.5)*140,-40,{h:i===S.who?84:58,m:M[i],hit:["who",i]})), pr=[part("doc","o0",-210,80,{}),part("measure2Ruler","o1",-70,80,{w:70,n:5}),part("measure2Weight","o2",70,80,{w:40,d:40,h:50}),part("measure2Cup","o3",210,80,{fill:1,w:44,d:44,h:32})]; return {B:[...P,...pr],L:P.map((p,i)=>above(p,ROLE[i][0],{tone:i===S.who?"sun":"mute"})),V:[[0,0,0]]}; }},
      {n:"속이는 저울",k:"직접 해보기",h:"깎은 추를 찾아내요",
       b:`<p>못된 상인은 추를 살짝 깎아요. 관리는 표준 추와 맞대 봐요. 얼마나 깎았는지 정해 보세요. 1%보다 많이 틀리면 걸린다고 해요.</p>`,
       c:S=>{ const c=S.cut/100, loss=10*c; return ctl(range("깎은 정도","cut",S.cut,0,10,.5,S.cut+"%","0%","10%"))+`<p>열 근을 사면 <b>${loss.toFixed(2)}근</b>(${(loss*16).toFixed(1)}냥) 덜 받아요. ${S.cut>1?"맞대 보면 걸려요.":S.cut?"이 정도는 눈치채기 어려워서 검사 기준이 필요해요.":"정직한 추예요."}</p>`; },
       scene:S=>{ const k=cr(1-S.cut/100), a=part("measure2Weight","std",-230,0,{w:56,d:56,h:70}), b=part("measure2Weight","mine",-70,0,{w:Math.round(56*k),d:Math.round(56*k),h:Math.round(70*k),m:S.cut>1?"bad":"steel"}), v=part("safe","ok",150,0,{m:S.cut>1?"bad":"green",icon:S.cut>1?"x":"check",w:78,d:64,h:78}); return {B:[a,b,v],L:[above(a,"표준 추",{tone:"sun"}),above(b,`상인 추 ${100-S.cut}%`,{tone:S.cut>1?"bad":"mute"}),above(v,S.cut>1?"걸림":"통과",{tone:S.cut>1?"bad":"ok"})]}; }},
      {n:"장터 비교",k:"직접 해보기",h:"통일 전과 후를 견줘 봐요",legend:SIM,
       b:`<p>같은 장터를 통일 전과 후로 나눠 봐요. 거래 200번 가운데 다툼이 몇 번인지 모의로 세어 봤어요.</p>`,
       c:S=>ctl(picks("장터","t",["통일 전","통일 후"],S.t))+`<p>${S.t?"가게가 모두 표준 되를 써요. 다툼이 <b>0번</b>이에요.":`되 네 가지가 섞여 있어요. 200번 중 <b>${fights(4)}번</b>이 다툼이에요.`}</p>`,
       r:`단위가 하나가 되면 다툼만 줄어드는 게 아니라, 값을 비교하고 세금을 걷기도 쉬워져요.`,
       scene:S=>{ const C=seq(4,i=>cup("c"+i,(i-1.5)*120,-50,S.t?1:SZ[i])), cr2=part("crowd","cr",0,100,{w:200,d:100,n:8}); return {B:[...C,cr2],L:[...C.map((c,i)=>above(c,Math.round((S.t?1:SZ[i])*100)+"%",{tone:S.t?"ok":"mute"})),under(cr2,S.t?"다툼 0번":`다툼 ${fights(4)}번`,{tone:S.t?"ok":"bad"})]}; }}
    ]};
})();
const METER=(()=>{
  const WHY=[["왕의 발","왕이 바뀌면 기준도 바뀌어요. 다른 나라 사람은 쓰기도 어려워요.",0],["나무 막대","나라마다 막대가 달라요. 습기에 따라 길이가 변하기도 해요.",0],["지구 둘레","지구는 누구에게나 같아요. 언제든 다시 재서 확인할 수 있어요.",1]];
  const UN=[["밀리미터","mm",1e-3],["센티미터","cm",1e-2],["미터","m",1],["킬로미터","km",1e3]], PEN=.18;
  const fmt=v=>v.toLocaleString("ko-KR",{maximumFractionDigits:5});
  const ARC=9.7, tm=m=>{ const km=Math.floor(m/1000); return km+"km "+num(m%1000)+"m"; };
  return {id:"meter",title:"미터법의 탄생",sub:"지구 둘레를 4천만 등분한 길이가, 온 세상의 1미터가 됐어요.",legend:EX,key:"미터법 프랑스 혁명 지구 둘레 삼각측량 접두어 십진법 원기",
    init:()=>({step:0,w:2,C:40000,L:1075,u:1,T:0,n:1500,h:8}), enter:S=>{},
    goals:[["모두에게 같은 기준",0],["지구 둘레의 4천만 분의 1",1],["재서 늘리기",2],["10씩 늘고 줄어드는 단위",3],["미터 원기",4],["십진법의 편리함",5],["1m의 크기 느끼기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["고른 기준",WHY[S.w][0],1]]; if(s===1) return [["1m",(S.C/40000).toFixed(4)+"m",1]]; if(s===2){ const q=S.L*90/ARC; return [["사분의 일",num(q)+"km",0],["1m가 될 길이",(q/1e4).toFixed(4)+"m",1]]; }
      if(s===3) return [["연필 18cm",fmt(PEN/UN[S.u][2])+UN[S.u][1],1]]; if(s===4) return [["온도",S.T+"℃",0],["늘어난 길이",(S.T*8.8e-3).toFixed(3)+"mm",1]]; if(s===5) return [["합계(미터)",tm(6350+S.n),1]]; return [["걷는 기간",(40000/(5*S.h)/365).toFixed(1)+"년",1]]; },
    steps:[
      {n:"새 기준",k:"직접 해보기",h:"누구에게나 같은 기준은?",
       b:`<p>프랑스 혁명 무렵(1790년대)에는 나라 안에서도 단위가 지역마다 달랐어요. 누구에게나 같은 기준으로 새 단위를 만들자고 했어요. 무엇이 기준이 될까요?</p>`,
       c:S=>ctl(picks("기준 후보","w",WHY.map(x=>x[0]),S.w))+`<p>${WHY[S.w][1]}</p>`,
       scene:S=>{ const a=part("person","king",-200,0,{h:80,m:"sun",hit:["w",0]}), b=part("measure2Ruler","wood",0,0,{w:110,n:10,m:"card",hit:["w",1]}), c=part("globe","earth",200,0,{hit:["w",2]}); return {B:[a,b,c],L:[above(a,"왕의 발",{tone:S.w===0?"bad":"mute"}),above(b,"나무 막대",{tone:S.w===1?"bad":"mute"}),above(c,"지구 둘레",{tone:S.w===2?"ok":"mute"})]}; }},
      {n:"4천만 분의 1",k:"직접 해보기",h:"지구 둘레를 4천만 등분해요",
       b:`<p>북극에서 적도까지의 길이는 지구 둘레의 4분의 1이에요. 이것을 1천만 등분한 길이가 <b>1m</b>예요. 지구 한 바퀴의 4천만 분의 1이지요.</p>`,
       c:S=>{ const m=S.C/40000, d=(S.C-40000)/40; return ctl(range("잰 지구 한 바퀴","C",S.C,39800,40200,20,num(S.C)+"km","짧게 잼","길게 잼"))+`<p>${num(S.C)}km ÷ 4천만 = <b>${m.toFixed(4)}m</b>. ${d?`1m보다 ${Math.abs(d).toFixed(1)}mm ${d>0?"길어요":"짧아요"}.`:"딱 1m예요."} 지구를 잘못 재면 1m도 달라져요.</p>`; },
       r:`지구 크기를 처음 어림한 이야기는 ancient 앱에서 볼 수 있어요.`,
       scene:S=>{ const g=part("globe","earth",-170,0,{w:110,d:110,h:140}), r=part("measure2Ruler","m",100,0,{w:Math.round(200*S.C/40000),n:10,big:5}); return {B:[g,r],L:[above(g,"둘레 "+num(S.C)+"km",{tone:"mute"}),above(r,`${(S.C/40000).toFixed(4)}m`,{tone:"sun"})],V:[[100,0,0],[-170,0,160]]}; }},
      {n:"재서 늘리기",k:"직접 해보기",h:"긴 호 하나를 재서 전체를 알아요",
       b:`<p>지구 전체를 잴 수는 없어요. 그래서 북쪽 항구에서 남쪽 도시까지 삼각형을 이어 가며 길이를 재고, 위도 차이 약 9.7°로 90°까지 늘렸어요.</p>`,
       c:S=>{ const q=S.L*90/ARC; return ctl(range("잰 호의 길이","L",S.L,1050,1100,5,num(S.L)+"km","짧음","긺"))+`<p>${num(S.L)} × (90 ÷ ${ARC}) ≈ <b>${num(q)}km</b>. 이것을 1천만으로 나누면 <b>${(q/1e4).toFixed(4)}m</b>예요.</p>`; },
       r:`지구가 완전한 공이 아니라서, 호 하나로 늘리면 조금 틀려요. 삼각측량은 3장에서 자세히 이어요.`,
       scene:S=>{ const q=S.L*90/ARC, st=[[-280,-50],[-185,50],[-90,-50],[5,50],[100,-50],[195,50]], B=st.map(([x,y],i)=>i===0||i===5?part("tower",i?"b":"a",x,y,{w:56,d:50,h:70}):part("pack","s"+i,x,y,{w:34,d:30,h:24,m:"sun"})), W=[]; st.forEach((a,i)=>{ for(const j of [i+1,i+2]) if(st[j]) W.push({p:[[a[0],a[1],2],[st[j][0],st[j][1],2]],tone:"road"}); }); const bar=part("bar","q",320,0,{h:q/60,m:"sun",grow:1});
         return {B:[...B,bar],L:[above(B[0],"됭케르크",{tone:"mute"}),above(B[5],"바르셀로나",{tone:"mute"}),above(bar,`사분의 일 ${num(q)}km`,{tone:"sun"})],W,V:[[320,0,200]]}; }},
      {n:"10씩",k:"직접 해보기",h:"단위가 10씩 늘고 줄어요",
       b:`<p>밀리, 센티, 킬로 같은 접두어는 10의 거듭제곱을 뜻해요. 연필 한 자루가 18cm일 때 단위를 바꿔 보세요.</p>`,
       c:S=>{ const [nm,ab,f]=UN[S.u]; return ctl(picks("단위","u",UN.map(u=>u[0]),S.u))+`<p>1${ab}는 <b>${fmt(f)}m</b>예요. 연필은 <b>${fmt(PEN/f)}${ab}</b>예요.</p><p>${S.u<2?"작은 단위로 재면 숫자가 커져요.":S.u===2?"기본 단위예요.":"큰 단위로 재면 숫자가 작아져요."}</p>`; },
       r:`밀리는 1000분의 1, 센티는 100분의 1, 킬로는 1000배예요. 단위 이름만 보면 크기를 알 수 있어요.`,
       scene:S=>{ const vals=UN.map(u=>PEN/u[2]), B=chart(vals.map(v=>(Math.log10(v)+5)*20),{sp:110,w:60,d:60,id:"p",y:60,tone:i=>i===S.u?"sun":"acc"}), pen=part("measure2Ruler","pen",0,-110,{w:180,n:18,big:5,m:"sun"}); return {B:[...B,pen],L:[...B.map((b,i)=>above(b,fmt(vals[i])+UN[i][1],{tone:i===S.u?"sun":"mute"})),above(pen,"연필 18cm",{tone:"mute"})]}; }},
      {n:"미터 원기",k:"직접 해보기",h:"막대로 만들어도 따뜻하면 늘어요",
       b:`<p>1799년에 백금 막대로 <b>미터 원기</b>를 만들었어요. 막대 양 끝 사이가 1m예요. 그런데 금속은 따뜻하면 조금 늘어나요.</p>`,
       c:S=>{ const d=S.T*8.8e-3; return ctl(range("온도","T",S.T,0,30,1,S.T+"℃","0℃","30℃"))+`<p>백금은 1℃에 약 백만분의 9씩 늘어요. ${S.T}℃에서 1m 막대는 <b>${d.toFixed(3)}mm</b> 길어요. 눈으로는 알아보기 어려운 길이예요.</p>`; },
       r:`그래서 원기의 길이는 얼음이 녹는 온도(0℃)에서 재기로 정했어요.`,
       scene:S=>{ const r=part("measure2Ruler","pt",30,-100,{w:260,n:10,m:"steel"}), t=part("bar","tm",-190,50,{h:4+S.T*4,m:S.T>20?"bad":S.T>10?"sun":"acc",grow:1}), e=part("bar","ex",20,50,{h:4+S.T*8.8e-3*400,m:"violet",grow:1}); return {B:[r,t,e],L:[under(r,"1m 백금 막대",{tone:"mute"}),above(t,S.T+"℃",{tone:"sun"}),above(e,`+${(S.T*8.8e-3).toFixed(3)}mm`,{tone:"mute"})],V:[[190,0,0]]}; }},
      {n:"십진법",k:"직접 해보기",h:"더하기가 쉬워져요",
       b:`<p>미터법은 1,000, 100, 10으로 올림해요. 옛 영국 단위는 1마일이 1,760야드예요. 두 번째 거리를 바꿔 더해 보세요.</p>`,
       c:S=>{ const m=6350+S.n, y=10910+S.n; return ctl(range("둘째 거리의 끝수","n",S.n,100,2000,100,num(S.n),"100","2,000"))+table(["","계산","올림"],[["<b>미터</b>",`2km 350m + 4km ${num(S.n)}m = <b>${tm(m)}</b>`,"1,000"],["<b>마일</b>",`2마일 350야드 + 4마일 ${num(S.n)}야드 = <b>${Math.floor(y/1760)}마일 ${num(y%1760)}야드</b>`,"1,760"]]); },
       scene:S=>{ const a=part("measure2Ruler","km",0,-80,{w:250,n:10,big:5}), b=part("measure2Ruler","mi",0,80,{w:250,n:11,big:11,m:"card"}); return {B:[a,b],L:[above(a,"1km = 100m 눈금 10칸",{tone:"sun"}),above(b,"1마일 = 160야드 눈금 11칸",{tone:"mute"})]}; }},
      {n:"한 바퀴",k:"직접 해보기",h:"1m가 4천만 개면 지구 한 바퀴",
       b:`<p>1m를 4천만 개 이으면 지구 한 바퀴예요. 시속 5km로 쉬지 않고 걸으면 얼마나 걸릴까요?</p>`,
       c:S=>{ const days=40000/(5*S.h); return ctl(range("하루에 걷는 시간","h",S.h,1,12,1,S.h+"시간","1시간","12시간"))+`<p>40,000km ÷ (5km × ${S.h}시간) = <b>${num(days)}일</b>, 약 <b>${(days/365).toFixed(1)}년</b>이에요.</p>`; },
       r:`바다와 산을 건너야 해서 실제로 걸어서 한 바퀴를 도는 일은 훨씬 어려워요.`,
       scene:S=>{ const g=part("globe","earth",-120,0,{w:120,d:120,h:150}), p=part("person","me",-250,100,{h:60,m:"acc"}), b=part("bar","yr",150,0,{h:4+40000/(5*S.h)/365*8,m:"sun",grow:1}); return {B:[g,p,b],L:[above(g,"둘레 약 40,000km",{tone:"mute"}),above(p,"시속 5km",{tone:"mute"}),above(b,`${(40000/(5*S.h)/365).toFixed(1)}년`,{tone:"sun"})],V:[[150,0,200]]}; }}
    ]};
})();

const KILO=(()=>{
  const TT=[0,4,10,20,30,40], DN=[999.84,999.97,999.7,998.21,995.65,992.22], cr=Math.cbrt;
  const CS=299792458, TS=[1,1e9/CS,10,1e10/CS,100],
        TL=["1ns","3.34ns","10ns","33.4ns","100ns"];
  const FLOW=[["몸과 곡식","옛 단위: 몸과 곡식으로 쟀어요. 고을마다 달랐어요."],["자연에서 찾기","1790년대: 지구 둘레(길이)와 물 1리터(무게)로 정했어요."],["물건에 담기","1799~1889년: 백금 막대와 백금 원기에 기준을 담았어요."],["자연의 값으로","1983년 빛의 속도, 2019년 플랑크 상수로 정의가 바뀌었어요."]];
  const SC=["원기가 상했어요","다른 나라가 1kg을 만들려면","100년 뒤에는"], DEF=["원기로 정의","상수로 정의"], ANS=[["기준이 같이 달라져요. 복사본과 새로 맞춰야 해요.","정의는 그대로예요. 상한 것은 도구 하나일 뿐이에요."],["원기와 맞대 보러 가야 해요. 복사본을 거쳐야 해요.","정의와 정밀한 장치만 있으면 어디서든 만들 수 있어요."],["물건이 조금씩 달라질 수 있어요.","정의는 그대로예요. 재는 기술은 더 좋아질 수 있어요."]];
  return {id:"kilo",title:"킬로그램과 오늘날의 정의",sub:"물 한 리터에서 시작해 원기를 거쳐, 자연의 값으로 정한 1kg까지.",legend:EX,key:"킬로그램 원기 플랑크 상수 빛의 속도 미터 정의 2019",
    init:()=>({step:0,a:10,tt:3,u:50,def:0,sc:0,ti:1,e:0}), enter:S=>{},
    goals:[["물 한 리터가 1kg",0],["물의 무게와 온도",1],["백금 원기",2],["원기도 달라져요",3],["2019년의 새 정의",4],["두 정의 견주기",5],["1m와 빛의 속도",6],["물건에서 자연의 값으로",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["물의 양",S.a**3/1000+"L",0],["무게",(S.a**3/1000).toFixed(2)+"kg",1]]; if(s===1) return [["물 온도",TT[S.tt]+"℃",0],["물 1L",DN[S.tt].toFixed(2)+"g",1]]; if(s===2) return [["원기 크기","지름·높이 약 39mm",0]]; if(s===3) return [["달라진 양",S.u+"µg",0],["1,000t 짐에서",S.u+"g",1]];
      if(s===4) return [["정의","플랑크 상수 h",1]]; if(s===5) return [["고른 정의",DEF[S.def],1]]; if(s===6) return [["빛이 간 시간",TL[S.ti],0],["거리",(CS*TS[S.ti]*1e-9).toFixed(2)+"m",1]]; return [["시대",FLOW[S.e][0],1]]; },
    steps:[
      {n:"물 한 리터",k:"직접 해보기",h:"물 한 리터가 1kg이에요",
       b:`<p>처음 킬로그램은 <b>물 1리터의 무게</b>로 정했어요. 1리터는 한 변이 10cm인 정육면체 부피예요. 한 변을 바꿔 보세요.</p>`,
       c:S=>{ const v=S.a**3; return ctl(range("한 변","a",S.a,5,15,1,S.a+"cm","5cm","15cm"))+`<p>${S.a}×${S.a}×${S.a} = ${num(v)}cm³ = ${v/1000}L. 물 1cm³가 약 1g이라서 <b>${(v/1000).toFixed(3).replace(/\.?0+$/,"")}kg</b>이에요.</p>`; },
       r:`물 1cm³가 1g이 되는 것은 약 4℃의 순수한 물일 때예요.`,
       scene:S=>{ const k=S.a/10, c=part("bar","water",-110,0,{w:S.a*9,d:S.a*9,h:S.a*9,m:"teal",grow:1}), w=part("measure2Weight","kg",170,0,{w:Math.round(50*cr(k**3)),d:Math.round(50*cr(k**3)),h:Math.round(64*cr(k**3))}); return {B:[c,w],L:[above(c,`물 ${(S.a**3/1000)}L`,{tone:"mute"}),above(w,`${(S.a**3/1000).toFixed(2)}kg`,{tone:"sun"})]}; }},
      {n:"온도",k:"직접 해보기",h:"물은 따뜻하면 가벼워져요",
       b:`<p>같은 1리터라도 물은 온도에 따라 무게가 달라요. 그래서 기준이 되는 온도를 정해야 했어요. 온도를 골라 보세요.</p>`,
       c:S=>ctl(picks("물 온도","tt",TT.map(t=>t+"℃"),S.tt))+`<p>${TT[S.tt]}℃ 물 1L는 <b>${DN[S.tt].toFixed(2)}g</b>예요. 가장 무거운 4℃보다 ${(999.97-DN[S.tt]).toFixed(2)}g 가벼워요.</p>`,
       r:`물은 약 4℃에서 가장 무거워요. 그래서 4℃ 물을 기준으로 삼았어요.`,
       scene:S=>{ const B=chart(DN.map(v=>(v-990)*14),{sp:92,w:56,d:56,id:"d",tone:i=>i===S.tt?"sun":"acc"}); return {B,L:[...B.map((b,i)=>under(b,TT[i]+"℃",{tone:i===S.tt?"sun":"mute"})),above(B[S.tt],DN[S.tt].toFixed(2)+"g",{tone:"sun"})]}; }},
      {n:"원기",k:"개념",h:"백금 원통에 기준을 담았어요",
       b:`<p>물은 온도에 민감해서, 1799년에 백금 원통을 만들어 1kg의 기준으로 삼았어요. 1889년부터는 백금과 이리듐 합금 원통을 국제 원기로 썼어요. 높이와 지름은 둘 다 약 39mm예요.</p>`,
       scene:()=>{ const w=part("measure2Weight","pk",-110,0,{w:92,d:92,h:100,jar:1}), c=part("measure2Weight","cp",110,0,{w:50,d:50,h:64}); return {B:[w,c],L:[above(w,"국제 킬로그램 원기",{tone:"sun"}),above(c,"복사본",{tone:"mute"})]}; }},
      {n:"달라지는 원기",k:"직접 해보기",h:"원기도 아주 조금 달라져요",
       b:`<p>원기와 복사본을 맞대 보니 100년 넘게 지나는 동안 약 50µg(0.00005g) 차이가 났다고 알려져요. 차이를 바꿔 보세요.</p>`,
       c:S=>ctl(range("원기와의 차이","u",S.u,0,100,5,S.u+"µg","0","100µg"))+`<p>${S.u}µg는 1kg의 10억분의 ${S.u}예요. 1,000t짜리 짐을 달면 약 <b>${S.u}g</b> 차이가 나요.</p>`,
       r:`아주 작아 보여도 정밀한 과학이나 큰 거래에서는 문제가 돼요. 기준이 물건이면 그 물건이 변하는 것을 막을 수 없어요.`,
       scene:S=>{ const a=part("measure2Weight","pk",-250,0,{w:80,d:80,h:92,jar:1}), b=part("measure2Weight","cp",-110,0,{w:50,d:50,h:64}), c=part("bar","df",110,0,{h:4+S.u*1.4,m:S.u>=40?"bad":"sun",grow:1}); return {B:[a,b,c],L:[above(a,"원기",{tone:"sun"}),above(b,"복사본",{tone:"mute"}),above(c,`1,000t에서 ${S.u}g`,{tone:S.u>=40?"bad":"mute"})]}; }},
      {n:"새 정의",k:"개념",h:"2019년, 상수로 바꿨어요",
       b:`<p>2019년에 킬로그램의 정의가 바뀌었어요. 이제 물건이 아니라 자연이 정해 둔 수, <b>플랑크 상수(h)</b>를 기준으로 해요. 1kg의 크기는 그대로 이어졌어요.</p>`,
       r:`연구소에서는 키블 저울 같은 정밀한 장치로 이 정의에 맞는 1kg을 만들어 낼 수 있어요.`,
       scene:()=>{ const o=part("measure2Weight","old",-170,0,{w:84,d:84,h:96,jar:1,m:"off"}), h=part("chip","h",150,0,{text:"h",m:"sun",fs:34,w:100,d:100,h:34}); return {B:[o,h],L:[above(o,"원기 (1889~2018)",{tone:"mute"}),above(h,"플랑크 상수 (2019~)",{tone:"sun"})],W:[{...link(o,h),flow:go2(1.8,"sun",2),arrow:1}]}; }},
      {n:"견주기",k:"직접 해보기",h:"원기 정의와 상수 정의",
       b:`<p>두 정의가 서로 다른 점을 장면마다 골라 알아봐요. 정의와 장면을 하나씩 고르세요.</p>`,
       c:S=>ctl(picks("정의","def",DEF,S.def)+GAP+picks("장면","sc",SC,S.sc))+`<p><b>${SC[S.sc]}</b>: ${ANS[S.sc][S.def]}</p>`,
       scene:S=>{ const o=part("measure2Weight","old",-150,0,{w:84,d:84,h:96,jar:1,m:S.def?"off":"steel"}), h=part("chip","h",150,0,{text:"h",m:S.def?"sun":"off",fs:34,w:100,d:100,h:34}); return {B:[o,h],L:[above(o,"원기",{tone:S.def?"mute":"sun"}),above(h,"상수",{tone:S.def?"sun":"mute"})]}; }},
      {n:"빛의 속도",k:"직접 해보기",h:"1m는 빛이 가는 거리예요",
       b:`<p>미터도 1983년에 정의가 바뀌었어요. 빛이 진공에서 <b>1/299,792,458초</b> 동안 가는 거리가 1m예요. 시간을 골라 보세요.</p>`,
       c:S=>{ const d=CS*TS[S.ti]*1e-9; return ctl(picks("시간","ti",TL,S.ti))+`<p>빛은 ${TL[S.ti]} 동안 <b>${d.toFixed(2)}m</b> 가요. 1ns는 10억분의 1초예요.</p>`; },
       r:`빛의 속도는 정해진 값(초속 299,792,458m)이라서, 시간을 정확히 재면 길이도 정확히 정해져요.`,
       scene:S=>{ const d=CS*TS[S.ti]*1e-9, r=part("measure2Ruler","rl",0,50,{w:300,n:10,big:5}), b=part("chip","bolt",-150+Math.min(300,d/30*300),-50,{icon:"bolt",w:60,d:60,h:24}); return {B:[r,b],L:[above(r,"0m ~ 30m",{tone:"mute"}),above(b,`${d.toFixed(2)}m`,{tone:"sun"})]}; }},
      {n:"흐름",k:"직접 해보기",h:"물건에서 자연의 값으로",
       b:`<p>길이와 무게의 기준은 같은 길을 걸어왔어요. 시대를 바꿔 가며 기준이 무엇이 됐는지 봐요.</p>`,
       c:S=>ctl(range("시대","e",S.e,0,3,1,FLOW[S.e][0],"옛날","오늘"))+`<p>${FLOW[S.e][1]}</p>`,
       r:`기준이 물건에서 자연의 값으로 가면, 누구나 어디서든 같은 기준을 다시 만들 수 있어요.`,
       scene:S=>{ const X=[-255,-85,85,255], A=[part("person","a0",X[0],-80,{h:60}),part("globe","a1",X[1],-80,{w:70,d:70,h:90}),part("measure2Ruler","a2",X[2],-80,{w:90,n:10,m:"steel"}),part("chip","a3",X[3],-80,{icon:"bolt",w:60,d:60,h:24})], B2=[part("measure2Cup","b0",X[0],80,{fill:1}),part("bar","b1",X[1],80,{w:40,d:40,h:40,m:"teal"}),part("measure2Weight","b2",X[2],80,{w:56,d:56,h:70,jar:1}),part("chip","b3",X[3],80,{text:"h",m:"sun",fs:30,w:60,d:60,h:24})], T=["몸","지구","백금 막대","빛의 속도"], U=["곡식","물 1L","원기","상수 h"], B=[...A.slice(0,S.e+1),...B2.slice(0,S.e+1)]; return {B,L:[...A.slice(0,S.e+1).map((a,i)=>above(a,T[i],{tone:i===S.e?"sun":"mute"})),...B2.slice(0,S.e+1).map((b,i)=>under(b,U[i],{tone:i===S.e?"sun":"mute"}))],V:[[-255,-120,0],[255,120,0]]}; }}
    ]};
})();
const CONVERT=(()=>{
  const JA=1000/33, DOE=1.8039, GEUN=600, NYANG=37.5, cr=Math.cbrt;
  const UNIT=[["인치",2.54,"cm","m",.0254],["피트",30.48,"cm","m",.3048],["야드",.9144,"m","m",.9144],["마일",1.609344,"km","km",1.609344],["온스",28.3495,"g","kg",.0283495],["파운드",453.592,"g","kg",.453592]];
  const PR=[{q:"5자 끈과 1.2m 끈을 이으면 몇 m일까요?",a:["약 2.7m","6.2m","3.7m"],why:"5자는 5 × 0.303 = 1.52m예요. 1.2m를 더하면 약 2.7m예요."},
    {q:"쌀 2말 5되는 몇 L일까요?",a:["약 45L","25L","4.5L"],why:"2말 5되는 25되예요. 25 × 1.8 = 45L쯤이에요."},
    {q:"고기 2근 8냥은 몇 g일까요?",a:["1,500g","1,208g","2,800g"],why:"2근은 1,200g, 8냥은 300g이라서 1,500g이에요."},
    {q:"6야드 천은 몇 m일까요?",a:["약 5.5m","6m","7.3m"],why:"1야드는 0.9144m예요. 6 × 0.9144는 약 5.5m예요."}];
  const ERA=[["세종 때(15세기)","나라가 유척으로 자를 하나로 맞췄어요. 기준을 정해 나눠 주고 검사했어요.","r"],["미터법(1790년대)","지구 둘레의 4천만 분의 1을 1m로 정했어요. 단위는 10씩 늘고 줄어요.","g"],["빛의 속도(1983년)","1m를 빛이 가는 거리로 다시 정했어요. 물건에서 자연의 값으로 갔어요.","l"],["새 킬로그램(2019년)","원기 대신 플랑크 상수로 1kg을 정했어요. 크기는 그대로 이어졌어요.","h"]];
  const rl=(id,cx,cy,w,o={})=>part("measure2Ruler",id,cx,cy,{w:Math.max(6,Math.round(w)),...o});
  return {id:"convert",title:"단위 바꾸기 연습",sub:"자와 되와 근을 m, L, g로 바꾸고, 다른 나라 단위도 풀어 봐요.",legend:EX,key:"단위 환산 척 자 되 말 근 냥 야드 인치 파운드 오차",
    init:()=>({step:0,ja:3,chi:5,mal:2,doe:5,geun:2,nyang:8,un:0,n:5,p:0,a:-1,j:100,rd:0,era:0}), enter:S=>{ S.a=-1; },
    changed:(S,k)=>{ if(k==="p") S.a=-1; },
    goals:[["자·치와 m",0],["되·말과 L",1],["근·냥과 g",2],["다른 나라 단위",3],["섞인 문제 풀기",4],["바꾸는 순서",5],["한눈에 보기",6],["장 요약",7]],
    hud:S=>{ const s=S.step, ja=S.ja+S.chi/10; if(s===0) return [["길이",ja+"자",0],["m로",(ja*10/33).toFixed(2)+"m",1]]; if(s===1) return [["부피",S.mal*10+S.doe+"되",0],["L로",((S.mal*10+S.doe)*DOE).toFixed(1)+"L",1]]; if(s===2) return [["무게",S.geun+"근 "+S.nyang+"냥",0],["g으로",num(S.geun*GEUN+S.nyang*NYANG)+"g",1]];
      if(s===3){ const u=UNIT[S.un]; return [["양",S.n+u[0],0],["미터법으로",num1(S.n*u[1])+u[2],1]]; } if(s===4) return [["문제",S.p+1+" / 4",0],["풀었나요",S.a<0?"–":S.a===0?"맞아요":"다시",1]]; if(s===5) return [["오차",(S.j*(10/33-.3)).toFixed(2)+"m",1]]; if(s===6) return [["묶음","한국 · 다른 나라",0]]; return [["고른 때",ERA[S.era][0],1]]; },
    steps:[
      {n:"자와 m",k:"직접 해보기",h:"자·치를 m와 cm로 바꿔요",legend:"한 자를 10/33m(약 30.3cm)로 바꿨어요. 옛날 자 길이는 시대마다 달랐어요.",
       b:`<p>오늘날 법으로 정한 <b>한 자</b>는 10/33m, 약 30.3cm예요. 한 치는 한 자의 10분의 1이에요. 자와 치를 골라 바꿔 보세요.</p>`,
       c:S=>{ const j=S.ja+S.chi/10, cm=j*JA; return ctl(range("자","ja",S.ja,1,10,1,S.ja+"자","1자","10자")+range("치","chi",S.chi,0,9,1,S.chi+"치","0치","9치"))+`<p>${j}자 × 30.30cm = <b>${cm.toFixed(1)}cm</b>(${(cm/100).toFixed(2)}m)예요.</p>`; },
       scene:S=>{ const j=S.ja+S.chi/10, cm=j*JA, a=rl("ja",0,-70,cm*.8,{n:Math.round(j*10),big:10}), b=rl("cm",0,70,cm*.8,{n:Math.max(1,Math.round(cm/10)),big:5,m:"steel"}); return {B:[a,b],L:[above(a,`${S.ja}자 ${S.chi}치`,{tone:"sun"}),above(b,`${cm.toFixed(1)}cm`,{tone:"mute"})]}; }},
      {n:"되와 L",k:"직접 해보기",h:"되·말을 L로 바꿔요",
       b:`<p>오늘날 법으로 정한 한 <b>되</b>는 약 1.8L예요. 한 말은 열 되이니 약 18L예요. 말과 되를 골라 바꿔 보세요.</p>`,
       c:S=>{ const t=S.mal*10+S.doe; return ctl(range("말","mal",S.mal,0,3,1,S.mal+"말","0말","3말")+range("되","doe",S.doe,0,9,1,S.doe+"되","0되","9되"))+`<p>${S.mal}말 ${S.doe}되 = ${t}되 × 1.8 = <b>약 ${(t*DOE).toFixed(1)}L</b>예요.</p>`; },
       r:`쌀 한 되가 몇 g인지는 곡식마다 달라요. 부피를 L로 바꾸는 것과 무게로 바꾸는 것은 따로 해요.`,
       scene:S=>{ const t=S.mal*10+S.doe, c=part("measure2Cup","mal",-120,0,{w:129,d:129,h:95,fill:Math.min(1,t/10)}), b=part("bar","L",120,0,{h:4+t*1.8*3,m:"teal",grow:1}); return {B:[c,b],L:[above(c,`${t}되`,{tone:"sun"}),above(b,`약 ${(t*DOE).toFixed(1)}L`,{tone:"mute"})],V:[[120,0,220]]}; }},
      {n:"근과 g",k:"직접 해보기",h:"근·냥을 g으로 바꿔요",legend:"근은 고기·약재처럼 600g으로 쓰는 경우예요. 채소나 과일은 다르게 셀 때가 있어요.",
       b:`<p>한 <b>근</b>은 600g이고 열여섯 <b>냥</b>이에요. 그래서 한 냥은 37.5g이에요. 근과 냥을 골라 바꿔 보세요.</p>`,
       c:S=>{ const g=S.geun*GEUN+S.nyang*NYANG; return ctl(range("근","geun",S.geun,0,5,1,S.geun+"근","0근","5근")+range("냥","nyang",S.nyang,0,15,1,S.nyang+"냥","0냥","15냥"))+`<p>${S.geun}×600 + ${S.nyang}×37.5 = <b>${num1(g)}g</b>이에요. ${g>=1000?`${(g/1000).toFixed(2)}kg이에요.`:""}</p>`; },
       scene:S=>{ const g=S.geun*GEUN+S.nyang*NYANG, B=seq(S.geun,i=>part("measure2Weight","g"+i,-250+i*62,0,{w:46,d:46,h:58})); const k=cr(S.nyang/16); if(S.nyang) B.push(part("measure2Weight","ny",-250+S.geun*62+8,0,{w:Math.round(46*k),d:Math.round(46*k),h:Math.round(58*k),m:"sun"})); return {B:B.length?B:[part("measure2Weight","g0",-250,0,{w:46,d:46,h:58,m:"off"})],L:[{id:"gl",x:-250+Math.max(0,S.geun)*31,y:0,z:62,dy:-30,text:`${num1(g)}g`,tone:"sun"}],V:[[250,0,0]]}; }},
      {n:"다른 나라",k:"직접 해보기",h:"인치·야드·파운드는 얼마일까요?",
       b:`<p>영국과 미국의 인치, 야드, 파운드도 미터법으로 정해져 있어요. 골라서 바꿔 봐요.</p>`,
       c:S=>{ const u=UNIT[S.un]; return ctl(picks("단위","un",UNIT.map(x=>x[0]),S.un)+GAP+range("양","n",S.n,1,20,1,S.n+u[0],"1","20"))+`<p>1${u[0]} = ${u[1]}${u[2]}이라서 ${S.n}${u[0]} = <b>${num1(S.n*u[1])}${u[2]}</b>예요.</p>`; },
       r:`1인치는 2.54cm, 1파운드는 약 453.6g이에요.`,
       scene:S=>{ const u=UNIT[S.un], f=u[4]; if(S.un<4){ const a=rl("ref",0,-70,200,{n:10,big:5,m:"steel"}), b=rl("unit",-100+f*100,70,200*f,{n:1,big:1}); return {B:[a,b],L:[above(a,S.un===3?"1km":"1m",{tone:"mute"}),above(b,"1"+u[0],{tone:"sun"})]}; }
         const a=part("measure2Weight","wk",-110,0,{w:70,d:70,h:90,m:"steel"}), s=cr(f), b=part("measure2Weight","wu",110,0,{w:Math.round(70*s),d:Math.round(70*s),h:Math.round(90*s),m:"sun"}); return {B:[a,b],L:[above(a,"1kg",{tone:"mute"}),above(b,"1"+u[0],{tone:"sun"})]}; }},
      {n:"섞인 문제",k:"직접 해보기",h:"단위가 섞인 문제를 풀어요",
       b:`<p>단위가 섞이면 먼저 같은 단위로 바꿔요.</p>`,
       c:S=>{ const q=PR[S.p], ord=mixed(q.q,q.a); return ctl(picks("문제","p",["1번","2번","3번","4번"],S.p))+`<p>${q.q}</p><div class="picks">${ord.map(i=>`<button type="button" data-set="a" data-val="${i}" aria-pressed="${S.a===i}">${q.a[i]}</button>`).join("")}</div><p>${S.a<0?"답을 눌러요.":S.a===0?`<b>맞아요.</b> ${q.why}`:`<b>아니에요.</b> 단위부터 맞춰요.`}</p>`; },
       scene:S=>{ const q=S.p, M=[part("measure2Ruler","pa",0,0,{w:150,n:5}),part("measure2Cup","pa",0,0,{fill:1,w:90,d:90,h:66}),part("measure2Weight","pa",0,0,{w:62,d:62,h:78}),part("measure2Ruler","pa",0,0,{w:182,n:6,m:"steel"})][q]; return {B:[M],L:[above(M,["자와 m","되와 L","근과 g","야드와 m"][q],{tone:S.a===0?"ok":"sun"})]}; }},
      {n:"바꾸는 순서",k:"직접 해보기",h:"반올림은 맨 마지막에 해요",
       b:`<p>바꿀 때는 ① 같은 종류끼리 모으고 ② 한꺼번에 곱한 뒤 ③ 맨 끝에서 반올림해요. 일찍 반올림하면 오차가 쌓여요.</p>`,
       c:S=>{ const ex=S.j*10/33, early=S.j*.3; return ctl(range("자 수","j",S.j,10,200,10,S.j+"자","10자","200자")+picks("반올림","rd",["먼저 (한 자 = 0.3m)","나중에 한 번만"],S.rd))+`<p>${S.j}자는 정확히 ${ex.toFixed(2)}m예요. ${S.rd?`끝에서 한 번만 반올림하면 ${ex.toFixed(1)}m예요.`:`먼저 0.3m로 줄이면 ${early.toFixed(1)}m예요. <b>${(ex-early).toFixed(2)}m</b> 모자라요.`}</p>`; },
       r:`한 번에 생기는 오차는 작아도 곱할수록 커져요. 계산이 끝난 뒤에 반올림하는 습관이 중요해요.`,
       scene:S=>{ const ex=S.j*10/33, early=S.j*.3, k=4.2, a=rl("ex",0,-90,ex*k,{n:Math.round(S.j/10),big:5}), b=rl("er",0,10,(S.rd?ex:early)*k,{n:Math.round(S.j/10),big:5,m:S.rd?undefined:"card"}), e=part("bar","err",0,110,{w:40,d:40,h:4+(S.rd?0:ex-early)*150,m:"bad",grow:1}); return {B:[a,b,e],L:[above(a,`정확히 ${ex.toFixed(2)}m`,{tone:"sun"}),above(b,S.rd?"나중에 반올림":"먼저 반올림",{tone:S.rd?"ok":"bad"}),under(e,`오차${S.rd?"0.00":(ex-early).toFixed(2)}m`,{tone:S.rd?"ok":"bad"})],V:[[0,0,150]]}; }},
      {n:"한눈에 보기",k:"개념",h:"한국 단위와 다른 나라 단위",
       b:`<p>한 줄에는 한국 단위, 한 줄에는 비슷한 크기의 다른 나라 단위를 놓았어요. 비슷한 크기를 짝지어 기억하면 어림하기 쉬워요.</p>`,
       scene:()=>{ const X=[-200,0,200], a=[rl("a0",X[0],-80,60,{n:5,big:5}),part("measure2Cup","a1",X[1],-80,{fill:1}),part("measure2Weight","a2",X[2],-80,{w:50,d:50,h:64})], b=[rl("b0",X[0],80,60,{n:5,big:5,m:"steel"}),part("measure2Cup","b1",X[1],80,{fill:1,w:80,d:80,h:60,m:"white"}),part("measure2Weight","b2",X[2],80,{w:42,d:42,h:56,m:"sun"})]; return {B:[...a,...b],L:[above(a[0],"1자 약 30.3cm",{tone:"sun"}),above(a[1],"1되 약 1.8L",{tone:"sun"}),above(a[2],"1근 600g",{tone:"sun"}),under(b[0],"1피트 30.48cm",{tone:"mute"}),under(b[1],"1갤런 약 3.79L(미국)",{tone:"mute"}),under(b[2],"1파운드 약 454g",{tone:"mute"})]}; }},
      {n:"장 요약",k:"직접 해보기",h:"단위가 하나로 모인 길",
       b:`<p>이 장에서 단위가 하나로 모인 때를 골라 요점을 정리해요. 때를 눌러 보세요.</p>`,
       c:S=>ctl(picks("때","era",ERA.map(e=>e[0]),S.era))+`<p>${ERA[S.era][1]}</p>`,
       scene:S=>{ const X=[-255,-85,85,255], B=[rl("e0",X[0],0,90,{n:10,big:5}),part("globe","e1",X[1],0,{w:70,d:70,h:90}),part("chip","e2",X[2],0,{icon:"bolt",w:60,d:60,h:24}),part("chip","e3",X[3],0,{text:"h",m:"sun",fs:30,w:60,d:60,h:24})]; return {B,L:B.map((b,i)=>above(b,["유척","미터법","빛의 속도","상수 h"][i],{tone:i===S.era?"sun":"mute"}))}; }}
    ]};
})();
