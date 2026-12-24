"use strict";
/* ═════════ 4장 새 약이 만들어지기까지 ═════════ */

/* ───── 새 부품 세 가지 ───── */
// 분자: 고리 하나와 곁가지. k 곁가지 원자 수(0~4), e 끝 원자의 색(bad|ok|sun), mc 고리 색
ART.drug4Mol=(w,d,h,o)=>{
  const m=MAT[o.mc||"acc"], zz=h*.5, k=Math.max(0,Math.min(4,o.k??2)), cx=w*.27, cy=d*.5, R=d*.34, q=v=>v.toFixed(1);
  const ring=seq(6,i=>[cx+R*Math.cos(i*Math.PI/3),cy+R*Math.sin(i*Math.PI/3)]), x0=cx+R, sp=Math.max(10,(w-x0-12)/4);
  const tail=seq(k,i=>[x0+(i+1)*sp,cy+(i%2?1:-1)*d*.13]), em=o.e?MAT[o.e==="ok"?"green":o.e]:null;
  let s=disc(cx,cy,0,R*1.5,"rgba(20,30,50,.13)",NOL)+pg(ring.map(([x,y])=>[x,y,zz]),"rgba(255,255,255,.22)",NOL);
  s+=line([...ring,ring[0]].map(([x,y])=>[x,y,zz]),"#35445f",3.4)+line([ring[0],...tail].map(([x,y])=>[x,y,zz]),"#35445f",3.4);
  const at=[...ring.map(([x,y],i)=>[x,y,7,i===0&&!k&&em?em:m]),...tail.map(([x,y],i)=>[x,y,6.5,i===k-1&&em?em:MAT.sun])].sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
  for(const [x,y,r,mm] of at){ const [a,b]=P(x,y,zz); s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${r}" style="fill:${mm[1]}"/><circle class="n" cx="${q(a-r*.3)}" cy="${q(b-r*.3)}" r="${q(r*.36)}" style="fill:#fff;opacity:.6"/>`; }
  return s; };
SIZE.drug4Mol=[130,64,56];
// 실험 판: r×c개의 구멍. lit 번호는 노랑, fk 번호는 빨강
ART.drug4Plate=(w,d,h,o)=>{
  const r=o.r||4, c=o.c||6, lit=o.lit||[], fk=o.fk||[], rad=Math.min((w-14)/c,(d-14)/r)*.36;
  let s=cube(0,0,0,w,d,h,MAT.white)+onT(3,3,w-6,d-6,h,"#eef3f8",'class="k"');
  for(let i=0;i<r;i++) for(let j=0;j<c;j++){ const n=i*c+j; s+=disc(7+(j+.5)*(w-14)/c,7+(i+.5)*(d-14)/r,h,rad,fk.includes(n)?"var(--bad)":lit.includes(n)?"var(--sun)":"#aebdd0",'class="k"'); }
  return s; };
SIZE.drug4Plate=[150,100,14];
// 배양 접시: n마리 중 rs마리가 질긴 세균(빨강)
ART.drug4Dish=(w,d,h,o)=>{
  const n=o.n||60, rs=Math.min(n,o.rs||0), R=Math.min(w,d)/2-3, x=w/2, y=d/2;
  let s=cyl(x,y,0,R,h,MAT.steel)+disc(x,y,h,R*.9,"#f2e4b3",NOL);
  const dots=seq(n,i=>{ const a=i*2.39996, rr=Math.sqrt((i+.5)/n)*R*.78; return [x+rr*Math.cos(a),y+rr*Math.sin(a),(i*37+11)%n<rs]; }).sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
  for(const [px,py,res] of dots) s+=disc(px,py,h+1,3.4,res?"var(--bad)":"var(--acc)",'class="k"');
  return s; };
SIZE.drug4Dish=[120,120,14];

/* ───── 기존 레슨 trials에 단계 더하기 ───── */
{
  const NM=["후보","동물","1상","2상","3상"], R0=[20/48,8/20];
  const rates=S=>[...R0,S.q2/100,S.q3/100], cum=S=>{ let v=48; return [v,...rates(S).map(r=>v*=r)]; };
  const pall=S=>rates(S).reduce((a,b)=>a*b,1), fx=v=>v>=10?String(Math.round(v)):String(Math.round(v*10)/10);
  const rd=(id,x,y,z,s,h,tone)=>({id,...CYL,x:x-s/2,y:y-s/2,z,w:s,d:s,h,tone}), tg=(id,x,z,text,tone="")=>({id,x,y:-x,z,dy:0,text,tone});
  more(KEEP["trials"],{init:{q2:50,q3:25},goals:[["통과 확률 곱하기",0]],steps:[
    {n:"통과 확률",k:"직접 해보기",h:"끝까지 갈 확률은 곱이에요",legend:EX,
     b:`<p>한 후보가 모든 단계를 통과할 확률은 단계별 통과율을 <b>곱한</b> 값이에요. 2상과 3상의 통과율을 바꿔 봐요.</p>`,
     c:S=>{ const P1=pall(S); return ctl(range("2상 통과율","q2",S.q2,10,90,10,S.q2+"%","10%","90%")+range("3상 통과율","q3",S.q3,10,90,10,S.q3+"%","10%","90%"))+`<p>42% × 40% × ${S.q2}% × ${S.q3}% = <b>${(P1*100).toFixed(1)}%</b><br>후보 48개 중 끝까지 가는 건 약 <b>${fx(48*P1)}개</b>예요.</p>`; },
     r:`동물과 1상 통과율은 앞 단계 예시에서 구했어요. 실제 비율은 병마다 달라요.`,
     hud:S=>[["끝까지 갈 확률",(pall(S)*100).toFixed(1)+"%",1],["후보 몇 개당 1개","약 "+fx(1/pall(S))+"개",0]],
     scene:S=>{ const e=cum(S), B=[], L=[];
       NM.forEach((t,i)=>{ const x=(i-2)*90, h=Math.max(3,e[i]*2.4); B.push(rd("tray"+i,x,-x,0,82,12,"dark"),rd("pass"+i,x,-x,12,44,h,i===4?"sun":"acc")); L.push(tg("stage"+i,x,-67,t,i===4?"sun":"mute"),tg("val"+i,x,12+h+22,fx(e[i])+"개",i===4?"sun":"")); });
       return {B,L,V:[[0,0,270],[0,0,-142]]}; }}
  ]});
}

/* ───── 5-1 분자 모양 고르기 ───── */
const DESIGN=(()=>{
  const CAND=[["A",320,2.1,5],["B",480,3.8,8],["C",610,4.2,9],["D",380,5.8,7]], KS=[0,2,4];
  const miss=(mw,lp)=>(mw>500?1:0)+(lp>5?1:0), sc=(mw,lp,b)=>b-3*miss(mw,lp);
  const side=k=>{ const mw=300+60*k, lp=1.5+.7*k, bind=9-2.5*Math.abs(k-2); return {mw,lp,bind,miss:miss(mw,lp),score:sc(mw,lp,bind)}; };
  const VS=memo(()=>{ const r=rng(41), g=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()), t=seq(2000,()=>g()), pr=t.map(x=>.6*x+.8*g()), thr=[...t].sort((a,b)=>b-a)[99], ord=seq(2000,i=>i).sort((a,b)=>pr[b]-pr[a]); let c=0; return ord.map(i=>c+=t[i]>=thr?1:0); });
  const HALF=[1.5,6], left=(S,t)=>Math.pow(.5,t/HALF[S.blk]);
  const FIT=[["헐거워요","bad"],["꼭 맞아요","ok"],["안 들어가요","bad"]], NAME=["A 짧은 꼬리","B 알맞은 꼬리","C 긴 꼬리"];
  const SZ=[["알약",300],["기준",500],["천연물",1000],["단백질",150000]], lg=v=>Math.max(4,(Math.log10(v)-1.5)*40);
  const steps=[
    {n:"맞는 자리",k:"직접 해보기",h:"자물쇠 구멍에 맞는 모양",legend:EX,
     b:`<p>약 분자는 표적 단백질의 <b>붙는 자리</b>에 끼어야 일해요. 구멍보다 짧으면 헐겁고, 길면 안 들어가요.</p>`,
     c:S=>ctl(picks("후보 분자","m",NAME,S.m))+`<p>${["꼬리가 짧아서 끝이 비어요. 붙는 힘이 약해요.","<b>꼭 맞아요.</b> 곁가지가 자리 끝까지 닿아요.","너무 길어서 걸려요. 자리에 못 들어가요."][S.m]}</p>`,
     r:`실제 표적은 입체 모양이라 길이 하나로는 부족해요. 컴퓨터가 수천 가지 방향을 돌려 맞춰 봐요.`,
     hud:S=>[["후보",["A","B","C"][S.m]],["맞음",FIT[S.m][0],1]],
     scene:S=>{ const sel=S.m, B=[{id:"pk0",x:50,y:-74,z:0,w:128,d:148,h:30,tone:"dark"},{id:"pk1",x:50,y:-74,z:30,w:128,d:36,h:34,tone:"dark"},{id:"pk2",x:50,y:38,z:30,w:128,d:36,h:34,tone:"dark"},{id:"pk3",x:162,y:-38,z:30,w:16,d:76,h:34,tone:"dark"}];
       const mol=KS.map((k,i)=>part("drug4Mol","m"+i,i===sel?125:-215,i===sel?0:(i-1)*130,{k,mc:["violet","acc","sun"][i],z:i===sel?(k===4?95:30):0}));
       return {B:[...B,...mol],L:[...mol.map((b,i)=>above(b,i===sel?FIT[i][0]:NAME[i],{tone:i===sel?FIT[i][1]:"mute"})),{id:"pkl",x:114,y:78,z:0,dy:30,text:"붙는 자리",tone:"mute"}]}; }},
    {n:"크기와 기름",k:"직접 해보기",h:"먹는 약의 어림 규칙",legend:"노란 선은 규칙의 한계예요. 분자량 500, 기름 정도 5.",
     b:`<p>먹는 약은 장벽을 지나야 해서 너무 크거나 기름진 분자는 불리해요. 어림 규칙은 <b>분자량 500 이하</b>, <b>logP 5 이하</b>예요.</p>`,
     c:S=>{ const m=miss(S.mw,S.lp); return ctl(range("분자량","mw",S.mw,200,700,20,S.mw,"작게","크게")+range("기름 정도 logP","lp",S.lp,-1,7,.5,S.lp.toFixed(1),"물을 좋아해요","기름을 좋아해요"))+`<p>${["두 규칙을 다 지켜요. 먹는 약 후보로 볼 만해요.","한 가지를 넘었어요. 흡수가 잘 안 될 수 있어요.","둘 다 넘었어요. 먹는 약으로는 어려워 보여요."][m]}</p>`; },
     r:`‘리핀스키의 다섯 규칙’ 중 두 가지만 골랐어요. 어림 규칙이라 예외가 있어요.`,
     hud:S=>[["분자량",S.mw],["logP",S.lp.toFixed(1)],["넘은 규칙",miss(S.mw,S.lp)+"개",1]],
     scene:S=>{ const mi=miss(S.mw,S.lp), k=Math.max(0,Math.min(4,Math.round((S.mw-100)/150))), mol=part("drug4Mol","mol",-235,0,{w:70+Math.round(S.mw*.12),k,mc:mi?"bad":"green"}),
         b1=part("bar","mwb",25,0,{w:60,d:50,h:Math.max(4,S.mw/500*100),m:S.mw>500?"bad":"acc",grow:1}), b2=part("bar","lpb",165,0,{w:60,d:50,h:Math.max(4,(S.lp+1)/6*100),m:S.lp>5?"bad":"acc",grow:1});
       return {B:[mol,b1,b2],L:[under(mol,mi?`규칙 ${mi}개 넘음`:"규칙 통과",{tone:mi?"bad":"ok"}),above(b1,"분자량 "+S.mw,{tone:S.mw>500?"bad":"mute"}),above(b2,"logP "+S.lp.toFixed(1),{tone:S.lp>5?"bad":"mute"})],W:[{p:[[-5,0,100],[195,0,100]],tone:"sun",over:1}],V:[[25,0,160]]}; }},
    {n:"점수 매기기",k:"직접 해보기",h:"후보 네 개 중 하나 고르기",legend:EX,
     b:`<p>후보마다 <b>붙는 힘</b>(10점 만점)에서 어긴 규칙 하나당 3점을 깎아 점수를 매겨요. 가장 높은 후보를 골라 봐요.</p>`,
     c:S=>{ const [n,mw,lp,b]=CAND[S.c], m=miss(mw,lp), best=CAND.every(x=>sc(x[1],x[2],x[3])<=sc(mw,lp,b)); return ctl(picks("후보","c",CAND.map(x=>x[0]),S.c))+`<p>${n}: ${b} − ${3*m} = <b>${sc(mw,lp,b)}점</b> (분자량 ${mw}, logP ${lp})<br>${best?"이 후보가 1등이에요.":"더 높은 후보가 있어요."}</p>`; },
     r:`점수식은 연구실마다 달라요. 붙는 힘만 보면 C가 1등인데, 먹는 약으로는 B가 나아요.`,
     hud:S=>[["고른 후보",CAND[S.c][0]],["점수",sc(CAND[S.c][1],CAND[S.c][2],CAND[S.c][3])+"점",1]],
     scene:S=>{ const B=chart(CAND.map(x=>Math.max(4,sc(x[1],x[2],x[3])*14)),{sp:120,w:64,d:64,id:"s",tone:i=>i===S.c?"sun":miss(CAND[i][1],CAND[i][2])?"bad":"acc"});
       return {B,L:[...B.map((b,i)=>above(b,`${CAND[i][0]} ${sc(CAND[i][1],CAND[i][2],CAND[i][3])}점`,{tone:i===S.c?"sun":"mute"})),...B.map((b,i)=>under(b,miss(CAND[i][1],CAND[i][2])?"1개 어김":"통과",{tone:miss(CAND[i][1],CAND[i][2])?"bad":"ok"}))]}; }},
    {n:"한 곳 바꾸기",k:"직접 해보기",h:"곁가지 하나를 바꿔 봐요",legend:EX,
     b:`<p>분자의 한 곳을 조금씩 바꿔 결과를 견주는 일이 약 만들기의 기본이에요. 곁가지 길이만 바꿔 점수를 봐요.</p>`,
     c:S=>{ const f=side(S.k); return ctl(range("곁가지 길이","k",S.k,0,4,1,S.k+"칸","없음","4칸"))+`<p>분자량 ${f.mw}, 붙는 힘 ${f.bind}, 점수 <b>${f.score}점</b>. ${S.k===2?"자리에 꼭 맞아 가장 높아요.":S.k<2?"자리가 비어서 붙는 힘이 줄어요.":f.miss?"자리보다 길고 분자량도 500을 넘었어요.":"자리보다 길어서 붙는 힘이 줄어요."}</p>`; },
     r:`이런 비교를 모아 ‘구조와 활성의 관계’를 찾아요. 한 번에 한 곳만 바꿔야 원인을 알아요.`,
     hud:S=>{ const f=side(S.k); return [["분자량",f.mw],["붙는 힘",f.bind],["점수",f.score+"점",1]]; },
     scene:S=>{ const f=side(S.k), mol=part("drug4Mol","mol",-235,0,{k:S.k,mc:f.score>=8?"green":f.score>=5?"sun":"bad"}),
         b=[["분자량 "+f.mw,f.mw/600*110,f.miss?"bad":"acc"],["붙는 힘 "+f.bind,f.bind*11,"acc"],["점수 "+f.score,f.score*11,f.score>=8?"green":"sun"]].map(([t,h,m],i)=>({...part("bar","b"+i,-60+i*130,0,{h:Math.max(4,h),m,grow:1}),t}));
       return {B:[mol,...b],L:b.map(x=>above(x,x.t,{tone:"mute"})),V:[[-60,0,150]]}; }},
    {n:"약한 곳 막기",k:"직접 해보기",h:"몸이 먼저 자르는 곳 지키기",legend:EX,
     b:`<p>간의 효소는 분자의 <b>약한 곳</b>을 잘라 약을 바꿔요. 그곳을 단단한 모양으로 바꾸면 약이 오래 남아요.</p>`,
     c:S=>ctl(picks("분자","blk",["그대로","약한 곳 막기"],S.blk)+range("시간","hr",S.hr,0,12,2,S.hr+"시간","처음","12시간"))+`<p>${S.hr}시간 뒤 처음의 <b>${pct(left(S,S.hr))}</b>가 남아요. 반감기는 ${HALF[S.blk]}시간으로 정했어요.</p>`,
     r:`막고 나면 몸속 변화가 달라져서, 효과와 안전성을 다시 확인해야 해요.`,
     hud:S=>[["반감기",HALF[S.blk]+"시간"],[S.hr+"시간 뒤",pct(left(S,S.hr)),1]],
     scene:S=>{ const mol=part("drug4Mol","mol",-260,0,{k:2,e:S.blk?"ok":"bad",mc:"violet"}), B=chart(seq(7,i=>Math.max(4,left(S,i*2)*120)),{x:-110,sp:58,w:44,d:56,id:"r",tone:i=>i===S.hr/2?"sun":S.blk?"green":"acc"});
       return {B:[mol,...B],L:[under(mol,S.blk?"막은 곳":"약한 곳",{tone:S.blk?"ok":"bad"}),above(B[S.hr/2],pct(left(S,S.hr)),{tone:"sun"})],V:[[-110,0,150]]}; }},
    {n:"컴퓨터 거르기",k:"직접 해보기",h:"컴퓨터가 먼저 점수를 매겨요",legend:SIM,
     b:`<p>후보 2,000개를 다 재기는 힘들어요. 컴퓨터가 붙는 힘을 <b>예측</b>해 점수가 높은 것만 실험실로 보내요.</p>`,
     c:S=>{ const h=VS()[S.top-1]; return ctl(range("실험실로 보낼 수","top",S.top,20,400,20,S.top+"개","20개","400개"))+`<p>보낸 ${S.top}개 중 진짜 좋은 후보는 <b>${h}개</b>예요. 뽑기였다면 약 ${num1(S.top*.05)}개예요.</p>`; },
     r:`예측에는 오차가 있어서 점수가 높아도 별로인 후보가 섞여요. 진짜 좋은 후보는 100개로 정했어요.`,
     hud:S=>[["보낸 수",S.top+"개"],["찾은 진짜",VS()[S.top-1]+"개",1]],
     scene:S=>{ const h=VS()[S.top-1], pc=part("laptop","pc",-260,0,{w:96,d:72,h:74,ui:"web"}), b=[["전체 100개",100,"steel"],["뽑기 "+num1(S.top*.05),S.top*.05,"sun"],["컴퓨터 "+h+"개",h,"green"]].map(([t,v,m],i)=>({...part("bar","v"+i,-90+i*165,0,{h:Math.max(4,v*1.3),m,grow:1}),t}));
       return {B:[pc,...b],L:[under(pc,"컴퓨터 점수"),...b.map((x,i)=>(i===1?under:above)(x,x.t,{tone:"mute"}))],V:[[-60,0,150]]}; }},
    {n:"규칙의 한계",k:"직접 해보기",h:"규칙 밖에도 약이 있어요",legend:"막대 높이는 한 칸에 10배씩 커지는 눈금이에요. 분자량은 어림값이에요.",
     b:`<p>이 규칙은 <b>먹는 작은 분자</b>용이에요. 크기가 다른 약은 가는 길도 달라서, 규칙만 믿고 버리면 놓쳐요.</p>`,
     c:S=>ctl(picks("어떤 약일까요?","t",["작은 알약","큰 천연물 약","주사하는 단백질 약"],S.t))+`<p>${["규칙 안이에요. 먹으면 장에서 흡수될 수 있어요.","규칙을 넘어도 쓰이는 약이 있어요. 흡수는 대체로 어려워요.","너무 커서 장을 못 지나요. 그래서 주사로 넣어요."][S.t]}</p>`,
     r:`규칙은 후보를 빨리 거르는 도구예요. 마지막에는 실험과 임상 시험으로 확인해요.`,
     hud:S=>[["고른 약",["작은 알약","천연물","단백질"][S.t]],["분자량","약 "+num(SZ[[0,2,3][S.t]][1])+"",1]],
     scene:S=>{ const pick=[0,2,3][S.t], B=chart(SZ.map(z=>lg(z[1])),{sp:130,w:60,d:60,id:"z",tone:i=>i===pick?"sun":i===1?"steel":"acc"});
       return {B,L:[...B.map((b,i)=>above(b,i===1?"규칙 500":"약 "+num(SZ[i][1]),{tone:i===pick?"sun":"mute"})),...B.map((b,i)=>under(b,SZ[i][0]))]}; }}
  ];
  return {id:"design",title:"분자 모양 고르기",sub:"가상의 약 후보를 모양과 규칙으로 걸러 봐요.",legend:EX,key:"분자 설계 리핀스키 분자량 logP 가상 스크리닝 구조활성관계 대사",
    init:()=>({step:0,m:1,mw:420,lp:2.5,c:1,k:4,blk:0,hr:4,top:100,t:0}),acts:{},
    goals:[["자리에 맞는 모양",0],["크기와 기름 규칙",1],["후보 점수 매기기",2],["한 곳 바꿔 개선",3],["몸에서 변하는 곳",4],["컴퓨터로 거르기",5],["규칙의 한계",6]],
    hud:S=>steps[Math.min(S.step,steps.length-1)].hud(S),steps};
})();

/* ───── 5-2 수많은 후보를 거르기 ───── */
const SCREEN=(()=>{
  const NM=["처음 후보","1차 판","확인","몸속 성질","최종 선정"], lg=n=>Math.max(4,Math.log10(Math.max(n,1))*50), cnt=n=>n<1?"1개 미만":num1(n)+"개";
  const chain=S=>{ const a=200*S.p2/100, b=a*S.p3/100; return [1000,200,a,b,b*.25]; };
  const SM=memo(()=>{ const r=rng(7), g=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()), cl=v=>Math.max(0,Math.min(100,v)); return [...seq(50,()=>[cl(70+12*g()),1]),...seq(950,()=>[cl(30+15*g()),0])]; });
  const hit=th=>{ const a=SM().filter(x=>x[0]>=th); return {all:a.length,real:a.filter(x=>x[1]).length,fake:a.filter(x=>!x[1]).length}; };
  const LIB=[1e3,1e4,1e5,1e6], ROB=[1,2,4,8], plates=S=>Math.ceil(LIB[S.lib]/96), hrs=S=>plates(S)*2/60/ROB[S.rob], tm=h=>h<1?Math.round(h*60)+"분":h<48?num1(h)+"시간":num1(h/24)+"일";
  const POOL=[24,10,6], KEEPS=[[1,1,1],[1,1,0],[1,0,1],[1,0,0]], CF=["확인 안 함","같은 방법 한 번 더","다른 방법으로 확인","둘 다 해요"];
  const ST=[["1차 판",1,.2],["확인",5,.5],["몸속 성질",50,.4],["동물",500,.25]], ORD=[[0,1,2,3],[2,0,1,3],[3,2,1,0]], OR=["싼 것부터","섞어서","비싼 것부터"];
  const cost=o=>{ let n=1000,t=0; for(const i of o){ t+=n*ST[i][1]; n*=ST[i][2]; } return {t,n}; };
  const AT=[["1상",.6],["2상",.3],["3상",.55],["허가",.9]], rem=(()=>{ let v=100; return [v,...AT.map(a=>v*=a[1])]; })();
  const steps=[
    {n:"천에서 열",k:"개념",h:"후보 1,000개가 10개가 돼요",legend:"예시 숫자예요. 높이는 한 칸에 10배씩 커지는 눈금이에요.",
     b:`<p>새 약 후보는 처음에 수천 개까지 모여요. 단계마다 기준을 넘은 것만 다음으로 가서, 끝에는 몇 개만 남아요.</p>`,
     r:`처음 후보가 수십만 개인 연구도 있어요. 모든 단계가 이렇게 깔끔하게 나뉘지는 않아요.`,
     hud:()=>[["처음","1,000개"],["마지막","10개",1]],
     scene:()=>{ const v=[1000,200,100,40,10], B=chart(v.map(lg),{sp:112,w:62,d:64,id:"f",tone:i=>i===4?"sun":"acc"}); return {B,L:[...B.map((b,i)=>above(b,num(v[i])+"개",{tone:i===4?"sun":"mute"})),...B.map((b,i)=>under(b,NM[i]))]}; }},
    {n:"곱셈",k:"직접 해보기",h:"남는 수는 곱셈으로 줄어요",legend:EX,
     b:`<p>1차 판은 20%가 통과해요. 뒤의 두 단계 통과율을 바꿔서 마지막에 몇 개가 남는지 계산해 봐요.</p>`,
     c:S=>{ const v=chain(S); return ctl(range("확인 통과율","p2",S.p2,10,90,10,S.p2+"%","10%","90%")+range("몸속 성질 통과율","p3",S.p3,10,90,10,S.p3+"%","10%","90%"))+`<p>1,000 × 20% × ${S.p2}% × ${S.p3}% × 25% = <b>${cnt(v[4])}</b></p>`; },
     r:`한 단계라도 통과율이 낮으면 끝에 남는 수가 크게 줄어요. 그래서 처음 후보를 아주 많이 모아요.`,
     hud:S=>[["마지막",cnt(chain(S)[4]),1],["처음에서",num1(chain(S)[4]/10)+"%",0]],
     scene:S=>{ const v=chain(S), B=chart(v.map(lg),{sp:112,w:62,d:64,id:"f",tone:i=>v[i]<1?"bad":i===4?"sun":"acc"}); return {B,L:[...B.map((b,i)=>above(b,cnt(v[i]).replace("개",""),{tone:v[i]<1?"bad":"mute"})),...B.map((b,i)=>under(b,NM[i]))]}; }},
    {n:"기준 세우기",k:"직접 해보기",h:"기준을 낮추면 가짜가 늘어요",legend:"작은 모형으로 계산한 값이에요. 진짜 후보는 1,000개 중 50개로 정했어요.",
     b:`<p>1차 판은 반응 세기를 재요. <b>기준선</b>을 낮추면 진짜를 덜 놓치고, 높이면 가짜가 줄어요.</p>`,
     c:S=>{ const h=hit(S.th); return ctl(range("기준선","th",S.th,20,90,5,S.th+"점","낮게","높게"))+`<p>통과 ${h.all}개 중 진짜 <b>${h.real}개</b>, 가짜 ${h.fake}개예요. 진짜 50개 중 ${h.real}개를 찾았어요.</p>`; },
     r:`기준에 정답은 없어요. 다음 단계가 얼마나 비싼지, 놓치는 아쉬움이 얼마나 큰지 보고 정해요.`,
     hud:S=>{ const h=hit(S.th); return [["통과",h.all+"개"],["진짜 찾음",h.real+" / 50",1]]; },
     scene:S=>{ const h=hit(S.th), b=[["통과 "+h.all,h.all,"acc"],["진짜 "+h.real,h.real,"green"],["가짜 "+h.fake,h.fake,"bad"]].map(([t,v,m],i)=>({...part("bar","h"+i,-130+i*130,0,{h:Math.max(4,v*.15),m,grow:1}),t})); return {B:b,L:b.map(x=>above(x,x.t,{tone:"mute"})),V:[[0,0,130]]}; }},
    {n:"기계로 재기",k:"직접 해보기",h:"판 한 장에 구멍이 96개",legend:EX,
     b:`<p>실험 판 한 장에는 구멍(웰)이 96개 있어요. 구멍마다 후보 하나를 넣고, 기계가 반응을 읽어요.</p>`,
     c:S=>ctl(picks("후보 수","lib",["1천","1만","10만","100만"],S.lib)+picks("기계 수","rob",["1대","2대","4대","8대"],S.rob))+`<p>판 ${num(plates(S))}장을 한 장에 2분씩 읽으면 <b>${tm(hrs(S))}</b> 걸려요.</p>`,
     r:`실제로는 384칸, 1536칸짜리 판도 써요. 구멍이 작을수록 시약이 덜 들어요.`,
     hud:S=>[["판",num(plates(S))+"장"],["걸리는 시간",tm(hrs(S)),1]],
     scene:S=>{ const n=Math.min(4,ROB[S.rob]), pl=part("drug4Plate","pl",-250,0,{lit:[5,17]}), rb=seq(n,i=>part("server","rb"+i,20,(i-(n-1)/2)*110,{w:60,d:54,h:70,n:3,m:"acc",icon:"gear",delay:i*40})), b=part("bar","tm",210,0,{w:60,d:50,h:Math.max(6,Math.log10(hrs(S)*60+1)*28),m:hrs(S)>48?"bad":"sun",grow:1});
       return {B:[pl,...rb,b],L:[under(pl,"판 한 장(96칸)"),{id:"rbl",x:20,y:(n-1)/2*110+62,z:0,dy:24,text:`기계 ${ROB[S.rob]}대`,tone:"mute"},above(b,tm(hrs(S)),{tone:hrs(S)>48?"bad":"sun"})],W:[{...link(pl,rb[0],{at:-100}),flow:go2(1.3)}],V:[[-250,-60,40],[210,0,170]]}; }},
    {n:"가짜 반응",k:"직접 해보기",h:"아무 데나 붙는 가짜 후보",legend:"초록은 진짜, 빨강은 아무 데나 붙는 가짜, 노랑은 우연한 반응이에요. 회색은 걸러진 후보예요.",
     b:`<p>1차 판을 통과한 40개 중에는 가짜가 섞여 있어요. 아무 단백질에나 붙는 후보와, 우연히 한 번 반응한 후보예요.</p>`,
     c:S=>{ const k=KEEPS[S.cf], n=POOL.reduce((a,v,i)=>a+v*k[i],0); return ctl(picks("확인 방법","cf",CF,S.cf))+`<p>남은 ${n}개 중 진짜 24개, 진짜 비율은 <b>${pct(24/n)}</b>예요.</p>`; },
     r:`아무 데나 붙는 후보는 같은 방법으로는 또 반응해요. 그래서 방법을 바꿔서도 확인해요.`,
     hud:S=>{ const k=KEEPS[S.cf], n=POOL.reduce((a,v,i)=>a+v*k[i],0); return [["남은 후보",n+"개"],["진짜 비율",pct(24/n),1]]; },
     scene:S=>{ const k=KEEPS[S.cf], B=seq(40,i=>{ const g=i<24?0:i<34?1:2; return part("pack","h"+i,-154+(i%8)*44,-88+Math.floor(i/8)*44,{w:30,d:28,h:22,m:k[g]?["green","bad","sun"][g]:"off",delay:i*8}); }); return {B,L:[]}; }},
    {n:"비용 감각",k:"직접 해보기",h:"싼 시험부터 하는 까닭",legend:"비용은 같은 단위로 어림한 값이에요. 후보당 1, 5, 50, 500이라고 정했어요.",
     b:`<p>같은 시험 네 개를 순서만 바꿔 봐요. 1차 판, 확인, 몸속 성질, 동물 시험이에요. 결과는 같아도 비용은 달라요.</p>`,
     c:S=>{ const a=cost(ORD[S.ord]), b=cost(ORD[0]).t; return ctl(picks("순서","ord",OR,S.ord))+`<p>${ORD[S.ord].map(i=>ST[i][0]).join(" → ")}<br>마지막 ${a.n}개로 같지만 비용은 <b>${num(a.t)}</b>이에요. 싼 것부터의 ${num1(a.t/b)}배예요.</p>`; },
     r:`동물 시험처럼 비싼 시험은 뒤로 미뤄야 아낄 수 있어요. 앞 결과가 있어야 하는 시험도 많아요.`,
     hud:S=>[["드는 비용",num(cost(ORD[S.ord]).t)],["남는 후보",cost(ORD[S.ord]).n+"개",1]],
     scene:S=>{ const v=ORD.map(o=>cost(o).t), B=chart(v.map(x=>(Math.log10(x)-3)*55),{sp:130,w:64,d:64,id:"c",tone:i=>i===S.ord?"sun":"steel"}); return {B,L:[...B.map((b,i)=>above(b,num(v[i]),{tone:i===S.ord?"sun":"mute"})),...B.map((b,i)=>under(b,OR[i]))]}; }},
    {n:"탈락 어디서",k:"직접 해보기",h:"가장 많이 떨어지는 곳은?",legend:EX,
     b:`<p>임상 시험에 들어간 후보 100개를 따라가요. 단계별 통과 비율은 예시예요. 단계를 눌러 몇 개가 떨어지는지 봐요.</p>`,
     c:S=>ctl(picks("단계","st",AT.map(a=>a[0]),S.st))+`<p>${AT[S.st][0]}에서 <b>${num1(rem[S.st]-rem[S.st+1])}개</b>가 떨어지고 ${num1(rem[S.st+1])}개가 남아요. 통과율은 ${Math.round(AT[S.st][1]*100)}%예요.</p>`,
     r:`실제 비율은 병과 시기마다 달라요. 효과 부족, 안전성, 비용 문제가 탈락 이유가 될 수 있어요.`,
     hud:S=>[["남은 후보",num1(rem[S.st+1])+"개"],["떨어진 후보",num1(rem[S.st]-rem[S.st+1])+"개",1]],
     scene:S=>{ const B=chart(rem.map(v=>Math.max(4,v*1.4)),{sp:128,w:62,d:64,id:"a",tone:i=>i===S.st+1?"sun":i===S.st?"bad":"acc"}), nm=["시작",...AT.map(a=>a[0])]; return {B,L:[...B.map((b,i)=>above(b,num1(rem[i]),{tone:i===S.st+1?"sun":"mute"})),...B.map((b,i)=>under(b,nm[i]))]}; }}
  ];
  return {id:"screen",title:"수많은 후보를 거르기",sub:"가상의 후보 천 개가 어떻게 열 개가 되는지 계산해 봐요.",legend:EX,key:"스크리닝 후보 거르기 곱셈 기준선 위양성 비용 탈락 임상",
    init:()=>({step:0,p2:50,p3:40,th:50,lib:1,rob:0,cf:0,ord:0,st:1}),acts:{},
    goals:[["후보가 줄어드는 길",0],["남는 수 곱셈 계산",1],["거르는 기준 세우기",2],["기계로 재는 판",3],["가짜 반응 가려내기",4],["비용 감각",5],["탈락이 많은 곳",6]],
    hud:S=>steps[Math.min(S.step,steps.length-1)].hud(S),steps};
})();

/* ───── 5-3 공정하게 비교하는 법 ───── */
const BLIND=(()=>{
  const PL=memo(()=>{ const r=rng(3), f=p=>seq(100,()=>r()<p).filter(Boolean).length; return [f(.5),f(.3)]; });
  const BIAS=4, obs=S=>10+BIAS*S.kp+BIAS*S.ke;
  // 40명: 절반은 가벼운 환자예요(true)
  const POP=memo(()=>{ const r=rng(11); return seq(40,()=>r()<.5); });
  const split=S=>{ const p=POP().map((m,i)=>({m,i})); let a,b;
    if(S.mt===0){ const mild=p.filter(x=>x.m), sev=p.filter(x=>!x.m); a=[...mild.slice(0,14),...sev,...mild.slice(14)].slice(0,20); b=p.filter(x=>!a.includes(x)); }
    else{ const r=rng(100+S.sd), o=seq(40,i=>[r(),p[i]]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]); a=o.slice(0,20); b=o.slice(20); }
    return [a,b]; };
  const NS=[10,20,40,80,160,320,640], TR=memo(i=>{ const n=NS[i], r=rng(50+i), bin=p=>{ let c=0; for(let j=0;j<n;j++) if(r()<p) c++; return c; }; return seq(400,()=>(bin(.6)-bin(.4))/n*100).sort((a,b)=>a-b); });
  const BIN=seq(12,i=>-35+i*10), hist=i=>{ const d=TR(i); return BIN.map(c=>d.filter(x=>x>=c-5&&x<c+5).length); };
  const SDV=memo(T=>{ const r=rng(21), g=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()), a=[],b=[]; for(let i=0;i<4000;i++){ const mu=50+6*g(), s0=mu+8*g(), s1=mu+8*g(); if(s0>=T){ a.push(s0); b.push(s1); } } return {n:a.length,m0:mean(a),m1:mean(b)}; });
  const EV=[["큰 부작용이 보여요","독립된 위원회가 중간 결과를 살펴보고, 위험이 크면 시험을 멈추게 할 수 있어요.","시험 멈춤","x","bad"],["시험약이 확실히 잘 들어요","일찍 끝내고 위약 조에게도 약을 주는 길을 열 수 있어요. 이것도 위원회가 살펴봐요.","일찍 마침","check","green"],["참여자가 그만두고 싶어요","언제든 그만둘 수 있어요. 그만두어도 받던 치료에서 불이익이 없어야 해요.","참여자 그만둠","loop","sun"]];
  const CS=[["작은 시험",56,48,100],["중간 시험",330,270,600],["큰 시험",1030,1000,2000]];
  const ci=([,a,b,n])=>{ const p=a/n, q=b/n, d=(p-q)*100, e=1.96*Math.sqrt(p*(1-p)/n+q*(1-q)/n)*100; return {d,lo:d-e,hi:d+e}; };
  const f1=v=>(Math.round(v*10)/10).toString();
  const steps=[
    {n:"위약",k:"직접 해보기",h:"가짜약도 낫는 것 같아요",legend:SIM,
     b:`<p><b>위약</b>은 겉모습은 같고 시험 성분이 없는 약이에요. 믿는 마음만으로도 나아졌다고 느끼는 사람이 있어요.</p>`,
     c:S=>{ const [a,b]=PL(); return ctl(picks("비교 방법","g",["시험약 조만","위약 조도 함께"],S.g))+`<p>${S.g?`시험약 조 ${a}명, 위약 조 ${b}명이 나아졌어요. 이번 차이는 <b>${a-b}%p</b>예요.`:`시험약 조 ${a}명이 나아졌어요. 약 덕분일까요? 비교할 곳이 없어서 알 수 없어요.`}</p>`; },
     r:`위약 조가 나아지는 데는 기대하는 마음, 저절로 낫는 일, 재는 오차가 함께 들어 있어요.`,
     hud:S=>[["시험약 조",PL()[0]+" / 100"],["위약 조",S.g?PL()[1]+" / 100":"없음",1]],
     scene:S=>{ const [a,b]=PL(), c1=part("crowd","c1",-190,0,{n:20,gray:Math.max(1,Math.round(a/5)),h:44}), c2=part("crowd","c2",130,0,{n:20,gray:Math.max(1,Math.round(b/5)),h:44}); return {B:S.g?[c1,c2]:[c1],L:[above(c1,`시험약 조 나은 사람 ${a}/100`,{tone:"sun"}),under(c1,"시험약 조"),...(S.g?[above(c2,`위약 조 ${b}/100`,{tone:"mute"}),under(c2,"위약 조")]:[])]}; }},
    {n:"눈가림",k:"직접 해보기",h:"모르는 사람이 많을수록 공정해요",legend:EX,
     b:`<p>시험약인 줄 알면 기대 때문에 점수가 올라가요. 참여자와 평가자 둘 다 모르게 하는 것을 <b>이중 눈가림</b>이라고 해요.</p>`,
     c:S=>ctl(picks("참여자가","kp",["몰라요","알아요"],S.kp)+picks("평가자가","ke",["몰라요","알아요"],S.ke))+`<p>진짜 차이 10점에 부풀림 ${BIAS*S.kp+BIAS*S.ke}점이 더해져 <b>${obs(S)}점</b>으로 보여요.</p>`,
     r:`4점은 설명용이에요. 한쪽 조에서만 기대가 커지면 이런 치우침이 생겨요.`,
     hud:S=>[["진짜 차이","10점"],["보이는 차이",obs(S)+"점",1]],
     scene:S=>{ const p1=part("person","pa",-260,-85,{w:44,d:44,h:70,m:S.kp?"bad":"acc"}), p2=part("person","ev",-260,85,{w:44,d:44,h:70,m:S.ke?"bad":"green"}), t=part("bar","tr",-10,0,{w:60,d:50,h:80,m:"green",grow:1}), o1=part("bar","ob",150,0,{w:60,d:50,h:80,m:"green",grow:1}), o2=part("bar","ex",150,0,{w:60,d:50,z:80,h:Math.max(1,(obs(S)-10)*8),m:"bad",grow:1});
       return {B:[p1,p2,t,o1,...(obs(S)>10?[o2]:[])],L:[above(p1,S.kp?"참여자: 알아요":"참여자: 몰라요",{tone:S.kp?"bad":"ok"}),under(p2,S.ke?"평가자: 알아요":"평가자: 몰라요",{tone:S.ke?"bad":"ok"}),under(t,"진짜 10점",{tone:"mute"}),above(obs(S)>10?o2:o1,"보이는 "+obs(S)+"점",{tone:obs(S)>10?"bad":"ok"})]}; }},
    {n:"무작위 배정",k:"직접 해보기",h:"섞어서 나누면 비슷해져요",legend:SIM,
     b:`<p>연구자가 나누면 가벼운 환자를 시험약 조에 넣기 쉬워요. <b>무작위 배정</b>은 제비뽑기처럼 나눠요. 초록이 가벼운 환자예요.</p>`,
     c:S=>{ const [a,b]=split(S), ma=a.filter(x=>x.m).length, mb=b.filter(x=>x.m).length; return ctl(picks("나누는 방법","mt",["연구자가 고르기","무작위로 섞기"],S.mt)+(S.mt?GAP+act("reroll","다시 섞기"):""))+`<p>가벼운 환자가 시험약 조 ${ma}명, 위약 조 ${mb}명이에요. ${S.mt?(Math.abs(ma-mb)<=4?"비슷하게 나뉘었어요.":"이번엔 우연히 치우쳤어요."):"시험약 조가 처음부터 유리해요."}</p>`; },
     r:`사람이 적으면 무작위로 나눠도 치우칠 수 있어요. 그래서 다음에 사람 수를 따져요.`,
     hud:S=>{ const [a,b]=split(S); return [["시험약 조 가벼움",a.filter(x=>x.m).length+" / 20"],["위약 조 가벼움",b.filter(x=>x.m).length+" / 20",1]]; },
     scene:S=>{ const G=split(S), B=[], L=[]; G.forEach((g,gi)=>{ const cx=gi?190:-190; g.forEach((x,j)=>B.push(part("person","p"+x.i,cx+(j%5-2)*38,(Math.floor(j/5)-1.5)*38,{w:24,d:24,h:40,m:x.m?"green":"sun"}))); L.push({id:"g"+gi,x:cx,y:-80,z:44,dy:-6,text:`${gi?"위약 조":"시험약 조"} ${g.filter(x=>x.m).length}/20`,tone:"mute"}); }); return {B,L}; }},
    {n:"사람 수",k:"직접 해보기",h:"많이 모아야 믿을 만해요",legend:SIM,
     b:`<p>시험약이 실제로 20%p 더 낫다고 해 봐요. 같은 시험을 400번 되풀이하면, 사람 수에 따라 결과가 얼마나 흩어질까요?</p>`,
     c:S=>{ const d=TR(S.ni), bad=d.filter(x=>x<=0).length; return ctl(range("한 조 사람 수","ni",S.ni,0,6,1,NS[S.ni]+"명","10명","640명"))+`<p>한 번 해서 나오는 차이는 보통 ${Math.round(d[20])}~${Math.round(d[379])}%p예요. 위약이 앞서 보인 때는 <b>${bad}번</b>이에요.</p>`; },
     r:`사람이 많으면 우연의 영향이 줄어요. 몇 명을 모을지는 시작하기 전에 계산해서 정해요.`,
     hud:S=>[["한 조",NS[S.ni]+"명"],["거꾸로 나온 때",TR(S.ni).filter(x=>x<=0).length+" / 400",1]],
     scene:S=>{ const hs=hist(S.ni), B=chart(hs.map(v=>Math.max(2,v*.6)),{sp:44,w:36,d:60,id:"h",lag:10,tone:i=>BIN[i]<0?"bad":"acc"}), x0=-242;
       return {B,L:[{id:"z0",x:x0+3.5*44,y:60,z:0,dy:24,text:"차이 없음(0)",tone:"mute"},{id:"z1",x:x0+5.5*44,y:60,z:0,dy:24,text:"진짜 20%p",tone:"sun"}],W:[{p:[[x0+3.5*44,-45,0],[x0+3.5*44,55,0]],tone:"mute"},{p:[[x0+5.5*44,-45,0],[x0+5.5*44,55,0]],tone:"sun"}]}; }},
    {n:"나은 듯한 착각",k:"직접 해보기",h:"약 없이도 나아지는 이유",legend:SIM,
     b:`<p>증상이 오르내리는 병은 가장 심할 때 시험을 시작하기 쉬워요. 그러면 아무 약을 안 써도 점수가 내려가요.</p>`,
     c:S=>{ const r=SDV(S.sv); return ctl(range("시작 기준 증상 점수","sv",S.sv,50,70,5,S.sv+"점 이상","50점","70점"))+`<p>시작할 때 평균 ${r.m0.toFixed(1)}점이던 ${r.n}명이 4주 뒤 아무것도 안 했는데 <b>${r.m1.toFixed(1)}점</b>이에요.</p>`; },
     r:`‘평균으로의 회귀’라고 해요. 그래서 시작 전후만 견주지 않고 비교 조를 둬요.`,
     hud:S=>{ const r=SDV(S.sv); return [["약 쓴 사람","0명"],["점수 변화",(r.m1-r.m0).toFixed(1)+"점",1]]; },
     scene:S=>{ const r=SDV(S.sv), pp=part("person","pp",-250,0,{w:50,d:50,h:80,m:"off"}), b0=part("bar","m0",-60,0,{w:70,d:56,h:r.m0*2,m:"sun",grow:1}), b1=part("bar","m1",90,0,{w:70,d:56,h:r.m1*2,m:"acc",grow:1});
       return {B:[pp,b0,b1],L:[under(pp,"약 안 쓴 사람들"),above(b0,"시작 "+r.m0.toFixed(1),{tone:"mute"}),above(b1,"4주 뒤 "+r.m1.toFixed(1),{tone:"sun"})],V:[[0,0,170]]}; }},
    {n:"동의와 윤리",k:"직접 해보기",h:"참여는 설명을 듣고 정해요",legend:"참여자 보호 장치를 단순하게 그린 그림이에요.",
     b:`<p>참여자는 목적, 위험, 위약이 있다는 점을 설명받고 <b>동의서</b>로 스스로 정해요. 시험 도중에도 지켜봐요.</p>`,
     c:S=>ctl(picks("도중에 이런 일이 생기면","ev",EV.map(e=>e[0]),S.ev))+`<p>${EV[S.ev][1]}</p>`,
     r:`참여자의 안전과 권리가 연구 결과보다 먼저예요. 시험마다 윤리 위원회가 계획을 미리 살펴봐요.`,
     hud:S=>[["일어난 일",EV[S.ev][0]],["결과",EV[S.ev][2],1]],
     scene:S=>{ const e=EV[S.ev], p=part("person","pp",-255,0,{w:44,d:44,h:70}), d=part("doc","dc",-100,0,{w:56,d:20,h:68}), t=part("tower","tw",55,0,{icon:"shield"}), r=part("chip","rs",210,0,{icon:e[3],m:e[4],c:"#23211d"});
       return {B:[p,d,t,r],L:[under(p,"참여자"),under(d,"동의서"),under(t,"독립 위원회"),above(r,e[2],{tone:e[4]==="bad"?"bad":"ok"})],W:[{...link(p,d),flow:go2(1.4)},{...link(d,t),flow:go2(1.4)},{...link(t,r),flow:go2(1.2,e[4])}]}; }},
    {n:"결과 읽기",k:"직접 해보기",h:"차이가 우연일 수 있을까요?",legend:SIM,
     b:`<p>두 조의 차이에는 우연이 섞여요. 그래서 <b>오차 범위</b>(95%)를 같이 봐요. 범위가 0을 포함하면 차이가 없다고도 볼 수 있어요.</p>`,
     c:S=>{ const [nm,a,b,n]=CS[S.cs], c=ci(CS[S.cs]); return ctl(picks("시험 결과","cs",CS.map(x=>x[0]),S.cs))+`<p>시험약 ${num(a)}/${num(n)}, 위약 ${num(b)}/${num(n)}. 차이 ${f1(c.d)}%p, 범위 ${f1(c.lo)}~${f1(c.hi)}%p.<br><b>${c.lo<=0?(c.hi<3?"차이가 없을 수도 있고, 있어도 아주 작아요.":"우연일 수 있어서 더 모아야 해요."):"우연으로 보기 어려워요."}</b></p>`; },
     r:`범위가 0 밖이어도 차이가 작으면 쓸모가 적을 수 있어요. 차이의 크기도 함께 봐요.`,
     hud:S=>{ const c=ci(CS[S.cs]); return [["차이",f1(c.d)+"%p"],["범위",f1(c.lo)+"~"+f1(c.hi),1]]; },
     scene:S=>{ const B=[],L=[],W=[{p:[[0,-170,0],[0,170,0]],tone:"sun"}]; CS.forEach((cs,i)=>{ const c=ci(cs), y=(i-1)*120, on=i===S.cs, mk=part("bar","mk"+i,12*c.d,y,{w:20,d:20,h:16,m:on?"sun":"steel"}); B.push(mk); W.push({p:[[12*c.lo,y,2],[12*c.hi,y,2]],tone:on?"acc":"mute"}); L.push(above(mk,f1(c.d)+"%p",{tone:on?"sun":"mute"}),{id:"nm"+i,x:-120,y,z:0,dy:20,text:cs[0],tone:"mute"}); }); L.push({id:"zl",x:0,y:-170,z:0,dy:-18,text:"차이 0",tone:"sun"}); return {B,L,W}; }}
  ];
  return {id:"blind",title:"공정하게 비교하는 법",sub:"가상의 시험약과 위약을 같은 조건에서 비교해 봐요.",legend:EX,key:"위약 눈가림 이중맹검 무작위 배정 표본 크기 오차 범위 동의서 임상 시험",
    init:()=>({step:0,g:1,kp:1,ke:1,mt:0,sd:1,ni:2,sv:65,ev:0,cs:0}),acts:{reroll:S=>{ S.sd++; }},
    goals:[["위약이 필요한 까닭",0],["눈가림",1],["무작위 배정",2],["사람 수와 믿음",3],["나은 듯한 착각",4],["동의와 윤리",5],["결과 읽기",6]],
    hud:S=>steps[Math.min(S.step,steps.length-1)].hud(S),steps};
})();

/* ───── 5-4 나온 뒤에도 지켜보기 ───── */
const SAFETYM=(()=>{
  const FR=[100,1000,10000], NN=[300,1000,3000,10000,30000,100000], seen=(S,i=S.nn)=>1-Math.pow(1-1/FR[S.fr],NN[i]);
  const FR2=[1000,3000,1e4,3e4], need=S=>Math.ceil(Math.log(.05)/Math.log(1-1/FR2[S.fr2]));
  const EXP=8, tail=(k,l)=>{ let p=Math.exp(-l), s=0; for(let i=0;i<k;i++){ s+=p; p*=l/(i+1); } return Math.max(0,1-s); };
  const dec=S=>S.rk>=S.bn+2?["회수 검토","bad"]:S.rk>=S.bn?["사용 조건 제한","sun"]:["설명서 보강","ok"];
  const RO=[["환자","먹는 방법을 지키고, 이상하면 말해요."],["의사","약을 처방하고 이상 증상을 살펴 알려요."],["약사","약 정보를 알려 주고 이상을 들으면 알려요."],["제조사","시판 뒤 안전성 자료를 모으고 보고해요."],["담당 기관","신고를 모아 살펴보고 변경이나 회수를 결정해요."]];
  const SC=[["가볍게 속이 불편해요","약사나 의사에게 말해요. 혼자 끊거나 양을 바꾸지 말고 먼저 물어봐요.","약국","doc","white"],["갑자기 숨쉬기 힘들고 얼굴이 부어요","망설이지 말고 바로 응급 도움을 청해요. 119나 가까운 응급실이 먼저예요.","응급실","heart","bad"],["어느 약 때문인지 헷갈려요","먹는 약 이름과 시작한 날을 적어 의사나 약사에게 보여 줘요.","병원","check","sun"]];
  const steps=[
    {n:"드문 일",k:"직접 해보기",h:"몇천 명으로는 안 보일 수 있어요",legend:SIM,
     b:`<p>임상 시험은 보통 수백~수천 명이에요. 1만 명 중 1명에게 생기는 일은 3,000명이 써도 보기 어려워요.</p>`,
     c:S=>ctl(picks("얼마나 드문 일인가요?","fr",["100명 중 1명","1,000명 중 1명","1만 명 중 1명"],S.fr)+range("약을 쓴 사람 수","nn",S.nn,0,5,1,big(NN[S.nn])+"명","300명","10만 명"))+`<p>한 번이라도 볼 확률은 <b>${pct(seen(S))}</b>예요.</p>`,
     r:`‘못 볼 확률’은 (1 − 발생률)을 사람 수만큼 곱한 값이에요. 시판 뒤 수십만 명이 쓰면 드러나요.`,
     hud:S=>[["쓴 사람",num(NN[S.nn])+"명"],["볼 확률",pct(seen(S)),1]],
     scene:S=>{ const B=chart(NN.map((_,i)=>Math.max(4,seen(S,i)*150)),{sp:100,w:60,d:62,id:"n",tone:i=>i===S.nn?"sun":"acc"}); return {B,L:[above(B[S.nn],pct(seen(S)),{tone:"sun"}),...B.map((b,i)=>under(b,big(NN[i])+"명"))]}; }},
    {n:"신고 모으기",k:"개념",h:"쓴 뒤의 일도 모아요",legend:"신고가 모이는 길을 단순하게 그린 그림이에요.",
     b:`<p>약이 나온 뒤에도 환자, 약사, 의사, 제조사가 이상한 일을 <b>신고</b>해요. 신고가 한곳에 모이면 담당 기관이 살펴봐요.</p>`,
     r:`신고가 곧 약 때문이라는 뜻은 아니에요. 병 때문이거나 우연일 수 있어서 모아서 비교해요.`,
     hud:()=>[["신고하는 사람","환자·약사·의사"],["다음","모아서 살펴봐요",1]],
     scene:()=>{ const a=part("person","pa",-300,0,{w:44,d:44,h:70}), b=part("tower","tw",-110,0,{icon:"heart"}), c=part("db","db",80,0,{icon:"mail"}), d=part("laptop","lp",250,0,{w:96,d:72,h:74,ui:"web"}); return {B:[a,b,c,d],L:[under(a,"환자"),under(b,"약국과 병원"),under(c,"신고 모음"),under(d,"담당 기관")],W:[a,b,c].map((x,i)=>({...link(x,[b,c,d][i]),flow:go2(1.5)}))}; }},
    {n:"3의 법칙",k:"직접 해보기",h:"몇 명이 써야 한 번 볼까요?",legend:SIM,
     b:`<p>어떤 일이 <b>1/N</b>로 생길 때, 한 번 이상 볼 확률이 95%가 되려면 약 3N명이 필요해요.</p>`,
     c:S=>ctl(picks("발생률","fr2",["1/1,000","1/3,000","1/1만","1/3만"],S.fr2))+`<p>필요한 사람 수는 약 <b>${num(need(S))}명</b>이에요. 임상 시험 3,000명은 ${need(S)<=3000?"겨우 충분해요":num1(need(S)/3000)+"배 모자라요"}.</p>`,
     r:`그래서 아주 드문 일은 시판 뒤에 수만 명이 쓴 뒤에야 알게 되는 경우가 많아요.`,
     hud:S=>[["필요한 사람",num(need(S))+"명",1],["임상 시험","3,000명"]],
     scene:S=>{ const cr=part("crowd","cr",-250,0,{n:12}), b1=part("bar","t",-40,0,{w:60,d:50,h:(Math.log10(3000)-2)*55,m:"steel",grow:1}), b2=part("bar","nd",100,0,{w:60,d:50,h:Math.max(4,(Math.log10(need(S))-2)*55),m:need(S)>3000?"bad":"green",grow:1}); return {B:[cr,b1,b2],L:[under(cr,"임상 시험"),above(b1,"3,000명",{tone:"mute"}),above(b2,num(need(S))+"명",{tone:need(S)>3000?"bad":"ok"})],V:[[100,0,170]]}; }},
    {n:"설명서 고치기",k:"직접 해보기",h:"평소보다 신고가 많아지면",legend:EX,
     b:`<p>어떤 증상 신고가 평소 기대한 수보다 눈에 띄게 많으면 <b>신호</b>로 보고 더 살펴봐요. 확인되면 <b>설명서</b>에 주의사항을 적어요.</p>`,
     c:S=>{ const t=tail(S.rp,EXP); return ctl(range("받은 신고 수","rp",S.rp,0,30,1,S.rp+"건","0건","30건"))+`<p>평소 ${EXP}건쯤인데 ${S.rp}건이면, 우연히 이만큼 나올 확률은 <b>${pct(t)}</b>예요.<br>${t<.05?"우연으로 보기 어려워요. 더 조사해요.":"평소 범위 안이에요."}</p>`; },
     r:`신호는 ‘약 때문일 수 있다’는 단서일 뿐이에요. 병이나 다른 약 때문일 수도 있어서 더 조사해요.`,
     hud:S=>[["받은 신고",S.rp+"건"],["우연일 확률",pct(tail(S.rp,EXP)),1]],
     scene:S=>{ const sg=tail(S.rp,EXP)<.05, b1=part("bar","ex",-210,0,{w:60,d:50,h:Math.max(4,EXP*6),m:"steel",grow:1}), b2=part("bar","ob",-60,0,{w:60,d:50,h:Math.max(4,S.rp*6),m:sg?"bad":"acc",grow:1}), dc=part("doc","dc",130,0,{w:76,d:26,h:96,m:sg?"sun":"white"}); return {B:[b1,b2,dc],L:[above(b1,"평소 "+EXP+"건",{tone:"mute"}),above(b2,"신고 "+S.rp+"건",{tone:sg?"bad":"mute"}),above(dc,sg?"주의사항 추가 검토":"변경 없음",{tone:sg?"sun":"mute"}),under(dc,"설명서")],V:[[-60,0,200]]}; }},
    {n:"거두어들이기",k:"직접 해보기",h:"위험과 이득을 저울질해요",legend:EX,
     b:`<p>시판 뒤 새 위험이 알려지면 이득과 견줘요. 위험이 크면 사용 제한이나 <b>회수</b>(거두어들이기)를 살펴요.</p>`,
     c:S=>ctl(range("새로 알려진 위험","rk",S.rk,1,5,1,S.rk+"점","작음","큼")+range("얻는 이득","bn",S.bn,1,5,1,S.bn+"점","작음","큼"))+`<p>위험 ${S.rk}점, 이득 ${S.bn}점이면 <b>${dec(S)[0]}</b> 쪽으로 살펴요.</p>`,
     r:`실제 결정은 점수 두 개가 아니라 환자 수, 다른 약, 증상의 심각함을 두루 살펴 담당 기관이 내려요.`,
     hud:S=>[["위험",S.rk+"점"],["이득",S.bn+"점"],["살펴볼 일",dec(S)[0],1]],
     scene:S=>{ const d=dec(S), a=part("bar","rk",-200,0,{w:60,d:50,h:S.rk*24,m:"bad",grow:1}), b=part("bar","bn",-60,0,{w:60,d:50,h:S.bn*24,m:"green",grow:1}), t=part("tower","tw",140,0,{icon:d[1]==="bad"?"x":d[1]==="sun"?"lock":"doc",m:d[1]==="bad"?"bad":d[1]==="sun"?"sun":"white"}); return {B:[a,b,t],L:[above(a,"위험",{tone:"bad"}),above(b,"이득",{tone:"ok"}),above(t,d[0],{tone:d[1]}),under(t,"담당 기관")],V:[[-60,0,160]]}; }},
    {n:"맡은 일",k:"직접 해보기",h:"누가 무엇을 지켜볼까요?",legend:"그림은 신고가 모이는 모습을 단순하게 그렸어요.",
     b:`<p>약의 안전은 한 사람이 지키는 게 아니에요. 가운데 모음 상자로 서로 이어져 있어요. 한 역할을 눌러 봐요.</p>`,
     c:S=>ctl(picks("역할","ro",RO.map(x=>x[0]),S.ro))+`<p><b>${RO[S.ro][0]}</b>: ${RO[S.ro][1]}</p>`,
     r:`역할이 달라도 목표는 같아요. 이상한 일을 빨리 찾아 다른 사람이 겪지 않게 하는 거예요.`,
     hud:S=>[["고른 역할",RO[S.ro][0]],["하는 일","지켜보고 알리기",1]],
     scene:S=>{ const db=part("db","db",0,0,{icon:"mail"}), pos=[[0,-190],[181,-59],[112,154],[-112,154],[-181,-59]], pp=RO.map((x,i)=>part(i===4?"tower":"person","r"+i,pos[i][0],pos[i][1],{...(i===4?{icon:"shield"}:{w:40,d:40,h:64}),m:i===S.ro?"sun":i===4?"white":"acc"}));
       return {B:[db,...pp],L:[under(db,"신고 모음"),...pp.map((b,i)=>under(b,RO[i][0],{tone:i===S.ro?"sun":"mute"}))],W:pp.map((b,i)=>({...link(b,db),flow:i===S.ro?go2(1.2):null}))}; }},
    {n:"내가 할 일",k:"직접 해보기",h:"이상하면 알려요",legend:"약은 의사와 약사 말에 따라 써요. 이 앱의 약은 가상이에요.",
     b:`<p>약을 쓰다 이상한 일이 생기면 숨기지 말고 알려요. 그 한 번의 알림이 다른 사람의 안전에도 쓰여요.</p>`,
     c:S=>ctl(picks("이런 일이 생겼어요","sc",SC.map(x=>x[0]),S.sc))+`<p>${SC[S.sc][1]}</p>`,
     r:`급한 증상은 기다리지 않아요. 가벼운 변화도 적어 두면 의사와 약사가 원인을 찾기 쉬워요.`,
     hud:S=>[["어디로",SC[S.sc][2]],["할 일","알리기",1]],
     scene:S=>{ const c=SC[S.sc], p=part("person","pa",-250,0,{w:44,d:44,h:70}), t=part("tower","tw",0,0,{icon:c[3],m:c[4]}), ph=part("phone","ph",230,0,{icon:"bell"}); return {B:[p,t,ph],L:[under(p,"나"),above(t,c[2],{tone:S.sc===1?"bad":"sun"}),under(ph,"신고")],W:[{...link(p,t),flow:go2(S.sc===1?.8:1.5,S.sc===1?"bad":"sun")},{...link(t,ph),flow:go2(1.8,"green",1)}]}; }}
  ];
  return {id:"safetymonitor",title:"나온 뒤에도 지켜보기",sub:"가상의 약이 시장에 나온 뒤에 안전을 어떻게 살피는지 알아봐요.",legend:EX,key:"시판 후 안전성 부작용 신고 약물감시 신호 회수 설명서 드문 일",
    init:()=>({step:0,fr:2,nn:2,fr2:2,rp:6,rk:3,bn:3,ro:0,sc:0}),acts:{},
    goals:[["드문 일이 늦게 보이는 까닭",0],["신고가 모이는 길",1],["필요한 사람 수 계산",2],["신호와 설명서",3],["위험과 이득 저울질",4],["각자 맡은 일",5],["이상하면 알리기",6]],
    hud:S=>steps[Math.min(S.step,steps.length-1)].hud(S),steps};
})();

/* ───── 5-5 약이 안 들게 되는 까닭 ───── */
const RESIST=(()=>{
  // 세균 2,000마리 가운데 처음에는 2마리가 질겨요. 약을 만난 세대에는 약한 세균의 10%, 질긴 세균의 90%가 살아요.
  const run=memo((u,seed)=>{ const r=rng(seed); let s=1998,t=2; const out=[t/2000]; for(let g=0;g<14;g++){ const on=Math.floor((g+1)*u/100)-Math.floor(g*u/100)>0; let a=0,b=0; for(let j=0;j<2*s;j++) if(!on||r()<.1) a++; for(let j=0;j<2*t;j++) if(r()<.95&&(!on||r()<.9)) b++; const tot=a+b; if(tot){ s=Math.round(a*2000/tot); t=2000-s; } out.push(t/2000); } return out; });
  const dots=f=>f>0?Math.max(1,Math.round(f*60)):0;
  const UU=seq(11,i=>i*10), lgN=n=>Math.max(4,Math.log10(Math.max(n,1))*22);
  // 날마다 세균 수를 10의 거듭제곱으로 따라가요. 약을 쓰는 날은 −1, 멈춘 뒤에는 하루에 +0.6(4배). 1마리 이하가 되면 사라진 걸로 봐요.
  const popN=S=>{ let e=6, dead=false; return seq(15,t=>{ if(t>0) e+=t<=S.stop?-1:Math.log10(4); if(e<=1e-9) dead=true; return dead?0:Math.min(1e6,Math.pow(10,e)); }); };
  const share=(k0,kill,g)=>{ const o=Math.pow(10,-k0)*Math.pow(.9/(1-kill/100),g); return o/(1+o); };
  const gens=(k0,kill)=>{ let g=0; while(share(k0,kill,g)<.5&&g<99) g++; return g; };
  const A20=S=>{ let a=5; const out=[a]; for(let t=1;t<=20;t++){ a=a*(1-S.dr/100)+(S.ny<3&&t%[3,5,10][S.ny]===0?1:0); out.push(a); } return out; };
  const IL=[["세균 감염","세균이 병을 일으켜요. 항생제가 듣는 병이에요."],["바이러스 감염","감기 같은 병이에요. 항생제는 세균만 겨냥해서 바이러스에는 안 들어요."]];
  const steps=[
    {n:"세균도 변해요",k:"개념",h:"질긴 세균이 처음부터 섞여 있어요",legend:"그림의 점은 어림이에요. 처음 2,000마리 중 2마리가 질겨요.",
     b:`<p>세균은 아주 빨리 불어나서 복사할 때 가끔 실수가 생겨요. 그 덕에 약에 더 잘 버티는 세균이 아주 적게 섞여 있어요. 이것을 <b>내성</b>이라고 해요.</p>`,
     r:`내성은 약을 쓰기 전에도 이미 드물게 있을 수 있어요. 약이 질긴 쪽을 만들어 내는 게 아니라 골라내요.`,
     hud:()=>[["세균","2,000마리"],["질긴 세균","2마리",1]],
     scene:()=>{ const d=part("drug4Dish","dish",-60,0,{w:170,d:170,h:18,n:60,rs:1}); return {B:[d],L:[above(d,"빨강은 질긴 세균",{tone:"bad"}),under(d,"배양 접시")]}; }},
    {n:"늘어나요",k:"직접 해보기",h:"살아남은 세균이 불어나요",legend:SIM,
     b:`<p>약을 만날 때마다 약한 세균은 거의 죽고 질긴 세균은 살아남아요. 살아남은 세균이 다시 불어나요. 세대를 넘겨 봐요.</p>`,
     c:S=>{ const f=run(100,5)[S.g]; return ctl(range("약을 만난 세대 수","g",S.g,0,12,1,S.g+"번","0번","12번"))+`<p>${S.g}번 되풀이한 뒤 질긴 세균은 <b>${pct(f)}</b>예요. 약한 세균은 점점 사라져요.</p>`; },
     r:`세균 한 세대가 20분 안팎인 경우도 있어요. 그러면 하루에 수십 세대가 지나가요.`,
     hud:S=>[["세대",S.g+"번"],["질긴 세균",pct(run(100,5)[S.g]),1]],
     scene:S=>{ const o=run(100,5), d=part("drug4Dish","dish",-250,0,{w:130,d:130,h:16,n:60,rs:dots(o[S.g])}), B=chart(o.slice(0,13).map(v=>Math.max(4,v*140)),{x:-60,sp:32,w:24,d:50,id:"g",lag:10,tone:i=>i===S.g?"sun":"acc"}); return {B:[d,...B],L:[under(d,"질긴 세균 "+pct(o[S.g]),{tone:"bad"}),above(B[S.g],pct(o[S.g]),{tone:"sun"})],V:[[-60,0,160]]}; }},
    {n:"덜 쓰면",k:"직접 해보기",h:"약을 덜 만날수록 덜 퍼져요",legend:SIM,
     b:`<p>12세대 동안 약을 만나는 횟수를 바꿔 봐요. 약이 없는 세대에는 질긴 세균이 오히려 조금 느리게 불어난다고 정했어요.</p>`,
     c:S=>{ const f=run(S.u,5)[12]; return ctl(range("약을 만난 세대의 비율","u",S.u,0,100,10,S.u+"%","없음","계속"))+`<p>12세대 뒤 질긴 세균은 <b>${pct(f)}</b>예요. ${S.u<=20?"약을 드물게 만나면 거의 늘지 않아요.":S.u<=60?"자주 만날수록 빨리 늘어요.":"거의 매번 만나서 크게 늘었어요."}</p>`; },
     r:`질긴 세균이 늘 느려지는 건 아니에요. 그래도 필요할 때만 쓰면 퍼지는 속도를 늦출 수 있어요.`,
     hud:S=>[["약을 만남",S.u+"%"],["질긴 세균",pct(run(S.u,5)[12]),1]],
     scene:S=>{ const v=UU.map(u=>run(u,5)[12]), f=run(S.u,5)[12], d=part("drug4Dish","dish",-250,0,{w:130,d:130,h:16,n:60,rs:dots(f)}), B=chart(v.map(x=>Math.max(4,x*140)),{x:-100,sp:32,w:24,d:50,id:"u",lag:10,tone:i=>UU[i]===S.u?"sun":"acc"}); return {B:[d,...B],L:[under(d,"질긴 세균 "+pct(f),{tone:"bad"}),above(B[S.u/10],pct(f),{tone:"sun"})],V:[[-100,0,160]]}; }},
    {n:"끝까지 쓰기",k:"직접 해보기",h:"나은 것 같아도 세균이 남아요",legend:"설명용 모형이에요. 하루에 세균이 10분의 1로 줄고, 멈추면 하루에 4배로 늘어요.",
     b:`<p>약을 먹으면 증상이 먼저 사라져요. 그런데 세균은 아직 남아 있을 수 있어요. 일찍 멈추면 남은 세균이 다시 불어나요.</p>`,
     c:S=>{ const n=popN(S), left=n[S.stop], ok=left<1; return ctl(range("며칠 쓰고 멈출까요","stop",S.stop,0,8,1,S.stop+"일","0일","8일"))+`<p>${ok?"세균이 사라졌어요.":S.stop<3?"증상이 그대로예요.":`증상은 사라져도 세균 ${big(left)}마리가 남아요. 14일째 <b>${big(n[14])}마리</b>로 늘어요.`}</p>`; },
     r:`기간은 병과 약마다 달라요. 의사와 약사가 정해 준 기간과 방법을 지켜요.`,
     hud:S=>{ const n=popN(S); return [["멈춘 날",S.stop+"일째"],["14일째 세균",big(n[14])+"마리",1]]; },
     scene:S=>{ const n=popN(S), B=chart(n.map(lgN),{x:-160,sp:34,w:26,d:50,id:"b",lag:8,tone:i=>n[i]<1?"green":n[i]<=1e3?"sun":"bad"}); return {B,L:[above(B[S.stop],"여기서 멈춤",{tone:"sun"}),{id:"th",x:305,y:-40,z:66,dy:-4,text:"증상을 느끼는 선",tone:"mute"}],W:[{p:[[-185,-40,66],[330,-40,66]],tone:"mute",over:1}],V:[[-160,0,170]]}; }},
    {n:"필요 없을 때",k:"직접 해보기",h:"감기에는 항생제가 안 들어요",legend:EX,
     b:`<p><b>항생제</b>는 세균을 겨냥하는 약이에요. 병의 원인이 무엇인지에 따라 쓸모가 달라져요. 쓸 때마다 몸에 사는 세균도 약을 만나요.</p>`,
     c:S=>ctl(picks("병의 원인","ill",["세균","바이러스"],S.ill)+picks("항생제를","ab",["안 써요","써요"],S.ab))+`<p>${S.ab?(S.ill?"바이러스에는 효과가 없어요. 대신 몸에 사는 세균이 약을 만나 질긴 쪽이 늘 수 있어요.":"병을 일으킨 세균을 줄여요. 필요한 때에는 도움이 돼요."):(S.ill?"항생제 없이 몸이 이겨 내는 경우가 많아요. 어떻게 할지는 의사가 정해요.":"세균 감염이면 치료가 늦어질 수 있어요. 필요한지는 의사가 정해요.")}</p>`,
     r:`몸에는 이로운 세균도 많이 살아요. 약을 쓸 때마다 이들 중 질긴 쪽이 자랄 기회가 생겨요.`,
     hud:S=>[["병의 원인",IL[S.ill][0].replace(" 감염","")],["질긴 세균(몸속)",pct(run(S.ab?100:0,5)[2]),1]],
     scene:S=>{ const f=run(S.ab?100:0,5)[2], pg=S.ill?part("chip","vi",-230,0,{m:"bad",text:"바이러스",fs:15}):part("drug4Dish","pa",-230,0,{w:130,d:130,h:16,n:S.ab?15:60,rs:1}), bd=part("drug4Dish","bd",110,0,{w:130,d:130,h:16,n:60,rs:dots(f)});
       return {B:[pg,bd],L:[under(pg,S.ill?"병을 일으킨 것":(S.ab?"약을 만났어요":"병을 일으킨 세균"),{tone:S.ill?"bad":"mute"}),under(bd,"몸에 사는 세균 "+pct(f),{tone:S.ab?"bad":"mute"})],W:[{p:[[-150,0,2],[40,0,2]],tone:S.ab?"acc":"mute",arrow:S.ab?1:0}]}; }},
    {n:"숫자로 보기",k:"직접 해보기",h:"질긴 세균이 다수가 될 때까지",legend:SIM,
     b:`<p>20분마다 둘로 나뉘는 세균은 7시간이면 200만 배쯤 늘어요. 약이 약한 쪽만 지우면 질긴 쪽이 빨리 다수가 돼요.</p>`,
     c:S=>{ const g=gens(S.k0,S.kill); return ctl(range("처음 질긴 세균","k0",S.k0,2,8,1,"1/"+big(Math.pow(10,S.k0)),"100마리 중 1","1억 마리 중 1")+range("약이 죽이는 비율","kill",S.kill,50,99,1,S.kill+"%","50%","99%"))+`<p>${g>14?`절반을 넘기까지 <b>${g}세대</b>가 걸려요. 그림은 14세대까지예요.`:`<b>${g}세대</b> 만에 질긴 세균이 절반을 넘어요.`}</p>`; },
     r:`질긴 세균이 약 속에서 90%가 산다고 본 단순한 모형이에요. 실제는 약과 세균에 따라 크게 달라요.`,
     hud:S=>[["절반 넘는 때",gens(S.k0,S.kill)+"세대",1],["약이 죽이는 비율",S.kill+"%"]],
     scene:S=>{ const g=gens(S.k0,S.kill), v=seq(15,i=>share(S.k0,S.kill,i)), B=chart(v.map(x=>Math.max(3,x*140)),{x:-150,sp:34,w:26,d:50,id:"s",lag:8,tone:i=>i===g?"sun":v[i]>=.5?"bad":"acc"}); return {B,L:g<=14?[above(B[g],g+"세대",{tone:"sun"})]:[],W:[{p:[[-175,-40,70],[355,-40,70]],tone:"mute",over:1}],V:[[-150,0,170]]}; }},
    {n:"새 약이 필요",k:"직접 해보기",h:"듣는 약이 줄어드는 속도",legend:"약은 의사와 약사 말에 따라 써요. 숫자는 설명을 위한 예시예요.",
     b:`<p>지금 쓸 수 있는 약이 5가지예요. 내성 때문에 해마다 일정한 몫이 못 쓰게 되고, 새 약이 가끔 나온다고 해 봐요.</p>`,
     c:S=>{ const a=A20(S)[20]; return ctl(range("해마다 못 쓰게 되는 몫","dr",S.dr,0,30,5,S.dr+"%","0%","30%")+picks("새 약이 나오는 간격","ny",["3년","5년","10년","나오지 않음"],S.ny))+`<p>20년 뒤 듣는 약은 <b>${num1(a)}가지</b>예요. ${a<1?"쓸 약이 거의 없어요.":a<3?"선택지가 크게 줄었어요.":"선택지가 유지돼요."}</p>`; },
     r:`새 항생제는 개발이 오래 걸리고 나오는 속도가 느린 편이에요. 지금 쓰는 약을 아껴 쓰는 일이 중요해요.`,
     hud:S=>[["20년 뒤 약",num1(A20(S)[20])+"가지",1],["못 쓰게 되는 몫",S.dr+"%"]],
     scene:S=>{ const v=A20(S), B=chart(v.map(x=>Math.max(3,x*16)),{x:-250,sp:25,w:19,d:50,id:"y",lag:6,tone:i=>v[i]<1?"bad":v[i]<3?"sun":"acc"}); return {B,L:[above(B[20],num1(v[20])+"가지",{tone:v[20]<3?"bad":"ok"}),above(B[0],"처음 5가지",{tone:"mute"})],V:[[-20,0,170]]}; }}
  ];
  return {id:"resistance",title:"약이 안 들게 되는 까닭",sub:"가상의 세균이 약에 버티는 쪽으로 늘어나는 모습을 계산해 봐요.",legend:EX,key:"내성 항생제 세균 돌연변이 선택 처방 끝까지 새 약 모의실험",
    init:()=>({step:0,g:4,u:50,stop:3,ill:1,ab:1,k0:6,kill:90,dr:15,ny:1}),acts:{},
    goals:[["내성이 처음부터 있어요",0],["살아남은 세균이 늘어요",1],["덜 쓰면 덜 퍼져요",2],["끝까지 쓰는 까닭",3],["필요 없을 때 안 쓰는 까닭",4],["늘어나는 속도 계산",5],["새 약이 필요한 이유",6]],
    hud:S=>steps[Math.min(S.step,steps.length-1)].hud(S),steps};
})();
