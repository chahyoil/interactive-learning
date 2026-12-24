"use strict";
/* 3장 시간에 따른 약의 양. 기존 decay에 단계를 더하고 CLEAR, STACK, WINDOW, RELEASE, LAG를 만들어요. 모든 약은 가상의 약이에요. */

// 새 부품 1: 유리 수조. lv(0~1)만큼 물이 차고, dr이 있으면 배출 꼭지가 열려 있어요.
ART.drug3Tank=(w,d,h,o)=>{
  const m=MAT[o.m||"acc"], lv=Math.max(0,Math.min(1,o.lv??.5)), bw=w-16, top=h-12, lh=top*lv, gl="rgba(205,226,250,.28)", ed="rgba(110,140,185,.9)";
  let s=cube(0,0,0,bw,d,6,MAT.steel)+onF(2,6,bw-4,h-6,0,gl)+onR(2,6,d-4,h-6,0,gl);
  if(lh>.6) s+=cube(3,3,6,bw-6,d-6,lh,m);
  s+=onF(2,6,bw-4,h-6,d,gl)+onR(2,6,d-4,h-6,bw,gl);
  for(let i=1;i<=3;i++) s+=line([[5,d,6+top*i/4],[bw*.2,d,6+top*i/4]],ed,1.4);
  s+=line([[0,d,h],[bw,d,h],[bw,0,h]],ed,2)+line([[bw,d,6],[bw,d,h]],ed,2)+line([[0,d,6],[0,d,h]],ed,2);
  return s+cube(bw,d*.34,8,16,d*.32,10,MAT.steel)+cube(bw+4,d*.34+d*.09,18,8,d*.14,14,o.dr?MAT.sun:MAT.off);
};
SIZE.drug3Tank=[120,90,120];
// 새 부품 2: 겉을 입힌 알약. 윗면은 잘라 본 단면이에요. lay겹의 겉층, coat는 겉층 두께, rem은 남은 크기(0~1)
ART.drug3Pill=(w,d,h,o)=>{
  const rem=Math.max(.08,Math.min(1,o.rem??1)), k=Math.cbrt(rem), r=Math.min(w,d)/2-2, R=Math.max(6,r*k), H=Math.max(7,h*k), x=w/2, y=d/2, c=Math.max(0,Math.min(.55,o.coat??.25)), n=Math.max(1,Math.round(o.lay??2));
  let s=cyl(x,y,0,R,H,MAT.sun);
  if(c>0) for(let i=0;i<n;i++) s+=disc(x,y,H,R*(1-c*i/n),i%2?"#fff3cf":MAT.sun[0]);
  return s+disc(x,y,H,R*(1-c),MAT.acc[0])+disc(x-R*.12,y-R*.1,H,R*(1-c)*.35,"rgba(255,255,255,.45)",NOL);
};
SIZE.drug3Pill=[64,64,34];

const CLEAR=(()=>{
  const kit=(()=>{
    const LG="가상의 약을 모형으로 계산한 값이에요. 약은 의사·약사 말에 따라 써요.";
    const r1=v=>String(Math.round(v*10)/10), r2=v=>String(Math.round(v*100)/100);
    const smp=(f,end,n=48)=>seq(n+1,i=>[end*i/n,f(end*i/n)]);
    // 시간 눈금 그래프. 가로는 화면에서 수평이 되도록 x와 y를 반대로 움직여요.
    const plot=(end,max,xn,yn,o={})=>{
      const X=t=>-150+300*t/end, at=(t,v)=>[X(t),-X(t),200*v/max], cl=v=>Math.max(0,Math.min(max*1.03,v));
      const B=[], W=[{p:[at(0,max*1.05),at(0,0),at(end,0)],tone:"solid",arrow:1}], L=[{id:"px",x:0,y:0,z:-54,dy:0,text:xn},{id:"py",x:-150,y:150,z:251,dy:0,text:yn},{id:"pe",x:150,y:-150,z:-36,dy:0,text:o.endText??String(end)}];
      if(!o.no0) L.push({id:"p0",x:-150,y:150,z:-36,dy:0,text:"0"});
      return {B,L,W,V:[[0,0,-122],[210,-210,275],[-210,210,275]],at,
        line:(a,tone)=>W.push({p:a.map(([t,v])=>at(t,cl(v))),tone}),
        dot:(id,t,v,tone,r=16)=>{ const [x,y,z]=at(t,cl(v)); B.push({id,...CYL,x:x-r/2,y:y-r/2,z:z-6,w:r,d:r,h:12,tone}); },
        tag:(id,t,v,text,tone="",dz=0)=>{ const [x,y,z]=at(t,v); L.push({id,x,y,z:z+dz,dy:0,text,tone}); }};
    };
    // 세 구간(문턱 아래, 창 안, 해로운 선 위)을 다른 색으로 그려요.
    const zoneLine=(p,f,end,lo,hi,n=72)=>{
      const a=smp(f,end,n), tn=i=>{ const v=(a[i][1]+a[i+1][1])/2; return v<lo?"mute":v>hi?"bad":"acc"; };
      let s=0; for(let i=1;i<a.length;i++) if(i===a.length-1||tn(i)!==tn(s)){ p.line(a.slice(s,i+1),tn(s)); s=i; }
    };
    // 한 번에 확 오르는 톱니 곡선도 뾰족하게 그리도록, 넣는 때 바로 앞뒤에 점을 더해요.
    const saw=(f,doses,end,step=.5)=>{ const ts=new Set(); for(let t=0;t<=end+1e-9;t+=step) ts.add(+t.toFixed(4)); for(const d of doses) if(d>0) ts.add(+(d-1e-4).toFixed(4)); return [...ts].sort((a,b)=>a-b).map(t=>[t,f(t)]); };
    return {LG,r1,r2,smp,plot,zoneLine,saw};
  })();
  const {LG,r1,r2,smp,plot}=kit;
  const D=100, conc=(cl,v,t)=>D/v*Math.exp(-cl/v*t), half=(cl,v)=>Math.LN2*v/cl, HL=[1.5,3,6];
  const AX="시간(시)";
  const init0=()=>({cl:10,v:20,conc:5,liv:100,kid:100,cv:1,ct:0,dm:2,vb:80});
  const steps=[
    {n:"청소율",k:"개념",h:"한 시간에 치우는 피의 양",
     b:`<p>욕조의 물을 퍼내는 일과 닮았어요. 몸이 한 시간에 약을 <b>깨끗이 치워 주는 피의 양</b>을 <b>청소율</b>이라고 해요.</p><p>10 L/h면 한 시간에 피 10 L의 약을 치운다는 뜻이에요.</p>`,
     r:`간과 콩팥이 청소를 나눠 맡아요. 두 기관은 body 앱에서 더 자세히 봐요.`,
     hud:S=>[["피의 양",S.v+" L"],["청소율",S.cl+" L/h",1]],
     scene:S=>{ const t=part("drug3Tank","tk",-215,0,{lv:.75,dr:1}), g=part("db","liv",60,-100,{m:"violet",n:3,w:84,d:84,h:78}), q=part("hub","kid",60,100,{m:"teal",icon:"split",w:104,d:90,h:34});
       return {B:[t,g,q],L:[above(t,`피 ${S.v} L`),under(t,"몸"),under(g,"간"),under(q,"콩팥")],W:[{...link(t,g),flow:go2(1.8,"sun",3)},{...link(t,q),flow:go2(1.8,"sun",3)}]}; }},
    {n:"치우는 양",k:"직접 해보기",h:"진할수록 많이 치워요",
     b:`<p>같은 청소 힘이어도 피가 진하면 한 시간에 치우는 양이 더 많아요. <b>치우는 속도 = 청소율 × 농도</b>예요.</p>`,
     c:S=>ctl(range("피 속 농도","conc",S.conc,1,10,1,S.conc,"묽게","진하게"))+`<p>${S.cl} L/h × ${S.conc} = <b>${S.cl*S.conc} 단위/시간</b>을 치워요. 농도가 반이면 치우는 양도 반이에요.</p>`,
     r:`그래서 곡선은 처음에 가파르고 점점 완만해져요. 매 시간 같은 비율만큼 줄어요.`,
     hud:S=>[["농도",S.conc],["치우는 양",S.cl*S.conc+"/시간",1]],
     scene:S=>{ const t=part("drug3Tank","tk",-190,0,{lv:S.conc/10,dr:1}), b=part("bar","rate",120,0,{h:Math.max(8,S.cl*S.conc*1.4),m:"sun"});
       return {B:[t,b],L:[above(t,`농도 ${S.conc}`),under(t,"몸속 피"),above(b,`${S.cl*S.conc} 단위/시간`,{tone:"sun"}),under(b,"치우는 양")],W:[{...link(t,b),flow:go2(2.8-S.conc*.18,"sun",Math.max(1,Math.round(S.conc/2.5)))}],V:[[120,0,170]]}; }},
    {n:"반감기",k:"직접 해보기",h:"반감기는 부피 ÷ 청소율",
     b:`<p>피가 넓게 퍼져 있을수록 치우는 데 오래 걸려요. 반감기는 <b>0.69 × 피의 양 ÷ 청소율</b>이에요.</p>`,
     c:S=>ctl(range("피의 양 V","v",S.v,10,40,10,S.v+" L","적게","많게")+range("청소율 CL","cl",S.cl,5,20,5,S.cl+" L/h","느리게","빠르게"))+`<p>0.69 × ${S.v} ÷ ${S.cl} = <b>${r1(half(S.cl,S.v))}시간</b></p>`,
     r:`반감기의 수학은 react와 particle 앱에서 이미 나왔어요. 여기서는 이 식만 써요.`,
     hud:S=>[["처음 농도",r1(D/S.v)],["반감기",r1(half(S.cl,S.v))+"시간",1]],
     scene:S=>{ const p=plot(24,10,AX,"농도(단위/L)"), f=t=>conc(S.cl,S.v,t), th=half(S.cl,S.v), c0=f(0);
       p.line(smp(f,24),"acc"); p.line([[0,c0/2],[th,c0/2],[th,0]],"mute"); p.dot("hd",th,c0/2,"sun"); p.tag("ht",th,c0/2,`반감기 ${r1(th)}시간`,"sun",34); return p; }},
    {n:"간과 콩팥",k:"직접 해보기",h:"청소하는 곳이 약해지면",
     b:`<p>청소율은 간 몫과 콩팥 몫을 더한 값이에요. 가상의 약은 간이 6, 콩팥이 4 L/h를 맡고 피는 20 L예요.</p>`,
     c:S=>{ const cl=6*S.liv/100+4*S.kid/100; return ctl(range("간이 일하는 정도","liv",S.liv,25,100,25,S.liv+"%","약함","보통")+range("콩팥이 일하는 정도","kid",S.kid,25,100,25,S.kid+"%","약함","보통"))+`<p>청소율 ${r1(cl)} L/h, 반감기 <b>${r1(half(cl,20))}시간</b>이에요. 보통은 ${r1(half(10,20))}시간이에요.</p>`; },
     r:`몸이 약을 치우는 힘이 사람마다 달라서 같은 약도 곡선이 달라져요.`,
     hud:S=>{ const cl=6*S.liv/100+4*S.kid/100; return [["청소율",r1(cl)+" L/h"],["반감기",r1(half(cl,20))+"시간",1]]; },
     scene:S=>{ const cl=6*S.liv/100+4*S.kid/100, p=plot(24,5,AX,"농도(단위/L)"), th=half(cl,20);
       p.line(smp(t=>conc(10,20,t),24),"mute"); p.line(smp(t=>conc(cl,20,t),24),cl<10?"sun":"acc"); p.dot("hd",th,2.5,"sun"); p.tag("ht",th,2.5,`반감기 ${r1(th)}시간`,"sun",34); p.tag("tn",0,4.2,"회색은 보통일 때","mute",24); return p; }},
    {n:"그래프로 재기",k:"직접 해보기",h:"곡선에서 반감기를 읽어요",
     b:`<p>곡선이 처음의 <b>50%</b>가 되는 때가 반감기예요. 곡선 하나를 고르고 시간 막대를 움직여 그때를 찾아봐요.</p>`,
     c:S=>{ const h=HL[S.cv], c=2**(-S.ct/h), at=S.ct===h; return ctl(picks("곡선","cv",["가","나","다"],S.cv)+range("시간","ct",S.ct,0,12,.5,S.ct+"시간","0","12"))+`<p>${S.ct}시간 뒤 처음의 <b>${pct(c)}</b>예요. ${at?`절반이에요! 반감기는 <b>${h}시간</b>이고, 한 번 더 지나면 25%예요.`:c>.5?"아직 절반보다 많아요.":"절반보다 적어졌어요. 조금 앞으로 가 봐요."}</p>`; },
     r:`병원이나 연구에서도 이렇게 곡선에서 반감기를 읽어요.`,
     hud:S=>[["지난 시간",S.ct+"시간"],["남은 비율",pct(2**(-S.ct/HL[S.cv])),1]],
     scene:S=>{ const h=HL[S.cv], p=plot(12,1,AX,"처음의 비율"), c=2**(-S.ct/h);
       HL.forEach((x,i)=>{ if(i!==S.cv) p.line(smp(t=>2**(-t/x),12),"mute"); });
       p.line([[0,.5],[12,.5]],"mute"); p.line(smp(t=>2**(-t/h),12),"acc"); p.line([[S.ct,0],[S.ct,c]],"sun"); p.dot("cur",S.ct,c,"sun"); p.tag("c50",12,.5,"50%","mute",24); return p; }},
    {n:"곡선 아래",k:"직접 해보기",h:"곡선 아래 넓이를 재요",
     b:`<p>곡선 아래에 막대를 촘촘히 세우면 몸이 약에 노출된 양이 보여요. 이 <b>넓이</b>는 <b>처음 양 ÷ 청소율</b>이에요.</p>`,
     c:S=>ctl(range("청소율 CL","cl",S.cl,5,20,5,S.cl+" L/h","느리게","빠르게")+range("피의 양 V","v",S.v,10,40,10,S.v+" L","적게","많게"))+`<p>넓이 = ${D} ÷ ${S.cl} = <b>${r1(D/S.cl)}</b>. 피의 양을 바꿔도 같아요.</p>`,
     r:`넓이는 몸이 약을 얼마나 오래, 얼마나 진하게 만났는지를 보여 주는 값이에요.`,
     hud:S=>[["처음 농도",r1(D/S.v)],["넓이",r1(D/S.cl),1]],
     scene:S=>{ const B=chart(seq(12,i=>conc(S.cl,S.v,2*i+1)),{sp:30,w:26,d:56,unit:19,id:"ar",lag:10,tone:()=>"sun"});
       return {B,L:[above(B[0],`처음 ${r1(D/S.v)}`,{tone:"mute"}),above(B[5],`넓이 ${r1(D/S.cl)}`,{tone:"sun"}),under(B[0],"0시간"),under(B[11],"24시간")],V:[[0,0,215]]}; }},
    {n:"약 둘 견주기",k:"직접 해보기",h:"청소율이 같아도 달라요",
     b:`<p>약 가와 나는 청소율이 12 L/h로 같아요. 나는 피에 더 넓게 퍼져 있어요.</p>`,
     c:S=>{ const hb=half(12,S.vb), ha=half(12,20); return ctl(picks("보기","dm",["약 가","약 나","둘 다"],S.dm)+range("약 나의 피의 양","vb",S.vb,20,80,20,S.vb+" L","20","80"))+table(["","약 가 20 L","약 나 "+S.vb+" L"],[["반감기",r1(ha)+"시간",r1(hb)+"시간"],["넓이",r1(D/12),r1(D/12)]]); },
     r:`반감기는 부피에 따라 달라지고, 넓이는 청소율이 정해요.`,
     hud:S=>[["약 가 반감기",r1(half(12,20))+"시간"],["약 나 반감기",r1(half(12,S.vb))+"시간",1]],
     scene:S=>{ const p=plot(24,5,AX,"농도(단위/L)"), ha=half(12,20), hb=half(12,S.vb);
       if(S.dm!==0) p.line(smp(t=>conc(12,S.vb,t),24),"sun"); if(S.dm!==1) p.line(smp(t=>conc(12,20,t),24),"acc");
       if(S.dm!==1){ p.dot("da",ha,D/20/2,"acc"); p.tag("ta",ha,D/20/2,"약 가","",34); }
       if(S.dm!==0){ p.dot("db",hb,D/S.vb/2,"sun"); p.tag("tb",hb,D/S.vb/2,"약 나","sun",-34); } return p; }}
  ];
  const lesson={id:"clearance",title:"얼마나 빨리 치워질까",sub:"가상의 약이 몸에서 치워지는 속도를 곡선으로 재요.",legend:LG,key:"청소율 반감기 부피 곡선 아래 넓이 AUC 간 콩팥",
    init:()=>({step:0,...init0()}),enter:S=>Object.assign(S,init0()),acts:{},
    goals:[["청소율이 뭘까",0],["치우는 양과 농도",1],["반감기 계산",2],["간과 콩팥의 몫",3],["곡선에서 반감기 읽기",4],["곡선 아래 넓이",5],["두 약 견주기",6]],
    hud:S=>steps[S.step].hud(S),steps};
  lesson.kit=kit; return lesson;
})();

const STACK=(()=>{
  const {LG,r1,r2,smp,plot,zoneLine,saw}=CLEAR.kit;
  const T=6, k=Math.LN2/T, AX="시간(시)";
  const total=(ds,t,kk=k)=>ds.reduce((s,d)=>t>=d?s+Math.exp(-kk*(t-d)):s,0);
  const dos=(tau,n)=>seq(n,i=>i*tau);
  const plat=(tau,kk=k)=>1/(1-Math.exp(-kk*tau));
  const init0=()=>({amt:1,prev:1,last:"",hrs:0,hist:[1],mode:[""],n:3,tau:1,hx:2,skip:0,who:1});
  const TAU=[3,6,12,24], WHO=[["느리게 치우는 사람",12],["보통",6],["빠르게 치우는 사람",3]], SKIP=[["빠뜨림 없음",-1],["3번째 빠뜨림",2],["6번째 빠뜨림",5]];
  const steps=[
    {n:"한 번 더",k:"직접 해보기",h:"한 몫을 더 넣으면",
     b:`<p>가상의 약 한 몫을 넣으면 피 속 양이 1이에요. 반감기는 6시간이에요. 한 몫을 더 넣거나 기다려 봐요.</p>`,
     c:S=>ctl(act("add","한 몫 넣기")+act("wait","6시간 기다리기",1))+`<p>${S.last==="add"?`남은 ${r2(S.prev)}에 새 한 몫 1이 더해져 <b>${r2(S.amt)}</b>이 됐어요.`:S.last==="wait"?`6시간이 지나 반으로 줄었어요: <b>${r2(S.amt)}</b>.`:"단추를 눌러 막대가 어떻게 변하는지 봐요."}</p>`,
     r:`막대 하나는 한 번 누를 때마다의 몸속 양이에요. 노랑은 넣은 뒤, 파랑은 기다린 뒤예요.`,
     hud:S=>[["몸속 양",r2(S.amt),1],["지난 시간",S.hrs+"시간"]],
     scene:S=>{ const t=part("drug3Tank","tk",-150,0,{lv:Math.min(1,S.amt/6),dr:1}), pl=part("drug3Pill","pl",-150,0,{z:158,w:52,d:52,h:28,coat:.2,lay:1}), B=chart(S.hist,{x:20,y:-28,sp:34,w:28,d:56,unit:28,id:"hs",lag:10,tone:i=>S.mode[i]==="add"?"sun":"acc"});
       return {B:[t,pl,...B],L:[above(pl,"한 몫 = 1",{tone:"sun"}),under(t,`몸속 양 ${r2(S.amt)}`)],W:[{p:[[-150,0,152],[-150,0,128]],tone:"solid",arrow:1}],V:[[-150,0,215],[290,28,0],[290,-28,200]]}; }},
    {n:"포개기",k:"직접 해보기",h:"곡선이 위에 포개져요",
     b:`<p>한 몫마다 자기 곡선이 있어요. 6시간마다 한 몫을 넣으면 새 곡선이 <b>앞 곡선 위에 포개져서</b> 합쳐져요.</p>`,
     c:S=>{ const top=total(dos(T,S.n),(S.n-1)*T); return ctl(range("넣은 횟수","n",S.n,1,6,1,S.n+"번","1","6"))+`<p>${S.n}번째를 넣은 직후는 앞 몫이 남긴 ${r2(top-1)}에 1을 더한 <b>${r2(top)}</b>이에요.</p>`; },
     r:`회색 곡선 하나하나가 각 몫의 곡선이고, 파란 곡선은 그 곡선들을 더한 합이에요.`,
     hud:S=>[["넣은 횟수",S.n+"번"],["지금 꼭대기",r2(total(dos(T,S.n),(S.n-1)*T)),1]],
     scene:S=>{ const ds=dos(T,S.n), p=plot(48,2.4,AX,"몸속 양(한 몫=1)"), top=total(ds,(S.n-1)*T);
       ds.forEach(d=>p.line(seq(25,j=>[d+(48-d)*j/24,Math.exp(-k*(48-d)*j/24)]),"mute")); p.line(saw(t=>total(ds,t),ds,48),"acc"); p.dot("tp",(S.n-1)*T,top,"sun"); p.tag("tt",(S.n-1)*T,top,`꼭대기 ${r2(top)}`,"sun",34); return p; }},
    {n:"안정선",k:"직접 해보기",h:"간격이 짧으면 더 높이 올라요",
     b:`<p>꼭대기는 <b>안정선</b>이라는 높이에 가까워져요. 간격이 짧을수록 덜 줄어든 채로 새 몫이 오니 선이 더 높아져요.</p>`,
     c:S=>{ const tau=TAU[S.tau], R=plat(tau), q=2**(-tau/T); return ctl(picks("넣는 간격","tau",TAU.map(t=>t+"시간"),S.tau))+`<p>꼭대기 안정선 1 ÷ (1 − 2<sup>−${tau}/6</sup>) = <b>${r2(R)}</b>, 바닥은 <b>${r2(R*q)}</b>이에요. 간격이 짧을수록 곡선이 평평해요.</p>`; },
     r:`이 그림은 곡선의 모양만 보여 줘요. 어떤 간격이 좋다는 뜻이 아니에요.`,
     hud:S=>{ const tau=TAU[S.tau], R=plat(tau); return [["안정 꼭대기",r2(R),1],["바닥",r2(R*2**(-tau/T))]]; },
     scene:S=>{ const tau=TAU[S.tau], n=Math.floor(72/tau)+1, ds=dos(tau,n), R=plat(tau), lo=R*2**(-tau/T), p=plot(72,4,AX,"몸속 양(한 몫=1)");
       p.line([[0,R],[72,R]],"sun"); p.line([[0,lo],[72,lo]],"mute"); p.line(saw(t=>total(ds,t),ds,72,.5),"acc"); p.tag("pk",54,R,`꼭대기 ${r2(R)}`,"sun",24); p.tag("lw",54,lo,`바닥 ${r2(lo)}`,"mute",-24); return p; }},
    {n:"쌓이는 시간",k:"직접 해보기",h:"닿는 시간은 반감기가 정해요",
     b:`<p>안정선에 얼마나 빨리 닿을까요? 간격이 3시간이든 12시간이든, 닿는 시간은 <b>반감기가 몇 번 지났는지</b>만 따라요.</p>`,
     c:S=>ctl(range("지난 시간","hx",S.hx,0,6,.5,S.hx+"번","0","6"))+`<p>반감기 ${S.hx}번(${S.hx*T}시간) 뒤에는 안정선의 <b>${pct(1-2**-S.hx)}</b>예요. 두 간격의 점이 한 곡선 위에 있어요.</p>`,
     r:`보통 반감기 4~5번이면 안정선의 94~97%쯤에 닿는 것으로 어림해요.`,
     hud:S=>[["지난 시간",S.hx*T+"시간"],["안정선의 비율",pct(1-2**-S.hx),1]],
     scene:S=>{ const p=plot(6,1,"시간(반감기 몇 번)","안정선의 비율"), f=x=>1-2**-x;
       p.line(smp(f,6,48),"acc"); p.line([[S.hx,0],[S.hx,f(S.hx)]],"mute");
       seq(12,i=>(i+1)*.5).forEach((x,i)=>p.dot("a"+i,x,f(x),"acc",12)); [2,4,6].forEach((x,i)=>p.dot("b"+i,x,f(x),"sun",18)); p.dot("cur",S.hx,f(S.hx),"dark",22);
       p.tag("l3",4.3,.4,"파랑 3시간 간격","mute",0); p.tag("l12",4.3,.12,"노랑 12시간 간격","sun",0); return p; }},
    {n:"건너뛰기",k:"직접 해보기",h:"한 번 빠지면 곡선은",
     b:`<p>6시간마다 넣다가 한 몫이 빠졌다고 모형으로 그려 봤어요. 곡선이 얼마나 내려가고 언제 돌아오는지 봐요.</p>`,
     c:S=>{ const sk=SKIP[S.skip][1], ds=dos(T,12), cu=ds.filter((_,i)=>i!==sk), ts=sk*T; if(sk<0) return ctl(picks("빠진 몫","skip",SKIP.map(s=>s[0]),S.skip))+`<p>빠진 몫이 없으면 꼭대기가 계속 올라 안정선 2에 가까워져요.</p>`;
       let rec=0; for(let t=ts;t<72;t+=.25) if((total(ds,t)-total(cu,t))/total(ds,t)<.05){ rec=t-ts; break; }
       return ctl(picks("빠진 몫","skip",SKIP.map(s=>s[0]),S.skip))+`<p>꼭대기가 ${r2(total(ds,ts))}에서 <b>${r2(total(cu,ts))}</b>로 내려갔어요. 원래의 95%로 돌아오기까지 약 <b>${Math.round(rec)}시간</b>이 걸려요.</p>`; },
     r:`실제로 약을 빠뜨렸을 때 두 배로 먹지 말고 의사나 약사에게 물어요.`,
     hud:S=>{ const sk=SKIP[S.skip][1]; return [["빠진 때",sk<0?"없음":(sk*T)+"시간",1],["안정선","2"]]; },
     scene:S=>{ const sk=SKIP[S.skip][1], ds=dos(T,12), cu=ds.filter((_,i)=>i!==sk), p=plot(72,2.4,AX,"몸속 양(한 몫=1)");
       p.line(saw(t=>total(ds,t),ds,72),"mute"); p.line(saw(t=>total(cu,t),cu,72),"acc"); if(sk>=0){ p.dot("sk",sk*T,0,"bad"); p.tag("skt",sk*T,0,"빠진 자리","bad",32); } return p; }},
    {n:"사람마다",k:"직접 해보기",h:"같은 간격, 다른 높이",
     b:`<p>한 몫도 간격도 같은데 약을 치우는 속도가 다르면 안정선이 달라져요. 반감기가 긴 사람일수록 더 높이 쌓여요.</p>`,
     c:S=>{ const th=WHO[S.who][1], R=plat(T,Math.LN2/th); return ctl(picks("누구의 곡선일까요?","who",WHO.map(w=>w[0]),S.who))+`<p>반감기 ${th}시간, 안정 꼭대기는 <b>${r2(R)}</b>이에요. 첫 몫의 꼭대기는 모두 1이에요.</p>`; },
     r:`몸무게, 나이, 간과 콩팥, 같이 먹는 약에 따라 사람마다 달라요. 그래서 의사와 약사가 정해요.`,
     hud:S=>{ const th=WHO[S.who][1]; return [["반감기",th+"시간"],["안정 꼭대기",r2(plat(T,Math.LN2/th)),1]]; },
     scene:S=>{ const ds=dos(T,12), p=plot(72,4,AX,"몸속 양(한 몫=1)");
       WHO.forEach(([,th],i)=>{ if(i!==S.who) p.line(saw(t=>total(ds,t,Math.LN2/th),ds,72),"mute"); }); const th=WHO[S.who][1], R=plat(T,Math.LN2/th);
       p.line([[0,R],[72,R]],"sun"); p.line(saw(t=>total(ds,t,Math.LN2/th),ds,72),"acc"); p.tag("rt",60,R,`안정 ${r2(R)}`,"sun",24); return p; }},
    {n:"가상의 약",k:"개념",h:"곡선은 모형일 뿐이에요",
     b:`<p>이 장의 곡선은 가상의 약으로 계산한 그림이에요. 실제 약은 사람의 몸과 함께 쓰는 약에 따라 달라서 <b>의사와 약사</b>가 정해 줘요.</p>`,
     r:`약은 의사와 약사 말에 따라 써요. 간격이나 양을 혼자 바꾸라는 뜻이 아니에요.`,
     hud:S=>[["세 사람","같은 간격"],["안정 꼭대기",WHO.map(w=>r1(plat(T,Math.LN2/w[1]))).join(" · "),1]],
     scene:S=>{ const B=WHO.map(([,th],i)=>part("drug3Tank","t"+i,-200+i*200,0,{lv:Math.min(1,plat(T,Math.LN2/th)/4),dr:1,m:["violet","acc","green"][i]}));
       return {B,L:[...B.map((b,i)=>above(b,`꼭대기 ${r1(plat(T,Math.LN2/WHO[i][1]))}`,{tone:"mute"})),...B.map((b,i)=>under(b,WHO[i][0]))]}; }}
  ];
  const lesson={id:"accumulate",title:"되풀이하면 쌓여요",sub:"가상의 약을 되풀이해서 넣을 때 곡선이 쌓이는 모양을 봐요.",legend:LG,key:"축적 안정선 정상 상태 반복 투여 간격 건너뛰기",
    init:()=>({step:0,...init0()}),enter:S=>Object.assign(S,init0()),
    acts:{add:S=>{ S.prev=S.amt; S.amt=Math.min(6,S.amt+1); S.last="add"; S.mode=[...S.mode,"add"].slice(-8); S.hist=[...S.hist,S.amt].slice(-8); },
      wait:S=>{ S.prev=S.amt; S.amt/=2; S.last="wait"; S.hrs+=6; S.mode=[...S.mode,"wait"].slice(-8); S.hist=[...S.hist,S.amt].slice(-8); }},
    goals:[["한 번 더 넣으면",0],["곡선이 포개져요",1],["안정선의 높이",2],["닿는 데 걸리는 시간",3],["빠지면 곡선은",4],["사람마다 달라요",5]],
    hud:S=>steps[S.step].hud(S),steps};
  return lesson;
})();

const WINDOW=(()=>{
  const {LG,r1,r2,smp,plot,zoneLine}=CLEAR.kit;
  const AX="시간(시)", up=(c0,x,th)=>c0>x?th*Math.log2(c0/x):0;
  const init0=()=>({lo:2,c0:8,wp:0,th:3,lp:1,who:0,sit:0,mth:0});
  const DRUG=[["넓은 약",2,16],["좁은 약",4,6]], LOS=[1,2,4], PPL=[["보통인 사람",2,8],["민감한 사람",1.5,5],["둔감한 사람",3,12]];
  const SIT=[["곡선이 낮아 보여요","혼자 양을 늘리지 말고 먼저 의사나 약사에게 물어요. 내 선은 이 그림과 달라요."],["곡선이 높아 보여요","혼자 건너뛰지 말고 먼저 물어요. 건너뛰면 곡선이 문턱 아래로 내려갈 수도 있어요."],["몸이 이상해요","약을 준 의사나 약사에게 바로 알려요. 증상을 전해 주면 판단에 도움이 돼요."]];
  const MET=[["피 속 농도 재기","피를 조금 뽑아 약의 농도를 직접 재요. 사이가 좁은 일부 약에서 써요.","search"],["몸의 반응 재기","혈압이나 혈당처럼 약이 바꾸는 수치를 재요. 효과를 바로 봐요.","heart"],["느낌 묻기","나아졌는지, 불편한 점은 없는지 물어요. 수치로 안 잡히는 변화도 알 수 있어요.","chat"]];
  const steps=[
    {n:"문턱",k:"직접 해보기",h:"약이 듣기 시작하는 선",
     b:`<p>약이 일하려면 피 속 농도가 어느 선을 넘어야 해요. 이 선을 <b>문턱</b>(최소 유효 농도)이라고 해요.</p>`,
     c:S=>ctl(range("문턱 높이","lo",S.lo,1,5,.5,S.lo,"낮게","높게"))+`<p>농도가 문턱 ${S.lo} 위에 머무는 시간은 <b>${r1(up(6,S.lo,3))}시간</b>이에요.</p>`,
     r:`문턱은 약마다, 사람마다 달라요. 실제 값은 연구와 진료로 정해요.`,
     hud:S=>[["문턱",S.lo],["듣는 시간",r1(up(6,S.lo,3))+"시간",1]],
     scene:S=>{ const p=plot(12,8,AX,"농도"); zoneLine(p,t=>6*2**(-t/3),12,S.lo,99); p.line([[0,S.lo],[12,S.lo]],"sun"); const t=up(6,S.lo,3); if(t>0){ p.dot("cr",t,S.lo,"sun"); p.line([[t,0],[t,S.lo]],"mute"); } p.tag("lt",10,S.lo,"듣는 문턱","sun",26); return p; }},
    {n:"해로운 선",k:"직접 해보기",h:"높아도 문제예요",
     b:`<p>너무 높으면 <b>부작용</b>이 시작돼요. 문턱과 이 선 사이가 약이 잘 듣고 덜 해로운 구간이에요. 문턱은 2, 해로운 선은 8로 해 봐요.</p>`,
     c:S=>{ const hi=up(S.c0,8,3), win=up(S.c0,2,3)-hi; return ctl(range("넣은 직후 농도","c0",S.c0,3,14,1,S.c0,"낮게","높게"))+`<p>해로운 구간 <b>${r1(hi)}시간</b>, 듣는 구간 <b>${r1(win)}시간</b>이에요.</p>`; },
     r:`파랑은 창 안, 빨강은 선 위, 회색은 문턱 아래예요.`,
     hud:S=>{ const hi=up(S.c0,8,3); return [["해로운 구간",r1(hi)+"시간"],["듣는 구간",r1(up(S.c0,2,3)-hi)+"시간",1]]; },
     scene:S=>{ const p=plot(12,14,AX,"농도"); zoneLine(p,t=>S.c0*2**(-t/3),12,2,8); p.line([[0,2],[12,2]],"sun"); p.line([[0,8],[12,8]],"bad"); p.tag("t2",10,2,"듣는 문턱 2","sun",-26); p.tag("t8",10,8,"해로운 선 8","bad",26); return p; }},
    {n:"좁은 약",k:"직접 해보기",h:"선 사이가 좁은 약, 넓은 약",
     b:`<p>두 선 사이가 넓은 약은 곡선이 안에 오래 머물러요. 좁은 약은 조금만 흔들려도 선 밖으로 나가요.</p>`,
     c:S=>{ const [nm,lo,hi]=DRUG[S.wp]; return ctl(picks("가상의 약","wp",DRUG.map(d=>d[0]),S.wp))+`<p>${nm}: 선이 ${lo}와 ${hi}, 비율 ${r1(hi/lo)}배예요. 창 안에 <b>${r1(up(hi,lo,3))}시간</b> 머물러요.</p>`; },
     r:`독성이 생기는 선이 가까운 약일수록 곡선을 더 꼼꼼히 살펴요.`,
     hud:S=>{ const [,lo,hi]=DRUG[S.wp]; return [["선 사이 비율",r1(hi/lo)+"배"],["창 안에 머묾",r1(up(hi,lo,3))+"시간",1]]; },
     scene:S=>{ const [,lo,hi]=DRUG[S.wp], p=plot(12,16,AX,"농도"); zoneLine(p,t=>hi*2**(-t/3),12,lo,hi); p.line([[0,lo],[12,lo]],"sun"); p.line([[0,hi],[12,hi]],"bad"); p.tag("tl",10,lo,"듣는 문턱 "+lo,"sun",S.wp===0?26:-26); p.tag("th",10,hi,"해로운 선 "+hi,"bad",26); return p; }},
    {n:"머무는 시간",k:"직접 해보기",h:"창 안에 머무는 시간 계산",
     b:`<p>해로운 선 8에서 출발해 문턱까지 내려오는 시간은 <b>반감기 × 반으로 줄어든 횟수</b>예요.</p>`,
     c:S=>{ const lo=LOS[S.lp], n=Math.log2(8/lo); return ctl(picks("문턱","lp",LOS.map(v=>String(v)),S.lp)+range("반감기","th",S.th,1,6,1,S.th+"시간","짧게","길게"))+`<p>8에서 ${lo}까지 반으로 ${n}번 줄어요. ${S.th} × ${n} = <b>${S.th*n}시간</b>이에요.</p>`; },
     r:`반감기가 길수록, 두 선 사이가 넓을수록 창 안에 오래 머물러요.`,
     hud:S=>[["반으로 줄어듦",Math.log2(8/LOS[S.lp])+"번"],["창 안 시간",S.th*Math.log2(8/LOS[S.lp])+"시간",1]],
     scene:S=>{ const lo=LOS[S.lp], t=up(8,lo,S.th), p=plot(24,8,AX,"농도"); zoneLine(p,x=>8*2**(-x/S.th),24,lo,8); p.line([[0,lo],[24,lo]],"sun"); p.line([[0,8],[24,8]],"bad"); p.line([[t,0],[t,lo]],"mute"); p.dot("cr",t,lo,"sun"); p.tag("tt",t,lo,`${t}시간`,"sun",30); return p; }},
    {n:"사람마다",k:"직접 해보기",h:"선은 사람마다 달라요",
     b:`<p>같은 곡선이어도 어떤 사람에게는 약하고, 어떤 사람에게는 높을 수 있어요. 선의 높이가 사람마다 다르기 때문이에요.</p>`,
     c:S=>{ const [nm,lo,hi]=PPL[S.who], h=up(8,hi,3); return ctl(picks("누구의 선일까요?","who",PPL.map(w=>w[0]),S.who))+`<p>${nm}은 선이 ${lo}와 ${hi}예요. 해로운 구간 <b>${r1(h)}시간</b>, 듣는 구간 <b>${r1(up(8,lo,3)-h)}시간</b>이에요.</p>`; },
     r:`몸무게, 나이, 간과 콩팥, 같이 쓰는 약이 선의 높이를 바꿔요.`,
     hud:S=>{ const [,lo,hi]=PPL[S.who]; return [["듣는 문턱",lo],["해로운 선",hi,1]]; },
     scene:S=>{ const [,lo,hi]=PPL[S.who], p=plot(12,12,AX,"농도"); zoneLine(p,t=>8*2**(-t/3),12,lo,hi); p.line([[0,lo],[12,lo]],"sun"); p.line([[0,hi],[12,hi]],"bad"); p.tag("tl",10.5,lo,"문턱 "+lo,"sun",lo<2?26:-26); p.tag("th",10.5,hi,"해로운 선 "+hi,"bad",26); return p; }},
    {n:"전문가 말",k:"직접 해보기",h:"선은 전문가가 살펴요",
     b:`<p>곡선을 읽는 일은 배우는 데 좋지만, 내 약의 양이나 때를 정하는 일은 다른 문제예요. 상황을 골라 봐요.</p>`,
     c:S=>ctl(picks("이럴 때","sit",SIT.map(s=>s[0]),S.sit))+`<p>${SIT[S.sit][1]}</p>`,
     r:`약은 의사와 약사 말에 따라 써요. 궁금하면 약국에서 물어도 돼요.`,
     hud:S=>[["묻는 곳","의사·약사",1]],
     scene:S=>{ const me=part("person","me",-230,0,{w:44,d:44,h:70}), ph=part("person","ph",50,-100,{w:44,d:44,h:70,m:"green"}), dc=part("doc","dc",50,100,{w:60,d:22,h:84,m:"white"});
       return {B:[me,ph,dc],L:[under(me,"나"),under(ph,"의사·약사",{tone:"sun"}),under(dc,"설명서")],W:[{...link(me,ph),flow:go2(1.4,"sun",3)},{...link(me,dc),flow:go2(2.4,"acc",1)}]}; }},
    {n:"선 찾기",k:"직접 해보기",h:"선을 찾는 방법들",
     b:`<p>두 선은 한 번에 알 수 없어요. 여러 방법으로 몸을 살펴서 찾아가요. 방법을 하나씩 눌러 봐요.</p>`,
     c:S=>ctl(picks("방법","mth",MET.map(m=>m[0]),S.mth))+`<p>${MET[S.mth][1]}</p>`,
     r:`연구와 진료에서 모은 관찰이 쌓여 선이 정해져요. 혼자 곡선을 보고 정하는 값이 아니에요.`,
     hud:S=>[["방법",MET[S.mth][0],1]],
     scene:S=>{ const B=MET.map((m,i)=>part("monitor","m"+i,-200+i*200,0,{icon:m[2],c:i===S.mth?"#7cc4ff":"#5b6c8a",st:i===S.mth?"ok":"busy"}));
       return {B,L:[...B.map((b,i)=>under(b,MET[i][0],{tone:i===S.mth?"sun":"mute"}))]}; }}
  ];
  return {id:"window",title:"듣는 양과 해로운 양 사이",sub:"약이 듣는 선과 해로워지는 선 사이에 곡선이 머무는 시간을 재요.",legend:LG,key:"치료 창 치료 농도 문턱 독성 부작용 최소 유효 농도 약물 농도 측정",
    init:()=>({step:0,...init0()}),enter:S=>Object.assign(S,init0()),acts:{},
    goals:[["듣는 문턱",0],["해로운 선",1],["좁은 약과 넓은 약",2],["창 안에 머무는 시간",3],["사람마다 다른 선",4],["전문가와 함께",5]],
    hud:S=>steps[S.step].hud(S),steps};
})();

const RELEASE=(()=>{
  const {LG,r1,r2,smp,plot}=CLEAR.kit;
  const KE=.35, A=10, AX="시간(시)";
  const bat=(ka,t,t0=0)=>{ t-=t0; if(t<=0) return 0; return Math.abs(ka-KE)<.01?A*KE*t*Math.exp(-KE*t):A*ka/(ka-KE)*(Math.exp(-KE*t)-Math.exp(-ka*t)); };
  const peak=(ka)=>{ let m=0,at=0; for(let t=0;t<=24;t+=.05){ const v=bat(ka,t); if(v>m){ m=v; at=t; } } return {m,at}; };
  const over=(ka,x)=>{ let s=0; for(let t=0;t<=24;t+=.05) if(bat(ka,t)>x) s+=.05; return s; };
  const FAST=1.5, SLOW=.25, GAS=1.5, KS=[2,1,.6,.4,.3,.2];
  const init0=()=>({rt:1,gt:0,gp:0,mp:0,ri:2,sl:2,rs:0});
  const REA=[["알약마다 겉이 달라요","같은 성분이어도 겉층과 풀리는 속도가 다르게 만든 약이 있어요. 모양만 보고 바꿔 쓰면 곡선이 달라질 수 있어요."],["음식에 따라 달라요","음식은 약이 위에 머무는 시간을 바꿔서 풀리는 때가 달라질 수 있어요. 약마다 안내가 달라요."],["설계가 깨지면 달라요","서방형은 곡선이 평평하도록 설계돼요. 모양이 망가지면 그 설계가 깨질 수 있어서 설명서대로만 써요."]];
  const pill=(id,x,y,o={})=>part("drug3Pill",id,x,y,{w:64,d:64,h:34,...o});
  const steps=[
    {n:"겉 입힌 알약",k:"개념",h:"겉과 속이 다른 알약",
     b:`<p>알약은 속에 약 성분이 있고 겉에 얇은 막(<b>코팅</b>)을 입힌 것이 많아요. 코팅은 맛을 가리고 풀리는 때와 속도를 조절해요.</p>`,
     r:`윗면은 알약을 가로로 자른 모습이에요. 겉층이 두꺼울수록 속에 닿기까지 오래 걸려요.`,
     hud:S=>[["겉층","1겹 · 2겹 · 3겹"],["속","약 성분",1]],
     scene:S=>{ const B=[1,2,3].map((n,i)=>pill("p"+i,-200+i*200,0,{w:100,d:100,h:48,coat:.12+n*.1,lay:n}));
       return {B,L:[...B.map((b,i)=>under(b,["얇은 코팅","보통 코팅","두꺼운 코팅"][i],{tone:"mute"})),above(B[1],"겉층과 속 알맹이",{tone:"sun"})],V:[[0,0,80]]}; }},
    {n:"빨리·천천히",k:"직접 해보기",h:"풀리는 속도가 달라요",
     b:`<p>빨리 풀리는 알약은 금방 속이 비고, 천천히 풀리는 알약은 오래 남아요. 시간 막대를 움직여 봐요.</p>`,
     c:S=>ctl(range("지난 시간","rt",S.rt,0,8,.5,S.rt+"시간","0","8"))+`<p>${S.rt}시간 뒤 빠른 알약은 <b>${pct(1-Math.exp(-FAST*S.rt))}</b>, 느린 알약은 <b>${pct(1-Math.exp(-SLOW*S.rt))}</b>가 풀렸어요.</p>`,
     r:`풀린 약이 장으로 퍼지고 나서야 피로 들어가요. 풀리는 속도는 곡선 모양을 바꿔요.`,
     hud:S=>[["빠른 알약",pct(1-Math.exp(-FAST*S.rt))],["느린 알약",pct(1-Math.exp(-SLOW*S.rt)),1]],
     scene:S=>{ const f=1-Math.exp(-FAST*S.rt), s=1-Math.exp(-SLOW*S.rt), a=pill("pa",-200,-95,{rem:1-f,coat:.15,lay:1}), b=pill("pb",-200,95,{rem:1-s,coat:.4,lay:3}), ta=part("drug3Tank","ta",60,-95,{lv:f,m:"sun"}), tb=part("drug3Tank","tb",60,95,{lv:s,m:"sun"});
       return {B:[a,b,ta,tb],L:[above(a,"빨리 풀려요",{tone:"mute"}),above(b,"천천히 풀려요",{tone:"mute"}),above(ta,`풀린 양 ${pct(f)}`,{tone:"sun"}),above(tb,`풀린 양 ${pct(s)}`,{tone:"sun"})],W:[{...link(a,ta),flow:go2(1.4,"sun",f>.05?3:1)},{...link(b,tb),flow:go2(2.4,"sun",s>.05?2:1)}],V:[[60,-95,0],[60,95,170]]}; }},
    {n:"장에서 풀리기",k:"직접 해보기",h:"장에서 풀리는 코팅",
     b:`<p>위는 산성이에요. 어떤 코팅은 산성에서 버티다가 <b>작은창자</b>에 가서야 풀려요. 알약이 위에서 1.5시간 머문다고 해 봐요.</p>`,
     c:S=>{ const t0=S.gp?GAS:0, f=S.gt>t0?1-Math.exp(-FAST*(S.gt-t0)):0; return ctl(picks("코팅","gp",["일반","장에서 풀리는 코팅"],S.gp)+range("지난 시간","gt",S.gt,0,4,.5,S.gt+"시간","0","4"))+`<p>${S.gt}시간 뒤 알약은 <b>${S.gt<GAS?"위":"작은창자"}</b>에 있고 <b>${pct(f)}</b>가 풀렸어요.</p>`; },
     r:`위를 거치는 동안 약 성분이 상하거나 위가 불편해질 수 있는 약에 써요.`,
     hud:S=>{ const t0=S.gp?GAS:0; return [["알약 위치",S.gt<GAS?"위":"작은창자"],["풀린 양",pct(S.gt>t0?1-Math.exp(-FAST*(S.gt-t0)):0),1]]; },
     scene:S=>{ const t0=S.gp?GAS:0, f=S.gt>t0?1-Math.exp(-FAST*(S.gt-t0)):0, x=-140+280*Math.min(1,S.gt/GAS), a=part("pad","st",-140,0,{m:"sun",w:200,d:150,h:10}), b=part("pad","gt",140,0,{m:"green",w:200,d:150,h:10}), pl=pill("pl",x,0,{z:10,w:70,d:70,rem:1-f,coat:S.gp?.4:.12,lay:S.gp?3:1});
       return {B:[a,b,pl],L:[under(a,"위 (산성)",{tone:"mute"}),under(b,"작은창자",{tone:"mute"}),above(pl,`풀린 양 ${pct(f)}`,{tone:f?"sun":"mute"})],V:[[-140,0,60],[140,0,60]]}; }},
    {n:"모양이 망가지면",k:"직접 해보기",h:"모양이 망가지면 달라져요",
     b:`<p>서방형 알약의 겉이 망가지면 속 약이 한꺼번에 풀려요. 같은 양이어도 곡선이 높이 솟아 <b>해로운 선(6)</b>을 넘을 수 있어요.</p>`,
     c:S=>{ const ka=S.mp?3:SLOW, pk=peak(ka); return ctl(picks("알약 상태","mp",["모양 그대로","모양이 망가짐"],S.mp))+`<p>최고 농도 <b>${r1(pk.m)}</b>, ${r1(pk.at)}시간 뒤예요. ${pk.m>6?"해로운 선을 넘었어요.":"해로운 선 아래예요."}</p>`; },
     r:`그래서 서방형은 설명서와 약사 말대로만 써요. 쪼개도 되는지는 약마다 달라요.`,
     hud:S=>{ const pk=peak(S.mp?3:SLOW); return [["최고 농도",r1(pk.m),1],["해로운 선","6"]]; },
     scene:S=>{ const ka=S.mp?3:SLOW, pk=peak(ka), p=plot(12,10,AX,"농도"); p.line(smp(t=>bat(S.mp?SLOW:3,t),12,60),"mute"); p.line([[0,2],[12,2]],"sun"); p.line([[0,6],[12,6]],"bad"); p.line(smp(t=>bat(ka,t),12,60),S.mp?"bad":"acc"); p.dot("pk",pk.at,pk.m,"sun"); p.tag("t2",10.5,2,"듣는 문턱 2","sun",-26); p.tag("t6",10.5,6,"해로운 선 6","bad",26); return p; }},
    {n:"평평한 곡선",k:"직접 해보기",h:"풀리는 속도와 곡선 모양",
     b:`<p>풀리는 속도를 늦추면 곡선이 낮고 넓어져요. 최고 농도는 내려가고 문턱 위에 머무는 시간은 달라져요.</p>`,
     c:S=>{ const ka=KS[S.ri], pk=peak(ka); return ctl(range("풀리는 속도","ri",S.ri,0,5,1,["아주 빠름","빠름","조금 빠름","조금 느림","느림","아주 느림"][S.ri],"빠르게","느리게"))+`<p>최고 농도 <b>${r1(pk.m)}</b>(${r1(pk.at)}시간 뒤), 문턱 2 위에 <b>${r1(over(ka,2))}시간</b> 머물러요.</p>`; },
     r:`회색은 가장 빨리 풀릴 때의 곡선이에요. 같은 양이라도 모양이 달라져요.`,
     hud:S=>{ const ka=KS[S.ri], pk=peak(ka); return [["최고 농도",r1(pk.m),1],["문턱 위",r1(over(ka,2))+"시간"]]; },
     scene:S=>{ const ka=KS[S.ri], pk=peak(ka), p=plot(16,10,AX,"농도"); p.line(smp(t=>bat(KS[0],t),16,64),"mute"); p.line([[0,2],[16,2]],"sun"); p.line(smp(t=>bat(ka,t),16,64),"acc"); p.dot("pk",pk.at,pk.m,"sun"); p.tag("t2",14,2,"문턱 2","sun",-26); return p; }},
    {n:"껍질 두께",k:"직접 해보기",h:"껍질이 두꺼울수록 늦게",
     b:`<p>겉층이 한 겹 늘 때마다 절반이 풀리는 시간이 0.9시간씩 늘어난다고 해 봐요. 겹 수를 바꿔 곡선을 봐요.</p>`,
     c:S=>{ const tr=.4+.9*S.sl, ka=Math.LN2/tr, pk=peak(ka); return ctl(range("겉층 겹 수","sl",S.sl,0,4,1,S.sl+"겹","없음","4겹"))+`<p>절반이 풀리는 데 <b>${r1(tr)}시간</b>, 최고 농도는 ${r1(pk.m)}(${r1(pk.at)}시간 뒤)이에요.</p>`; },
     r:`껍질 두께와 풀리는 속도는 약을 만들 때 설계해요. 이 값은 가상의 약이에요.`,
     hud:S=>{ const tr=.4+.9*S.sl; return [["겉층",S.sl+"겹"],["절반 풀림",r1(tr)+"시간",1]]; },
     scene:S=>{ const tr=.4+.9*S.sl, ka=Math.LN2/tr, pk=peak(ka), p=plot(24,10,AX,"농도"), pl=part("drug3Pill","pl",95,-95,{z:120,w:80,d:80,h:42,coat:S.sl?(.1+.08*S.sl):0,lay:Math.max(1,S.sl)});
       p.line(smp(t=>bat(ka,t),24,72),"acc"); p.dot("pk",pk.at,pk.m,"sun"); p.tag("tp",pk.at,pk.m,`최고 ${r1(pk.m)}`,"sun",32); return {...p,B:[...p.B,pl],L:[...p.L,above(pl,S.sl?`겉층 ${S.sl}겹`:"코팅 없음",{tone:"mute"})]}; }},
    {n:"설명대로",k:"직접 해보기",h:"설명서대로만 쓰는 까닭",
     b:`<p>곡선은 알약이 설계대로 풀릴 때 얻어져요. 까닭을 하나씩 눌러 보며 설명서가 왜 중요한지 봐요.</p>`,
     c:S=>ctl(picks("까닭","rs",REA.map(r=>r[0]),S.rs))+`<p>${REA[S.rs][1]}</p>`,
     r:`약은 의사와 약사 말에 따라 써요. 헷갈리면 약국에서 물어요.`,
     hud:S=>[["까닭",REA[S.rs][0],1]],
     scene:S=>{ if(S.rs===0){ const B=[1,2,3].map((n,i)=>pill("p"+i,-190+i*190,0,{w:90,d:90,h:44,coat:.1+n*.1,lay:n})); return {B,L:B.map((b,i)=>under(b,["알약 A","알약 B","알약 C"][i],{tone:"mute"})),V:[[0,0,70]]}; }
       if(S.rs===1){ const f=part("pack","fd",-200,0,{m:"card",w:70,d:60,h:44}), g=part("pad","gs",40,0,{m:"sun",w:200,d:150,h:10}), pl=pill("p0",40,0,{z:10,w:64,d:64}), c=part("clock","ck",260,0,{t:.35});
         return {B:[f,g,pl,c],L:[under(f,"음식",{tone:"mute"}),under(g,"위",{tone:"mute"}),under(c,"머무는 시간",{tone:"sun"})],W:[{...link(f,g),flow:go2(1.6,"sun",3)}]}; }
       const d=part("doc","dc",-210,0,{w:60,d:22,h:84}), a=pill("pa",-10,-90,{w:80,d:80,h:40,coat:.35,lay:3}), b=pill("pb",-10,90,{w:80,d:80,h:40,rem:.45,coat:0});
       return {B:[d,a,b],L:[under(d,"설명서",{tone:"sun"}),under(a,"모양 그대로",{tone:"ok"}),under(b,"모양이 망가짐",{tone:"bad"})]}; }}
  ];
  return {id:"release",title:"서서히 나오는 약",sub:"알약의 겉을 바꿔 약이 풀리는 속도와 곡선 모양을 바꿔 봐요.",legend:LG,key:"서방형 서방정 코팅 장용 정제 방출 속도 흡수",
    init:()=>({step:0,...init0()}),enter:S=>Object.assign(S,init0()),acts:{},
    goals:[["겉을 입힌 알약",0],["풀리는 속도 비교",1],["장에서 풀리는 코팅",2],["모양이 망가지면",3],["곡선이 평평해져요",4],["껍질 두께와 곡선",5],["설명서대로 쓰는 까닭",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

const LAG=(()=>{
  const {LG,r1,r2,smp,plot}=CLEAR.kit;
  const K=.5, C0=10, EC=2, AX="시간(시)";
  const cc=t=>Math.exp(-K*t);
  // 효과 자리 농도(처음 농도 C0=1로 맞춤): 피에서 효과 자리로 ke0 속도로 퍼져요.
  const ce=(ke,t)=>{ const e=Math.abs(ke-K)<.01?ke+.02:ke; return e/(e-K)*(Math.exp(-K*t)-Math.exp(-e*t)); };
  const eff=(ke,t)=>{ const x=C0*ce(ke,t); return x/(x+EC); };
  const peakE=ke=>{ let m=0,at=0; for(let t=0;t<=24;t+=.05){ const v=eff(ke,t); if(v>m){ m=v; at=t; } } return {m,at}; };
  const KES=[[2,"빠르게 퍼지는 약"],[.6,"보통"],[.2,"느리게 퍼지는 약"]];
  // 바뀐 약(대사물)이 함께 일하는 경우
  const met=t=>Math.exp(-.1*t)-Math.exp(-K*t);
  const effM=t=>{ const x=C0*(cc(t)+met(t)); return x/(x+EC); };
  const MECH=[["효과가 농도를 따라가요",t=>eff(2,t),null],["효과 자리에 오래 남아요",t=>eff(.12,t),null],["바뀐 약도 일해요",effM,met]];
  const pkM=f=>{ let m=0; for(let t=0;t<=24;t+=.05) m=Math.max(m,f(t)); return m; };
  const init0=()=>({lt:1,ke:.4,kp:1,mc:1,lc:0,ct:0,lq:1});
  const half50=ke=>{ const pk=peakE(ke); for(let t=0;t<=24;t+=.05) if(eff(ke,t)>=pk.m/2) return t; return 0; };
  const DR=[["가",.2],["나",.6]];
  const steps=[
    {n:"두 가지 양",k:"직접 해보기",h:"농도와 효과는 따로 움직여요",
     b:`<p>약을 넣으면 피 속 <b>농도</b>는 곧바로 오르지만, 몸이 느끼는 <b>효과</b>는 약이 효과 자리로 퍼진 뒤에야 나타나요.</p>`,
     c:S=>ctl(range("지난 시간","lt",S.lt,0,12,.5,S.lt+"시간","0","12"))+`<p>${S.lt}시간 뒤 농도는 처음의 <b>${pct(cc(S.lt))}</b>, 효과는 최대의 <b>${pct(eff(.4,S.lt))}</b>예요.</p>`,
     r:`피 속 농도는 재기 쉬워도 우리가 느끼는 것은 효과라서 둘 사이에 시간차가 생겨요.`,
     hud:S=>[["농도",pct(cc(S.lt))],["효과",pct(eff(.4,S.lt)),1]],
     scene:S=>{ const t=part("drug3Tank","tk",-170,0,{lv:cc(S.lt),dr:1}), b=part("bar","ef",110,0,{h:Math.max(6,eff(.4,S.lt)*190),m:"sun"});
       return {B:[t,b],L:[above(t,`농도 ${pct(cc(S.lt))}`),under(t,"피 속",{tone:"mute"}),above(b,`효과 ${pct(eff(.4,S.lt))}`,{tone:"sun"}),under(b,"느끼는 효과",{tone:"mute"})],W:[{...link(t,b),flow:go2(2,"sun",2)}],V:[[110,0,230]]}; }},
    {n:"늦게 나타나요",k:"직접 해보기",h:"효과는 농도보다 늦어요",
     b:`<p>효과 자리로 퍼지는 속도 <b>ke0</b>를 바꿔 봐요. 느릴수록 효과는 더 늦게 가장 세져요.</p>`,
     c:S=>{ const pk=peakE(S.ke); return ctl(range("퍼지는 속도 ke0","ke",S.ke,.1,2,.1,r1(S.ke),"느리게","빠르게"))+`<p>효과가 가장 센 때는 <b>${r1(pk.at)}시간</b> 뒤예요. 그때 농도는 처음의 ${pct(cc(pk.at))}로 줄었어요.</p>`; },
     r:`농도는 넣은 직후가 가장 높지만 효과는 한참 뒤에 가장 세질 수 있어요.`,
     hud:S=>{ const pk=peakE(S.ke); return [["효과 최고",r1(pk.at)+"시간 뒤",1],["그때 농도",pct(cc(pk.at))]]; },
     scene:S=>{ const pk=peakE(S.ke), p=plot(12,1,AX,"높이 1이 최대"); p.line(smp(cc,12,48),"acc"); p.line(smp(t=>eff(S.ke,t),12,60),"sun"); p.line([[pk.at,0],[pk.at,pk.m]],"mute"); p.dot("pk",pk.at,pk.m,"sun"); p.tag("tc",2,cc(2),"농도","",30); p.tag("te",pk.at,pk.m,"효과","sun",34); return p; }},
    {n:"겹쳐 보기",k:"직접 해보기",h:"같은 농도, 다른 효과",
     b:`<p>가로를 농도, 세로를 효과로 그리면 한 바퀴 돌아요. 같은 농도라도 올라갈 때와 내려올 때 효과가 달라요.</p>`,
     c:S=>{ const ke=KES[S.kp][0], x=cc(S.lt), y=eff(ke,S.lt); return ctl(picks("퍼지는 속도","kp",KES.map(k=>k[1]),S.kp)+range("지난 시간","lt",S.lt,0,12,.5,S.lt+"시간","0","12"))+`<p>${S.lt}시간 뒤 농도 ${pct(x)}, 효과 <b>${pct(y)}</b>예요. 회색 선은 농도를 바로 따라갈 때예요.</p>`; },
     r:`효과가 농도를 늦게 따라가서 이런 고리 모양이 생겨요. 느릴수록 고리가 커져요.`,
     hud:S=>[["농도",pct(cc(S.lt))],["효과",pct(eff(KES[S.kp][0],S.lt)),1]],
     scene:S=>{ const ke=KES[S.kp][0], p=plot(1,1,"농도(처음=1)","효과",{endText:"1"}); p.line(smp(x=>C0*x/(C0*x+EC),1,30),"mute"); p.line(seq(61,i=>[cc(i*.2),eff(ke,i*.2)]),"acc"); p.dot("cur",cc(S.lt),eff(ke,S.lt),"sun"); p.tag("rs",.93,.04,"처음","mute",28); p.tag("dn",.25,eff(ke,peakE(ke).at*3),"내려오는 길","",32); return p; }},
    {n:"사라지는 속도",k:"직접 해보기",h:"효과가 줄어드는 속도",
     b:`<p>효과는 줄어들 때도 농도보다 늦어요. 효과가 가장 센 때부터 절반으로 줄어드는 시간을 농도와 견줘 봐요.</p>`,
     c:S=>{ const ke=KES[S.kp][0], pk=peakE(ke); let d=0; for(let t=pk.at;t<=24;t+=.05) if(eff(ke,t)<=pk.m/2){ d=t-pk.at; break; } return ctl(picks("퍼지는 속도","kp",KES.map(k=>k[1]),S.kp))+`<p>효과는 절반이 되기까지 <b>${r1(d)}시간</b>, 농도는 <b>${r1(Math.LN2/K)}시간</b>이 걸려요.</p>`; },
     r:`효과 자리에서 천천히 빠져나가는 약은 농도가 줄어도 효과가 한동안 이어져요.`,
     hud:S=>{ const ke=KES[S.kp][0], pk=peakE(ke); let d=0; for(let t=pk.at;t<=24;t+=.05) if(eff(ke,t)<=pk.m/2){ d=t-pk.at; break; } return [["효과 절반까지",r1(d)+"시간",1],["농도 절반까지",r1(Math.LN2/K)+"시간"]]; },
     scene:S=>{ const ke=KES[S.kp][0], pk=peakE(ke), p=plot(16,1,AX,"높이 1이 최대"); let d=0; for(let t=pk.at;t<=24;t+=.05) if(eff(ke,t)<=pk.m/2){ d=t-pk.at; break; }
       p.line(smp(cc,16,48),"acc"); p.line(smp(t=>eff(ke,t),16,64),"sun"); p.line([[pk.at,0],[pk.at,pk.m]],"mute"); p.dot("pe",pk.at,pk.m,"dark"); p.dot("hs",pk.at+d,pk.m/2,"sun"); p.dot("hc",pk.at+Math.LN2/K,cc(pk.at+Math.LN2/K),"acc"); p.tag("tn",15,1,"파랑 농도 · 노랑 효과","mute",-2); return p; }},
    {n:"이어지는 효과",k:"직접 해보기",h:"농도가 줄어도 이어져요",
     b:`<p>농도가 거의 0인데도 효과가 남는 약이 있어요. 까닭을 골라서 곡선이 어떻게 달라지는지 봐요.</p>`,
     c:S=>{ const [nm,f]=MECH[S.mc], pk=pkM(f); return ctl(picks("까닭","mc",MECH.map(m=>m[0]),S.mc))+`<p>8시간 뒤 농도는 <b>${pct(cc(8))}</b>인데 효과는 최고의 <b>${pct(f(8)/pk)}</b>예요.</p>`; },
     r:`붙어 있는 시간이 길거나, 몸이 약을 다른 모양으로 바꿨는데 그것도 일하는 경우예요.`,
     hud:S=>{ const f=MECH[S.mc][1], pk=pkM(f); return [["8시간 뒤 농도",pct(cc(8))],["8시간 뒤 효과",pct(f(8)/pk),1]]; },
     scene:S=>{ const [,f,m]=MECH[S.mc], p=plot(16,1,AX,"높이 1이 최대"); p.line(smp(cc,16,48),"acc"); if(m) p.line(smp(m,16,48),"solid"); p.line(smp(f,16,64),"sun"); p.line([[8,0],[8,.9]],"mute"); p.tag("t8",8,.9,"8시간","mute",26); p.tag("ca",1.4,.55,"농도","",24); p.tag("ef",11,f(11),"효과","sun",30); if(m) p.tag("mm",5,m(5),"바뀐 약","",30); return p; }},
    {n:"읽어 보기",k:"직접 해보기",h:"효과가 절반에 닿는 때",
     b:`<p>곡선에서 효과가 <b>최대의 절반</b>을 처음 넘는 때를 찾아봐요. 약을 고르고 시간 막대를 움직여요.</p>`,
     c:S=>{ const ke=DR[S.lc][1], pk=peakE(ke), tg=half50(ke), e=eff(ke,S.ct)/pk.m, ok=S.ct>0&&Math.abs(S.ct-tg)<=.25; return ctl(picks("약","lc",DR.map(d=>"약 "+d[0]),S.lc)+range("시간","ct",S.ct,0,12,.25,S.ct+"시간","0","12"))+`<p>${S.ct}시간 뒤 효과는 최대의 <b>${pct(e)}</b>예요. ${ok?`맞아요! 절반을 넘는 때는 약 <b>${r1(tg)}시간</b>이에요.`:e<.5?"아직 절반이 안 됐어요.":"이미 절반을 넘었어요. 조금 앞으로 가 봐요."}</p>`; },
     r:`약이 효과를 내기까지 걸리는 시간은 이렇게 곡선에서 읽어요.`,
     hud:S=>{ const ke=DR[S.lc][1], pk=peakE(ke); return [["지금 효과",pct(eff(ke,S.ct)/pk.m)],["절반이 되는 때","?",1]]; },
     scene:S=>{ const ke=DR[S.lc][1], pk=peakE(ke), p=plot(12,1,AX,"최대 효과=1"), e=eff(ke,S.ct)/pk.m; p.line(smp(t=>eff(ke,t)/pk.m,12,60),"sun"); p.line([[0,.5],[12,.5]],"mute"); p.line([[S.ct,0],[S.ct,e]],"acc"); p.dot("cur",S.ct,e,"acc"); p.tag("t5",11,.5,"50%","mute",24); return p; }},
    {n:"쌓이는 신호",k:"직접 해보기",h:"효과 자리가 따라잡는 속도",
     b:`<p>효과 자리는 피와 이어진 작은 양동이 같아요. 피 농도가 높으면 통로로 약이 흘러 들어가요. 통로 폭이 ke0예요.</p>`,
     c:S=>{ const ke=KES[S.kp][0]; return ctl(picks("퍼지는 속도","kp",KES.map(k=>k[1]),S.kp)+range("지난 시간","lt",S.lt,0,12,.5,S.lt+"시간","0","12"))+`<p>양동이가 절반을 따라잡는 데 <b>${r1(Math.LN2/ke)}시간</b> 걸려요. 0.69 ÷ ${ke}예요.</p>`; },
     r:`효과 자리의 농도가 올라야 효과가 생기니, 통로가 좁은 약은 효과도 늦게 나타나요.`,
     hud:S=>{ const ke=KES[S.kp][0]; return [["절반 따라잡기",r1(Math.LN2/ke)+"시간",1],["효과 자리",pct(ce(ke,S.lt))]]; },
     scene:S=>{ const ke=KES[S.kp][0], t=part("drug3Tank","tk",-170,0,{lv:cc(S.lt),dr:1}), bk=part("bucket","bk",140,0,{n:Math.min(12,Math.round(ce(ke,S.lt)*20)),max:12,w:90,d:90,h:110});
       return {B:[t,bk],L:[above(t,`피 ${pct(cc(S.lt))}`),under(t,"피",{tone:"mute"}),above(bk,"효과 자리",{tone:"sun"}),under(bk,`통로 ke0 ${ke}`,{tone:"mute"})],W:[{...link(t,bk),flow:go2(Math.min(3.5,.7/ke+.6),"sun",Math.max(1,Math.round(1+ke*2)))}]}; }}
  ];
  return {id:"lag",title:"농도와 효과의 시간차",sub:"피 속 농도와 몸이 느끼는 효과 사이의 시간차를 두 곡선으로 봐요.",legend:LG,key:"효과 자리 ke0 이력 곡선 히스테리시스 지연 시간차 약력학 활성 대사물",
    init:()=>({step:0,...init0()}),enter:S=>Object.assign(S,init0()),acts:{},
    goals:[["농도와 효과는 달라요",0],["효과가 늦게 나타나요",1],["두 곡선 겹쳐 보기",2],["효과가 사라지는 속도",3],["농도가 줄어도 이어지는 효과",4],["곡선에서 시간 읽기",5],["효과 자리가 따라잡는 속도",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

// 기존 decay 레슨에 두 단계를 더해 8단계로 만들어요.
more(KEEP["decay"],{init:{hn:3,lh:2},goals:[["다 사라지기까지",0],["눈금으로 재기",1]],steps:[
  {n:"다 사라지기",k:"직접 해보기",h:"반감기가 몇 번 지나야 할까요",legend:"숫자는 반감기마다 절반으로 줄여 계산했어요.",
   b:`<p>반감기가 한 번 지날 때마다 남은 양은 반이 돼요. 이론상 0은 되지 않지만 <b>다섯 번</b>쯤 지나면 3%쯤 남아서 거의 다 사라졌다고 봐요.</p>`,
   c:S=>ctl(range("지난 반감기 수","hn",S.hn,0,7,1,S.hn+"번","0","7"))+`<p>${S.hn}번 지난 뒤에는 처음의 <b>${pct(2**-S.hn)}</b>가 남아요.</p>`,
   r:`몸에서 약이 거의 다 나가는 데 걸리는 시간을 반감기의 4~5배로 어림해요. 약마다 달라요.`,
   hud:S=>[["지난 반감기",S.hn+"번"],["남은 양",pct(2**-S.hn),1]],
   scene:S=>{ const B=chart(seq(8,i=>100*2**-i),{sp:36,w:30,d:56,unit:1.9,id:"hl",lag:20,tone:i=>i===S.hn?"sun":i<S.hn?"acc":"steel"});
     return {B,L:[above(B[S.hn],pct(2**-S.hn),{tone:"sun"}),under(B[0],"처음 100%"),under(B[7],"7번 뒤")],V:[[0,0,215]]}; }},
  {n:"눈금으로 재기",k:"직접 해보기",h:"눈금을 바꾸면 곧은 선이에요",legend:"세로 눈금을 반으로 줄 때마다 한 칸으로 바꿔 그렸어요.",
   b:`<p>세로 눈금을 “반으로 줄 때마다 한 칸”으로 바꾸면 곡선이 <b>곧은 선</b>이 돼요. 선이 가파를수록 반감기가 짧아요.</p>`,
   c:S=>ctl(range("반감기","lh",S.lh,1,4,1,S.lh+"칸","짧게","길게"))+`<p>${S.lh}칸마다 한 눈금씩 내려가요. 8칸 뒤에는 <b>${CLEAR.kit.r1(8/S.lh)}눈금</b> 내려가 처음의 ${pct(2**(-8/S.lh))}예요.</p>`,
   r:`이런 눈금을 로그 눈금이라고 해요. 곡선 대신 직선의 기울기만 읽으면 반감기를 알 수 있어요.`,
   hud:S=>[["반감기",S.lh+"칸"],["8칸 뒤",pct(2**(-8/S.lh)),1]],
   scene:S=>{ const p=CLEAR.kit.plot(8,5,"시간 눈금","남은 양",{no0:1,endText:"8"}), lab=["1","½","¼","⅛","1/16","1/32"];
     lab.forEach((t,i)=>p.L.push({id:"lv"+i,x:-190,y:190,z:200-i*40,dy:0,text:t,tone:"mute"}));
     p.line(CLEAR.kit.smp(t=>5*2**(-t/S.lh),8,48),"mute"); p.line([[0,5],[8,Math.max(0,5-8/S.lh)]],"acc"); p.dot("e",8,Math.max(0,5-8/S.lh),"sun"); p.tag("tl",4,5-4/S.lh,"곧은 선","",30); return p; }}
]});
